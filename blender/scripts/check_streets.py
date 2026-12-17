"""Read-only inspection of the C library, new editable sources, animation and exports."""
import sys, math, zipfile
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from library import *
from PIL import Image,ImageChops
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
import bpy

locked()
archive=ROOT/'rollback/meadow-before-streets.zip'
if archive.exists():
    with zipfile.ZipFile(archive) as z:
        path=next(n for n in z.namelist() if n.endswith('production-manifest.json'))
        assert z.read(path)==MANIFEST.read_bytes()
old=json.loads(MANIFEST.read_text(encoding='utf8'))
assert len(old)==87
for key,r in old.items():
    assert r['status']=='Verified' and digest(PROJECT/r['blend'])==r['blendHash'] and complete(r),key
meadow=json.loads((PROJECT/'data/streets-art.js').read_text(encoding='utf8').split('=',1)[1].strip(' ;\r\n'))
rows=json.loads((ROOT/'streets-manifest.json').read_text(encoding='utf8'))
assert set(rows)==set(meadow['vehicles'])|set(meadow['models']) and len(rows)==73
report=dict(version=VERSION,originals=len(old),originalManifest=digest(MANIFEST),models={},sheets={},frames=0)
for key,path in meadow['files'].items():
    src=PROJECT/path
    with Image.open(src) as im:
        assert im.mode=='RGBA' and im.getextrema()[3][0]==0
        report['sheets'][key]=dict(size=im.size,bytes=src.stat().st_size,sha256=digest(src))
for key,r in rows.items():
    src=PROJECT/r['model']
    assert r['render']=='Rendered' and digest(src)==r['hash'],key
    bpy.ops.wm.open_mainfile(filepath=str(src),load_ui=False,use_scripts=False)
    s=bpy.context.scene
    assert s['model_id']==key and s['art_version']==VERSION and s['seed']==r['seed']
    assert s.render.engine==ART['render']['engine'] and s.render.film_transparent
    assert s.camera.data.type=='ORTHO' and s.cycles.samples==ART['render']['samples']
    assert s.view_settings.view_transform==ART['color']['transform'] and s.view_settings.look==ART['color']['look']
    assert abs(s.camera.rotation_euler.x-math.radians(90-ART['camera']['elevation']))<1e-5
    objects=[o for o in s.objects if o.type=='MESH']
    assert objects and all(len(o.data.polygons) and len(o.data.materials) for o in objects)
    info=report['models'][key]=dict(meshes=len(objects),faces=sum(len(o.data.polygons) for o in objects),sha256=r['hash'])
    w,h,ax,ay,k=r['frame']
    errors=[]
    def check(pt):
        p=world_to_camera_view(s,s.camera,pt)
        x,y,z=pt
        errors.extend([abs(p.x*w-ax-x-y),abs((1-p.y)*h-ay-.53*(x-y-2*z))])
    for pt in [(0,0,0),(1,0,0),(0,-1,0),(0,0,1)]:check(Vector(pt))
    folder=ROOT/'renders/streets'/key
    for name,sha in r['frames'].items():
        path=folder/name
        assert digest(path)==sha
        with Image.open(path) as im:
            assert im.mode==('L' if '-lit' in name else 'RGBA') and im.size==(w*k,h*k)
            x,y,right,bottom=im.getbbox()
            assert min(x,y,w*k-right,h*k-bottom)>0
        report['frames']+=1
    if key in 'YE':
        spec=r['vehicle']
        assert all(meadow['vehicles'][key][n]==v for n,v in spec.items())
        assert len(r['frames'])==152 and spec['headings']==64
        wheel=next(o for o in objects if 'Wheel | Rubber' in o.name)
        contacts=[v.co for v in wheel.data.vertices if abs(v.co.z)<.0001]
        assert len(contacts)>=8
        info['wheelbase']=max(v.x for v in contacts)-min(v.x for v in contacts)
        assert abs(info['wheelbase']-spec['wheelbase'])<1e-4
        for i in range(76):
            s.frame_set(i)
            for pt in contacts:check(wheel.matrix_world@pt)
        info['doorDifferences']=[]
        for i in range(3):
            with Image.open(folder/f'00-{i}.png') as a, Image.open(folder/f'00-{i+1}.png') as b:
                rect=ImageChops.difference(a.convert('RGB'),b.convert('RGB')).getbbox()
                assert rect
                info['doorDifferences'].append(rect)
    info['maxProjectionError']=max(errors)
    assert max(errors)<.001,key
assert report['frames']==375 and len(report['sheets'])==5
(ROOT/'reports/streets/models.json').write_text(json.dumps(report,indent=2),encoding='utf8')
print('OK',len(rows),'Blender files and',report['frames'],'master images. C unchanged:',len(old))
