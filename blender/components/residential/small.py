"""Ten small-lot layouts. Columns in each roof schedule follow the five collections."""
from .base import *


def compose(lot):
    t,s=lot.kind,lot.style
    b=lot.blocks
    col=lot.flower
    # Front and side balconies are spaced separately to keep adjoining wings clear.
    def rails(side,level,L):
        if s==1:
            if side:return (0,L*.62,2.71) if t not in (4,5,9) else None
            if t not in (3,6,8):return (0,L*.81,3.88)
        if s==3 and side and t in (0,2,6,8):return (0,L*.68,2.66)
        if s==4 and side and level%2 and t in (0,2,3,8):return (0,L-3,3.23)
        if not side and (t in (1,2,5) or s==4 and t in (4,6,9)):
            return (0,L*.72,3.14 if s!=2 else 2.51)
    with group('Entrance and paving'):
        y=[40,40,42,37,35,39,42,38,35,40][t]
        path(10,y,7.54,51-y)
    if t==0:
        top=lot.wing(0,porch=True,balconies=rails,special=s==3)
        lot.cover(0,top,['gable','hip','cross','mansard','garden'][s])
        lot.porch()
        lot.tree(42,35,18 if s!=1 else 22)
        path(37,9,6,19)
        bench(39.5,17,1)
        hedge(30,42.51,16,flowers=col)
        for v in [12,26]:pot(37,v,0,1,col)
    elif t==1:
        top=lot.wing(0,balconies=rails,special=s in (2,3))
        lot.cover(0,top,['mansard','garden','cross','mansard','solar'][s])
        path(18,40,25,4)
        hedge(33,45.4,22,flowers=col)
        lot.tree(5.5,40.6,14)
        if s==2:
            for u in [12,23,34]:
                with local(u,38.76,top):
                    box('Attic','Oak',0,-2,0,5.8,5,6.22)
                    window(0,1.45,3.52,3.61)
                    roof(0,-2,6.37,6.23,5,3.25,'Pine',True,.59,wall='Cedar',drain=False)
        if s==4:
            for u in [6,16,36,44]:box('Cedar screen','Cedar',u,40.4,1,.57,1.53,top-1)
    elif t==2:
        top=lot.wing(0,porch=True,balconies=rails,special=s!=4)
        lot.cover(0,top,['gable','cross','gable','mansard','hip'][s])
        lot.porch()
        lot.tree(44,33,16)
        hedge(33,44.72,17,flowers=col)
        for u in [6,22,37]:pot(u,42,0,1,col)
    elif t==3:
        top=lot.wing(0,porch=True,balconies=rails)
        lot.cover(0,top,['hip','cross','cross','mansard','deck'][s])
        lot.porch()
        lot.tree(38,43,16 if s!=1 else 19)
        bench(25,39.84)
        for u in [6.5,30]:shrub(u,43,0,2.41,2.44,col)
        if s==4:
            pergola(18,16,top+1,18,8,8,s)
            cafe(18,16,top+1)
    elif t==4:
        for i,forms in enumerate([['gable','hip','gable','mansard','solar'],['hip','deck','cross','gable','garden']]):
            top=lot.wing(i,entry=-1 if i else 0,balconies=rails)
            lot.cover(i,top,forms[s],over=.83)
        path(17.55,39,20,5.29)
        lot.tree(39,43,14)
        if s==0:
            canopy(15,35,11.59,14,5,2)
            for u in [8.6,21.4]:column(u,39,0,10.66,.54)
        for u in [23,28,33]:shrub(u,45,0,1.65,2.4,col)
    elif t==5:
        for i in range(2):
            top=lot.wing(i,balconies=rails)
            lot.cover(i,top,[('gable','gable'),('cross','gable'),('gable','gable'),
                            ('gable','mansard'),('hip','garden')][s][i],rise=([9,7.4,11,9,5][s]-1.46*i),over=.85)
        path(17.57,40,17.23,4.24)
        path(27.77,39,6.46,11.8)
        if s in (0,2,3):
            with local(25,39.3,12):
                box('Connector','Oak',0,0,0,8,4,.71)
                railing(0,1.8,.7,7,2.67)
                for x in (-3,3):column(x,1,-11.9,12,.43)
        lot.tree(42.51,43.77,13.3)
        shrub(6,43,0,2,2.66,col)
    elif t==6:
        for i,forms in enumerate([['hip','deck','cross','mansard','solar'],['gable','hip','gable','hip','deck']]):
            z=lot.wing(i,entry=0 if i else -1,balconies=rails if i else None)
            lot.cover(i,z,forms[s],over=.9)
        path(22,23.55,20,17)
        lot.tree(35,34,17.8)
        if s in (1,4):pergola(30,29,.2,13,9,10,s)
        else:cafe(29,27,.19)
        bench(26,36,1)
        hedge(34,44,19,flowers=col)
    elif t==7:
        z=lot.wing(0)
        lot.cover(0,z,'deck',over=.83)
        # The game's loft starts one floor above the principal block.
        with local(0,0,z+.87):
            loft=[*b[1][:4],1]
            h=walls(loft,lot.accent,base=.5,floor=11.41)
            for x,y,L,i in [(21,27,24,0),(33,17.5,19,1)]:
                with local(x,y,0,i):
                    for u in [-L*.25,L*.25]:facade(u,.54,L*.5,11.4,s,2+i,True,True)
            if s in [0,2,3]:
                roof(21,17.5,h,24,19,[6,5,8,7,4][s],lot.tile,s==2)
            else:
                box('Penthouse roof','Night1',21,17.5,h,26,21,1.4,.15)
                pergola(38,18,0,6.48,14,9,s)
            cafe(19,32,0)
            for u in [10,12.6,27,30]:pot(u,32.91,0,1.01,col)
            parasol(19,32,0,4.77,'Wine' if s==3 else 'Teal')
        lot.tree(41,43,15)
        path(18,39,19,5)
    elif t==8:
        for i,forms in enumerate([['cross','garden','cross','hip','solar'],['gable','deck','gable','mansard','hip']]):
            top=lot.wing(i,entry=0 if i==0 else -1,porch=True,balconies=rails if i else None)
            lot.cover(i,top,forms[s],over=.84)
        lot.porch()
        lot.tree(6,42,17.5)
        path(42,25,4,16)
        for x in [23,28,33,38]:pot(x,44.36,0,1.27,col)
    else:
        for i,forms in enumerate([['hip','cross','cross','mansard','solar'],['deck','hip','gable','hip','deck']]):
            z=lot.wing(i,entry=0 if i else -1,balconies=rails if i else None)
            lot.cover(i,z,forms[s],over=.94)
        path(23.21,24.2,23.9,22.7)
        path(17.6,41,5.59,5.97)
        pool(lot.a['pools'][0])
        lot.tree(6,42,17)
        if s in (0,3):
            parasol(25.32,32,.14,3.86,'Wine' if s==3 else 'Teal')
        else:
            bench(25.1,32,1)
        pot(25,42.8,.15,.91,col)
    with group('Boundary gardens'):
        for i in (5.6,44.2):
            shrub(i,46.2,0,1.42,2.38,col,True)
