"""Validate scene invariants and sample the three maps at the same 1:4 resolution used in game."""
from pathlib import Path
import sys,json
import numpy as np
HERE=Path(__file__).resolve().parent
sys.dont_write_bytecode=True
sys.path[:0]=[str(HERE.parents[1]/'scripts')]
from library import PROJECT,WORK,locked,digest,load
from PIL import Image
from details import RATIOS

locked()
baseline=WORK/'before-study.json'
if baseline.exists():
    hashes=json.loads(baseline.read_text(encoding='utf8'))
    assert all(digest(PROJECT/path)==sha for path,sha in hashes.items())
    print('No changes to',len(hashes),'baseline files')
rows=load()
assert len(rows)==87 and all(row['status']=='Verified' for row in rows.values())
# Coordinates in the exported HD image, independent of the version.
FOCUS={
 'cottage':[[267,711,307],[395,739,184],[294,608,282],[373,883,243]],
 'town':[[302,660,323],[378,686,186],[342,534,282],[341,701,207]],
 'villa':[[930,1007,370],[919,851,236],[1142,917,320],[1334,990,226]]}
table={}
atlas=Image.new('RGBA',(3*448,2*256+392))
for h,key in enumerate(RATIOS):
    data={}
    for ix,letter in enumerate('ABC'):
        tag=key+'-'+letter
        row=json.loads((HERE/'checks'/(tag+'.json')).read_text(encoding='utf8'))
        imfile=HERE/'images'/(tag+'.png')
        assert digest(imfile)==row['pngHash'] and row['sourceHash']==rows[key]['blendHash']
        if not ix:
            base=row
            assert max(row['meanDeltaVsApproved'])<.01
        assert row['settings']==base['settings']
        assert row['output']==base['output']
        assert max(abs(x-y) for x,y in zip(row['alpha'],base['alpha']))<=1
        assert row['meshes'].keys()==base['meshes'].keys()
        for name,mesh in row['meshes'].items():
            assert mesh['vertices']==base['meshes'][name]['vertices']
            if mesh['part'] in ('Meadow','Wall leaf','Floor slab','Footing','Gable wall','Pantiles',
                'Slate courses','Tiled basin','Lower glazing','Clerestory','Fanlight','Stair riser'):
                assert mesh==base['meshes'][name],name
        def first(part):
            return next(x for x in row['meshes'].values() if x['part']==part)
        def width(part):return min(first(part)['sampleSpan'][:2])
        values={
          'fascia':first('Timber fascia')['sampleSpan'][2],
          'jamb':width('Stone jamb'),'stile':width('Window stile'),
          'bar':width('Mullion'),'sash':first('Sash rail')['sampleSpan'][2],
          'column':first('Pilaster')['sampleSpan'][0] if key=='town' else width('Tapered limestone column'),
          'rail':first('Wrought rail')['sampleSpan'][2],
          'baluster':width('Iron baluster'),'mould':first('Entablature')['sampleSpan'][2],
          'corbel':width('Eave corbel'),'bevel':first('Timber fascia')['bevel']}
        with Image.open(imfile) as im:
            w,hgt=im.size
            assert list(im.size)==row['output']
            x,y,b=FOCUS[key][0]
            crop=np.asarray(im.crop((x-b//2,y-b//4,x+b//2,y+b//4)))
            lum=crop[:,:,:3]@np.array([.2126,.7152,.0722])
            # Shadow occupancy and contrast in the same opaque facade ROI in all three images.
            visible=lum[crop[:,:,3]>250]
            values['lumaMean']=float(visible.mean())
            values['below48Pct']=float(100*(visible<48).mean())
            values['edgeP95']=float(np.percentile(abs(np.diff(lum,axis=1))[crop[:,1:,3]>250],95))
            tile=im.resize((w//4,hgt//4),Image.Resampling.LANCZOS)
            pos=(ix*448,h*256)
            atlas.paste(tile,pos)
        data[letter]={k:round(v,5) for k,v in values.items()}
        print(tag,data[letter])
    for metric in ('fascia','jamb','bar','column','mould','bevel','rail'):
        assert data['A'][metric]>data['B'][metric]>data['C'][metric]
        for ix,letter in enumerate('BC'):
            ratio=data[letter][metric]/data['A'][metric]
            assert abs(ratio-RATIOS[key]['iron' if metric=='rail' else metric][ix])<.0002
    table[key]=dict(size=base['output'],bounds=base['alpha'],points=FOCUS[key],values=data)
atlas.save(HERE/'images/map.webp',quality=94,method=6)
(HERE/'measurements.js').write_text('const measurements = '+json.dumps(table,indent=2)+';\n',encoding='utf8')
