from ..meshkit import box,rod
from ..architecture import column,arch


def pergola(x,y,z,w,d,h,style,covered=False):
    material=['Oak','Ivory','Walnut','Ivory','Graphite'][style]
    for u in (-1,1):
        for v in (-1,1):
            a,b=x+u*(w/2-.68),y+v*(d/2-.61)
            box('Loggia post',material,a,b,z,.68,.68,h,.065)
            if style==2:
                rod('Timber brace',material,(a,b,z+h-2.53),(a-u*2.33,b,z+h),.26)
        box('Long beam',material,x,y+u*(d/2-.61),z+h,w,.61,.71,.06)
    n=round(w/1.28)
    for j in range(n+1):
        box('Pergola louvre',material,x+w*(j/n-.5),y,z+h+.73,.51,d+.63,.51,.06)
    if covered:
        for j in range(n):
            box('Sailcloth','Canvas' if j%2 else 'Ocean2',x+w*((j+.5)/n-.5),y,z+h+1.19,w/n+.02,d,.23,.04)


def gallery(x,y,z,w,h):
    n=max(1,round(w/8.8))
    gap=(w-1.83)/n
    for i in range(n+1):
        u=x+gap*(i-n*.5)
        column(u,y,z,h-gap*.5,.78,True)
        if i<n:
            arch(u+gap*.5,y,z+h-gap*.5,gap*.5-.73,.76,1.51,spandrel=True)
