"""Pitched coverings built from overlapping courses, hips and caps."""
import random
from library import ART
BASE=ART['details']['base']
from math import ceil, cos, pi
from ..meshkit import box, cyl, rod, profile, solid, local, group, oval
from ..architecture import window


def pitch(length, run, rise, family, taper=0):
    # Local eave is Y=0, rising toward -Y. Clip each course to both hips.
    def point(x,t,lift=0):
        half = max(.012,length/2-taper*t)
        return max(-half,min(half,x)),-run*t,rise*t+lift
    base = [point(-length,1),point(length,1),point(length,0),point(-length,0)]
    solid('Roof decking','Walnut',[(x,y,z-BASE['roofDeck']) for x,y,z in base],base)
    terra = family=='Tile'
    rows = max(2,round((run**2+rise**2)**.5/(BASE['terraCourse' if terra else 'slateCourse'])))
    step = BASE['terraPitch' if terra else 'slatePitch']
    for j in range(rows):
        t,u = j/rows,min(1,(j+(1+BASE['courseOverlap']))/rows)
        span = length/2-taper*t
        count = ceil(span/step)+1
        for k in range(-count,count):
            a = (k+(0 if terra else .5*(j%2)))*step
            b = a+step-.022
            if a>=span or b<=-span:
                continue
            mat = family+str(random.choices(range(6),weights=[2,3,2,4,2,1])[0])
            pts = [point(a,u,.09),point(b,u,.09),point(b,t,.22),point(a,t,.22)]
            solid('Pantiles' if terra else 'Slate courses',mat,[(x,y,z-BASE['shingle']) for x,y,z in pts],pts)
            if terra and abs(a)<span-.08:
                v = min(u,(length/2-abs(a))/taper) if taper else u
                rod('Terracotta rolls',mat,point(a,t,.21),point(a,v,.12),.235,.18,9)
    box('Timber fascia','Walnut',0,0,-.65,length,BASE['fasciaWidth'],BASE['fasciaHeight'],.06)
    rod('Half round gutter','Zinc',(-length/2,.39,-.34),(length/2,.39,-.34),.225,n=12)
    for i in range(round(length/2)):
        box('Eave corbel','Oak' if terra else 'Ivory',-length/2+1+2*i,-.75,-.93,.37,1.65,.44,.06)


def cap(a,b,family):
    n = max(1,round(sum((i-j)**2 for i,j in zip(a,b))**.5/1.7))
    def point(t):
        return tuple(i+(j-i)*t for i,j in zip(a,b))
    for i in range(n):
        rod('Ridge caps',family+'2',point(i/n),point((i+1.04)/n),.46,.375,12)


def roof(x,y,z,w,d,rise,family='Tile',gable=False,over=1.55,run=None,wall='Limewash',drain=True):
    with group('Roof and rainwater'),local(x,y,z):
        a,b = w/2+over,d/2+over
        run = a if gable else (run or min(a,b)-.04)
        if gable:
            profile('Gable wall',wall,[(-a,-.22),(a,-.22),(0,rise-.18)],0,d,.045)
            for s in [-1,1]:
                with local(s*a,0,0,1 if s>0 else 3):
                    pitch(2*b,a,rise,family)
                for v in [-b,b]:
                    rod('Verge','Ivory',(s*a,v,-.29),(0,v,rise-.29),.39,n=8)
            cap((0,-b,rise+.27),(0,b,rise+.27),family)
        else:
            for i,(u,v,length) in enumerate([(0,b,2*a),(a,0,2*b),(0,-b,2*a),(-a,0,2*b)]):
                with local(u,v,0,i):
                    pitch(length,run,rise,family,run)
            for sx in [-1,1]:
                for sy in [-1,1]:
                    cap((sx*a,sy*b,.29),(sx*(a-run),sy*(b-run),rise+.3),family)
            if min(a,b)-run>.3:
                box('Mansard crown',family+'1',0,0,rise-.48,2*(a-run),2*(b-run),.61,.05)
            for s in [-1,1]:
                if a-run>.3:
                    cap((run-a,s*(b-run),rise+.23),(a-run,s*(b-run),rise+.23),family)
                if b-run>.3:
                    cap((s*(a-run),run-b,rise+.23),(s*(a-run),b-run,rise+.23),family)
        if drain:
            for s in ([-1,1] if gable else [1]):
                u,v = s*(w/2+.58),d/2-1
                rod('Downpipe','Zinc',(u,v,-z+.45),(u,v,-1.45),.2)
                rod('Swan neck','Zinc',(u,v,-1.45),(s*(a+.37),v,-.37),.21)
                for t in range(2,int(z),6):
                    cyl('Pipe collar','Bronze',u,v,-z+t,.27,.24,n=10)


def chimney(x,y,z,brick=False):
    with group('Roof and rainwater'):
        box('Stack','Brick1' if brick else 'Ivory',x,y,z-10,3.25,3,10,.09)
        for dz,dim,mat in [(-2.1,3.6,'Travertine'),(-1,3.5,'Ivory'),(-.52,4,'Ashlar')]:
            box('Stack cornice',mat,x,y,z+dz,dim,dim-.3,.45,.07)
        for i in [-.82,.82]:
            cyl('Flue pot','Terracotta',x+i,y,z-.15,.6,1.9,.55)
            cyl('Flue rim','Brick0',x+i,y,z+1.45,.689,.39)
            cyl('Flue shadow','Shadow',x+i,y,z+1.85,.49,.03)


def dormer(x,y,z,side=0):
    with local(x,y,z,side):
        box('Dormer cheeks','Ashlar',0,-2.35,.6,5.2,4.8,5.84,.08)
        window(0,1.33,3.23,4.33,wood='Ivory',quiet=True)
        roof(0,-2.36,6.45,5.7,5,2.2,'Slate',True,.67,wall='Ivory',drain=False)


def canopy(x,y,z,w,d,rise):
    with group('Veranda'),local(x,y+d,z):
        pitch(w,d,rise,'Tile')
        box('Veranda beam','Oak',0,-1,-1,w-.55,.85,.77,.06)
        for i in [-1,1]:
            rod('Scalloped verge','Tile2',(i*w/2,0,.17),(i*w/2,-d,rise+.2),.27)
