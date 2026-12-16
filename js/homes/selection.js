// Chọn lô, xem danh sách mẫu, xây, nâng cấp và dỡ nhà.

function hitHome(u, v) {
  if (!atlasReady || houses.hidden) return
  for (let i = painted.length - 1; i >= 0; i--) {
    let l = painted[i], m = homes[l.id], small = l.n === 2, w = small ? 112 : 224, h = small ? 128 : 196, cols = small ? 10 : 5
    if (jobs.has(jobKey(l.id)) || l.id === openLot?.id || m == null) continue
    let a = Math.floor(((u - l.a + l.b) * l.d / l.span + w / 2) * 2), b = Math.floor(((v - (l.a + l.b) * .53) * l.d / l.span + (small ? 68 : 80)) * 2)
    if (a < 0 || b < 0 || a >= 2 * w || b >= 2 * h) continue
    let key = l.n + ':' + m
    if (localPreview) {
      if (a > w * .4 && a < w * 1.6 && b > h * .52 && b < h * 1.56) return l;
      continue
    }
    if (!masks.has(key)) {
      const can = document.createElement('canvas');
      can.width = w * 2;
      can.height = h * 2
      const ctx = can.getContext('2d')
      ctx.drawImage(sheet, m % cols * w * 2, (small ? 0 : 1280) + Math.floor(m / cols) * h * 2, w * 2, h * 2, 0, 0, w * 2, h * 2)
      const rgba = ctx.getImageData(0, 0, w * 2, h * 2).data, mask = new Uint8Array(w * h * 4)
      for (let k = 0; k < mask.length; k++) mask[k] = rgba[k * 4 + 3]
      masks.set(key, mask)
    }
    if (masks.get(key)[b * 2 * w + a] > 70) return l
  }
}
const masks = new Map()

function selectLot(l) {
  if (visit) return
  enterBtn.hidden = true

  selected = l;
  panel.hidden = !l;
  hint.hidden = true;
  choices.hidden = true;
  action.hidden = false;
  render()
  if (!l) return
  if (l.kind) {
    action.hidden = removeHome.hidden = true;
    info.innerHTML = l.name + '<small>' + l.field + '</small>';
    return
  }
  if (jobs.has(jobKey(l.id))) {
    action.hidden = removeHome.hidden = true;
    info.textContent = 'Lô #' + l.id + ' · Đang xây';
    return
  }
  let m = homes[l.id]
  const t = rank[l.id] || 0
  info.innerHTML = 'Lô ' + String(l.id).padStart(3, '0') + ' · 5×5<small>' + (m == null ? 'Đất trống' : 'Tier ' + t + ' · ' + side[t] + '×' + side[t] + ' · ' + names[l.n][m]) + '</small>'
  action.textContent = t ? 'Nâng Tier ' + (t + 1) : 'Xây nhà';
  action.hidden = t >= 5;
  removeHome.hidden = m == null
  if (m != null && !houses.hidden) {
    enterBtn.hidden = false
  }
}

function menu(play = true) {
  if (play) sound('build')
  enterBtn.hidden = true
  const t = (rank[selected.id] || 0) + 1, n = t < 3 ? 2 : 4
  choices.replaceChildren();
  choices.scrollTop = 0;
  info.textContent = 'Tier ' + t + ' · ' + side[t] + '×' + side[t] + ' · ' + options(t).length + ' mẫu';
  choices.hidden = false;
  action.hidden = true;
  removeHome.hidden = true
  options(t).forEach(m => {
    const name = names[n][m]
    let btn = document.createElement('button'), preview = document.createElement('canvas')
    preview.width = 300;
    preview.height = 250
    let old = c;
    c = preview.getContext('2d');
    c.translate(150, n === 2 ? 127 : 100);
    let scale = n === 2 ? 2.05 : 1.24;
    c.scale(scale, scale);
    model(0, 0, n, m);
    c = old
    btn.append(preview, name);
    btn.onclick = () => place(m);
    choices.append(btn)
  })
}

function place(m) {
  if (!selected || jobs.has(jobKey(selected.id))) return
  sound(m === null ? 'tap' : 'build')
  const next = (rank[selected.id] || 0) + 1
  if (m !== null) {
    if (next > 5 || !options(next).includes(m)) return
    rank[selected.id] = next
    const span = side[next] * 27 - 2
    selected = {...selected, a: selected.pa + (135 - span) / 2, b: selected.pb + (135 - span) / 2, n: next < 3 ? 2 : 4, d: span, span, t: next}
    jobs.set(jobKey(selected.id), {l: selected, start: Date.now(), map: homes})
    syncTools()
  }
  if (m === null) {
    delete homes[selected.id];
    delete rank[selected.id]
  } else homes[selected.id] = m
  if (houses.hidden) toggle(document.querySelectorAll('nav button')[1], houses)
  selectLot(null)
  if (showing) return
  try {
    localStorage.setItem(key, JSON.stringify(homes));
    localStorage.setItem(key + '.tier', JSON.stringify(rank));
    storeWork()
  } catch {
    hint.hidden = false;
    hint.textContent = 'Trình duyệt chỉ giữ thay đổi trong phiên này'
  }
}
