// Chọn đối tượng, di chuyển bằng chuột, cảm ứng và bàn phím.

function pick(px, py) {
  if (visit) return
  const atWharf = wharfHit((px - innerWidth / 2 - X) / s, (py - innerHeight / 2 - Y) / s)
  if (monumentID === 10) {
    if (!atWharf) leavePlace();
    return
  }
  if (monumentID < 0 && atWharf) {
    harborView();
    return
  }
  const mon = houses.hidden ? null : cityHit((px - innerWidth / 2 - X) / s, (py - innerHeight / 2 - Y) / s)
  if (mon) {
    sound('tap');
    readPlace(mon.id);
    return
  }
  if (monumentID >= 0) {
    leavePlace();
    return
  }
  const puff = puffHits.find(r => px >= r.left && px <= r.right && py >= r.top && py <= r.bottom)
  if (puff) {
    if (overview) {
      normalView();
      X = puff.l.b - puff.l.a;
      Y = -(puff.l.pa + puff.l.pb + 135) * slope;
      constrain()
    }selectLot(puff.l);
    startVisit();
    return
  }
  if (overview) {
    X = (innerWidth / 2 + X - px) / s;
    Y = (innerHeight / 2 + Y - py) / s
    normalView();
    constrain();
    render();
    return
  }
  let u = (px - innerWidth / 2 - X) / s, v = (py - innerHeight / 2 - Y) / (.53 * s), x = (v + u) / 2, y = (v - u) / 2
  const sign = houses.hidden ? null : signAt(u, v * .53)
  if (sign) {
    sound('tap')
    selectLot(sign.l)
    return
  }
  const target = hitHome(u,v*slope) || plots.find(l => x >= l.pa && x <= l.pa + 135 && y >= l.pb && y <= l.pb + 135)
  if (target) sound(homes[target.id] != null ? 'house' : 'tap')
  selectLot(target)
}

let drag = null, finger = null
function startDrag(id, x, y) {
  return {id, x, y, moved: false, edge: atTop()}
}

function pan(d, x, y) {
  if (monumentID >= 0) {
    if (Math.hypot(x - d.x, y - d.y) > 6) d.moved = true;
    return
  }
  if (visit) return
  const dx = x - d.x, dy = y - d.y
  if (!d.moved && Math.hypot(dx, dy) < 6) return
  if (overview === 'district') {
    const u = (innerWidth / 2 + X - d.x) / s, v = (innerHeight / 2 + Y - d.y) / s
    normalView();
    X = u + d.x - innerWidth / 2;
    Y = v + d.y - innerHeight / 2
  }
  d.moved = true;
  X += dx;
  Y += dy;
  constrain();
  d.x = x;
  d.y = y;
  render()
}

function consume(e) {
  if (e.cancelable) e.preventDefault()
}
// Keep the world point beneath the pointer fixed. Do not interfere with visits or place cameras.
let streetPinch=0
function streetZoom(x,y,factor){
  if(!transit || visit || monumentID>=0 || !bounds)return
  const old=s, zoom=Math.min(9,Math.max(Math.min((innerWidth-22)/5180,(innerHeight-128)/2690),s*factor))
  const a=x-innerWidth/2,b=y-innerHeight/2
  normalView()
  s=zoom
  X=a+(X-a)*s/old
  Y=b+(Y-b)*s/old
  constrain()
  render()
}
for (const surface of [ground, houses]) {
  surface.addEventListener('wheel',e=>{
    if(!transit||e.ctrlKey||e.metaKey||visit||monumentID>=0)return
    consume(e)
    streetZoom(e.clientX,e.clientY,Math.exp(-Math.max(-180,Math.min(180,e.deltaY))*.0025))
  },{passive:false})
  surface.addEventListener('touchstart', e => {
    drag = null
    streetPinch=0
    if (e.touches.length !== 1) {
      finger = null;
      consume(e);
      return
    }
    let t = e.touches[0]
    finger = startDrag(t.identifier, t.clientX, t.clientY)
    if (!finger.edge) consume(e)
  }, {passive: false})
  surface.addEventListener('touchmove', e => {
    if (e.touches.length===2 && transit) {
      const [a,b]=e.touches, length=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)
      if(streetPinch && length>0)streetZoom((a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2,length/streetPinch)
      streetPinch=length
    }
    if (e.touches.length !== 1) {
      finger = null;
      consume(e);
      return
    }
    const t = e.touches[0], d = finger
    if (!d || t.identifier !== d.id || d.native) return
    const dx = t.clientX - d.x, dy = t.clientY - d.y
    // Only a fresh downward gesture at the northern edge can leave the map.
    if (d.edge && !d.moved && dy > Math.abs(dx) && dy > 0) {
      if (dy >= 6) d.native = true
      return
    }
    consume(e);
    pan(d, t.clientX, t.clientY)
  }, {passive: false})
  surface.addEventListener('touchend', e => {
    const d = finger;
    finger = null
    if (!d || d.native || e.touches.length) return
    consume(e)
    const t = e.changedTouches[0]
    if (t && t.identifier === d.id && !d.moved && Math.hypot(t.clientX - d.x, t.clientY - d.y) < 6) pick(t.clientX, t.clientY)
  }, {passive: false})
  surface.addEventListener('touchcancel', () => finger = null)
}
onpointerdown = e => {
  if (e.pointerType === 'touch' || finger || e.button !== 0) return
  if (e.target === houses || e.target === ground) {
    drag = startDrag(e.pointerId, e.clientX, e.clientY)
    e.target.setPointerCapture?.(e.pointerId)
  }
}
onpointermove = e => {
  if (drag && e.pointerId === drag.id) {
    pan(drag, e.clientX, e.clientY);
    return
  }
  if (e.pointerType === 'mouse' && e.target === houses && !visit) {
    const a = (e.clientX - innerWidth / 2 - X) / s, b = (e.clientY - innerHeight / 2 - Y) / s
    const hit = monumentID !== 10 && (cityHit(a, b) || wharfHit(a, b))
    houses.style.cursor = hit ? 'pointer' : monumentID < 0 ? 'grab' : 'zoom-out'
  }
}
onpointerup = e => {
  if (!drag || drag.id !== e.pointerId) return
  if (!drag.moved) pick(e.clientX, e.clientY)
  drag = null
}
onpointercancel = e => {
  if (drag?.id === e.pointerId) drag = null
}
onblur = () => {
  drag = finger = null
}
onkeydown = e => {
  if (monumentID >= 0) {
    if (e.key === 'Escape') leavePlace();
    else if (e.key === 'ArrowLeft') changePlace(-1);
    else if (e.key === 'ArrowRight') changePlace(1);
    return
  }if (social.open) return;
  if (e.key === 'Escape' && streamPanel.contains(e.target) && e.target.matches('textarea,input')) {
    e.target.blur();
    return
  }if (document.querySelector('dialog[open]')) return
  if (e.key === 'Escape') visit ? leaveVisit() : selectLot(null)
}
onwheel = e => {
  if (e.ctrlKey || e.metaKey) e.preventDefault()
}

function toggle(btn, el) {
  if (el === traffic) {
    carsOn = !carsOn;
    btn.setAttribute('aria-pressed', carsOn);
    return
  }if (el === houses && openLot) selectLot(null);
  el.hidden = !el.hidden;
  if (el === houses && gpu) gpuCanvas.hidden = el.hidden;
  render();
  if (el === ground) traffic.style.visibility = el.hidden ? 'hidden' : 'visible';
  btn.setAttribute('aria-pressed', !el.hidden)
}

function saveLayer(el) {
  if (localPreview) {
    hint.hidden = false
    hint.textContent = "Để xuất PNG, hãy mở web qua localhost hoặc đường dẫn trang web."
    return
  }
  let src = el
  if (gpu && el === houses) {
    src = document.createElement('canvas');
    src.width = el.width;
    src.height = el.height
    gpu.app.render()
    const ctx = src.getContext('2d')
    ctx.drawImage(gpuCanvas, 0, 0);
    ctx.drawImage(el, 0, 0)
  }
  const a = document.createElement('a');
  a.download = el.id + '.png';
  a.href = src.toDataURL();
  a.click()
}
