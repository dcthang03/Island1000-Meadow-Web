"""Nine symbols of knowledge. Each site is modelled in its own local axes."""
from .base import *
from ..vegetation import cherry
from ..furniture import stone_seat,parasol,cafe
from ..garden import bloom


def library():
    with group('Reading rooms'):
        hall(0,-8,79,39,1,29,'Travertine')
        roof(0,-8,30,80,41,10,run=17)
        for s in (-1,1):
            hall(s*34,-5,21,47,1,31.8,'Marble')
            roof(s*34,-5,33,21,47,6.4)
            court_garden(s*35,27,24,10)
            stone_seat(s*34,22.15)
            cypress(s*48,5,18,2.77)
            for y in [-26,-10,21]:post(s*48,y,1,7.52)
        portico(0,11,5.2,41,9,22,6,False)
        with local(0,11.8):
            door(0,5.2,8.4,18,True)
        for i in range(5):
            with local(44.55,11.8-i*8.44,0,1):
                railing(0,.53,15,6.86,2.66)
    with group('Gilded open folio'),local(0,21.16,31.44):
        for s in [-1,1]:
            pts=[(0,0),(s*5,.95),(s*8,.88),(s*8,5.21),(s*5,5.53),(0,4.61)]
            profile('Book binding','Bronze',pts[::s],0,1.44,.13)
            profile('Vellum','Pearl',[(x*.94,z*.91+.34) for x,z in pts][::s],.75,.47,.06)
            for j in range(3):
                chain('Manuscript lines','Champagne',[(s,1,1.7+j),(s*4.68,1,2.4+j),(s*6.84,1,2.26+j)],.125)
        rod('Spine','Brass',(0,1.13,-.11),(0,1.13,4.89),.24)


def orbits(x,y,z,r):
    oval('Celestial sphere','Patina',x,y,z,r*.48,r*.48,r*.48,36)
    with local(x,y,z):
        for i in range(5):
            with angled(0,0,0,i*pi/4):
                b=r*(.81+.08*i)
                chain('Orbital armillary','Champagne' if i%2 else 'Bronze',
                    [(b*cos(t*pi/32),.51*b*sin(t*pi/32),.86*b*sin(t*pi/32)) for t in range(65)],.38)
                oval('Planet','Brass',b,0,0,.98,.98,.98)
        ring(0,0,0,1.16*r,.47)


def observatory():
    with group('Equatorial observatory'),local(-10,-4):
        for z,r,h,m in [(1,28,2,'Nordic'),(3,26,22,'Ashlar'),(25,27,1.55,'Marble'),(26.54,25,13,'Ivory'),
                        (39,26,2,'Champagne'),(41,25,2,'Navy')]:
            cyl('Circular gallery',m,0,0,z,r,h,n=80)
        for j in range(20):
            with angled(0,0,0,j*pi/10),local(0,25):
                window(0,28.2,4.26,9.5,True,wood='Zinc')
                with local(0,1):
                    if j==0: door(0,3,6,15,True)
                    else: window(0,8,4.8,14,True,wood='Teal',quiet=j%3==0)
                    column(3.94,0,3,21.98,.67)
        with angled(0,0,0,pi*.69-.785):
            dome(0,0,43,24.4,23,'Patina','Champagne',28,slit=True)
        u,v=cos(pi*.69),sin(pi*.69)
        for lo,hi,r,mat in [(12,31,4,'Navy'),(28,44,3.13,'Bronze'),(39,45,3.77,'Champagne'),(45,45.36,3.42,'Quiet glass')]:
            rod('Refractor tube',mat,(u*lo,v*lo,43+.66*lo),(u*hi,v*hi,43+.66*hi),r,n=32)
        stairs(0,24,3.1,14,2,4)
    with group('Meridian clock'):
        hall(30,-12,19,19,1,48,'Limestone',3)
        for s in [0,1,2,3]:
            with local(30,-12,0,s):crest(0,9.89,41,5,True)
        roof(30,-12,49,19,19,16,'Slate')
        cyl('Needle','Champagne',30,-12,64,.59,7,.07)
        orbits(30,19,9,6.8)
        for r in [9,11]:ring(30,19,1,r,.22)
        for s in (-1,1):
            post(45*s,28,1)
            cypress(45*s,-26,18,2.4)


def museum():
    with group('Interlocking galleries'):
        for j,(x,y,z,w,d,h,m) in enumerate([(-26,-3,1,36,47,23,'Pearl'),(4,-11,1,28,42,33,'Limestone'),
                (31,1,1,27,39,20,'Marble')]):
            hall(x,y,w,d,z,h,m,clear=True)
            for a,l,depth in [(0,w,d),(1,d,w)]:
                with local(x,y,0,a),local(0,depth/2):
                    for i in range(int(l/5)-1):
                        u=5*(i-(int(l/5)-2)*.5)
                        box('Exhibition glazing','Glazing' if i%4 else 'Quiet glass',u,.18,4,4.81,.54,h-7,.04)
                        box('Brise soleil','Champagne',u-2.41,.73,4,.22,1.72,h-7,.04)
                    box('Cantilever','Pearl',0,1.31,h*.58,l+3.56,3.91,1.86,.18)
            with local(x,y,z+h):
                a,b=.34*w,.37*d
                for s in (-1,1):
                    for t in (-1,1):
                        chain('Skylight spars','Zinc',[(s*a,t*b,0),(0,0,10)],.37)
                    mesh('Prismatic skylight','Skylight',[(s*a,-b,0),(s*a,b,0),(0,0,10)],[(0,1,2)])
                    mesh('Prismatic skylight','Quiet glass',[(-a,s*b,0),(a,s*b,0),(0,0,10)],[(0,1,2)])
                    for u in [-.65,-.32,0,.32,.65]:
                        rod('Glass bars','Zinc',(u*a,s*b,0),(0,0,10),.14)
        stairs(4,10,4,19,8,6)
        box('Entry canopy','Copper',4,15,14,23,12,1.52,.16)
        for s in (-1,1):
            x=31*s
            box('Sculpture plinth','Nordic',x,29,1,12,9,2,.13)
            if s==1:
                with local(x,29,3):
                    for j in range(3):
                        with angled(0,0,0,j*.62):box('Turning forms','Patina',0,0,4*j,10,4,4,.24)
            else:
                for j in range(2):
                    chain('Folded bronze','Copper',[(x,29+j*2,4),(x-7,29+j*2,12),(x,29+j*2,20),
                        (x+7,29+j*2,12),(x,29+j*2,4)],1.22)
            hedge(49*s,3,46,1,3,'Jasmine')


def opera():
    with group('Auditorium and fly tower'):
        hall(0,-12,64,35,1,31,'Rosewash')
        hall(0,9,63,18,1,29,'Travertine')
        dome(0,-9,31.9,27,19,'Patina','Champagne',24,19)
        oval('Finial','Brass',0,-9,51,1.48,1.48,2.54)
        for s in [-1,1]:
            hall(36*s,0,16,45,1,34,'Rosewash')
            roof(36*s,0,35,16,45,9,'Berry')
            with local(44*s,0,0,s):
                for u in [-17,-8.5,0,8.5,17]:
                    for z in [6,20]:
                        window(u,z,5.48,12.18,True,wood='Teal')
                balcony(0,0,18.73,34.9,2.37)
            pot(35*s,27,1,2.42)
            for j in range(4):cypress(s*48,-25+16*j,12,2)
        with local(0,18.2):
            for u in (-19,-9.5,0,9.5,19):
                door(u,4.72,6.82,10.44,True)
                window(u,17.11,5.82,10.15,True,wood='Bronze')
            balcony(0,0,16.1,52,5.15)
            stairs(0,0,4.8,52,7.3,7)
            for i in range(6):
                column(9.5*(i-2.5),3.36,4.8,11,.91)
                column(9.5*(i-2.5),3.36,16.1,12.73,.82)
            pediment(0,5,28.74,54,8,10,False)
        for s in [-1,1]:post(28*s,32,.9,11)
    with group('Golden lyre'),local(0,24,31):
        for s in (-1,1):
            chain('Lyre arms','Champagne',[(0,0,0),(s*3,0,.51),(s*5,0,2.86),(s*5.54,0,6),
                       (s*4.19,0,9.65),(s*5,0,11),(s*6.4,0,11)],.73)
            oval('Fleuron','Brass',s*6.43,0,11,.81,.81,.81)
        rod('Yoke','Brass',(-4.56,0,8.5),(4.56,0,8.5),.53)
        for j in range(-3,4):rod('Harp strings','Champagne',(j,0,1),(j,0,8.7),.16)


def arena():
    with group('Crescent arena'):
        for i in range(36):
            a=tau*i/36
            with angled(45*cos(a),33*sin(a),0,math_angle(a)):
                box('Curtain wall','Quiet glass' if i%4 else 'Glazing',0,0,1,8.7,1.5,24)
                for z in (1,12,24):
                    box('Ring truss','Marble',0,.51,z,9,2.8,1.47,.09)
                rod('Steel fin',( 'Pearl'),(0,2,1),(0,1,25),.68,n=12)
                for u in (-2.5,2.5):box('Fenestration','Zinc',u,1,1,.24,.43,24)
        dome(0,0,25,46,22,'Pewter','Pearl',36,34)
        ring(0,0,45.81,15,.8,'Patina',11)
        dome(0,0,45.86,15.1,3.6,'Quiet glass','Zinc',18,11.3)
        stairs(0,31,4,42,5.8,5)
        for j in range(-3,4):
            with local(6*j,33):
                window(0,4,5.34,8.72,wood='Zinc')
        box('Entrance fascia','Navy',0,34,13,48,9,3.4,.4)
        # Original crescent and relay comet.
        chain('Moon insignia','Champagne',[(7*cos(i*pi/22),39,21+7*sin(i*pi/22)) for i in range(5,40)],.91)
        oval('Relay ball','Copper',4,39,22.63,2.67,2.67,2.67)
        for j in (0,1,2):rod('Speed streaks','Ivory',(-4,39,17+j*2),(1,39,20+j*2),.27)
        for s in (-1,1):
            for j in (-1,1):
                court_garden(39*s,34*j,25,12)
                post(53*s,36*j,1,11)


def math_angle(t):
    from math import atan2
    return atan2(45*sin(t),33*cos(t))-pi/2


def square():
    with group('Belfry and loggias'):
        hall(0,-17,21,21,1,53,'Travertine',3)
        for i in range(4):
            with local(0,-17,0,i):
                crest(0,10.91,44.5,6.4,True)
                column(8.6,8.6,54,15,1.39,True)
                arch(0,8.6,61.33,7.19,1.36,2.35)
        cyl('Bronze bell','Bronze',0,-17,56.5,5.12,2.84,3.64)
        cyl('Bell shoulder','Champagne',0,-17,59.34,3.63,5.85,1.84)
        oval('Clapper','Copper',0,-17,56.3,1.18,1.18,1.49)
        roof(0,-17,69,21,21,16,'Tile')
        cyl('Weathervane','Champagne',0,-17,84,.37,6,.12)
        for s in [-1,1]:
            x=s*30.5
            box('Loggia back','Limewash',x,-23,1,37,1,13)
            roof(x,-16,15.5,38,17,6.32)
            for i in range(5):
                u=x-18+i*9
                column(u,-8.6,1,9.37,.91)
                if i<4:
                    with group('Market | loggia'):
                        arch(u+4.5,-8.6,10.35,3.68,.83,2,spandrel=True)
            for j in range(3):
                with local(s*38,-.45+j*12):
                    box('Market barrow','Oak',0,0,1,11,6.32,3.34,.18)
                    for k in range(8):
                        mat=('Cobalt' if s==1 else 'Wine') if k%2 else 'Ivory'
                        box('Awning',mat,-5.25+1.5*k,0,10,1.52,8,.76,.21)
                        for t in [0,1,2]:
                            oval('Market produce',['Fruit','Rose','Olive'][t],1.25*k-4.34,t*1.41-1,4.49,.62,.62,.62)
                    for k in [-1,1]:cyl('Stall upright','Walnut',k*5,0,4,.17,6)
            post(s*49,31,1,11)
            stone_seat(18*s,30)
            cafe(23*s,12,1)
            parasol(23*s,12,1,5,'Teal')
        with local(0,0,1):pool([-11,4,22,22],True)
        for s in (-1,1):
            cypress(49*s,14,17,2.2)
            hedge(29*s,35,23,flowers='Rose')


def pond(x,y,w,d):
    box('Stone coping','Marble',x,y,.91,w,d,.58,.12)
    box('Shadow line','Teal',x,y,1.49,w-1.6,d-1.6,.14)
    box('Reflecting pool','Lagoon',x,y,1.64,w-2,d-2,.11)


def zen():
    with group('Three-storey timber sanctuary'),local(-6,-8):
        for level in range(3):
            z=2.55+level*15.45
            a=16-2.6*level
            box('Cedar frame','Walnut',0,0,z,2*a,2*a,14,.1)
            box('Veranda','Cedar',0,0,z-.45,2*a+6,2*a+6,1,.14)
            for i in range(4):
                with local(0,0,z,i),local(0,a):
                    for j in [-1,0,1]:window(j*a*.58,1.2,a*.49,8.46,wood='Cedar',trim='Oak')
                    for j in [-1,1]:cyl('Vermilion pillar','Wine',j*a,1,0,.59,12)
                    if level:railing(0,2.71,0,2*a+5,2.75,False)
                    # Raised corners and concave tiled planes.
                    L=a+6.4
                    for k in range(40):
                        def point(m,j):
                            t=j/9
                            u=m/20-1
                            return (L*u*(1-t*.86),L*(1-t*.86)-a,10.47+6.8*t**1.65+3.31*u**6*(1-t)**2)
                        v=[point(m,j) for j in range(10) for m in [k,k+1]]
                        mesh('Sweeping eaves','Night'+str(k%4),v,[(j,j+1,j+3,j+2) for j in range(0,18,2)])
                        chain('Tile ridge','Night3',[point(k,j) for j in range(10)],.17)
                        rod('Eave rail','Wine',point(k,0),point(k+1,0),.49)
                        if k==0:chain('Hip crest','Champagne',[point(k,j) for j in range(10)],.4)
        for i in range(6):cyl('Pagoda finial','Brass',0,0,50+i*1.36,2.32-i*.28,1.33,.45)
    with group('Lotus garden'):
        pond(-4,25,68,22)
        for i in range(28):
            x=-34+((i*11)%59)
            if abs(x+6)<6:continue
            y=17+(i*7.5)%14
            cyl('Lily pad','Leaf',x,y,1.8,1.17,.085,n=14)
            if i%3==0:bloom(x,y,2,'Petal')
        for j in range(24):
            z=2+3.14*sin(pi*j/23)
            box('Cambered bridge','Rosewood',-6,12+j,z,10,.98,.59,.07)
            for s in [-1,1]:
                if j%3==0:cyl('Bridge post','Wine',-6+s*4.68,12+j,z,.29,3.4)
                box('Handrail','Wine',-6+s*4.68,12+j,z+3.3,.6,1.12,.53,.13)
        for s in [-1,1]:
            cherry(s*34,7,23,7)
            box('Moss bed','Grass',34*s,-12,.93,15,35,.27,.12)
            for j in range(6):
                oval('Garden boulder','Nordic',(34+3*cos(j*2))*s,-24+j*4,1.23,2.8,2.92,2+(j*3)%4)
                shrub((32+4*sin(j))*s,-23+j*4,1.2,2.51,3.75,'Jasmine',True)
                cyl('River stepping stone','Pewter',43*s,-13+j*5,1,2.13,.42,n=11)
            for y in [10,35]:
                cyl('Stone light','Pewter',-6+s*9,y,1,1.17,3.7,.79)
                lantern(-6+s*9,y,4.7)
                cyl('Cap','Nordic',-6+s*9,y,6,1.88,1.54,.24)


def glasshouse():
    with group('Palm court'):
        for s in (-1,1):
            for y in (-3,14,28):palm(s*49,y,18.4)
            for i in range(4):
                shrub(s*31+i*2,-8+i*5,1,3.74,5.79,'Peach')
            court_garden(33*s,28,21,12)
            hedge(23*s,17,27,flowers='Rose')
        for x in (-11,-3,6,12):palm(x,-6,21+(x+14)%6)
        pond(0,29,26,14)
    with group('Iron and glass'):
        for x,r,h in [(-32,13,14),(32,13,14),(0,22.21,21)]:
            with local(x,-7):
                cyl('Brick footing','Travertine',0,0,.88,r,2,n=64)
                for j in range(24):
                    with angled(0,0,0,j*pi/12):
                        box('Glass bay','Canopy glass',0,r,2.8,r*.264,.067,h-2.8)
                        cyl('Metal posts','Teal',r*.13,r,2.76,.23,h-2.73,n=10)
                for t in (2.91,h*.63,h):
                    ring(0,0,t,r,.42,'Teal')
                dome(0,0,h,r,24 if x==0 else 13,'Canopy glass','Teal',24)
        with local(0,15):
            door(0,2.67,7.38,13,True)
            stairs(0,0,2.7,12,2.17,3)
        for s in (-1,1):post(s*15,21,1)


def sanctuary():
    with group('Stepped precinct'):
        for j in range(6):
            box('Crepidoma','Marble',0,-4,.91+.96*j,75-j*2.23,60-j*2.23,.97,.12)
        for r in [11,14,18,19]:
            ring(0,-6,6.8,r,.24,'Champagne')
        for s in (-1,1):
            for j in range(5):
                column(28*s,-23+9.62*j,6.68,27.13,1.58,True)
            for y in (-23,15.48):
                for u in [11,19.5]:
                    column(s*u,y,6.68,27.13,1.54,True)
            box('Architrave','Pearl',s*28,-4,33.73,5,43,3.31,.15)
            with local(s*28,-4,0,1):
                pediment(0,2.5,36.51,45,5,4,False)
            for y in (-23,15.48):pediment(s*19.8,y+2,33.69,22,5,4,False)
            pond(s*22,33.5,32,11)
            for y in (-30,-14,4,20):cypress(s*43,y,14,2.66)
            post(7*s,28,1,9.51)
        cyl('Celestial dais','Bronze',0,-6,6.72,8,3.6,5)
        orbits(0,-6,26.15,14.1)
        for i in range(12):
            a=tau*i/12
            oval('Zodiac marker','Champagne',18.5*cos(a),18.5*sin(a)-6,7,.58,.58,.51)


entries=[library,observatory,museum,opera,arena,square,zen,glasshouse,sanctuary]
