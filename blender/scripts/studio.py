import math
import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

from library import ART
CAM, RENDER, LIGHT, COLOR = (ART[k] for k in ('camera','render','lighting','color'))
ELEVATION = math.radians(CAM['elevation'])


def setup(item, samples):
    scene = bpy.context.scene
    r = scene.render
    r.engine = RENDER['engine']
    r.film_transparent = RENDER['transparent']
    r.image_settings.file_format = 'PNG'
    r.image_settings.color_mode = 'RGBA'
    r.resolution_percentage = 100
    scene.cycles.samples = samples
    scene.cycles.seed = item['seed']
    scene.cycles.use_denoising = RENDER['denoise']
    scene.cycles.use_fast_gi = ART['surface']['fastGI']
    scene.cycles.max_bounces = RENDER['bounces']
    scene.cycles.diffuse_bounces = RENDER['diffuse']
    scene.cycles.glossy_bounces = RENDER['glossy']
    scene.cycles.adaptive_threshold = RENDER['adaptive']
    scene.cycles.sample_clamp_indirect = RENDER['clampIndirect']
    scene.view_settings.view_transform = COLOR['transform']
    scene.view_settings.look = COLOR['look']
    scene.view_settings.exposure = COLOR['exposure']
    scene.unit_settings.scale_length = CAM['mPerUnit']
    world = scene.world = bpy.data.worlds.new('Maritime sky')
    world.use_nodes = True
    bg = world.node_tree.nodes.get('Background')
    bg.inputs[0].default_value = LIGHT['sky']
    bg.inputs[1].default_value = LIGHT['strength']
    # x-y, .53*(x+y). Sun direction in Blender coordinates is the
    # inverse of the noon cast vector, with world Y reflected.
    lighting = bpy.data.collections.new('Daylight and orthographic camera')
    scene.collection.children.link(lighting)
    sun = bpy.data.lights.new('Meadow morning', 'SUN')
    sun.energy, sun.angle = LIGHT['energy'], math.radians(LIGHT['angle'])
    sun.color = LIGHT['sun']
    obj = bpy.data.objects.new(sun.name,sun)
    lighting.objects.link(obj)
    obj.location = (-25,-25,60)
    obj.rotation_euler = Vector(LIGHT['direction']).to_track_quat('-Z','Y').to_euler()
    d = item['size']*27-2
    width, height, anchor = CAM['houseFrames'][str(item['size'])]
    camera = bpy.data.cameras.new('Island 45 degrees')
    camera.type = CAM['type']
    camera.sensor_fit = 'HORIZONTAL'
    camera.ortho_scale = width/CAM['housePixels']/math.sqrt(2)
    camera.clip_end = 800
    cam = scene.camera = bpy.data.objects.new(camera.name,camera)
    lighting.objects.link(cam)
    cam.rotation_euler = (math.pi/2-ELEVATION,0,math.radians(CAM['azimuth']))
    cam.location = Vector((d/2,-d/2,0))+cam.rotation_euler.to_matrix() @ Vector((0,0,250))
    # Fractional vertical overscan keeps each ground axis exact after resizing.
    raw_h = height*math.sin(ELEVATION)/CAM['ground']
    r.resolution_x, r.resolution_y = width, round(raw_h)
    # Pixel aspect y/x must equal raw_h/round(raw_h).
    r.pixel_aspect_x = 10
    r.pixel_aspect_y = 10*raw_h/round(raw_h)
    camera.shift_y = ((anchor+CAM['ground']*d)*CAM['housePixels']-height/2)*raw_h/height/width
    scene['model_id'], scene['seed'] = item['id'],item['seed']
    scene['height_web'] = height
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type == 'VIEW_3D':
                view = area.spaces.active
                view.overlay.show_overlays = False
                view.shading.color_type = 'MATERIAL'
                view.region_3d.view_location = (d/2,-d/2,8)
                view.region_3d.view_distance = d*1.52
                view.region_3d.view_perspective = 'CAMERA'
                view.region_3d.view_camera_zoom = -14
    bpy.context.view_layer.update()


def footprint(item):
    scene = bpy.context.scene
    d = item['size']*27-2
    def xy(i,j):
        p = world_to_camera_view(scene, scene.camera, Vector((i,-j,0)))
        return [p.x*scene.render.resolution_x,(1-p.y)*scene['height_web']]
    return [xy(x,y) for x,y in [(0,0),(d,0),(d,d),(0,d)]]


def device(cpu):
    if cpu:
        bpy.context.scene.cycles.device = 'CPU'
        return
    prefs = bpy.context.preferences.addons['cycles'].preferences
    prefs.refresh_devices()
    for backend in ('OPTIX','CUDA','HIP','METAL','ONEAPI'):
        if any(d.type == backend for d in prefs.devices):
            prefs.compute_device_type = backend
            for d in prefs.devices:
                d.use = d.type == backend
            bpy.context.scene.cycles.device = 'GPU'
            print('Cycles',backend,flush=True)
            return
    bpy.context.scene.cycles.device = 'CPU'


def window_pass():
    """Temporary flat emission with opaque occluders. Never save this over the artist scene."""
    scene = bpy.context.scene
    scene.view_settings.view_transform = 'Raw'
    scene.view_settings.look = 'None'
    scene.view_settings.exposure = 0
    scene.render.dither_intensity = 0
    scene.cycles.samples = RENDER['lampSamples']
    scene.cycles.use_denoising = False
    scene.cycles.use_adaptive_sampling = False
    scene.cycles.max_bounces = 0
    for m in bpy.data.materials:
        if not m.use_nodes:
            continue
        tree = m.node_tree
        tree.nodes.clear()
        output = tree.nodes.new('ShaderNodeOutputMaterial')
        emission = tree.nodes.new('ShaderNodeEmission')
        emission.inputs[0].default_value = m.get('window_light',(0,0,0,1))
        tree.links.new(emission.outputs[0],output.inputs[0])
