// Bong bóng bài viết và biển báo trên bản đồ.

const yardButtons = [document.getElementById('yardMail'), document.getElementById('yardWall')]
const puffLayer = document.createElement('div')
puffLayer.id = 'puffLayer'
document.querySelector('nav').before(puffLayer)
const puffCache = new Map(), puffMeasure = document.createElement('canvas').getContext('2d')
let puffHits = [], puffTimer
function excerpt(value) {
  const clean = value.trim().replace(/\s+/gu, ' ')
  const chars = typeof Intl.Segmenter === 'function' ? Array.from(new Intl.Segmenter('vi').segment(clean), r => r.segment) : Array.from(clean)
  puffMeasure.font = 'bold 14px system-ui'
  let lines = [], part = ''
  for (const ch of chars) {
    if (puffMeasure.measureText(part + ch).width > 136) {
      const cut = part.lastIndexOf(' ')
      if (cut > 4) {
        lines.push(part.slice(0, cut));
        part = part.slice(cut + 1)
      }
      else {
        lines.push(part);
        part = ''
      }
      if (lines.length === 2) break
    }
    part = (part + ch).trimStart()
  }
  if (lines.length < 2 && part) lines.push(part)
  if (lines.join(' ') !== clean && lines.length === 2) {
    let end = Array.from(lines[1])
    while (end.length && puffMeasure.measureText(end.join('') + '…').width > 137) end.pop()
    lines[1] = end.join('').trimEnd() + '…'
  }
  return lines
}

function drawPuffs(objects) {
  clearTimeout(puffTimer);
  puffHits = []
  const active = new Set(), now = Date.now(), recent = []
  if (streamPanel.hidden && !houses.hidden && !flight && (!openLot || level === 0)) for (const l of objects) {
    if ((openLot && l.id !== openLot.id) || jobs.has(jobKey(l.id))) continue
    const msg = posts[(showing ? 'demo' : 'mine') + '-' + l.id + '-wall']?.[0]
    if (!msg || msg.demo || !msg.text?.trim() || msg.ts + 86400000 <= now) continue
    recent.push({l, msg})
  }
  recent.sort((a, b) => b.msg.ts - a.msg.ts)
  if (recent.length) puffTimer = setTimeout(render, Math.max(50, Math.min(86400010, recent[recent.length - 1].msg.ts + 86400010 - now)))
  const rects = []
  for (const e of document.querySelectorAll('nav,aside,#compass,#panel,#hint,#visitTop,#levels,#restoreWall')) {
    const r = e.getBoundingClientRect();
    if (r.width) rects.push(r)
  }
  const {w, h} = openLot ? viewportWall() : {w: innerWidth, h: innerHeight}
  for (const {l, msg} of recent) {
    const blocks = plan(l.n, homes[l.id]).blocks.filter(b => !b.loft)
    const b = blocks.sort((a, b) => Number(!!b.g) - Number(!!a.g) || b.k - a.k)[0]
    if (!b) continue
    const z = visit ? 1 : l.span / l.d, ax = l.a + (b.a + 7) * z, ay = l.b + (b.b + (b.g ? 7 : 6.5)) * z
    const x = innerWidth / 2 + X + (ax - ay) * s, y = innerHeight / 2 + Y + ((ax + ay) * .53 - z * (13 * b.k + 3 + (b.g ? 12 : 3.3))) * s
    if (x < 0 || x > w || y < 0 || y > h) continue
    let obj = puffCache.get(l.id)
    if (!obj || obj.msg !== msg) {
      obj?.node.remove()
      const node = el('div', puffLayer, 'mangaPuff')
      node.innerHTML = '<svg viewBox="0 0 192 84" width="192" height="84" fill="#fffdf4" stroke="#213245" stroke-width="2.4" stroke-linejoin="round"><path d="M25 63C3 63 0 40 15 31C11 16 32 7 46 14C53 0 78 1 88 10C100 -1 124 2 130 13C147 3 167 12 168 25C190 24 196 53 176 59C174 73 154 79 140 71C131 85 108 84 97 75C87 83 65 82 57 72C45 80 27 76 25 63Z"/><path d="M18 49Q14 43 20 38M159 61Q165 61 168 55" fill="none" stroke-linecap="round" stroke-width="1.5"/></svg>'
      const label = el('span', node, '', excerpt(msg.text).join('\n'))
      const dots = [0, 1, 2].map(() => el('i', node))
      obj = {node, dots, msg};
      puffCache.set(l.id, obj)
    }
    let found = false
    for (const [dx, dy] of [[0, 0], [-100, 0], [100, 0], [0, 90], [-140, 75], [140, 75], [-162, -70], [162, -70]]) {
      const left = Math.min(w - 197, Math.max(5, x - 96 + dx)), top = Math.round(y - 114 - dy), right = left + 192, bottom = top + 84
      if (top < 5 || bottom > h - 5 || rects.some(r => left < r.right + 3 && right > r.left - 3 && top < r.bottom + 6 && bottom > r.top - 6)) continue
      if (y < bottom && Math.abs(x - left - 96) < 113) continue
      const {node, dots} = obj
      node.style.transform = 'translate(' + Math.round(left) + 'px,' + top + 'px)'
      dots.forEach((dot, i) => {
        const f = [.14, .37, .64][i], d = [6, 10, 14][i]
        const wide = y < bottom
        const tx = wide ? (x < left ? 15 : 177) : Math.max(43, Math.min(149, x - left))
        dot.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + ((x - left) * (1 - f) + tx * f - d / 2 + Math.sin(i * 3) * 6) + 'px;top:' + ((y - top) * (1 - f) + (wide ? 45 : 78) * f - d / 2) + 'px;animation-delay:' + i * .35 + 's'
      })
      rects.push({left, right, top, bottom});
      puffHits.push({l, left, right, top, bottom});
      found = true;
      break
    }
    if (found) active.add(l.id)
    else {
      obj.node.style.transform = 'translate(' + (x - 96) + 'px,' + (y - 84) + 'px) scale(.18)'
      obj.node.classList.add('mini');
      active.add(l.id)
      puffHits.push({l, left: x - 19, right: x + 19, top: y - 27, bottom: y + 3})
    }
    obj.node.classList.toggle('mini', !found)
  }
  for (const [id, obj] of puffCache) if (!active.has(id)) {
    obj.node.remove();
    puffCache.delete(id)
  }
}

function frontage() {
  markers = []
  for (const btn of yardButtons) btn.hidden = true
  if (visit) {
    if (flight || !openLot || reveal !== 1 || !streamPanel.hidden) return
    const {w, h, oy} = viewportWall();
    const l = openLot, center = Math.max(66, w / 2 - l.d * s * .48)
    const py = Math.max(85, Math.min(h - 112, innerHeight / 2 + Y + ((l.a + l.b + l.d) * .53 + l.d * .28) * s))
    yardButtons.forEach((btn, i) => {
      const px = center + (i ? 31 : -31)
      btn.style.left = px + 'px';
      btn.style.top = py + 'px';
      btn.hidden = false
      markers.push({l, x: (px - innerWidth / 2 - X) / s, y: (py - innerHeight / 2 - Y) / s, kind: i ? 'wall' : 'mail'})
    })
  } else for (let l of plots) {
    const x = l.a - l.b - l.span / 2 - 14, y = (l.a + l.b + l.span * 1.5 + 14) * .53
    if (homes[l.id] != null && !overview) markers.push({l, x: x - 7, y: y - 10, kind: 'mail'}, {l, x: x + 7, y: y - 6, kind: 'wall'})
    if (homes[l.id] == null) markers.push({l, x: l.a - l.b, y: (l.a + l.b + l.span) * .53 - 8, kind: 'sale'})
  }
  markers.sort((a, b) => a.y - b.y)
  c.save()
  for (let {l, x, y, kind} of markers) {
    if (Math.abs(x * s + X) > innerWidth / 2 + 50 || Math.abs(y * s + Y) > innerHeight / 2 + 50) continue
    c.save()
    const factor = kind === 'sale' ? 1 : visit ? 1.65 / s : .44
    c.translate(x, y);
    c.scale(factor, factor);
    x = 0;
    y = 0
    const fill = (a, b, w, h, col) => {
      c.fillStyle = col;
      c.fillRect(x + a, y + b, w, h)
    }
    const label = (text, a, b, font, col) => {
      c.font = font + 'px Arial,sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = col;
      c.fillText(text, x + a, y + b)
    }

    function shape(color, ...points) {
      c.beginPath();
      for (let [a, b] of points) c.lineTo(x + a, y + b);
      c.closePath();
      c.fillStyle = color;
      c.fill()
    }
    const white = '#fff9e7', navy = '#16354a', red = '#be3030'
    if (kind === 'sale') {
      shape('#21392166', [-25, 22], [-21, 24], [-1, 19], [-7, 17])
      fill(-25, -19, 5, 41, white);
      fill(-21, -19, 1.5, 41, '#b4b9ad')
      shape(white, [-26, -19], [-22.5, -23], [-19, -19])
      fill(-29, -15, 55, 4, white);
      fill(-29, -11, 55, 1, '#939f98')
      for (let a of [-12, 18]) fill(a, -11, 1.5, 6, navy)
      fill(-18, -6, 44, 23, '#742222');
      fill(-18, -7, 44, 22, white);
      fill(-17, -6, 42, 20, red)
      label('Land', 4, -1, 'bold 10', white);
      label('for sale', 4, 9, 'bold 10', white)
    } else if (kind === 'mail') {
      shape('#20322165', [-4, 13], [0, 16], [13, 12], [9, 10])
      fill(-2, 1, 4, 13, '#965d36');
      fill(-2, 2, 2, 12, '#ecbb79')
      fill(-10, 4, 19, 2, '#e4bb82')
      shape('#133345', [-10, 4], [-10, -5], [-7, -9], [5, -9], [10, -5], [10, 4])
      shape('#417899', [-10, -4], [-7, -9], [5, -9], [9, -5])
      fill(-8, -4, 12, 7, white)
      shape('#7294a2', [-8, -4], [-2, 1], [4, -4]);
      shape(white, [-7, -4], [-2, -.5], [3, -4])
      fill(6, -13, 1.6, 12, '#f9c596');
      fill(6, -14, 7, 5, '#fc4935')
    } else {
      shape('#1a23285e', [-10, 13], [6, 14], [13, 11], [-2, 11])
      shape('#10191ee0', [-11, -12], [11, -12], [11, 6], [-1, 6], [-8, 12], [-7, 6], [-11, 6])
      label('Wall', 0, -6, 'bold 8', white)
      fill(-7, 0, 14, 1.5, '#b0f0d7');
      fill(-7, 3, 9, 1.1, '#b0f0d7')
    }
    if (visit && kind !== 'sale' && posts[(showing ? 'demo' : 'mine') + '-' + l.id + '-' + kind]?.length) {
      fill(-14, -12, 6, 6, white);
      fill(-13, -11, 4, 4, '#e6403b')
    }
    c.restore()
  }
  c.restore()
}

function signAt(u, v) {
  let best = null, dist = Infinity
  for (let m of markers) {
    if (m.kind !== 'sale' || visit) continue
    const dx = Math.abs(u - m.x), dy = Math.abs(v - m.y)
    if (dx > (m.kind === 'sale' ? 29 : 22) || dy > 22) continue
    let score = dx * dx + dy * dy
    if (score < dist) {
      best = m;
      dist = score
    }
  }
  return best
}
