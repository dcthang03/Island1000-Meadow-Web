// Meadow Radio. Nguồn nhạc và thông tin tác giả nằm trong data/music.js.

const radioEl = id => document.getElementById(id), radioPanel = radioEl('radio'), volumeEl = radioEl('musicVol'), radioToggle = radioEl('musicSwitch'), player = new Audio()
const soundButton = document.querySelector('nav [aria-label="Âm thanh"]')
let song = 0, musicWanted = true, musicGain = null
let playbackRequest = 0, needsMusicTap = false
try {
  const pref = JSON.parse(localStorage.getItem('meadow.radio') || '{}');
  volumeEl.value = pref.vol ?? 35;
  musicWanted = pref.play ?? true;
  muted = pref.muted === true
} catch {}

function soundButtonUI() {
  soundButton.textContent = muted ? '🔇' : '🔊'
  soundButton.setAttribute('aria-pressed', !muted)
}
soundButtonUI()
function radioPrefs() {
  try {
    localStorage.setItem('meadow.radio', JSON.stringify({vol: volumeEl.value, play: musicWanted, muted}))
  } catch {}
}

function updateMusicCredit(item) {
  const box = radioEl("songCredit");
  box.replaceChildren();
  const add = (text, url) => {
    if (!text) return;
    if (box.childNodes.length) box.append(" · ");
    if (!url) {
      box.append(text);
      return;
    }
    const link = document.createElement("a");
    link.textContent = text;
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener";
    box.append(link);
  };
  if (item.artist) add("Nhạc của " + item.artist, item.artistUrl);
  add(item.license, item.licenseUrl);
  if (item.source) add("Bản gốc ↗", item.source);
  if (item.note) box.append(document.createElement("br"), item.note);
}

function radioUI() {
  const playing = musicWanted && !player.paused && !muted && (!musicGain || audioCtx.state === 'running')
  radioToggle.textContent = playing ? '♫  ' + (song + 1) + '/' + playlist.length : needsMusicTap ? '♫ Bắt đầu' : '♫ Nhạc'
  radioToggle.setAttribute('aria-label', needsMusicTap ? 'Bắt đầu phát nhạc' : 'Nhạc nền')
  radioEl('musicPlay').textContent = playing ? 'Tắt nhạc' : 'Bật nhạc'
  if (playlist[song]) updateMusicCredit(playlist[song])
  Array.from(radioEl('trackList').children).forEach((b, i) => b.setAttribute('aria-pressed', i === song))
}

function gainChange() {
  const amount = volumeEl.value / 100
  if (musicGain) musicGain.gain.setTargetAtTime(amount, audioCtx.currentTime, .04)
  else player.volume = amount
}

function radioPlay() {
  if (!playlist.length) {
    radioEl("radioState").textContent = "Chưa có bài nhạc.";
    return
  }
  const request = ++playbackRequest
  const status = radioEl('radioState')
  status.textContent = ''
  needsMusicTap = false
  if (!musicWanted || muted || document.hidden) {
    player.pause();
    radioUI();
    return
  }
  if (mobileApple) {
    try {
      audioCtx ??= new (window.AudioContext || window.webkitAudioContext)()
      if (!musicGain) {
        const bus = audioCtx.createGain()
        audioCtx.createMediaElementSource(player).connect(bus);
        bus.connect(audioCtx.destination);
        musicGain = bus
      }
      audioCtx.resume().then(() => {
        if (request !== playbackRequest) return
        if (!player.paused) {
          needsMusicTap = false;
          status.textContent = ''
        }
        radioUI()
      }, () => {})
      if (audioCtx.state !== 'running') {
        needsMusicTap = true
        status.textContent = 'Chạm Bắt đầu để nghe nhạc.'
      }
    } catch {}
  }
  if (!player.src) player.src = playlist[song].file
  gainChange()
  player.play().then(() => {
    if (request !== playbackRequest) return
    if (!musicGain || audioCtx.state === 'running') {
      needsMusicTap = false;
      status.textContent = ''
    }
    radioUI()
  }, error => {
    if (request !== playbackRequest || error.name === 'AbortError') return
    needsMusicTap = error.name === 'NotAllowedError'
    status.textContent = needsMusicTap
    ? 'Chạm Bắt đầu để nghe nhạc.'
    : 'Không phát được nhạc. Bấm Bật nhạc để thử lại.'
    radioUI()
  })
}

function playSong(index) {
  if (!playlist[index]) return
  if (muted) {
    muted = false;
    soundButtonUI()
  }
  song = index;
  musicWanted = true;
  player.src = playlist[song].file;
  radioPrefs();
  radioUI();
  radioPlay()
}
playlist.forEach(({title}, i) => {
  const b = document.createElement('button');
  b.className = 'track';
  b.textContent = String(i + 1).padStart(2, '0') + '   ·   ' + title;
  b.onclick = () => playSong(i);
  radioEl('trackList').append(b)
})
player.onplay = player.onpause = radioUI
player.onended = () => {
  if (musicWanted && !muted) playSong((song + 1) % playlist.length)
}
volumeEl.oninput = () => {
  gainChange();
  radioPrefs()
}
radioEl('musicNext').onclick = () => playSong((song + 1) % playlist.length)
radioEl('musicPlay').onclick = () => {
  musicWanted = muted || player.paused || (musicGain && audioCtx.state !== 'running')
  if (muted) {
    muted = false;
    soundButtonUI()
  }
  radioPrefs();
  radioPlay()
}

function toggleRadio() {
  radioPanel.hidden = !radioPanel.hidden
  radioToggle.setAttribute('aria-expanded', !radioPanel.hidden)
}
radioToggle.onclick = () => {
  if (needsMusicTap) {
    radioPlay();
    return
  }
  toggleRadio()
}
radioEl('radioClose').onclick = toggleRadio
function firstMusic(e) {
  if (!e.isTrusted || !musicWanted || muted || radioPanel.contains(e.target) || e.target.closest?.('#musicSwitch, nav [aria-label="Âm thanh"]')) return
  if (player.paused || (musicGain && audioCtx.state !== 'running')) radioPlay()
}
for (const evt of ['click', 'touchend', 'keydown']) document.addEventListener(evt, firstMusic, true)
document.addEventListener('visibilitychange', radioPlay)
