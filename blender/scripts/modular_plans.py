"""Meadow 05.1. Authoring coordinates in metres, x right, y towards street.
The compiled catalogue is shared by Cycles, the game, plan viewer and tests.
"""
import json
from pathlib import Path
from collections import deque

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT/'config/modular_houses.json'
STYLES = dict(nang='Nắng', bien='Biển', thong='Thông', dao='Đào', trang='Trăng')
STEP = 3.25
M_PER_UNIT = json.loads((ROOT/'config/architectural_realism_v1.json').read_text(encoding='utf8'))['camera']['mPerUnit']


def plot_spec():
    cells, metres = 5, 4.5
    side = cells*metres
    return dict(version=2, cellsPerSide=cells, cellMeters=metres, sideMeters=side,
                areaMeters2=side**2, cellUnits=metres/M_PER_UNIT, sideUnits=side/M_PER_UNIT,
                halfUnits=side/(2*M_PER_UNIT), previousAnchors={'A1':[43,46],'B1':[36,46],'C1':[46,46]})


NAMES = {
    'A1': ('Nhà trệt', 'Phòng ngủ đôi, hiên và bếp mở'),
    'A2': ('Nối ngang', 'Phòng làm việc và kho'),
    'A3': ('Thêm cánh chữ L', 'Phòng đọc nhìn ra sân trong'),
    'B1': ('Nhà hai tầng', 'Hai phòng ngủ và sảnh thang'),
    'B2': ('Thêm cánh chữ L', 'Phòng sinh hoạt và thư phòng trên lầu'),
    'B3': ('Ghép nhà đôi', 'Hai căn 126 m² độc lập'),
    'C1': ('Hai tầng nối gian trệt', 'Phòng khách thông bếp và bàn ăn hướng vườn'),
    'C2': ('Mở ngang gian trệt', 'Phòng sinh hoạt hướng vườn'),
    'C3': ('Nối gian trệt chữ L', 'Phòng đọc và cửa trượt ra sân trong')
}


def roof(code):
    # Skeleton of an equal pitch hip. Each face = eave ends and their
    # corresponding upper ends. The west plane splits at the short ridge.
    c = code.startswith('C')
    left = 4 if c else 0
    right = dict(A2=12, B3=18).get(code, 10 if c else 9)
    o = .34
    x, y, r, b = left-o, -o, right+o, 7+o
    a = min((right-left)/2, 3.5)
    nw, ne, sw, se = (x,y), (r,y), (x,b), (r,b)
    p, q = (left+a,a), (right-a,a)
    u, v = (left+a,7-a), (right-a,7-a)
    faces = [[nw,ne,p,q], [ne,se,q,v]]
    hips = [[nw,p],[ne,q],[se,v]]
    ridges = [[p,u] if c else [p,q]]
    valley = []
    outline = [nw,ne,se]
    if code in ('A3','B2'):
        w, end = 4, 13
        tip, inner = (w/2,end-w/2), (w/2,7-w/2)
        corner, east, west = (w+o,b), (w+o,end+o), (x,end+o)
        split = (w/2,w/2)
        elbow = (right-w/2,7-w/2)
        faces += [[corner,se,inner,elbow],[inner,elbow,p,v],
                  [corner,east,inner,tip],[west,east,tip,tip],
                  [nw,west,split,tip],[split,inner,p,p]]
        ridges.append([inner,tip])
        hips += [[east,tip],[west,tip],[inner,p]]
        valley = [inner,corner]
        outline += [corner,east,west]
    else:
        faces += [[sw,se,u,v],[nw,sw,p,u]]
        hips.append([sw,u])
        outline.append(sw)
    low = None
    if c:
        low = dict(x=-3.28 if code=='C2' else -.28, end=13 if code=='C3' else 7,
                   wall=4, high=3.78, pitch=.08, thickness=.14, overlap=.28)
    return dict(eave=(3.25 if code[0]=='A' else 6.5)+.04, pitch=.46, overhang=o,
                faces=faces, hips=hips, ridges=ridges, valley=valley, outline=outline, low=low)


def make(code):
    kind = code[0]
    A, B, C = [kind==k for k in 'ABC']
    twin, wing = code=='B3', code in ('A3','B2','C3')
    count = 1 if A else 2
    blocks = [dict(id=kind+'-core',rect=[4,0,6,7] if C else [0,0,9,7], floors=count)]
    if C:
        blocks.append(dict(id='kitchen',rect=[0,0,4,7], floors=1))
    extra = {'A2':[9,0,3,7], 'B3':[9,0,9,7], 'C2':[-3,0,3,7]}.get(code)
    if wing:
        extra = [0,7,4,6]
    if extra:
        blocks.append(dict(id=code+'-bay',rect=extra,floors=1 if C else count))
    floors = []
    for level in range(count):
        parts = [b['rect'] for b in blocks if b['floors']>level]
        f = dict(z=STEP*level, parts=parts, area=sum(w*d for x,y,w,d in parts),
                 walls=[], furniture=[], rooms=[], stairs=[], shafts=[], aisles=[])
        floors.append(f)
        for mirror in range(2 if twin else 1):
            def X(x, width=0):
                return round(18-x-width,4) if mirror else x
            def room(name,x,y):
                f['rooms'].append(dict(name=name,x=X(x),y=y,unit=mirror))
            def put(tag,x,y,w,d):
                f['furniture'].append([tag,X(x,w),y,w,d])
            def wall(side,k,start,end,*holes):
                # S/E/N/W describe outward normals. H/V are internal partitions.
                vertical = side in 'EWV'
                holes = [dict(kind=t,at=X(at) if not vertical else at,width=w,
                              sill=s[0] if s else (.86 if t=='glass' else 0),
                              head=2.42 if t in ('glass','slider') else 2.2)
                         for t,at,w,*s in holes]
                if mirror:
                    side = dict(E='W',W='E').get(side,side)
                    if not vertical:
                        start,end = X(end),X(start)
                    else:
                        k = X(k)
                f['walls'].append(dict(side=side,k=k,start=start,end=end,
                    depth=.2 if side in 'SENW' else .11,holes=sorted(holes,key=lambda h:h['at'])))
            def win(at,w=1.36,sill=.86):
                return ('glass',at,w,sill)
            def slide(at,w=1.85):
                return ('slider',at,w)
            def pocket(at):
                return ('pocket',at,.9)
            def bath(x,right,depth):
                wall('V',x,.2,depth)
                wall('V',right,.2,depth)
                wall('H',depth,x,right,pocket(x+1.2))
                put('shower',x+.09,.24,.9,.9)
                put('wc',right-.93,.25,.66,.72)
                put('basin',x+.09,1.35,.46,.66)
                if not level:
                    put('washer',right-.7,1.28,.6,.62)
                f['shafts'].append([X(right-.19,.12),.23,.12,.3])
                room('Tắm',x+1.14,min(depth-.43,2.12))
            def kitchen(x,y,vertical=False):
                for tag,t,w in [('fridge',0,.68),('sink',.69,.84),('prep',1.54,1.02),('hob',2.57,.88)]:
                    d = .7 if t==0 else .6
                    if vertical:
                        put(tag,x+.7-d,y+t,d,w)
                    else:
                        put(tag,x+t,y+.7-d,w,d)
                f['aisles'].append([x-1.22,y,1.22,3.45] if vertical else [X(x,3.45),y+.7,3.45,1.22])
            def dining(x,y):
                put('table',x,y,1.4,.8)
                for dx in (.12,.84):
                    for dy in (-.52,.88):
                        put('chair',x+dx,y+dy,.44,.44)
            def double(x,y):
                put('double',x,y,1.6,2)
                for dx in (-.48,1.66):
                    put('nightstand',x+dx,y,.42,.42)
            def reading(x,y):
                put('sofa',x+.32,y+.8,.84,2.15)
                put('tea',x+1.63,y+1.21,.57,1.23)
                put('shelf',x+.31,y+4.84,2.02,.34)

            if not A:
                sx = 7.65 if C else .25
                f['stairs'].append(dict(x=X(sx,2.1),y=.25,width=1,gap=.1,run=.28,risers=20,
                    landing=1,rise=STEP/20,reverse=bool(mirror),void=[X(sx,2.1),.25,2.1,3.52]))
                room('Thang',sx+1.05,1.88)
            if C:
                bath(5.19,7.5,2.85)
                wall('N',0,4,10,win(6.36,.78,1.59),win(8.68,1.38,1.12))
                wall('E',10,0,7,win(2.02),win(5.46,1.75))
                if level:
                    wall('W',4,0,7,win(5.52,1.55,1.24))
                    wall('S',7,4,10,win(5.66,1.8),win(8.72,1.56))
                    put('wardrobe',4.24,.26,.85,.6)
                    wall('V',7.5,2.85,6.8,pocket(4.46))
                    put('double',4.27,4.15,2,1.6)
                    for dy in (3.63,5.84):
                        put('nightstand',4.29,dy,.42,.42)
                    put('desk',8.16,6.13,1.55,.6)
                    put('chair',8.72,5.52,.47,.47)
                    room('Ngủ đôi',5.55,5.98)
                    room('Làm việc',8.72,5.08)
                else:
                    wall('V',4,.2,6.8,('open',4.64,2.8))
                    wall('S',7,4,10,('entry',5.95,1),win(8.45,1.68))
                    put('sofa',7.12,4.86,2.34,.76)
                    put('tea',7.72,5.79,1.18,.44)
                    put('tv',7.33,6.43,1.96,.3)
                    put('shelf',4.24,.37,.34,1.9)
                    room('Khách',8.35,5.1)
                    left = -3 if code=='C2' else 0
                    wall('N',0,left,4,*([win(-1.54,1.65)] if left else []))
                    wall('W',left,0,13 if wing else 7,win(2.16,1.78,.48),win(5.15,2.04,.32),
                         *([win(9.85,2.32)] if wing else []))
                    if wing:
                        wall('E',4,7,13,slide(9.94,3.62))
                        wall('S',13,0,4,win(2,2.85,.34))
                        reading(0,7)
                        room('Đọc sách',2,10.68)
                    else:
                        wall('S',7,left,4,*([win(-1.5,1.9,.38)] if left else []),slide(2.13,2.85))
                    if left:
                        reading(-3,0)
                        room('Sinh hoạt',-1.52,3.95)
                    kitchen(.28,.22)
                    dining(.62,4.08)
                    room('Bếp',1.91,1.73)
                    room('Ăn',1.42,5.99)
                continue

            if A:
                bath(4,6.34,2.92)
                wall('V',4,2.92,3.88)
                wall('H',3.88,.2,4,pocket(2.93))
                double(1.08,.27)
                put('wardrobe',.26,3.16,1.84,.6)
                room('Ngủ đôi',1.85,2.87)
                kitchen(8.08,.3,True)
                wall('N',0,0,9,win(1.92,1.66),win(5.22,.8,1.55),win(7.37,1.05))
            else:
                bath(2.5,4.83,2.42 if level else 3.12)
                wall('N',0,0,9,win(1.24),win(3.68,.78,1.59),*([win(6.9,1.72)] if level else []))
                if not level:
                    kitchen(5.13,.23)
                    put('store',4.91,2.46,.87,.6)
            wall('W',0,0,13 if wing else 7,win(1.91),win(5.49,1.52),
                 *([win(9.71,1.84)] if wing else []))
            if not level:
                put('sofa',.34,4.78,.86,2)
                put('tea',1.64,4.9,.56,1.19)
                put('tv',3.73,4.89,.33,1.51)
                dining(6.62,5.13)
                room('Khách',2.77,5.58)
                room('Ăn',7.29,4.01)
                room('Bếp',7.33,2.18)
            else:
                wall('V',4.83,2.42,6.8,pocket(3.11),pocket(4.66))
                wall('H',3.78,4.83,8.8)
                double(6.21,.27)
                put('wardrobe',6.48,3.09,2.14,.6)
                put('single',7.42,3.95,1,2)
                put('wardrobe',4.94,5.24,.6,1.46)
                put('desk',5.84,3.9,1.17,.58)
                room('Ngủ đôi',6.81,2.98)
                room('Ngủ đơn',6.24,5.34)
                room('Sảnh',2.37,5.27)
            if twin:
                if not mirror:
                    wall('V',9,.2,6.8)
                    f['walls'][-1].update(depth=.2,party=True)
            elif code=='A2':
                wall('V',9,.2,6.8,pocket(4.23))
                wall('N',0,9,12)
                wall('H',2.25,9,11.8,pocket(10.77))
                put('store',9.22,.35,2.25,.55)
                put('desk',9.29,6.09,1.76,.6)
                put('chair',9.94,5.46,.49,.49)
                wall('E',12,0,7,win(1.22,.85,1.38),win(4.51,1.85))
                wall('S',7,9,12,win(10.45,1.62))
                room('Kho',10.37,1.44)
                room('Làm việc',10.38,4.49)
            else:
                wall('E',9,0,7,*([win(2.01,1.46)] if not A else [win(2.11,1.2,1.22)]),win(5.26,1.57))
            wall('S',7,4 if wing else 0,9,*([] if wing else [win(2.17,2.04,.53)]),
                 win(6.2,.93) if level else ('entry',5.42,1),win(7.66,1.43))
            if wing:
                wall('H',7,.2,4,('open',2.82,1.56))
                wall('S',13,0,4,win(2,2.56,.56))
                wall('E',4,7,13,win(10.02,2.53,.57) if level else slide(10.07,2.83))
                if level:
                    put('desk',.82,12.12,2.36,.6)
                    put('chair',1.76,11.47,.44,.44)
                    put('shelf',.28,7.52,.39,1.1)
                else:
                    reading(0,7)
                room('Làm việc' if level else 'Đọc sách' if A else 'Sinh hoạt',2,10.53)
    return dict(id=code,name=NAMES[code][0],use=NAMES[code][1],core=kind+'1',
                next=[kind+'2',kind+'3'] if not extra else [],blocks=blocks,extra=extra,
                floors=floors,total=sum(f['area'] for f in floors),
                beds=sum(tag in ('single','double') for f in floors for tag,*_ in f['furniture']),
                entries=[h['at'] for w in floors[0]['walls'] for h in w['holes'] if h['kind']=='entry'],
                front=7,roof=roof(code))


def overlap(a,b):
    x,y,w,d = a
    u,v,s,t = b
    return min(x+w,u+s)-max(x,u)>1e-5 and min(y+d,v+t)-max(y,v)>1e-5


def strip(w,a,b):
    k, t, side = w['k'],w['depth'],w['side']
    p = k - (t if side in 'ES' else 0 if side in 'WN' else t/2)
    return [p,a,t,b-a] if side in 'EWV' else [a,p,b-a,t]


def walk(f,code,traces=False):
    """Free-space graph at 5 cm pitch, 64 cm square walker. Stop at stairs.
    Portal nodes on the shortest routes connect rooms to their own entrance.
    """
    parts = f['parts']
    inside = lambda a,b:any(x<=a<x+w and y<=b<y+d for x,y,w,d in parts)
    obstacles = [s['void'] for s in f['stairs']]
    points = []
    for i,w in enumerate(f['walls']):
        side = w['side']
        start = previous = w['start']
        for j,h in enumerate(w['holes']):
            a,b = h['at']-h['width']/2,h['at']+h['width']/2
            assert previous<=a<b<=w['end'], (code,w)
            previous = b
            h['id'] = f'{i}.{j}'
            rect = strip(w,a,b)
            if side in 'SENW':
                for u in (a+.01,b-.01):
                    k = w['k']+(.01 if side in 'ES' else -.01)
                    assert not inside(*((u,k) if side in 'NS' else (k,u))), (code,w)
            if h['sill']:
                continue
            if a>start:
                obstacles.append(strip(w,start,a))
            start=b
            if h['kind']=='entry':
                h['swing'] = [a,w['k']-1.2,1,1]
            x,y,dx,dy = rect
            points.append((h,x+dx/2,y+dy/2))
        if start<w['end']:
            obstacles.append(strip(w,start,w['end']))
        for other in f['walls'][:i]:
            if side==other['side'] and w['k']==other['k']:
                assert w['end']<=other['start'] or other['end']<=w['start']
    for name,*r in f['furniture']:
        x,y,w,d = r
        assert all(inside(a,b) for a in (x,x+w) for b in (y,y+d)), (code,name,r)
        for other in obstacles+f['aisles']+f['shafts']+[h['swing'] for h,*_ in points if 'swing' in h]:
            assert not overlap(r,other),(code['id'],f['z'],name,r,other)
        if name=='double':
            assert sorted([w,d])==[1.6,2]
        if name in ('hob','prep','sink'):
            assert min(w,d)==.6
        obstacles.append(r)
    grid = 20
    free = set()
    def cells(x,y,w,d,border=0):
        from math import ceil
        return ((i,j) for i in range(ceil((x-border)*grid),ceil((x+w+border)*grid))
                      for j in range(ceil((y-border)*grid),ceil((y+d+border)*grid)))
    for rect in parts:
        free.update(cells(*rect))
    for rect in obstacles:
        free.difference_update(cells(*rect,.32))
    portals = {}
    for h,x,y in points:
        for cell in cells(x-.5,y-.5,1,1):
            portals[cell] = h['id']
    def closest(x,y):
        return min(free,key=lambda p: (p[0]-x*grid)**2+(p[1]-y*grid)**2)
    graph = []
    for unit,x in enumerate(code['entries']):
        stair = f['stairs'][unit] if f['stairs'] else None
        if stair:
            a,b,w,d = stair['void']
            sx = a+(.5 if stair['reverse']==bool(f['z']) else w-.5)
        origin = closest(sx,b+d+.44) if f['z'] else closest(x,6.51)
        queue = deque([origin])
        paths = {origin:()}
        parent = {origin:None}
        while queue:
            i,j = queue.popleft()
            for p in ((i+1,j),(i-1,j),(i,j+1),(i,j-1)):
                if p in free and p not in paths:
                    if traces:
                        parent[p]=(i,j)
                    route = paths[(i,j)]
                    door = portals.get(p)
                    paths[p] = route+(door,) if door and door not in route else route
                    queue.append(p)
        def reach(name,x,y,limit=.82):
            p = closest(x,y)
            assert p in paths and (p[0]/grid-x)**2+(p[1]/grid-y)**2<limit**2, (code['id'],f['z'],unit,name,x,y,p)
            graph.append(dict(unit=unit,to=name,via=paths[p],point=[v/grid for v in p]))
            if traces:
                chain=[]
                while p is not None:
                    if len(chain)>1 and (p[0]==chain[-1][0]==chain[-2][0] or p[1]==chain[-1][1]==chain[-2][1]):
                        chain.pop()
                    chain.append(p)
                    p=parent[p]
                graph[-1]['path']=[[x/grid,y/grid] for x,y in reversed(chain)]
        if stair:
            reach('landing',sx,b+d+.44,.25)
        for room in f['rooms']:
            if room['unit']==unit and room['name']!='Thang':
                reach(room['name'],room['x'],room['y'])
        for h,x,y in points:
            if h['kind']!='entry' and unit==int(x>9 and code['id']=='B3'):
                reach(h['id'],x,y,.28)
        if code['id']=='B3':
            assert not any((i>180)!=bool(unit) for i,j in paths)
    f['routes'] = graph


def compile_plans():
    plans = {code:make(code) for code in NAMES}
    plot = plot_spec()
    # Centre the union of all possible additions. Never recenter a single variant.
    for base in (p for p in plans.values() if p['next']):
        family = [base]+[plans[k] for k in base['next']]
        parts = [b['rect'] for p in family for b in p['blocks']]
        anchor = [plot['halfUnits']-(min(r[i] for r in parts)+max(r[i]+r[i+2] for r in parts))/(2*M_PER_UNIT)
                  for i in range(2)]
        for p in family:
            p['anchor'] = anchor
            low = p['roof']['low']
            points = list(p['roof']['outline'])
            if low:
                points.extend([(low['x'],-low['overlap']),(low['wall'],low['end']+low['overlap'])])
            for door in p['entries']:
                points.extend([(door+dx,p['front']+2) for dx in (-1.2,1.2)])
            for point in points:
                assert all(1 <= anchor[i]*M_PER_UNIT + point[i] <= plot['sideMeters']-1 for i in range(2))
    for p,expected in zip(plans.values(),[[63],[84],[87],[63,63],[87,87],[126,126],[70,42],[91,42],[94,42]]):
        base = plans[p['core']]
        assert p['entries'][0]==base['entries'][0] and p['anchor']==base['anchor']
        assert p['total']==sum(expected)
        if p['id']=='B3':
            assert len(p['entries'])==2 and sum(p['entries'])==18
        if p['core']=='C1':
            assert len(p['entries'])==1
            assert len([b for b in p['blocks'] if b['floors']==2])==1
            assert p['floors'][1]['parts']==[[4,0,6,7]]
            assert p['floors'][0]['aisles']==base['floors'][0]['aisles']
        assert [f['area'] for f in p['floors']]==expected
        for i,f in enumerate(p['floors']):
            assert f['z']==3.25*i
            assert f['stairs']==p['floors'][0]['stairs']
            for stair in f['stairs']:
                assert stair['rise']*stair['risers']==STEP
                assert abs(stair['void'][3]-(stair['landing']+9*stair['run']))<1e-6
            for j,r in enumerate(f['parts']):
                assert not any(overlap(r,o) for o in f['parts'][:j])
            assert len(f['stairs'])==(0 if p['core']=='A1' else len(p['entries']))
            if p['id']=='B3':
                party=[w for w in f['walls'] if w.get('party')]
                assert len(party)==1 and not party[0]['holes']
            if not i:
                # Door swing of the fridge into its working aisle (no dishwasher).
                for j,(tag,x,y,w,d) in enumerate(f['furniture']):
                    if tag=='fridge':
                        sweep=[x-d,y,d,d] if w>d else [x,y+d,w,w]
                        assert not any(overlap(sweep,r[1:]) for r in f['furniture'])
                    if tag in ('prep','sink','hob','fridge'):
                        assert p['id']=='B3' or f['furniture'][j] in base['floors'][0]['furniture']
                for aisle in f['aisles']:
                    assert min(aisle)>=0 and min(aisle[2:])>=1.22
                    assert not any(overlap(aisle,strip(w,w['start'],w['end'])) for w in f['walls'])
            walk(f,p)
        roof_data = p['roof']
        def area(poly):
            return abs(sum(x*v-y*u for (x,y),(u,v) in zip(poly,poly[1:]+poly[:1])))/2
        covered = sum(area([a,b,d,c]) for a,b,c,d in roof_data['faces'])
        assert abs(covered-area(roof_data['outline']))<1e-6
        for a,b,c,d in roof_data['faces']:
            axis = int(a[0]!=b[0])
            assert abs(c[axis]-d[axis])<1e-6
        low = p['roof']['low']
        if low:
            assert low['high']-(4-low['x'])*low['pitch']-low['thickness']>=3.04
            assert low['high']+.32<min(3.25+h['sill'] for w in p['floors'][1]['walls'] if w['side']=='W' for h in w['holes'])
            assert p['floors'][1]==base['floors'][1]
        print(p['id'],expected,'OK')
    return dict(version='05.1',plot=plot,units='m',rect='x,y,width,depth',slab=.2,storey=STEP,
                styles=STYLES,plans=plans)


if __name__=='__main__':
    OUT.write_text(json.dumps(compile_plans(),ensure_ascii=False,indent=2)+'\n',encoding='utf8')

