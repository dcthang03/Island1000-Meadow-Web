// Ghép các lớp nền, nhà, đèn và bảng thông báo.

let pending = false
function render() {
  if (!pending) {
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      draw()
    })
  }
}

function draw() {
  seed = 72
  let W = innerWidth, H = innerHeight
  ratio = Math.min(devicePixelRatio, mobileApple ? 1.5 : 2)
  for (let el of [ground, traffic, houses, fx]) {
    if (el.width !== Math.floor(W * ratio) || el.height !== Math.floor(H * ratio)) {
      el.width = W * ratio;
      el.height = H * ratio;
      el.style.width = W + 'px';
      el.style.height = H + 'px'
    }
    if (el === traffic || el === fx) continue
    c = el.getContext('2d');
    c.resetTransform();
    c.clearRect(0, 0, el.width, el.height)
    c.translate((W / 2 + X) * ratio, (H / 2 + Y) * ratio);
    c.scale(s * ratio, s * ratio)
  }
  pct.value = Math.round(s * 100) + '%'
  c = ground.getContext('2d')
  c.fillStyle = '#0f3851';
  c.fillRect(-7000, -7000, 14000, 14000)
  openSea(W, H);
  if (terrainReady) c.drawImage(terrain, -2800, -1650, 5600, 3100)
  oceanFade();
  scenery.length=0
  if(streetsReady())promenade()
  else if(!meadow)landscape()
  let objects = [], edges = new Map(), degree = new Map()
  plots = []
  if (!bounds) {
    bounds = [-2710, 2710, -1520, 1360];
    resetView(false);
    return draw()
  }
  for (const [x, y, a, b] of streets) {
    const from = x + ',' + y, to = a + ',' + b, v = x === a, length = a - x + b - y
    for (let name of [from, to]) degree.set(name, (degree.get(name) || 0) + 1)
    function strip(p, q, w, d, col) {
      if (length > 1000 && w > 150) {
        for (let i = 0; i < w; i += 120) rect(x + p + i, y + q, Math.min(w - i, 120.5), d, col);
        return
      }
      if (v) rect(x + q, y + p, d, w, col);
      else rect(x + p, y + q, w, d, col)
    }
    edges.set(from + '|' + to, {from, to, strip, length})
  }
  if(streetsReady())drawRoads(edges)
  else {
    pavement(edges, 12, '#c6bb97')
    pavement(edges, 10, '#666662')
    lanes()
    for (const {strip, length, from, to} of edges.values()) {
      for (let i = 24; i < length - 23; i += 13) strip(i, -.45, 5, .9, '#dcd9b699')
      for (let id of [from, to]) if (degree.get(id) >= 3) {
        for (let i = -8; i < 9; i += 3) strip(id === from ? 14 : length - 18, i, 4, 1.65, '#ddd9c9')
      }
    }
  }
  lookout();
  commons();
  if(streetsReady())streetside()
  else if(!meadow) lamps()
  for (const [pa, pb] of sites) {
    const id = plots.length + 1, t = rank[id] || 1, n = t < 3 ? 2 : 4, d = n * 27 - 2, span = side[t] * 27 - 2
    const offset = (135 - span) / 2, a = pa + offset, b = pb + offset, l = {a, b, n, d, id, pa, pb, span, t}
    plots.push(l);
    plotGarden(pa, pb, id, span)
    const active = !visit && selected?.id === id && !selected.kind
    if (active || showSites) rect(pa, pb, 135, 135, active ? '#ffce77aa' : '#ffefa729')
    if (homes[id] != null) {
      objects.push(l)
      if (!houses.hidden && visibleAt(a - b, (a + b) * .53, 230)) {
        c.save();
        c.translate(a - b, (a + b) * .53);
        c.scale(span / d, span / d);
        homeShade(0, 0, n, homes[id]);
        c.restore()
      }
      // Cổng co giãn theo Tier. Mặt cắt nội thất luôn dùng kích thước cơ sở.
      const custom = useBlenderHouses
      const insideHome = custom && openLot?.id === id && level > 0
      const gateScale = custom && !insideHome ? span / d : 1
      const gateX = (insideHome ? openLot.a : a) + 10 * gateScale
      const gateY = insideHome ? openLot.b + d : b + span
      const walkLength=pb+142-gateY
      rect(gateX, gateY-2, 7*gateScale, walkLength, '#cabc99')
      if(streetsReady()&&visibleAt(pa-pb,(pa+pb+135)*.53,193))meadow.pavementTile(c,gateX,gateY-2,7*gateScale,walkLength,1)
    }
    if (showSites || active) for (let q of [0, 134]) {
      rect(pa + q, pb, 1, 135, '#ffefb2');
      rect(pa, pb + q, 135, 1, '#ffefb2')
    }
  }
  commercialQuay()
  if(streetsReady())shoreTrees()
  if (!fleet.length) populate(edges)
  startSprites(W, H)
  c = houses.getContext('2d')
  objects.sort((l, r) => l.a + l.b + l.d - r.a - r.b - r.d)
  civicDraw()
  painted = objects
  for (let l of objects) if (!jobs.has(jobKey(l.id))) {
    if (openLot?.id !== l.id) model(l.a, l.b, l.n, homes[l.id], l.span / l.d)
  }
  if (openLot) {
    const l = openLot, m = homes[l.id]
    if (level === 0) {
      const offset = (l.d - l.span) / 2
      model(l.a + offset, l.b + offset, l.n, m, l.span / l.d, true)
    }
    else if (reveal > 0) {
      c.globalAlpha = reveal;
      inside(l.a, l.b, l.n, m, level)
    }
    if (level !== 0 && reveal < 1) {
      c.globalAlpha = 1 - reveal;
      model(l.a, l.b, l.n, m)
    }
    c.globalAlpha = 1
  }
  finishSprites()
  if (!ground.hidden) entrance()
  ambience(objects)
  streetSigns()
  if (!phase) monumentNames()
  else {
    const tmp = c;
    c = glowLayer.getContext('2d');
    c.save();
    c.setTransform(ground.getContext('2d').getTransform());
    monumentNames();
    c.restore();
    c = tmp
  }
  frontage()
  drawPuffs(objects)
  document.getElementById("bootNotice").hidden = true
}
