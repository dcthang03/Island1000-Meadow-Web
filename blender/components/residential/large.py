"""Garden estates, apartment courts and paired residences."""
from .base import *


def layered(lot,side,level,L):
    s=lot.style
    if s==1:
        return (0,L*.81,3.62)
    if s==3:
        return (0,L*.51,3.08) if level%2 else None
    if s==4:
        return (L*.11*(-1)**level,L*.65,3.69)
    if not side:
        return (0,L*.58,3.12)


def parterre(x,y,w,d,col):
    for s in (-1,1):
        hedge(x,y+s*(d-1.88)/2,w,0,1.82)
        hedge(x+s*(w-1.8)/2,y,d-1.78,1,1.82)
    for u in (-w*.28,0,w*.28):
        shrub(x+u,y,0,1.83,3.24,col)


def garden_room(x,y,style):
    path(x-8,y-6,16,12)
    cafe(x,y,.15)
    if style in [1,2,4]:pergola(x,y,.14,15,11,8.6,style,covered=style==1)
    else:parasol(x,y,.15,5.18,'Teal' if style==0 else 'Wine')


def villa(lot):
    s=lot.style
    def rooms(side,lev,L):
        if side:return layered(lot,side,lev,L)
        if s==1:return (16,34,4.2)
        if s==3 and lev==2:return (0,56,3.33)
        if s==4:return (17,32,4.36)
    top=lot.wing(0,entry=6,porch=True,balconies=rooms)
    lot.cover(0,top,['hip','cross','hip','mansard','solar'][s])
    z=lot.wing(1,special=s in (2,3),balconies=lambda a,l,L:layered(lot,a,l,L))
    lot.cover(1,z,['hip','garden','gable','hip','garden'][s])
    lot.porch()
    path(42,46,50,43)
    path(10,83,7.62,22)
    path(17.6,89,73,5)
    path(83,10,8.9,35.96)
    pool(lot.a['pools'][0])
    for y in [49,77]:pot(44,y,.2,1.48,lot.flower)
    for y in [17,29,40]:pot(87,y,.2,1.63,lot.flower)
    for y in [24,58,84]:lot.tree(95,y,22)
    for u in [55,78]:bench(u,91.36,2)
    garden_room(30,93,s)
    if s==2:
        for u in (21,33,51,63,75):
            with local(u,45.8,top):
                box('Attic','Cedar',0,-2,0,6.5,5,5.73)
                window(0,1.12,3.14,3.49,wood='Oak')
                roof(0,-2,5.67,7.31,6,4.55,'Pine',True,.52,wall='Cedar',drain=False)
    if s==4:
        for u in (51,69):pergola(u,26,top+1,15,16,8,s)
    hedge(70,97,46,flowers=lot.flower)


def apartments(lot):
    s=lot.style
    floors=lot.blocks[0][-1]
    def tower(side,level,L):
        if side:
            return layered(lot,1,level,L) if s!=0 else (0,L*.57,3.48)
        if level<=2:return (24.34,21,3.42)
        if s==2:return (0,46,3.77)
        return ((-1)**level*(0 if s in [0,3] else 7),L*.74,4.14)
    top=lot.wing(0,entry=6,balconies=tower)
    lot.cover(0,top,['hip','deck','cross','mansard','solar'][s],rise=[10,5,8,9,5][s])
    low=lot.wing(1,entry=0,porch=True,balconies=lambda side,lev,L:layered(lot,side,lev,L) if side else None)
    lot.cover(1,low,['deck','garden','hip','mansard','garden'][s])
    lot.porch()
    if s==1:
        for x in [24,52,74]:
            pergola(x,29,top+.91,14.76,14,8.61,s,True)
            cafe(x,29,top+.92)
    if s in [0,3]:
        for u in [15,33]:
            pot(u,74,low+1 if s==0 else 0,1.47,lot.flower)
        for j in range(floors-1):
            with local(86,30,13.91+j*12.3,1):
                for u in [-10,10]:
                    trough(u,4.11,1.72,7.61)
    if s==4:
        for u in (9,18,38,57,76,85):
            box('Vertical brise soleil','Walnut',u,57,27,.88,1.66,top-26.5,.12)
        for v in [11,42]:
            for j in range(4):
                box('Corner panel','Graphite',87.36,v+j*1.64,1,2.46,.64,top,.12)
    path(10,82,7.62,23)
    path(17.62,82,73,6)
    path(61.67,53,12,29)
    path(87.21,12,5.34,70)
    for x in (27,44,59):
        shrub(x,92,0,3.56,4.5,lot.flower)
        bench(x,89.66)
    for u in [22,53,85]:
        post(u,80.36,0,8)
    garden_room(83,67,s)
    hedge(51,97,51,flowers=lot.flower)
    for x,y,h in [(7,63,26),(95,23,28),(94,53,24),(89,94,17)]:lot.tree(x,y,h)


def twins(lot):
    s=lot.style
    for i in range(2):
        x=7+i*45
        top=lot.wing(i,entry=0,porch=True,special=s in [0,2,3],
                     balconies=lambda side,lv,L:layered(lot,side,lv,L) if side or lv>1 else None)
        lot.cover(i,top,[('gable','hip'),('garden','cross'),('gable','cross'),
                         ('mansard','gable'),('solar','garden')][s][i],rise=[10,7,14,12,6][s]-i)
        lot.porch(i)
        path(x+3.07,72,7.5,17.24)
        parterre(x+25.53,80,19.26,9.31,lot.flower)
        if s==3:
            for u in [-1,1]:column(x+19+u*16.4,66.45,1.65,top-2.54,.68,True)
        lot.tree(x+25,93.7,19)
        pot(x+12,74,0,1.09,lot.flower)
    path(10,89,68,5)
    path(10,94,7.51,11)
    path(46.3,18,4.44,70.91)
    for y in [12,29,47,66]:lot.tree(96,y,20)
    garden_room(83,94,s)
    for u in [24,58]:
        bench(u,96,2)
        hedge(u,99,15,flowers=lot.flower)


def palace(lot):
    s=lot.style
    def grand(side,level,L):
        if side:return layered(lot,side,level,L)
        if level>=lot.blocks[1][-1]+1:return (0,54,4.43)
    top=lot.wing(0,entry=-1,balconies=grand)
    lot.cover(0,top,['hip','hip','cross','mansard','solar'][s])
    for i in (1,2):
        z=lot.wing(i,entry=-1,balconies=lambda side,lv,L:layered(lot,side,lv,L) if s!=4 or side else None)
        lot.cover(i,z,['hip','garden','gable','mansard','deck'][s],over=1.23)
    with local(49.5,42):
        from ..architecture import door
        door(0,1.65,7.14,10.61,True)
        stairs(0,0,1.65,25.41,6.82,3)
        if s in [2,3]:
            for u in (-12,-5,5,12):column(u,5.91,1.65,top-1.85,1.06,True)
            pediment(0,8,top-.18,28.48,9,6.71)
            balcony(0,0,13.91,20.31,4.61)
        else:
            for u in [-11,11]:
                box('Portal frame','Walnut' if s==4 else 'Ivory',u,4.5,1.65,1.55,7.68,top-1,.09)
            box('Entrance cap','Pewter',0,4.51,top,25.6,10,1.71,.12)
            for j in range(1,lot.blocks[0][4]):
                balcony(0,0,1.61+j*12.3,20,7.18)
            if s==1:pergola(0,4,top+1.71,20,8,6.9,s)
    path(34.17,42,30.6,42.51)
    path(10,84.53,79,5.1)
    path(10,89.65,7.48,15.34)
    pool(lot.a['pools'][0],s in [2,3])
    for x in (37,62):
        for v in (54,68,80):pot(x,v,.2,1.65,lot.flower)
    for x in [30,69]:parterre(x,95,20.7,10.1,lot.flower)
    for y in (17,45,72,91):
        lot.tree(95,y,20)
        cypress(5.44,y,16)
    for x in (45,54):post(x,91,0,9)


def compound(lot):
    s=lot.style
    schedule=[['hip','gable','gable','hip'],['cross','deck','garden','cross'],
              ['gable','cross','hip','gable'],['mansard','hip','mansard','gable'],['solar','garden','deck','hip']]
    for i in range(4):
        z=lot.wing(i,balconies=lambda side,lv,L:layered(lot,side,lv,L) if (i+lv)%2 or side else None)
        lot.cover(i,z,schedule[s][i],rise=[8.51,6,12,9,4.1][s]+i%2)
        a,b,w,d,_=lot.blocks[i]
        path(a+2.67,b+d,6.33,8)
        pot(a+12,b+d+3,0,1.42,lot.flower)
        for j in [17,28]:
            shrub(a+j,b+d+5.15,0,2,2.81,lot.flower)
    path(10,46.01,75,4.7)
    path(10,90.12,75,4.7)
    path(10,94.82,7.5,10.14)
    path(43.58,49.8,7.3,40.2)
    for u in [16,34,63,81]:hedge(u,98,12,flowers=lot.flower)
    lot.tree(46,45,22)
    for y in [14,45,73,94]:lot.tree(95,y,19)
    for y in (58,78):stone_seat(47,y,1)
    for x in (18,81):post(x,52,0,8)


def compose(lot):
    with group('Estate | '+lot.a['label']):
        [villa,apartments,twins,palace,compound][lot.kind](lot)
