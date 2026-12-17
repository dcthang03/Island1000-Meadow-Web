"""Verify the actual saved models, packaging and path consistency, without rewriting production files."""
from pathlib import Path
import sys,json,math
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector
from library import ART,ROOT,PROJECT,ASSETS,digest
from PIL import Image,ImageChops,ImageFilter
from modular_plans import OUT,compile_plans,strip,overlap

config=json.loads(OUT.read_text(encoding='utf8'))
assert config==json.loads(json.dumps(compile_plans())), 'Recompile modular_plans.py'
web=json.loads((PROJECT/'data/modular.js').read_text(encoding='utf8').split('const modular = ')[1].strip().rstrip(';'))
folder=ASSETS/'modular'
rows=json.loads((ROOT/'modular-manifest.json').read_text())
assert len(rows)==len(web['frames'])==45
cam=ART['camera']
u=cam['mPerUnit']
checks={}


def objects(group,label):
    return [o for o in bpy.data.collections[group].objects if o.name.split('.')[0]==label]


def boxes(group,label):
    for item in objects(group,label):
        verts=item.data.vertices
        for off in range(0,len(verts),8):
            pts=[item.matrix_world @ v.co for v in verts[off:off+8]]
            x,y,z=zip(*[(v.x*u,-v.y*u,v.z*u) for v in pts])
            yield [round(v,4) for v in (min(x),min(y),min(z),max(x)-min(x),max(y)-min(y),max(z)-min(z))]


def image(path):
    with Image.open(folder/path) as im:
        alpha=im.getchannel('A')
        assert alpha.getbbox()
        return alpha


def overhead(scene,stairs):
    """Probe walking surfaces across both flights, the turn and both exits."""
    if not stairs:
        return None
    deps=bpy.context.evaluated_depsgraph_get()
    gaps=[]
    def probe(x,y,z):
        origin=Vector((x/u,-y/u,(z+.005)/u))
        hit,point,_,_,obj,_=scene.ray_cast(deps,origin,(0,0,1))
        assert hit and point.z*u-z>=2.1,(scene['model_id'],x,y,z,obj,point)
        gaps.append(point.z*u-z)
    treads=list(boxes('stairs','Treads'))
    assert len(treads)==18*len(stairs)
    assert len(list(boxes('stairs','Half landing')))==len(stairs)
    for s in stairs:
        x,y,w,d=s['void']
        for i in range(2):
            left=x+(1.1 if bool(i)!=s['reverse'] else 0)
            for j in range(9):
                z=(19-j if i else j+1)*s['rise']
                back=y+d-(j+1)*s['run']
                assert any(abs(a-left)<.001 and abs(b-back)<.001 and abs(c+h-z)<.001
                           and width==s['width'] and depth>=s['run']
                           for a,b,c,width,depth,h in treads)
                for dx in (.17,.5,.83):
                    probe(left+dx,back+s['run']/2,z)
            for dx in (.17,.5,.83):
                for dy in (.18,.44,.72):
                    probe(left+dx,y+d+dy,3.25*i)
        for dx in (.17,.5,.83,1.05,1.27,1.6,1.93):
            for dy in (.17,.5,.83):
                probe(x+dx,y+dy,10*s['rise'])
    return dict(samples=len(gaps),minMetres=round(min(gaps),3))


def clearances(f,group):
    # Check the chair seats in the saved scene against the plan, then sweep
    # each one away from its table. Treat closed windows as solid walls.
    seats=[r for r in boxes(group,'chair') if abs(r[2]-f['z']-.44)<.001 and r[5]==.07]
    fixed=[strip(w,w['start'],w['end']) for w in f['walls']]
    fixed+=f['shafts']+[s['void'] for s in f['stairs']]
    fixed+=[h['swing'] for w in f['walls'] for h in w['holes'] if 'swing' in h]
    tables=[r[1:] for r in f['furniture'] if r[0] in ('desk','table')]
    moved=[]
    for item in f['furniture']:
        tag,x,y,w,d=item
        if tag not in ('chair','double'):
            continue
        obstacles=fixed+[r[1:] for r in f['furniture'] if r is not item]
        if tag=='chair':
            assert any(max(abs(a-b) for a,b in zip((x,y,w,d),(r[0],r[1],r[3],r[4])))<.001 for r in seats)
            table=min(tables,key=lambda t:math.hypot(t[0]+t[2]/2-x-w/2,t[1]+t[3]/2-y-d/2))
            assert table[0]<=x+w/2<=table[0]+table[2]
            checks=[[x,y-(.30 if y<table[1] else 0),w,d+.30]]
            moved+=checks
        elif w<d:
            checks=[[x-.64,y+.9,.64,.64],[x+w,y+.9,.64,.64],[x+.48,y+d,.64,.64]]
        else:
            checks=[[x+.9,y-.64,.64,.64],[x+.9,y+d,.64,.64],[x+w,y+.48,.64,.64]]
        for rect in checks:
            assert not any(overlap(rect,r) for r in obstacles),(group,item,rect)
    assert len(moved)==len(seats)
    return len(moved)


def check_circulation(plan):
    """Aisle and public route through the low wing must remain separate."""
    f=plan['floors'][0]
    routes={r['name']:r['path'] for r in f['routes']}
    openings={h['kind']:h['id'] for w in f['walls'] for h in w['holes']}
    assert len(f['stairs'])==1
    assert all(name in routes for name in ('Khách','Bếp','landing'))
    targets=['Ăn',openings['slider']]
    if plan['extra']:
        targets.append('Sinh hoạt' if plan['id']=='C2' else 'Đọc sách')
    for name in targets:
        path=routes[name]
        assert path[0]==routes['Khách'][0]
        assert any(x>=4 for x,y in path) and any(x<4 for x,y in path)
        for (x,y),(a,b) in zip(path,path[1:]):
            assert x==a or y==b
            sweep=[min(x,a)-.32,min(y,b)-.32,abs(x-a)+.64,abs(y-b)+.64]
            assert not any(overlap(sweep,aisle) for aisle in f['aisles'])


def audit(key):
    meta=web['frames'][key]
    p=web['plans'][meta['code']]
    row=rows[key]
    path=ROOT/'models/modular'/(key+'.blend')
    assert digest(path)==row['blendHash']
    bpy.ops.wm.open_mainfile(filepath=str(path),load_ui=False,use_scripts=False)
    scene=bpy.context.scene
    assert scene['model_id']==key and scene['art_version']==ART['art_version']
    assert scene.camera.data.type=='ORTHO' and scene.unit_settings.scale_length==u
    assert scene.cycles.samples==ART['render']['samples']
    assert not bpy.data.collections['roof'].hide_render
    width,height,ax,ay,scale=row['frame']
    err=[]
    for x,y,z in [(0,0,0),(0,0,3.25),(0,7,0),(9,7,6.5),(-3,0,0),(18,7,0),(0,13,0)]:
        point=world_to_camera_view(scene,scene.camera,Vector((x/u,-y/u,z/u)))
        err.extend([abs(point.x*width-ax-(x-y)/u),abs((1-point.y)*height-ay-cam['ground']*(x+y-2*z)/u)])
    assert max(err)*scale<.01
    doors=list(boxes('0-facade','Oak entrance'))
    assert [round(x+w/2,3) for x,y,z,w,d,h in doors]==p['entries']
    assert all(y>=6.98 and z==0 and w==1 and h==2.2 for x,y,z,w,d,h in doors)
    if p['core']=='C1':
        check_circulation(p)
    chairs=0
    for i,f in enumerate(p['floors']):
        base=str(i)+'-'
        chairs+=clearances(f,base+'furniture')
        slabs=list(boxes(base+'slab','Slab'))
        assert all(abs(z+.2-f['z'])<.0001 for x,y,z,w,d,h in slabs)
        net=sum(w*d for x,y,z,w,d,h in slabs)
        void=sum(s['void'][2]*s['void'][3] for s in f['stairs']) if i else 0
        assert abs(f['area']-net-void)<.0001,(key,i,slabs,net,void)
        if p['roof']['low'] and i:
            assert min(r[0] for r in slabs)==4
        for key2 in ('double','prep','sink','hob','wardrobe'):
            items=[item for item in f['furniture'] if item[0]==key2]
            meshes=list(boxes(base+'furniture',key2))
            for tag,x,y,w,d in items:
                assert any(max(abs(a-b) for a,b in zip((x,y,w,d),(r[0],r[1],r[3],r[4])))<.0002 for r in meshes),(tag,x,y,w,d)
        assert all(r['path'] for r in f['routes'])
    stairs=p['floors'][0]['stairs']
    gap=overhead(scene,stairs)
    if not stairs:
        assert 'stairs' not in bpy.data.collections
    for name,sha in row['files'].items():
        assert digest(folder/name)==sha
    day=image(key+'.webp')
    geom=day.point(lambda t:255 if t>15 else 0).filter(ImageFilter.MaxFilter(3))
    for suffix in ['-light']+(['-addition'] if p['extra'] else []):
        layer=image(key+suffix+'.webp')
        assert not ImageChops.subtract(layer.point(lambda v:255 if v>=128 else 0),geom).getbbox()
    return dict(doors=len(doors),stairs=len(stairs),area=p['total'],cameraErrorPx=max(err)*scale,
                hash=row['blendHash'],floors=len(p['floors']),headroom=gap,chairsTested=chairs)


targets=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
for key in rows:
    if targets and key.split('-')[1] not in targets:
        continue
    print(key,flush=True)
    checks[key]=audit(key)
if not targets:
    (ROOT/'reports/modular/models.json').write_text(json.dumps(checks,indent=2)+'\n')
print('Verified',len(checks),'models')
