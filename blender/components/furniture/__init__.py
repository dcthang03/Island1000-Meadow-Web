from ..meshkit import local,box,rod,cyl,oval
from math import cos,sin,pi


def stone_seat(x,y,side=0):
    with local(x,y,0,side):
        for u in (-3,3):
            box('Bench apron','Ashlar',u,0,.88,.98,2.15,1.86,.16)
        box('Limestone bench','Pearl',0,0,2.53,9.42,2.68,.71,.15)


def cafe(x,y,z):
    cyl('Bistro table','Iron',x,y,z,.19,2.45)
    cyl('Round oak top','Oak',x,y,z+2.4,1.83,.24)
    for d in (-1,1):
        for v in (-.62,.62):
            for u in (-.62,.62):
                cyl('Chair foot','Zinc',x+u+d*2.52,y+v,z,.11,1.61)
        box('Seat','Oak',x+d*2.52,y,z+1.5,1.83,1.78,.33,.07)
        box('Seat back','Teal',x+d*3.23,y,z+1.74,.24,1.88,1.48,.08)
    cyl('Teacup','Chalk',x+.42,y,z+2.67,.27,.41)
    cyl('Saucer','Chalk',x-.62,y+.18,z+2.68,.52,.07)


def parasol(x,y,z,r,color):
    from ..meshkit import mesh
    cyl('Umbrella staff','Oak',x,y,z,.15,8.6)
    for j in range(12):
        p,q=[(x+r*cos(t*pi/6),y+r*sin(t*pi/6),z+6.78) for t in (j,j+1)]
        mesh('Striped canvas',color if j%2 else 'Canvas',[(x,y,z+8.65),p,q],[(0,1,2)])
        rod('Umbrella rib','Ivory',p,(x,y,z+8.65),.055)
    oval('Umbrella finial','Brass',x,y,z+8.7,.27,.27,.32)
