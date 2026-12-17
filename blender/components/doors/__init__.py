from ..architecture import door,stairs
from ..meshkit import box,rod
from ..garden import pot


def entrance(u,style,porch=False):
    door(u,1.65,4.94 if style!=4 else 5.84,9.84,style in [0,3])
    if not porch:stairs(u,0,1.65,6.68,2.31)
    if style==1:
        box('Storm awning','Ocean1',u,1.43,11.88,7.4,3.3,.44,.09)
        for s in (-1,1):
            rod('Awning stay','Zinc',(u+3*s,.31,10),(u+3*s,2.92,11.94),.14)
    elif style==2:
        for s in [-1,1]:
            box('Oak portal','Oak',u+3.18*s,.82,1.67,.74,1.02,10.41,.09)
    elif style==4:
        box('Entry canopy','Graphite',u,1.81,11.77,7.3,4,.67,.09)
        for v in (2.84,3.32,3.8):
            box('Cedar slats','Cedar',u+v,1.12,0,.28,.93,11.74,.04)
