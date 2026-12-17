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
  const [dx,dy] = h?.anchor || [67.5,67.5]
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

function gateCenter(l,x) {
  const entry=l.a+x*units
  // The front boundary of every lot runs along a horizontal street.
  // Reserve the entire shelter and its boarding area, even on the empty lot.
  const stop=stopsOnMap.find(t=>t.y===l.pb+151.5 && t.e.u<0 && Math.abs(t.x-entry)<14)
  if (!stop) return entry
  return stop.x+(entry<stop.x?-16:16)
}

function drawApproach(l) {
  const p=plans[l.h.variant]
  function pave(x,y,w,d) {
    rect(x,y,w,d,'#cabc99')
    if (streetsReady()) meadow.pavementTile(c,x,y,w,d,1)
  }
  for (const x of p.entries) {
    const start=l.a+x*units-3, end=gateCenter(l,x)-3
    const y=l.b+p.front*units
    pave(start,y,6,l.pb+118-y)
    pave(Math.min(start,end),l.pb+118,6+Math.abs(end-start),6)
    pave(end,l.pb+124,6,16)
    for (const dx of [-.66,5.94]) {
      box(end+dx,l.pb+131,.7,.7,4.6*2*slope,'#aa8a64')
      box(end+dx-.1,l.pb+130.9,.9,.9,.4,'#fce6bb',4.6*2*slope)
    }
  }
}

function reservedGarden(l,x,y) {
  const p = plans[l.h.variant]
  const tx=(x-l.a)/units, ty=(y-l.b)/units
  return p.blocks.some(({rect:[a,b,w,d]}) => tx>a-2.6 && tx<a+w+2.6 && ty>b-2.6 && ty<b+d+2.6)
    || p.entries.some(a=> (Math.abs(tx-a)<2.6 && ty>=p.front) ||
      y>=l.pb+109 && Math.abs(x-gateCenter(l,a))<12)
    || (p.extra && p.extra[1]===7 && tx>=4 && tx<9 && ty>=7 && ty<15)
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
