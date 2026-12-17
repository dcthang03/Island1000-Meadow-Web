"""Run from render-modular.bat. One writer, atomic per-configuration checkpoints."""
import sys, os, json, hashlib, math, random, shutil, time
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from library import ART, ROOT, WORK, ASSETS, PROJECT, STYLE, digest
os.environ.setdefault('OPTIX_CACHE_PATH',str(WORK))
import bpy
import numpy as np
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
from PIL import Image, ImageChops, ImageFilter
from components import meshkit, realism, modular
from materials import palette, collections
import studio
from modular_plans import OUT, walk

data=json.loads(OUT.read_text(encoding='utf8'))
art=ASSETS/'modular'
art.mkdir(exist_ok=True)
models=ROOT/'models/modular'
models.mkdir(exist_ok=True)
manifest=ROOT/'modular-manifest.json'
rows=json.loads(manifest.read_text()) if manifest.exists() else {}
args=sys.argv[sys.argv.index('--')+1:]
cam=ART['camera']
scale=cam['housePixels']
ground=cam['ground']
width,height,ax,ay=144,116,60,56
size=(width*scale,height*scale)


def frame(scene,top=False):
    camera,r=scene.camera,scene.render
    ppm=36
    w,h=(24*ppm,18*ppm) if top else size
    raw=h if top else h*math.sin(studio.ELEVATION)/ground
    r.resolution_x,r.resolution_y=w,round(raw)
    r.pixel_aspect_y=10*raw/round(raw)
    if top:
        camera.rotation_euler=(0,0,0)
        camera.location=(28,-24,250)
        camera.data.ortho_scale=24/cam['mPerUnit']
        camera.data.shift_x=camera.data.shift_y=0
    else:
        camera.rotation_euler=(math.pi/2-studio.ELEVATION,0,math.radians(cam['azimuth']))
        camera.location=camera.rotation_euler.to_matrix() @ Vector((0,0,250))
        camera.data.ortho_scale=width/math.sqrt(2)
        camera.data.shift_y=(ay-height/2)*raw/h/width
        camera.data.shift_x=(width/2-ax)/width
    scene['height_web']=h
    bpy.context.view_layer.update()
    if top:
        return w,h
    errors=[]
    for x,y,z in [(0,0,0),(-12,28,0),(16,52,13),(72,0,26)]:
        p=world_to_camera_view(scene,camera,Vector((x,-y,z)))
        errors.extend([abs(w*p.x-(ax+x-y)*scale),abs(h*(1-p.y)-(ay+ground*(x+y-2*z))*scale)])
    assert max(errors)<.01,errors
    return max(errors)


def save_image(scene,path,dims,light=False):
    tmp=WORK/'modular-raw.png'
    scene.render.filepath=str(tmp)
    bpy.ops.render.render(write_still=True)
    with Image.open(tmp) as source:
        im=source.convert('RGBA')
        if light:
            rgb=np.asarray(im.convert('RGB'),dtype=np.float32)/255
            mask=rgb[:,:,:1].copy()
            mask[mask<.025]=0
            col=(rgb/np.maximum(mask,.001))**(1/2.2)
            im=Image.fromarray((np.concatenate([col,mask],axis=2).clip(0,1)*255).astype('uint8'))
    im=im.resize(dims,Image.Resampling.LANCZOS)
    bounds=im.getbbox()
    assert bounds and min(bounds[0],bounds[1],im.width-bounds[2],im.height-bounds[3])>=3,(path,bounds)
    stage=path.with_suffix('.tmp')
    im.save(stage,format='WEBP',lossless=light,quality=ART['render']['quality'],method=5)
    stage.replace(path)
    return im


def render(p,style,key):
    path=models/(key+'.blend')
    sig=hashlib.sha256(json.dumps([p,style,ART,[
        digest(file) for file in [__file__,modular.__file__,studio.__file__,meshkit.__file__,
                                   realism.__file__,palette.__file__,collections.__file__]
    ]],sort_keys=True).encode()).hexdigest()
    old=rows.get(key,{})
    custom=path.exists() and digest(path)!=old.get('blendHash')
    if (not custom and path.exists() and old.get('hash')==sig and '--force' not in args and '--rebuild' not in args
            and all((art/f).exists() and digest(art/f)==v for f,v in old.get('files',{}).items())):
        print('Cached',key,flush=True)
        return
    start=time.time()
    print('Rendering',key,flush=True)
    item=dict(id=key,seed=5100+int(p['id'][1]),size=2,kind='2x2',index=0)
    random.seed(item['seed'])
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version=0
    if path.exists() and (custom or old.get('edited')):
        if '--rebuild' in args:
            shutil.copyfile(path,WORK/(key+digest(path)+'.blend'))
        else:
            bpy.ops.wm.open_mainfile(filepath=str(path),load_ui=False,use_scripts=False)
    scene=bpy.context.scene
    edited=bool(scene.camera)
    if not edited:
        studio.setup(item,ART['render']['samples'])
        modular.build(p,style)
        lib=palette.create()
        collections.extend(lib)
        meshkit.flush(lib)
        realism.apply(scene,item)
        scene['plan']=p['id']
        scene['version']=data['version']
        for col in scene.collection.children:
            col.hide_render=col.hide_viewport=col.name.endswith('-cut')
        error=frame(scene)
        bpy.ops.wm.save_as_mainfile(filepath=str(path),compress=True)
    else:
        assert scene.get('model_id')==key
        error=frame(scene)
    studio.device('--cpu' in args)
    scene.render.use_persistent_data=True
    if scene.cycles.device=='GPU' and bpy.context.preferences.addons['cycles'].preferences.compute_device_type=='OPTIX':
        scene.cycles.denoiser='OPTIX'
    files={}
    def save(suffix,dims=size):
        name=key+suffix+'.webp'
        im=save_image(scene,art/name,dims,suffix=='-light')
        files[name]=digest(art/name)
        return im
    day=save('')
    if style=='nang':
        save('-roof',frame(scene,True))
        frame(scene)
    cols=[c for c in scene.collection.children if c.name!='Daylight and orthographic camera']
    visible={c.name for c in cols if not c.hide_render}
    for i,f in enumerate(p['floors']):
        keep={'stairs',str(i)+'-back',str(i)+'-slab',str(i)+'-cut',str(i)+'-furniture'}
        if i:
            keep.update(['shed','0-slab','0-back','0-facade','veranda'])
        for c in cols:
            c.hide_render=c.name not in keep
        save('-floor'+str(i))
    for c in cols:
        c.hide_render=c.name not in visible
    studio.window_pass()
    lights=save('-light')
    mask=lights.getchannel('A').point(lambda a:255 if a>120 else 0)
    geom=day.getchannel('A').point(lambda a:255 if a>20 else 0)
    assert not ImageChops.subtract(mask,geom.filter(ImageFilter.MaxFilter(3))).getbbox()
    scene.render.use_persistent_data=False
    rows[key]=dict(hash=sig,blendHash=digest(path),edited=edited,files=files,seconds=round(time.time()-start,2),
                   device=scene.cycles.device,maxErrorPx=error,frame=[width,height,ax,ay,scale],
                   bounds=day.getbbox(),status='rendered')
    tmp=manifest.with_suffix('.tmp')
    tmp.write_text(json.dumps(rows,indent=2)+'\n')
    tmp.replace(manifest)
    print('Done',key,rows[key]['seconds'],flush=True)


targets=[s for s in args if not s.startswith('--')]
matches=0
for style in data['styles']:
    for code,p in data['plans'].items():
        key=code+'-'+style
        if targets and not any(s in ('all','resume',code,style,key) for s in targets):
            continue
        for f in p['floors']:
            walk(f,p)
        render(p,style,key)
        matches+=1
assert matches,targets
