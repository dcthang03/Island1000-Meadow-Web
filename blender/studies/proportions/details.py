"""Vertex edits on the three existing meshes. Preserve original material slots and UVs.
Meshkit stores disconnected solids in drawing order, with 2 rings per prism.
Box edges 0→1, 0→3 and 0→4 are their local width, depth and height.
"""
import re
import numpy as np

# Retained linear dimensions for B and C. These are NOT area factors.
RATIOS = {
    'cottage': dict(fascia=(.79,.65), jamb=(.79,.62), bar=(.78,.56),
                    column=(.81,.70), mould=(.80,.67), iron=(.82,.65), bevel=(.78,.55)),
    'town':    dict(fascia=(.81,.68), jamb=(.80,.66), bar=(.81,.62),
                    column=(.84,.76), mould=(.81,.69), iron=(.83,.68), bevel=(.80,.61)),
    'villa':   dict(fascia=(.80,.69), jamb=(.80,.65), bar=(.79,.60),
                    column=(.85,.77), mould=(.82,.72), iron=(.81,.63), bevel=(.81,.60))
}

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

def refine(key,version,meshes):
    b=0 if version=='B' else 1
    r={name:pair[b] for name,pair in RATIOS[key].items()}
    f,j,t,c,m,i=r['fascia'],r['jamb'],r['bar'],r['column'],r['mould'],r['iron']
    trim=(.80,.64)[b]
    # Number of vertices around a circular section and retained radius.
    rods={'Ridge caps':(12,(.89,.78)[b]),'Verge':(8,f),'Scalloped verge':(10,f),
          'Half round gutter':(12,(.86,.76)[b]),'Downpipe':(10,(.87,.77)[b]),
          'Swan neck':(10,(.87,.77)[b]),'Pipe collar':(10,(.87,.77)[b]),
          'Radial muntin':(10,t),'Fanlight bars':(10,t),'Iron baluster':(8,i),
          'Iron scroll':(6,(.87,.70)[b]),'Terracotta rolls':(9,(.92,.83)[b])}
    # Fixed ends: sills hang from their upper face, headers stand on the top of the glazing.
    boxes={
        'Timber fascia':((1,f,f),(.5,.5,1)), 'Eave corbel':((trim,1,trim),(.5,.5,.75)),
        'Veranda beam':((1,c,(.93,.84)[b]),(.5,.5,0)),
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
                ratio=j if name=='Stone jamb' else m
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
            arcade=group.endswith('loggia')
            arches(v,c if arcade else j,arcade)
        elif name=='Keystone':
            p=v.reshape(-1,8,3)
            center=p.mean(axis=1,keepdims=True)
            p[:]=center+(p-center)*[m,m,m]
            if not group.endswith('loggia'):
                p[:,:,2]-=.31*(1-j)
        elif name in ('Tapered limestone column','Abacus','Pedestal','Column moulding'):
            # Move every contact plane along with its collar so all rings remain seated.
            z0=1.65
            z1=z0+(9.58 if key=='cottage' else 7.14)
            if name in ('Pedestal','Abacus'):
                scale(v,(c,c,1))
            else:
                tube(v,32 if name=='Tapered limestone column' else 24,c)
            anchor=np.where(v[:,2]<(z0+z1)/2,z0,z1)
            v[:,2]=anchor+(v[:,2]-anchor)*m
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
            scale(v,(1,1,(.90,.82)[b]),(.5,.5,1))
        elif name=='Balcony coping':
            scale(v,(1,1,m),(.5,.5,1))
            v[:,2]+=.59*(1-(.90,.82)[b])
        elif name=='Balcony bracket':
            p=v.reshape(-1,2,3,3)
            center=p.mean(axis=1,keepdims=True)
            p[:]=center+(p-center)*c
            p[:,:, [0,2],2]+=.59*(1-(.90,.82)[b])+.21*(1-m)
        elif name=='Gilt finial':
            p=v.reshape(-1,42,3)
            p[:]=p.mean(axis=1,keepdims=True)+(p-p.mean(axis=1,keepdims=True))*(.6+.4*i)
        else:
            continue
        for mod in obj.modifiers:
            if mod.type=='BEVEL':
                mod.width*=r['bevel']
        assert np.isfinite(v).all()
        data.vertices.foreach_set('co',v.astype(np.float32).ravel())
        data.update()
