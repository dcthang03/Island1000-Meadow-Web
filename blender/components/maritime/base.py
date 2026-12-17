from math import sin,cos,tau,pi
from ..architecture.details import (box,mesh,oval,cyl,rod,chain,local,group,angled,window,door,
                                     post,crest,railing,stairs,profile,ring,lantern)
from ..meshkit import solid


def flag(x,y,z,k=1):
    with local(x,y,z):
        for j in range(12):
            def pt(u,v):
                return (-u*k,1.4*sin(u*.71)*k,(v+.68*sin(u*.58))*k)
            for lo,hi,mat in [(0,1.46,'Champagne'),(1.46,6.56,'Patina'),(6.56,7.6,'Ivory')]:
                mesh('Meadow ensign',mat,[pt(j,lo),pt(j+1,lo),pt(j+1,hi),pt(j,hi)],[(0,1,2,3)])
        oval('Island sun','Brass',-3.3*k,1.07*k,4.34*k,1.49*k,.87*k,1.49*k)
        oval('Flagstaff cap','Champagne',0,0,8.22*k,.5*k,.5*k,.61*k)


def bollard(x,y,z):
    cyl('Mooring shoe','Iron',x,y,z,2.23,.65)
    cyl('Mooring bollard','Iron',x,y,z+.58,1.33,2.44,1.48)
    cyl('Mooring cap','Bronze',x,y,z+2.91,1.87,.62)
    for j in range(3):ring(x,y,z+1+j*.45,1.57,.23,'Cord')


def anchor(x,y,z,k):
    with local(x,y,z):
        rod('Anchor shank','Champagne',(0,0,0),(0,0,9*k),.52*k)
        chain('Anchor ring','Champagne',[(1.37*cos(i*pi/10)*k,0,(10+1.37*sin(i*pi/10))*k) for i in range(21)],.39*k)
        rod('Stock','Champagne',(-3.7*k,0,7*k),(3.7*k,0,7*k),.55*k)
        for s in (-1,1):
            rod('Fluke','Champagne',(s*3.6*k,0,1.52*k),(4.24*s*k,0,3.72*k),.24*k,1.16*k,6)
            chain('Anchor arms','Champagne',[(0,0,0),(s*2.2*k,0,.37*k),(s*3.6*k,0,1.52*k)],.57*k)
