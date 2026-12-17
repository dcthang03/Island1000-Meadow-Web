// Mặt bằng, tường, cửa sổ, cầu thang và nội thất từng tầng.

let openLot = null, level = 1, painted = [], collect = null
const plans = new Map(), levels = document.getElementById('levels')
function plan(n, m) {
  const id = n + ':' + m
  if (!plans.has(id)) {
    const old = c, save = seed
    c = document.createElement('canvas').getContext('2d')
    collect = {blocks: [], pools: [], trees: [], porches: [], n, m, d: n * 27 - 2}
    fallbackModel(0, 0, n, m)
    // Giữ nguyên kích thước khối và vách ngăn. Căn cửa mặt tiền theo sân mới.
    if (useBlenderHouses) {
      const [main, left, right] = collect.blocks
      const family = Math.floor(m / designsPerStyle[n]), type = m % designsPerStyle[n]
      for (const b of collect.blocks) {
        b.col = ['#f4d5a0', '#fff8e9', '#aaa192', '#eca698', '#fffaf1'][family]
        b.roof = ['#b75432', '#45708a', '#3f6257', '#923e39', '#374658'][family]
      }
      if (n === 2) {
        if (m < 3) main.col = ['#f4d5a0', '#dc9f76', '#ad523a'][m]
        if (m === 0) main.front = [5.6, 12.6, 20.6]
        if ([4, 7, 8].includes(type)) left.doorBay = -1
        if ([6, 9].includes(type)) main.doorBay = -1
      } else if (type === 0 || type === 1) {
        main.doorBay = 6
        if (m === 0) Object.assign(left, {col: '#f5e3bc', g: true, roof: '#b75432'})
      } else if (type === 3) {
        main.front = [27, 37, 47]
        main.doorBay = 1
        left.doorBay = right.doorBay = -1
        if (m === 3) for (const b of collect.blocks) {
          b.col = '#f5e3bc'
          b.roof = '#455e70'
        }
      }
    }
    collect.count = Math.max(...collect.blocks.map(b => b.k))
    plans.set(id, collect);
    collect = null;
    c = old;
    seed = save
  }
  return plans.get(id)
}
const storey = 13
// Same local coordinates as the baked exterior sprites.
function facadeBays(length) {
  const count = Math.floor(length / 9)
  return Array.from({length: count}, (_, i) => (i + .5) * length / count - 2.4)
}

function lowerFloors(x, y, b, count) {
  const a = x + b.w, v = y + b.h, col = b.col
  for (let i = 0; i < count; i++) {
    const z = i * storey
    box(x, y, b.w, b.h, storey, col, z, '#e9d7bb')
    for (let side of [0, 1]) {
      const length = side ? b.h : b.w, positions = !side && b.front || facadeBays(length)
      function trim(p, width, r, h, color, depth = .45) {
        if (side) box(a, y + p, depth, width, h, color, z + r)
        else box(x + p, v, width, depth, h, color, z + r)
      }
      trim(0, length, 0, .95, '#ad9072')
      for (let k = 0; k < positions.length; k++) {
        const u = positions[k], door = !i && !side && k === (b.doorBay ?? 0)
        trim(u, 5, door ? 0 : 3, door ? 10 : 7, door ? '#714a34' : side ? '#385366' : '#527482')
        if (!door) {
          trim(u + 2.2, .38, 3, 7, '#decfb1', .6)
          trim(u - .4, 5.6, 2.45, .65, '#eddabc', .95)
        } else trim(u + .6, 3.6, 5, 4, '#416173', .55)
        trim(u - .4, 5.6, 10, .6, '#ead5b8', .85)
      }
      trim(0, length, 11.9, 1.1, '#f5e6cd', .9)
    }
  }
}

function inside(x, y, n, m, floor) {
  const p = plan(n, m), d = p.d, j = Math.floor(m / designsPerStyle[n]), t = m % designsPerStyle[n]
  const [oak, wood, cloth, pale] = [
    ['#dfb37b', '#855537', '#217a76', '#fcdfaa'], ['#e7d4b6', '#785744', '#356693', '#bbdfe4'],
    ['#c79d72', '#654630', '#4b7758', '#d9e6bb'], ['#ecc097', '#803f36', '#b95546', '#f8d3bb'], ['#c6b8a6', '#463d38', '#475165', '#e7e1d1']
  ][j]
  rect(x + 1, y + 1, d - 2, d - 2, '#8daf68')
  rect(x + 10, y + d - 23, 8, 22, '#eed6ae')
  for (let [a, b, w, h] of p.pools) {
    rect(x + a, y + b, w, h, '#fff2d6');
    rect(x + a + 2, y + b + 2, w - 4, h - 4, '#38b1c4')
    for (let z = 4; z < h - 3; z += 4) rect(x + a + 3, y + b + z, w - 6, .35, '#8adae4')
  }
  for (let [a, b, w] of p.porches) rect(x + a, y + b, w, 7, '#bd906a')
  function shell(b, index) {
    const X = x + b.a, Y = y + b.b, W = b.w, H = b.h
    const loft = n === 2 && t === 7, high = loft ? 2 : b.k
    const base = loft ? p.blocks[1] : b
    const span = Math.min(1, base.w / 26, base.h / 25)
    const sx = x + base.a + 1.2, sy = y + base.b + 1.15
    const reserved = high > 1 ? sy - Y + 10.6 * span : 0
    const thick = .66, wallHeight = Math.min(4.3, Math.min(W, H) * .17)
    function wall(a, v, len, alongY = false) {
      if (len < .25) return
      const w = alongY ? thick : len, h = alongY ? len : thick
      rect(X + a + .45, Y + v + .45, w + .6, h + .45, '#5b392634')
      box(X + a, Y + v, w, h, wallHeight, '#ddceba', 0, '#fff8e7')
      box(X + a + (alongY ? thick : 0), Y + v + (alongY ? 0 : thick), alongY ? .16 : w, alongY ? h : .16, .4, wood)
    }

    function frame(a, v, len, vertical, windowPane, outer = false) {
      const rim = windowPane ? .23 : Math.min(.38, len * .14)
      const sill = windowPane ? 3 : 0, head = 10, depth = outer ? 1 : thick + .12
      const trim = windowPane ? '#374e5a' : wood
      function bar(q, w, z, h, col, cap) {
        const off = outer ? thick : -.06
        box(X + a + (vertical ? off : q), Y + v + (vertical ? q : off), vertical ? depth : w, vertical ? w : depth, h, col, z, cap)
      }
      if (windowPane) {
        box(X + a, Y + v, vertical ? thick : len, vertical ? len : thick, sill, '#ddceba', 0, '#f8eddb')
        bar(0, len, sill, rim, trim, '#e4ebeb')
        bar(2.3, .2, sill + rim, head - sill - 2 * rim, trim)
      } else bar(0, len, 0, .1, wood, oak)
      for (const q of [0, len - rim]) bar(q, rim, sill, head - sill - rim, trim, oak)
      bar(0, len, head - rim, rim, trim, windowPane ? '#f6efe1' : oak)
    }

    function nearWalls() {
      for (const vertical of [false, true]) {
        const size = vertical ? H : W, offset = vertical ? b.b : b.a
        const seams = []
        for (const other of p.blocks) {
          if (other === b || other.k < floor || (other.loft && floor === 1)) continue
          if ((vertical ? other.a : other.b) !== (vertical ? b.a + W : b.b + H)) continue
          const a = (vertical ? other.b : other.a) - offset, end = a + (vertical ? other.h : other.w)
          if (end > 0 && a < size) seams.push([Math.max(0, a), Math.min(size, end)])
        }
        const ends = [...new Set([0, size, ...seams.flat()])].sort((a, b) => a - b)
        const point = q => vertical ? [W - thick, q] : [q, H - thick]
        for (let i = 1; i < ends.length; i++) {
          const a = ends[i - 1], len = ends[i] - a, shared = seams.some(([lo, hi]) => lo <= a && hi >= ends[i])
          const width = shared ? Math.min(4.6, len * .62) : 5
          if (len < 5) {
            wall(...point(a), len, vertical);
            continue
          }
          const bays = !vertical && floor === 1 && b.front || facadeBays(size)
          const positions = shared ? [a + (len - width) / 2] : b.loft ? [] : bays
          let pos = a
          for (const q of positions) {
            if (q < a || q + width > a + len) continue
            const door = shared || (!vertical && floor === 1 && q === bays[b.doorBay ?? 0])
            wall(...point(pos), q - pos, vertical)
            frame(...point(q), width, vertical, !door, !shared)
            pos = q + width
          }
          wall(...point(pos), a + len - pos, vertical)
        }
      }
    }

    function divider(a, v, len, vertical = false, fraction = .55) {
      const door = Math.min(4.2, len * .33), end = (len - door) * fraction
      wall(a, v, end, vertical)
      wall(a + (vertical ? 0 : end + door), v + (vertical ? end + door : 0), len - end - door, vertical)
      frame(a + (vertical ? 0 : end), v + (vertical ? end : 0), door, vertical, false)
    }

    function access() {
      const B = (u, v, w, h, z, col, r = 0, top) => box(sx + u * span, sy + v * span, w * span, h * span, z * span, col, r * span, top)
      // Lift shaft, sliding doors, floor indicator and call button
      B(0, 0, 6.8, 6.5, 9.6, '#425463', 0, '#91a2ab')
      B(.5, 6.5, 5.8, .18, 7.9, '#24313b')
      for (let u of [.75, 3.48]) {
        B(u, 6.72, 2.53, .16, 7.5, '#bacbd1')
        B(u + .3, 6.9, .3, .08, 7.45, '#dfedef')
      }
      B(2, 6.55, 2.8, .22, 1.12, '#172530', 8.12)
      for (let i = 0; i < floor; i++) B(2.2 + i * .4, 6.82, .22, .1, .5, '#91f8bd', 8.42)
      B(6.23, 6.61, .48, .32, 1.3, '#d49b48', 3.3)
      B(.48, 6.55, 5.85, 1, .14, '#d9e3dc')
      // Cutaway stairwell, with a recessed descending flight upstairs.
      const down = floor === high
      B(8, 0, 6.7, 10, .22, '#293741')
      for (let i = 0; i < 9; i++) {
        const z = down ? .32 + i * .12 : 5.2 - i * .56
        B(8.25, 1 + i * .98, 6.2, .97, z, down ? '#715339' : wood, 0, down ? tone(oak, .56 + i * .045) : oak)
        B(8.25, 1.83 + i * .98, 6.2, .14, .09, '#ffe5ba', z)
      }
      for (let u of [8, 14.3]) {
        for (let i of [0, 4, 8]) {
          const z = down ? 1 : 5.2 - i * .56
          B(u, 1.4 + i * .98, .29, .29, 2.45, '#394954', z)
        }
        const rail = (i, r) => [sx + u * span, sy + (1.4 + i * .98) * span, ((down ? 1 : 5.2 - i * .56) + r) * span]
        poly(wood, rail(0, 2.3), rail(8, 2.3), rail(8, 2.7), rail(0, 2.7))
      }
    }
    if (high > 1) access()
    const split = Math.max(reserved + 3, H * (.43 + .04 * ((m + index) % 3)))
    const a = Math.max(high > 1 ? sx - X + 15 * span : 0, W * (.56 + .045 * ((j + t) % 3)))
    if (W - a > 5.1) {
      wall(a, .65, split - .65, true)
      divider(a, split, W - a, false, .32)
    }
    if (high > 1) divider(0, split, W > 50 ? W * .42 : a, false, .68)
    if (high === 1) {
      divider(0, split, W > 50 ? W * .42 : a, false, .65)
      if (a > 22 && W <= 50) divider(a * .52, .7, split - .7, true)
    }
    if ((floor > 1 || H > 35) && H - split > 8) {
      const cut = W * (.40 + .06 * ((index + t + j) % 4))
      divider(cut, split + .66, H - split - .66, true, .35)
    }
    if (W > 50) {
      const mid = W * .42
      if (mid > 16) wall(mid, .65, split - .65, true)
      if (a - mid > 8) divider(mid, split, a - mid, false, .48)
    }
    nearWalls()
  }
  // Cutaway: keep only exterior wall segments on the two far sides.
  function backWalls(b) {
    const H = n === 2 ? 11.6 : 13.2
    for (const left of [true, false]) {
      const start = left ? b.b : b.a, stop = start + (left ? b.h : b.w), fixed = left ? b.a : b.b
      let spans = [[start, stop]]
      for (const z of p.blocks) {
        if (z === b || z.k < floor || (z.loft && floor === 1)) continue
        if ((left ? z.a + z.w : z.b + z.h) !== fixed) continue
        const lo = left ? z.b : z.a, hi = lo + (left ? z.h : z.w)
        spans = spans.flatMap(([a, d]) => [[a, Math.min(lo, d)], [Math.max(hi, a), d]]).filter(([a, d]) => d - a > .2)
      }

      function panelAt(q, length, z, height, depth, color, cap = color) {
        const a = x + (left ? fixed : q), v = y + (left ? q : fixed)
        box(a, v, left ? depth : length, left ? length : depth, height, color, z, cap)
      }
      for (const [a, d] of spans) {
        const w = d - a
        panelAt(a, w, 0, H, .65, left ? '#ffefd4' : pale, '#fff4da')
        panelAt(a, w, 0, .72, .86, wood, oak)
        panelAt(a, w, H - .48, .55, .88, wood, '#ffe9be')
        for (const local of facadeBays(stop - start)) {
          const q = start + local
          if (q < a || q + 5 > d) continue
          const pane = (off, len, z, height, color) => panelAt(q + off, len, z, height, .85, color)
          pane(0, 5, 3, 7, wood)
          pane(.3, 4.4, 3.3, 6.4, '#93cddd')
          pane(.3, 4.4, 3.3, 1.25, '#78a992')
          pane(.3, 4.4, 8.8, .8, '#cee9ea')
          pane(2.3, .24, 3.3, 6.4, '#fff6df')
          pane(.3, 4.4, 7.6, .22, '#fff6df')
          panelAt(q - .28, 5.56, 2.65, .35, 1.3, '#e6c69c', '#fff7df')
        }
      }
    }
  }
  for (let [index, b] of p.blocks.entries()) {
    const a = x + b.a, v = y + b.b, w = b.w, h = b.h
    if (b.loft && floor === 1) continue
    if (b.k < floor) {
      if (n === 2 && t === 7) {
        lowerFloors(a, v, b, 1)
        rect(a + 1, v + 1, w - 2, h - 2, '#c6b49a', storey)
        box(a + 3, v + h - 4, w - 7, 2, 2, '#547941', storey)
      } else building(a, v, w, h, b.k, b.col, b.g, b.roof)
      continue
    }
    if (!b.loft) lowerFloors(a, v, b, floor - 1)
    c.save();
    c.translate(0, -storey * (floor - 1))
    box(a, v, w, h, 1.1, wood, -1.1, oak)
    for (let i = 1; i < h; i += 1.6) rect(a, v + i, w, .1, '#72543d63')
    for (let i = 0; i < w - 1; i += 5) rect(a + i, v + .3, 4, .45, wood)
    backWalls(b)
    shell(b, index)

    c.restore()
  }
  for (let [a, b, h] of p.trees) tree(x + a, y + b, h * .7)
}
