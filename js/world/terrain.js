// Địa hình, biển, hải đăng, đường bộ và cổng đảo.

let overview = false, s = 1, showSites = false, terrainReady = false
const terrain = new Image(), bridges = []

function lookout() {
  if (!visibleAt(1318, 695, 200)) return
  const u = 1317, v = u * .53
  if(streetsReady()){cast(u,v,116,31);meadow.stamp(c,'beacon',u,v);return}
  for (let [k, r, col] of [[3, 58, '#897451'], [0, 58, '#f4d8a7'], [0, 54, '#ad9069'], [0, 50, '#dfc992'], [0, 45, '#738448'], [0, 37, '#40633f'], [-1, 30, '#f8e9c9']]) disk(u, v + k, r, col)
  for (let i = 0; i < 18; i++) {
    if (i === 11 || i === 12) continue
    let a = i * Math.PI / 9
    const x = u + 49 * Math.cos(a), y = v + 26 * Math.sin(a)
    if (i % 3 === 0) parkLamp(x, y)
    else {
      disk(x, y, 6, '#4c712a', 5);
      disk(x - 1, y - 3, 5, '#7fa738', 5)
    }
  }
  for (let j = 0; j < 5; j++) disk(u, v - j * 2.6, 30 - j * 2, j % 2 ? '#ffefcf' : '#ab9a76')
  for (let j = 0; j < 80; j++) {
    const r = 20 - j * .122
    disk(u, v - 12 - j, r, j > 26 && j < 49 ? '#a13e30' : '#f4ebd7')
    disk(u + r * .33, v - 12 - j, r * .66, j > 26 && j < 49 ? '#852d25' : '#c9c1ac')
    disk(u + r * .52, v - 12 - j, r * .41, j > 26 && j < 49 ? '#743526' : '#aba492')
    disk(u - r * .38, v - 12 - j, r * .32, j > 26 && j < 49 ? '#d65f44' : '#fff3d6')
  }
  for (let dy of [22, 44, 68, 83]) {
    c.fillStyle = '#263e4a';
    c.fillRect(u - 6, v - dy, 4, 7)
  }
  for (let j = 0; j < 7; j++) disk(u, v - 91 - j, 14 + j * .95, j < 5 ? '#36453f' : '#102531')
  for (let j = 0; j < 19; j++) disk(u, v - 98 - j, 12, '#ffdb6d')
  for (let j of [-12, -7, 2, 10]) {
    c.fillStyle = '#493b2c';
    c.fillRect(u + j, v - 118, 2, 19)
  }
  for (let j = 0; j <= 17; j++) disk(u, v - 118 - j, 18 - j, j < 3 ? '#783321' : '#ba4930')
  disk(u, v - 137, 3, '#ffcc7a', 4)
}
let offshore = null
function openSea(w, h) {
  if (!terrainReady) return
  if (w / 2 + Math.abs(X) < 2800 * s && h / 2 + Math.abs(Y) < 1450 * s) return
  if (!offshore) {
    const t = offshore = document.createElement('canvas');
    t.width = 1100;
    t.height = 480
    let g = t.getContext('2d')
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      g.setTransform(1 - i * 2, 0, 0, 1 - j * 2, 1100 * i, 480 * j);
      g.drawImage(terrain, 0, 0, 550, 240, 0, 0, 550, 240)
    }
  }
  c.save();
  c.scale(1.8, 1.8);
  c.fillStyle = c.createPattern(offshore, 'repeat')
  c.fillRect((-w / 2 - X) / s / 1.8, (-h / 2 - Y) / s / 1.8, w / s / 1.8, h / s / 1.8)
  c.restore()
}

function oceanFade() {
  if (overview !== true || (innerWidth < 5320 * s && innerHeight < 2660 * s)) return
  c.save()
  for (let [x, y, w, h] of [[-2800, -1651, 5600, 122], [-2800, 1451, 5600, -94], [-2801, -1650, 114, 3100], [2801, -1650, -104, 3100]]) {
    let p = c.createLinearGradient(x, y, x + (Math.abs(w) < 200 ? w : 0), y + (Math.abs(h) < 200 ? h : 0))
    p.addColorStop(0, '#0f3851aa');
    p.addColorStop(1, '#0f385100');
    c.fillStyle = p
    c.fillRect(x, y, w, h);
    c.fillStyle = '#0f3851a3'
    if (Math.abs(w) < 200) c.fillRect(x - Math.sign(w) * 100, y, Math.sign(w) * 100, h)
    else c.fillRect(x, y - Math.sign(h) * 100, w, Math.sign(h) * 100)
  }
  c.restore()
}

function waterLight(ms) {
  if (!terrainReady) return
  const t = ms * .001
  for (let i = 0; i < waterPoints.length; i += 2) {
    const x = waterPoints[i], y = waterPoints[i + 1]
    if (Math.abs(x * s + X) > innerWidth / 2 + 20 * s || Math.abs(y * s + Y) > innerHeight / 2 + 6 * s) continue
    const ph = i * 15.27 + t * (.95 + (i % 13) * .047) + x * .018 + y * .07
    const k = .5 + .5 * Math.sin(ph), u = x + Math.sin(ph * .76) * 3, v = y + Math.cos(ph * .6) * 1.45
    const w = 2 + (i % 9 * .45) + k * 3
    c.fillStyle = '#102f60';
    c.globalAlpha = .04 + .085 * k
    c.fillRect(u - w, v + .85, 2 * w, .92)
    c.fillStyle = '#bceffa';
    c.globalAlpha = .075 + .29 * k * k
    c.fillRect(u - w, v, 2 * w, .8)
    c.fillStyle = '#f6ffff';
    c.globalAlpha = .42 * k * k * k
    c.fillRect(u - w * .46, v - .35, w * .81, .68)
    c.globalAlpha = .17 * k;
    c.fillRect(u - w * .2, v + 2, w * .73, .65)
  }
  c.globalAlpha = 1
}
const gateX = 1195
function gateView() {
  normalView();
  X = -gateX;
  Y = -gateX * .53 + 35;
  constrain();
  selectLot(null)
}

function entrance() {
  const a = gateX
  if (!visibleAt(a, a * .53, 165)) return
  if(streetsReady()){
    const dx=[.69,1.69,.32,-1.73][phase]*68,dy=[.16,-.24,.05,.14][phase]*68
    c.save()
    c.lineWidth=13;c.strokeStyle='#19312f4a'
    c.beginPath()
    for(const t of [-44,45]){
      c.moveTo(a-t,(a+t)*.53);c.lineTo(a-t+dx,(a+t)*.53+dy)
    }
    c.moveTo(a+44+dx,(a-44)*.53+dy);c.lineTo(a-45+dx,(a+45)*.53+dy);c.stroke()
    c.restore()
    meadow.stamp(c,'gate',a,a*.53)
  } else {
    for (const v of [-51, 38]) {
      box(a - 8, v - 1, 16, 16, 5, '#8d8069', 0, '#ded3af')
      box(a - 6, v + 1, 12, 12, 56, '#d7bb88', 5, '#ffe9ba')
      for (const z of [7, 12, 53, 59]) box(a - 7, v, 14, 14, 2, '#86795a', z, '#e5d6b7')
      box(a - 8, v - 1, 16, 16, 4, '#1c4941', 61, '#d4aa60')
      box(a - 5, v + 2, 10, 10, 3, '#23564e', 65, '#40645b')
      box(a - 2, v + 5, 4, 4, 6, '#e5a951', 68, '#fff5bf')
      box(a + 6, v + 4, 1, 6, 10, '#614830', 36)
      box(a + 7, v + 5, 2, 4, 7, '#ffe6a1', 37, '#88572e')
    }
  }
  c.save();
  c.transform(1, -.53, 0, 1, a + 5, a * .53 + 2.65)
  if(!streetsReady()){
    const band = new Path2D()
    band.arc(0, -63, 55, Math.PI, 2 * Math.PI)
    band.arc(0, -63, 34, 0, Math.PI, true);
    band.closePath()
    for (let k = 10; k >= 0; k--) {
      c.save();
      c.translate(-k, -1.06 * k);
      c.fillStyle = k === 10 ? '#ffdc87' : k === 9 ? '#c39240' : k ? '#36695c' : '#103f38';
      c.fill(band);
      c.restore()
    }
    for (const radius of [35, 53.8]) {
      c.beginPath();
      c.arc(0, -63, radius, Math.PI, 2 * Math.PI)
      c.strokeStyle = '#ffdb88';
      c.lineWidth = 1.7;
      c.stroke()
    }
  }
  c.fillStyle = phase >= 2 ? '#fff8d4' : '#fff3c6';
  c.font = 'bold 15px Georgia, serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle'
  const letters = Array.from('Island Vilage'), widths = letters.map(ch => c.measureText(ch).width + .65)
  let angle = -widths.reduce((a, b) => a + b, 0) / 89
  for (let i = 0; i < letters.length; i++) {
    c.save();
    c.translate(0, -63);
    c.rotate(angle + widths[i] / 89);
    c.fillText(letters[i], 0, -44);
    c.restore();
    angle += widths[i] / 44.5
  }
  for (const x of [-44.5, 44.5]) {
    c.save();
    c.translate(x, -71);
    c.rotate(Math.PI / 4);
    c.fillStyle = '#ffd57c';
    c.fillRect(-2, -2, 4, 4);
    c.restore()
  }
  c.restore()
}

const turns = new Map()
for (let [a, b, x, y] of streets) {
  for (let [u, v, dx, dy] of [[a, b, x - a, y - b], [x, y, a - x, b - y]]) {
    let key = u + ',' + v
    if (!turns.has(key)) turns.set(key, {u, v, h: [], k: []})
    let j = turns.get(key)
    if (dx) j.h.push(Math.sign(dx));
    else j.k.push(Math.sign(dy))
    j.bend = j.h.length === 1 && j.k.length === 1
  }
}

function pavement(edges, r, col) {
  for (let {strip, length, from, to} of edges.values()) {
    const a = turns.get(from).bend ? 14.5 : -r, b = turns.get(to).bend ? 14.5 : -r
    strip(a, -r, length - a - b, 2 * r, col)
  }
  for (const {u, v, h, k, bend} of turns.values()) {
    for (let dx of h) for (let dy of k) {
      const radius = bend ? 15 : 24
      function arc(dist) {
        return Array.from({length: 17}, (_, i) => {
          const a = i * Math.PI / 32
          return [u + dx * (radius - dist * Math.cos(a)), v + dy * (radius - dist * Math.sin(a))]
        })
      }
      if (bend) poly(col, ...arc(radius + r), ...arc(radius - r).reverse())
      else poly(col, [u + dx * (r - .65), v + dy * (r - .65)], [u + dx * (r - .65), v + dy * radius], ...arc(radius - r), [u + dx * radius, v + dy * (r - .65)])
    }
  }
}

const grove = []

const ridges = []
const poles = []
for (const [x, y, a, b] of streets) {
  let v = x === a, len = a - x + b - y
  for (let i = 36; i < len - 12; i += 84) {
    let u = x + (v ? 14 : i), w = y + (v ? i : 14)
    if (!(Math.abs(u + 504) < 212 && w > 850 && w <= 905)) poles.push([u - w, (u + w) * .53])
  }
}

function visibleAt(x, y, d) {
  return Math.abs(x * s + X) < innerWidth / 2 + d * s && Math.abs(y * s + Y) < innerHeight / 2 + d * s
}

function piece(ax, ay, w, h, x, y, k = 1) {
  const im = props[phase]
  if (im.naturalWidth) c.drawImage(im, ax * 3, ay * 3, w * 3, h * 3, x, y, w * k, h * k)
}

function cast(x, y, h, w) {
  const dx = [.38, 1.15, .19, -1.18][phase] * h, dy = [.16, -.18, .1, .1][phase] * h
  c.fillStyle = ['#102b2447', '#29162c66', '#0a10252b', '#25233d5c'][phase]
  c.beginPath();
  c.ellipse(x + dx * .48, y + dy * .48, Math.hypot(dx, dy) * .6 + w * .55, w * .54, Math.atan2(dy, dx), 0, 7);
  c.fill()
}

function landscape() {
  for (let [x, y, k, j] of ridges) if (!(x > 650 && Math.abs(y - .53 * x) < 152) && visibleAt(x, y, 155)) piece(j * 168, 60, 168, 124, x - 83 * k, y - 76 * k, k)
  for (let i = 0; i < grove.length; i++) {
    const [x, y, h, j] = grove[i]
    if ((x > 865 && Math.abs(y - .53 * x) < 39) || (Math.abs(x - gateX) < 94 && Math.abs(y - gateX * .53) < 96) || !visibleAt(x, y, 46)) continue
    const k = h / 40
    cast(x, y, h, h * .3)
    piece(54 * j + 1, 2, 52, 49, x - 27 * k, y - 46 * k, k)
  }
}

function lanes() {}

function lamps() {
  for (let [x, y] of poles) if (visibleAt(x, y, 32)) {
    cast(x, y, 21, 1.6);
    piece(372, 219, 21, 36, x - 8, y - 31)
  }
}
