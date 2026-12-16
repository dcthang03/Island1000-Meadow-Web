// Ảnh bản đồ, ảnh HD và hình khối cơ bản cho từng loại nhà.

let sheet = new Image()
let atlasReady = false
function model(x, y, n, m, k = 1, focused = false) {
  if (!atlasReady) return fallbackModel(x, y, n, m)
  const small = n === 2, w = small ? 112 : 224, h = small ? 128 : 196, cols = small ? 10 : 5
  const dx = x - y - w * k / 2, dy = (x + y) * .53 - (small ? 68 : 80) * k
  if (c.canvas === houses && ((dx + w) * s + X < -innerWidth / 2 || dx * s + X > innerWidth / 2 || (dy + h) * s + Y < -innerHeight / 2 || dy * s + Y > innerHeight / 2)) return
  const hd = c.canvas === houses && focused && hdId === openLot.id && hdImage?.naturalWidth
  if (gpu && c.canvas === houses) return drawSprite(n, m, dx, dy, c.globalAlpha, hd, k)
  if (hd) return c.drawImage(hdImage, dx, dy, w * k, h * k)
  c.drawImage(sheet, m % cols * w * 2, (small ? 0 : 1280) + Math.floor(m / cols) * h * 2, w * 2, h * 2, dx, dy, w * k, h * k)
}

function fallbackModel(x, y, n, m) {
  const t = m % designsPerStyle[n], j = Math.floor(m / designsPerStyle[n])
  seed = 217 + m * 31
  const [wall, accent, roof] = [['#ecc58a', '#af6846', '#a14e37'], ['#ebede1', '#518499', '#376578'], ['#d4b18b', '#64765a', '#405b4f'], ['#cd806a', '#f4d4a5', '#773c43'], ['#eee1c6', '#776960', '#444558']][j]
  let d = n * 27 - 2, f = [1, 2, 1, 2, 3][j]
  function unit(a, b, w, h, k, g, col = wall) {
    if (collect) {
      collect.blocks.push({a, b, w, h, k, col, g, roof});
      return
    }
    building(x + a, y + b, w, h, k, col, g, roof)
    if (!g && j === 4) box(x + a + 5, y + b + 4, w - 11, 6, 1, '#344959', k * 13 + 5, '#476989')
  }

  function pool(a, b, w, h) {
    if (collect) collect.pools.push([a, b, w, h]);
    rect(x + a, y + b, w, h, '#f6e5c9');
    rect(x + a + 2, y + b + 2, w - 4, h - 4, '#31aab9')
    rect(x + a + 3, y + b + 3, w - 6, 1, '#9be8e7')
  }

  function porch(a, b, w, h) {
    if (collect) collect.porches.push([a, b, w]);
    for (let u of [a, a + w - 2]) box(x + u, y + b + 4, 2, 2, h, '#fbebcf')
    box(x + a, y + b, w, 7, 1.5, accent, h, roof)
  }

  function garden(a, b, h) {
    if (collect) collect.trees.push([a, b, h]);
    tree(x + a, y + b, h)
  }
  rect(x + 1, y + 1, d - 2, d - 2, '#719644')
  rect(x + 6, y + 7, d - 8, d - 9, '#415a353b')
  rect(x + 10, y + d - 24, 8, 23, '#efdbbc')
  if (n === 2) {
    switch (t) {
      case 0: unit(5, 6, 28 + j, 28, f, j !== 1);
      porch(5, 34, 17, 10);
      garden(42, 35, 23);
      break
      case 1: unit(5, 6, 40, 33, 2 + j % 3, j === 2);
      box(x + 4, y + 39, 42, 4, 2, accent, 12);
      break
      case 2: unit(6, 5, 34, 31, f + 1, true, j ? accent : '#b65b43');
      porch(6, 36, 26, 11);
      break
      case 3: unit(5, 9, 40, 22, f, true);
      porch(5, 31, 40, 10);
      garden(39, 44, 14);
      break
      case 4: unit(4, 6, 23, 32, f + 1, false);
      unit(27, 10, 19, 28, f, false, accent);
      break
      case 5: unit(4, 8, 20, 31, f, true);
      unit(26, 8, 20, 31, f, true, accent);
      break
      case 6: unit(4, 4, 40, 19, f, false);
      unit(4, 23, 18, 18, 1, true, accent);
      garden(35, 34, 20);
      break
      case 7: unit(5, 6, 39, 32, 1, false);
      if (collect) collect.blocks.push({a: 9, b: 8, w: 24, h: 19, k: 2, loft: true});
      box(x + 9, y + 8, 24, 19, 10, accent, 17, roof);
      box(x + 8, y + 34, 32, 2, 3, '#456d48', 16);
      break
      case 8: unit(6, 5, 36, 22, f + 1, false);
      unit(20, 27, 22, 15, 1, false, accent);
      porch(6, 27, 13, 11);
      break
      case 9: pool(28, 25, 19, 21);
      unit(4, 4, 40, 20, f, j % 2 === 0);
      unit(4, 24, 19, 16, 1, false, accent)
    }
    box(x + 21, y + 46, 10 + j, 3, 2, '#477640')
  } else {
    switch (t) {
      case 0: pool(47, 56, 41, 30);
      unit(9, 9, 73, 37, f + 1, true);
      unit(9, 46, 32, 36, f, false, accent);
      porch(43, 46, 35, 10);
      break
      case 1: unit(9, 8, 77, 45, 4 + j % 3, false);
      unit(12, 53, 48, 23, 2, false, accent);
      porch(12, 76, 32, 11);
      break
      case 2: for (let i of [7, 52]) {
        unit(i, 16, 38, 49, f + 1, true, i === 7 ? wall : accent);
        porch(i, 65, 31, 11)
      }break
      case 3: unit(10, 10, 79, 32, f + 1, true);
      unit(10, 42, 24, 39, f, true, accent);
      unit(65, 42, 24, 39, f, true, accent);
      pool(40, 52, 19, 22);
      porch(35, 42, 28, 12);
      break
      case 4: unit(7, 8, 34, 30, f, true);
      unit(53, 8, 35, 30, f, false, accent);
      unit(7, 54, 34, 28, f, false, accent);
      unit(53, 54, 35, 28, f, true);
      garden(46, 45, 22)
    }
    for (let k of [17, 49, 83]) garden(96, k, 22 + j)
    box(x + 25, y + 95, 58, 4, 4, '#476f43')
    for (let i = 0; i < 5; i++) box(x + 28 + i * 12, y + 96, 3, 2, 2, accent, 4)
  }
}
