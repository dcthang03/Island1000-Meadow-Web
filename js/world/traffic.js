// Đường đi, vị trí và hình dáng các xe trên đảo.

let carsOn = true

const fleet = [], nodes = new Map(), traffic = document.getElementById('traffic')
let lastTime = 0
function populate(edges) {
  if(transit){
    fleet.push(...transit.fleet)
    requestAnimationFrame(animate)
    return
  }
  function node(id) {
    if (!nodes.has(id)) {
      let [x, y] = id.split(',').map(Number);
      nodes.set(id, {x, y, out: []})
    }
    return nodes.get(id)
  }

  function link(a, b) {
    let len = Math.hypot(b.x - a.x, b.y - a.y)
    a.out.push({a, b, len, u: (b.x - a.x) / len, v: (b.y - a.y) / len})
  }
  for (let {from, to} of edges.values()) {
    let a = node(from), b = node(to);
    link(a, b);
    link(b, a)
  }
  let lanes = [...nodes.values()].flatMap(n => n.out).filter(e => e.len === 168)
  function add(e, t) {
    let i = fleet.length
    fleet.push({e, t, kind: i % 5, col: ['#e4523d', '#f8be32', '#4e94bc', '#e4e6dc', '#378f84', '#ede2ca', '#5e748c'][i % 7], speed: 0, max: 24 + Math.random() * 13})
  }
  for (let i = 0; i < 32; i++) add(lanes.splice(Math.floor(Math.random() * lanes.length), 1)[0], 32 + Math.random() * 70)
  requestAnimationFrame(animate)
}

function advance(dt) {
  if(transit)return transit.advance(dt)
  for (let car of fleet) {
    let {e, t} = car, b = e.b, left = e.len - t
    if (e.a.owner === car && t > 25) e.a.owner = null
    let gap = Infinity
    for (let other of fleet) if (other.e === e && other.t > t) gap = Math.min(gap, other.t - t - 23)
    if (left < 50 && b.out.length > 1 && b.owner !== car) {
      if (!car.next) {
        let routes = b.out.filter(r => r.b !== e.a)
        car.next = routes[Math.floor(Math.random() * routes.length)]
      }
      if (!b.owner && left < 34 && !fleet.some(o => o.e === car.next && o.t < 52)) b.owner = car
      if (b.owner !== car) gap = Math.min(gap, left - 29)
    }
    let turnAhead = car.next && car.next.u * e.u + car.next.v * e.v === 0
    let turningOut = car.prev && car.prev.u * e.u + car.prev.v * e.v === 0
    let cap = car.max
    if (turnAhead) cap = Math.min(cap, 18 + Math.max(0, left - 16) * .8)
    if (turningOut && t < 15) cap = 18
    if (b.out.length === 1) cap = Math.min(cap, 12 + Math.max(0, left - 9))
    if (e.a.out.length === 1 && t < 9) cap = 12
    let target = Math.min(cap, Math.max(0, gap * 3))
    car.speed = Math.min(target, car.speed + dt * 26)
    car.t += car.speed * dt
    if (car.t >= e.len) {
      car.t -= e.len;
      car.prev = e;
      car.e = car.next || b.out[0];
      car.next = null
    }
  }
}

function pose(car) {
  if(transit)return {...car.p,car}
  let {e, t, next} = car, {u, v, a, b, len} = e
  let x = a.x + u * t - v * 5, y = a.y + v * t + u * 5
  // Keep the centre five units to the right of the road axis.
  // Quarter circles meet both lane centre lines tangentially.
  const reach = 15, start = t < reach, incoming = start ? car.prev : e, outgoing = start ? e : next
  if ((start || len - t < reach) && incoming && outgoing) {
    const A = incoming.u, B = incoming.v, C = outgoing.u, D = outgoing.v
    const sign = A * D - B * C, o = incoming.b
    if (sign) {
      const angle = (start ? reach + t : reach + t - len) * Math.PI / (4 * reach)
      const radius = reach - sign * 5
      u = A * Math.cos(angle) + C * Math.sin(angle)
      v = B * Math.cos(angle) + D * Math.sin(angle)
      x = o.x + reach * (C - A) + sign * radius * v
      y = o.y + reach * (D - B) - sign * radius * u
    }
  }
  // Semicircle on the unmarked end of the bridge.
  const half = 5 * Math.PI / 2
  if ((b.out.length === 1 && len - t <= half) || (a.out.length === 1 && t <= half)) {
    const end = b.out.length === 1 ? b : a
    const theta = (b === end ? half + t - len : half + t) / 5
    const A = -end.out[0].u, B = -end.out[0].v, P = 5 * Math.sin(theta) - half, Q = 5 * Math.cos(theta)
    x = end.x + A * P - B * Q;
    y = end.y + B * P + A * Q
    u = A * Math.cos(theta) + B * Math.sin(theta);
    v = B * Math.cos(theta) - A * Math.sin(theta)
  }
  return {x, y, u, v, car}
}

function automobile({x, y, u, v, car}) {
  const {kind, col} = car, L = [8, 8, 9, 10, 9][kind], side = u - v >= 0 ? 1 : -1, front = u + v >= 0 ? 1 : -1
  function point(a, b, z) {
    return [x + .66 * (u * a - v * b), y + .66 * (v * a + u * b), z * .66]
  }

  function face(color, ...pts) {
    poly(color, ...pts.map(p => point(...p)))
  }

  function block(a, b, w, z, h, color, roof = tone(color, 1.15)) {
    let q = side * w, p = front > 0 ? b : a
    face(tone(color, side > 0 ? .94 : .73), [a, q, z], [b, q, z], [b, q, h], [a, q, h])
    face(tone(color, front > 0 ? .72 : .59), [p, -w, z], [p, w, z], [p, w, h], [p, -w, h])
    face(roof, [a, -w, h], [a, w, h], [b, w, h], [b, -w, h])
  }
  face('#24353760', [-L, -4, 0], [L + 2, -4, 0], [L + 2, 4, 0], [-L, 4, 0])
  block(-L, L, 3.55, 1, 4.3, col)
  for (let a of [4 - L, L - 4]) block(a - 1.5, a + 1.5, 3.75, 0, 2.8, '#243238', '#354046')
  for (let b of [-2.4, 2.4]) {
    let p = L * front
    face(front > 0 ? '#fff8c0' : '#ff513a', [p, b - .8, 2.4], [p, b + .8, 2.4], [p, b + .8, 3.6], [p, b - .8, 3.6])
  }
  let a = [-5, -5, -8, -9, 1][kind], b = kind === 4 ? 6 : L - 3, h = [7.6, 7.6, 8.6, 10, 8][kind]
  block(a, b, 3.2, 4.3, h, '#29495b', col)
  block(a, b, 3.25, h - .7, h, col)
  block((a + b) / 2 - .4, (a + b) / 2 + .4, 3.23, 4.3, h - .6, col)
  if (kind === 1) block(-2, 1, 1.3, h, h + 1.4, '#393634', '#fff5bb')
  if (kind === 2) for (let j of [-2, 2]) face('#3b4c59', [-7, j, h + .1], [4, j, h + .1], [4, j + .45, h + .1], [-7, j + .45, h + .1])
  if (kind === 3) block(-9, 3, 3.5, 4.3, 10.3, col)
  if (kind === 4) block(-8, 0, 2.8, 4.3, 4.6, '#43555a', '#34464c')
}
