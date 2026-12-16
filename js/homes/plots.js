// Dữ liệu nhà đã xây và chế độ xem đảo mẫu.

let plots = [], selected = null, homes = {}, key = 'Island1000.meadow100.v1'
try {
  homes = JSON.parse(localStorage.getItem(key) || '{}')
} catch {}

const names = {
  2: houseModels[2].map(item => item.name),
  4: houseModels[4].map(item => item.name)
};
const designsPerStyle = { 2: 10, 4: 5 };

let personal = homes, demo = null, showing = false

let rank = {}, ownRank = rank, sampleRank = {}
try {
  Object.assign(rank, JSON.parse(localStorage.getItem(key + '.tier') || '{}'))
} catch {}

function options(t) {
  const n = t < 3 ? 2 : 4
  return names[n].map((name, m) => m).filter(m => t > 2 || (t === 1 ? plan(n, m).count === 1 : plan(n, m).count > 1))
}

function localStorageSeen() {
  try {
    return !!localStorage.getItem(key)
  } catch {
    return false
  }
}

function showcase() {
  if (!demo) {
    demo = {}
    for (let i = 1; i <= sites.length; i++) if (i % 6) {
      const t = sampleRank[i] = 1 + (i * 17 + Math.floor(i / 9)) % 5, pool = options(t)
      demo[i] = pool[(i * 7 + Math.floor(i / 3)) % pool.length]
    }
  }
  showing = !showing;
  homes = showing ? demo : personal;
  rank = showing ? sampleRank : ownRank;
  syncTools()
  tour.textContent = showing ? 'Đảo của tôi' : 'Đảo mẫu'
  tour.setAttribute('aria-pressed', showing)
  selectLot(null);
  hint.hidden = false;
  hint.textContent = showing ? 'Đảo mẫu · Chọn “Đảo của tôi” để xây và lưu nhà' : 'Chọn lô đất để xây nhà'
  overview = true;
  constrain();
  render()
}
