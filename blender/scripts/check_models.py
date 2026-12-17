"""Read-only Blender audit. Open each production file and check its camera and animation."""
from pathlib import Path
import sys, math
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from library import *
import bpy, studio, re
import numpy as np
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

def measure(meshes,profile):
    # Work on saved local vertex positions. Check every matching solid, including
    # rotated façades and columns at different heights, independent of the worker.
    rules={'Mullion':(1,.23,'bar',.02),'Stone jamb':(1,.52,'jamb',.055),
           'Window stile':(1,.22,'jamb',.025),'Portal':(1,.8,'mould',.05),
           'Timber fascia':(4,.73,'fascia',.06),'Wrought rail':(4,.19,'iron',.035),
           'Abacus':(4,.52,'mould',.065),'Sash':(4,.28,'bar',0),
           'Fenestration':(1,.24,'bar',0),'Handrail':(1,.6,'iron',.13)}
    ratios=ART['profiles'][profile]
    millimetres=1000*ART['camera']['mPerUnit']
    result={}
    for obj in meshes:
        name=re.sub(r'\.\d+$','',obj.data.name)
        if name not in rules or (name=='Handrail' and profile!='civic'): continue
        index,before,field,bevel=rules[name]
        vertices=obj.data.vertices
        v=np.empty(3*len(vertices),dtype=np.float32)
        vertices.foreach_get('co',v)
        vertices=v.reshape(-1,8,3)
        length=np.linalg.norm(vertices[:,index]-vertices[:,0],axis=1)
        after=before*ratios[field]
        assert max(abs(length-after))<.0001,(obj.name,length.min(),length.max(),after)
        if bevel:
            width=next(m.width for m in obj.modifiers if m.type=='BEVEL')
            assert abs(width-bevel*ratios['bevel'])<1e-5,(obj.name,width)
        item=result.setdefault(name,dict(count=0,mm=round(float(length.mean())*millimetres,3),
                                        factor=ratios[field]))
        item['count']+=len(length)
    return result


rows=load()
result={}
locked()
partial='--ready' in sys.argv
for a in CONFIG:
    key=a['id']
    if partial and not complete(rows[key]): continue
    row=rows[key]
    path=PROJECT/row['blend']
    assert digest(path)==row['blendHash'],key
    assert row['art_version']==VERSION
    if key in APPROVED:
        assert digest(path)==APPROVED[key]['blend']
        assert digest(master(key))==APPROVED[key]['png']
    bpy.ops.wm.open_mainfile(filepath=str(path),load_ui=False,use_scripts=False)
    s=bpy.context.scene
    assert s.get('model_id')==key,(key,s.get('model_id'))
    assert s.camera.data.type=='ORTHO' and s.render.engine=='CYCLES'
    assert s.render.film_transparent and s.cycles.samples==48 and s.view_settings.view_transform=='AgX'
    if key in APPROVED:
        assert s['study_variant']=='C'
    else:
        assert s['art_version']==VERSION and s['refined_count']>0
        assert s['profile']==row['profile'] and s['refined_count']==row['modifiedParts']
    def close(actual,expected):
        assert abs(actual-expected)<.00001,(key,actual,expected)
    assert not s.cycles.use_fast_gi
    assert s.cycles.use_denoising and s.cycles.seed==a['seed']
    assert s.view_settings.look==ART['color']['look']
    close(s.view_settings.exposure,ART['color']['exposure'])
    close(s.camera.rotation_euler.x, math.pi/2-studio.ELEVATION)
    close(s.camera.rotation_euler.z, math.pi/4)
    sun=next(light for light in bpy.data.lights if light.type=='SUN')
    close(sun.energy,ART['lighting']['energy'])
    close(sun.angle,math.radians(ART['lighting']['angle']))
    close(s.world.node_tree.nodes.get('Background').inputs[1].default_value,ART['lighting']['strength'])
    assert not any(n.type=='AMBIENT_OCCLUSION' for mat in bpy.data.materials if mat.node_tree for n in mat.node_tree.nodes)
    meshes=[o for o in s.objects if o.type=='MESH']
    record=dict(art_version=VERSION,profile=row['profile'],meshes=len(meshes),faces=sum(len(o.data.polygons) for o in meshes),
                materials=len(bpy.data.materials),collections=len(bpy.data.collections),hash=digest(path))
    assert min(record[k] for k in ('faces','meshes','materials','collections'))>0
    record['dimensions']=measure(meshes,row['profile'])
    if a['kind'] in HOUSE: assert len(record['dimensions'])>=3,key
    sw,sh,u,v={'D':(840,500,424,269),'E':(288,240,144,165)}.get(a['phase'],(320,300,160,210))
    if a.get('size'):
        sw,sh,u,v=(112,128,56,68) if a['size']==2 else (224,196,112,80)
    errors=[]
    def project(x,y,z):
        p=world_to_camera_view(s,s.camera,Vector((x,-y,z)))
        errors.extend([abs(p.x*sw-(u+x-y)),abs((1-p.y)*sh-(v+.53*(x+y)-1.06*z))])
    for x,y,z in [(0,0,0),(52,0,0),(106,106,0),(-30,55,0),(0,6,69.16)]:
        project(x,y,z)
    if key=='steamship':
        pivot=bpy.data.objects['Keel | waterline pivot']
        assert all(o.parent==pivot for o in meshes)
        assert s.frame_start==0 and s.frame_end==48
        for frame in range(49):
            s.frame_set(frame)
            assert abs(pivot.rotation_euler.z+math.pi*frame/48)<1e-5
            assert pivot.location.length<1e-6 and all(abs(v-1)<1e-6 for v in pivot.scale)
            project(0,0,0)
        record['angles']=49
    record['maxProjectionError']=max(errors)
    assert max(errors)<.002,(key,errors)
    result[key]=record
(REPORT/('models-partial.json' if partial else 'models.json')).write_text(json.dumps(result,indent=2),encoding='utf8')
print('Opened',len(result),'blends, max error',max(r['maxProjectionError'] for r in result.values()))
