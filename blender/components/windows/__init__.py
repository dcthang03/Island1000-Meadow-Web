from ..meshkit import box,rod,local
from ..architecture import window,railing
from ..garden import trough


def bay(x,sill,width,height,wood='Teal'):
    box('Oriel plinth','Ashlar',x,1.27,sill-.85,width,2.47,.86,.11)
    box('Oriel hood','Patina',x,1.44,sill+height,width+.86,3.23,.47,.14)
    with local(x,2.21):
        window(0,sill,width-1.1,height,wood=wood)
    for s in (-1,1):
        box('Corner glazing','Quiet glass',x+s*width/2,1.17,sill,.16,2.33,height)
        rod('Oriel corbel','Cedar',(x+s*width*.35,2.15,sill-.74),(x+s*width*.35,.17,sill-2.63),.26)


def facade(x,z,L,H,style,idx,upper=False,wide=False,bay_window=False):
    w=min(L-2.52,[5,6.71,4.67,4.81,7.34][style]+(.6 if wide else 0))
    trim=['Ivory','Chalk','Oak','Pearl','Limestone'][style]
    sash=['Teal','Cobalt','Ivory','Rosewood','Graphite'][style]
    low,high=[(2.73,7.89),(1.31,9.32),(2.52,7.67),(2.36,7.78),(.83,9.63)][style]
    sill=z+low
    if bay_window:
        bay(x,sill,w+.55,high,sash)
        return
    flowers=(style in (0,3) and idx%2==0) or (style==1 and idx%4==2)
    shutter=style in (0,2,3) and L>=9 and idx%3==1
    window(x,sill,w,high,arched=style==0 or (style==3 and not upper),
           shutter=(['Teal','Sage','Cedar','Sage','Walnut'][style] if shutter else None),
           trim=trim,wood=sash,flowers=flowers,quiet=idx%7==5,pediment=style==3 and upper)
    if style==4 or (style==1 and idx%3==0):
        box('Horizontal sunshade','Walnut' if style==4 else 'Ivory',x,1.13,sill+high+.39,w+1.25,2.43,.33,.07)
        if style==4 and idx%2:
            for i in range(4):
                box('Solar fins','Cedar',x-w/2+.56*i,1,sill,.26,1.47,high,.04)
    if style==3 and upper and idx%2:
        railing(x,1.16,sill-.45,w+1.19,2.58)
