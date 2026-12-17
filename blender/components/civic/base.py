from math import sin,cos,tau,pi,sqrt
from components.architecture.details import (local,group,box,profile,rod,cyl,oval,mesh,chain,angled,
    column,window,arch,door,stairs,lantern,railing,balcony,balustrade,dome,crest,ring,post,pediment)
from components.garden import hedge,cypress,shrub,pot,bench,palm,path,pool
from components.roofs import roof,chimney


def plaza(w,d):
    box('Foundation raft','Nordic',0,0,-.46,w,d,1,.21)
    box('Paved square','Limestone',0,0,.48,w-.62,d-.62,.39,.14)
    for s in [-1,1]:
        for k in [2,3.14]:
            box('Paving inlay','Sandstone',0,s*(d/2-k),.87,w-k*2,.36,.024)
            box('Paving inlay','Sandstone',s*(w/2-k),0,.87,.36,d-k*2,.024)
    for i in range(1,int(w/6)):
        box('Stone joints','Ashlar',i*6-w/2,0,.87,.06,d-1,.01)
    for i in range(1,int(d/6)):
        box('Stone joints','Ashlar',0,i*6-d/2,.87,w-1,.06,.01)


def hall(x,y,w,d,base,h,mat='Marble',levels=2,clear=False):
    with local(x,y,base):
        for z,g,t,m in [(0,1,1.43,'Nordic'),(1.4,.6,1.22,'Ashlar'),(2.44,.93,.56,'Pearl'),
                        (h-2.42,.63,.57,'Limestone'),(h-1.84,1.3,1.18,'Chalk'),(h-.65,2,.74,'Pearl')]:
            box('String course',m,0,0,z,w+g,d+g,t,.09)
        box('Grand hall',mat,0,0,2.5,w,d,h-4.1,.09)
        if clear:return
        for side,length,off in [(0,w,d/2),(1,d,w/2)]:
            with local(0 if not side else off,off if not side else 0,0,side):
                count=max(1,round(length/9))
                for level in range(levels):
                    H=(h-5)/levels
                    z=3.24+level*H
                    for j in range(count):
                        u=length*((j+.5)/count-.5)
                        window(u,z+1.2,min(5.65,length/count-.97),H-2.52,
                               arched=level==levels-1 and H>9,wood='Zinc',trim='Pearl',quiet=(level+j)%5==3)
                    if level:box('Belt moulding','Pearl',0,.26,z-.41,length,.93,.56,.09)


def court_garden(x,y,w,d):
    box('Raised garden','Marble',x,y,.9,w,d,.48,.13)
    box('Lawn','Grass',x,y,1.36,w-1,d-1,.13)
    for k in (-1,1):
        hedge(x,y+k*(d/2-1.38),w-2,h=2.51,flowers='Jasmine')
        shrub(x+k*(w/2-2.5),y,1.48,2.08,3.35,'Rose',True)
    if w>15:bench(x,y,2)


def portico(x,y,base,w,depth,h,n,emblem=True):
    with local(x,y):
        stairs(0,0,base,w+1,depth+1,round(base/.63))
        for i in range(n):
            column((w-4)*(i/(n-1)-.5),depth-1,base,h,1.19,True)
        pediment(0,depth+.8,base+h,w+1,depth+1.38,w*.208,emblem)
