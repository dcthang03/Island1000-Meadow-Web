from math import ceil,pi,cos,sin
from random import uniform
from ..meshkit import box,rod,cyl,profile,oval,local,group
from ..architecture import walls,stairs,railing,balcony,column,window
from ..architecture.details import pediment,crest,balustrade,post
from ..windows import facade
from ..columns import pergola,gallery
from ..doors import entrance
from ..roofs import roof,chimney,cap,canopy,pitch
from ..garden import trough,pot,hedge,shrub,path,pool,palm,cypress,citrus,bench
from ..furniture import cafe,parasol,stone_seat
from ..vegetation import cherry,pine


class Residence:
    def __init__(self,a):
        self.a=a
        self.d=a['size']*27-2
        self.blocks=a['blocks']
        self.style,self.kind=divmod(a['index'],10 if self.d==52 else 5)
        self.tile=['Tile','Ocean','Pine','Berry','Night'][self.style]
        self.stone=['Limewash','Chalk','Nordic','Rosewash','Pearl'][self.style]
        self.accent=['Apricot','Render','Cedar','Ivory','Pewter'][self.style]
        self.flower=['Peach','Jasmine','Lavender','Rose','Jasmine'][self.style]

    def edges(self):
        d,s=self.d,self.style
        if s==0:
            hedge(d*.55,d-5.6,d*.25,flowers='Rose')
        elif s==1:
            for i in range(22,d-6,6):
                box('White fence','Chalk',i,d-2.1,.94,4.91,.74,.88,.1)
            for u in [4,d-4]:
                pot(u,d-5,.1,1.36,'Peach')
        elif s==2:
            for i in range(19,d-4,2):
                box('Oak picket','Oak',i,d-2.14,.85,1.19,.79,1.49,.13)
            hedge(d*.64,d-5.1,d*.32,h=2.33)
        elif s==3:
            for i in range(24,d-6,10):pot(i,d-4.71,0,.81,'Rose')
        else:
            for i in range(23,d-4,8):
                box('Privacy screen','Limestone',i,d-2.12,.65,6.8,.85,1.89,.08)
                box('Timber cap','Walnut',i,d-2.12,2.54,6.91,.93,.33,.04)
        for i in range(9,d-4,7):
            shrub(d-4.93,i,0,1.44,uniform(1.51,2.61),self.flower)
        left,right=(6,20.76)
        for x in [left,right]:shrub(x,d-5.1,0,1.37,1.94,self.flower)

    def tree(self,x,y,h=16):
        s=self.style
        if s==0:citrus(x,y,h)
        elif s==1:palm(x,y,h)
        elif s==2:pine(x,y,h,h*.208)
        elif s==3:cherry(x,y,h,h*.216)
        else:cypress(x,y,h,1.93)

    def wing(self,i,entry=0,porch=False,balconies=None,special=False,base=1.65,skip=False):
        a,b,w,d,f=self.blocks[i]
        s=self.style
        mat='Mortar' if self.d==52 and self.kind==2 else self.accent if i and (s!=4 or i%2) else self.stone
        with group('Volume %02d | %s'%(i+1,self.a['label'])):
            top=walls(self.blocks[i],mat,classic=s==3)
            for side,length,u,v in [(0,w,a+w/2,b+d),(1,d,a+w,b+d/2)]:
                count=max(1,int(length/9))
                step=length/count
                with local(u,v,0,side):
                    for level in range(f):
                        z=base+level*12.3
                        other=[]
                        for j,(x,y,W,D,F) in enumerate(self.blocks):
                            if i==j or F<=level or (self.d==52 and self.kind==7):continue
                            if not side and b+d==y:other.append((x-u,x+W-u))
                            if side and a+w==x:other.append((v-y-D,v-y))
                        for k in range(count):
                            pos=(k+.5)*step-length/2
                            if any(lo-2.5<pos<hi+2.5 for lo,hi in other):continue
                            if not level and not side and k==entry:
                                entrance(pos,s,porch)
                            else:
                                facade(pos,z,step,12.3,s,k+level+side+i,level>0,
                                       wide=self.kind in (1,9),bay_window=special and not level and side and k==1)
                        if s==2:
                            for k in range(count+1):
                                box('Timber frame','Walnut',k*step-length/2,.34,z,.61,.78,11.4,.06)
                            box('Tie beam','Oak',0,.39,z+10.63,length,.85,.74,.06)
                        if s==4:
                            for k in (-1,1):
                                box('Facade pier','Graphite',k*(length/2-.46),.37,z,.93,1.1,12.3,.07)
                            box('Slab edge','Pearl',0,.74,z+11.32,length+2.75,2.73,.86,.09)
                        if level and balconies:
                            spec=balconies(side,level,length)
                            if spec:
                                center,width,depth=spec
                                balcony(center,0,z-.1,width,depth)
                                if s==3:
                                    for t in [-1,1]:trough(center+t*width*.26,depth+.46,z+1.51,4.83)
                                if s==1:pot(center+width*.34,depth*.56,z,1.06,'Jasmine')
        return top

    def cover(self,i,z,form,rise=None,over=1.34):
        a,b,w,d,f=self.blocks[i]
        x,y=a+w/2,b+d/2
        s=self.style
        height=rise or min([9.2,7.22,13.51,11.87,5.47][s],min(w,d)*.54)
        with group('Roofscape %02d'%(i+1)):
            if form in ['deck','garden','solar']:
                box('Flat top','Night1',x,y,z,w+1,d+1,.79,.11)
                box('Roof pavers','Paver3' if form!='solar' else 'Pewter',x,y,z+.77,w-2.7,d-2.7,.17)
                for p,L,off in [(0,w,d),(1,d,w),(2,w,d),(3,d,w)]:
                    with local(x,y,0,p):
                        box('Parapet','Ivory',0,off/2,z+.8,L+.78,.91,1.28,.06)
                        box('Cap','Zinc',0,off/2,z+2.03,L+.89,1.06,.25,.03)
                        if form!='solar':railing(0,off/2,z+1.79,L,1.97,False)
                if form=='solar':
                    for j in range(max(1,int(w/7)-1)):
                        for k in range(2):
                            u=a+5.1+j*6.29
                            v=b+5.3+k*4.74
                            box('Photovoltaic modules','Graphite',u,v,z+1,6,4.45,.31,.04)
                            box('Solar glass','Quiet glass',u,v,z+1.29,5.61,4.11,.07)
                elif form=='garden':
                    pergola(x-2,y-3,z+.92,min(w*.61,18),min(d*.5,12),8.24,s)
                    cafe(x-2,y-3,z+1)
                    for j in [-1,1]:pot(x+j*(w/2-3.72),y+d/2-3.12,z+1,1.06,self.flower)
                return
            if form=='cross':
                with local(x,y,0,1):
                    roof(0,0,z,d,w,height,self.tile,True,over,wall=self.stone)
            else:
                run=min(7.3,min(w,d)*.35) if form=='mansard' else None
                roof(x,y,z,w,d,height,self.tile,form=='gable',over,run,self.stone)
            if form in ['cross','gable']:
                with local(x,y+d/2,z) if form=='gable' else local(x+w/2,y,z,1):
                    if height>6:
                        crest(0,.47,height*.42,1.44)
                        if s==2:
                            for k in [-1,1]:
                                rod('Bargeboard','Oak',(0,.64,height-1.62),
                                    (k*((w if form=='gable' else d)*.43),.64,.11),.34)
                            box('King post','Walnut',0,.74,0,.42,.46,height)
            if s==2 or (self.d==52 and self.kind==2):
                chimney(x+min(4.5,w*.21),y-3.77,z+height+2.73,True)
            if form=='mansard' or (s==3 and w>=30):
                for u in [-w*.23,w*.23]:
                    with local(x+u,b+d,z):
                        box('Dormer','Ivory',0,-2,.41,5.12,4.6,6,.08)
                        window(0,1.23,3.35,4.33,wood='Rosewood')
                        roof(0,-2,6.5,5.68,5,2.58,self.tile,True,.52,wall='Pearl',drain=False)
            if form=='mansard':
                for j in range(int((w-run*2)/2.73)):
                    box('Standing seam',self.tile+'1',a+run+1.34+j*2.73,y,z+height+.14,.12,d-2*run,.15)

    def porch(self,i=0,form=None):
        a,b,w=self.a['porches'][i]
        s=self.style
        forms=[['arcade','open','arcade','hip'],['farmer','pergola','screen','hip'],
               ['porch','screen','porch','farmer'],['baluster','hip','baluster','open'],
               ['pergola','screen','pergola','open']]
        form=form or forms[s][(self.kind+i+(self.d==106))%4]
        with group('Veranda'),local(a+w/2,b):
            stairs(0,0,1.65,w,5.44)
            if form=='pergola':
                pergola(0,3,1.68,w,5.8,9.32,s,covered=s==1)
            elif form=='arcade':
                gallery(0,5,1.65,w,9.69)
                canopy(0,0,11.94,w+1.31,6.41,1.78)
            else:
                n=max(1,round(w/11))
                for j in range(n+1):
                    u=(j/n-.5)*(w-1.86)
                    if form in ('farmer','screen','open'):
                        paint=['Ivory','Chalk','Oak','Ivory','Graphite'][s]
                        box('Painted post',paint,u,5,1.65,.68,.68,9.86,.045)
                        if j in (0,n):
                            sign=1 if j==0 else -1
                            rod('Timber brace',paint,(u,5,9.15),(u+sign*2.28,5,11.55),.18)
                            if form=='screen':
                                for level in (2.1,5,11.22):
                                    box('Screen rail',paint,u,2.57,level,.19,4.87,.17,.025)
                                for div in range(6):
                                    box('Screen stile',paint,u,.23+.78*div,2.12,.095,.115,9.24,.015)
                            elif form=='farmer':
                                for div in range(7):
                                    box('Spindle',paint,u,.55+.65*div,1.65,.11,.11,3.25,.018)
                                box('Handrail',paint,u,2.55,4.87,.26,4.97,.2,.035)
                    elif s==2:
                        box('Stone pier','Nordic',u,5,1.66,1.69,1.69,3.25,.07)
                        box('Oak post','Walnut',u,5,4.78,.87,.87,6.72,.07)
                    else:column(u,5,1.66,9.84,.56,True)
                box('Beam','Cedar' if s==2 else 'Marble',0,5,11.5,w,.84,.78,.06)
                if form=='hip':
                    roof(0,3,12.26,w,5.81,2.42,self.tile,over=.63,drain=False)
                elif form=='baluster':
                    box('Terrace','Ivory',0,3,12.27,w+1,6.64,1.16,.06)
                    balustrade(0,6.2,13.34,w)
                else:
                    with local(0,6.47,12.31):pitch(w+.92,6.7,1.73,self.tile)
            for j in [-1,1]:pot(j*(w/2-.55),7.1,.63,.86,self.flower)
