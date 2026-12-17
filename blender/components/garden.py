"""Seeded planting and hardscape in the same units as the interior plans."""
import random
from math import sin, cos, pi, tau, sqrt
from .meshkit import mesh, box, rod, chain, oval, cyl, local, group

rand = random.uniform
greens = ['Laurel','Leaf','Mint','Olive']


def leaf(x,y,z,length,width,angle,lift,mat):
    a,b = cos(angle)*length,sin(angle)*length
    u,v = width*sin(angle),-width*cos(angle)
    pts = [(x,y,z),(x+a*.55+u,y+b*.55+v,z+lift*.55),
           (x+a,y+b,z+lift),(x+a*.55-u,y+b*.55-v,z+lift*.55),
           (x+a*.42,y+b*.42,z+lift*.5+width*.64)]
    mesh('Folded foliage',mat,pts,[(0,1,4),(1,2,4),(2,3,4),(3,0,4)])


def bloom(x,y,z,mat):
    for j in range(5):
        a = tau*j/5
        oval('Petals',mat,x+.135*cos(a),y+.135*sin(a),z+rand(0,.1),.16,.16,.135,6)
    oval('Pollen','Fruit',x,y,z+.19,.105,.105,.085,6)


def shrub(x,y,z,r,h,flower=None,dark=False):
    colors = ['Cypress','Laurel','Laurel','Leaf'] if dark else greens
    oval('Clipped shrub',colors[0],x,y,z+h*.47,r*.9,r*.9,h*.48,12)
    for j in range(int(42+r*h*12)):
        a,m = rand(0,tau),rand(-.83,1)
        k = sqrt(1-m*m)*rand(.76,1)
        u,v,w = x+r*k*cos(a),y+r*k*sin(a),z+h*(.5+.45*m)
        leaf(u,v,w,rand(.28,.65),.205,a+rand(-.82,.82),rand(0,.46),random.choice(colors))
        if flower and m>.12 and random.random()<.16:
            bloom(u,v,w+.35,flower)


def pot(x,y,z,r=.98,flower='Rose'):
    cyl('Planter','Terracotta',x,y,z,r*.68,r*1.44,r)
    cyl('Planter rim','Tile2',x,y,z+r*1.18,1.09*r,.33)
    cyl('Peat','Earth',x,y,z+r*1.5,r*.96,.06)
    shrub(x,y,z+1.4*r,r*1.1,1.8*r,flower)


def trough(x,y,z,w):
    box('Flower box','Terracotta',x,y,z,w,1.31,1,.08)
    box('Rim','Tile2',x,y,z+.71,w+.25,1.57,.36,.05)
    for i in [-1,1]:
        box('Box strap','Iron',x+i*w*.32,y,z-.11,.19,1.75,1.2,.02)
    color = random.choice(['Rose','Peach','Jasmine'])
    for i in range(5):
        u = x+(i-2)*w/5
        shrub(u,y,z+1,.65,rand(.5,1),color)
        if i%2:
            for j in range(6):
                leaf(u,y+.76,z+1-j*.22,.5,.23,rand(0,pi),-.26,'Laurel')


def cypress(x,y,h=17,r=2):
    cyl('Cypress trunk','Bark',x,y,0,.44,h*.45,.23)
    for i in range(8):
        t = i/8
        u,v = x+rand(-.28,.28),y+rand(-.28,.28)
        shrub(u,v,h*(.1+.095*i),r*(1-t**1.4),h*.234,dark=True)


def citrus(x,y,h=21):
    rod('Orange trunk','Bark',(x,y,0),(x-.8,y,h*.62),.68,.37)
    for j in range(11):
        a = j*2.4
        u,v,w = x+cos(a)*3.2,y+sin(a)*3.2,h*(.54+j*.034)
        rod('Orange bough','Bark',(x-.56,y,h*.34),(u,v,w),.31,.14)
        for k in range(3):
            p,q,t = u+rand(-1,1),v+rand(-1,1),w+rand(-1,1)
            oval('Orange crown','Laurel',p,q,t,1.84,1.81,1.86,10)
            for i in range(78):
                m,a = rand(-1,1),rand(0,tau)
                r = sqrt(1-m*m)*rand(1.5,2)
                xx,yy,zz = p+cos(a)*r,q+sin(a)*r,t+m*2
                leaf(xx,yy,zz,rand(.7,1.45),rand(.21,.42),a+rand(-1,1),rand(-.48,.83),random.choice(greens))
                if i%36==0:
                    oval('Oranges','Fruit',xx,yy,zz,.38,.38,.41,9)


def palm(x,y,h):
    for i in range(int(h)):
        p = i/h
        rod('Palm bark','Bark' if i%2 else 'Sandstone',(x+p*p*2,y,i),
            (x+(p+1/h)**2*2,y,i+1.02),.58-p*.17,.49-p*.17)
    for j in range(15):
        a = j*2.4
        L = rand(6,9)*(1-.027*j)
        def point(t):
            return (x+2+L*t*cos(a),y+L*t*sin(a),h+11*t-(16-j*.94)*t*t)
        chain('Palm rachis','Leaf',[point(i/12) for i in range(13)],.105)
        for i in range(1,26):
            t = i/26
            for s in [-1,1]:
                f = sin(pi*t)**.55
                leaf(*point(t),2.24*f+.38,.23,a+s*(1.21-.58*t),-1.69*f,random.choice(greens))


def path(x,y,w,d):
    cols,rows = max(1,round(w/3)),max(1,round(d/2.3))
    for i in range(cols):
        for j in range(rows):
            box('Honed flagstones','Paver'+str(random.randrange(6)),x+(i+.5)*w/cols,
                y+(j+.5)*d/rows,-.06,w/cols-.045,d/rows-.045,rand(.17,.22),.063)


def hedge(x,y,length,side=0,h=2,flowers=None):
    with local(x,y,0,side):
        box('Hedge','Boxwood',0,0,0,length,1.68,h,.32)
        n = max(2,int(length/1.72))
        for i in range(n):
            u = -length/2+(i+.5)*length/n
            shrub(u,0,h*.49,1.05,h*rand(.45,.71),flowers,dark=True)


def border(x,y,length,side=0,formal=False):
    from .architecture import lantern,railing
    with local(x,y,0,side):
        box('Garden wall','Ashlar',0,0,0,length,.76,.68,.09)
        box('Coping','Ivory',0,0,.64,length,.95,.23,.04)
        n = max(1,round(length/11))
        for i in range(n+1):
            u = -length/2+i*length/n
            box('Fence pier','Travertine',u,0,0,1.16,1.16,2.52,.065)
            box('Capstone','Ivory',u,0,2.47,1.5,1.5,.35,.065)
            if formal:
                oval('Stone finial','Ivory',u,0,3.2,.49,.49,.52)
        railing(0,0,.83,length,1.35,False)


def garden(d,formal=False):
    from .architecture import lantern
    with group('Ground and boundary'):
        # Match the one-unit turf inset of fallbackModel. No shadow catcher.
        box('Meadow','Grass',d/2,d/2,-.37,d-2,d-2,.37,.085)
        for x in (9.1,18):
            box('Gatepost','Travertine',x,d-2.16,0,1.62,1.62,3.42,.09)
            box('Capstone','Ivory',x,d-2.16,3.31,2,2,.4,.08)
            lantern(x,d-2.16,3.7)
        border(5.8,d-2.16,6.3,formal=formal)
        border((18+d-3)/2,d-2.16,d-21,formal=formal)
        border(d-2.22,d/2,d-5,1,formal)
        for u in range(5,d-5,4):
            shrub(u,3,0,1.65,rand(2,3.5),dark=True)
            if u<d-12:
                shrub(3,u,0,1.6,rand(2,3.6),dark=True)
        for i in range(int(d*d*.105)):
            x,y = rand(1.75,d-1.75),rand(1.75,d-1.75)
            if 8<x<19 and y>d-18:
                continue
            for k in range(4):
                leaf(x,y,0,.24,.066,rand(0,tau),rand(.14,.41),random.choice(['Olive','Spring','Mint']))


def pool(data,fountain=False):
    a,b,w,d = data
    x,y=a+w/2,b+d/2
    box('Pool coping','Ivory',x,y,0,w,d,.56,.16)
    box('Enamel band','Teal',x,y,.55,w-3.3,d-3.3,.13,.09)
    box('Tiled basin','Lagoon',x,y,.66,w-4,d-4,.08)
    for i in range(65):
        u,v = rand(a+2.4,a+w-4),rand(b+2.5,b+d-2.5)
        oval('Water glints','Waterline',u,v,.753,rand(.14,.67),.047,.012,6)
    if fountain:
        cyl('Fountain base','Ashlar',x,y,.74,3.57,.72,2.65,36)
        cyl('Plinth','Ivory',x,y,1.35,1.56,3,.78)
        for z,r in [(3.4,4.44),(6.51,2.39)]:
            cyl('Tazza','Travertine',x,y,z,r*.25,1.55,r,40)
            cyl('Lip','Ivory',x,y,z+1.44,r+.14,.3,n=40)
            cyl('Spring','Lagoon',x,y,z+1.75,r-.22,.065,n=40)
            cyl('Stem','Ivory',x,y,z+1.79,.76,2,.45)
            for i in range(8):
                t=i*pi/4
                chain('Cascade','Waterline',[(x+cos(t)*(r+j*.18),y+sin(t)*(r+j*.18),
                      z+1.8+.11*j-.073*j*j) for j in range(9)],.064)
        oval('Finial','Brass',x,y,10,.58,.58,.67)
    else:
        for u in [x-1.8,x+1.8]:
            chain('Pool ladder','Zinc',[(u,b+d-1,.48),(u,b+d-1,2.3),(u,b+d-2.8,2.3),
                  (u,b+d-3.8,1.68),(u,b+d-3.8,.7)],.135)
        for i in range(4):
            box('Submerged step','Waterline',a+2.6+i*1.25,y,.755,.73,11-i*1.7,.05,.02)


def bench(x,y,side=0):
    with local(x,y,0,side):
        for i in [-1,1]:
            for v in [-.94,.94]:
                cyl('Bench foot','Iron',3*i,v,0,.17,1.72,n=8)
            rod('Bench back','Iron',(3*i,-1,1.46),(3*i,-1.47,4.05),.15)
        for i in range(4):
            box('Seat slat','Oak',0,i*.67-1,1.56,7.96,.58,.31,.06)
        for i in range(3):
            box('Back slat','Oak',0,-1.2-i*.14,2.2+i*.69,7.96,.26,.59,.06)
