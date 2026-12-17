"""Meadow fleet. Local +X is ahead, +Y on the boarding side, Z=0 at tyre contact."""
from math import pi, cos, sin, radians
from .meshkit import box, cyl, rod, oval, chain, mesh, solid, group
from mathutils import Matrix
import bpy

DIRECTIONS=64
SPECS={
 'Y':dict(length=25.2,width=7.6,height=10.1,wheelbase=14.2,front=5.5,rear=5.5,
          door=[4.2,3.8,0],head=[12.56,2.71,3.35],tail=[-12.43,2.9,3.54],
          indicator=[12.57,3.3,3.35],doorWidth=3.26,tyre=1.57),
 'E':dict(length=22.4,width=7.6,height=9.6,wheelbase=13.6,front=4.4,rear=4.4,
          door=[0,3.8,0],head=[11.2,2.6,2.3],tail=[-11.2,2.62,2.5],
          indicator=[11.14,2.92,2.36],doorWidth=4.8,tyre=1.46)
}

def rounded(name,mat,x,y,z,w,d,h,r,bevel=.07):
    plan=[]
    for i,(sx,sy) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]):
        for j in range(7):
            a=(i+j/6)*pi/2
            plan.append((x+sx*(w/2-r)+r*cos(a),y+sy*(d/2-r)+r*sin(a)))
    solid(name,mat,[(u,v,z) for u,v in plan],[(u,v,z+h) for u,v in plan],bevel)

def wheels(spec):
    r=spec['tyre']
    with group('Running gear'):
        for side in [-1,1]:
            for ax in [-1,1]:
                x=ax*spec['wheelbase']/2
                for lo,hi,rad,mat in [(2.74,3.79,r,'Rubber'),(3.79,3.83,r*.69,'Alloy'),
                     (3.83,3.86,r*.49,'Rail'),(3.86,3.89,r*.3,'Alloy')]:
                    rod('Wheel | '+mat,mat,(x,lo*side,r),(x,hi*side,r),rad,n=48)
                for i in range(6):
                    a=pi*i/3
                    oval('Hub bolt','Zinc',x+r*.4*cos(a),side*3.87,r+r*.4*sin(a),.069,.04,.069,8)
                pts=[(x+(r+.175)*cos(i*pi/24),side*3.685,r+(r+.175)*sin(i*pi/24)) for i in range(25)]
                chain('Wheel arch','Rail',pts,.135)
        box('Low floor','Graphite',0,0,1.14,spec['length']-1.6,5.62,.69,.17)

def interior(yellow):
    with group('Passenger compartment'):
        for x in ([-10.1,-7,-3.9,-.8] if yellow else [-8.65,-5.2,5.2,8.65]):
            for sign in [-1,1]:
                y=sign*2.18
                direction=1 if yellow or x<0 else -1
                box('Seat legs','Rail',x,y,1.84,.5,1,.96,.11)
                box('Seat pad','Cognac' if yellow else 'LagoonSeat',x,y,2.66,2.34,1.88,.6,.22)
                box('Seat shell','OceanSeat' if yellow else 'Pearl',x-direction*1.02,y,2.97,.45,2.09,2.81,.22)
                box('Seat back','Cognac' if yellow else 'LagoonSeat',x-direction*.81,y,3,.38,1.85,2.56,.18)
                if not yellow:box('Headrest band','Turquoise',x-direction*.93,y,5.36,.43,1.88,.31,.13)
                rod('Grab bar','Champagne',(x-direction*.95,y-.73,5.88),(x-direction*.95,y+.73,5.88),.08)
        for sign in (-1,1):
            if not yellow:rod('Ceiling ribbon','Headlamp',(-8.7,sign*2.82,8.22),(8.7,sign*2.82,8.22),.109)
            rod('Aisle rail','Alloy',(-10,sign,7.72),(7 if yellow else 10,sign,7.72),.083)
        for x in ([2.22,6.12] if yellow else [-2.76,2.76]):
            rod('Boarding rail','Champagne',(x,2.12,1.9),(x,2.12,8.84),.11)
        box('Accessible step','Alloy',4.2 if yellow else 0,3.14,1.05,3.3 if yellow else 4.8,1.12,.48,.05)

def doors(kind):
    spec=SPECS[kind]
    span=spec['doorWidth']/2
    for sign in [-1,1]:
        with group('Boarding '+str(sign)):
            x=spec['door'][0]+sign*span*.5
            for z,h in [(1.32,.49),(8.38,.34),(4.15,.16)]:
                box('Door crossrail','Rail',x,3.76,z,span,.18,h,.05)
            for i in [-1,1]:
                box('Door stile','Rail',x+i*(span/2-.084),3.76,1.37,.168,.18,7.32,.038)
            box('Safety glass','BusGlass',x,3.76,1.78,span-.2,.08,6.62)
            box('Door grip','Alloy',x-sign*(span/2-.14),3.875,4.32,.095,.08,1.46,.028)

def school():
    with group('Sunflower | coachwork'):
        rounded('Apron','Yellow',-5,0,1.8,14.76,6.99,2.55,.42)
        box('Engine base','Yellow',6.68,0,1.82,1.53,6.97,2.62,.14)
        rounded('Waist','Yellow',-5,0,3.41,14.76,7.4,1.26,.52)
        rounded('Bonnet','Yellow',9.67,0,2.65,5.35,6.28,2.51,.76,.26)
        box('Bonnet ridge','Honey',9.85,0,5.1,4.85,1.96,.15,.07)
        for side in (-1,1):
            box('Fender','Yellow',9.63,side*3.13,3.55,5.23,1.12,.91,.33)
            box('Rubber bumper','Rubber',side*12.17,0,1.41,.86,7.48,1.04,.23)
            for z in (2.05,3.6,4.39,8.56):
                box('Rub rail','Rail',-5,side*3.697,z,14.59,.13,.195,.035)
            for j in range(6):
                x=-11+j*2.43
                box('Tinted window','BusGlass',x,side*3.54,4.66,2.36,.1,3.82,.04)
                box('Divided sash','Rail',x,side*3.61,6.98,2.35,.16,.123,.03)
                box('Window post','Yellow',x-1.19,side*3.57,4.55,.22,.27,4.21,.042)
            for x in [2.36,6.02,7.18]:
                box('Entrance post','Yellow',x,side*3.52,3.54,.28,.36,5.47,.068)
            if side<0:
                box('Nearside panel','Yellow',4.19,-3.55,2.12,3.5,.21,2.6)
                box('Cab glass','BusGlass',4.19,-3.55,4.66,3.5,.1,3.97)
            box('Quarter window','BusGlass',6.59,side*3.49,4.66,1.01,.14,4.08)
            box('Upper rail','Yellow',-2.53,side*3.54,8.52,19.4,.31,.48,.04)
            rod('Mirror arm','Rail',(7,side*3.4,8.52),(8.32,side*4.14,7.88),.105)
            box('Side mirror','Rail',8.34,side*4.12,6.29,.38,.65,1.69,.18)
            for z,mat in [(3.24,'Headlamp'),(3.97,'Amber')]:
                rod('Round lamp',mat,(12.06,side*2.71,z),(12.545,side*2.71,z),.42 if z<3.5 else .246,n=24)
            for x in [7.18,-12.21]:
                for y in (2.33,3.05):
                    rod('Warning lens','StopRed' if y>3 else 'Amber',(x,side*y,9.24),(x+(.22 if x>0 else -.22),side*y,9.24),.26,n=20)
            for z in (3.54,4.27):
                rod('Rear lamp','StopRed',(-12.13,side*2.9,z),(-12.43,side*2.9,z),.29,n=20)
        box('Radiator surround','Alloy',12.29,0,2.49,.26,3.93,2.38,.12)
        for j in range(8):
            box('Radiator slat','Rail',12.45,0,2.65+j*.265,.13,3.56,.159,.035)
        for x in [7.15,-12.22]:
            box('Windscreen','BusGlass',x,0,4.43,.17,6.91,4.43,.045)
            box('Centre stay','Rail',x,0,4.24,.25,.132,4.71,.04)
            box('Header','Yellow',x,0,8.68,.32,7.08,.95,.11)
        rounded('Golden canopy','Yellow',-2.53,0,8.74,19.96,7.48,1.18,.63,.39)
        for j in range(7):
            box('Roof seam','Honey',-10.25+j*2.54,0,9.91,.105,6,.074,.025)
        box('Ventilation','Yellow',-3.2,0,9.88,2.81,2.37,.22,.097)

def shuttle():
    with group('Lagoon | panoramic saloon'):
        rounded('Battery deck','Pearl',0,0,1.71,22.13,7.12,.6,1.75,.12)
        for end in (-1,1):
            rounded('Skirt','Pearl',end*6.77,0,1.02,8.86,7.42,1.89,1.82,.23)
            for side in (-1,1):
                box('Sill light','Turquoise',end*6.48,side*3.72,2.55,7.51,.125,.19,.038)
                for x in (2.52,6.84,9.28):
                    box('Panoramic fin','Rail',x*end,side*3.68,2.57,.164,.18,6.35,.044)
                box('Side glass','BusGlass',end*5.94,side*3.6,2.86,6.97,.097,5.94)
                pts=[(end*(9.3+1.74*sin(i*pi/24)),side*(1.91+1.74*cos(i*pi/24))) for i in range(13)]
                mesh('Curved screen','BusGlass',[(x,y,z) for x,y in pts for z in (2.71,8.81)],
                     [(i*2,i*2+1,i*2+3,i*2+2) for i in range(12)],smooth=True)
                chain('Daytime LED','Headlamp' if end>0 else 'StopRed',
                      [(x*1.014,y*1.025,2.34) for x,y in pts],.128)
            box('End glass','BusGlass',end*11.04,0,2.75,.082,3.89,6.02)
            for side in [-1,1]:
                box('Corner LED','Headlamp' if end>0 else 'StopRed',end*11.15,side*1.64,2.69,.2,1.76,.29,.083)
                box('Teal rocker','Turquoise',end*6.21,side*3.728,1.58,7.31,.15,.23,.065)
            box('Light blade','Turquoise' if end>0 else 'StopRed',end*11.195,0,2.31,.097,3.83,.18,.041)
            box('Optical strip','Rail',end*11.08,0,8,.19,3.94,.54,.08)
            oval('Autonomy sensor','Graphite',end*11.16,0,8.27,.2,.28,.23)
        box('Saloon window','BusGlass',0,-3.62,2.25,5.02,.115,6.54)
        rounded('Glass roof','SkyGlass',0,0,8.72,21.91,7.13,.36,1.86,.08)
        for side in (-1,1):
            box('Silver roof spine','Pearl',0,side*3.33,8.67,18.74,.89,.89,.21)
            for end in (-1,1):
                pts=[(end*(9.25+1.66*sin(i*pi/24)),side*(1.79+1.66*cos(i*pi/24)),9.09) for i in range(13)]
                chain('Corner surround','Pearl',pts,.41,14)
            box('Roof end','Pearl',side*10.83,0,8.71,.86,3.83,.78,.21)
        for x in (-6.84,-2.45,2.45,6.84):
            box('Roof bow','Pewter',x,0,8.76,.17,6.33,.28,.066)

def build(kind):
    wheels(SPECS[kind])
    interior(kind=='Y')
    (school if kind=='Y' else shuttle)()
    doors(kind)

def animate(scene,kind):
    spec=SPECS[kind]
    root=bpy.data.objects.new('Axle midpoint | road plane',None)
    scene.collection.objects.link(root)
    leaves=[]
    for obj in scene.objects:
        if obj.type!='MESH':continue
        obj.parent=root
        title=obj.users_collection[0].name
        if title.startswith('Boarding'):
            sign=int(title.split()[1])
            hinge=spec['door'][0]+sign*spec['doorWidth']/2
            obj.data.transform(Matrix.Translation((-hinge,3.76,0)))
            leaves.append((obj,sign,hinge))
    sequence=[(i,0) for i in range(DIRECTIONS)]+[(i,m) for i in range(0,DIRECTIONS,DIRECTIONS//4) for m in (1,2,3)]
    scene.frame_start=0
    scene.frame_end=len(sequence)-1
    for frame,(heading,step) in enumerate(sequence):
        root.rotation_euler.z=-2*pi*heading/DIRECTIONS
        root.keyframe_insert(data_path='rotation_euler',index=2,frame=frame)
        f=step/3
        for obj,sign,hinge in leaves:
            obj.rotation_euler.z=-sign*radians(82)*f if kind=='Y' else 0
            obj.location=(hinge+sign*2.23*f if kind=='E' else hinge,-3.76-(.28 if f and kind=='E' else 0),0)
            obj.keyframe_insert(data_path='rotation_euler',index=2,frame=frame)
            obj.keyframe_insert(data_path='location',frame=frame)
    scene.frame_set(0)
    return sequence
