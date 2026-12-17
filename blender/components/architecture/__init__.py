"""Facade details. In a local frame, positive Y is out from the wall."""
import random
from library import ART
BASE=ART['details']['base']
from math import pi, cos, sin
from ..meshkit import box, cyl, rod, oval, chain, profile, local, group
from ..garden import trough


def walls(block, mat, base=1.65, floor=12.3, classic=False):
    a,b,w,d,f = block
    x,y = a+w/2,b+d/2
    z = base+floor*f
    with group('Masonry and cornices'):
        box('Footing','Sandstone',x,y,.02,w+.65,d+.65,base,.1)
        box('Water table','Travertine',x,y,base-.4,w+.95,d+.95,.48,.07)
        for k in range(f):
            box('Floor slab','Oak',x,y,base+k*floor,w-.6,d-.6,.35)
        for i,(u,v,length) in enumerate([(x,b+d,w),(a+w,y,d),(x,b,w),(a,y,d)]):
            with local(u,v,0,i):
                box('Wall leaf',mat,0,-.5,base,length,1,z-base,.035)
                if mat == 'Mortar':
                    for j in range(int((z-base)/.76)):
                        for k in range(-1,int(length/1.88)+1):
                            left = -length/2+1.88*k+.94*(j%2)
                            lo,hi = max(-length/2,left),min(length/2,left+1.88)
                            if hi-lo > .15:
                                box('Running bond','Brick'+str(random.randrange(6)),(lo+hi)/2,
                                    .035,base+j*.76,hi-lo-.056,.14,.695,.029)
                if classic:
                    for j in range(int((z-base)/1.48)):
                        box('Rustication','Travertine',0,.03,base+j*1.48,length,.12,.085)
        for i in range(f):
            h = base+(i+1)*floor
            for dz,ext,th,m in [(-1.14,.56,.26,'Travertine'),(-.9,1,.62,'Ivory'),(-.32,1.62,.36,'Chalk')]:
                box('Entablature',m,x,y,h+dz,w+ext,d+ext,th,.05)
        for u in (a,a+w):
            for v in (b,b+d):
                if classic or mat in ('Apricot','Mortar'):
                    for j in range(int((z-base)/1.5)):
                        r = 1.45 if j%2 else 2.1
                        box('Corner quoin','Ivory' if mat!='Mortar' else 'Ashlar',u,v,base+1.5*j,r,r,1.415,.055)
                else:
                    box('Corner pilaster','Ivory',u,v,base,.85,.85,z-base,.065)
    return z


def column(x,y,z,h,r=.67,flutes=False):
    import bpy
    profile=bpy.context.scene.get('source_profile')
    factors=ART['profiles'][profile] if profile else {'column':1,'mould':1}
    c,m=factors['column'],factors['mould']
    r*=c
    def anchor(t):
        return t*m if t<h/2 else h+(t-h)*m
    box('Pedestal','Ashlar',x,y,z,2.85*r,2.85*r,.62*m,.075)
    box('Abacus','Chalk',x,y,z+h-.5*m,r*2.85,r*2.85,.52*m,.065)
    for dz,rad,thick in [(.56,1.35,.29),(.85,1.16,.24),(h-1.18,1.04,.18),(h-.94,1.19,.26),(h-.7,1.32,.26)]:
        cyl('Column moulding','Ivory',x,y,z+anchor(dz),r*rad,thick*m)
    cyl('Tapered limestone column','Ivory',x,y,z+m,r,h-1.86*m,.84*r,32)
    if flutes:
        for i in range(14):
            u,v = r*cos(i*pi/7),r*sin(i*pi/7)
            rod('Fluting','Chalk',(x+u,y+v,z+m),(x+.84*u,y+.84*v,z+h-1.14*m),.064*c,.055*c)


def arch(x,y,z,r,width,depth,mat='Ivory',spandrel=False):
    for i in range(20):
        a,b = pi*i/20,pi*(i+1)/20
        def point(t,rr):
            return x+rr*cos(t),z+rr*sin(t)
        pts = [point(a,r),point(a,r+width),point(b,r+width),point(b,r)]
        profile('Arch voussoirs',mat,pts,y,depth,.025)
        if spandrel:
            p,q = point(a,r+width),point(b,r+width)
            profile('Arcade spandrel','Limewash',[p,(p[0],z+r+width+.2),(q[0],z+r+width+.2),q],y,depth*.8)
    profile('Keystone','Chalk',[(x-.34,z+r-.17),(x+.34,z+r-.17),
            (x+.5,z+r+width+.26),(x-.5,z+r+width+.26)],y+.08,depth+.16,.04)


def window(x,sill,w=4.7,h=7.15,arched=False,shutter=None,flowers=False,
           trim='Ivory',wood='Chalk',quiet=False,pediment=False):
    r = w/2
    top = sill+h-(r if arched else 0)
    H = top-sill
    glass = 'Quiet glass' if quiet else 'Glazing'
    sky = glass if quiet else 'Skylight'
    box('Reveal shadow','Shadow',x,.115,sill,w+.28,.24,H)
    box('Lower glazing',glass,x,.248,sill,w,.08,H*.71)
    box('Clerestory',sky,x,.248,sill+H*.71,w,.08,H*.29)
    for side in [-1,1]:
        box('Stone jamb',trim,x+side*(r+.27),.32,sill,BASE['jamb'],.75,H+.2,.055)
        box('Window stile',wood,x+side*(r-.08),.345,sill,BASE['stile'],.29,H,.025)
        if shutter:
            u = x+side*(r+1.54)
            box('Hinged shutter',shutter,u,.26,sill,1.82,.34,H,.05)
            for j in range(int((H-.48)/.37)):
                box('Louvre',shutter,u,.49,sill+.25+j*.37,1.4,.19,.26,.035)
            for v in (sill+.5,top-.56):
                box('Shutter pintle','Iron',u-side*.65,.57,v,.56,.12,.13)
    for t in [0,.36,.71,1]:
        box('Sash rail',wood,x,.38,sill+H*t-.085,w,.24,.17 if t!=.71 else .29,.022)
    box('Mullion',wood,x,.42,sill,BASE['mullion'],.25,H,.02)
    box('Drip sill',trim,x,.47,sill-.42,w+1.65,1.35,.44,.08)
    if arched:
        pts = [(x+r*cos(i*pi/24),top+r*sin(i*pi/24)) for i in range(25)]
        profile('Fanlight',sky,pts,.24,.13)
        arch(x,.32,top,r,.55,.79,trim)
        for j in range(1,6):
            a = j*pi/6
            rod('Radial muntin',wood,(x,.4,top),(x+r*cos(a),.4,top+r*sin(a)),.091)
    else:
        box('Lintel',trim,x,.38,top,w+1.34,.96,.5,.065)
        if pediment:
            box('Window hood','Chalk',x,.52,top+.46,w+2.15,1.28,.33,.07)
            for dx in (-r,r):
                box('Console',trim,x+dx,.62,top-.39,.58,.81,.84,.07)
    if flowers:
        trough(x,1,sill-.7,w+.82)


def door(x,z,w=4.9,h=9,archway=False):
    top = z+h-(w/2 if archway else 0)
    box('Oak entrance','Walnut',x,.17,z,w,.39,top-z,.06)
    for s in (-1,1):
        box('Portal','Ivory',x+s*(w/2+.4),.36,z,BASE['portal'],1.1,top-z,.05)
        for i in range(3):
            u,v = x+s*w*.235,z+.45+i*(top-z-.9)/3
            box('Raised panel','Oak',u,.4,v,w*.4,.16,(top-z-1.45)/3,.07)
            box('Recessed panel','Walnut',u,.485,v+.24,w*.3,.07,(top-z-3)/3,.04)
        oval('Door knob','Brass',x+s*.44,.74,z+3.74,.19,.26,.19)
        box('Escutcheon','Brass',x+s*.44,.57,z+3.36,.36,.12,.86,.06)
    if archway:
        r = w/2
        profile('Fanlight','Skylight',[(x+r*cos(i*pi/24),top+r*sin(i*pi/24)) for i in range(25)],.22,.3)
        arch(x,.4,top,r,.79,1)
        for i in range(1,6):
            rod('Fanlight bars','Walnut',(x,.45,top),(x+r*cos(pi*i/6),.45,top+r*sin(pi*i/6)),.1)
    else:
        box('Lintel','Ivory',x,.39,top,w+2,1.15,.68,.075)
    for q in (-1,1):
        u = x+q*(w/2+1.43)
        rod('Sconce arm','Iron',(u,0,z+6.8),(u,1.45,z+6.8),.12)
        lantern(u,1.32,z+5.1)


def lantern(x,y,z):
    cyl('Lantern foot','Iron',x,y,z,.5,.2,n=6)
    cyl('Opaline lamp','Lantern',x,y,z+.2,.42,1,.54,6)
    for i in range(6):
        u,v=cos(pi*i/3),sin(pi*i/3)
        rod('Lamp cage','Iron',(x+.42*u,y+.42*v,z+.2),(x+.55*u,y+.55*v,z+1.2),.05)
    cyl('Lantern cap','Iron',x,y,z+1.2,.69,.51,.14,6)
    oval('Lantern finial','Brass',x,y,z+1.76,.12,.12,.15)


def stairs(x,y,z,width,landing,steps=3):
    for i in range(steps):
        h = z*(steps-i)/steps
        d = landing if i==0 else 1.25
        v = y+(0 if not i else landing+(i-1)*d)
        box('Stair riser','Ashlar',x,v+d/2,.02,width+i*.58,d,h-.04,.055)
        box('Stair nosing','Ivory',x,v+d/2,h-.18,width+i*.58+.22,d+.22,.21,.05)


def railing(x,y,z,w,h=3.55,ornate=True):
    for v in [.34,h-.45,h]:
        box('Wrought rail','Iron',x,y,z+v,w+.22,.22,BASE['railing'],.035)
    count = max(1,round(w/1.35))
    for j in range(count+1):
        u = x-w/2+w*j/count
        cyl('Iron baluster','Iron',u,y,z,.091,h,n=8)
        if j%3 == 0:
            oval('Gilt finial','Brass',u,y,z+h+.15,.145,.145,.2)
        if ornate and j<count:
            for k in [-1,1]:
                chain('Iron scroll','Iron',[(u+w/count/2+.51*cos(i*pi/6),y,
                      z+h/2+k*.64+.65*sin(i*pi/6)) for i in range(13)],.064,6)


def balcony(x,y,z,w,d=3.7):
    box('Balcony slab','Ivory',x,y+d/2,z-.52,w+1,d+.48,.59,.075)
    box('Balcony coping','Travertine',x,y+d/2,z-.7,w+.5,d+.25,.21,.05)
    railing(x,y+d,z,w)
    for s in [-1,1]:
        u=x+s*w/2
        with local(u,y+d/2,0,1):
            railing(0,0,z,d,ornate=False)
            profile('Balcony bracket','Ivory',[(-d/2,.0+z-.66),(d/2,z-2.9),(d/2,z-.66)],-s*1.1,.76,.045)
