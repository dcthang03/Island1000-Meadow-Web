from .base import *
from ..roofs import roof,chimney,dormer
from ..architecture import column
from random import choice,uniform


def pier(x,y,w,d):
    with group('Timber jetty'):
        v=y+d/2
        box('Joists','Walnut',x,v,3.2,w,d,3.9,.35)
        for i in range(round(d/2.5)):
            box('Weathered decking',choice(['Oak','Sandstone','Cedar']),x,y+(i+.5)*2.5,7,w+.15,2.38,.87,.08)
        for s in [-1,1]:
            box('Outer beam','Oak',x+s*w/2,v,4,2.4,d+2,3.8,.22)
            for i in range(0,int(d)+1,15):
                u=x+s*(w/2-.24)
                cyl('Tarred piles','Walnut',u,y+i,-1,1.63,10.87,1.53,14)
                cyl('Iron shoe','Zinc',u,y+i,9,1.72,1.37)
                if i+15<=d:
                    rod('Diagonal shore','Oak',(u,y+i,.65),(u,y+i+15,6.9),1.09,n=6)


def crane(x,y,angle=0):
    with group('Steam derricks'),angled(x,y,8,angle):
        for z,r,h,m in [(0,8,2,'Iron'),(2,6.5,4,'Bronze'),(6,7,1,'Brass'),(7,4,7,'Zinc')]:
            cyl('Slewing base',m,0,0,z,r,h)
        box('Operator house','Ochre',-4,0,11,12,11,8,.47)
        box('Counterweight','Iron',-9,0,16,9,11,5,.61)
        for s in [-1,1]:
            for u,v in [((-4,4*s,14),(0,2*s,44)),((4,4*s,14),(0,2*s,44)),
                        ((0,3*s,12),(31,s,36)),((0,3*s,21),(31,s,36))]:
                rod('Derrick girder','Zinc',u,v,.83)
            for j in range(9):
                t,q=j/9,(j+1)/9
                rod('Lattice','Copper',(31*t,(3-2*t)*s,12+24*t),(31*q,(3-2*q)*s,21+15*q),.45)
            chain('Steel cable','Iron',[(-9,4*s,19),(0,1.6*s,45),(31,s,37),(31,s,17)],.21)
        for u,z in [(31,36),(0,44)]:rod('Sheave','Bronze',(u,-2,z),(u,2,z),1.92)
        cyl('Hook block','Ochre',31,0,15.3,1.59,2.39)
        chain('Cargo hook','Iron',[(31,0,16),(31,0,12),(33,0,12),(33.58,0,14)],.44)


def crate(x,y,z,s):
    with angled(x,y,z,uniform(-.09,.09)):
        box('Packing case',choice(['Sandstone','Ochre','Ashlar']),0,0,0,s,s,s,.2)
        for i in (0,1):
            with local(0,0,0,i):
                for t in [-1,1]:
                    box('Packing batten','Oak',t*(s/2-.37),s/2,0,.78,.64,s,.07)
                    box('Top batten','Oak',0,s/2,(t+1)*(s-.69)/2,s,.7,.71,.07)
                    box('Case straps','Walnut',t*s*.34,0,s,.57,s,.24)
                    rod('Cross brace','Oak',(-s*.42,s/2,t*s*.42+s*.5),(s*.42,s/2,s*.5-t*s*.42),.39,n=6)


def depot(x,y,w,d,stories,metal):
    with group('Bonded warehouse' if not metal else 'Customs office'),local(x,y,8):
        h=3+stories*15
        box('Brick store','Brick4' if not metal else 'Ashlar',0,0,0,w,d,h,.2)
        for j in range(stories+1):
            box('Belt course','Ivory',0,0,1+j*15,w+1.56,d+1.57,1.44,.12)
        for side,length,off in [(0,w,d/2),(1,d,w/2)]:
            with local(0 if not side else off,off if not side else 0,0,side):
                n=round(length/11)
                for k in range(n):
                    u=length*((k+.5)/n-.5)
                    for j in range(stories):
                        if j==0 and not side and k%3==1:
                            door(u,1.75,7.6,12.23,True)
                        else:
                            window(u,4+j*15,6.18,10.19,True,wood='Teal',quiet=k%4==0)
                    box('Pier','Travertine',u-length/n/2,.2,0,1.48,1,h)
        with local(0,0,0,1):
            roof(0,0,h,d,w,13 if metal else 11,'Ocean' if metal else 'Tile',True,2,wall='Brick3')
        for u in (-w*.29,0,w*.29):
            dormer(u,d/2-.12,h)
        for u in [-w*.44,w*.44]:chimney(u,-4,h+15.6,True)
        box('Loading awning','Patina',0,d/2+4,14.25,w,9,1.16,.2)
        for i in range(6):column((i-2.5)*w*.19,d/2+7,0,14.29,.68)


def build():
    with group('Seawall'):
        box('Masonry quay','Nordic',0,-21,-.7,416,196,8,.41)
        for j in range(22):
            for i in range(26):
                box('Dock pavers',choice(['Paver3','Ashlar','Limestone']),-200+i*16,-114.54+j*8.9,7.26,
                    15.93,8.83,.62,.08)
        for i in range(40):
            u=-202.8+i*10.4
            box('Cut stone','Sandstone',u,76,.2,10.23,2,6.03,.16)
            box('Coping','Travertine',u,76,6.21,10.23,3,1.71,.22)
            if i%2==0:cyl('Wood fender','Walnut',u,78,-.69,1.36,9)
        for u in (-182,-115,-72,65,107,169):
            bollard(u,72,7.88)
        for u in (-195,136):
            railing(u,74,7.9,22,4.6)
        for y in (-88,9):
            with local(205,y,0,1):railing(0,0,7.9,41,4.6)
        for i in range(9):
            box('Tidal stair','Pewter',-100,77.94+i*1.55,.1,13,1.6,7.6-i*.86,.17)
    pier(-11,78,48,180)
    pier(-156,78,33,82.5)
    for y in (99,249):bollard(8,y,7.87)
    depot(-82,-13,94,53,2,False)
    depot(83,-13,94,53,2,True)
    with group('Port authority'):
        box('Customs hall','Marble',0,-12,7.92,68,61,40.44,.22)
        for j in (-1,1):
            for u in [16,27]:
                with local(j*u,18.46,0):
                    window(0,13,7.34,13,True,wood='Cedar')
                    window(0,31,7.34,14,True,wood='Teal')
            column(j*31,20,9,37,1.6,True)
        with local(0,18.38):
            door(0,10.33,13,17.8,True)
            stairs(0,0,10.33,19,6,5)
        box('Guild board','Teal',0,20,29,21,2,15,.45)
        anchor(0,21.58,30,1.15)
        roof(0,-12,48.45,69,62,16,'Slate')
        box('Clock tower','Brick3',0,-9,48,31,31,39,.2)
        for z in [66,85]:
            box('Tower cornice','Ivory',0,-9,z,34,34,2.05,.18)
        for i in range(4):
            with local(0,-9,0,i):
                crest(0,15.84,76.4,7.23,True)
        roof(0,-9,88,32,32,19,'Ocean')
        cyl('Signal pole','Brass',0,-9,106,.4,18)
        flag(0,-9,113,1.36)
    for x,y,a in [(-186,57,1.94),(-26,203,2.77),(171,54,.4)]:crane(x,y,a)
    with group('Freight and chandlery'):
        for x,y,n,m in [(-179,-54,4,4),(147,-42,5,3),(-81,47,4,2),(45,45,3,2),(-165,104,2,3),(-26,122,3,3),
                        (-24,231,2,2),(125,52,3,1)]:
            for i in range(n):
                for j in range(m):
                    s=uniform(7.6,10)
                    crate(x+i*10.72,y+j*10.89,7.94,s)
                    if (i+j)%4==2:crate(x+i*10.72,y+j*10.89,8+s,s*.87)
        for x,y in [(-147,46),(109,39),(-9,179),(175,12)]:
            for i in range(6):
                u=x+(i%3)*6.42
                v=y+int(i/3)*6.42
                cyl('Oak cask','Oak',u,v,8,2.84,8.16,n=16)
                for z in [9,12,15]:cyl('Barrel hoops','Zinc',u,v,z,2.99,.48,n=16)
        for u in (-146,123):
            for j in range(6):
                box('Lumber','Oak',u,-78+j*3,8,48,2.72,3,.18)
        for x,y in [(-202,69),(202,68),(-202,-68),(202,-68),(-167,155),(-27,251),(-28,100),
                    (90,65),(-89,65),(-106,-69),(106,-69)]:
            post(x,y,7.91,19)
            for j in range(4):ring(x+5,y,8.15+j*.4,3.72-j*.46,.34,'Cord')
