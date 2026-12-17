"""Build shared straight-alpha sheets. Cropped rectangles keep each original ground anchor."""
from library import *
from PIL import Image,ImageChops
from collections import Counter
manifest=ROOT/'streets-manifest.json'
rows=json.loads(manifest.read_text(encoding='utf8'))
assert len(rows)==73, 'Finish all groups before packing.'
out=ASSETS/'streets'
out.mkdir(exist_ok=True)
root=ROOT/'renders/streets'
data={'art_version':VERSION,'models':{},'vehicles':{},'files':{}}
def store(name,sheet,lossless=False):
    dest=out/(name+'.webp')
    tmp=dest.with_suffix('.tmp')
    sheet.save(tmp,format='WEBP',quality=94,method=5,lossless=lossless)
    with Image.open(tmp) as decoded:
        assert decoded.size==sheet.size
        assert ImageChops.difference(sheet.getchannel('A'),decoded.getchannel('A')).getbbox() is None
    if dest.exists() and digest(tmp)==digest(dest):tmp.unlink()
    else:tmp.replace(dest)
    data['files'][name]=str(dest.relative_to(PROJECT).as_posix())
    print(name,sheet.size,dest.stat().st_size)

statics=[]
for key,row in rows.items():
    assert row['render']=='Rendered' and row['art_version']==VERSION and digest(PROJECT/row['model'])==row['hash'],key
    assert len(row['frames'])==(152 if row['group']=='bus' else 1),key
    for file,sha in row['frames'].items():assert digest(root/key/file)==sha
    if row['group']=='bus':
        data['vehicles'][key]=dict(row['vehicle'],frame=row['frame'][:4],offset=len(data['vehicles'])*76)
        continue
    w,h,ax,ay,k=row['frame']
    with Image.open(root/key/'00-0.png') as src:
        factor=min(4,k)
        im=src.convert('RGBA').resize((factor*w,factor*h),Image.Resampling.LANCZOS)
        left,top,right,bottom=im.getbbox()
        tile=im.crop((left,top,right,bottom))
        statics.append((key,tile,ax-left/factor,ay-top/factor,factor))
sheet=Image.new('RGBA',(3072,4096))
x=y=2
height=0
for name,tile,ax,ay,f in sorted(statics,key=lambda item:-item[1].height):
    if x+tile.width+2>sheet.width:
        x,y,height=2,y+height+4,0
    sheet.paste(tile,(x,y))
    data['models'][name]=[x,y,tile.width,tile.height,ax,ay,f,rows[name]['group']]
    x+=tile.width+4
    height=max(height,tile.height)
assert y+height<sheet.height
store('meadow',sheet.crop((0,0,sheet.width,y+height+2)))
for name,k,columns in [('fleet',4,16),('saloon',2,16),('detail',8,10)]:
    lighting=name=='saloon'
    for group in (['Y','E'] if k==8 else ['YE']):
        sheet=Image.new('RGBA',(44*k*columns,36*k*(8 if k==8 else 10)))
        for kind in group:
            vehicle=data['vehicles'][kind]
            frames=[(j,0) for j in range(64)]+[(j,d) for j in range(0,64,16) for d in (1,2,3)]
            for idx,(j,d) in enumerate(frames):
                file=f'{j:02}-{d}'+('-lit' if lighting else '')+'.png'
                with Image.open(root/kind/file) as src:
                    im=src.resize((44*k,36*k),Image.Resampling.LANCZOS)
                    if lighting:
                        mask=im
                        im=Image.new('RGBA',mask.size,(255,212,143,0))
                        im.putalpha(mask)
                    i=idx+(vehicle['offset'] if k!=8 else 0)
                    sheet.paste(im,(i%columns*44*k,i//columns*36*k))
        store(name+(group if k==8 else ''),sheet,lighting)
def write_changed(path,content):
    if path.exists() and path.read_text(encoding='utf8')==content:return
    tmp=path.with_suffix('.tmp')
    tmp.write_text(content,encoding='utf8')
    tmp.replace(path)
write_changed(PROJECT/'data/streets-art.js','const meadowArt = '+json.dumps(data,separators=(',',':'))+';\n')
for row in rows.values():
    if row['test']!='Verified':row['test']='Packed'
write_changed(manifest,json.dumps(rows,indent=2))
print(Counter(r['group'] for r in rows.values()))
