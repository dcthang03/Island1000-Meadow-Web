"""Street kit in the original XY coordinates. All pivots are on the ground."""
from math import pi,tau,cos,sin,sqrt
from random import random,uniform,choice
from .meshkit import group,local,box,rod,cyl,oval,mesh,solid,chain
from .architecture.details import angled
from .garden import bench
from .buses import rounded

COLORS=dict(Asphalt='505252',Mark='eee9d3',Seam='535955',LampGold='f9cc74',
    LeafDeep='285d46',LeafSea='477d57',LeafShade='486136',LeafGold='88a34b',LeafMid='698e44',
    LeafMint='799f64',BarkLight='846346',Blossom='e59a9c',Bougainvillea='ca466e',Buds='fff5cb')
TREES=['lime','laurel','flame','plumeria','almond','cypress','juniper','coconut','fan','jacaranda','elm','pine','palm']
BUSHES=['hedge','bougainvillea','saltbush','grass','rock','planter','bin']
ASSETS={**{key:('green',76,84,38,69,4) for key in TREES},
        **{key:('green',42,34,21,24,5) for key in BUSHES},
        **{'stop'+str(i):('street',44,40,22,27,6) for i in range(12)},
        **{key:('street',36,42,18,33,5) for key in ['lamp','parkLamp','bench','benchY']},
        'fountain':('street',106,91,53,57,5),'gate':('street',148,218,74,175,5),
        'beacon':('street',140,208,70,165,5),
        **{'street'+str(i):('roads',60,36,30,18,5) for i in range(6)},
        **{'node'+str(i):('roads',112,64,56,32,4) for i in range(1,16)},
        **{'path'+str(i):('roads',36,24,18,12,4) for i in range(3)},
        **{'bay'+str(i):('roads',46,28,23,14,5) for i in range(4)},
        **{'short'+str(i):('roads',46,27,23,14,5) for i in range(2)},
        **{'approach'+str(i):('roads',60,36,30,18,5) for i in range(2)}}

def clump(x,y,z,r,colors,flower=None):
    # Grouped sprays with a small core and independently tilted leaves at the edge.
    oval('Leaf heart',colors[0],x,y,z,.59*r,.54*r,.59*r,8)
    for i in range(11):
        a=tau*i/11+uniform(-.25,.25)
        q=uniform(.29,.71)*r
        u,v=x+q*cos(a),y+q*sin(a)
        h=z+uniform(-.41,.48)*r
        oval('Foliage',choice(colors),u,v,h,r*uniform(.31,.52),r*uniform(.29,.51),r*.43,8)
        for j in range(15):
            b=a+uniform(-1.5,1.5)
            l=uniform(.22,.44)*r
            t=h+r*uniform(-.41,.42)
            ax,ay=u+l*cos(b),v+l*sin(b)
            sw=r*uniform(.053,.105)
            pts=[(u,v,t),(ax-sin(b)*sw,ay+cos(b)*sw,t+sw),
                 (ax+cos(b)*sw*1.9,ay+sin(b)*sw*1.9,t+uniform(-1,2)*sw),
                 (ax+sin(b)*sw,ay-cos(b)*sw,t+.6*sw),(ax,ay,t+1.4*sw)]
            mesh('Leaflets',choice(colors[1:]),pts,[(0,1,4),(1,2,4),(2,3,4),(3,0,4)])
            if flower and random()<.28:
                oval('Flowers',flower,ax,ay,t+sw,sw,sw,.74*sw,6)

def tree(key):
    h={'juniper':30,'cypress':44,'plumeria':21,'elm':32,'flame':26,'almond':24,
       'pine':34,'jacaranda':29,'lime':29,'laurel':24}.get(key,36)
    shades=['LeafShade','LeafMid','LeafGold','LeafMid'] if key in ['lime','flame','elm'] else ['LeafDeep','LeafSea','LeafMid','LeafMint']
    end=uniform(-2.8,2.8)
    with group('Crown | '+key):
        if key in ('fan','palm','coconut'):
            palm(key,h)
            return
        rod('Tapered trunk','Bark',(0,0,0),(end*.39,0,h*.42),1.18,.84,13)
        rod('Leader','BarkLight',(end*.39,0,h*.42),(end,0,h),.93,.17)
        upright=key in ['juniper','cypress','pine']
        count=21 if upright else 16
        for j in range(count):
            a=j*2.4+random()*.48
            t=j/count
            d=(3.86 if upright else 10.7)*uniform(.68,1.3)*sqrt(1-t*t)
            if key=='pine':d*=2.16*(1-.63*t)
            if key=='almond':d*=1.18
            x=end*(.5+t*.5)+d*cos(a)
            y=d*sin(a)
            z=h*((.16+.84*t) if upright else .56+.44*t)+uniform(-1.4,1.4)
            base=(end*t*.6,0,max(1,z-8))
            mid=((base[0]+x)*.5,y*.54,z-4)
            rod('Limb','Bark',base,mid,.68,.42)
            rod('Bough','BarkLight',mid,(x,y,z),.46,.21)
            r=uniform(2.85,4.04) if upright else uniform(4.21,6.31)
            if key in ['juniper','cypress']:r*=1.14-.47*t
            clump(x,y,z,r,shades,dict(plumeria='Buds',flame='Peach',jacaranda='Blossom').get(key))
        for j in range(6):
            a=tau*j/6
            rod('Root','Bark',(0,0,2),(2.85*cos(a),2.85*sin(a),.12),.65,.16)

def palm(key,h):
    fan=key=='fan'
    if fan:h=21
    lean={'coconut':7.1,'fan':1.81,'palm':-4.69}[key]
    def p(t):return lean*sin(t*1.98),-lean*.41*t*t,h*t
    for j in range(26):
        t=j/26
        rod('Palm trunk','BarkLight' if j%3 else 'Bark',p(t),p((j+1)/26),1.53-t*.73,1.4-t*.77,12)
    x,y,z=p(1)
    for j in range(17):
        a=j*2.4
        length=uniform(10.5,15.51)*(1 if not fan else .67)
        fall=uniform(4,15)
        def f(t,b=0,dz=0):
            return (x+length*t*cos(a)-b*sin(a),y+length*t*sin(a)+b*cos(a),z+10*t-fall*t*t+dz)
        chain('Frond rib','LeafMid',[f(i/10) for i in range(11)],.116,6)
        for side in [-1,1]:
            for i in range(13):
                t=.06+.063*i
                width=side*(3.9 if fan else 2.16)*sin(t*pi)
                if fan:
                    b=a+side*i*.078
                    tip=(x+cos(b)*10,y+sin(b)*10,z+7.8-i*.52)
                    mesh('Pleated fan',choice(['LeafSea','LeafGold','LeafMid']),[f(.32),tip,(tip[0]+sin(b),tip[1]-cos(b),tip[2]-.7)],[(0,1,2)])
                else:
                    mesh('Pinnae',choice(['LeafSea','LeafGold','LeafMid','LeafShade']),
                         [f(t),f(t+.076),f(t+.24,width,-1.43),f(t+.16,width*.88,-.95)],[(0,1,2,3)])
    for j in range(6):oval('Fruit','Olive',x+1.3*cos(j),y+1.3*sin(j),z-.54,1,1,1.25)

def bush(key):
    if key=='bin':
        cyl('Litter bin','Patina',0,0,0,1.53,3.8)
        cyl('Lid','Rail',0,0,3.82,1.75,.34)
        cyl('Opening','Rubber',0,0,4.17,1.15,.07)
        for i in range(10):cyl('Oak slats','Oak',1.52*cos(i*.628),1.52*sin(i*.628),.37,.16,3.14,n=7)
    elif key=='rock':
        for i in range(5):oval('Wave worn',choice(['Nordic','Slate2','Paver0']),uniform(-5,5),uniform(-3,3),.43,uniform(1,4),uniform(2,4),uniform(1,3.7),7)
    elif key=='grass':
        for i in range(166):
            x,y=uniform(-7,7),uniform(-4,4)
            mesh('Beach rye',choice(['LeafMid','LeafGold','Olive']),[(x,y,0),(x+.37,y+.18,0),(x+.87,y+.13,uniform(.6,3.5))],[(0,1,2)])
    else:
        if key=='planter':
            box('Stone bowl','Ashlar',0,0,.12,14,5.3,2.6,.18)
            box('Rolled lip','Pearl',0,0,2.5,14.5,5.7,.44,.09)
        if key=='bougainvillea':
            for x in [-6,0,6]:box('Trellis','Oak',x,0,0,.5,.5,12,.042)
            for z in [5,9,12]:box('Trellis bar','Oak',0,0,z,14,.33,.33)
        for i in range(5):
            clump(i*2.68-5.36,0,{'planter':3.4,'bougainvillea':10.45}.get(key,2.35),2.75,
                  ['LeafDeep','LeafMid','LeafSea'],{'planter':'Peach','bougainvillea':'Bougainvillea'}.get(key))

def seat(x,y,z,w=12):
    for side in [-1,1]:
        box('Bench end','Rail',x+side*w*.38,y,z,.42,2.85,2.2,.07)
        box('Support','Rail',x+side*w*.38,y+1.12,z+1.8,.37,.39,3.48,.06)
    for i in range(4):box('Slatted seat','Oak',x,y-1.2+i*.76,z+2.08,w,.63,.34,.042)
    for i in range(3):box('Backrest','Cedar',x,y+1.16,z+2.92+i*.84,w,.38,.67,.05)

def stop(index):
    style=index//4
    with angled(0,0,0,index*pi/2):
        slim=style==1
        finish='Cedar' if style==2 else 'Bronze'
        width=9.6 if slim else 14.4
        for side in [-1,1]:
            box('Roof post',finish,side*(width/2-.34),1.55,0,.31,.31,10.88,.05)
            rod('Haunch',finish,(side*(width/2-.34),1.56,8.75),(side*(width/2-.34),-1.74,10.85),.147)
            box('Roof spar',finish,side*(width/2-.34),0,10.76,.27,4.62,.25,.038)
        box('Shelter back','Canopy glass',0,1.6,2,width-.8,.11,8.61)
        box('Glass canopy','Canopy glass',0,0,10.99,width+.92,4.72,.16,.05)
        for y in [-2.29,2.29]:box('Roof band',finish,0,y,10.82,width+1,.25,.41,.05)
        box('Warm light','Lantern',0,-1.99,10.69,width-.52,.19,.19)
        seat(-.8,.36,.03,width-3.42)
        x=width/2+1.76
        cyl('Stop sign',finish,x,-.82,.01,.21,13.4)
        box('Roundel','Patina',x,-.82,10.56,3,.49,3.69,.21)
        for side in [-1,1]:
            box('Bus pictogram','Pearl',x,-.82+side*.27,11.25,2,.09,2.12,.18)
            box('Windscreen','Patina',x,-.82+side*.33,12.11,1.64,.086,.9,.06)
            for b in [-.68,.68]:box('Tyre','Rail',x+b,-.82+side*.27,10.94,.41,.13,.37)
        box('Timetable','Canvas',x,-.82,4.61,2.1,.54,3.91,.08)

def street(axis,length=28,zone=0,mark=True,center=0):
    stone=['Limestone','Paver2','Nordic'][zone]
    with local(0,0,0,axis):
        box('Asphalt','Asphalt',center,0,-.13,length+.19,20.19,.13)
        if mark:
            for s in [-1,1]:box('Lane dash','Mark',center+s*length/4,0,.018,min(5.8,length*.27),.48,.032)
        for s in [-1,1]:
            n=max(1,round(length/4))
            for j in range(n):
                x=center+length*((j+.5)/n-.5)
                box('Paving flags',stone,x,11.38*s,.01,length/n-.044,1.32,.28,.043)
                box('Curb','Chalk',x,10.346*s,0,length/n-.038,.71,.34,.048)
        if mark and length>=27:
            box('Drain','Seam',center-9,9.06,.02,2.8,1.25,.06)
            for i in range(6):box('Grid','Zinc',center-10+i*.4,9.06,.08,.14,1.15,.045)

def junction(mask):
    arms=[i for i in range(4) if mask & (1<<i)]
    bend=mask in (3,6,9,12)
    for i in arms:
        with local(0,0,0,-i):
            start=15 if bend else 9.95
            box('Road bed','Asphalt',(26+start)/2,0,-.12,26-start+.18,20.16,.13)
            for sign in [-1,1]:
                lo=15 if bend else 24 if (i+sign)%4 in arms else 9.9
                for j in range(4):
                    x=lo+(26-lo)*(j+.5)/4
                    z=.14 if len(arms)>2 and 17<x<24 else .3
                    box('Dropped kerb','Limestone',x,sign*11,.01,(26-lo)/4-.027,2,z,.037)
            if len(arms)>=3:
                for j in range(8):box('Crosswalk','Mark',20.82,(j-3.5)*2.4,.04,4.13,1.28,.027)
            if (i+1)%4 in arms:
                r=15 if bend else 24
                def arc(d,j):
                    t=j*pi/40
                    return r-d*cos(t),r-d*sin(t)
                for j in range(20):
                    for p,q,z,mat in [(r-10,r+10 if bend else r-9.53,.004,'Asphalt'),
                                      (r-12,r-10,.23,'Limestone')]+([(r+10,r+12,.23,'Limestone')] if bend else []):
                        pts=[arc(p,j),arc(p,j+1),arc(q,j+1),arc(q,j)]
                        if not bend and mat=='Asphalt':pts=[arc(p,j),arc(p,j+1),(9.76,9.76)]
                        solid('Quadrant',mat,[(x,y,-.06) for x,y in pts],[(x,y,z) for x,y in pts])
    if not bend:
        box('Intersection','Asphalt',0,0,-.12,20.3,20.3,.12)
        for i in range(4):
            if i not in arms:
                with local(0,0,0,-i):box('End course','Limestone',11,0,0,2,20.05,.29,.038)
        if len(arms)>=3:
            cyl('Service lid','Seam',-5,4,.028,1.27,.043)
            cyl('Iron cover','Zinc',-5,4,.071,1.12,.022)

def build(key):
    if key in TREES:tree(key)
    elif key in BUSHES:bush(key)
    elif key.startswith('node'):junction(int(key[4:]))
    elif key.startswith('street'):
        i=int(key[6:])
        street(i%2,28,i//2)
    elif key.startswith('short'):street(int(key[-1]),14,2,False)
    elif key.startswith('approach'):street(int(key[-1]),28,2,False)
    elif key.startswith('stop'):stop(int(key[4:]))
    elif key.startswith('path'):
        for i in range(4):
            for j in range(4):box('Flagstone',['Limestone','Paver3','Nordic'][int(key[-1])],4*i-6,4*j-6,-.24,3.95,3.95,.24,.058)
    elif key.startswith('bay'):
        with local(0,0,0,-int(key[-1])):
            for j in range(6):
                box('Tactile edge','LampGold',5.33*j-13.33,0,.05,5.05,.62,.093)
                box('Platform','Paver2',5.33*j-13.33,2.44,.01,5.34,4.18,.22,.035)
                box('Bay paint','LampGold',5.33*j-13.33,-1,.02,3.53,.36,.05)
    else:furniture(key)

def furniture(key):
    if key.startswith('bench'):
        with local(0,0,0,int(key=='benchY')):seat(0,0,.02,14)
    if key in ['lamp','parkLamp']:
        # The existing evening halo is 22 px above the foot.
        street=key=='lamp'
        cyl('Socket','Rail',0,0,0,.98,1.81,.74)
        cyl('Cast iron standard','Bronze',0,0,1.61,.42,17.1,.25)
        for z in (1.9,4.27,17.64,18.57):cyl('Collar','Brass',0,0,z,.55,.21)
        cyl('Lamp base','Rail',0,0,18.56,.67,.71,1.32)
        cyl('Diffuser','Lantern',0,0,19.24,1.01,3.02,1.23,8 if street else 20)
        for i in range(4):
            x,y=cos(i*pi/2),sin(i*pi/2)
            rod('Glazing bar','Rail',(x,y,19.19),(x*1.3,y*1.3,22.37),.084)
        cyl('Hood','Patina',0,0,22.24,1.81,1.25,.32,8 if street else 24)
        oval('Finial','Brass',0,0,23.66,.29,.29,.48)
    if key=='fountain':
        for z,r,h,m in [(0,30,1.7,'Ashlar'),(1.7,29.1,1,'Chalk'),(2.7,27,.24,'Lagoon'),
                        (2.89,6,1.9,'Limestone'),(4.71,3,12,'Marble'),(16,7,1.42,'Pearl'),
                        (17.42,5,.25,'Lagoon'),(17.6,1,3.87,'Brass')]:
            cyl('Water garden',m,0,0,z,r,h,n=80)
        for j in range(12):
            a=j*pi/6
            chain('Spray','Waterline',[(cos(a)*i,sin(a)*i,21+1.96*i-.14*i*i) for i in range(21)],.205)
            oval('Foam','Waterline',cos(a)*20,sin(a)*20,3,1.74,1.55,.21)
    if key=='gate':
        for y in (-44,45):
            box('Dressed pier','Limewash',0,y,0,12,12,63,.35)
            for z,d,h,m in [(0,16,5,'Ashlar'),(7,14,1.3,'Pearl'),(12,14,1,'Chalk'),(52,14,1.4,'Ashlar'),
                            (59,14,1.8,'Brass'),(61,16,4,'Patina'),(65,10,3,'Teal'),(68,4,6,'Brass')]:
                box('String course',m,0,y,z,d,d,h,.15)
            box('Sconce','Bronze',6.7,y,34.7,1.54,6,10,.25)
            box('Gate lantern','Lantern',7.74,y,36.1,1.41,4,6.81,.27)
        for i in range(64):
            def p(j,r):return r*cos(pi*j/64),57.44+r*sin(pi*j/64)
            pts=[p(i,34),p(i,55),p(i+1,55),p(i+1,34)]
            solid('Enamel arch','Teal',[(x,y,z) for y,z in pts for x in [-5]],[(5,y,z) for y,z in pts])
        for r in (34.4,54.3):
            chain('Gilt border','Brass',[(5.15,r*cos(pi*j/64),57.44+r*sin(pi*j/64)) for j in range(65)],.81)
    if key=='beacon':
        for z,r,h,m in [(0,41,3,'Limestone'),(3,38,1,'Sandstone'),(4,33,1,'Grass'),(5,22,2,'Ashlar'),
                         (7,19,2,'Pearl'),(9,17,2,'Ashlar'),(86,14,3,'Rail'),(89,12,2,'Ivory'),
                         (91,8,17,'Lantern'),(108,11,1,'Zinc')]:
            cyl('Lighthouse',m,0,0,z,r,h,n=64)
        for a,b,m in [(11,35,'Chalk'),(35,56,'Wine'),(56,86,'Ivory')]:
            cyl('Tapered wall',m,0,0,a,15-.093*a,b-a,15-.093*b,64)
        for j in range(16):
            a=j*pi/8
            cyl('Rail','Bronze',13*cos(a),13*sin(a),88,.21,4.6)
            cyl('Mullion','Zinc',8*cos(a),8*sin(a),91,.23,17)
        for r,z in [(13,92.6),(8.4,94),(8.4,104)]:chain('Railing','Rail',[(r*cos(i*pi/32),r*sin(i*pi/32),z) for i in range(65)],.22)
        for z in [19,41,61,75]:
            r=15-.093*z
            box('Casement','Navy',0,r-.26,z,3.2,.78,6,.24)
            box('Glazing','Glazing',0,r+.15,z+.53,2.54,.22,4.9,.1)
        cyl('Lantern roof','Patina',0,0,109,11,8,1,48)
        cyl('Spire','Brass',0,0,117,1.2,8,.23)
        for i in range(16):
            if i in (7,8,9):continue
            a=i*pi/8
            clump(31*cos(a),31*sin(a),7,3.75,['LeafDeep','LeafMid','LeafGold'])
