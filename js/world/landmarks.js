// Quốc hội và chín công trình công cộng. Thông tin, vị trí và ảnh nằm trong data/landmarks.js.

const civic = landmarks.map(({name, field, detail, placement, bounds}, id) => {
  const [x, y, k, width, depth, flip] = placement

  const w = (flip ? depth : width) * k / Math.SQRT2, h = (flip ? width : depth) * k / Math.SQRT2
  const [left, top, right, bottom] = bounds
  return {
    name, field, detail, id, x, y, k, w, h, flip, kind: 'civic', u: x - y, v: (x + y) * .53,
    labelOffset: Math.round(bottom * k) + 14, frameW: (right - left) * k, frameH: (bottom - top) * k, frameY: (bottom + top) * k / 2
  }
})

const walkOrder = civic.slice().sort((a, b) => a.v - b.v)
let monumentID = -1, previousScene = null
const atlasDay = [], atlasEvening = []
function tileFor(id, evening = false) {
  const set = evening ? atlasEvening : atlasDay
  if (!set[id]) set[id] = loadPlate(evening ? landmarks[id].lights : landmarks[id].day)
  return set[id]
}

function paintPalace(g, l, evening = false) {
  const im = tileFor(l.id, evening), f = l.k
  if (im.naturalWidth) g.drawImage(im, l.u - 160 * f, l.v - 210 * f, 320 * f, 300 * f)
}

function readPlace(id) {
  if (id === 10) {
    harborView();
    return
  }
  const l = civic[id]
  if (!l || visit) return
  if (monumentID < 0) previousScene = {overview, X, Y, s, hideHomes: houses.hidden, hideLand: ground.hidden, tip: !hint.hidden}
  if (ground.hidden) toggle(document.querySelectorAll('nav button')[0], ground)
  monumentID = id
  if (houses.hidden) toggle(document.querySelectorAll('nav button')[1], houses)
  selectLot(null);
  normalView()
  const e = document.getElementById('museum')
  e.hidden = false;
  document.body.classList.add('exploring')
  document.getElementById('subject').textContent = id ? '0' + id + ' / 09   ·   ' + l.field : 'QUỐC HỘI   ·   MEADOW'
  document.getElementById('moname').textContent = l.name
  document.getElementById('monote').textContent = l.detail
  const span = innerHeight - e.offsetHeight - 98
  s = Math.max(.41, Math.min(2.55, (innerWidth - 28) / (l.frameW * 1.15), span / (l.frameH * 1.16)))
  X = -l.u * s;
  Y = -(l.v + l.frameY) * s - (e.offsetHeight - 26) / 2
  render()
}

function leavePlace(reset = true) {
  if (monumentID < 0) return
  monumentID = -1;
  berthCard.hidden = true;
  document.getElementById('museum').hidden = true
  document.body.classList.remove('exploring')
  if (reset && previousScene) {
    ;
    ({X, Y, s, overview} = previousScene)
    if (previousScene.hideLand) toggle(document.querySelectorAll('nav button')[0], ground)
    if (previousScene.hideHomes) toggle(document.querySelectorAll('nav button')[1], houses)
    hint.hidden = !previousScene.tip;
    constrain();
    render()
  }
  previousScene = null
}

function changePlace(k) {
  if (monumentID === 10) return;
  readPlace((monumentID + k + 10) % 10)
}

function cityHit(u, v) {
  if (overview !== true && s >= .56 && monumentID < 0) {
    const label = civic.find(l => Math.abs(u - l.u) < l.labelHalf && Math.abs(v - l.v - l.labelOffset + 4) < 14)
    if (label) return label
  }
  for (let i = walkOrder.length - 1; i >= 0; i--) {
    const p = walkOrder[i], dx = (u - p.u) / p.k, dy = (v - p.v) / p.k
    if (Math.abs(dx) < 150 && dy < 86 && dy > -180) {
      if (!p.mask && !localPreview) {
        const tex = tileFor(p.id)
        if (tex.naturalWidth) {
          const a = document.createElement('canvas');
          a.width = 320;
          a.height = 300
          const ctx = a.getContext('2d');
          ctx.drawImage(tex, 0, 0, 320, 300);
          p.mask = ctx.getImageData(0, 0, 320, 300).data
        }
      }
      if ((!p.mask && Math.abs(dx) < 75 && Math.abs(dy) < 40) || p.mask?.[(Math.floor(dx + 160) + 320 * Math.floor(dy + 210)) * 4 + 3] > 35 || Math.hypot(dx, dy) < 42) return p
    }
  }
}

function civicDraw() {
  for (const l of walkOrder) {
    if (!visibleAt(l.u, l.v, 285)) continue
    const {x, y, w, h, k} = l
    const dx = [.66, 1.12, .18, -1.16][phase], dy = [.24, -.24, .08, .22][phase]
    const levels = [43, 48, 72, 45, 50, 52, 51, 56, 54, 40]
    const length = levels[l.id] * k
    const corners = (a, b) => [[-a, -b], [a, -b], [a, b], [-a, b]].map(([a, b]) => [a - b, (a + b) * .53])
    const pts = corners(w / 2, h / 2).concat(corners(w * .39, h * .365).map(([x, y]) => [x + length * dx, y + length * dy]))
    if (l.id === 0) {
      for (const [z, r] of [[74, 29], [93, 24], [114, 8], [130, 5]]) {
        for (let i = 0; i < 18; i++) {
          const t = 2 * Math.PI * i / 18
          pts.push([k * (3.75 + z * dx + r * Math.cos(t)), k * (-1.99 + z * dy + .53 * r * Math.sin(t))])
        }
      }
    }
    pts.sort((a, b) => a[0] - b[0] || a[1] - b[1])
    function hull(points) {
      const p = []
      for (const q of points) {
        while (p.length > 1) {
          const a = p[p.length - 2], b = p[p.length - 1]
          if ((b[0] - a[0]) * (q[1] - a[1]) > (q[0] - a[0]) * (b[1] - a[1])) break
          p.pop()
        }
        p.push(q)
      }
      p.pop();
      return p
    }
    const shade = hull(pts).concat(hull(pts.reverse()))
    c.beginPath();
    for (const [a, b] of shade) c.lineTo(l.u + a, l.v + b)
    c.closePath();
    c.fillStyle = ['#1e321e53', '#39232f69', '#102e3033', '#282e4666'][phase];
    c.fill()
    rect(x - w / 2 - 2, y - h / 2 - 2, w + 6, h + 6, '#2430204c')
    paintPalace(c, l)
  }
  if (!ground.hidden && visibleAt(0, 0, 960)) for (let fn of frontScenes) fn()
}

function monumentNames() {
  if (visit || overview === true || s < .56 || monumentID >= 0 || houses.hidden) return
  for (const l of civic) {
    const u = l.u, v = l.v + l.labelOffset
    c.font = '600 ' + Math.max(13, 11.2 / s) + 'px system-ui';
    c.textAlign = 'center'
    const name = l.id ? l.field : 'Quốc hội', w = c.measureText(name).width + 22;
    l.labelHalf = w * .5
    c.beginPath()
    if (c.roundRect) c.roundRect(u - w / 2, v - 14, w, 21, 6);
    else c.rect(u - w / 2, v - 14, w, 21)
    c.fillStyle = l.id ? '#162c26c5' : '#3a2f1ed8';
    c.fill()
    c.fillStyle = '#fff1cd';
    c.fillText(name, u, v + 1)
  }
}
