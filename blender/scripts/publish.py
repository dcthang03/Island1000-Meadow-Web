"""Pack only validated frames. All paths are relative to the web root."""
from library import *
import math, shutil
from PIL import Image

OLD=json.loads(PREVIOUS.read_text(encoding='utf8'))
ATLAS=ASSETS/'houses-blender'
MODULE=PROJECT/'data/architecture.js'


def originals(a):
    return OLD[a['id']]['webp']


def inspect_image(path,expected):
    with Image.open(path) as im:
        im.load()
        if im.size!=tuple(expected) or 'A' not in im.getbands():
            raise ValueError(str(path)+' bad dimensions or missing alpha')
        r=im.getchannel('A').getbbox()
        if not r or min(r[0],r[1],im.width-r[2],im.height-r[3])<1:
            raise ValueError(str(path)+' empty or clipped')
        return r


def pack(img,name,lossless):
    out=ATLAS/name
    stage=RENDERS/'atlas'/name
    stage.parent.mkdir(parents=True,exist_ok=True)
    img.save(stage,format='WEBP',lossless=lossless,quality=94,method=6)
    inspect_image(stage,img.size)
    if not out.exists() or digest(out)!=digest(stage):
        tmp=out.with_suffix('.tmp')
        shutil.copyfile(stage,tmp)
        tmp.replace(out)


def publish():
    locked()
    rows=load()
    if len(rows)!=87 or not all(map(complete,rows.values())):
        raise RuntimeError('Resume production before packing')
    art=[]
    frames={2:[],4:[]}
    bounds=[]
    sheets=[Image.new('RGBA',(2240,3240)) for i in range(2)]
    for a in CONFIG:
        k=a['id']
        row=rows[k]
        n=a.get('size')
        if digest(PROJECT/row['blend'])!=row['blendHash']:
            raise ValueError(k+' model edited since render')
        rects=[inspect_image(PROJECT/f,sz) for f,sz in zip(row['webp'],row['dimensions'])]
        row['alpha']=list(rects[0])
        row['bytes']=[(PROJECT/f).stat().st_size for f in row['webp']]
        old=originals(a)
        dto={field:row[field] for field in ['id','art_version','label','kind','webp','dimensions','bytes','alpha']}
        dto.update(original=old,oldBytes=[(PROJECT/f).stat().st_size for f in old])
        if n:
            idx=a['index']
            w,h,cols,y0,anchor=(224,256,10,0,68) if n==2 else (448,392,5,1280,80)
            region=(idx%cols*w,y0+idx//cols*h)
            for light in [0,1]:
                with Image.open(master(k,light)) as im:
                    if im.size!=(4*w,4*h): raise ValueError(k+' master size')
                    sheets[light].paste(im.resize((w,h),Image.Resampling.LANCZOS),region)
            up,down=rects[0][1::2]
            frame=[math.floor(up/4)/2-anchor-1,math.ceil(down/4)/2-anchor+1]
            if len(frames[n])!=idx:raise ValueError('Model order changed')
            frames[n].append(frame)
            dto.update(n=n,index=idx,frame=frame,floors=max(b[4] for b in a['blocks']))
        elif a['phase'] in 'BC':
            scale=320/row['dimensions'][0][0]
            b=[round(value*scale-(160 if j%2==0 else 210),2) for j,value in enumerate(rects[0])]
            bounds.append(b)
            dto.update(index=a['index'],placement=a['placement'],bounds=b)
        art.append(dto)
    if [len(frames[n]) for n in (2,4)]!=[50,25] or len(bounds)!=10:
        raise ValueError('Missing art')
    # The previous generation stays available for comparison and rollback.
    pack(sheets[0],'city.webp',False)
    pack(sheets[1],'city-lights.webp',True)
    thumbnails(art)
    temp=MODULE.with_suffix('.tmp')
    temp.write_text('// Tự sinh từ blender/scripts/publish.py. Các chỉ số giữ thứ tự trong game.\n'
         +'const artVersion = '+json.dumps(VERSION)+';\n'
         +'const houseFrames = '+json.dumps(frames,separators=(',',':'))+';\n'
         +'const civicBounds = '+json.dumps(bounds,separators=(',',':'))+';\n',encoding='utf8')
    temp.replace(MODULE)
    for k,row in rows.items():
        if row['status']=='Rendered':
            progress(rows,k,'Integrated',test='dimensions, alpha, file hash')
    metadata(rows,art)
    print('Packed 75 lots and 10 civic bounds')


def thumbnails(assets):
    sheet=Image.new('RGBA',(10*156,9*116))
    for i,a in enumerate(assets):
        with Image.open(PROJECT/a['webp'][0]) as im:
            thumb=im.crop(a['alpha'])
            thumb.thumbnail((150,110),Image.Resampling.LANCZOS)
            sheet.paste(thumb,(i%10*156+(156-thumb.width)//2,i//10*116+(116-thumb.height)//2))
        with Image.open(PROJECT/a['original'][0]) as im:
            w,h=im.size
            a['oldAlpha']=[v/(w if j%2==0 else h) for j,v in enumerate(im.getchannel('A').getbbox())]
    sheet.save(ATLAS/'thumbs.webp',quality=85,method=6)


def metadata(rows,assets=None):
    if assets is None:
        assets=json.loads((REPORT/'assets.json').read_text(encoding='utf8'))
    for a in assets:a['status']=rows[a['id']]['status']
    data=json.dumps(assets,ensure_ascii=False,separators=(',',':'))
    (REPORT/'assets.json').write_text(data,encoding='utf8')
    (ATLAS/'library.js').write_text('const artLibrary = '+data+';\n',encoding='utf8')


if __name__=='__main__':publish()
