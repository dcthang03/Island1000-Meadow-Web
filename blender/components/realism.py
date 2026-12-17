"""Vertex edits on freshly generated meshes. Preserve original material slots and UVs.
Meshkit stores disconnected solids in drawing order, with 2 rings per prism.
Box edges 0→1, 0→3 and 0→4 are their local width, depth and height.
"""
import re
import numpy as np

from library import ART, HOUSE

def profile(asset):
    kind=asset['kind']
    if kind=='4x4': return 'villa'
    if kind=='2x2': return 'town' if asset['index']%10 in (1,2,4,5,6,9) else 'cottage'
    return 'civic' if kind=='landmarks' else kind


def scale(v, factors, fixed=(.5,.5,.5)):
    # Each batch may include both east and south elevations, including mirrored local axes.
    faces=v.reshape(-1,8,3)
    edges=faces[:,[1,3,4]]-faces[:,0:1]
    origin=faces[:,0]+np.einsum('i,bij->bj',fixed,edges)
    basis=edges/np.linalg.norm(edges,axis=2,keepdims=True)
    coords=(faces-origin[:,None])@basis.transpose(0,2,1)
    faces[:]=origin[:,None]+(coords*np.asarray(factors))@basis

def tube(v,n,ratio):
    rings=v.reshape(-1,n,3)
    center=rings.mean(axis=1,keepdims=True)
    rings[:]=center+(rings-center)*ratio

def paired(v,ratio,depth,offset=0):
    # Keep the opening edge of paired jambs fixed. Compress relief toward the glass.
    parts=v.reshape(-1,2,8,3)
    mid=parts.mean(axis=2)
    axis=mid[:,1]-mid[:,0]
    axis/=np.linalg.norm(axis,axis=1,keepdims=True)
    inset=(np.linalg.norm(parts[:,0,1]-parts[:,0,0],axis=1)/2+offset)*(1-ratio)
    scale(v,(ratio,depth,1),(.5,.03,0))
    parts[:,0]+=axis[:,None]*inset[:,None,None]
    parts[:,1]-=axis[:,None]*inset[:,None,None]

def arches(v,ratio,arcade):
    # Each voussoir has its own two radial edges. Keep the outer load-bearing arch and
    # spandrel in the villa, but keep the clear glass opening for the window arches.
    profiles=v.reshape(-1,2,4,3)
    for i,j in ((0,1),(3,2)):
        if arcade:
            profiles[:,:,i]=profiles[:,:,j]+(profiles[:,:,i]-profiles[:,:,j])*ratio
        else:
            profiles[:,:,j]=profiles[:,:,i]+(profiles[:,:,j]-profiles[:,:,i])*ratio
    if not arcade:
        profiles[:,0]=profiles[:,1]+(profiles[:,0]-profiles[:,1])*(.25+.75*ratio)

def apply(scene,asset):
    if scene.get('art_version') or scene.get('study_variant'):
        raise ValueError('Refinement requires an unmodified source')
    key=profile(asset)
    r=ART['profiles'][key]
    detail=ART['details']
    f,j,t,c,m,i=r['fascia'],r['jamb'],r['bar'],r['column'],r['mould'],r['iron']
    trim=detail['trim']
    meshes=[o for o in scene.objects if o.type=='MESH']
    changed=[]
    # Number of vertices around a circular section and retained radius.
    rods={'Ridge caps':(12,detail['ridge']),'Verge':(8,f),'Scalloped verge':(10,f),
          'Half round gutter':(12,detail['gutter']),'Downpipe':(10,detail['pipe']),
          'Swan neck':(10,detail['pipe']),'Pipe collar':(10,detail['pipe']),
          'Radial muntin':(10,t),'Fanlight bars':(10,t),'Iron baluster':(8,i),
          'Iron scroll':(6,detail['scroll']),'Terracotta rolls':(9,detail['tileRoll'])}
    # Fixed ends: sills hang from their upper face, headers stand on the top of the glazing.
    boxes={
        'Timber fascia':((1,f,f),(.5,.5,1)), 'Eave corbel':((trim,1,trim),(.5,.5,.75)),
        'Veranda beam':((1,c,detail['beam']),(.5,.5,0)),
        'Mullion':((t,t,1),(.5,0,0)), 'Sash rail':((1,t,t),(.5,0,.5)),
        'Glazing bars':((t,1,t),(.5,0,0)), 'Drip sill':((.86+.14*j,.45+.55*j,j),(.5,0,1)),
        'Lintel':((.85+.15*j,.35+.65*j,j),(.5,0,0)),
        'Console':((trim,trim,m),(.5,0,1)), 'Louvre':((1,.5+.5*trim,trim),(.5,0,.5)),
        'Vent blades':((1,trim,trim),(.5,0,.5)),
        'Corner pilaster':((c,c,1),(.5,.5,0)), 'Pilaster':((c,c,1),(.5,0,0)),
        'Capital':((c,c,m),(.5,0,1)), 'Corner quoin':((c,c,1),(.5,.5,0)),
        'Rustication':((1,trim,trim),(.5,.5,.5)),
        'Wrought rail':((1,i,i),(.5,.5,.5)),
        'Stair nosing':((1,1,m),(.5,.5,1)), 'Coping':((1,.8+.2*m,m),(.5,.5,0)),
        'Capstone':((.85+.15*m,.85+.15*m,1),(.5,.5,0)),
        'Stack cornice':((.87+.13*m,.87+.13*m,m),(.5,.5,.5)),
        'Water table':((.997,.997,m),(.5,.5,1)),
        'Standing seam':((trim,1,trim),(.5,.5,0)),
        'Rim':((1,.85+.15*m,m),(.5,.5,1)), 'Box strap':((trim,1,1),(.5,.5,0))
    }
    for name in ('Loggia post','Painted post','Oak post','King post','Oak portal','Timber frame'):
        boxes[name]=((c,c,1),(.5,.5,0))
    for name in ('Beam','Long beam','Tie beam','Parapet rail'):
        boxes[name]=((1,m,1),(.5,.5,0))
    for name in ('Horizontal sunshade','Entry canopy','Storm awning','Slab edge','Oriel hood','Entrance cap'):
        boxes[name]=((1,1,f),(.5,.5,.5))
    for name in ('Solar fins','Cedar slats','Vertical brise soleil','Oak picket','Cedar screen'):
        boxes[name]=((trim,.88,1),(.5,.5,0))
    boxes['Pergola louvre']=((trim,1,1),(.5,.5,0))
    rods.update({'Turned baluster':(10,.78),'Lamp standard':(24,.76),
                 'Lamp collar':(24,.76),'Awning stay':(10,i),'Timber brace':(10,c),
                 'Oriel corbel':(10,c)})
    if asset['kind'] not in HOUSE:
        from .monuments import extend
        extend(asset,boxes,rods,r)
    for obj in meshes:
        name=re.sub(r'\.\d+$','',obj.data.name)
        group=obj.users_collection[0].name
        data=obj.data
        xyz=np.empty(3*len(data.vertices),dtype=np.float32)
        data.vertices.foreach_get('co',xyz)
        v=xyz.reshape(-1,3).astype(np.float64)
        if name in boxes:
            scale(v,*boxes[name])
        elif name in rods:
            tube(v,*rods[name])
        elif name in ('Stone jamb','Portal','Window stile'):
            if name=='Window stile':
                # The narrow timber stile overlaps the glazing by .08 units.
                paired(v,j,.5+.5*j,-.19)
            else:
                ratio=j if name=='Stone jamb' else r[detail['doorFrame']]
                paired(v,ratio,.30+.70*ratio)
        elif name=='Reveal shadow':
            # Leave the original recess under the glazing but suppress any exposed dark rim.
            parts=v.reshape(-1,8,3)
            width=np.linalg.norm(parts[:,1]-parts[:,0],axis=1)
            axis=(parts[:,1]-parts[:,0])/width[:,None]
            parts[:,[0,3,4,7]]+=axis[:,None]*(.14*(1-j))
            parts[:,[1,2,5,6]]-=axis[:,None]*(.14*(1-j))
        elif name=='Gable vent':
            rings=v.reshape(-1,3,2,32,3)
            for k,(radius,band) in enumerate(((2.21,.72),(1.74,.25))):
                tube(rings[:,k],32,1-band*(1-trim)/radius)
        elif name=='Window hood':
            scale(v,(.85+.15*j,.5+.5*m,m),(.5,0,0))
            v[:,2]-=.5*(1-j)
        elif name=='Arch voussoirs':
            arcade=(group.endswith('loggia') or group=='Veranda')
            arches(v,c if arcade else j,arcade)
        elif name=='Keystone':
            p=v.reshape(-1,8,3)
            center=p.mean(axis=1,keepdims=True)
            p[:]=center+(p-center)*[m,m,m]
            if not (group.endswith('loggia') or group=='Veranda'):
                p[:,:,2]-=.31*(1-j)
        elif name in ('Pedestal','Abacus'):
            # Column dimensions, including flutes, are set together at construction.
            pass
        elif name=='Arcade cornice':
            # This course carries the canopy. Preserve its bearing height and contact.
            scale(v,(1,.55+.45*m,1))
        elif name=='Entablature':
            # Three contiguous courses per storey. Reduce projection independent of wall span.
            courses=v.reshape(-1,3,8,3)
            top=courses[:,:,:,2].max(axis=(1,2))[:,None,None]
            courses[:,:,:,2]=top+(courses[:,:,:,2]-top)*m
            for k,ext in enumerate((.56,1,1.62)):
                p=courses[:,k,:,:2]
                extent=np.ptp(p,axis=1)
                center=p.mean(axis=1,keepdims=True)
                p[:]=center+(p-center)*(1-(1-m)*ext/extent[:,None])
        elif name=='Balcony slab':
            scale(v,(1,1,detail['balcony']),(.5,.5,1))
        elif name=='Balcony coping':
            scale(v,(1,1,m),(.5,.5,1))
            v[:,2]+=.59*(1-detail['balcony'])
        elif name=='Balcony bracket':
            p=v.reshape(-1,2,3,3)
            center=p.mean(axis=1,keepdims=True)
            p[:]=center+(p-center)*c
            p[:,:, [0,2],2]+=.59*(1-detail['balcony'])+.21*(1-m)
        elif name=='Gilt finial':
            p=v.reshape(-1,42,3)
            p[:]=p.mean(axis=1,keepdims=True)+(p-p.mean(axis=1,keepdims=True))*(.6+.4*i)
        else:
            continue
        changed.append(name)
        for mod in obj.modifiers:
            if mod.type=='BEVEL':
                mod.width*=r['bevel']
        assert np.isfinite(v).all()
        data.vertices.foreach_set('co',v.astype(np.float32).ravel())
        data.update()
    if not changed: raise ValueError('No matching geometry for '+asset['id'])
    scene['art_version']=ART['art_version']
    scene['profile']=key
    scene['refined_parts']=','.join(sorted(set(changed)))
    scene['refined_count']=len(changed)
