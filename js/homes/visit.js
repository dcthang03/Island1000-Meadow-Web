// Đưa camera đến nhà, mở Wall và chuyển tầng.

let visit = null, flight = null, reveal = 0
const enterBtn = document.getElementById('enterBtn'), tourName = document.getElementById('tourName')

// Frame the actual sprite and its lot at the original map angle.
function destination(l) {
  const w=innerWidth, h=innerHeight
  const [left,top,right,bottom]=houseBounds(l)
  const portrait=w/h<.93, wall=visit.wall
  const width=wall ? w*(portrait?.94:.59) : w-44
  const height=wall ? (portrait?Math.min(380,h*.3)-74:h*.75) : h-182
  const zoom=Math.min(12,width/(right-left),Math.max(105,height)/(bottom-top))
  const ox=wall && !portrait ? -w*.17 : 0
  const oy=wall && portrait ? 60+zoom*(bottom-top)/2-h/2 : -8
  return {s:zoom,x:ox-(left+right)*zoom/2,y:oy-(top+bottom)*zoom/2}
}
const reducedVisit = matchMedia('(prefers-reduced-motion:reduce)')
function startVisit() {
  if (visit || !selected || homes[selected.id] == null || jobs.has(jobKey(selected.id))) return
  sound('house')
  const l = plotAt(selected.id,homes[selected.id])
  visit = {lot: l, back: {x: X, y: Y, s}, hidden: ground.hidden, wall: true}
  ground.hidden = false;
  traffic.style.visibility = 'visible'
  requestHD(l);
  openLot = l;
  level = 0;
  panel.hidden = true;
  hint.hidden = true
  tourName.textContent = homeName(l.h) + ' · #' + l.id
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
    floorImage = null
    level = 0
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
  const p = plans[openLot.h.variant]
  if (!Number.isInteger(f) || f<0 || f>p.floors.length) return
  const changed = level !== f
  floorImage = f ? loadPlate(houseFrame(openLot.h).floors[f-1]) : null
  level = f
  if (changed) {
    const to = destination(openLot)
    if (flight && !flight.lift) flight.to = to
    else flight = {lift: true, time: performance.now(), from: {x: X, y: Y, s}, to}
  }
  levels.replaceChildren()
  const labels = ['Ngoại thất','Trệt','Lầu 1'].slice(0,p.floors.length+1)
  labels.push('Mặt bằng')
  labels.forEach((label,i)=>{
    const b=document.createElement('button')
    b.textContent=label
    b.setAttribute('aria-pressed',i===level)
    b.onclick=()=>{
      sound('tap')
      if (i>p.floors.length) planDialog(openLot.h, Math.max(0,level-1))
      else viewFloor(i)
    }
    levels.append(b)
  })
  render()
}
