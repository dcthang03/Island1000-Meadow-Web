// Lưu tiến độ xây dựng và vẽ hiệu ứng công trường.

const jobs = new Map(), fx = document.getElementById('dust'), duration = buildSeconds * 1000

function jobKey(id) {
  return (showing ? 'demo' : 'mine') + id
}

function site(l, p) {
  let x = l.a + 5, y = l.b + 5, w = l.d - 10, h = 6 + Math.floor(p * 4) * 7
  rect(x, y, w, w, '#ba925d')
  box(x + 4, y + 4, w - 8, w - 8, 3, '#978675')
  for (let a of [x + 5, x + w - 8]) for (let b of [y + 5, y + w - 8]) box(a, b, 3, 3, h + 5, '#b6793b')
  for (let z = 5; z <= h; z += 7) {
    box(x + 5, y + 5, w - 10, 2, 2, '#c58943', z)
    box(x + 5, y + 5, 2, w - 10, 2, '#b68550', z)
    box(x + 5, y + w - 7, w - 10, 2, 2, '#dd9f53', z)
    box(x + w - 7, y + 5, 2, w - 10, 2, '#ce9650', z)
  }
  for (let k = 0; k < w - 4; k += 4) box(x + k, y + w - 2, 4, 2, 5, k % 8 ? '#383533' : '#ffbd33')
}

function storeWork() {
  try {
    localStorage.setItem(key + '.work', JSON.stringify([...jobs.values()].filter(j => j.map === personal).map(j => [j.l.id, j.start])))
  } catch {}
}

function restoreWork() {
  try {
    for (let [id, start] of JSON.parse(localStorage.getItem(key + '.work') || '[]')) {
      let l = plots.find(l => l.id === id)
      if (l && personal[id] != null && Date.now() - start < duration) jobs.set('mine' + id, {l, start, map: personal})
    }
    if (jobs.size) render()
  } catch {}
}

function construction() {
  if (!jobs.size) {
    fx.hidden = true;
    return
  }
  const now = Date.now(), old = c
  fx.hidden = houses.hidden
  c = fx.getContext('2d');
  c.resetTransform();
  c.clearRect(0, 0, fx.width, fx.height)
  c.setTransform(ground.getContext('2d').getTransform())
  let finished = false, notify = false
  for (let [id, j] of jobs) {
    let t = (now - j.start) / 1000
    if (t >= buildSeconds) {
      jobs.delete(id);
      finished = true
      if (j.map === homes) {
        notify = true;
        if (selected?.id === j.l.id) selectLot(selected)
      }
      continue
    }
    if (j.map !== homes || houses.hidden) continue
    let l = j.l, x = l.a - l.b, y = (l.a + l.b + l.d) * .53
    site(l, t / buildSeconds)
    for (let i = 0; i < 32; i++) {
      let p = (t * (.56 + i % 5 * .06) + i * .618) % 1
      c.globalAlpha = .46 * Math.sin(p * Math.PI) * Math.min(1, (buildSeconds - t) * 2)
      c.fillStyle = i % 2 ? '#f4dfbf' : '#dec395'
      c.beginPath();
      c.arc(x + Math.sin(i * 43) * l.d * .58 + p * 12, y + Math.cos(i * 19) * l.d * .22 - p * 43, 3 + p * 13, 0, Math.PI * 2);
      c.fill()
    }
    c.globalAlpha = 1
    let top = y - l.d * .37 - 42
    c.fillStyle = '#142f32';
    c.fillRect(x - 34, top, 68, 21)
    c.fillStyle = '#ffca5b';
    c.fillRect(x - 33, top + 18, 66 * t / buildSeconds, 3)
    c.fillStyle = '#fff';
    c.font = 'bold 12px system-ui';
    c.textAlign = 'center';
    c.fillText('⚒  ' + Math.ceil(buildSeconds - t) + 's', x, top + 14)
  }
  c = old
  if (finished) {
    storeWork();
    if (notify) {
      sound('done');
      render()
    }if (!jobs.size && source) {
      source.stop();
      source = null
    }
  }
}
