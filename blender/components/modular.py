"""Editable residential models. The public plan is in metres, meshkit in world units."""
import math
import random
from components.meshkit import box, rod, oval, cyl, solid, local, group
from components.architecture import door, window
from components.roofs import cap
from components.garden import pot, bench, trough
from library import ART
from modular_plans import strip

U = 1/ART['camera']['mPerUnit']
PALETTE = {
    'nang': ('Tile','Limewash','Teal','Ivory','Peach'),
    'bien': ('Ocean','Chalk','Cobalt','Pearl','Jasmine'),
    'thong': ('Pine','Nordic','Walnut','Oak','Lavender'),
    'dao': ('Berry','Rosewash','Rosewood','Pearl','Rose'),
    'trang': ('Night','Pearl','Graphite','Limestone','Jasmine')
}


def block(label,mat,x,y,z,w,d,h,bevel=.008):
    if min(w,d,h)>1e-6:
        box(label,mat,(x+w/2)*U,(y+d/2)*U,z*U,w*U,d*U,h*U,bevel*U)


def line(label,mat,a,b,r=.025,n=10):
    rod(label,mat,tuple(v*U for v in a),tuple(v*U for v in b),r*U,n=n)


def hip_roof(roof,tile,trim):
    z = roof['eave']
    slope = roof['pitch']
    # Clip the courses of every plane against both moving boundaries, even
    # along the re-entrant valley. x,y are always measured from the same lot.
    for a,b,p,q in roof['faces']:
        axis = int(a[0]==b[0])
        i = 1-axis
        run = abs(p[i]-a[i])
        offset = 0
        if roof['valley'] and a not in roof['outline']:
            offset = abs(roof['valley'][0][0]-roof['outline'][0][0])
        def point(t,x,lift=0):
            pos = [x,a[i]+(p[i]-a[i])*t]
            if axis:
                pos.reverse()
            return tuple(v*U for v in (*pos,z+slope*(offset+run*t)+lift))
        def limits(t):
            return a[axis]+(p[axis]-a[axis])*t,b[axis]+(q[axis]-b[axis])*t
        def panel(label,mat,t,s,lo,hi,thickness,lip):
            poly=[]
            # Insert vertices where a hip cuts one of the tile's long sides.
            for u in [t,s]:
                l,r=limits(u)
                if max(l,lo)<=min(r,hi):
                    poly.extend([(u,max(l,lo)),(u,min(r,hi))])
            for j in (0,1):
                x0,x1=limits(t)[j],limits(s)[j]
                for x in [lo,hi]:
                    if min(x0,x1)<x<max(x0,x1):
                        poly.append((t+(s-t)*(x-x0)/(x1-x0),x))
            poly=list(set((round(u,8),round(x,8)) for u,x in poly))
            if len(poly)<3:
                return
            top=[point(u,x,lip*(1-.54*(u-t)/(s-t))) for u,x in poly]
            cx,cy=[sum(v[k] for v in top)/len(top) for k in (0,1)]
            top.sort(key=lambda v:math.atan2(v[1]-cy,v[0]-cx))
            solid(label,mat,[(x,y,h-thickness*U) for x,y,h in top],top)
        panel('Deck','Walnut',0,1,-30,30,.12,0)
        rows=max(1,round(run/.3))
        step=.2675 if tile=='Tile' else .385
        for row in range(rows):
            t,s=row/rows,(row+1)/rows
            left,right=limits(t)
            l2,r2=limits(s)
            for j in range(math.floor(min(left,l2)/step)-1,math.ceil(max(right,r2)/step)+1):
                lo=(j+(.5*(row%2) if tile!='Tile' else 0))*step
                mat=tile+str(random.randrange(6))
                panel('Clay shingles',mat,t,s,lo,lo+step-.004,.044,.059)
                if tile=='Tile' and left+.009<lo<right-.009:
                    end=s
                    for k in (0,1):
                        start,stop=limits(t)[k],limits(s)[k]
                        if min(start,stop)<lo<max(start,stop):
                            end=t+(s-t)*(lo-start)/(stop-start)
                    rod('Terracotta rolls',mat,point(t,lo,.059),point(end,lo,.029),.202,.157,9)
    def apex(pt):
        # Distance to the closest edge of the complete eave polygon.
        edges=roof['outline']
        def dist(a,b):
            return math.hypot(*(max(min(x,y)-v,0,v-max(x,y)) for v,x,y in zip(pt,a,b)))
        h=min(dist(a,b) for a,b in zip(edges,edges[1:]+edges[:1]))
        return (*pt,z+slope*h+.062)
    for a,b in roof['hips']+roof['ridges']:
        cap(tuple(v*U for v in apex(a)),tuple(v*U for v in apex(b)),tile)
    if roof['valley']:
        a,b=roof['valley']
        line('Valley flashing','Zinc',apex(a),apex(b),.063)
    edges=roof['outline']
    for a,b in zip(edges,edges[1:]+edges[:1]):
        x,y=a
        w,d=b
        block('Barge',trim,min(x,w)-.04,min(y,d)-.04,z-.16,abs(w-x)+.08,abs(d-y)+.08,.15)
        line('Half round gutter','Zinc',(x,y,z-.03),(w,d,z-.03),.06,12)
        if d==y:
            for t in (.32,abs(w-x)-.32):
                u=x+math.copysign(t,w-x)
                if roof['low'] and u<4.5:
                    continue
                drain(u,y,z-.04,0,math.copysign(.26,w-x))


def drain(x,y,z,dx,dy):
    a=(x+dx,y+dy,z-.35)
    line('Swan neck','Zinc',(x,y,z),a,.048)
    line('Downpipe','Zinc',a,(a[0],a[1],.05),.045)


def shed(low,tile,stone,trim):
    x,wall,end,o=[low[k] for k in ('x','wall','end','overlap')]
    def ht(u):
        return low['high']+(u-wall)*low['pitch']
    def sheet(name,mat,left,right,back,front,bottom,top):
        xy=[(left,back),(right,back),(right,front),(left,front)]
        def layer(h):
            return [(a*U,b*U,(ht(a)+h)*U) for a,b in xy]
        solid(name,mat,layer(bottom),layer(top))
    sheet('Standing seam deck',tile+'2',x,wall,-o,end+o,-low['thickness'],0)
    for y in (0,end-.16):
        pts=[(x+o,y,3.04),(wall,y,3.04),(wall,y,ht(wall)-.14),(x+o,y,ht(x+o)-.14)]
        solid('Tapered gable',stone,[(a*U,b*U,c*U) for a,b,c in pts],
              [(a*U,(b+.16)*U,c*U) for a,b,c in pts])
    for u in (x+o,wall-.16):
        block('Bearing',stone,u,.16,3.04,.16,end-.32,ht(u)-.14-3.04)
    for y in (-o,end+o-.07):
        sheet('Side fascia',trim,x,wall,y,y+.07,-.18,.012)
    for i in range(2*end+2):
        y=-.25+i*.5
        line('Folded seam',tile+'4',(x,y,ht(x)),(wall,y,ht(wall)),.022)
        if i%2 and y<end:
            sheet('Joist','Walnut',x+.3,wall-.18,y,y+.08,-.235,-.14)
    block('Counter flashing','Zinc',3.91,0,ht(4)-.04,.1,7,.19)
    if end>7:
        block('Exposed edge',trim,3.96,7,ht(4)-.18,.08,end-7+o,.21)
    block('Drip edge',trim,x,-o,ht(x)-.17,.06,end+2*o,.15)
    line('Half round gutter','Zinc',(x,-o,ht(x)),(x,end+o,ht(x)),.06,12)
    for y in (.12,end-.12):
        drain(x,y,ht(x),.21,0)


def elevation(w,z,style,prefix):
    tile,stone,wood,trim,flower=PALETTE[style]
    side,k=w['side'],w['k']
    exterior=side in 'SENW'
    back=side in 'NW'
    height=3.05
    def pier(a,b,lo,hi):
        x,y,dx,dy=strip(w,a,b)
        block('Masonry',stone if exterior else 'Marble',x,y,z+lo,dx,dy,hi-lo)
    def at(t):
        return (t,k) if side in 'NSH' else (k,t)
    with group(prefix+('back' if back else 'facade' if exterior else 'partition')):
        start=w['start']
        for h in w['holes']:
            mid,width,sill,head,tag=[h[n] for n in ('at','width','sill','head','kind')]
            a,b=mid-width/2,mid+width/2
            pier(start,a,0,height)
            pier(a,b,0,sill)
            pier(a,b,head,height)
            start=b
            x,y=at(mid)
            with local(x*U,y*U,z*U,'SENW'.index(side) if exterior else int(side=='V')):
                if tag=='entry':
                    door(0,0,width*U,head*U)
                elif tag=='glass':
                    if back:
                        block('Inside pane','Skylight',-width/2,-.13,sill,width,.03,head-sill)
                        for at_x in (-width/2,0,width/2):
                            block('Inside mullion',trim,at_x-.022,-.18,sill,.044,.06,head-sill)
                        block('Inside rail',trim,-width/2,-.18,head-.42,width,.06,.045)
                        block('Inside stool',trim,-width/2-.05,-.245,sill-.05,width+.1,.18,.055)
                    window(0,sill*U,width*U,(head-sill)*U,trim=trim,wood=wood,
                           flowers=not back and sill>=.78 and width>1.3 and style in ('nang','dao'),
                           pediment=style=='dao',arched=style=='dao' and width<1.75 and sill<1)
                elif tag=='slider':
                    block('Sliding glass','Glazing',-width/2,-.12,0,width,.085,head)
                    for i in range(4):
                        block('Track stile',wood,-width/2+i*width/3-.035,-.04,0,.07,.1,head)
                    block('Transom',trim,-width/2,-.12,head,width,.22,.1)
                elif tag=='pocket':
                    for u in (-width/2,width/2):
                        block('Pocket jamb','Oak',u-.024,-.066,0,.048,.132,head)
        pier(start,w['end'],0,height)
        if exterior:
            x,y=at((w['start']+w['end'])/2)
            length=w['end']-w['start']
            with local(x*U,y*U,z*U,'SENW'.index(side)):
                for dz,thick,mat in [(2.91,.14,trim),(2.83,.06,wood)]:
                    block('Frieze',mat,-length/2,-.07,dz,length,.16,thick)
                for pos in (-1,1):
                    u=pos*(length/2-.14)
                    block('Quoin',wood if style=='thong' else trim,u-.075,0,0,.15,.07,2.9)
                    if style=='dao':
                        for j in range(8):
                            block('Dressed stone',trim,u-.13,.02,j*.34,.26,.08,.2)
    if not back:
        with group(prefix+'cut'):
            start=w['start']
            for h in w['holes']:
                a,b=h['at']-h['width']/2,h['at']+h['width']/2
                pier(start,a,0,.47)
                if h['sill']:
                    pier(a,b,0,min(.47,h['sill']))
                    x,y,dx,dy=strip(w,a,b)
                    block('Window cut','Lagoon',x,y,z+min(.47,h['sill']),dx,dy,.03)
                start=b
            pier(start,w['end'],0,.47)


def porch(x,y,style):
    tile,stone,wood,trim,flower=PALETTE[style]
    with local(x*U,y*U):
        block('Threshold','Travertine',-1.13,0,-.18,2.26,1.52,.18)
        for sign in (-1,1):
            t=sign*.91
            block('Plinth',stone,t-.13,1.09,0,.26,.26,.36)
            block('Post',wood if style in ('trang','thong') else trim,t-.071,1.14,.32,.142,.142,2.21)
            line('Knee brace',wood,(t,1.21,2),(t-sign*.42,1.21,2.47),.05)
            pot(t*U,1.56*U,0,.74,flower)
        block('Architrave',trim,-1.09,1.1,2.43,2.18,.22,.18)
        if style in ('trang','bien'):  # timber or marine pergola
            for i in range(11):
                block('Pergola',wood,-1.06+i*.202,0,2.59,.095,1.52,.14)
            block('Porch glazing','Canopy glass',-1.14,0,2.74,2.28,1.53,.04)
        else:
            for i in range(6):
                block('Porch tile',tile+str(i),-1.12,i*.25,2.77-i*.041,2.24,.28,.075)


def furniture(item,z):
    tag,x,y,w,d=item
    rotate=(w>d if tag in ('double','single') else w<d)
    if tag in ('shower','wc','chair','nightstand','washer','basin'):
        rotate=False
    if tag=='fridge':
        rotate=w>d
    side=3 if rotate and tag in ('fridge','prep','hob','sink') else int(rotate)
    if tag=='sofa' and x>13:
        side=3
    with local((x+w/2)*U,(y+d/2)*U,z*U,side):
        if rotate:
            w,d=d,w
        def slab(mat,h,t,a=1,b=1,u=0,v=0,r=.015):
            block(tag,mat,u-w*a/2,v-d*b/2,h,w*a,d*b,t,r)
        if tag in ('double','single'):
            slab('Walnut',0,.32)
            slab('Pearl',.32,.18,r=.07)
            slab('Teal',.5,.12,1,.69,v=.3,r=.05)
            slab('Sage',.61,.04,1,.18,v=.64)
            for u in (-.39,.39) if tag=='double' else [0]:
                slab('Chalk',.5,.16,.42 if tag=='double' else .78,.21,u,-.67,.07)
            slab('Oak',.2,.82,1,.034,v=-.95)
        elif tag in ('table','desk','tea','chair','nightstand'):
            h={'tea':.36,'chair':.44,'nightstand':.51}.get(tag,.74)
            for u in (-.4,.4):
                for v in (-.4,.4):
                    block(tag,'Walnut',w*u-.03,d*v-.03,0,.06,.06,h)
            slab('Travertine' if tag=='tea' else 'Oak',h-.06,.07)
            if tag=='chair':
                slab('Sage',h,.07)
                slab('Walnut',h,.45,1,.1,v=-.19)
            elif tag=='desk':
                slab('Iron',h+.02,.04,.48,.6)
                slab('Graphite',h+.05,.36,.48,.07,v=-.15)
            elif tag=='table':
                for dx in (-.38,.38):
                    for dy in (-.22,.22):
                        cyl(tag,'Pearl',dx*U,dy*U,(h+.02)*U,.46,.05)
                pot(0,0,(h+.02)*U,.34,'Peach')
        elif tag=='sofa':
            slab('Teal',.04,.28)
            slab('Sage',.3,.57,1,.19,v=-.3,r=.055)
            for i in (-1,0,1):
                slab('Sage',.32,.16,.32,.74,w*i*.315,.085,.058)
                slab('Canvas' if i else 'Ochre',.47,.28,.23,.27,w*i*.31,-.12,.07)
            for s in (-1,1):
                slab('Teal',.3,.32,.073,.95,u=s*w*.46)
        elif tag in ('prep','sink','hob'):
            slab('Sage',0,.85)
            slab('Pearl',.85,.05)
            if not rotate or tag=='hob':
                slab('Ivory',1.54,.72,1,.56,v=-.13)
            slab('Brass',.74,.024,.6,.06,v=.28)
            if tag=='hob':
                slab('Zinc',.9,.03,.9,.8)
                slab('Iron',1.48,.12,.94,.79,v=-.049)
                for u in (-.7,.7):
                    for v in (-.44,.44):
                        cyl(tag,'Graphite',u,v,3.72,.34,.04)
            if tag=='sink':
                slab('Zinc',.9,.018,.7,.64)
                line('Tap','Brass',(0,-.24,.92),(0,-.24,1.23))
                line('Tap','Brass',(0,-.24,1.23),(0,-.04,1.23))
        elif tag=='tv':
            slab('Walnut',0,.4)
            slab('Iron',.4,.79,.78,.2)
        elif tag=='shower':
            slab('Pearl',0,.08)
            slab('Canopy glass',.08,1.86,.04,1,u=.42)
            slab('Iron',1.89,.05,.04,1,u=.42)
        elif tag in ('wc','basin'):
            slab('Pearl',0,.4 if tag=='wc' else .76,.79,.86)
            if tag=='wc':
                slab('Pearl',.32,.48,.83,.27,v=-.23)
            oval(tag,'Quiet glass',0,.15,1.61 if tag=='wc' else 3.05,.54,.64,.082)
        else:
            h=dict(shelf=.76,store=1.86,washer=.87,fridge=1.88,wardrobe=2.16)[tag]
            slab('Marble' if tag in ('washer','fridge') else 'Oak',0,h)
            if tag=='washer':
                line(tag,'Quiet glass',(0,.29,.39),(0,.31,.39),.205,24)
            else:
                count=max(1,round(w/.54))
                for i in range(count):
                    pos=w*((i+.5)/count-.5)
                    if tag=='shelf':
                        block(tag,'Walnut',pos-w/count*.45,d*.47,.13,w/count*.9,.028,h-.24)
                        for j in range(5):
                            block(tag,('Teal','Rosewood','Canvas','Ochre','Chalk')[j],
                                  pos-w/count*.39+j*w/count*.15,d*.49,.14,w/count*.14,.025,.33+.03*(j%3))
                    else:
                        block(tag,'Marble' if tag=='fridge' else 'Cedar',pos-w/count*.48,
                              d*.49,.08,w/count*.96,.026,h-.14)
                        block(tag,'Brass',pos-w/count*.4,d*.49+.023,h*.42,.018,.018,.22)


def stairs(s):
    x,y,w,d=s['void']
    run,rise=s['run'],s['rise']
    block('Half landing','Oak',x,y,1.425,w,1,.2)
    for i in range(2):
        a=x+(1.1 if bool(i)!=s['reverse'] else 0)
        rail=a+(.98 if a==x else .02)
        for j in range(9):
            top=((19-j) if i else j+1)*rise
            b=y+d-(j+1)*run
            block('Risers','Ivory',a,b,top-.22,1,run,.21)
            block('Treads','Oak',a,b,top-.034,1,run+.012,.034)
            line('Newel','Iron',(rail,b+.14,top),(rail,b+.14,top+.9),.016)
        line('Handrail','Oak',(rail,y+1,2.525),(rail,y+d,.98 if not i else 4.08),.042)
        for side in (a,a+1):
            line('Stringer','Walnut',(side,y+1,1.44),(side,y+d,0 if not i else 3.04),.057)
    with group('1-slab'):
        stair_guard(x,y,w,d,s['reverse'])


def stair_guard(x,y,w,d,reverse):
    for side in (x,x+w):
        line('Guard','Oak',(side,y,4.17),(side,y+d,4.17),.037)
        for j in range(18):
            line('Guard','Iron',(side,y+.2*j,3.22),(side,y+.2*j,4.17),.016)
    first=x+(1.1 if reverse else 0)
    for j in range(6):
        line('Guard','Iron',(first+j*.2,y+d,3.24),(first+j*.2,y+d,4.17),.018)
    line('Guard','Oak',(first,y+d,4.17),(first+1,y+d,4.17),.037)


def build(p,style):
    tile,stone,wood,trim,flower=PALETTE[style]
    for i,f in enumerate(p['floors']):
        z=f['z']
        prefix=str(i)+'-'
        with group(prefix+'slab'):
            for x,y,w,d in f['parts']:
                holes=[s['void'] for s in f['stairs'] if i and x<=s['x']<x+w and y<=s['y']<y+d]
                # Split the slab in strips, preserving the exact stair opening.
                edges=sorted({x,x+w,*[u+dx for u,v,a,b in holes for dx in (0,a)]})
                for a,b in zip(edges,edges[1:]):
                    h=next((r for r in holes if r[0]<=a<r[0]+r[2]),None)
                    for start,end in ([(y,h[1]),(h[1]+h[3],y+d)] if h else [(y,y+d)]):
                        block('Slab',trim,a,start,z-.2,b-a,end-start,.19)
                        block('Travertine floor','Paver2',a,start,z-.01,b-a,end-start,.01)
                        for j in range(1,math.ceil((end-start)/.32)):
                            block('Floor joints','Ashlar',a,start+j*.32,z-.001,b-a,.008,.0011,0)
        with group(prefix+'back'):
            for x,y,w,d in f['shafts']:
                block('Service riser','Marble',x,y,z,w,d,3.05)
        for wall in f['walls']:
            elevation(wall,z,style,prefix)
        with group(prefix+'furniture'):
            for item in f['furniture']:
                furniture(item,z)
    with group('stairs'):
        for s in p['floors'][0]['stairs']:
            stairs(s)
    with group('veranda'):
        for x in p['entries']:
            porch(x,p['front'],style)
        if p['id'] in ('A3','B2','C3'):
            block('Patio','Paver3',4,8.1,-.15,3.2,4.9,.15)
            bench(6.55*U,10.4*U,1)
            for y in [8.65,12.51]:
                pot(6.56*U,y*U,0,1.18,flower)
        elif p['core']=='C1':
            block('Dining terrace','Paver3',.04,7,-.15,3.89,1.5,.15)
            pot(.46*U,8.1*U,0,1,flower)
    with group('roof'):
        for x,y,w,d in p['floors'][-1]['parts']:
            block('Ceiling',trim,x,y,p['floors'][-1]['z']+3.05,w,d,.17)
        hip_roof(p['roof'],tile,trim)
    if p['roof']['low']:
        with group('shed'):
            shed(p['roof']['low'],tile,stone,trim)

