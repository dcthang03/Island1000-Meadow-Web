// Standalone viewer. No game initialisation, player state or 3D files.
const byId = id => document.getElementById(id)
const previewRoot = 'assets/models/' + artLibrary[0].art_version + '/houses-blender/'
const stage = byId('stage'), ctx = stage.getContext('2d')
const images = new Map()
let current = artLibrary[0], category = 'all'
let grid = false, night = false, compare = false, city = false
let zoom = 1, panX = 0, panY = 0, drag, redraw, frame = 0, timer
function repaint() {
  if (!redraw) redraw = requestAnimationFrame(draw)
}
function image(url) {
  if (!images.has(url)) {
    const im = new Image()
    im.onload = repaint
    im.onerror = () => {
      byId('error').hidden = false
      byId('error').textContent = 'Không đọc được ' + url
    }
    im.src = url
    images.set(url, im)
  }
  return images.get(url)
}

function grass() {
  const tile = document.createElement('canvas')
  tile.width = tile.height = 400
  const g = tile.getContext('2d')
  g.fillStyle = '#9eb96f'
  g.fillRect(0, 0, 400, 400)
  let seed = 231
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647
  for (let i = 0; i < 28000; i++) {
    g.fillStyle = i % 2 ? '#30592613' : '#fffbac23'
    g.fillRect(400*rnd(), 400*rnd(), 1+3*rnd(), 1+rnd())
  }
  return ctx.createPattern(tile, 'repeat')
}
const meadow = grass()

function box(m) {
  if (m.n) return m.n === 2 ? [112,128,56,68] : [224,196,112,80]
  if (m.kind === 'harbor') return [840,500,424,269]
  if (m.kind === 'ships') return [288,240,144,165]
  return [320,300,160,210]
}
function shipIndex() {
  return frame === 0 ? 0 : frame === 48 ? 1 : 2
}
function stamp(m,old,light) {
  const [w,h,ax,ay] = box(m)
  const sources = old ? m.original : m.webp
  let url = sources[Number(light)], crop = []
  if (m.kind === 'ships') {
    const i = city ? 0 : shipIndex()
    url = sources[i + (light ? 3 : 0)]
    if (i === 2) crop = [((frame-1)%8)*288, Math.floor((frame-1)/8)*240, 288,240]
  } else if (m.n && city) {
    const f = atlasFrame(m.n,m.index)
    crop = [f.x,f.y,f.width,f.height]
    url = previewRoot + (light ? 'city-lights.webp' : 'city.webp')
  }
  if (!url) return
  const im = image(url)
  if (im.naturalWidth) ctx.drawImage(im,...crop,-ax,-ay,w,h)
}

function footprint(m,scale) {
  ctx.save()
  ctx.lineWidth = 1.8/scale
  ctx.strokeStyle = '#fff3af'
  ctx.shadowColor = '#193228'
  ctx.shadowBlur = 3
  const corner = (x,y) => ctx.lineTo(x-y,(x+y)*.53)
  function rectangle(x,y,w,d) {
    ctx.beginPath()
    corner(x,y)
    corner(x+w,y)
    corner(x+w,y+d)
    corner(x,y+d)
    ctx.closePath()
    ctx.stroke()
  }
  if (m.n) {
    const d = m.n*27-2
    rectangle(0,0,d,d)
    ctx.setLineDash([5/scale,4/scale])
    for (let i=1;i<m.n;i++) {
      const t = i*d/m.n
      ctx.beginPath()
      corner(0,t)
      corner(d,t)
      ctx.stroke()
      ctx.beginPath()
      corner(t,0)
      corner(t,d)
      ctx.stroke()
    }
  } else if (m.placement) {
    const [,,,a,b,turn] = m.placement
    const w = (turn ? b : a)/Math.SQRT2, d = (turn ? a : b)/Math.SQRT2
    rectangle(-w/2,-d/2,w,d)
  } else if (m.kind === 'harbor') {
    rectangle(-208,-119,416,196)
    rectangle(-35,78,48,180)
    rectangle(-172.5,78,33,82.5)
  } else {
    const angle = city ? 0 : frame*Math.PI/48
    const c = Math.cos(angle), s = Math.sin(angle)
    ctx.beginPath()
    for (const side of [-1,1]) for (let j=-40;j<=40;j++) {
      const t = j*side/40, y = t*85
      const x = side*22*.875*Math.pow(Math.max(0,1-t*t),.54)*(1+.27*t-.06*t*t)
      corner(x*c-y*s,x*s+y*c)
    }
    ctx.closePath()
    ctx.stroke()
  }
  ctx.restore()
}

// Historical 75-model exhibition, isolated from the modular map and its saved lots.
const exhibitionSites = residentialStrips.flatMap(([x,y,,groups]) =>
  Array.from({length:groups.reduce((a,b)=>a+b,0)},(_,i)=>[x+streetSetback+i*streetPitch,y+streetSetback]))
function district() {
  const lots = exhibitionSites.slice().sort(([x,y],[u,v]) => Math.hypot(x+67,y+67)-Math.hypot(u+67,v+67))
  let i = 0
  return artLibrary.map(m => {
    if (m.n) {
      const [x,y] = lots[(i++*37)%75]
      const span = m.n===2 ? 79 : 106
      return {m,u:x-y,v:(x+y+135-span)*.53,k:span/(27*m.n-2)}
    }
    const [x,y,k] = m.placement || (m.kind==='ships' ? [-460,1154,1] : [-504,980,1])
    return {m,u:x-y,v:(x+y)*.53,k}
  }).sort((a,b)=>a.v-b.v)
}
const town = district()
let cityKit,cityRoutes
function mapBase() {
  const im = image('assets/world/terrain.webp')
  if (im.naturalWidth) ctx.drawImage(im,-2800,-1650,5600,3100)
  if(useMeadowStreets){
    cityKit??=makeMeadowKit(repaint)
    cityRoutes??=createTransit(originalStreets,transitPlan,meadowArt.vehicles)
    cityKit.lanes(ctx,cityRoutes,()=>true)
    for(const stop of cityRoutes.stops.values())cityKit.shelter(ctx,stop)
    for(const bus of cityRoutes.fleet)cityKit.vehicle(ctx,bus,1,night?2:0,0)
    return
  }
  for (const [width,color] of [[26,'#c6bb97'],[19,'#666662'],[1.5,'#dcd9b6']]) {
    ctx.lineWidth = width
    ctx.lineCap = 'round'
    if (width===1.5) ctx.setLineDash([6,7])
    ctx.strokeStyle = color
    ctx.beginPath()
    for (const [x,y,a,b] of originalStreets) {
      ctx.moveTo(x-y,(x+y)*.53)
      ctx.lineTo(a-b,(a+b)*.53)
    }
    ctx.stroke()
  }
  ctx.setLineDash([])
}

// Stable bounds for every heading. Use a common camera for the two comparison panels.
function extent(m) {
  if (city) return [-1980,-1030,1980,1050]
  if (m.kind==='ships') return [-131,-133,131,72]
  const [w,h,x,y] = box(m), [pw,ph] = m.dimensions[0]
  const rect = m.alpha.map((v,j) => v/(j%2 ? ph : pw))
  if (compare) for (let j=0;j<4;j++) rect[j] = (j<2 ? Math.min : Math.max)(rect[j],m.oldAlpha[j])
  return [rect[0]*w-x,rect[1]*h-y,rect[2]*w-x,rect[3]*h-y]
}

function draw() {
  redraw = 0
  const w = stage.clientWidth, h = stage.clientHeight
  if (!w || !h) return
  const dpi = Math.min(2,devicePixelRatio)
  if (stage.width!==Math.round(w*dpi) || stage.height!==Math.round(h*dpi)) {
    stage.width = Math.round(w*dpi)
    stage.height = Math.round(h*dpi)
  }
  ctx.setTransform(dpi,0,0,dpi,0,0)
  ctx.imageSmoothingQuality = 'high'
  const water = city || ['harbor','ships'].includes(current.kind)
  ctx.fillStyle = water ? '#3a8994' : meadow
  ctx.fillRect(0,0,w,h)
  const tint = ctx.createRadialGradient(w/2,h*.4,0,w/2,h*.4,Math.hypot(w,h)*.58)
  tint.addColorStop(0,'#fffaaf32')
  tint.addColorStop(1,'#0c392a60')
  ctx.fillStyle = tint
  ctx.fillRect(0,0,w,h)
  const stacked = compare && w<600
  byId('labels').classList.toggle('stacked',stacked)
  const vw = compare && !stacked ? w/2 : w, vh = stacked ? (h-48)/2 : h
  const [x0,y0,x1,y1] = extent(current)
  const pad = compare ? 42 : 10
  const sc = Math.min((vw-30)/(x1-x0),Math.max(36,vh-pad-(stacked?8:65))/(y1-y0))*.94*zoom
  byId('scale').textContent = Math.round(zoom*100)+'%'
  const items = city ? town : [{m:current,u:0,v:0,k:1}]
  for (let part=0;part<=(compare?1:0);part++) {
    const old = compare && !part, left = stacked ? 0 : part*vw, top = stacked ? part*vh : 0
    ctx.save()
    ctx.beginPath()
    ctx.rect(left,top,vw,stacked && part ? vh+48 : vh)
    ctx.clip()
    function camera() {
      ctx.save()
      ctx.translate(left+vw/2+panX,top+(pad+vh-(stacked?8:65))/2+panY)
      ctx.scale(sc,sc)
      ctx.translate(-(x0+x1)/2,-(y0+y1)/2)
    }
    for (let pass=0;pass<=(night?1:0);pass++) {
      if (pass) {
        ctx.fillStyle = '#071632be'
        ctx.fillRect(0,0,w,h)
      }
      camera()
      if (city && !pass) mapBase()
      for (const {m,u,v,k} of items) {
        ctx.save()
        ctx.translate(u,v)
        ctx.scale(k,k)
        if (pass && !city) {
          ctx.shadowColor = '#ffc063'
          ctx.shadowBlur = Math.min(sc*4,19)*dpi
        }
        stamp(m,old,!!pass)
        if (grid && pass===Number(night)) footprint(m,sc*k)
        ctx.restore()
      }
      ctx.restore()
    }
    ctx.restore()
  }
  if (compare) {
    ctx.fillStyle = '#fffbd36b'
    if (stacked) ctx.fillRect(0,vh,w,1)
    else ctx.fillRect(vw,0,1,h)
  }
}
const labels = {all:'All Assets','2x2':'Houses 2x2','4x4':'Houses 4x4',parliament:'Parliament',
  landmarks:'Landmarks',harbor:'Harbor',ships:'Steamship'}
const fmt = bytes => (bytes/1000).toLocaleString('vi-VN',{maximumFractionDigits:1})+' kB'
function files() {
  const m = current, info = byId('info')
  info.replaceChildren()
  byId('status').textContent = city ? artLibrary.filter(a=>a.status==='Verified').length+' / 87 Verified' : m.status
  if (city) {
    info.textContent = '75 nhà dân · Quốc hội · 9 công trình · Thương cảng · Tàu hơi nước'
    return
  }
  const ship = m.kind==='ships'
  const i = ship ? shipIndex() : 0, j = ship ? i+3 : 1
  function link(url,size,desc) {
    const a = document.createElement('a')
    a.textContent = url.split('/').pop()
    a.href = url
    a.target = '_blank'
    a.rel = 'noopener'
    const note = document.createElement('span')
    note.textContent = desc+' · '+fmt(size)
    a.append(note)
    info.append(a)
  }
  link(m.webp[i],m.bytes[i],'Ngày · '+m.dimensions[i].join('×'))
  link(m.webp[j],m.bytes[j],'Đèn · '+m.dimensions[j].join('×'))
  if (compare) link(m.original[i],m.oldBytes[i],'Bản trước')
}
function reset() {
  zoom = 1
  panX = panY = 0
  repaint()
}
function setFrame(value) {
  const i = shipIndex()
  frame = Number(value)
  byId('angle').value = frame
  byId('degrees').textContent = frame+'/48  ·  '+(frame*3.75).toLocaleString('vi-VN')+'°'
  byId('angle').setAttribute('aria-valuetext',frame*3.75+'°')
  if (shipIndex()!==i) files()
  repaint()
}
function pause() {
  clearInterval(timer)
  timer = null
  byId('play').textContent = 'Phát'
}
byId('play').onclick = () => {
  if (timer) return pause()
  if (frame===48) setFrame(0)
  byId('play').textContent = 'Tạm dừng'
  timer = setInterval(()=>{
    setFrame(frame+1)
    if (frame===48) pause()
  },1000/15)
}
byId('prev').onclick = () => { pause(); setFrame((frame+48)%49) }
byId('next').onclick = () => { pause(); setFrame((frame+1)%49) }
byId('angle').oninput = e => { pause(); setFrame(e.target.value) }
function display() {
  const m = current
  byId('caption').textContent = city ? 'Meadow · City Preview' : m.label
  byId('key').textContent = city ? '87 tài sản · Bố trí trưng bày trên lưới đảo' :
    'ID  '+m.id+'   /   '+labels[m.kind]+(m.n ? '   /   '+m.floors+' tầng' : '')
  byId('transport').hidden = city || m.kind!=='ships'
  byId('labels').hidden = !compare
  for (const [key,value] of Object.entries({compare,city,grid,night})) byId(key).setAttribute('aria-pressed',value)
  for (const [i,b] of cards.entries()) b.setAttribute('aria-pressed',!city && m===artLibrary[i])
  files()
  repaint()
}
function select(m,wide=false) {
  pause()
  if (m!==current || city!==wide || wide) {
    for (const url of images.keys()) {
      images.delete(url)
    }
    byId('error').hidden = true
    setFrame(0)
  }
  current = m
  city = wide
  if (city) compare = false
  display()
  reset()
}
const cards = artLibrary.map((m,i)=>{
  const b = document.createElement('button')
  const icon = document.createElement('i')
  icon.style.backgroundPosition = -(i%10)*78+'px '+(-Math.floor(i/10)*58)+'px'
  const name = document.createElement('span')
  name.textContent = m.label
  const small = document.createElement('small')
  small.textContent = labels[m.kind]+(m.n ? ' · '+m.floors+' tầng' : '')
  name.append(small)
  b.append(icon,name)
  b.onclick = () => select(m)
  byId('rail').append(b)
  return b
})
const fold = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d')
function filter() {
  const term = fold(byId('filter').value.trim())
  const visible = artLibrary.filter((m,i)=>{
    const hit = (category==='all'||m.kind===category) && fold(m.label+' '+m.id).includes(term)
    cards[i].hidden = !hit
    return hit
  })
  byId('count').textContent = visible.length+'/87'
  byId('rail').scrollTo(0,0)
  if (visible.length) select(visible[0])
}
byId('filter').oninput = filter
for (const [key,label] of Object.entries(labels)) {
  const b = document.createElement('button')
  b.textContent = label
  b.dataset.group = key
  b.onclick = () => {
    category = key
    byId('filter').value = ''
    for (const t of byId('tabs').children) t.setAttribute('aria-pressed',t===b)
    filter()
  }
  byId('tabs').append(b)
}
byId('city').onclick = () => select(current,!city)
byId('compare').onclick = () => {
  if (city) select(current)
  compare = !compare
  display()
  reset()
}
byId('grid').onclick = () => { grid = !grid; display() }
byId('night').onclick = () => { night = !night; display() }
byId('fit').onclick = reset
function magnify(factor) {
  const z = Math.max(.2,Math.min(city?24:8,zoom*factor))
  panX *= z/zoom
  panY *= z/zoom
  zoom = z
  repaint()
}
byId('minus').onclick = () => magnify(.8)
byId('plus').onclick = () => magnify(1.25)
stage.onwheel = e => { e.preventDefault(); magnify(e.deltaY>0?.9:1/.9) }
stage.onpointerdown = e => {
  stage.setPointerCapture(e.pointerId)
  drag = [e.clientX-panX,e.clientY-panY]
}
stage.onpointermove = e => {
  if (drag) { panX=e.clientX-drag[0]; panY=e.clientY-drag[1]; repaint() }
}
stage.onlostpointercapture = () => { drag=null }
new ResizeObserver(repaint).observe(stage)
setFrame(0)
byId('tabs').firstElementChild.click()
const requestedModel = artLibrary.findIndex(item => item.id === new URLSearchParams(location.search).get('model'))
if (requestedModel >= 0) {
  cards[requestedModel].click()
  cards[requestedModel].scrollIntoView({block:'nearest'})
}
