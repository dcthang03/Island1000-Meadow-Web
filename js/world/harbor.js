// Thương cảng, lịch trình tàu, phản chiếu và âm thanh chuông.

// The customs quay and the packets have the same world projection as the town.
const wharfU = -1484, wharfV = 476 * .53
// Orthographic camera frame shared by both lighting passes and the picking mask.
const quayBox = {x: wharfU - 424, y: wharfV - 269, width: 840, height: 500}
let dockMask = null
const berthCard = document.getElementById('berthCard')
const sailingState = document.getElementById('sailingState')
const castOff = document.getElementById('castOff')
const portArt = []
// Đèn theo tàu ở trên lớp màu trời. Chỉ vẽ lại vùng nhỏ này khi đổi góc.
const packetLamps = document.createElement('canvas')
packetLamps.width = 576
packetLamps.height = 480
packetLamps.hidden = true
Object.assign(packetLamps.style, {pointerEvents: 'none', left: '0', top: '0', transformOrigin: '0 0'})
document.getElementById('skyLight').after(packetLamps)
let litFrame = -1
function portPlate(i) {
  return portArt[i] ??= loadPlate(i < 5 ? wharfFiles[i] : shipLightFiles[i - 5])
}
let runTime = 0, underway = false, held = false, lastBell = '', lastFraming = -1
function harborView() {
  if (visit) return
  if (monumentID < 0) {
    previousScene = {overview, X, Y, s, hideHomes: houses.hidden, hideLand: ground.hidden, tip: !hint.hidden}
    sound('house')
  }
  if (ground.hidden) toggle(document.querySelectorAll('nav button')[0], ground)
  monumentID = 10
  document.getElementById('museum').hidden = true
  berthCard.hidden = false;
  document.body.classList.add('exploring')
  selectLot(null);
  normalView()
  frameHarbor(true);
  updateBerth();
  render()
}

function glide(x) {
  x = Math.min(1, Math.max(0, x));
  return x * x * (3 - 2 * x)
}

function frameHarbor(force) {
  const k = glide((runTime - .1) / 6.4) * glide((24 - runTime) / 6)
  if (!force && Math.abs(k - lastFraming) < .004 && k !== 0 && k !== 1) return
  if (!force && k === lastFraming) return
  lastFraming = k
  const top = innerHeight < 500 ? 42 : 60, base = berthCard.offsetHeight + (innerHeight < 500 ? 10 : 32)
  const available = innerHeight - top - base
  const z = Math.min(2.23, (innerWidth - 22) / 707, available / 409)
  const far = Math.min(1.18, (innerWidth - 20) / 1320, available / 846)
  s = Math.max(.17, z + (far - z) * k)
  X = (1480 + k * 406) * s
  Y = -(240 + 210 * k) * s + (top - base) / 2
  render()
}

function sailingBell() {
  try {
    if (muted || !audioCtx) return
    const t = audioCtx.currentTime
    for (let i = 0; i < 4; i++) {
      let n = audioCtx.createOscillator(), g = audioCtx.createGain()
      n.type = 'sine';
      n.frequency.value = [147, 220.5, 294, 370][i]
      g.gain.setValueAtTime(.0001, t);
      g.gain.exponentialRampToValueAtTime([.054, .04, .025, .014][i], t + .13)
      g.gain.exponentialRampToValueAtTime(.0001, t + 1.22)
      n.connect(g);
      g.connect(audioCtx.destination);
      n.start(t);
      n.stop(t + 1.3)
    }
  } catch {}
}

function sailPacket() {
  if (!underway) {
    sound('tap');
    sailingBell();
    // Nạp trước hai hướng còn lại trong lúc tàu lùi.
    portPlate(3)
    portPlate(4)
    if (phase >= 2 && useBlenderHouses) {
      portPlate(6)
      portPlate(7)
    }
    runTime = 0;
    underway = true;
    held = false
  } else {
    held = !held;
    sound('tap')
  }
  updateBerth()
}

function updateBerth() {
  const status = !underway ? 'Tàu đang neo tại bến' : held ? 'Đã tạm dừng' : runTime < 4.8 ? 'Đang lùi khỏi cầu tàu' : runTime < 8 ? 'Đang quay đầu trong vịnh' : runTime < 15.2 ? 'Đang ra khơi' : runTime < 20.3 ? 'Đang trở về cảng' : 'Đang cập bến'
  if (status === lastBell) return
  lastBell = status;
  sailingState.textContent = status;
  berthCard.classList.toggle('moving', underway)
  castOff.textContent = !underway ? 'Rời bến' : held ? 'Đi tiếp' : 'Tạm dừng'
}

function shipPose(t) {
  let a = -460, b = 1154, angle = 0, speed = 0
  if (t > 0 && t < 4.8) {
    b += 239 * glide(t / 4.8);
    speed = -Math.sin(Math.PI * t / 4.8) * .48
  } else if (t >= 4.8 && t < 8) {
    let k = (t - 4.8) / 3.2
    angle = Math.PI * glide(k)
    a += 19 * Math.sin(angle);
    b = 1393 + 17 * Math.sin(2 * angle)
  } else if (t >= 8 && t < 15.2) {
    angle = Math.PI
    const k = (t - 8) / 7.2
    b = 1393 + 1160 * k * k * (2 - k);
    speed = Math.min(1, 3 * k)
  } else if (t >= 15.2) {
    const k = Math.max(0, (24.6 - t) / 9.4)
    b = 1154 + 1399 * k * k * (2 - k);
    speed = Math.min(1, 3 * k)
  }
  return {a, b, u: a - b, v: (a + b) * .53, angle, speed}
}

function wharfHit(u, v) {
  if (ground.hidden) return false
  const ship = shipPose(runTime)
  if (Math.hypot(u - ship.u, (v - ship.v + 23) * 1.43) < 77) return true
  const {x, y, width, height} = quayBox
  const i = Math.floor(u - x), j = Math.floor(v - y)
  if (i < 0 || i >= width || j < 0 || j >= height || !portArt[0].naturalWidth) return false
  if (localPreview) return i > width * .19 && i < width * .81 && j > height * .25 && j < height * .83
  if (!dockMask) {
    const el = document.createElement('canvas');
    el.width = width;
    el.height = height
    const g = el.getContext('2d', {willReadFrequently: true})
    g.drawImage(portArt[0], 0, 0, width, height)
    dockMask = g.getImageData(0, 0, width, height).data
  }
  return dockMask[(j * width + i) * 4 + 3] > 42
}

function paintQuay(g, plate) {
  const q = quayBox
  if (plate.naturalWidth) g.drawImage(plate, q.x, q.y, q.width, q.height)
}

function commercialQuay() {
  if (!visibleAt(wharfU, wharfV, 408)) return
  const ox = -504, oy = 980
  for (let j = 1; j <= 6; j++) {
    rect(ox + 206, oy - 119, 2 + j * 1.91, 190, '#18332209')
  }
  for (let i = 0; i < 4; i++) {
    const d = 2 + 4 * i
    rect(ox - 208 - d * .24, oy + 51, 416 + d * .66, 27 + d * .59, '#0a383c20')
    rect(ox - 35 - d * .49, oy + 75, 50 + d, 181 + d * .76, '#06293629')
    rect(ox - 173 - d * .49, oy + 75, 34 + d, 84 + d * .81, '#06293628')
  }
  for (let i = 0; i < 22; i++) {
    const x = ox - 203 + i * 19
    if ((x > ox + 16 || x < ox - 52) && (x < ox - 190 || x > ox - 140)) rect(x, oy + 77, 13, 4 + (i % 3) * 5, '#1655572c')
  }
  paintQuay(c, portArt[0])
}

function quayLights(g, halo) {
  if (!visibleAt(wharfU, wharfV, 408) || !portPlate(1).naturalWidth) return
  g.save()
  g.globalAlpha = phase === 2 ? .95 : .30
  paintQuay(g, portArt[1])
  for (const [x, y, z] of [[-202, -69, 10], [202, -68, 10], [-202, 68, 10], [202, 68, 10], [-167, -155, 9], [-27, -251, 9], [-28, -100, 9], [90, -65, 10], [-89, -65, 10], [-106, 69, 10], [106, 69, 10]]) {
    const u = wharfU + x + y, v = wharfV + .53 * (x - y) - (useBlenderHouses ? 7.91 * 1.06 : z * 1.2)
    halo(u, v, 29, 15, .53);
    halo(u, v - 20, 11, 11, .84)
    g.fillStyle = '#fff0bc';
    g.beginPath();
    g.arc(u, v - 20, 1.27, 0, 7);
    g.fill()
  }
  halo(wharfU - 17, wharfV - 90, 16, 16, .22)
  g.restore()
}

function reflections(ms) {
  if (!visibleAt(wharfU, wharfV, 405)) return
  const t = ms / 1000
  c.fillStyle = '#d3f7f2'
  for (let i = 0; i < 100; i++) {
    const rim = i % 2 ? 15 : -37
    const a = rim + (i % 2 ? 1 : -1) * (1 + i % 7 * .86) + Math.sin(t + i * .5), b = 82 + (i * 53) % 177
    const q = (Math.cos(i * 9 + t * 2) + 1) / 2
    c.globalAlpha = .09 + .26 * q
    c.fillRect(wharfU + a - b, wharfV + .53 * (a + b), 1 + q * 5, .86)
  }
  c.globalAlpha = 1
}

function packet(ms) {
  const {u, v, angle, speed} = shipPose(runTime)
  if (!visibleAt(u, v, 202) || u <= -2900) {
    packetLamps.hidden = true
    return
  }
  const opacity = glide((u + 2900) / 185)
  const time = ms * .001
  const frame = Math.round(angle * 48 / Math.PI)
  const bearing = useBlenderHouses ? frame * Math.PI / 48 : angle
  const cos = Math.cos(bearing), sin = Math.sin(bearing)
  const loc = (x, y, z = 0) => {
    let a = x * cos + y * sin, b = x * sin - y * cos
    return [u + a - b, v + .53 * (a + b) - z * (useBlenderHouses ? 1.06 : 1.2)]
  }
  const index = frame === 0 ? 2 : frame === 48 ? 3 : 4
  const im = portPlate(index)
  const lamps = phase >= 2 && useBlenderHouses && portPlate(index + 3)
  packetLamps.hidden = !im.naturalWidth || !lamps.naturalWidth
  if (!im.naturalWidth) return
  c.save();
  c.globalAlpha = opacity
  const bob = Math.sin(time * 1.37) * .83 + .35 * Math.cos(time * .73)
  const tip = loc(0, 72), tail = loc(0, -73)
  c.fillStyle = '#0e3a4571';
  c.beginPath()
  for (const [x, y] of [[0, 88], [-17, 61], [-24, 7], [-19, -68], [-8, -84], [12, -82], [24, -50], [24, 19], [14, 70]]) {
    const a = loc(x, y);
    c.lineTo(a[0] + 6, a[1] + 6)
  }
  c.closePath();
  c.fill()
  c.strokeStyle = '#a4d5cb7a';
  c.lineWidth = 1.6
  c.beginPath();
  c.moveTo(...tip);
  c.lineTo(...loc(18, 49));
  c.lineTo(...loc(23, 6));
  c.lineTo(...loc(18, -62));
  c.lineTo(...tail);
  c.stroke()
  const q = Math.abs(speed)
  c.fillStyle = '#cdeee7'
  for (let i = 0; i < 64; i++) {
    const y = -73 + ((i * 11.27 + Math.sin(i + time) * 2) % 144), x = (i % 2 ? 1 : -1) * (23 - Math.pow(Math.abs(y) / 74, 3) * 8 + Math.sin(i * 3.2) * 2.5)
    const p = loc(x, y)
    c.globalAlpha = opacity * (.1 + (1 + Math.sin(i * 3.1 + time * 2)) * .13)
    c.fillRect(...p, 3 + Math.sin(i * 15.7) * 2, 1)
  }
  if (q > .01) {
    for (let i = 0; i < 138; i++) {
      const f = (time * 1.18 + i * .618) % 1, edge = i % 2 ? 1 : -1
      const a = (16 + f * 42 * q) * edge + 10 * Math.sin(i * 2.1), b = -Math.sign(speed) * (54 + f * 154 * q)
      const [x, y] = loc(a, b)
      c.globalAlpha = opacity * (.24 + .32 * Math.abs(Math.sin(i * .9))) * (1 - f) * q
      c.beginPath();
      c.ellipse(x, y, 1 + 4.5 * f, 1.3 + f, .1, 0, 7);
      c.fill()
    }
  }
  c.globalAlpha = opacity
  const left = u - 144, top = v - 165 + bob
  const crop = index === 4 ? [((frame - 1) % 8) * 288, Math.floor((frame - 1) / 8) * 240, 288, 240] : []
  c.drawImage(im, ...crop, left, top, 288, 240)
  if (!packetLamps.hidden) {
    if (litFrame !== frame) {
      const g = packetLamps.getContext('2d')
      g.clearRect(0, 0, 576, 480)
      g.shadowColor = '#ffbd67'
      g.shadowBlur = 6
      g.drawImage(lamps, ...crop, 0, 0, 576, 480)
      litFrame = frame
    }
    const {a, e, f} = c.getTransform()
    packetLamps.style.transform = `translate(${(e + left * a) / ratio}px, ${(f + top * a) / ratio}px) scale(${a / (2 * ratio)})`
    packetLamps.style.opacity = opacity * (phase === 2 ? 1 : .45)
  }
  if (!underway) {
    c.lineWidth = .76;
    c.strokeStyle = '#63472b'
    for (const k of [-1, 1]) {
      const [x, y] = useBlenderHouses ? loc(-13, 55 * k, 20.3) : loc(-16, 55 * k, 19)
      const a = loc(-36, 75 * k, useBlenderHouses ? 9.8 : 10)
      c.beginPath();
      c.moveTo(x, y + bob);
      c.quadraticCurveTo((x + a[0]) / 2, (y + a[1]) / 2 + 5, ...a);
      c.stroke()
    }
  }
  const [sx, sy] = loc(0, -6, useBlenderHouses ? 69.16 : 66)
  for (let j = 0; j < 17; j++) {
    const p = (time * (.29 + .07 * q) + j / 17) % 1
    const x = sx + (24 + q * 20) * p + Math.sin(j + .75 * time) * p * 7 - speed * p * 45 * (sin + cos)
    const y = sy + bob - p * 55 + Math.sin(j * 7.58) * 5 * p - speed * p * 26 * (sin - cos)
    const radius = 3 + p * 14
    c.fillStyle = j % 2 ? '#535558' : '#adb1ae';
    c.globalAlpha = opacity * (1 - p) * (.21 + .17 * q)
    c.beginPath();
    c.arc(x, y, radius, 0, 7);
    c.fill()
  }
  if (!useBlenderHouses && phase >= 2) for (const k of [-1, 1]) {
    const [x, y] = loc(19 * k, 15, 43)
    c.globalAlpha = opacity;
    c.fillStyle = '#ffdf78';
    c.shadowColor = '#ffe896';
    c.shadowBlur = 11
    c.beginPath();
    c.arc(x, y + bob, 3, 0, 7);
    c.fill()
  }
  c.restore()
}

function advanceShip(step) {
  if (!underway || held) return
  runTime += step
  if (runTime >= 24.6) {
    runTime = 0;
    underway = false
    if (monumentID === 10) sound('done')
  }
  if (monumentID === 10) {
    updateBerth();
    frameHarbor(false)
  }
}
