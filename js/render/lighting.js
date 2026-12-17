// Bốn thời điểm trong ngày, đổ bóng và đèn cửa sổ.

let phase = 0, hdImage = null, hdId = null, hdTex = null, hdLights = null
const glowLayer = document.getElementById('skyLight')

const props = []
let glass = new Image()
function loadTime() {
  for (let i = 0; i < 4; i++) if (i !== phase) props[i] = null
  props[phase] = meadow?.sheet || loadPlate(propFiles[phase])
  glass = phase >= 2 ? loadPlate(glassFile) : new Image()
  requestLights(openLot)
}

function requestLights(l) {
  const file = l && phase >= 2 && l.id % 5 !== 0 && houseModels[l.n][homes[l.id]].lights
  hdLights = file ? loadPlate(file) : null
}

function requestHD(l) {
  if (hdTex) {
    hdTex.destroy(true);
    hdTex = null
  }
  hdId = l.id;
  hdImage = loadPlate(houseModels[l.n][homes[l.id]].file)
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
    if (l.id % 5 === 0 || jobs.has(jobKey(l.id)) || openLot?.id === l.id && level !== 0) continue
    const m = homes[l.id], small = l.n === 2, w = small ? 112 : 224, h = small ? 128 : 196, cols = small ? 10 : 5, x = l.a - l.b, y = (l.a + l.b) * .53
    if (!visibleAt(x, y, 220) || houseModels[l.n][m].updateMap) continue
    const scale = l.span / l.d
    const target = [x - w * scale / 2, y - (small ? 68 : 80) * scale, w * scale, h * scale]
    g.save();
    g.shadowBlur = Math.min(26, 5 * s * ratio);
    g.shadowColor = '#ffb531';
    if (openLot?.id === l.id && hdId === l.id && hdImage?.naturalWidth && hdLights?.naturalWidth) {
      g.drawImage(hdLights, ...target)
    } else {
      g.drawImage(glass, m % cols * w * 2, (small ? 0 : 1280) + Math.floor(m / cols) * h * 2, w * 2, h * 2, ...target)
    }
    g.restore()
    const gateScale = useBlenderHouses ? scale : 1
    halo(x + (14 - l.d) * gateScale, y + (l.d + 14) * .53 * gateScale, 14, 7, .4)
  }
  g.restore()
}

function homeShade(a, b, n, m) {
  const p = plan(n, m)
  c.beginPath()
  for (const block of p.blocks) {
    const z = block.k * 13 + 6, dx = [.69, 1.69, .32, -1.73][phase] * z, dy = [.16, -.24, .05, .14][phase] * z
    const pts = []
    for (const u of [0, block.w]) for (const v of [0, block.h]) {
      const x = a + block.a + u, y = b + block.b + v
      pts.push([x - y, (x + y) * .53], [x - y + dx, (x + y) * .53 + dy])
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
