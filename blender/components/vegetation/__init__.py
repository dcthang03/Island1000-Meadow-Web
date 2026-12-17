from math import pi,tau,cos,sin
from random import uniform,choice
from ..meshkit import oval,rod
from ..garden import bloom


def cherry(x,y,h=16,r=4.3):
    rod('Blossom trunk','Bark',(x,y,0),(x+.6,y-.3,h*.58),.68,.37)
    for i in range(12):
        a=2.4*i
        u,v,t=x+r*.67*cos(a),y+r*.67*sin(a),h*(.5+i*.038)
        rod('Forked branch','Bark',(x+.42,y,h*.34),(u,v,t),.32,.115)
        for j in range(5):
            p=u+uniform(-.27,.27)*r
            q=v+uniform(-.27,.27)*r
            z=t+uniform(-1,1)
            R=uniform(.22,.42)*r
            oval('Blossom cluster',choice(['Cherry','Petal','Cherry']),p,q,z,R,R,R*.92,9)
            for k in range(14):
                a,tz=uniform(0,tau),uniform(-1,1)
                b=R*(1-tz*tz)**.5
                oval('Blossoms',choice(['Cherry','Petal','Jasmine']),p+b*cos(a),q+b*sin(a),z+tz*R,
                     .31,.36,.28,6)


def pine(x,y,h,r):
    rod('Fir trunk','Bark',(x,y,0),(x,y,h),.53,.14)
    for i in range(11):
        t=i/11
        for j in range(10):
            a=(j+t*4)*pi/5
            b=r*(1-t*.8)*uniform(.7,1.18)
            z=h*(.31+.061*i)
            tip=(x+b*cos(a),y+b*sin(a),z-h*.134)
            rod('Evergreen bough',choice(['Cypress','Laurel','Boxwood']),(x,y,z),tip,b*.32,.06,8)
            for k in range(5):
                p=uniform(.17,.95)
                rod('Needle fan',choice(['Cypress','Laurel','Leaf']),
                    (x+b*cos(a)*p,y+b*sin(a)*p,z-h*.134*p),
                    (x+b*cos(a)*p*1.37,y+b*sin(a)*p*1.37,z-h*.134*p+.9),
                    .36,.025,6)
