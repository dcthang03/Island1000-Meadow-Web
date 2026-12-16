// Âm thanh trò chơi và hiệu ứng thi công dùng Web Audio.

let audioCtx, workBuffer, source, muted = false

function sound(name) {
  if (muted) return
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)()
    const ac = audioCtx
    if (ac.state !== 'running') ac.resume().catch (() => {})
    const notes = {tap: [520], house: [659, 880], build: [392, 523, 784], done: [523, 659, 784, 1047]}
    notes[name].forEach((f, i) => {
      const t = ac.currentTime + i * .068, o = ac.createOscillator(), g = ac.createGain()
      o.type = 'triangle';
      o.frequency.value = f
      g.gain.setValueAtTime(.0001, t);
      g.gain.linearRampToValueAtTime(.125, t + .006)
      g.gain.exponentialRampToValueAtTime(.0001, t + .24)
      o.connect(g);
      g.connect(ac.destination);
      o.start(t);
      o.stop(t + .25)
    })
  } catch {}
}

function toolsBuffer(ac) {
  const rate = 22050, buf = ac.createBuffer(1, rate * 15, rate), out = buf.getChannelData(0), tau = Math.PI * 2
  for (let cycle = 0; cycle < 5; cycle++) {
    let low = 0, mid = 0
    for (let i = 0; i < rate * 1.64; i++) {
      let t = i / rate, r = Math.random() * 2 - 1
      low += .17 * (r - low);
      mid += .72 * (r - mid)
      let stroke = Math.sin(tau * 1.54 * t), amp = Math.abs(stroke) ** .72
      let teeth = .7 + .3 * Math.sin(tau * (137 * t - 5 * Math.cos(tau * 1.54 * t)))
      out[cycle * rate * 3 + i] = .25 * amp * teeth * (mid - low) * (stroke > 0 ? 1 : .65) * Math.min(1, (1.64 - t) * 25)
    }
    for (let hit of [1.68, 2.05, 2.51]) {
      let base = Math.round((cycle * 3 + hit) * rate), pitch = 175 + Math.random() * 41
      for (let i = 0; i < rate * .45; i++) {
        let t = i / rate
        out[base + i] += .39 * Math.sin(tau * pitch * t) * Math.exp(-34 * t) + .23 * (Math.random() * 2 - 1) * Math.exp(-145 * t) + .12 * Math.sin(tau * 1370 * t) * Math.exp(-22 * t) + .08 * Math.sin(tau * 2440 * t) * Math.exp(-14 * t)
      }
    }
  }
  return buf
}

function syncTools() {
  if (source) {
    try {
      source.stop()
    } catch {}source = null
  }
  if (!audioCtx || muted) return
  let start = Math.max(...Array.from(jobs.values()).filter(j => j.map === homes).map(j => j.start))
  let offset = Math.max(0, (Date.now() - start) / 1000)
  if (offset >= 15) return
  try {
    workBuffer ??= toolsBuffer(audioCtx)
    source = audioCtx.createBufferSource();
    source.buffer = workBuffer
    source.connect(audioCtx.destination);
    source.start(0, offset)
  } catch {}
}

function switchSound() {
  muted = !muted;
  soundButtonUI();
  radioPrefs()
  sound('tap');
  syncTools();
  radioPlay()
}
