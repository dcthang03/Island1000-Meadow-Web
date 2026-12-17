// Quảng trường, vườn hoa, đài phun nước và sân vườn của từng lô.

function disk(x, y, r, color, h = r * .53) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, r, h, 0, 0, Math.PI * 2);
  c.fill()
}

function fountain(x, y, r) {
  if(streetsReady()){meadow.world(c,'fountain',x,y);return}
  const a = x - y, b = (x + y) * .53

  for (const [dy, m, col] of [[5, 1, '#867b63'], [1, 1, '#fff0cc'], [0, .88, '#98ada2'], [0, .82, '#469d9b'], [0, .61, '#67c7be'], [0, .31, '#c4e8cf'], [-4, .22, '#fcdfaa'], [-13, .17, '#e3c69c'], [-19, .25, '#f4e3bc']]) disk(a, b + dy, r * m, col)
  c.strokeStyle = '#eefdedac';
  c.lineWidth = 1.7
  for (let j = 0; j < 8; j++) {
    let p = Math.PI * j * .25
    c.beginPath();
    c.moveTo(a, b - 21);
    c.quadraticCurveTo(a + Math.cos(p) * r * .5, b - 48, a + Math.cos(p) * r * .65, b + Math.sin(p) * r * .33);
    c.stroke()
  }
}
let gardenLayer = null, gardenSun = -1
function commons() {
  if (!visibleAt(0, 0, 1030)) return
  if(meadow && !streetsReady())return
  if (!props[phase].naturalWidth) {
    parterre();
    return
  }
  if (gardenSun !== phase) {
    const old = c, k = mobileApple ? 1.25 : 1.8
    const art = gardenLayer || (gardenLayer = document.createElement('canvas'))
    art.width = 2080 * k;
    art.height = 1200 * k
    c = art.getContext('2d');
    c.scale(k, k);
    c.translate(1040, 600)
    try {
      gardensNearRoad.length=0
      collectingGarden=true
      parterre()
      collectingGarden=false
      const tile = document.createElement('canvas');
      tile.width = 344;
      tile.height = 192
      const q = tile.getContext('2d')
      let n = 1423;
      function r() {
        return (n = n * 16807 % 2147483647) / 2147483647
      }
      for (let i = 0; i < 3800; i++) {
        q.fillStyle = i % 2 ? '#4a2a0d19' : '#fcffe92e'
        q.fillRect(344 * r(), 192 * r(), 2 + r() * 4, 1.9)
      }
      for (let i = 0; i < 100; i++) {
        q.fillStyle = i % 2 ? '#062c1520' : '#ffe1af1a'
        q.beginPath();
        q.ellipse(344 * r(), 192 * r(), r() * 24, 4 * r(), 0, 0, 7);
        q.fill()
      }
      c.save();
      c.globalCompositeOperation = 'source-atop'
      c.scale(.5, .5);
      c.fillStyle = c.createPattern(tile, 'repeat');
      c.fillRect(-2080, -1200, 4160, 2400);
      c.restore()
      gardenSun = phase
    } finally {
      collectingGarden=false
      c = old
    }
  }
  c.drawImage(gardenLayer, -1040, -600, 2080, 1200)
}

function parkLamp(x, y) {
  if(streetsReady()){meadowObject('parkLamp',x,y);return}
  disk(x, y, 4, '#59472d')
  c.fillStyle = '#394131';
  c.fillRect(x - 1.2, y - 19, 2.4, 19)
  c.fillStyle = '#f8cb6d';
  c.fillRect(x - 2, y - 4, 4, 1.6)
  disk(x, y - 18, 3.9, '#7e5f3e')
  disk(x, y - 22, 3.3, '#fff6cc', 5)
  disk(x, y - 26, 4, '#315347')
  disk(x, y - 27, 2.4, '#dcb561')
}
const civicLightPosts = [];
let frontScenes = []
function gardenGlow(halo, g) {
  for (const [u, v] of civicLightPosts) {
    if (!visibleAt(u, v, 48)) continue
    halo(u, v, 24, 13, .34);
    halo(u, v - 22, 11, 10, .83)
    g.fillStyle = '#fff4cb';
    g.beginPath();
    g.ellipse(u, v - 22, 2, 3.2, 0, 0, 7);
    g.fill()
  }
  halo(-166, 88, 67, 36, .42)
}

function parterre() {
  let seed = 1237;
  frontScenes = []
  function r() {
    return (seed = seed * 16807 % 2147483647) / 2147483647
  }
  const paving = '#c1b399', edge = '#9b917b', path = '#cfbd9e', sand = '#d2c6ad'
  const queue = []
  civicLightPosts.length = 0
  const at = (x, y, fn) => {
    if (civic.some(l => Math.abs(x - l.x) < l.w / 2 + 1 && Math.abs(y - l.y) < l.h / 2 + 1)) return
    const u = x - y, v = (x + y) * .53
    const front = civic.some(l => Math.abs(u - l.u) < l.frameW / 2 + 12 && v > l.v && v < l.v + l.labelOffset + 47 &&
    ((x >= l.x + l.w / 2 && y >= l.y - l.h / 2 - 8) || (y >= l.y + l.h / 2 && x >= l.x - l.w / 2 - 8)))
    queue.push([v, () => fn(u, v), front])
  }

  function lamp(x, y) {
    civicLightPosts.push([x - y, (x + y) * .53]);
    at(x, y, (u, v) => {
      cast(u, v, 24, 2);
      parkLamp(u, v)
    })
  }

  let district=0
  function canopy(x, y, size = 1, j = -1) {
    const k = size * (.72 + r() * .5), t = j >= 0 ? j : Math.floor(6 * r())
    const key=['cypress','elm','laurel','plumeria','flame','juniper','lime','jacaranda','fan','cypress','pine'][district]
    const species=district===0?(j===4?'juniper':'cypress'):t%3?key:['laurel','lime','plumeria'][Math.floor(t/3)%3]
    at(x, y, (u, v) => {
      if(streetsReady()){
        if(clearStop(u,v))meadowObject(species,u,v,k*.79,species==='cypress'?41:30,10)
        return
      }
      cast(u, v, 42 * k, 12 * k);
      piece(t * 54 + 1, 2, 52, 49, u - 27 * k, v - 46 * k, k)
    })
  }

  function shrubs(x, y, w, h, flowers = false) {
    if(streetsReady()){
      const n=Math.max(1,Math.round(Math.max(Math.abs(w),Math.abs(h))/12))
      for(let i=0;i<n;i++)at(x+w*(i+.5)/n,y+h*(i+.5)/n,(u,v)=>meadowObject(flowers?'planter':'hedge',u,v,.82,5,4))
      return
    }
    const n = Math.floor(Math.max(w, h) / 4)
    const tone = ['#f1d39d', '#ffebbe', '#c8775b', '#f8ddd1'][Math.floor(r() * 4)]
    for (let i = 0; i <= n; i++) {
      const a = x + w * i / n + r() * 2, b = y + h * i / n + r() * 2, k = 3.5 + 2 * r(), col = r() < .58 ? '#719145' : '#657e35'
      at(a, b, (u, v) => {
        disk(u + 3, v + 1, k * 1.3, '#2e4c325e')
        disk(u, v - 2, k, '#365533', k * .86);
        disk(u - .9, v - 4, k * .9, col, k * .77)
        disk(u - 1.5, v - 5, k * .58, '#89a54f', k * .5)
        if (flowers && i % 2 === 0) {
          disk(u + 1, v - 6, 1.4, tone, 1.1);
          disk(u - 2, v - 4, 1, tone, .92)
        }
      })
    }
  }

  function walk(x, y, w, d, col = path, border = .95) {
    rect(x, y, w, d, edge)
    rect(x + border, y + border, w - 2 * border, d - 2 * border, col)
    if(streetsReady()){
      meadow.pavementTile(c,x+border,y+border,w-2*border,d-2*border,district===7?2:0)
      return
    }
    if (w > 30 && d > 30) {
      for (let j = 0; j < w * d / 135; j++) rect(x + 2 + r() * (w - 9), y + 2 + r() * (d - 7), 4 + r() * 2, 3, r() < .46 ? '#665a3920' : '#fff8dd39')
    }
  }

  function bench(x, y, swap) {
    if(streetsReady()){
      at(x,y,(u,v)=>meadowObject(swap?'benchY':'bench',u,v,1,6,5))
      return
    }
    at(x, y, () => {
      const plank = (p, q, w, h, z, d, col) => swap ? box(x + q, y + p, h, w, d, col, z) : box(x + p, y + q, w, h, d, col, z)
      for (let i of [-6, 6]) plank(i, -1, 1, 4, 0, 4, '#3d4c3c')
      plank(-8, -2, 17, 5, 4, 1.3, '#836244');
      plank(-8, -2, 17, 1, 5, 4, '#825d40')
    })
  }
  // Narrow pedestrian lanes and planting separate each institution from adjoining lots.
  for (let s of [-1, 1]) {
    for (let a of [-492, 264]) {
      walk(s * 252 - 6, a, 12, 228, paving)
      walk(a, s * 252 - 6, 228, 12, paving)
    }
  }
  for (const l of civic.slice(1)) {
    const {x, y, w, h, flip, id} = l
    district=id
    if(streetsReady()){
      const extra=['','bench','juniper','planter','flame','hedge','bin','rock','saltbush','cypress'][id]
      for(const side of [-1,1]){
        at(x+side*75,y+86,(u,v)=>meadowObject(extra,u,v,.73,7,5))
        at(x+side*72,y+74,(u,v)=>meadowObject(id===8?'plumeria':id===7?'rock':id===1?'planter':'bin',u,v,.79))
      }
    }
    const left = x - w / 2, back = y - h / 2
    walk(left - 4, back - 4, w + 8, h + 8, paving, 1.5)
    const apron = id === 5 ? 48 : 31
    if (flip) {
      walk(x + w / 2, y - apron * .5, 115 - w / 2, apron, sand)
      for (let sign of [-1, 1]) {
        lamp(x + w / 2 + 9, y + sign * (apron / 2 + 7))
        shrubs(x + w / 2 + 7, y + sign * (apron / 2 + 20), 0, sign * 25, true)
      }
    } else {
      walk(x - apron * .5, y + h / 2, apron, 115 - h / 2, sand)
      for (let sign of [-1, 1]) {
        lamp(x + sign * (apron / 2 + 8), y + h / 2 + 9)
        shrubs(x + sign * (apron / 2 + 20), y + h / 2 + 7, sign * 26, 0, true)
      }
    }
    // Evergreen rear boundary and groups of shade trees. Leave the entry clear.
    const strip = (a, b) => flip ? [x + b, y + a] : [x + a, y + b]
    for (let i = 0; i < 8; i++) canopy(...strip(-91 + 26 * i + r() * 5, -95 + r() * 14), .74 + r() * .6, i % 3 === 0 ? 2 : 3 + Math.floor(r() * 3))
    for (let side of [-1, 1]) {
      for (let j = 0; j < 4; j++) canopy(...strip((98 + r() * 7) * side, -68 + 39 * j + r() * 7), .78 + r() * .53)
      canopy(...strip(side * 90, 87), .85, 4)
      bench(...strip(side * 59, 95), flip)
    }
  }
  // Parliament courtyard, limestone paths and a modest central fountain
  district=0
  const hall = civic[0]
  walk(-hall.w / 2 - 9, -hall.h / 2 + hall.y - 9, hall.w + 18, hall.h + 18, paving)
  walk(-224, -225, 448, 12);
  walk(-224, 213, 448, 12)
  walk(-225, -213, 12, 426);
  walk(213, -213, 12, 426)
  walk(-141, -15, 379, 30, sand);
  walk(-239, -15, 106, 30, sand)
  walk(-16, -239, 32, 476, sand)
  walk(-112, 56, 224, 50, paving)
  walk(-79, 101, 158, 110, paving)
  for (let i of [-1, 1]) {
    walk(-211, i * 159 - 6, 422, 12)
    walk(i * 166 - 6, -210, 12, 420)
    for (let j of [-1, 1]) {
      for (let k = 0; k < 5; k++) {
        canopy(i * 195, j * (45 + k * 33), 1.12, 3 + k % 3)
        if (j < 0) canopy(i * (45 + k * 27), j * 187, 1.06, 4)
      }
      shrubs(i * 151, j * 32, 0, j * 97)
      shrubs(i * 91, j * 114, i * 43, 0, true)
      bench(i * 181, j * 73, true)
      lamp(i * 166, j * 29)
      lamp(i * 166, j * 167)
    }
    shrubs(i * 35, -125, i * 88, 0)
    shrubs(i * 95, 130, 0, 63)
    for (let j = 0; j < 4; j++) canopy(i * (113 + j * 22), 193, .77, 4)
    for (let j = 0; j < 3; j++) canopy(i * (117 + j * 13), 137, .61, 1)
    lamp(i * 60, 98);
    lamp(i * 65, 179)
    bench(i * 58, 132, true);
    bench(i * 58, 165, true)
  }
  for (let [k, col] of [[67, '#948b71'], [64, '#dbcfb1'], [60, '#ad9c82'], [55, '#cbbba2']]) disk(-159, 159 * .53, k, col)
  fountain(0, 159, 42)
  // Three small wooded parks, interrupted by footpaths and ponds
  function pocket(x, y, k) {
    district=[10,7,1][k]
    const P = (a, b) => [a - b, (a + b) * .53]
    const trail = (a, b, i, j) => {
      const p = P(x + a, y + b), q = P(x + i, y + j)
      c.beginPath();
      c.moveTo(...p)
      c.bezierCurveTo(p[0] + 52, p[1] + 51, q[0] - 91, q[1] - 15, ...q)
      c.lineCap = 'round'
      for (let [w, col] of [[11, '#7d8558'], [8.5, '#cabb98']]) {
        c.lineWidth = w;
        c.strokeStyle = col;
        c.stroke()
      }
    }
    trail(-100, -66, 101, 17)
    if (k !== 1) {
      for (let [size, col] of [[1, '#5b773d'], [.965, '#a9a36c'], [.925, '#bac29a'], [.883, '#6f9e89'], [.76, '#538d82'], [.59, '#50847e']]) {
        c.beginPath()
        for (let i = 0; i < 65; i++) {
          let a = 2 * Math.PI * i / 64, rad = size * (1 + .14 * Math.sin(3 * a + k) + .06 * Math.cos(7 * a))
          c.lineTo(...P(x - 28 + rad * 48 * Math.cos(a), y + 34 + rad * 62 * Math.sin(a)))
        }
        c.closePath();
        c.fillStyle = col;
        c.fill()
      }
      for (let i = 0; i < 44; i++) {
        const [u, v] = P(x - 28 + r() * 52 - 25, y + 34 + r() * 74 - 37)
        disk(u, v, 1.2 + 6 * r(), '#c4eee148', .69)
      }
    } else {
      for (let i = -2; i <= 2; i++) for (let j = 0; j < 3; j++) canopy(x - 41 + i * 24, y + 16 + j * 32, .8, 3 + (i + j + 3) % 3)
    }
    for (let j = 0; j < 78; j++) {
      const a = r() * 201 - 100, b = r() * 201 - 100
      if ((a + 28) ** 2 + (b - 34) ** 2 < 4800 || Math.abs(b - .42 * a + 23) < 16 || b > 82 && r() > .42) continue
      canopy(x + a, y + b, 1.03 + r() * .51)
    }
    for (let j = 0; j < 8; j++) canopy(x + 55 + r() * 41, y + 42 + r() * 43, .93)
    bench(x + 73, y + 19, false);
    bench(x - 65, y - 36, false)
  }
  pocket(-378, -378, 0);
  pocket(378, -378, 1);
  pocket(-378, 378, 2)
  for (let [, fn, front] of queue.sort((a, b) => a[0] - b[0])) {
    fn();
    if (front) frontScenes.push(fn)
  }
}

// Deterministic candidates per lot. Keep every unblocked tree in place on expansion.
const plantCache = new Map()
function lotPlants(l) {
  const key=l.id+'-'+(l.h?.variant||'empty')
  if(plantCache.has(key)) return plantCache.get(key)
  const p=l.h && plans[l.h.variant], w=plot.sideUnits
  const occupied=gardenReservations(l)
  let state=l.id*3737
  const rand=()=> (state=state*16807%2147483647)/2147483647
  const names=l.pa< -300&&l.pb>490?['palm','almond','fan','plumeria']:['plumeria','elm','lime','jacaranda','laurel','flame']
  const seeds=p?.extra ? lotPlants(plotAt(l.id,residence(p.core,l.h.style))) :
    [[.1,.095],[.5,.095],[.9,.095],[.12,.39],[.85,.52],[.14,.83],[.85,.83]].map(([a,b],i)=>{
      const name=i<4?names[(l.id*13+i*5)%names.length]:['saltbush','bougainvillea','hedge'][i-4]
      const tall=i<4, jitter=tall?.8:3
      return {i,x:l.pa+w*a+rand()*jitter,y:l.pb+w*b+rand()*jitter,name,k:tall?.63+rand()*.29:.82,r:tall?8:4}
    })
  const kept=[], displaced=[]
  function free(x,y,r) {
    // Tall crowns in the foreground cannot sit behind the façade layer.
    if (p && r>4 && (y>l.b+units*4 || (x>l.a && y>l.b)))return false
    if(x<l.pa+r || x>l.pa+w-r || y<l.pb+r || y>l.pb+w-r || !clearStop(x-y,(x+y)*slope))return false
    return !occupied.some(([a,b,d,h])=>x>a-r && x<a+d+r && y>b-r && y<b+h+r)
  }
  for (const t of seeds) {
    if(free(t.x,t.y,t.r))kept.push(t)
    else displaced.push(t)
  }
  for (const t of displaced) {
    const margin=t.r+1
    for(let j=0;j<64;j++){
      const reserve=t.r>4 && j<2
      const x=l.pa+(reserve?(j?.7:.3)*w+.4:margin+rand()*(w-2*margin))
      const y=l.pb+(reserve?w*.095+.3:margin+rand()*(w-2*margin))
      if(!free(x,y,t.r))continue
      if(kept.some(o=>Math.hypot(o.x-x,o.y-y)<o.r+t.r+1))continue
      kept.push({...t,x,y})
      break
    }
  }
  kept.sort((a,b)=>a.x+a.y-b.x-b.y)
  plantCache.set(key,kept)
  return kept
}

function plotGarden(l) {
  if (!visibleAt(l.pa-l.pb,(l.pa+l.pb+plot.sideUnits)*slope,plot.sideUnits+65)) return
  if(meadow && !streetsReady())return
  for (const {x,y,k,i,name} of lotPlants(l)) {
    const u=x-y,v=(x+y)*slope
    if(meadow) meadowObject(name,u,v,k,i<4?32:5,i<4?11:4)
    else if(i<4) {
      cast(u,v,39*k,13*k)
      piece((l.id+i)%6*54+1,2,52,49,u-27*k,v-46*k,k)
    }
  }
}
