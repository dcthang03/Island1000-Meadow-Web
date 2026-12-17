from pathlib import Path
import json
import math
import re
import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
RENDERS = ROOT/'renders'
OLD = ROOT.parent/'assets/models/houses'
DEST = OLD.with_name('houses-blender')


def sprite(item,day,night,corners):
    small = item['size']==2
    w,h,anchor = (896,1024,68) if small else (1792,1568,80)
    key = item['id']
    size = (w,h) if night else (round(w*.6),round(h*.6))
    # Resample in premultiplied alpha, avoiding white/black fringes.
    im = Image.open(day).convert('RGBa').resize(size,Image.Resampling.LANCZOS).convert('RGBA')
    if not night:
        im.crop(im.getbbox()).save(ROOT/'.work'/(key+'-proof.png'))
        return
    im.save(RENDERS/'hd'/(key+'.png'))
    d = item['size']*27-2
    expected = [(w/2+(x-y)*8, (anchor+.53*(x+y))*8) for x,y in [(0,0),(d,0),(d,d),(0,d)]]
    error = abs(np.array(corners)-expected).max()
    if error>.01:
        raise ValueError(f'Camera mismatch {error:.4f}px')
    rgba = np.asarray(Image.open(night).convert('RGB'),dtype=float)/255
    mask = rgba[:,:,0:1]
    mask[mask<.025] = 0
    rgb = (rgba/np.maximum(mask,.001))**(1/2.2)
    layer = Image.fromarray((np.concatenate([rgb,mask],axis=2).clip(0,1)*255).astype('uint8'))
    light = layer.resize(size,Image.Resampling.LANCZOS)
    light.save(RENDERS/'lights'/(key+'.png'))
    overlay(im,expected,corners,item,error)
    print(key,im.getbbox(),light.getbbox(),error,flush=True)


def overlay(im,expected,corners,item,error):
    img = Image.new('RGBA',im.size,'#193b38')
    img.alpha_composite(im)
    draw = ImageDraw.Draw(img)
    for pts,width,col in [(expected,7,'#0fe5e1'),(corners,3,'#ff913e')]:
        loop = list(map(tuple,pts))
        draw.line(loop+[loop[0]],col,width)
    draw.text((28,28),item['name'],fill='white',font_size=32)
    draw.text((28,82),'Game 0.53',fill='#0fe5e1',font_size=24)
    draw.text((28,116),'Blender 35.264 deg / export',fill='#ff913e',font_size=24)
    draw.text((28,156),f'Max |delta| = {error:.6f} px',fill='white',font_size=22)
    for x,y in corners:
        draw.ellipse((x-11,y-11,x+11,y+11),outline='white',width=2)
    img.convert('RGB').save(RENDERS/'preview'/(item['id']+'-grid.webp'),lossless=True)


def frame(im,anchor):
    x,y,r,b = im.getbbox()
    if min(x,y,im.width-r,im.height-b)<8:
        raise ValueError('Insufficient alpha margin')
    return [math.floor(y/4)/2-anchor-1, math.ceil(b/4)/2-anchor+1]


def webp(im,path,lossless=False):
    path.parent.mkdir(parents=True,exist_ok=True)
    im.save(path,format='WEBP',quality=94,lossless=lossless,method=5)
    return path.stat().st_size


def publish(items):
    # The small patch and the complete atlas share exactly the same decoded texels.
    data = ROOT.parent/'data/houses.js'
    source = data.read_bytes().decode('utf8')
    day = Image.open(OLD/'atlas.webp').convert('RGBA')
    night = Image.open(OLD/'windows.webp').convert('RGBA')
    if day.size!=night.size or day.size!=(2240,3240):
        raise ValueError('Unexpected source atlas dimensions')
    compact = Image.new('RGBA',(896,648))
    rows = []
    counts = {2:0,4:0}
    for item in items:
        n,key = item['size'],item['id']
        idx = int(item['name'][:2])-1
        file = f"{n}x{n}/"+item['name']+'.webp'
        w,h,base,cols,anchor = (224,256,0,10,68) if n==2 else (448,392,1280,5,80)
        rect = (idx%cols*w,base+idx//cols*h)
        offset = [counts[n]*w,0 if n==2 else 256]
        counts[n] += 1
        hd = Image.open(RENDERS/'hd'/(key+'.png')).convert('RGBA')
        lights = Image.open(RENDERS/'lights'/(key+'.png')).convert('RGBA')
        if hd.size!=(4*w,4*h) or lights.size!=hd.size or not lights.getbbox():
            raise ValueError('Invalid sprite pair '+key)
        if offset[0]+w>compact.width:
            raise ValueError('Expand the patch layout first')
        bounds = frame(hd,anchor)
        lightfile = 'lights/'+item['name']+'.webp'
        hd_bytes = webp(hd,DEST/file)
        light_bytes = webp(lights,DEST/lightfile,True)
        tile = hd.resize((w,h),Image.Resampling.LANCZOS)
        compact.paste(tile,tuple(offset))
        day.paste(tile,rect)
        night.paste(lights.resize((w,h),Image.Resampling.LANCZOS),rect)
        # Edit only the five known rows, leaving list order, labels and user flags intact.
        pattern = r'file: "assets/models/houses(?:-blender)?/'+re.escape(file)+r'", frame: \[[^\]]+\](?:, patch: \[[^\]]+\], lights: "[^"]+")?'
        metadata = f'file: "assets/models/houses-blender/{file}", frame: {bounds}, patch: {offset}, lights: "assets/models/houses-blender/{lightfile}"'
        source,count = re.subn(pattern,metadata,source)
        if count!=1:
            raise ValueError('Unknown house data entry '+file)
        rows.append(dict(id=key,n=n,index=idx,width=hd.width,height=hd.height,frame=bounds,
                         oldBytes=(OLD/file).stat().st_size,hdBytes=hd_bytes,lightBytes=light_bytes))
    sizes = {'base': (OLD/'atlas.webp').stat().st_size, 'oldLights': (OLD/'windows.webp').stat().st_size}
    for name,im in [('atlas',day),('windows',night),('patch',compact)]:
        out = DEST/(name+'.webp')
        sizes[name] = webp(im,out,True)
        decoded = np.asarray(Image.open(out).convert('RGBA'))
        ref = np.asarray(im)
        if np.any((decoded!=ref) & (ref[:,:,3:4]>0)) or np.any(decoded[:,:,3]!=ref[:,:,3]):
            raise ValueError('Lossless atlas mismatch in '+name)
    manifest = json.dumps(dict(models=rows,bytes=sizes),indent=2)
    (DEST/'preview.js').write_text('const houseProof = '+manifest+';\n',encoding='utf8')
    data.write_bytes(source.encode('utf8'))
    print(manifest,flush=True)
