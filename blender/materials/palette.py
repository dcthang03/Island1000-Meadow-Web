"""PBR presets. Noise uses object coordinates in lot units, independent of mesh bounds."""
import bpy
from library import ART
SURFACE=ART['surface']
ROUGH=SURFACE['roughness']


def linear(hexcode):
    return tuple(((int(hexcode[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4))+(1,)


def create():
    library = {}

    def add(key, hexcode, rough=.72, scale=0, depth=.03, contrast=.18, metal=0, glow=None):
        rough=ROUGH.get(key,rough)
        m = library[key] = bpy.data.materials.new(key)
        m.use_nodes = True
        tree = m.node_tree
        bs = tree.nodes.get('Principled BSDF')
        tint = linear(hexcode)
        m.diffuse_color = tint
        bs.inputs['Base Color'].default_value = tint
        bs.inputs['Roughness'].default_value = rough
        bs.inputs['Metallic'].default_value = metal
        if glow:
            m['window_light'] = linear(glow)
        if not scale:
            return
        def node(kind, x, y):
            item = tree.nodes.new('ShaderNode'+kind)
            item.location = x, y
            return item
        link = tree.links.new
        tex = node('TexCoord',-1020,200)
        noise = node('TexNoise',-780,220)
        noise.inputs['Scale'].default_value = scale
        noise.inputs['Detail'].default_value = 4
        link(tex.outputs['Object'],noise.inputs['Vector'])
        ramp = node('ValToRGB',-520,220)
        for e, sign in zip(ramp.color_ramp.elements, [-1,1]):
            e.position = .5+sign*.24
            e.color = tuple(min(1,i*(1+sign*contrast)) for i in tint[:3])+(1,)
        link(noise.outputs['Fac'],ramp.inputs['Fac'])
        link(ramp.outputs[0],bs.inputs['Base Color'])
        remap = node('MapRange',-500,-70)
        remap.inputs[3].default_value = rough*SURFACE['noiseRange'][0]
        remap.inputs[4].default_value = min(1,rough*SURFACE['noiseRange'][1])
        link(noise.outputs[0],remap.inputs[0])
        link(remap.outputs[0],bs.inputs['Roughness'])
        bump = node('Bump',-260,-320)
        bump.inputs['Strength'].default_value = SURFACE['bumpStrength']
        bump.inputs['Distance'].default_value = depth
        link(noise.outputs[0],bump.inputs['Height'])
        link(bump.outputs[0],bs.inputs['Normal'])

    for key, col in {'Limewash':'f4d5a0','Apricot':'dc9f76','Ivory':'ffefcd','Chalk':'fff8e9',
                     'Travertine':'d6bc95','Sandstone':'b99874','Mortar':'c39175','Render':'f5e3bc',
                     'Sage':'769487','Teal':'306564','Ochre':'c89158','Ashlar':'dbc6a7'}.items():
        add(key,col,ROUGH['stone'],3.8,.048,.12)
    for family, colors in {
        'Tile':['b45031','c05c37','cd6840','b75432','bd5835','d37349'],
        'Slate':['354e60','455e70','385367','3b5669','4c6677','314858'],
        'Brick':['a34b35','97432f','b65a3d','9f4930','c6694b','ad523a'],
        'Paver':['d7bf9c','c9b490','ebd6b1','d8c9ae','ccab85','e2cfb0']
    }.items():
        for i,col in enumerate(colors):
            add(family+str(i),col,ROUGH['shingle'],2,.05,.22)
    add('Grass','86a84e',.94,.39,.35,.46)
    add('Boxwood','44703d',.86,2,.1,.44)
    add('Bark','675138',.89,2,.12,.55)
    add('Oak','995331',.48,1.2,.08,.38)
    add('Walnut','53332b',.46,1.6,.05,.32)
    add('Lagoon','32b5bd',.16,.85,.15,.42,.16)
    add('Bronze','80563c',.4,metal=.54)
    add('Zinc','425055',.48,metal=.45)
    add('Brass','e4ae54',.31,metal=.56)
    add('Iron','27383b',.41,metal=.53)
    add('Glazing','426478',.21,.35,.004,.45,.28,'ffac46')
    add('Skylight','608898',.2,.48,.004,.38,.32,'ffe69e')
    add('Quiet glass','3f6272',.19,metal=.27)
    add('Lantern','ffe3a1',.29,glow='fff2c9')
    for k,v in {'Earth':'5c4833','Terracotta':'b65b37','Cypress':'234d36','Olive':'7f993a',
                'Laurel':'315e2f','Leaf':'508231','Mint':'77a94d','Spring':'a5bf4b',
                'Rose':'cf3252','Peach':'f56b42','Jasmine':'fff5dc','Fruit':'ff9521',
                'Lavender':'9978c3','Waterline':'97e3d7','Shadow':'312c30'}.items():
        add(k,v)
    return library
