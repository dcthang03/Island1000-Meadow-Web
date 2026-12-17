"""Audit rendered pixels and web files. --finalize additionally requires Blender and Chrome reports."""
from library import *
from publish import ATLAS, inspect_image, metadata
from PIL import Image, ImageChops, ImageStat, ImageFilter
from collections import Counter
import zipfile

def check(reference,decoded,light,label):
    assert reference.size==decoded.size,label
    # Lossy WebP still has a lossless alpha channel. RGB under fully transparent pixels is undefined.
    alpha=reference.getchannel('A')
    assert alpha.getbbox() and not ImageChops.difference(alpha,decoded.getchannel('A')).getbbox(),label
    diff=ImageChops.difference(reference.convert('RGB'),decoded.convert('RGB'))
    if light:
        assert not ImageChops.multiply(diff,Image.merge('RGB',[alpha]*3)).getbbox(),label
    else:
        assert max(ImageStat.Stat(diff,alpha).mean)<14,label


def tile(sheet,x,y,w,h):
    return sheet.crop((x,y,x+w,y+h))


def pair(key,frame=0):
    images=[]
    for light in (False,True):
        path=master(key,light,frame)
        with Image.open(path) as src:
            im=src.convert('RGBA')
        x,y,r,b=im.getbbox()
        assert min(x,y,im.width-r,im.height-b)>=3,(key,frame)
        images.append(im)
    a,b=[im.getchannel('A') for im in images]
    # Strong lamps must land on opaque geometry, tolerating AA at the edges.
    test=b.point(lambda v:255 if v>120 else 0)
    # The 8-sample emission pass can differ by one edge pixel on thin spars.
    geom=a.point(lambda v:255 if v>=20 else 0)
    if ImageChops.subtract(test,geom).getbbox():
        assert not ImageChops.subtract(test,geom.filter(ImageFilter.MaxFilter(3))).getbbox(),(key,frame)
    return images


def audit(a,r,sheets):
    key=a['id']
    assert complete(r) and not r['error'] and r['blendHash']==digest(PROJECT/r['blend']),key
    assert r['webp']==spec(a)['webp'] and r['dimensions']==spec(a)['dimensions']
    for name,dims,size in zip(r['webp'],r['dimensions'],r['bytes'],strict=True):
        inspect_image(PROJECT/name,dims)
        assert (PROJECT/name).stat().st_size==size
    web=[Image.open(PROJECT/f).convert('RGBA') for f in r['webp']]
    if key=='steamship':
        assert len(set(r['frames']))==98
        for light in (False,True):
            assert tile(web[2+3*light],7*288,5*240,288,240).getbbox() is None
        for i in range(49):
            for light,master_image in enumerate(pair(key,i)):
                assert master_image.size==(576,480)
                if i in (0,48):target=web[int(i==48)+light*3]
                else:target=tile(web[2+light*3],(i-1)%8*288,(i-1)//8*240,288,240)
                check(master_image.resize(target.size,Image.Resampling.LANCZOS),target,light,(key,i,light))
        for light in (False,True):
            assert len({digest(master(key,light,i)) for i in range(49)})==49
    else:
        for light,im in enumerate(pair(key)):
            assert im.size==web[0].size
            check(im.resize(web[light].size,Image.Resampling.LANCZOS),web[light],light,(key,'web',light))
            if a.get('size'):
                i=a['index']
                w,h,n,y0=(224,256,10,0) if a['size']==2 else (448,392,5,1280)
                target=tile(sheets[light],i%n*w,y0+i//n*h,w,h)
                check(im.resize((w,h),Image.Resampling.LANCZOS),target,light,(key,'atlas',light))


def baseline(rows):
    prior=json.loads(PREVIOUS.read_text(encoding='utf8'))
    for key,r in rows.items():
        assert digest(PROJECT/prior[key]['blend'])==prior[key]['blendHash']
        assert digest(PROJECT/prior[key]['webp'][0])!=digest(PROJECT/r['webp'][0]),key
    backup=PREVIOUS.with_name('meadow-phase2.zip')
    if not backup.is_file(): return None
    changes=[]
    with zipfile.ZipFile(backup) as archive:
        assert json.loads(archive.read('blender/production-manifest.json'))==prior
        for p in archive.namelist():
            if not p.startswith(('assets/','blender/models/','blender/renders/','blender/config/','blender/reports/',
                                 'js/','css/','data/')):continue
            if p in ['js/blender-preview.js','css/blender-preview.css','data/houses.js',
                     'data/architecture.js','js/render/sprites.js']:continue
            if digest(PROJECT/p)!=hashlib.sha256(archive.read(p)).hexdigest():
                changes.append(p)
        assert not changes,changes
        return {'entries':len(archive.namelist()),'changedProtectedFiles':changes}


def report(rows,hashes,archive):
    result={'webp':hashes,'assets':dict(Counter(r['kind'] for r in rows.values()))}
    result['art_version']=VERSION
    result['backup']=archive
    result['baselineBytes']=sum(p.stat().st_size for folder in ASSETS.iterdir() if folder.is_dir()
                                for p in (ASSETS.parent/folder.name).rglob('*') if p.is_file())
    result['webBytes']={folder.name:sum(p.stat().st_size for p in folder.rglob('*') if p.is_file())
                        for folder in ASSETS.iterdir() if folder.is_dir()}
    result['mastersBytes']=sum(p.stat().st_size for p in RENDERS.rglob('*.png'))
    result['blendsBytes']=sum((PROJECT/r['blend']).stat().st_size for r in rows.values())
    result['spriteBytes']=sum(sum(r['bytes']) for r in rows.values())
    result['renderSecondsNew']=round(sum(r['renderSeconds'] for r in rows.values()),2)
    result['webTotal']=sum(result['webBytes'].values())
    (REPORT/'audit.json').write_text(json.dumps(result,indent=2),encoding='utf8')
    print(result['assets'],result['webTotal'],result['renderSecondsNew'])


def main():
    locked()
    rows=load()
    assert len(rows)==len(CAT)==87
    sheets=[]
    for file in ['city.webp','city-lights.webp']:
        inspect_image(ATLAS/file,(2240,3240))
        assert digest(ATLAS/file)==digest(RENDERS/'atlas'/file)
        sheets.append(Image.open(ATLAS/file).convert('RGBA'))
    hashes={}
    for a in CONFIG:
        key=a['id']
        r=rows[key]
        if key in APPROVED:
            assert digest(master(key))==APPROVED[key]['png'] and r['blendHash']==APPROVED[key]['blend']
        else:
            assert r['modifiedParts']>0 and r['blendHash']!=r['previousBlendHash']
        audit(a,r,sheets)
        hashes.update({f:digest(PROJECT/f) for f in r['webp']})
    assert len(hashes)==178
    archive=baseline(rows)
    inspect_image(ATLAS/'thumbs.webp',(1560,1044))
    print('178 sprites, 150 atlas cells, 49 day/night headings, alpha and lamp alignment OK')
    if '--finalize' in sys.argv:
        models=json.loads((REPORT/'models.json').read_text(encoding='utf8'))
        for k,r in rows.items():assert models[k]['hash']==r['blendHash']
        last=max((PROJECT/f).stat().st_mtime for f in hashes)
        last=max(last,*( (ATLAS/f).stat().st_mtime for f in ['city.webp','city-lights.webp'] ))
        for mode in ['game','journey','preview','after','mobile','acceptance','gallery','startup']:
            path=REPORT/('test-'+mode+'.json')
            result=json.loads(path.read_text(encoding='utf8'))
            assert result['art_version']==VERSION and result['passed'] and not result['errors'] and path.stat().st_mtime>=last,mode
        scenes=json.loads((REPORT/'acceptance.json').read_text(encoding='utf8'))
        assert len(scenes)==24 and len({(v['device'],v['view'],v['phase']) for v in scenes})==24
        assert all((RENDERS/'previews'/(v['file']+'.webp')).is_file() for v in scenes)
        journey=json.loads((REPORT/'journey.json').read_text(encoding='utf8'))
        assert journey['frames']==list(range(49)) and not journey['lampErrors']
        for key,r in rows.items():
            if r['status']!='Verified':
                r['webHashes']=[hashes[f] for f in r['webp']]
                r['masterHashes']=[digest(master(key,light,i)) for light in (False,True)
                                   for i in range(49 if key=='steamship' else 1)]
                progress(rows,key,'Verified',test='Blender read, camera, RGBA, atlas or frame, Chrome preview and site')
        metadata(rows)
    report(rows,hashes,archive)


if __name__=='__main__':main()
