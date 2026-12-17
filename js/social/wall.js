// Đăng bài, Star, Shell, bình luận và lưu Wall theo từng lô.

let markers = [], currentPlot, channelName, posts = {}
const storeKey = 'meadow100.social.v1'
try {
  posts = JSON.parse(localStorage.getItem(storeKey) || '{}') || {}
} catch {}
const streamPanel = document.getElementById('stream'), storiesEl = document.getElementById('stories'), compose = document.getElementById('composeWall'), postBox = compose.querySelector('textarea'), wallToggle = document.getElementById('restoreWall')
function wallKey() {
  return (showing ? 'demo' : 'mine') + '-' + openLot.id + '-wall'
}
const porchTools = document.getElementById('porchTools')
function viewportWall() {
  return {w: innerWidth, h: innerHeight, ox: 0, oy: 0}
}
const track = document.getElementById('wallTrack'), thumb = track.firstElementChild
function updateTrack() {
  if (streamPanel.hidden) return
  const h = track.clientHeight, n = storiesEl.scrollHeight, k = storiesEl.clientHeight, range = n - k
  const bar = Math.min(h, Math.max(36, h * k / Math.max(1, n))), pct = range <= 0 ? 0 : Math.min(1, Math.max(0, storiesEl.scrollTop / range))
  thumb.style.height = bar + 'px'
  thumb.style.transform = 'translateY(' + pct * (h - bar) + 'px)'
  track.setAttribute('aria-valuenow', Math.round(100 * pct));
  track.setAttribute('aria-disabled', range <= 0)
  track.tabIndex = range > 0 ? 0 : -1
}
let dragThumb = null
function shiftTrack(e) {
  const start = track.getBoundingClientRect().top
  const k = (e.clientY - start - dragThumb.grab) / Math.max(1, track.clientHeight - thumb.offsetHeight)
  storiesEl.scrollTop = k * (storiesEl.scrollHeight - storiesEl.clientHeight)
}
track.onpointerdown = e => {
  if (e.button !== 0 || track.tabIndex === -1) return
  e.preventDefault();
  track.setPointerCapture(e.pointerId)
  dragThumb = {id: e.pointerId, grab: e.target === thumb ? e.clientY - thumb.getBoundingClientRect().top : thumb.offsetHeight / 2}
  shiftTrack(e)
}
track.onpointermove = e => {
  if (dragThumb?.id === e.pointerId) shiftTrack(e)
}
track.onlostpointercapture = () => dragThumb = null
track.onkeydown = e => {
  const move = {ArrowDown: 56, ArrowUp: -56, PageDown: storiesEl.clientHeight * .85, PageUp: -storiesEl.clientHeight * .85, End: storiesEl.scrollHeight, Home: -storiesEl.scrollHeight}
  if (Object.hasOwn(move, e.key)) {
    e.preventDefault();
    storiesEl.scrollTop += move[e.key]
  }
}
storiesEl.addEventListener('scroll', updateTrack, {passive: true})
if (window.ResizeObserver) {
  const ro = new ResizeObserver(updateTrack)
  ro.observe(storiesEl)
  new MutationObserver(muts => {
    for (const m of muts) for (const n of m.removedNodes) if (n.nodeType === 1) ro.unobserve(n)
    for (const n of storiesEl.children) ro.observe(n)
    updateTrack()
  }).observe(storiesEl, {childList: true})
}
document.addEventListener('wheel', e => {
  if (streamPanel.hidden || e.ctrlKey || e.metaKey || social.open || e.target.closest('#stories,#radio,textarea,input')) return
  storiesEl.scrollTop += e.deltaY * (e.deltaMode === 1 ? 20 : e.deltaMode === 2 ? storiesEl.clientHeight : 1)
}, {passive: true})
function hideWall() {
  if (streamPanel.contains(document.activeElement)) document.activeElement.blur()
  streamPanel.hidden = porchTools.hidden = wallToggle.hidden = true
  streamPanel.classList.remove('typing')
}

function foldWall(fold) {
  if (!openLot || flight || visit.wall !== fold) return
  sound('tap')
  hideWall()
  visit.wall = !fold
  document.documentElement.classList.add('wallOn')
  if (level !== 0) viewFloor(0)
  else flight = {lift: true, from: {x: X, y: Y, s}, to: destination(openLot), time: performance.now()}
}

function wallSave() {
  if (showing) return
  try {
    const saved = JSON.parse(localStorage.getItem(storeKey) || '{}')
    for (const [id,list] of Object.entries(posts)) if (id.startsWith('mine-')) saved[id] = list
    localStorage.setItem(storeKey, JSON.stringify(saved))
  }
  catch {
    document.getElementById(social.open ? 'storageLabel' : 'saveInfo').textContent = 'Chỉ lưu trong phiên này'
  }
}

function el(tag, parent, cls = '', txt = '') {
  const node = document.createElement(tag);
  node.className = cls;
  node.textContent = txt;
  parent.append(node);
  return node
}

function inkIcon(name) {
  const marks = {
    house: 'M2 11 12 3l10 8M5 9v12h5v-7h4v7h5V9',
    person: 'M3 21a9 9 0 0 1 18 0M12 12a5 5 0 1 1 .001 0',
    star: 'M12 2 15.07 8.35 22 9.28 16.95 14.16 18.2 21.1 12 17.72 5.8 21.1 7.05 14.16 2 9.28 8.93 8.35Z',
    shell: 'M8.2 18.1 2.55 12a3.4 3.4 0 0 1 .56-4.7A3.45 3.45 0 0 1 6.9 4.6a3.46 3.46 0 0 1 5.1-1 3.46 3.46 0 0 1 5.1 1 3.45 3.45 0 0 1 3.79 2.7 3.4 3.4 0 0 1 .56 4.7L15.8 18.1l.5 1.5c.4 1.3-.7 1.75-1.6 1.5L12 20.4l-2.7.7c-.9.25-2-.2-1.6-1.5Z',
    comment: 'M21 11a9 8 0 0 1-9 8 10 10 0 0 1-4-.7L3 21l1.6-5.3A9 8 0 1 1 21 11Z',
    send: 'M3 3l19 9-19 9 4-9zM7 12h15'
  }
  const ribs = name === 'shell' ? '<path class="ribs" d="M6.2 9.2 10 16M12 7v9m5.8-6.8L14 16M9 18.1h6"/>' : ''
  return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + marks[name] + '"/>' + ribs + '</svg>'
}

function face(parent, host) {
  el('span', parent, 'face' + (host ? ' host' : '')).innerHTML = inkIcon(host ? 'house' : 'person')
}

function when(ts) {
  const d = new Date(ts), two = n => String(n).padStart(2, '0')
  return two(d.getHours()) + ':' + two(d.getMinutes()) + ' · ' + two(d.getDate()) + '/' + two(d.getMonth() + 1)
}

function bindForm(form, box, submit) {
  const button = form.querySelector('button')
  const check = () => button.disabled = !box.value.trim()
  box.oninput = check;
  check()
  form.onsubmit = e => {
    e.preventDefault();
    const text = box.value.trim();
    if (!text || !openLot) return;
    box.value = '';
    check();
    submit(text);
    wallSave();
    updateTrack();
    sound('tap')
  }
}

function story(msg) {
  const card = el('article', storiesEl)
  const by = el('div', card, 'by');
  face(by, msg.demo)
  const who = el('div', by);
  el('strong', who, '', msg.demo ? 'Chủ nhà' : 'Bạn')
  if (msg.demo) el('span', who, 'sample', 'Bài mẫu')
  const stamp = el('time', who, '', when(msg.ts))
  if (Number.isFinite(msg.ts)) stamp.dateTime = new Date(msg.ts).toISOString()
  el('p', card, '', msg.text)
  const actions = el('div', card, 'actions')
  // Preserve reactions from earlier versions on this device.
  if (msg.starred === undefined && msg.liked) msg.starred = true
  function reaction(key, icon, label) {
    const button = el('button', actions, icon)
    button.type = 'button'
    button.innerHTML = inkIcon(icon) + '<span>' + label + '</span>'
    function refresh() {
      const active = !!msg[key]
      button.setAttribute('aria-pressed', String(active))
      button.title = (active ? 'Bỏ ' : 'Tặng ') + label
    }
    button.onclick = () => {
      msg[key] = !msg[key]
      if (key === 'starred') delete msg.liked
      refresh();
      wallSave()
    }
    refresh()
  }
  reaction('starred', 'star', 'Star')
  reaction('shelled', 'shell', 'Shell')
  const count = el('button', actions, 'comment')
  const replies = el('div', card);
  replies.setAttribute('aria-live', 'polite')
  const comments = msg.comments ??= []
  function reply(r) {
    const row = el('div', replies, 'reply')
    const body = el('div', row, 'bubble');
    el('strong', body, '', 'Bạn');
    body.append(document.createTextNode(r.text));
    el('small', body, '', when(r.ts))
  }
  comments.forEach(reply)
  function update() {
    count.innerHTML = inkIcon('comment') + 'Bình luận' + (comments.length ? ' (' + comments.length + ')' : '')
  }
  update()
  const form = el('form', card), box = el('input', form)
  form.hidden = true;
  count.setAttribute('aria-expanded', 'false')
  box.placeholder = 'Viết bình luận…';
  box.maxLength = 500;
  box.required = true;
  box.setAttribute('aria-label', 'Viết bình luận')
  const send = el('button', form, 'send');
  send.setAttribute('aria-label', 'Gửi bình luận')
  send.innerHTML = inkIcon('send')
  count.onclick = () => {
    form.hidden = !form.hidden;
    count.setAttribute('aria-expanded', !form.hidden)
    if (!form.hidden) {
      box.focus({preventScroll: true});
      form.scrollIntoView({block: 'nearest'})
    }
    updateTrack()
  }
  bindForm(form, box, text => {
    const r = {text, ts: Date.now()};
    comments.push(r);
    reply(r);
    update()
    box.focus({preventScroll: true});
    form.scrollIntoView({block: 'nearest'})
  })
  return card
}

function startWall() {
  document.getElementById('porchName').textContent = homeName(openLot.h)
  postBox.value = '';
  postBox.style.height = '';
  postBox.oninput()
  document.getElementById('wallTitle').textContent = 'Wall nhà ' + String(openLot.id).padStart(2, '0')
  const list = posts[wallKey()] ??= []
  if (showing && !list.length) {
    const notes = welcomePosts
    const now = Date.now()
    notes.forEach((_, i) => list.push({text: notes[i ? 1 + (i + openLot.id - 2) % (notes.length - 1) : 0], demo: true, ts: now - ([0, 110, 680, 1530, 3118][i] ?? i * 900) * 60000}))
  }
  storiesEl.replaceChildren()
  if (!list.length) el('p', storiesEl, 'empty', 'Wall chưa có bài viết. Bạn để lại lời chào đầu tiên nhé!')
  list.forEach(story);
  storiesEl.scrollTop = 0;
  updateTrack()
}
bindForm(compose, postBox, text => {
  const msg = {text, ts: Date.now()};
  posts[wallKey()].unshift(msg);
  render()
  storiesEl.querySelector('.empty')?.remove();
  storiesEl.prepend(story(msg));
  postBox.blur();
  postBox.style.height = "";
  storiesEl.scrollTop = 0
})
function sizeComposer() {
  postBox.style.height = ''
  if (postBox.value && postBox.scrollHeight > postBox.clientHeight) postBox.style.height = postBox.scrollHeight + 2 + 'px'
}
postBox.addEventListener('input', sizeComposer)
compose.addEventListener('submit', () => requestAnimationFrame(sizeComposer))
function keyboardFit() {
  const v = window.visualViewport;
  if (!v || streamPanel.hidden) return
  const typing = streamPanel.contains(document.activeElement) && document.activeElement.matches('input,textarea')
  streamPanel.classList.toggle('typing', typing && v.height < innerHeight - 110)
  streamPanel.style.setProperty('--keyboard', Math.max(0, innerHeight - v.height - v.offsetTop + 5) + 'px')
  streamPanel.style.setProperty('--editorTop', Math.max(53, v.offsetTop + 4) + 'px')
  if (typing) document.activeElement.scrollIntoView({block: 'nearest'})
  updateTrack()
}
window.visualViewport?.addEventListener('resize', keyboardFit)
window.visualViewport?.addEventListener('scroll', keyboardFit)
streamPanel.addEventListener('focusin', () => requestAnimationFrame(keyboardFit))
streamPanel.addEventListener('focusout', () => requestAnimationFrame(keyboardFit))
