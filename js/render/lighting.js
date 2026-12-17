// Bốn thời điểm trong ngày, đổ bóng và đèn cửa sổ.

let phase = 0, hdImage = null, hdId = null, hdTex = null, hdLights = null
const glowLayer = document.getElementById('skyLight')

const props = []
let glass = new Image()
function loadTime() {
  for (let i = 0; i < 4; i++) if (i !== phase) props[i] = null
  props[phase] = meadow?.sheet || loadPlate(propFiles[phase])
  glass = phase >= 2 ? loadPlate(modular.atlas.lights) : new Image()
  requestLights(openLot)
}

function requestLights(l) {
  const file = l && phase >= 2 && houseFrame(l.h).lights
  hdLights = file ? loadPlate(file) : null
}

function requestHD(l) {
  if (hdTex) {
    hdTex.destroy(true);
    hdTex = null
  }
  hdId = l.id;
  hdImage = loadPlate(houseFrame(l.h).file)
  requestLights(l)
}

function nextSun() {
  phase = (phase + 1) % 4;
  loadTime()
  for (const b of document.querySelectorAll('.sunMode')) b.textContent = ['☀ Sáng', '◒ Chiều', '☾ Tối', '◓ Rạng sáng'][phase]
  render()
}

function ambience(list) {
  if (glowLayer.width !== ground.width || glowLayer.height !== ground.height) {
    glowLayer.width = ground.width;
    glowLayer.height = ground.height
    glowLayer.style.width = innerWidth + 'px';
    glowLayer.style.height = innerHeight + 'px'
  }
  const g = glowLayer.getContext('2d')
  g.resetTransform();
  g.clearRect(0, 0, glowLayer.width, glowLayer.height)
  if (!phase) return
  let veil = g.createLinearGradient(0, 0, glowLayer.width, glowLayer.height * .35)
  const pair = [[], ['#57213654', '#ff8c282e'], ['#061534c5', '#07132ec7'], ['#ff946340', '#40386b88']][phase]
  veil.addColorStop(0, pair[0]);
  veil.addColorStop(1, pair[1])
  g.fillStyle = veil;
  g.fillRect(0, 0, glowLayer.width, glowLayer.height)
  if (phase === 1) return
  g.save();
  g.setTransform(ground.getContext('2d').getTransform())
  function halo(x, y, w, h, alpha) {
    g.save();
    g.translate(x, y);
    g.scale(w, h)
    let r = g.createRadialGradient(0, 0, 0, 0, 0, 1)
    r.addColorStop(0, 'rgba(255,210,109,' + alpha + ')');
    r.addColorStop(1, 'rgba(255,166,60,0)')
    g.fillStyle = r;
    g.fillRect(-1, -1, 2, 2);
    g.restore()
  }
  g.globalAlpha = phase === 2 ? 1 : .53
  if (!ground.hidden) {
    for (const v of [-44, 45]) halo(gateX + 8 - v, (gateX + 8 + v) * .53 - 40, 14, 15, .77)
    halo(gateX + 4, gateX * .53 - 101, 49, 28, .32)
  }
  if (!ground.hidden) {
    halo(1317, 590, 62, 30, .88)
  }
  if (!ground.hidden && streetsReady())stationLight(g,halo)
  if (!ground.hidden) for (let [u, y] of (streetsReady()?streetPoles:poles)) if (visibleAt(u, y, 44)) {
    const x=streetsReady()?u-5:u
    halo(x + 5, y - 3, 31, 16, .52);
    halo(x + 5, y - 22, 12, 12, .75)
    g.fillStyle = '#fff8cd';
    g.beginPath();
    g.ellipse(x + 5, y - 22, 2.65, 1.65, -.45, 0, 7);
    g.fill()
  }
  if (!houses.hidden) {
    g.save();
    g.globalAlpha = phase === 2 ? .93 : .28;
    for (const l of walkOrder) if (visibleAt(l.u, l.v, 240)) {
      paintPalace(g, l, true);
      halo(l.u, l.v + 32, 72, 23, .28)
    }g.restore()
  }
  if (!ground.hidden) {
    gardenGlow(halo, g);
    quayLights(g, halo)
  }
  if (!houses.hidden && glass.naturalWidth) for (let l of list) {
    if (openLot?.id === l.id && level !== 0) continue
    const frame = houseFrame(l.h), target = frameBox(l)
    if (!visibleAt(target[0], target[1], 210)) continue
    g.save();
    g.shadowBlur = Math.min(26, 5 * s * ratio);
    g.shadowColor = '#ffb531';
    if (openLot?.id === l.id && hdId === l.id && hdImage?.naturalWidth && hdLights?.naturalWidth) {
      g.drawImage(hdLights, ...target)
    } else {
      g.drawImage(glass, ...frame.rect, ...target)
    }
    g.restore()
    const p = plans[l.h.variant]
    for (const x of p.entries) halo(...projectHome(l,x,p.front+1), 9, 5, .4)
  }
  g.restore()
}

function homeShade(l) {
  const p = plans[l.h.variant]
  c.beginPath()
  const r=p.roof
  const polygons=r.faces.map(([a,b,u,v])=>{
    const offset=r.valley.length && !r.outline.some(([x,y])=>x===a[0] && y===a[1]) ? r.valley[0][0]-r.outline[0][0] : 0
    const z=r.eave+offset*r.pitch
    const ridge=z+Math.abs(a[a[0]===b[0]?0:1]-u[a[0]===b[0]?0:1])*r.pitch
    return [[...a,z],[...b,z],[...u,ridge],[...v,ridge]]
  })
  if (r.low) {
    const {x,wall,overlap,end,high,pitch}=r.low
    const h=high-(wall-x)*pitch
    polygons.push([[x,-overlap,h],[wall,-overlap,high],[wall,end+overlap,high],[x,end+overlap,h]])
  }
  for (const polygon of polygons) {
    const pts=[]
    for (const [a,b,height] of polygon) {
      const [x,y]=projectHome(l,a,b)
      const z=height*units, dx=[.732,1.69,.32,-1.73][phase]*z, dy=[.32*slope,-.24,.05,.14][phase]*z
      pts.push([x,y],[x+dx,y+dy])
    }
    pts.sort((a, b) => a[0] - b[0] || a[1] - b[1])
    function half(arr) {
      const h = []
      for (const r of arr) {
        while (h.length >= 2) {
          const q = h[h.length - 1], p = h[h.length - 2]
          if ((q[0] - p[0]) * (r[1] - p[1]) > (q[1] - p[1]) * (r[0] - p[0])) break
          h.pop()
        }
        h.push(r)
      }
      h.pop();
      return h
    }
    const hull = half(pts).concat(half(pts.reverse()))
    c.moveTo(...hull[0]);
    for (const v of hull) c.lineTo(...v);
    c.closePath()
  }
  c.fillStyle = ['#142b2749', '#381d366c', '#0d16343d', '#28224266'][phase];
  c.fill()
}
