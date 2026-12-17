"""Stern +Y, bow -Y. Keel origin coincides with shipPose()."""
from .base import *
from math import sqrt


def station(t):
    # Waterlines with a broad cruiser stern and a fine entry at the bow.
    return 22*max(.0001,1-t*t)**.54*(1+.27*t-.06*t*t)


def sheer(t):
    return 17.36+3.51*abs(t)**3


def hull():
    with group('Hull | copper and enamel'):
        levels=[(-.25,.875,'Keel'),(3.2,.923,'Hull'),(6,.951,'Navy'),(13.94,.985,'Champagne'),
                (14.61,.991,'Hull'),(16.65,1,'Ivory'),(17.24,1.009,'Cedar')]
        for s in (-1,1):
            for k in range(len(levels)-1):
                points=[]
                for j in range(161):
                    t=j/80-1
                    for z,r,m in levels[k:k+2]:
                        points.append((s*station(t)*r,85*t,z+(sheer(t)-17.36)*z/17.24))
                fs=[(j,j+1,j+3,j+2)[::(-s)] for j in range(0,320,2)]
                mesh('Curved hull plating',levels[k][2],points,fs,smooth=True)
            for i in range(23):
                t=-.78+.065*i
                a=station(t)*.979
                z=10.12+2*t*t
                for r,b,m in [(1.39,.85,'Champagne'),(.99,1.02,'Glazing' if i%5 else 'Quiet glass')]:
                    rod('Portlight rim' if m=='Champagne' else 'Cabin portlight',m,(s*(a-1),85*t,z),(s*(a+b),85*t,z),r,n=20)
        for j in range(160):
            t,u=j/80-1,(j+1)/80-1
            def point(v,s,z=0):
                return s*station(v)*1.01,v*85,sheer(v)+z
            corners=[point(t,-1),point(t,1),point(u,1),point(u,-1)]
            solid('Teak decking','Oak' if (j//2)%4 else 'Ochre',[(x,y,z-.39) for x,y,z in corners],corners)
            if j%4==0:rod('Caulking','Walnut',corners[0],corners[1],.071)
            for s in (-1,1):
                if j%4==0:
                    rod('Stanchion','Ivory',point(t,s),point(t,s,4.19),.19)
                for z in (1.55,2.8,4.28):
                    rod('Handrail','Walnut' if z>4 else 'Ivory',point(t,s,z),point(u,s,z),.21)
        for s in (-1,1):
            for t in (-55,55):bollard(s*13,t,18.42)
            with local(10.98*s,-69.4,7,s):anchor(0,0,0,.86)


def promenade():
    with group('Passenger saloon'):
        for z,w,d,h,m in [(17,33,83,11,'Ivory'),(28,38,91,1.38,'Walnut'),(29.4,38,91,.67,'Chalk'),
                          (30,25,55,10,'Ivory'),(40,29,62,1.2,'Oak'),(41,29,62,.5,'Canvas')]:
            box('Deckhouse',m,0,1,z,w,d,h,.44)
        for i in range(4):
            side=i%2
            with local(0,1,0,i):
                for z,y,count,step in [(18,16.5 if side else 41.5,12 if side else 5,6.43),
                                        (30,12.5 if side else 27.5,8 if side else 4,6.26)]:
                    for j in range(count):
                        u=(j-(count-1)/2)*step
                        if j==count//2 and z==18:
                            box('Mahogany door','Cedar',u,y,z,4.55,.8,9,.14)
                        box('Saloon frame','Oak',u,y+.34,z+2.21,4.73,.6,6.05,.18)
                        box('Saloon glass','Quiet glass' if j%4==0 else 'Glazing',u,y+.69,z+2.59,4.06,.17,5.21)
                        box('Sash','Brass',u,y+.86,z+6.34,4.28,.22,.28)
                railing(0,19 if side else 45,30,90 if side else 38,3.68,False)
        box('Bridge','Marble',0,-26,41,24,17,8,.54)
        for i in range(4):
            with local(0,-26,0,i):
                for k in range(-2,3):
                    box('Pilothouse glazing','Glazing',k*(3.02 if i%2 else 4.31),12 if i%2 else 8.5,43,
                        2.52 if i%2 else 3.75,1,5,.07)
        box('Bridge roof','Teal',0,-26,49,27,19,1.74,.36)
        for s in (-1,1):
            box('Bridge wing','Ivory',s*16,-15,40,8,10,1.28,.18)
            cyl('Navigation light','Lantern',s*19,-15,41.24,1.12,2)
            for j in range(11):
                box('Companion ladder','Oak',s*8,49+j*1.12,28.79-.96*j,5.63,1.36,.68,.12)
            rod('Companion rail','Ivory',(s*11,48,33),(s*11,61,22),.28)
        for y in [20,34]:
            box('Deck skylight','Bronze',0,y,41.6 if y==20 else 30,9,7,1.74,.21)
            for u in (-2,2):box('Skylight panes','Quiet glass',u,y,43.3 if y==20 else 31.72,3,5,.24)


def lifeboats():
    with group('Rescue boats and davits'):
        for s in [-1,1]:
            with local(17.1*s,9,35):
                for j in range(18):
                    t,u=j/9-1,(j+1)/9-1
                    corners=[(k*3.79*sqrt(max(.001,1-f*f)),f*14.8) for f,k in [(t,-1),(t,1),(u,1),(u,-1)]]
                    solid('Lifeboat clinker','Chalk',[(x*.41,y,-2) for x,y in corners],[(x,y,1.45) for x,y in corners])
                    for k in [0,1]:rod('Rescue rail','Cedar',(*corners[k],1.63),(*corners[3-k],1.63),.32)
                for y in [-8,8]:
                    chain('Davit','Chalk',[(-s*2.5,y,0),(-s*2.5,y,6.4),(0,y,7.8),(s*2,y,7.8)],.42)
                    rod('Lift rope','Walnut',(0,y,7.84),(0,y,1),.17)
                for y in (-9,-3,3,9):box('Thwart','Cedar',0,y,1.73,6.34,1.66,.24)
                oval('Canvas cover','Canvas',0,0,1.34,3.43,14,.27,20)


def build():
    hull()
    promenade()
    lifeboats()
    with group('Funnel and signal rigging'):
        for z,r,h,m in [(41,9,2.68,'Iron'),(43,7.38,16,'Ochre'),(58,7.41,3.1,'Ivory'),
                        (61,7.46,8,'Navy'),(68,7.94,1.1,'Bronze'),(69.09,7.36,.07,'Shadow')]:
            cyl('Steam funnel',m,0,6,z,r if z<43 else 7.36+(r-7.36)*.72,h,n=64)
        for s in (-1,1):
            for y in [-8,22]:
                rod('Funnel stay','Iron',(s*6.43,6,61),(s*14,y,41),.17)
            cyl('Air vent','Ivory',s*10,16,41.31,1.55,7.25)
            rod('Vent cowl','Wine',(s*10,16,48),(s*10,12,48),1.65,2.38,24)
        for y,h in [(-54,82),(57,69)]:
            cyl('Varnished spar','Cedar',0,y,17.9,1.24,h-17.9,.45)
            for a in [0,10]:
                rod('Yardarm','Oak',(-11+a*.37,y,h-12-a),(11-a*.37,y,h-12-a),.57)
            for s in [-1,1]:
                rod('Standing rigging','Iron',(0,y,h-2),(s*13,y,20),.16)
                rod('Halyard','Cord',(s*11,y,h-12),(s*10,y,21),.135)
            rod('Headstay','Iron',(0,y,h-2),(0,82*(1 if y>0 else -1),21),.18)
            oval('Masthead light','Lantern',0,y,h,.71,.71,.85)
        chain('Signal line','Iron',[(0,-54,81),(0,-3,73),(0,57,68)],.15)
        cyl('Stern jackstaff','Brass',0,78,20,.34,17)
        flag(0,78,29)
        cyl('Capstan','Iron',0,-69,19,2.44,5)
        ring(0,-69,24,2.61,.4,'Brass')
