from .base import *


def parliament():
    with group('01 | Ceremonial axis'):
        hall(0,-8,54,46,.88,39,'Pearl')
        box('Dark bronze portal','Patina',0,15.5,7,14,1.24,23,.24)
        with local(0,16):
            door(0,7.1,10.6,17.68,True)
            balcony(0,0,24.72,20.92,4.6)
            for u in (-6,0,6):
                window(u,25.11,4.56,9.45,True,wood='Bronze')
        portico(0,14.73,7.07,46,11.22,29.77,8)
        for s in (-1,1):
            for i in range(5):
                box('Grand stair cheek','Marble',s*25,26+i*2.35,.9,2.53,2.41,7.33-i*1.24,.12)
            post(25*s,35,3.37)
            balustrade(s*19,15.51,39.93,14)
        for j in range(7):
            box('Processional paving','Travertine',0,39+j*.42,.89,37,.19,.02)
    with group('02 | Senate and assembly'):
        for s in [-1,1]:
            x=48.8*s
            hall(x,-8,41.36,42,.87,30.38,'Marble')
            with local(x,13):
                door(0,5,6.38,12.04,True)
            portico(x,12.79,5,39.12,8.74,22,6)
            for v in [-24,-16,-8,0,8]:
                column(s*69.81,v,3.32,25.82,1,True)
            for v in [-27,11]:
                balustrade(x,v,31.36,40)
            for u in [-18,18]:
                with local(x+u,-8,0,1):balustrade(0,0,31.36,36)
            box('Roof promenade','Pewter',x,-8,31.35,34,33,.27,.1)
            box('Lantern curb','Marble',x,-8,31.57,21.34,22,.95,.09)
            box('Skylight','Quiet glass',x,-8,32.49,20,21,.44)
            for u in range(-10,11,4):
                box('Skylight muntins','Patina',x+u,-8,32.95,.33,21,.37)
                box('Roof crossbar','Patina',x,-8+u,32.96,20,.31,.29)
            for u in [27.8,68]:
                post(u*s,26,1,10.72)
            court_garden(x,34.3,35,9.46)
    with group('03 | Rotunda and lantern'),local(0,-8):
        cyl('Rotunda drum','Marble',0,0,36.5,22.52,33.71,n=96)
        for z,r,h,mat in [(39,25,1.6,'Limestone'),(40.5,24,.91,'Pearl'),(41.6,23.58,.76,'Champagne'),
                          (57.8,24.37,1.2,'Pearl'),(59,25.48,.79,'Chalk'),(60,24.89,.52,'Patina'),
                          (68.4,23.65,1,'Pearl'),(69.48,24.35,.91,'Champagne')]:
            cyl('Rotunda course',mat,0,0,z,22.52+(r-22.52)*.79,h,n=96)
        for i in range(24):
            with angled(0,0,0,tau*i/24):
                column(0,23.05,42.36,15.55,.83,True)
                with local(0,22.45):
                    window(2.94,43.73,3.27,12.44,True,wood='Zinc')
                    window(2.94,61.28,3.53,5.96,True,wood='Bronze')
                oval('Gilded boss','Champagne',0,23,65,.55,.58,.59)
        dome(0,0,70.32,23.46,30.8,'Pearl','Limestone',32)
        for i in range(32):
            a=tau*i/32
            if i%2==0:
                a_mid=a+tau/32
                oval('Bronze rosette','Bronze',22.72*cos(a_mid),22.72*sin(a_mid),60.86,.32,.32,.32)
            oval('Dome finials','Champagne',23.45*cos(a),23.45*sin(a),71.5,.43,.43,1.43)
        cyl('Lantern base','Patina',0,0,99,7,2.15,6.2,40)
        cyl('Lantern windows','Glazing',0,0,101,4.87,8.3,n=32)
        for i in range(12):
            a=tau*i/12
            column(cos(a)*5.32,sin(a)*5.32,101,8.55,.38)
        cyl('Beacon lip','Champagne',0,0,109.3,6.39,1,n=40)
        dome(0,0,110.25,5.7,6.45,'Patina','Champagne',12)
        cyl('Crown','Brass',0,0,116,1.63,5,.42)
        oval('Golden pearl','Champagne',0,0,121.1,1.28,1.28,1.28)
        cyl('Lightning rod','Brass',0,0,122,.31,3.18,.06)
    for s in [-1,1]:
        for u in [-1,1]:
            cypress(71.56*s,32*u,11.2,1.74)
        for j in (16,22):
            pot(s*28,j,1,1.63,'Rose')
