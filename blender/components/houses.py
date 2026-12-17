"""Five independent designs. Block extents follow js/homes/exterior.js."""
import random
from .meshkit import group, local, box, cyl, rod, profile, oval
from .architecture import walls, window, door, column, stairs, balcony, railing, arch, lantern
from .roofs import roof, chimney, dormer, canopy
from .garden import garden, pot, shrub, hedge, path, citrus, cypress, palm, pool, bench, trough


def cottage(item):
    top = walls(item['blocks'][0],'Limewash',floor=13)
    roof(19,20,top,28,28,8.95,gable=True)
    chimney(12,14,top+9.3)
    with group('Casa Limone | entrance'),local(19,34):
        door(-6,1.65,4.8,8.38,True)
        window(1,4.08,4,6.6,wood='Teal')
        window(9,4.08,4,6.6,shutter='Teal',flowers=True)
        # Decorative oculus with a louvred insert.
        for r,mat,v in [(2.21,'Ivory',.35),(1.74,'Walnut',.45),(1.49,'Teal',.53)]:
            rod('Gable vent',mat,(0,-.16,top+3),(0,v,top+3),r,n=32)
        for i in range(-2,3):
            box('Vent blades','Sage',0,.6,top+3+i*.45,2.45-.28*abs(i),.24,.13)
        stairs(-5.5,0,1.65,17,5.35)
        canopy(-5.5,-.44,12.22,19.6,6.64,2.17)
        for x in [-13.2,2.3]:
            column(x,5.23,1.65,9.58,.56)
            pot(x,7.25,.61,.97)
    with group('Casa Limone | east'),local(33,20,0,1):
        for i in (-9,0,9):
            window(i,4.01,4.2,7.1,shutter='Teal',flowers=i!=0,quiet=i==9)
    with group('Orangery'):
        path(10,41,7.5,10)
        path(34,12,6.4,17)
        citrus(42,35)
        bench(37,19,1)
        cypress(6,11,14,1.9)
        hedge(30,46,18,flowers='Rose')
        for i in range(5):
            shrub(45,9+i*4.6,0,1.88,2.35,'Jasmine')
        for i in range(4):
            shrub(25+i*3.3,38+random.uniform(-1,1),0,1.83,2.8,'Lavender')
        shrub(6,46,0,1.64,2.26,'Peach')
        pot(38,13,0)


def town(item):
    top = walls(item['blocks'][0],'Apricot',classic=True)
    roof(25,22.5,top,40,33,9.24,'Slate',run=7)
    with group('Rue du Port | roof'):
        for x in (15,25,35):
            dormer(x,38.8,top)
        for y in (16,28):
            dormer(44.74,y,top,1)
        for x in range(13,39,3):
            box('Standing seam','Slate3',x,22.5,top+9.35,.135,21.65,.172,.028)
        box('Roof lantern curb','Zinc',25,21,top+9.37,8,5.8,.49,.07)
        box('Roof lantern panes','Quiet glass',25,21,top+9.87,7.62,5.44,.13)
        for x in (21.28,23.14,25,26.86,28.72):
            box('Glazing bars','Zinc',x,21,top+10,.17,5.5,.15)
        chimney(12,15,top+12)
    with group('Rue du Port | french doors'),local(25,39):
        stairs(-14,0,1.65,7.78,2.65)
        door(-14,1.65,5.4,10.16,True)
        for i,u in enumerate((-14,-4.68,4.68,14)):
            if i:
                window(u,3.54,5.25,8.35,arched=True,wood='Teal',flowers=i==3)
            window(u,14.52,5.15,9.48,wood='Teal',pediment=True)
        balcony(0,0,13.85,36,3.43)
        for u in [-14,-4.68,13.7]:
            trough(u,4,15.33,5.8)
        for u in [-18.5,-9.3,0,9.3,18.5]:
            box('Pilaster','Ashlar',u,.29,1.65,.99,.93,11,.03)
            box('Capital','Ivory',u,.37,11.54,1.6,1.33,.81,.07)
        pot(-18.1,3.48,1.1,.91,'Jasmine')
        pot(-9.9,3.48,1.1,.91,'Jasmine')
    with group('Rue du Port | oriels'),local(45,22.5,0,1):
        for u in [-10.8,0,10.8]:
            for i in range(2):
                window(u,3.61+i*12.3,5.12,8.16,arched=not i,wood='Teal',
                       shutter='Sage' if i else None,flowers=i,quiet=i and u==0,pediment=i)
            if u!=0:
                railing(u,1.32,3.24,6.15,2.66)
    with group('Town garden'):
        path(10,43,7.5,8)
        path(18,39.7,25,4.1)
        hedge(32.6,46.15,23,flowers='Jasmine')
        shrub(6,45,0,2.34,4.5,'Rose')
        for y in [11,21,33]:
            pot(47.23,y,.05,1.35)
        cypress(5.6,36,17,1.84)


def brick(item):
    top = walls(item['blocks'][0],'Mortar')
    roof(23,20.5,top,34,31,13,'Slate',True,wall='Mortar')
    chimney(28,14,top+14,True)
    with group('Rosebank | west gable'),local(23,36):
        stairs(-11,0,1.65,7.9,5.7)
        door(-11,1.65,4.92,9.32)
        for u in (-11,0,11):
            if u!=-11:
                window(u,4.15,5.6,7.15,wood='Chalk',trim='Chalk',flowers=u==11)
            window(u,16.41,5.6,7.35,trim='Chalk',pediment=True,quiet=u==0)
        window(0,top+1.19,4.33,6,True,wood='Chalk')
        for i in [-1,1]:
            rod('Bargeboard','Chalk',(i*14,.53,top),(0,.53,top+10),.29)
            box('Gable drop','Ivory',i*5.37,.45,top+1.5,.36,.47,4.72)
        # Slate lean-to and timber braces on stone piers.
        from .roofs import pitch
        with local(-5,6.89,11.82):
            pitch(26.4,7.33,2,'Slate')
        box('Porch beam','Chalk',-5,5.8,10.7,25,.83,1.3,.055)
        box('Veranda floor','Ashlar',-5,3,.04,24,5.95,1.62,.12)
        for x in (-16,-6,6.5):
            box('Pier','Brick2',x,5.78,1.66,1.79,1.79,3,.07)
            box('Post foot','Chalk',x,5.78,4.52,2,2,.51,.06)
            box('Painted post','Ivory',x,5.78,4.91,.87,.87,6.12,.06)
            for s in [-1,1]:
                if abs(x+5+s*2.43)<12.9:
                    rod('Knee brace','Chalk',(x,5.8,8.43),(x+s*2.43,5.8,10.95),.23,n=8)
        railing(0,5.82,1.65,12.4,2.88)
        pot(4,4,1.65)
    with group('Rosebank | bay'),local(40,20.5,0,1):
        for u in [-10,0,10]:
            window(u,16.52,5.62,7.35,trim='Chalk',pediment=True,flowers=u!=0)
            if u:
                window(u,4.23,5.62,7.1,trim='Chalk',arched=True)
        box('Bay plinth','Ashlar',0,1.78,0,9.25,3.75,2.6,.11)
        box('Orchard bay','Ivory',0,1.78,2.5,8.93,3.75,9.82,.09)
        with local(0,3.65):
            window(0,3.4,7.22,8.12,wood='Teal')
        for s in [-1,1]:
            with local(s*4.45,1.84,0,s):
                window(0,3.4,2.47,8.12,wood='Teal')
        roof(0,1.79,12.4,9.5,4.16,2.16,'Slate',over=.55,drain=False)
    with group('Rose garden'):
        path(10,43,7.5,8)
        hedge(32,46.4,23,flowers='Rose')
        cypress(44.84,10,19,2.15)
        cypress(45.6,31,15,1.83)
        for y in (16,20,24,35,39):
            shrub(46.3,y,0,1.7,2.78,'Lavender')
        for x in [6,35,39]:
            shrub(x,41.5,0,2,3,'Jasmine')
        pot(19.62,44,.1,1.34)


def villa(item):
    main,wing = item['blocks']
    top = walls(main,'Limewash',floor=13.1)
    roof(45.5,27.5,top,73,37,10.65)
    chimney(23,26,top+13)
    low = walls(wing,'Render',floor=13.1)
    roof(25,64,low,32,36,8.9)
    with group('Villa Marina | private rooms'),local(45.5,46):
        for i in range(8):
            u = (i-3.5)*9.125
            window(u,17.39,4.75,8.78,arched=True,wood='Teal',shutter='Sage',
                   flowers=i in (1,4,7),quiet=i%3==2)
            if i>=4:
                if i==6:
                    door(u,1.65,5.5,10.57,True)
                else:
                    window(u,3,5.62,9.4,True,wood='Teal')
    with group('Villa Marina | loggia'):
        stairs(61,46,1.65,37.51,6.88)
        for i in range(5):
            u = 43+9*i
            column(u,52.48,1.65,7.14,.77)
            if i<4:
                arch(u+4.5,52.48,8.78,3.76,.758,1.64,spandrel=True)
        box('Arcade cornice','Ivory',61,52.48,13.33,38.1,2,.68,.09)
        canopy(61,45.7,14.71,39,8.4,1.71)
    with group('Villa Marina | garden wing'),local(25,82):
        stairs(-10.31,0,1.65,8,4.9)
        door(-10.31,1.65,5.6,10.44,True)
        for u in (0,10):
            window(u,3.74,5.46,8.88,True,'Sage',True,wood='Teal')
        pot(-4.6,3.9,.1,1.32,'Rose')
        pot(-15.3,3.9,.1,1.32,'Rose')
    with group('Villa Marina | east'):
        with local(82,27.5,0,1):
            for i in range(4):
                u=(i-1.5)*9.25
                window(u,3.42,5.1,9,True,wood='Teal',flowers=i%2==0)
                window(u,17.23,4.8,9,True,'Sage',wood='Teal',quiet=i==2)
            balcony(0,0,14.65,17.88)
        with local(41,64,0,1):
            for i in range(4):
                window((i-1.5)*9,2.03,6.15,10.77,True,wood='Teal')
        for y in (49,79):
            pot(43.5,y,.22,1.44,'Jasmine')
    with group('Terrace | pool and planting'):
        path(41.22,46,50.3,43)
        path(82,12,7.6,34)
        path(9.9,87,7.56,18)
        path(17.5,89,74,5.37)
        pool(item['pool'])
        for y in (16,29,40):
            pot(86.3,y,.08,1.49,'Rose')
        palm(93,29,27)
        palm(93.6,76,23)
        citrus(32,94,17)
        for y in (14,52,65,88):
            cypress(99,y,random.uniform(13,22),2.35)
        for y in (17,48,69,96):
            cypress(6,y,19)
        hedge(65,99.8,65,flowers='Peach')
        for x in [22,26,37,42,94,98]:
            shrub(x,96,0,2.2,2.7,'Lavender')
        bench(55,92,2)
        bench(78,92,2)
        for y in (44,60,81):
            hedge(98,y,11,1,flowers='Rose')


def mansion(item):
    main,left,right = item['blocks']
    top = walls(main,'Render',base=3.24,floor=13.8,classic=True)
    roof(49.5,26,top,79,32,10.15,'Slate')
    for x in (20,79):
        chimney(x,26,top+10)
    with group('Bellecour | palace front'),local(49.5,42):
        for i in range(8):
            u = (i-3.5)*79/8
            window(u,19.51,5.12,9.28,trim='Chalk',wood='Teal',pediment=True,quiet=i in (1,6))
        for u in [-10,10]:
            window(u,5.1,5.26,9.81,True,wood='Teal')
        door(0,3.24,7.55,11.42,True)
        stairs(0,0,3.24,24,4.8,5)
        for u in [-12.82,-5.66,5.66,12.82]:
            box('Stylobate','Travertine',u,6.92,0,3.25,3.25,2.75,.085)
            column(u,6.92,2.72,27.86,1.06,True)
        balcony(0,0,16.8,23.1,5.54)
        box('Portico architrave','Ashlar',0,4.25,30.31,29.92,9.3,2.12,.08)
        box('Portico cornice','Chalk',0,4.25,32.21,31,10,.66,.11)
        profile('Pediment tympanum','Travertine',[(-15.3,32.82),(15.3,32.82),(0,39.6)],4.3,9.43,.05)
        for i in range(-13,14):
            box('Dentils','Ivory',i*1.07,9.11,31.64,.59,.66,.6,.03)
        for s in [-1,1]:
            rod('Raking cornice','Ivory',(0,9.13,39.58),(s*15.8,9.13,32.6),.52,n=8)
        for r,mat,y in [(2.11,'Chalk',9.32),(1.57,'Teal',9.49),(1.09,'Brass',9.61)]:
            rod('Facade medallion',mat,(0,9,35.5),(0,y,35.5),r,n=32)
        roof(0,1.33,32.98,30,16,6.84,'Slate',True,.67,wall='Ivory',drain=False)
    with group('Bellecour | east gallery'),local(89,26,0,1):
        for u in [-10.5,0,10.5]:
            window(u,5.23,5.66,9.68,True,wood='Teal')
            window(u,19.46,5.66,9.28,wood='Teal',pediment=True)
        for u in [-14.2,-5.25,5.25,14.2]:
            column(u,.23,3.24,26.5,.82,True)
    for wing in [left,right]:
        a = wing[0]
        h = walls(wing,'Render',base=2.36,floor=14.71,classic=True)
        roof(a+12,61.5,h,24,39,8.47,'Slate')
        with group('Bellecour | pavilions'),local(a+12,81):
            for u in (-6,6):
                window(u,4.2,5.6,10.53,True,wood='Teal',trim='Chalk')
            for u in [-10.56,0,10.56]:
                column(u,.25,2.36,13.58,.76,True)
        with group('Bellecour | colonnade'),local(a+24,61.5,0,1):
            for i in range(4):
                window((i-1.5)*9.75,4.27,5.21,10.25,True,wood='Teal',quiet=i==1)
            for u in [-17.95,-9.75,0,9.75,17.95]:
                column(u,.31,2.36,13.58,.71,True)
            for u in (-9.52,9.52):
                dormer(u,-.6,h)
                dormer(u,-23.4,h,2)
    with group('Formal gardens | reflecting pool'):
        path(34,42,31,42)
        path(10,83.8,79,5.68)
        path(10,89.48,7.5,15.5)
        path(45.2,89.48,8.6,13.8)
        pool(item['pool'],True)
        for x in (37,62):
            for y in (55,73,81):
                pot(x,y,.19,1.64,'Jasmine')
        for x in (31.5,67.5):
            for y in (92,99.84):
                hedge(x,y,20,flowers='Rose')
            for u in [-9.23,9.23]:
                hedge(x+u,96,6,1)
            for u in [-5,0,5]:
                shrub(x+u,96,0,1.65,3.2,'Lavender')
        for x in (6,93):
            for y in (22,32,49,60,76,84):
                shrub(x,y,0,2.31,2.26,'Jasmine',True)
        for x in (15,20,25,74,79,84):
            shrub(x,82.7,0,1.48,1.91,'Rose')
        for y in (14,41,68,91):
            for x in (6.1,93.43):
                cypress(x,y,18 if y<80 else 14,2.24)
        for y in (27,54,81):
            hedge(99,y,21,1,flowers='Jasmine')
        bench(49.5,101,2)


def design(item):
    random.seed(item['seed'])
    garden(27*item['size']-2,item['id']=='mansion')
    designs = {fn.__name__: fn for fn in [cottage,town,brick,villa,mansion]}
    designs[item['id']](item)
