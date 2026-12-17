"""Find clear grass near the existing foam line. Reject forests, lots, roads and port aprons."""
from library import *
import random,subprocess
from PIL import Image
import numpy as np
terrain=Image.open(PROJECT/'assets/world/terrain.webp').convert('RGB')
rgb=np.asarray(terrain,dtype=float)
r,g,b=rgb.transpose(2,0,1)
sea=(b>g*.82)&(b>95)
grass=(g>125)&(r>86)&(g>r*1.08)&(b<g*.68)
roads,sites,side,greens=json.loads(subprocess.check_output(['node','-e',"""const s=['modular','map'].map(k=>require('fs').readFileSync('data/'+k+'.js','utf8')).join('\\n');console.log(require('vm').runInNewContext(s+';JSON.stringify([streets,sites,plot.sideUnits,publicGreens])'))"""],cwd=PROJECT))
random.seed(24765)
spots=[]
for i in range(32000):
    a=random.randint(62,terrain.width-63)
    b=random.randint(62,terrain.height-63)
    u=a*5600/terrain.width-2800
    v=b*3100/terrain.height-1650
    if v< -480 or not grass[b,a] or not sea[b-59:b+60,a-59:a+60].any():continue
    if not grass[b-9:b+10,a-9:a+10].mean()>.94:continue
    x,y=round((u+v/.53)/2),round((v/.53-u)/2)
    if -887<x< -176 and 820<y<1360 or 1110<x<1410 and abs(y)<100:continue
    if any(a-21<x<a+side+21 and b-21<y<b+side+21 for a,b in sites):continue
    if any(a-8<x<a+w+8 and b-8<y<b+d+8 for a,b,w,d in greens):continue
    if any(a-24<x<c+24 and b-24<y<d+24 for a,b,c,d in roads):continue
    if any((x-a)**2+(y-b)**2<30**2 for a,b,k in spots):continue
    spots.append([x,y,random.choice(['palm','coconut','almond','fan','rock','grass','saltbush'])])
spots.sort(key=lambda p:p[0]+p[1])
(PROJECT/'data/coast.js').write_text('// Seed 24765 · blender/scripts/coast.py\nconst coastPlanting = '+json.dumps(spots)+';\n',encoding='utf8')
print(len(spots),'coastal groups')
