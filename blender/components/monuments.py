"""Local section factors for civic stonework, metal frames and maritime fittings.
Protect the clear openings, drum and dome surfaces, pier bearings and waterline.
"""
def extend(asset,boxes,rods,r):
    f,j,t,m,i=(r[k] for k in ('fascia','jamb','bar','mould','iron'))

    def box(name,x,y,z,anchor=(.5,.5,.5)):
        boxes[name]=((x,y,z),anchor)

    def wire(names,n,ratio):
        for name in names.split('|'):
            rods[name]=(n,ratio)

    wire('Cast ring',8,.76)
    if asset['phase'] in 'BC':
        wire('Raking cornice|Eave rail',10,m)
        wire('Lyre arms|Hip crest|Tile ridge|Moon insignia',8,.79)
        wire('Radial ribs|Orbital armillary|Skylight spars',8,.72)
        wire('Steel fin',12,.78)
        wire('Yoke|Clock hand|Harp strings|Hour mark|Solar rays|Spine',10,.81)
        wire('Metal posts|Glass bars',10,.69)
        wire('Weathervane|Needle|Stall upright|Lightning rod|Bridge post',24,.76)
        wire('Vermilion pillar',24,.86)
        box('Brise soleil',t,.91,1)
        box('Fenestration',t,.87,1)
        box('Roof crossbar',1,t,t,(.5,.5,0))
        box('Skylight muntins',t,1,t,(.5,.5,0))
        box('Handrail',i,1,i)
        box('Awning',1,1,f,(.5,.5,0))
        box('Dentils',m,.83,.82,(.5,.5,1))
        box('Cornice',.992,.98,.85,(.5,.5,1))
        box('Belt moulding',1,.81,m)
        box('Ring truss',1,.85,.8)
        box('Entrance fascia',1,1,.79,(.5,.5,1))
        box('Grand stair cheek',.86,1,1)
        box('Dark bronze portal',.96,.9,1)
    elif asset['phase']=='D':
        wire('Steel cable',8,.72)
        wire('Cargo hook',8,.81)
        wire('Derrick girder',10,.88)
        wire('Lattice',10,.74)
        wire('Diagonal shore',6,.87)
        wire('Cross brace',6,.74)
        wire('Signal pole',24,.8)
        box('Outer beam',.9,1,1)
        box('Loading awning',1,1,f)
        box('Tower cornice',.98,.98,m)
        box('Belt course',.99,.99,m)
        box('Case straps',.73,1,.81,(.5,.5,0))
        box('Packing batten',.74,.8,1)
        box('Top batten',1,.8,.74)
    else:
        wire('Stanchion|Handrail|Companion rail|Rescue rail',10,i)
        wire('Yardarm',10,.76)
        wire('Halyard|Standing rigging|Funnel stay|Headstay|Lift rope',10,.75)
        wire('Varnished spar|Stern jackstaff',24,.79)
        wire('Signal line',8,.75)
        wire('Davit',8,.82)
        wire('Portlight rim',20,(.99+.4*j)/1.39)
        box('Bridge roof',1,1,f,(.5,.5,0))
        box('Companion ladder',1,1,.81,(.5,.5,1))
        box('Saloon frame',(4.06+.67*j)/4.73,1,(5.21+.84*j)/6.05)
        box('Sash',.98,t,t,(.5,0,.5))
        box('Thwart',1,.83,.82,(.5,.5,0))
