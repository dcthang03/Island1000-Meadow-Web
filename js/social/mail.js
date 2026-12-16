// Hộp thư nội bộ, dùng chung bộ nhớ với Wall.

function thread() {
  return (showing ? 'demo' : 'mine') + '-' + currentPlot.id + '-' + channelName
}

function channel(name) {
  if (name === 'wall') {
    social.close();
    foldWall(false);
    return
  }
  channelName = name
  const wall = name === 'wall'
  socialTitle.textContent = 'Lô #' + currentPlot.id + ' · ' + (homes[currentPlot.id] == null ? 'Land for sale' : names[currentPlot.n][homes[currentPlot.id]])
  mailTab.setAttribute('aria-pressed', !wall);
  wallTab.setAttribute('aria-pressed', wall)
  note.placeholder = wall ? 'Viết lên Wall của lô đất…' : 'Để lại thư cho lô đất này…'
  note.value = '';
  submitNote.textContent = wall ? 'Đăng bài' : 'Lưu thư'
  const list = posts[thread()] || []
  feed.replaceChildren()
  if (!list.length) feed.textContent = wall ? 'Chưa có bài đăng.' : 'Hộp thư trống.'
  for (let msg of list) {
    let row = document.createElement('article'), time = document.createElement('small')
    time.textContent = new Date(msg.ts).toLocaleString('vi-VN')
    row.append(time, msg.text);
    feed.append(row)
  }
  feed.scrollTop = 0
}

function openSocial(l, kind) {
  if (!visit || flight || reveal !== 1 || !l || l.id !== openLot?.id) return
  sound('tap');
  if (kind === 'wall') {
    foldWall(false);
    return
  }currentPlot = l;
  channel(kind)
  social.showModal()
}

function saveNote(e) {
  e.preventDefault()
  let text = note.value.trim();
  if (!text) return
  const id = thread()
  posts[id] = [{text, ts: Date.now()}, ...(posts[id] || [])]
  try {
    localStorage.setItem(storeKey, JSON.stringify(posts))
  }
  catch {
    storageLabel.textContent = 'Chỉ lưu trong phiên này'
  }
  sound('tap');
  channel(channelName);
  render()
}
