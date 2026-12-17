"""Render comparison tints from visible Cycles surface positions, including occlusion."""
import sys, os, json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from library import ROOT, ART, WORK, ASSETS, digest
os.environ.setdefault('OPTIX_CACHE_PATH',str(WORK))
import bpy
from PIL import Image
import studio

models=ROOT/'models/modular'
assets=ASSETS/'modular'
manifest=ROOT/'modular-masks.json'
data=json.loads((ROOT/'config/modular_houses.json').read_text(encoding='utf8'))
rows=json.loads((ROOT/'modular-manifest.json').read_text())
cache=json.loads(manifest.read_text()) if manifest.exists() else {}
args=sys.argv[sys.argv.index('--')+1:]
targets=[arg for arg in args if not arg.startswith('--')]


def tint(scene,rect,dest,frame):
    studio.device('--cpu' in args)
    studio.window_pass()
    mat=bpy.data.materials.new('Bay extent')
    mat.use_nodes=True
    t=mat.node_tree
    t.nodes.clear()
    point=t.nodes.new('ShaderNodeNewGeometry')
    xyz=t.nodes.new('ShaderNodeSeparateXYZ')
    t.links.new(point.outputs['Position'],xyz.inputs[0])
    def expr(kind,value,other):
        node=t.nodes.new('ShaderNodeMath')
        node.operation=kind
        t.links.new(value,node.inputs[0])
        if isinstance(other,(float,int)):
            node.inputs[1].default_value=other
        else:
            t.links.new(other,node.inputs[1])
        return node.outputs[0]
    x,y,w,d=rect
    u=1/ART['camera']['mPerUnit']
    if y:
        mask=expr('LESS_THAN',xyz.outputs[1],-u*y)
        # The roof of the parent and its front trim overhang the seam.
        is_shed = scene['plan']=='C3'
        mask=expr('MULTIPLY',mask,expr('LESS_THAN',xyz.outputs[0],u*(x+w+(.12 if is_shed else .4))))
        if is_shed:
            mask=expr('MULTIPLY',mask,expr('LESS_THAN',xyz.outputs[2],u*3.84))
    elif x<0:
        mask=expr('LESS_THAN',xyz.outputs[0],u*(x+w))
    else:
        mask=expr('GREATER_THAN',xyz.outputs[0],u*x)
    emit=t.nodes.new('ShaderNodeEmission')
    t.links.new(mask,emit.inputs[0])
    t.links.new(emit.outputs[0],t.nodes.new('ShaderNodeOutputMaterial').inputs[0])
    scene.view_layers[0].material_override=mat
    raw=WORK/'modular-mask.png'
    scene.render.filepath=str(raw)
    bpy.ops.render.render(write_still=True)
    with Image.open(raw) as im:
        alpha=im.getchannel('R').resize((frame[0]*frame[4],frame[1]*frame[4]),Image.Resampling.LANCZOS)
        assert alpha.point(lambda a:255 if a>230 else 0).getbbox()
        overlay=Image.new('RGB',alpha.size,(255,139,55))
        overlay.putalpha(alpha)
        overlay.save(dest,lossless=True,method=5)


for key,row in rows.items():
    code,style=key.split('-')
    rect=data['plans'][code]['extra']
    if not rect or targets and not any(v in ('all','resume',code,style,key) for v in targets):
        continue
    out=assets/(key+'-addition.webp')
    sig=row['blendHash']+digest(__file__)+str(rect)
    if out.exists() and cache.get(key)==[sig,digest(out)]:
        continue
    path=models/(key+'.blend')
    assert digest(path)==row['blendHash']
    bpy.ops.wm.open_mainfile(filepath=str(path),load_ui=False,use_scripts=False)
    scene=bpy.context.scene
    assert scene['model_id']==key
    tint(scene,rect,out,row['frame'])
    cache[key]=[sig,digest(out)]
    tmp=manifest.with_suffix('.tmp')
    tmp.write_text(json.dumps(cache,indent=2)+'\n')
    tmp.replace(manifest)
