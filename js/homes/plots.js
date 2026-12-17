// Persist one atomic snapshot. A job keeps the unmodified house until completion.
const homeKey = 'Island1000.meadow100.modular.v1'
const plans = modular.plans, styles = modular.styles
let plots = [], selected = null, demo = null, showing = false
let saveBlocked = false, storageNotice = '', seenIsland = false
const state = {version: 1, plotVersion: modular.plot.version, lots: {}, work: {}, migration: {}, preserved: {}}
const personal = state.lots
let homes = personal

function residence(variant, style) {
  const p = plans[variant]
  return {variant, core: p.core, style, orientation: 'S', anchor: [...p.anchor],
    modules: p.blocks.map(b => b.id)}
}

function validHome(h) {
  if (!h || !Object.hasOwn(plans, h.variant) || !Object.hasOwn(styles, h.style)) return false
  const ref = residence(h.variant, h.style)
  return ref.core === h.core && ref.orientation === h.orientation &&
    JSON.stringify(ref.modules) === JSON.stringify(h.modules) && JSON.stringify(ref.anchor) === JSON.stringify(h.anchor)
}

function allowedBuild(current, target) {
  if (!validHome(target)) return false
  return current ? plans[current.variant].next.includes(target.variant) && current.style === target.style :
    target.core === target.variant
}

function homeName(h) {
  return h.variant + ' · ' + plans[h.variant].name + ' · ' + styles[h.style]
}

function saveIsland() {
  try {
    if (!saveBlocked) {
      localStorage.setItem(homeKey, JSON.stringify(state))
      return
    }
  } catch {}
  storageNotice = 'Không thể lưu. Thay đổi chỉ được giữ trong phiên này.'
  hint.hidden = false
  hint.textContent = storageNotice
}

function migrateHomes() {
  const old = 'Island1000.meadow100.v1'
  const raw = [old, old + '.tier', old + '.work'].map(k => localStorage.getItem(k))
  if (raw.every(value => value === null)) return
  seenIsland = true
  const backup = homeKey + '.backup'
  try {
    if (localStorage.getItem(backup) === null) localStorage.setItem(backup, JSON.stringify(raw))
  } catch {
    saveBlocked = true
  }
  const [houses, ranks, work] = raw.map((value, i) => {
    try { return JSON.parse(value) || (i === 2 ? [] : {}) }
    catch { state.preserved['legacy-' + i] = value; return i === 2 ? [] : {} }
  })
  for (const [id, index] of Object.entries(houses)) {
    const group = ranks[id] >= 3 ? 4 : 2
    const source = group + ':' + index
    const item = modular.legacy[source]
    const approx = !item || item.approx || ![1,2,3,4,5].includes(ranks[id])
    const h = residence(item?.variant || 'B1', item?.style || 'nang')
    state.migration[id] = {source, variant: h.variant, approx, unknown: !item}
    if (approx) state.preserved[id] = {index, group, original: ranks[id]}
    personal[id] = h
  }
  if (Array.isArray(work)) for (const entry of work) {
    if (!Array.isArray(entry)) continue
    const [id, start] = entry
    if (!personal[id] || !Number.isFinite(start) || Date.now() - start >= buildSeconds * 1000) continue
    state.work[id] = {start, target: personal[id], migrated: true}
    delete personal[id]
  }
  saveIsland()
}

// 05.1 stores the origin relative to the lot ID, never an absolute map point.
// Move only known origins. Rebuild neither the family nor an active job.
function reanchor(h) {
  const old = modular.plot.previousAnchors[h?.core]
  if (old && plans[h.variant]?.core===h.core && JSON.stringify(old)===JSON.stringify(h.anchor))
    return {...h, anchor:[...plans[h.variant].anchor]}
  return h
}

function loadIsland() {
  try {
    const raw = localStorage.getItem(homeKey)
    if (raw === null) return migrateHomes()
    seenIsland = true
    const saved = JSON.parse(raw)
    if (saved.version !== state.version || !saved.lots || !saved.work) throw Error('schema')
    const migrate = (saved.plotVersion ?? 1)===1
    if (!migrate && saved.plotVersion!==state.plotVersion) throw Error('plot schema')
    state.preserved = saved.preserved || {}
    state.migration = saved.migration || {}
    for (const [id, original] of Object.entries(saved.lots)) {
      const h=migrate?reanchor(original):original
      if (validHome(h)) personal[id] = h
      else state.preserved['lot-' + id] = original
    }
    for (const [id, original] of Object.entries(saved.work)) {
      const j=migrate?{...original,target:reanchor(original?.target)}:original
      const migrated = j?.migrated === true && !personal[id] && state.migration[id]?.variant === j.target?.variant
      if (Number.isFinite(j?.start) && validHome(j.target) && (migrated || allowedBuild(personal[id], j.target))) state.work[id] = j
      else state.preserved['work-' + id] = original
    }
    if (migrate) {
      const backup=homeKey+'.before-plots-06'
      if (localStorage.getItem(backup)===null) localStorage.setItem(backup,raw)
      saveIsland()
    }
  } catch {
    saveBlocked = true
    storageNotice = 'Không đọc được dữ liệu lưu. Bản cũ được giữ nguyên.'
  }
}
loadIsland()

function showcase() {
  if (visit) return
  if (!demo) {
    demo = {}
    const keys = Object.keys(modular.frames)
    let index = 0
    for (let i = 1; i <= sites.length; i++) if (i % 6) {
      const {code, style} = modular.frames[keys[(index++ * 17) % keys.length]]
      demo[i] = residence(code, style)
    }
  }
  showing = !showing
  homes = showing ? demo : personal
  syncTools()
  tour.textContent = showing ? 'Đảo của tôi' : 'Đảo mẫu'
  tour.setAttribute('aria-pressed', showing)
  selectLot(null)
  hint.hidden = false
  hint.textContent = showing ? 'Đảo mẫu · Chọn “Đảo của tôi” để xây và lưu nhà' : storageNotice || 'Chọn lô đất để xây nhà'
  overview = true
  constrain()
  render()
}
