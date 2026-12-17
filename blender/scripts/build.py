"""blender -b --factory-startup --python-exit-code 1 -P blender/scripts/build.py -- cottage"""
import argparse
import os
import json
import sys
from pathlib import Path

import bpy

ROOT = Path(__file__).resolve().parents[1]
os.environ.setdefault('OPTIX_CACHE_PATH', str(ROOT/'.work'))
sys.dont_write_bytecode = True
sys.path[:0] = [str(ROOT), str(ROOT/'scripts'), str(ROOT/'.deps')]
import studio
from components import houses, meshkit
from materials import palette
from export import sprite, publish

items = json.loads((ROOT/'config/houses.json').read_text(encoding='utf8'))
parser = argparse.ArgumentParser()
parser.add_argument('model',nargs='?',default='all',choices=['all']+[i['id'] for i in items])
mode = parser.add_mutually_exclusive_group()
mode.add_argument('--saved',action='store_true',help='Require an existing .blend')
mode.add_argument('--rebuild',action='store_true',help='Regenerate geometry and replace the .blend')
parser.add_argument('--cpu',action='store_true')
parser.add_argument('--samples',type=int,default=48)
parser.add_argument('--draft',action='store_true',help='Quick proof only. Never changes models or game assets')
parser.add_argument('--publish',action='store_true',help='Repack existing renders only')
args = parser.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
if not args.draft or args.publish or args.rebuild:
    parser.error('Phase A is locked. Use render.bat for production or --draft for a temporary proof.')
for directory in ['models/2x2','models/4x4','renders/preview','renders/hd','renders/lights','.work']:
    (ROOT/directory).mkdir(parents=True,exist_ok=True)


def render(path):
    bpy.context.scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)


def build(item):
    key = item['id']
    n = item['size']
    path = ROOT/'models'/f'{n}x{n}'/(item['name']+'.blend')
    print('Building',key,flush=True)
    if args.saved or (path.exists() and not args.rebuild and not args.draft):
        bpy.ops.wm.open_mainfile(filepath=str(path))
        if bpy.context.scene.get('model_id') != key:
            raise ValueError('Unexpected scene '+str(path))
    else:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        studio.setup(item,args.samples)
        houses.design(item)
        meshkit.flush(palette.create())
        bpy.context.view_layer.update()
        if not args.draft:
            bpy.context.preferences.filepaths.save_version = 0
            bpy.ops.wm.save_as_mainfile(filepath=str(path),compress=True)
    corners = studio.footprint(item)
    print('Camera footprint',corners,flush=True)
    scene = bpy.context.scene
    studio.device(args.cpu)
    scene.cycles.samples = args.samples
    day = ROOT/'.work'/(key+'.png')
    if args.draft:
        scene.cycles.samples = 5
        scene.render.resolution_percentage = 60
        render(day)
        sprite(item,day,None,corners)
        return
    render(day)
    studio.window_pass()
    night = ROOT/'.work'/(key+'-lights.png')
    render(night)
    sprite(item,day,night,corners)


if not args.publish:
    for item in items:
        if args.model in ('all',item['id']):
            build(item)
if not args.draft:
    publish(items)
