"""Isolated, deterministic three-model study. Run with Blender -b, never publishes to game."""
import sys, os, json, hashlib, time, re
from pathlib import Path
import bpy
import numpy as np

HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path[:0] = [str(HERE),str(HERE.parents[1]/'scripts')]
from library import PROJECT, ROOT, WORK, load, locked, digest, master
from PIL import Image, ImageChops, ImageStat
import studio

IDS = ('cottage','town','villa')
rows = load()
locked()
os.environ.setdefault('OPTIX_CACHE_PATH',str(WORK))
for name in ['models','images','checks']:
    (HERE/name).mkdir(parents=True,exist_ok=True)
args = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
versions = [v for v in 'ABC' if v in args] or list('ABC')
targets = [k for k in IDS if k in args] or IDS

def name(obj):
    return re.sub(r'\.\d+$','',obj.data.name)

def vertices(obj):
    raw=np.empty(len(obj.data.vertices)*3,dtype=np.float32)
    obj.data.vertices.foreach_get('co',raw)
    return raw.reshape(-1,3)

def mesh_info(obj):
    v=vertices(obj)
    first=v[:len(obj.data.polygons[0].vertices)*2]
    return dict(group=obj.users_collection[0].name,part=name(obj),vertices=len(v),
        sampleSpan=np.ptp(first,axis=0).astype(float).round(6).tolist(),
        span=np.ptp(v,axis=0).astype(float).round(6).tolist(),
        bevel=next((round(m.width,6) for m in obj.modifiers if m.type=='BEVEL'),0),
        coords=hashlib.sha256(v.tobytes()).hexdigest())

def settings(s):
    sun=next(o for o in s.objects if o.type=='LIGHT')
    bg=s.world.node_tree.nodes.get('Background')
    return dict(camera=[*s.camera.location,*s.camera.rotation_euler,s.camera.data.ortho_scale,
            s.camera.data.shift_x,s.camera.data.shift_y],lens=s.camera.data.type,
        resolution=[s.render.resolution_x,s.render.resolution_y,s.render.pixel_aspect_x,s.render.pixel_aspect_y],
        sun=[sun.data.energy,sun.data.angle,*sun.data.color,*sun.rotation_euler],
        world=[*bg.inputs[0].default_value,bg.inputs[1].default_value],
        cycles=[s.cycles.samples,s.cycles.seed,s.cycles.max_bounces,s.cycles.diffuse_bounces,
            s.cycles.use_denoising,s.cycles.adaptive_threshold],
        color=[s.view_settings.view_transform,s.view_settings.look,s.view_settings.exposure],
        materialNodes={m.name:len(m.node_tree.nodes) for m in bpy.data.materials if m.node_tree},
        aoNodes=sum(n.type=='AMBIENT_OCCLUSION' for m in bpy.data.materials if m.node_tree for n in m.node_tree.nodes),
        aoFastGI=getattr(s.cycles,'use_fast_gi',None),scale=s.unit_settings.scale_length)

def render(key,version):
    tag=f'{key}-{version}'
    out=HERE/'images'/(tag+'.png')
    info=HERE/'checks'/(tag+'.json')
    if out.exists() and info.exists() and '--force' not in args:
        print('Existing study',tag)
        return
    production=PROJECT/rows[key]['blend']
    assert digest(production)==rows[key]['blendHash']
    bpy.ops.wm.open_mainfile(filepath=str(production),load_ui=False,use_scripts=False)
    s=bpy.context.scene
    assert s.get('model_id')==key and s.render.engine=='CYCLES' and s.cycles.samples==48
    meshes=[o for o in s.objects if o.type=='MESH']
    before={o.name:mesh_info(o) for o in meshes}
    setup=settings(s)
    assert setup['lens']=='ORTHO'
    if version!='A':
        from details import refine
        refine(key,version,meshes)
        bpy.context.view_layer.update()
        s['study_variant']=version
        bpy.context.preferences.filepaths.save_version=0
        bpy.ops.wm.save_as_mainfile(filepath=str(HERE/'models'/(tag+'.blend')),compress=True,copy=True)
    after={o.name:mesh_info(o) for o in meshes}
    assert settings(s)==setup
    for k,a in before.items():
        if a['part'] in ('Meadow','Footing','Wall leaf','Floor slab','Gable wall','Pantiles','Slate courses','Pool coping'):
            assert a==after[k],k
    assert s.render.film_transparent and s.render.resolution_percentage==100
    studio.device('--cpu' in args)
    raw=WORK/('study-'+tag+'.png')
    s.render.filepath=str(raw)
    start=time.perf_counter()
    bpy.ops.render.render(write_still=True)
    elapsed=round(time.perf_counter()-start,3)
    size=tuple(rows[key]['dimensions'][0])
    with Image.open(raw) as day:
        im=day.convert('RGBa').resize(size,Image.Resampling.LANCZOS).convert('RGBA')
    with Image.open(master(key)) as old:
        diff=ImageChops.difference(old.convert('RGBA'),im)
        difference=ImageStat.Stat(diff).mean
    bounds=im.getchannel('A').getbbox()
    assert bounds and min(*bounds[:2],size[0]-bounds[2],size[1]-bounds[3])>4
    im.save(out,compress_level=5)
    report=dict(id=key,variant=version,sourceHash=digest(production),seconds=elapsed,settings=setup,
        output=size,alpha=bounds,meanDeltaVsApproved=difference,pngHash=digest(out),meshes=after)
    info.write_text(json.dumps(report,indent=1,ensure_ascii=False),encoding='utf8')
    print(tag,elapsed,'s',bounds,'mean diff',difference,flush=True)

def material_snapshot(m):
    if not m.node_tree:
        return list(m.diffuse_color)
    def value(socket):
        val=getattr(socket,'default_value',None)
        return list(val) if hasattr(val,'__len__') and not isinstance(val,str) else val
    tree=m.node_tree
    return [[(n.name,n.type,[(sock.name,value(sock)) for sock in n.inputs]) for n in tree.nodes],
            [(l.from_node.name,l.from_socket.name,l.to_node.name,l.to_socket.name) for l in tree.links]]

def verify():
    result={}
    for key in IDS:
        origin=PROJECT/rows[key]['blend']
        for letter in 'ABC':
            tag=key+'-'+letter
            file=origin if letter=='A' else HERE/'models'/(tag+'.blend')
            bpy.ops.wm.open_mainfile(filepath=str(file),load_ui=False,use_scripts=False)
            ref=json.loads((HERE/'checks'/(tag+'.json')).read_text(encoding='utf8'))
            s=bpy.context.scene
            assert s.get('model_id')==key
            assert letter=='A' or s.get('study_variant')==letter
            meshes=[o for o in s.objects if o.type=='MESH']
            info={o.name:mesh_info(o) for o in meshes}
            assert info==ref['meshes'] and settings(s)==ref['settings'],tag
            mats={m.name:material_snapshot(m) for m in bpy.data.materials}
            placement={o.name:(list(o.location),list(o.rotation_euler),list(o.scale),
                               [mat.name for mat in o.data.materials]) for o in meshes}
            whole=np.concatenate([vertices(o) for o in meshes])
            extent=np.stack([whole.min(axis=0),whole.max(axis=0)])
            if letter=='A':
                original=info
                originalSetup=settings(s)
                reference=(mats,placement,extent)
            assert settings(s)==originalSetup
            assert mats==reference[0] and placement==reference[1],tag
            assert np.allclose(extent,reference[2],atol=.0001), (tag,extent,reference[2])
            result[tag]=dict(sha256=digest(file),objects=len(info),
                edited=sum(v!=original[k] for k,v in info.items()),extent=extent.tolist(),
                materials=len(mats),passed=True)
            print(tag, result[tag]['edited'],'changed mesh groups, fixed overall size',flush=True)
    (HERE/'checks/reopened.json').write_text(json.dumps(result,indent=2),encoding='utf8')

if '--verify' in args:
    verify()
else:
    for key in targets:
        for version in versions:
            render(key,version)
locked()
