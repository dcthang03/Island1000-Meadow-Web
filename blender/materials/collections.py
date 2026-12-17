"""Extensions only. The approved material presets remain untouched."""
import bpy
from materials.palette import linear


def extend(lib):
    def derive(key,base,col):
        src=lib[base]
        m=lib[key]=src.copy()
        m.name=key
        c=linear(col)
        m.diffuse_color=c
        tree=m.node_tree
        tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=c
        for node in tree.nodes:
            if node.type=='VALTORGB':
                for e,k in zip(node.color_ramp.elements,(.81,1.19)):
                    e.color=tuple(min(1,t*k) for t in c[:3])+(1,)
        return m
    for name,src,col in [('Pearl','Ivory','fffaf1'),('Marble','Chalk','eee9dc'),
                            ('Pewter','Slate1','8a9897'),('Limestone','Travertine','d9d6c7'),
                            ('Rosewash','Limewash','eca698'),('Cedar','Oak','854427'),
                            ('Graphite','Slate0','293a47'),('Nordic','Paver0','9e9b8f'),
                            ('Patina','Zinc','468879'),('Champagne','Brass','e7bf7c'),
                            ('Navy','Iron','183047'),('Hull','Zinc','163146'),('Keel','Tile0','89382e'),
                            ('Rosewood','Oak','7e3c36'),('Cherry','Rose','f697aa'),('Petal','Jasmine','ffd5d3'),
                            ('Cobalt','Teal','36739c'),('Canvas','Ivory','f3e1bc'),('Wine','Tile1','822b36'),
                            ('Copper','Bronze','b57149'),('Velvet','Rose','9d3743'),('Cord','Ashlar','a18259')]:
        derive(name,src,col)
    for family,colors in {
        'Pine':'284b40 365546 315541 274c47 456253 3e5745',
        'Berry':'69303a 91464c 783442 842f38 924442 803943',
        'Ocean':'345b6f 3e6981 4d768c 456781 427895 34637e',
        'Night':'293845 344853 344652 253d4b 384c58 2c4050'
    }.items():
        for i,col in enumerate(colors.split()):
            derive(family+str(i),'Slate'+str(i),col)
    m=derive('Canopy glass','Quiet glass','6da6a3')
    tree=m.node_tree
    bs=tree.nodes.get('Principled BSDF')
    mix=tree.nodes.new('ShaderNodeMixShader')
    clear=tree.nodes.new('ShaderNodeBsdfTransparent')
    mix.inputs[0].default_value=.52
    tree.links.new(bs.outputs[0],mix.inputs[1])
    tree.links.new(clear.outputs[0],mix.inputs[2])
    tree.links.new(mix.outputs[0],tree.nodes.get('Material Output').inputs[0])
