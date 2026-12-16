// Hình khối, màu sắc và phép chiếu isometric.

let c, seed = 72, rand = () => (seed = seed * 16807 % 2147483647) / 2147483647
function poly(color, ...points) {
  let [u, v, z = 0] = points[0];
  if (points.every(([a, b]) => Math.abs(a - u) + Math.abs(b - v) < 290) && c.canvas.id && c.canvas.id !== 'detail' && (Math.abs((u - v) * s + X) > innerWidth / 2 + 400 * s || Math.abs(((u + v) * .53 - z) * s + Y) > innerHeight / 2 + 260 * s)) return
  c.beginPath()
  for (let [x, y, z = 0] of points) c.lineTo(x - y, (x + y) * .53 - z)
  c.closePath();
  c.fillStyle = color;
  c.fill()
}

function rect(x, y, w, d, col, z = 0) {
  poly(col, [x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z])
}

function tone(col, k) {
  return 'rgb(' + [1, 3, 5].map(i => Math.floor(parseInt(col.slice(i, i + 2), 16) * k)).join(',') + ')'
}

function box(x, y, w, d, h, col, z = 0, roof = tone(col, 1.18)) {
  let a = x + w, b = y + d, t = z + h
  poly(col, [x, b, z], [a, b, z], [a, b, t], [x, b, t])
  poly(tone(col, .62), [a, y, z], [a, b, z], [a, b, t], [a, y, t])
  rect(x, y, w, d, roof, t)
}

function tree(x, y, h) {
  let r = h * .24, t = [x, y, h], a = [x - r, y + r, 4], b = [x + r, y + r, 4], d = [x + r, y - r, 4]
  box(x - 1, y - 1, 3, 3, 9, '#70543a')
  let col = rand() < .55 ? '#548244' : '#99ac43'
  poly(col, a, b, t);
  poly(tone(col, .56), b, d, t)
}
const palette = ['#ccaf81', '#ac6048', '#d9be91', '#a58c71', '#ad7961', '#ce985e', '#e4d9b9']
function building(x, y, w, d, f, col, gable, roof = '#926452') {
  let h = f * 13 + 3, a = x + w, b = y + d
  box(x, y, w, d, h, col, 0, '#f0d8b5')
  for (let j = 0; j < f; j++) {
    let z = j * 13 + 3
    for (let side of [0, 1]) {
      let n = Math.floor((side ? d : w) / 9)
      for (let i = 0; i < n; i++) {
        let p = (i + .5) * (side ? d : w) / n - 2.4, door = !j && !i
        let glass = rand() < .09 ? '#ffda87' : '#344041'
        if (side) {
          box(a, y + p, 1, 5, 7, glass, z);
          box(a, y + p - .5, 1.6, 6, 1, col, z - 1)
        }
        else {
          box(x + p, b, 5, 1, door ? 10 : 7, glass, door ? 0 : z);
          box(x + p - .5, b, 6, 1.6, 1, '#ecd7b8', z + 7)
        }
      }
    }
    if (j && f >= 4) {
      box(x, b, w, 1, 1.4, '#ead5b8', z - 3);
      box(a, y, 1, d, 1.4, '#ead5b8', z - 3)
    }
  }
  if (gable) {
    let m = x + w / 2
    poly('#77564a', [x, b, h], [a, b, h], [m, b, h + 11])
    poly(tone(roof, .62), [m, y, h + 11], [a + 1, y, h], [a + 1, b + 1, h], [m, b + 1, h + 11])
    poly(roof, [x - 1, y, h], [m, y, h + 11], [m, b + 1, h + 11], [x - 1, b + 1, h])
    box(x + 7, y + 7, 5, 5, 12, '#874b38', h)
  } else {
    rect(x + 2, y + 2, w - 4, d - 4, '#695e55', h)
    box(x + 4, y + 4, 12, 10, 5, '#bda88c', h)
    box(a - 11, b - 10, 7, 6, 2, '#c1bbb0', h)
    rect(a - 10, b - 9, 5, 4, '#514d46', h + 2)
    rect(x + 9, y + 14, 1.4, d - 20, '#b6ab97', h)
  }
}
