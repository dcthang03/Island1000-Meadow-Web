"""Cycles worker. Run with blender -b --factory-startup -P blender/scripts/streets.py -- pilot|bus|green|roads|street|all."""
from pathlib import Path
import sys,math,random,time,traceback
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from library import *
import bpy,studio
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
from PIL import Image
from components import meshkit,buses
from materials import palette,collections
from components import meadow

args=sys.argv[sys.argv.index('--')+1:]
target=args[0]
out=ROOT/'renders/streets'
out.mkdir(parents=True,exist_ok=True)
modelRoot=ROOT/'models/streets'
modelRoot.mkdir(parents=True,exist_ok=True)
manifest=ROOT/'streets-manifest.json'
records=json.loads(manifest.read_text(encoding='utf8')) if manifest.exists() else {}
os.environ.setdefault('OPTIX_CACHE_PATH',str(WORK))

def save():
    tmp=manifest.with_suffix('.tmp')
    tmp.write_text(json.dumps(records,ensure_ascii=False,indent=2),encoding='utf8')
    tmp.replace(manifest)

def materials():
    lib=palette.create()
    collections.extend(lib)
    for name,code in dict(Yellow='f6a91a',Honey='e69718',Rubber='202731',Rail='192d36',
         Alloy='b4c6c7',Cognac='a15a39',OceanSeat='254459',LagoonSeat='228984',
         Turquoise='2fc6be',Headlamp='fff7cc',Amber='ff7b15',StopRed='b82024',
         BusGlass='154453',SkyGlass='18596c',**meadow.COLORS).items():
        mat=lib[name]=bpy.data.materials.new(name)
        mat.use_nodes=True
        mat.diffuse_color=palette.linear(code)
        tree=mat.node_tree
        bs=tree.nodes.get('Principled BSDF')
        bs.inputs['Base Color'].default_value=mat.diffuse_color
        bs.inputs['Roughness'].default_value=.3 if name in ['Yellow','Alloy','Rail'] else .65
        if name=='Alloy':bs.inputs['Metallic'].default_value=.58
        if name in ('BusGlass','SkyGlass'):
            bs.inputs['Roughness'].default_value=.16
            mix=tree.nodes.new('ShaderNodeMixShader')
            mix.inputs[0].default_value=.58 if name=='BusGlass' else .84
            clear=tree.nodes.new('ShaderNodeBsdfTransparent')
            clear.inputs[0].default_value=(.79,.95,1,1)
            tree.links.new(bs.outputs[0],mix.inputs[1])
            tree.links.new(clear.outputs[0],mix.inputs[2])
            tree.links.new(mix.outputs[0],tree.nodes.get('Material Output').inputs[0])
            mat['window_light']=(1,.62,.27,1)
    # A fine, low-contrast aggregate in the same object coordinates as paving.
    mat=lib['Asphalt']=lib['Slate2'].copy()
    tree=mat.node_tree
    for node in tree.nodes:
        if node.type=='TEX_NOISE':node.inputs['Scale'].default_value=3.18
        if node.type=='VALTORGB':
            for el,col in zip(node.color_ramp.elements,['444647','64625f']):el.color=palette.linear(col)
        if node.type=='BUMP':node.inputs['Distance'].default_value=.031
    return lib

def frame(scene,w,h,ax,ay,k):
    raw=h*k*math.sin(studio.ELEVATION)/ART['camera']['ground']
    camera=scene.camera
    camera.data.ortho_scale=w/math.sqrt(2)
    camera.data.shift_x=(w/2-ax)/w
    camera.data.shift_y=(ay-h/2)*raw/h/(k*w)
    camera.location=camera.rotation_euler.to_matrix() @ Vector((0,0,350))
    scene.render.resolution_x=w*k
    scene.render.resolution_y=round(raw)
    scene.render.pixel_aspect_y=10*raw/round(raw)
    scene['height_web']=h*k
    bpy.context.view_layer.update()

def saloon_pass():
    studio.window_pass()
    # Blend the lit seat backs and handrails through the same glass as the beauty pass.
    powers={'LagoonSeat':.75,'Cognac':.36,'OceanSeat':.19,'Pearl':.23,'Champagne':.91,
            'Alloy':.63,'Graphite':.27,'Turquoise':.83,'Headlamp':1,'BusGlass':.16,'SkyGlass':.09}
    for material in bpy.data.materials:
        if material.name not in powers: continue
        nodes=material.node_tree.nodes
        links=material.node_tree.links
        light=next(n for n in nodes if n.type=='EMISSION')
        power=powers[material.name]
        light.inputs[0].default_value=(power,power,power,1)
        if material.name not in ('BusGlass','SkyGlass'):continue
        out=next(n for n in nodes if n.type=='OUTPUT_MATERIAL')
        mix=nodes.new('ShaderNodeMixShader')
        mix.inputs[0].default_value=.86
        links.new(light.outputs[0],mix.inputs[1])
        links.new(nodes.new('ShaderNodeBsdfTransparent').outputs[0],mix.inputs[2])
        links.new(mix.outputs[0],out.inputs[0])

def produce(key,spec):
    group,w,h,ax,ay,k=spec
    bus=group=='bus'
    path=modelRoot/(key+'.blend')
    seed=400000+int(hashlib.sha256(key.encode()).hexdigest()[:6],16)%100000
    rec=records.setdefault(key,dict(art_version=VERSION,seed=seed,group=group,
            frame=list(spec[1:]),model=str(path.relative_to(PROJECT).as_posix()),frames={},seconds=0))
    if bus:rec['vehicle']=dict(buses.SPECS[key],headings=buses.DIRECTIONS)
    folder=out/key
    folder.mkdir(exist_ok=True)
    expected=[(i,0) for i in range(buses.DIRECTIONS)]+[(i,d) for i in range(0,buses.DIRECTIONS,buses.DIRECTIONS//4) for d in [1,2,3]] if bus else [(0,0)]
    if target=='pilot' and bus:expected=[(0,0),(16,0),(0,3)]
    tasks=[(i,d,l) for l in range(2 if bus else 1) for i,d in expected]
    def filename(i,d,l):return f'{i:02}-{d}'+('-lit' if l else '')+'.png'
    missing=[t for t in tasks if not (folder/filename(*t)).exists() or rec['frames'].get(filename(*t))!=digest(folder/filename(*t))]
    rebuild='--rebuild' in args and target in (key,'pilot')
    if rebuild:
        if path.exists():
            archived=WORK/(key+'-'+digest(path)[:12]+'.blend')
            if not archived.exists(): archived.write_bytes(path.read_bytes())
        missing=tasks
        rec['frames']={}
    if '--lighting' in args and bus:missing=[t for t in tasks if t[2] or t in missing]
    if not missing and path.exists() and digest(path)==rec.get('hash'):
        if rec['render']!='Rendered' and len(rec['frames'])==(2*(buses.DIRECTIONS+12) if bus else 1):
            rec.update(render='Rendered',test='Pending',error='')
            save()
        return
    if not path.exists():
        missing=tasks
        rec['frames']={}
    start=time.perf_counter()
    if path.exists() and digest(path)!=rec.get('hash'):
        missing=tasks
        rec.update(frames={},hash=digest(path))
    rec.update(render='Rendering',test='Pending',error='')
    save()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    if not path.exists() or rebuild:
        s=bpy.context.scene
        studio.setup(dict(size=2,seed=seed,id=key),ART['render']['samples'])
        frame(s,w,h,ax,ay,k)
        random.seed(seed)
        if bus:buses.build(key)
        else:meadow.build(key)
        meshkit.flush(materials())
        if bus:s['headings']=len(buses.animate(s,key))
        s['art_version']=VERSION
        bpy.context.view_layer.update()
        bpy.context.preferences.filepaths.save_version=0
        bpy.ops.wm.save_as_mainfile(filepath=str(path),compress=True)
        rec['hash']=digest(path)
        save()
    else:bpy.ops.wm.open_mainfile(filepath=str(path),load_ui=False,use_scripts=False)
    s=bpy.context.scene
    assert s['art_version']==VERSION and s['model_id']==key
    studio.device('--cpu' in args)
    s.render.use_persistent_data=bus
    lights=False
    errors=[]
    for i,d,l in missing:
        if l and not lights:saloon_pass();lights=True
        s.frame_set(i if d==0 else buses.DIRECTIONS+i//(buses.DIRECTIONS//4)*3+d-1)
        points=[(0,0,0),(1,0,0),(0,1,0),(0,0,1)]
        if bus:
            root=bpy.data.objects['Axle midpoint | road plane']
            assert abs(root.rotation_euler.z+2*math.pi*i/buses.DIRECTIONS)<1e-5
            for side in [-1,1]:
                for axle in [-1,1]:
                    pt=root.matrix_world @ Vector((axle*rec['vehicle']['wheelbase']/2,side*3.25,0))
                    points.append((pt.x,-pt.y,pt.z))
        for x,y,z in points:
            p=world_to_camera_view(s,s.camera,Vector((x,-y,z)))
            errors.extend([abs(p.x*w-(ax+x-y)),abs((1-p.y)*h-(ay+.53*(x+y)-1.06*z))])
        assert max(errors)<.001,errors
        rec['projectionError']=max(errors)
        raw=WORK/'meadow-current.png'
        s.render.filepath=str(raw)
        bpy.ops.render.render(write_still=True)
        name=filename(i,d,l)
        dest=folder/name
        with Image.open(raw) as src:
            im=src.convert('RGBA').resize((w*k,h*k),Image.Resampling.LANCZOS)
        if l:im=im.getchannel('R').point(lambda v:0 if v<8 else v)
        bounds=im.getbbox()
        if not bounds or min(bounds[0],bounds[1],w*k-bounds[2],h*k-bounds[3])<1:raise ValueError((name,bounds,spec))
        tmp=dest.with_suffix('.tmp')
        im.save(tmp,format='PNG',compress_level=3)
        tmp.replace(dest)
        rec['frames'][name]=digest(dest)
        rec['seconds']+=round(time.perf_counter()-start,3)
        start=time.perf_counter()
        save()
    rec['render']='Rendered' if len(rec['frames'])==(2*(buses.DIRECTIONS+12) if bus else 1) else 'Pilot'
    save()
    print(key,rec['render'],len(rec['frames']),flush=True)

failed=[]
assets={**{i:('bus',44,36,22,23,8) for i in 'YE'},**meadow.ASSETS}
if target=='resume':target='all'
if target not in ('all','pilot','bus','green','street','roads') and target not in assets:
    raise ValueError('Unknown target '+target)
if '--rebuild' in args and target not in assets and target!='pilot':
    raise ValueError('Rebuild one model by its ID')
for key,spec in assets.items():
    if target not in ('all',key,spec[0]) and not (target=='pilot' and key in ('Y','E','lime','stop0','node15','street0')):continue
    try:produce(key,spec)
    except Exception as exc:
        traceback.print_exc()
        records[key].update(render='Failed',error=str(exc))
        failed.append(key)
        meshkit.groups.clear()
        save()
if failed:raise RuntimeError(failed)
