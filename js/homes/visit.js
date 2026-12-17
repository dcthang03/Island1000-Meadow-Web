// Đưa camera đến nhà, mở Wall và chuyển tầng.

let visit = null, flight = null, reveal = 0
const enterBtn = document.getElementById('enterBtn'), tourName = document.getElementById('tourName')

// Frame the actual sprite and its lot at the original map angle.
function destination(l) {
  const w = innerWidth, h = innerHeight
  if (level === 0) {
    const [top, bottom] = houseModels[l.n][homes[l.id]].frame, scale = l.span / l.d
    const wall = visit.wall, portrait = w < 700 && w <= h || w / h < .93
    const width = wall ? (portrait ? w * 1.42 : w * .84) : w - 32
    const height = wall ? (portrait ? h * .62 : h * .88) : h - 165
    const zoom = Math.max(1.08, Math.min(12, width / (2 * l.span), Math.max(116, height) / ((bottom - top) * scale)))
    const ox = wall && !portrait ? -Math.min(w * .105, h * .132) : 0
    const houseY = wall ? (portrait ? Math.max(68, h * .098) : Math.max(49, h * .088)) + (bottom - top) * scale * zoom / 2 : h / 2 - 6
    const cy = (l.a + l.b + l.d - l.span) * .53 + (top + bottom) * scale / 2
    return {s: zoom, x: ox - (l.a - l.b) * zoom, y: houseY - h / 2 - cy * zoom}
  }
  const lift = (level - 1) * storey
  const zoom = Math.max(1, Math.min((w - 26) / (2 * l.d), Math.max(140, h - 136) / (1.28 * l.d + lift * 1.18), 12))
  return {s: zoom, x: -(l.a - l.b) * zoom, y: -((l.a + l.b + l.d) * .53 - l.d * .08 - lift * .59) * zoom}
}
const reducedVisit = matchMedia('(prefers-reduced-motion:reduce)')
function startVisit() {
  if (visit || !selected || homes[selected.id] == null || jobs.has(jobKey(selected.id))) return
  sound('house')
  const l = {...selected, a: selected.pa + (135 - selected.d) / 2, b: selected.pb + (135 - selected.d) / 2}
  visit = {lot: l, back: {x: X, y: Y, s}, hidden: ground.hidden, wall: true}
  ground.hidden = false;
  traffic.style.visibility = 'visible'
  requestHD(l);
  openLot = l;
  level = 0;
  panel.hidden = true;
  hint.hidden = true
  tourName.textContent = names[l.n][homes[l.id]] + ' · #' + l.id
  document.documentElement.classList.add('visiting', 'wallOn')
  viewFloor(0);
  startWall()
  flight = {from: visit.back, to: destination(l), time: performance.now(), exit: false}
}

function leaveVisit() {
  if (!visit || flight?.exit) return
  sound('tap')
  hideWall()
  document.documentElement.classList.add('wallOn')
  flight = {from: {x: X, y: Y, s}, to: visit.back, time: performance.now(), exit: true, opacity: reveal}
}

function finishCamera(f) {
  X = f.to.x;
  Y = f.to.y;
  s = f.to.s;
  flight = null
  if (f.exit) {
    hdLights = null;
    ground.hidden = visit.hidden;
    traffic.style.visibility = ground.hidden ? 'hidden' : 'visible'
    if (mobileApple) {
      hdImage = null;
      hdId = null
    }
    visit = openLot = selected = null;
    reveal = 0;
    level = 1;
    constrain()
    document.documentElement.classList.remove('visiting', 'wallOn')
  } else {
    reveal = 1
    document.documentElement.classList.toggle('wallOn', visit.wall)
    wallToggle.hidden = visit.wall
    if (visit.wall) {
      streamPanel.hidden = porchTools.hidden = false
      keyboardFit();
      updateTrack()
    }
  }
}

function moveCamera(now) {
  if (!flight) return
  const f = flight, elapsed = reducedVisit.matches ? 3000 : Math.max(0, now - f.time)
  const t = Math.min(1, elapsed / (f.lift ? 320 : f.exit ? 565 : 840)), k = glide(t)
  s = f.from.s * Math.pow(f.to.s / f.from.s, k)
  const weight = Math.abs(f.to.s - f.from.s) < .0001 ? k : (s - f.from.s) / (f.to.s - f.from.s)
  X = f.from.x * (1 - weight) + f.to.x * weight
  Y = f.from.y * (1 - weight) + f.to.y * weight
  if (!f.lift) reveal = f.exit ? f.opacity * (1 - glide(t / .25)) : k
  if (t === 1) finishCamera(f)
  draw()
}

function viewFloor(f) {
  if (!openLot || flight?.exit) return
  const changed = level !== f
  level = f
  if (changed) {
    const to = destination(openLot)
    if (flight && !flight.lift) flight.to = to
    else flight = {lift: true, time: performance.now(), from: {x: X, y: Y, s}, to}
  }
  const l = openLot, m = homes[l.id], p = plan(l.n, m), save = c
  levels.replaceChildren()
  for (let slot = 0; slot <= p.count; slot++) {
    const i = slot === 0 ? 0 : p.count - slot + 1
    const b = document.createElement('button')
    b.textContent = i === 0 ? 'Full' : 'T' + i;
    b.setAttribute('aria-pressed', i === level);
    b.onclick = () => {
      sound('tap');
      viewFloor(i)
    }
    levels.append(b)
  }

  render()
}
