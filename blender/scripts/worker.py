"""Blender background batch. Every asset starts with an empty data graph."""
from pathlib import Path
import sys, os, gc, traceback, math, random, time
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from library import *
os.environ.setdefault('OPTIX_CACHE_PATH',str(WORK))
import bpy
import numpy as np
from PIL import Image
from mathutils import Vector
from components import meshkit
from materials import palette, collections as finishes
import studio, shutil
from components import realism

args=sys.argv[sys.argv.index('--')+1:]
rows=load()


def camera(a,w,h):
    # Non-residential sprites use their own canvas and anchor, with the locked camera.
    scene=bpy.context.scene
    cam=scene.camera
    sw,sh,x,y={'D':(840,500,424,269),'E':(288,240,144,165)}.get(a['phase'],(320,300,160,210))
    scale=w/sw
    raw=h*math.sin(studio.ELEVATION)/.53
    scene.render.resolution_x=w
    scene.render.resolution_y=round(raw)
    scene.render.pixel_aspect_y=10*raw/round(raw)
    cam.data.ortho_scale=sw/math.sqrt(2)
    cam.data.clip_end=2400
    cam.location=cam.rotation_euler.to_matrix() @ Vector((0,0,900))
    cam.data.shift_y=(y-sh/2)*scale*raw/h/w
    cam.data.shift_x=(sw/2-x)/sw
    scene['height_web']=h
    bpy.context.view_layer.update()


def model(a,path):
    key=a['id']
    scene=bpy.context.scene
    studio.setup(dict(a,size=a.get('size',2)),ART['render']['samples'])
    scene['source_profile']=realism.profile(a)
    random.seed(a['seed'])
    if a['phase']=='A':
        from components.houses import design
        a=next(item for item in json.loads((ROOT/'config/houses.json').read_text(encoding='utf8')) if item['id']==key) | a
    elif a['phase'] in 'BC':
        from components.civic import design
    elif a['phase'] in 'DE':
        from components.maritime import design
    else:
        from components.residential import design
    design(a)
    library=palette.create()
    finishes.extend(library)
    meshkit.flush(library)
    realism.apply(scene,a)
    if a['kind'] not in HOUSE:
        camera(a,*rows[key]['dimensions'][0])
    if a['phase']=='E':
        pivot=bpy.data.objects.new('Keel | waterline pivot',None)
        scene.collection.objects.link(pivot)
        for obj in scene.objects:
            if obj.type=='MESH': obj.parent=pivot
        scene.frame_start=0
        scene.frame_end=48
        for i in range(49):
            pivot.rotation_euler.z=-math.pi*i/48
            pivot.keyframe_insert(data_path='rotation_euler',index=2,frame=i)
        scene.frame_set(0)
    bpy.context.view_layer.update()
    path.parent.mkdir(exist_ok=True,parents=True)
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(path),compress=True)


def convert(path,size,light):
    with Image.open(path) as image:
        if not light:
            im=image.convert('RGBA')
        else:
            rgb=np.asarray(image.convert('RGB'),dtype=np.float32)/255
            mask=rgb[:,:,0:1]
            mask[mask<.025]=0
            col=(rgb/np.maximum(mask,.001))**(1/2.2)
            im=Image.fromarray((np.concatenate([col,mask],axis=2).clip(0,1)*255).astype('uint8'))
        return im.resize(size,Image.Resampling.LANCZOS)


def encode(im,path,light):
    path.parent.mkdir(parents=True,exist_ok=True)
    tmp=path.with_suffix('.tmp')
    im.save(tmp,format='WEBP',lossless=light,quality=ART['render']['quality'],method=ART['render']['method'])
    tmp.replace(path)


def render(a,row,changed):
    key=a['id']
    ship=a['phase']=='E'
    scene=bpy.context.scene
    if scene.get('model_id')!=key:
        raise ValueError('Wrong model id')
    if a['kind'] in HOUSE:
        d=27*a['size']-2
        anchor=68 if d==52 else 80
        W=row['dimensions'][0][0]
        projected=np.array(studio.footprint(a))
        expected=[(W/2+(x-y)*8,(anchor+.53*(x+y))*8) for x,y in [(0,0),(d,0),(d,d),(0,d)]]
        error=float(abs(projected-expected).max())
        if error>.01: raise ValueError('Bad camera')
        row['maxErrorPx']=error
    studio.device('--cpu' in args)
    row['device']=scene.cycles.device
    raw=WORK/(key+'.png')
    for light in (False,True):
        if light: studio.window_pass()
        size=row['dimensions'][0]
        for i in range(49 if ship else 1):
            name=master(key,light,i)
            token=str(i)+('L' if light else 'D')
            if ship and not changed and name.exists() and token in row.get('frames',[]): continue
            scene.frame_set(i if ship else 1)
            scene.render.filepath=str(raw)
            source=STUDY/'images'/f'{key}-C.png' if key in APPROVED and not light else None
            if source:
                with Image.open(source) as src: im=src.convert('RGBA')
                if list(im.size)!=size: raise ValueError('Approved resolution mismatch')
            else:
                bpy.ops.render.render(write_still=True)
                im=convert(raw,size,light)
            bounds=im.getbbox()
            if not bounds or min(bounds[0],bounds[1],im.width-bounds[2],im.height-bounds[3])<3:
                raise ValueError(f'Clipped or empty image {token} {bounds}')
            name.parent.mkdir(parents=True,exist_ok=True)
            staged=name.with_suffix('.tmp')
            if source: shutil.copyfile(source,staged)
            else: im.save(staged,format='PNG',compress_level=3)
            staged.replace(name)
            if ship:
                if token not in row.setdefault('frames',[]): row['frames'].append(token)
                save(rows)
            else:
                if not light: row['alpha']=list(bounds)
                out=im.resize(row['dimensions'][int(light)],Image.Resampling.LANCZOS)
                encode(out,PROJECT/row['webp'][int(light)],light)
        if ship:
            j=3*int(light)
            sheet=Image.new('RGBA',(2304,1440))
            for i in range(49):
                with Image.open(master(key,light,i)) as src:
                    if i in (0,48):
                        idx=j+int(i==48)
                        encode(src.resize(row['dimensions'][idx],Image.Resampling.LANCZOS),PROJECT/row['webp'][idx],light)
                    else:
                        sheet.paste(src.resize((288,240),Image.Resampling.LANCZOS),(((i-1)%8)*288,((i-1)//8)*240))
            encode(sheet,PROJECT/row['webp'][j+2],light)


for key in args:
    if key.startswith('--'): continue
    a=CAT[key]
    row=rows[key]
    t=time.perf_counter()
    try:
        path=PROJECT/row['blend']
        sig=signature(a)
        exists=path.exists()
        custom=exists and digest(path)!=row.get('blendHash')
        rebuild=not exists or '--rebuild' in args
        changed=rebuild or custom or '--force' in args
        if changed: row['frames']=[]
        progress(rows,key,'Modeling',error='',test='Pending')
        bpy.ops.wm.read_factory_settings(use_empty=True)
        if key in APPROVED:
            path.parent.mkdir(exist_ok=True,parents=True)
            if not exists or digest(path)!=APPROVED[key]['blend']:
                tmp=path.with_suffix('.tmp')
                shutil.copyfile(STUDY/'models'/f'{key}-C.blend',tmp)
                tmp.replace(path)
            bpy.ops.wm.open_mainfile(filepath=str(path),load_ui=False,use_scripts=False)
            if bpy.context.scene.get('study_variant')!='C': raise ValueError('Unapproved source')
            row.update(source='approved-C',profile=key)
        else:
            if rebuild: model(a,path)
            else: bpy.ops.wm.open_mainfile(filepath=str(path),load_ui=False,use_scripts=False)
            scene=bpy.context.scene
            if scene.get('art_version')!=VERSION: raise ValueError('Wrong art version')
            row.update(source='generated',profile=scene['profile'],modifiedParts=scene['refined_count'],
                       details=scene['refined_parts'].split(','))
        progress(rows,key,'Modeled',signature=sig,blendHash=digest(path))
        progress(rows,key,'Rendering')
        start=time.perf_counter()
        render(a,row,changed)
        progress(rows,key,'Rendered',renderSeconds=round(time.perf_counter()-start,2),
                 totalSeconds=round(time.perf_counter()-t,2))
    except Exception as error:
        traceback.print_exc()
        progress(rows,key,'Failed',error=str(error))
    finally:
        meshkit.groups.clear()
        gc.collect()
