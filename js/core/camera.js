// Chế độ xem và giới hạn di chuyển trên bản đồ.

let X = 0, Y = 0, ratio, bounds
function normalView() {
  overview = false;
  s = 1;
  document.getElementById('wide').textContent = 'Toàn cảnh'
}

function districtView() {
  selectLot(null);
  overview = 'district';
  constrain();
  render()
}

function wideMap() {
  if (overview === true) {
    resetView();
    selectLot(null);
    return
  }
  overview = true;
  selectLot(null);
  X = Y = 0;
  constrain();
  render()
}

function mountainView() {
  normalView();
  X = 495;
  Y = 1004;
  constrain();
  selectLot(null)
}

function constrain() {
  if (overview === 'district') {
    const top = innerWidth <= 800 && innerHeight > 480 ? 126 : 72, bottom = innerWidth <= 800 ? 69 : 76
    s = Math.min(1, (innerWidth - 24) / 1390, (innerHeight - top - bottom) / 930)
    s = Math.max(.18, s);
    X = 0;
    Y = (top - bottom) * .5 - 19 * s
    document.getElementById('wide').textContent = 'Toàn cảnh'
    return
  }
  if (overview) {
    s = Math.max(.045, Math.min(1, (innerWidth - 22) / 5180, (innerHeight - (innerHeight < 500 ? 99 : 128)) / 2690));
    X = 0;
    Y = 85 * s + (innerHeight < 500 ? 6 : 14)
    document.getElementById('wide').textContent = 'Về 100%'
    return
  }

  function limit(offset, lo, hi, width) {
    if(transit && !visit && monumentID<0){lo*=s;hi*=s}
    if (width >= hi - lo) return -(lo + hi) / 2
    return Math.max(width / 2 - hi, Math.min(-lo - width / 2, offset))
  }
  X = limit(X, bounds[0], bounds[1], innerWidth)
  Y = limit(Y, bounds[2], bounds[3], innerHeight)
  document.documentElement.classList.toggle('atTop', atTop())
}

function resetView(refresh = true) {
  normalView();
  X = 0;
  Y = 0;
  constrain();
  if (refresh) render()
}

function go(i) {
  normalView();
  const [x, y] = bridges[i];
  X = y - x;
  Y = -(x + y) * .53;
  constrain();
  selectLot(null)
}

function atTop() {
  const k=transit && !visit && monumentID<0 && !overview?s:1
  return innerHeight >= (bounds[3] - bounds[2])*k || Y >= -bounds[2]*k - innerHeight / 2 - .01
}
