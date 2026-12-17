from math import cos,sin,pi,tau
from contextlib import contextmanager
from components import meshkit as kit
from components.meshkit import box,cyl,oval,chain,rod,profile,mesh,local,group
from components.architecture import column,arch,window,door,lantern,stairs,railing,balcony


@contextmanager
def angled(x,y,z,angle):
    with local(x,y,z):
        old=kit.axes
        c,s=cos(angle),sin(angle)
        kit.axes=[(u*c-v*s,u*s+v*c) for u,v in old]
        try: yield
        finally: kit.axes=old


def ring(x,y,z,r,wire,mat='Champagne',ry=None):
    chain('Cast ring',mat,[(x+r*cos(i*pi/32),y+(ry or r)*sin(i*pi/32),z) for i in range(65)],wire)


def crest(x,y,z,r=3,clock=False):
    with local(x,y,z):
        for t,v,mat in [(1.18,.44,'Bronze'),(1.09,.69,'Champagne'),(.98,.8,'Pearl' if clock else 'Patina')]:
            rod('Enamel roundel',mat,(0,0,0),(0,v,0),r*t,n=48)
        for j in range(12):
            a=j*pi/6
            rod('Hour mark' if clock else 'Solar rays','Navy' if clock else 'Brass',
                (.72*r*sin(a),.86,.72*r*cos(a)),(.94*r*sin(a),.86,.94*r*cos(a)),r*.042)
        if clock:
            for end in [(.64,.55),(-.5,.21)]:
                rod('Clock hand','Navy',(0,1,0),(end[0]*r,1,end[1]*r),r*.062)
        oval('Gilded centre','Brass',0,1.1,0,r*(.1 if clock else .42),.32,r*(.1 if clock else .42))


def dome(x,y,z,r,h,mat='Pearl',trim='Champagne',ribs=24,ry=None,slit=False):
    ry=ry or r
    def p(i,j):
        a,b=tau*i/ribs,pi*j/40
        return (x+r*cos(a)*cos(b),y+ry*sin(a)*cos(b),z+h*sin(b))
    for i in range(ribs):
        material='Graphite' if slit and 2<=i<=4 else mat
        verts=[p(i+k/3,j) for j in range(21) for k in range(4)]
        mesh('Vault segments',material,verts,[(n,n+1,n+5,n+4) for n in range(80) if n%4!=3],smooth=True)
        if not slit or i not in (3,4):
            chain('Radial ribs',trim,[p(i,j) for j in range(21)],.23 if r<26 else .35)
    ring(x,y,z,r,.5,trim,ry)
    if mat=='Canopy glass' or r>30:
        for j in [4,8,12,16]:
            ring(x,y,z+h*sin(j*pi/40),r*cos(j*pi/40),.2,trim,ry*cos(j*pi/40))


def pediment(x,y,z,width,depth,rise,emblem=True):
    with local(x,y,z):
        a=width/2
        box('Classical frieze','Marble',0,-depth/2,0,width,depth,2.43,.18)
        box('Cornice','Pearl',0,-depth/2,2.34,width+2,depth+1,.79,.12)
        profile('Triangular tympanum','Ashlar',[(-a,3.1),(a,3.1),(0,3.1+rise)],-depth/2,depth)
        for j in range(int(width/1.28)):
            box('Dentils','Chalk',-a+1+j*1.28,.18,1.46,.79,.58,.78,.06)
        for s in [-1,1]:
            rod('Raking cornice','Pearl',(0,.1,3.14+rise),(s*(a+.6),.1,3),.69,n=10)
            profile('Marble raking roof','Marble',[(s*a,3),(s*(a+.39),3.58),(0,3.71+rise),(0,3.1+rise)][::s],-depth/2,depth+.9)
            for j in range(7):
                u=s*width*(.12+j*.038)
                t=3.5+rise*(.35-j*.034)
                if emblem:
                    rod('Laurel spray','Pearl',(u,0,t),(u+s*1.8,.24,t+1.1),.48,.04)
                    rod('Laurel spray','Pearl',(u,0,t),(u+s*1.7,.24,t-.42),.42,.04)
        if emblem: crest(0,.12,3.12+rise*.4,rise*.305)


def post(x,y,z=0,h=8):
    box('Lamp base','Marble',x,y,z,1.59,1.59,1.1,.12)
    cyl('Lamp standard','Iron',x,y,z+1,.36,h-1,.19)
    cyl('Lamp collar','Champagne',x,y,z+h-.54,.42,.52)
    lantern(x,y,z+h)


def balustrade(x,y,z,w):
    for dz in [0,2.68]:
        box('Parapet rail','Pearl',x,y,z+dz,w,1.18,.5,.08)
    n=max(1,round(w/1.61))
    for i in range(n+1):
        u=x+w*(i/n-.5)
        if i%6==0 or i==n:
            box('Parapet die','Marble',u,y,z,1.39,1.46,3.5,.1)
        else:
            cyl('Turned baluster','Chalk',u,y,z+.47,.33,1,.54,10)
            cyl('Turned baluster','Chalk',u,y,z+1.43,.54,1.26,.19,10)
