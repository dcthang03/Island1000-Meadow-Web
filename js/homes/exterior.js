// All frames have an explicit origin in projected world units.
let sheet = new Image(), atlasReady = false
const units = 1 / modular.camera.mPerUnit, slope = modular.camera.ground
const houseFrame = h => modular.frames[h.variant + '-' + h.style]
const projectHome = (l, x=0, y=0, z=0) => [
  l.a - l.b + (x-y)*units,
  (l.a + l.b + (x+y-2*z)*units)*slope
]

function plotAt(id, h) {
  const [pa,pb] = sites[id-1]
  const [dx,dy] = h?.anchor || [plot.halfUnits,plot.halfUnits]
  return {id, pa, pb, a: pa+dx, b: pb+dy, h}
}

function frameBox(l) {
  const [x,y] = projectHome(l)
  const {anchor, rect} = houseFrame(l.h)
  return [x-anchor[0], y-anchor[1], rect[2]/modular.atlas.density, rect[3]/modular.atlas.density]
}

function houseBounds(l) {
  const [x,y] = frameBox(l)
  const [left,top,right,bottom] = houseFrame(l.h).bounds
  return [x+left,y+top,x+right,y+bottom]
}

function model(l, focused = false) {
  if (!atlasReady) return
  const f = houseFrame(l.h)
  const target = frameBox(l)
  if (!visibleAt(target[0],target[1],200)) return
  const hd = focused && hdId === l.id && hdImage?.naturalWidth
  if (gpu) return drawSprite(f, target, c.globalAlpha, hd)
  if (hd) c.drawImage(hdImage, ...target)
  else c.drawImage(sheet, ...f.rect, ...target)
}

// Ground selection uses half-open rectangles. A roof projected across a fence
// must never capture a tap on the neighbouring yard.
function parcelAt(x,y) {
  return plots.find(l=>x>=l.pa && x<l.pa+plot.sideUnits && y>=l.pb && y<l.pb+plot.sideUnits)
}

function gateCenter(l,door) {
  const x=l.a+door*units
  const stop=stopsOnMap.find(t=>t.y===l.pb+plot.sideUnits+streetSetback && t.e.u<0 && Math.abs(t.x-x)<20)
  if (!stop) return x
  const options=[stop.x-20,stop.x+20].filter(g=>g>=l.pa+6 && g<=l.pa+plot.sideUnits-6)
  return options.sort((a,b)=>Math.abs(a-x)-Math.abs(b-x))[0]
}

function approaches(l) {
  if (!l.h) return []
  const p=plans[l.h.variant], edge=l.pb+plot.sideUnits
  return p.entries.map(door=>{
    const x=l.a+door*units, y=l.b+p.front*units
    const gate=gateCenter(l,door), turn=edge-13
    // Last strip connects to the existing pavement, outside the private boundary.
    return {door,x,gate,tiles:[[x-3,y,6,turn-y],
      [Math.min(x,gate)-3,turn,6+Math.abs(gate-x),6],
      [gate-3,turn+6,6,edge-turn-6+streetSetback-12]]}
  })
}

function drawApproach(l) {
  const edge=l.pb+plot.sideUnits
  for (const {gate,tiles} of approaches(l)) {
    for (const [x,y,w,d] of tiles) {
      rect(x,y,w,d,'#cabc99')
      if (streetsReady()) meadow.pavementTile(c,x,y,w,d,1)
    }
    for (const dx of [-3.9,3]) {
      box(gate+dx,edge-1.4,.9,.9,4.6*2*slope,'#aa8a64')
      box(gate+dx-.1,edge-1.5,1.1,1.1,.4,'#fce6bb',4.6*2*slope)
    }
  }
}

function drawFence(l) {
  const w=plot.sideUnits, x=l.pa, y=l.pb
  // Low stone footing with timber rails. The two posts stay inside the lot.
  rect(x,y,w,.6,'#82694f88')
  rect(x,y,.55,w,'#6c613d99')
  rect(x+w-.55,y,.55,w,'#6c613d99')
  if (!l.h) return
  let start=x
  for (const end of [...approaches(l).map(a=>a.gate-3.9),x+w]) {
    if(end>start) {
      box(start,y+w-1.16,end-start,.52,1.1,'#c9b393')
      box(start,y+w-1.08,end-start,.32,.47,'#916a49',1.96)
      const n=Math.ceil((end-start)/10)
      for(let i=0;i<=n;i++)
        box(start+(end-start-.6)*i/n,y+w-1.25,.6,.7,2.7,'#ad8564')
    }
    start=end+7.8
  }
}

// Physical envelopes, independent of sprite bounds and transparent padding.
function roofParts(p) {
  const main=p.roof
  const parts=p.floors.at(-1).parts.map(([x,y,w,d])=>
    [x-main.overhang,y-main.overhang,w+2*main.overhang,d+2*main.overhang])
  if(main.low) {
    const {x,wall,overlap,end}=main.low
    parts.push([x,-overlap,wall-x,end+2*overlap])
  }
  return parts
}

function gardenReservations(l) {
  if (!l.h) return []
  const p=plans[l.h.variant]
  const areas=roofParts(p)
  for(const x of p.entries) areas.push([x-1.3,p.front,2.6,2])
  if(p.extra?.[1]===7) areas.push([4,8.1,3.2,4.9])
  else if(p.core==='C1') areas.push([.04,7,3.89,1.5])
  const rects=areas.map(([x,y,w,d])=>[l.a+x*units,l.b+y*units,w*units,d*units])
  for(const {gate,tiles} of approaches(l))
    rects.push(...tiles,[gate-8,l.pb+plot.sideUnits-10,16,10])
  return rects
}

const masks = new Map()
function hitHome(u,v) {
  if (!atlasReady || houses.hidden) return
  for (let i=painted.length-1; i>=0; i--) {
    const l=painted[i], f=houseFrame(l.h)
    const [x,y]=frameBox(l), [, ,w,h]=f.rect
    const a=Math.floor((u-x)*modular.atlas.density), b=Math.floor((v-y)*modular.atlas.density)
    if (a<0 || b<0 || a>=w || b>=h) continue
    if (localPreview) {
      const [left,top,right,bottom]=houseBounds(l)
      if (u>=left && v>=top && u<right && v<bottom) return l
      continue
    }
    if (!masks.has(f)) {
      const can=document.createElement('canvas')
      can.width=w
      can.height=h
      const ctx=can.getContext('2d')
      ctx.drawImage(sheet,...f.rect,0,0,w,h)
      const rgba=ctx.getImageData(0,0,w,h).data, mask=new Uint8Array(w*h)
      for (let k=0;k<mask.length;k++) mask[k]=rgba[k*4+3]
      masks.set(f,mask)
    }
    if (masks.get(f)[b*w+a]>70) return l
  }
}
