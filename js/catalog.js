// Chỉ được nạp bởi catalog.html. Đọc cùng dữ liệu với trang đảo.
const harborLabels = ['Nhà cảng', 'Đèn cảng', 'Tàu đi', 'Tàu về', 'Các góc quay của tàu'];
const phases = ['Sáng', 'Chiều', 'Tối', 'Rạng sáng'];
const modularItems = Object.values(modular.frames).map(f=>({
  ...f, lightFile:f.lights, lights:false, name:f.code+' · '+modular.plans[f.code].name+' · '+modular.styles[f.style]
}))
const categories = {
  'Nhà ghép gian': modularItems,
  'Nội thất': modularItems.flatMap(f=>f.floors.map((file,i)=>({file,name:f.name+(i?' · Lầu 1':' · Trệt')}))),
  'Đèn nhà': modularItems.map(item=>({name:item.name+' · Đèn',file:item.lightFile,lights:true})),
  'Kho cũ 2×2': houseModels[2],
  'Kho cũ 4×4': houseModels[4],
  'Công trình': landmarks.flatMap(item => [
    { name: item.name, file: item.day },
    { name: item.name + ' · Đèn', file: item.lights, lights: true }
  ]),
  'Thương cảng': [...wharfFiles, ...shipLightFiles].map((file, i) => ({
    name: i < 5 ? harborLabels[i] : harborLabels[i - 3] + ' · Đèn', file, lights: i === 1 || i >= 5
  })),
  'Bản đồ': [
    { name: 'Địa hình', file: terrainFile },
    { name: 'Nhà trên bản đồ', file: modular.atlas.file },
    { name: 'Ánh sáng cửa sổ', file: modular.atlas.lights, lights: true },
    ...propFiles.map((file, i) => ({ name: 'Cảnh vật · ' + phases[i], file }))
  ],
  'Nhạc': playlist.map(item => ({ ...item, name: item.title, music: true }))
};
const grid = document.querySelector('#grid');
if (!categories['Đèn nhà'].length) delete categories['Đèn nhà'];
const search = document.querySelector('input');
const nav = document.querySelector('nav');
const notice = document.querySelector('#status');
const allItems = Object.values(categories).flat();
let current = Object.keys(categories)[0];
let resetNotice;
const normalize = value => value.toLowerCase().normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').replaceAll('đ', 'd').replaceAll('×', 'x');

async function copyPath(node) {
  try {
    await navigator.clipboard.writeText(node.textContent);
    notice.textContent = 'Đã sao chép đường dẫn';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(node);
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    notice.textContent = 'Đã chọn đường dẫn. Dùng lệnh Sao chép trên thiết bị.';
  }
  notice.hidden = false;
  clearTimeout(resetNotice);
  resetNotice = setTimeout(() => { notice.hidden = true; }, 2400);
}

function createCard(item) {
  const card = document.querySelector('#asset').content.firstElementChild.cloneNode(true);
  const preview = card.querySelector('.preview');
  const path = card.querySelector('code');
  card.querySelector('h2').textContent = item.name;
  path.textContent = item.file;
  const copy = card.querySelector('button');
  copy.setAttribute('aria-label', 'Sao chép đường dẫn ' + item.name);
  copy.onclick = () => copyPath(path);
  if (item.music) {
    const audio = document.createElement('audio');
    audio.controls = true;
    audio.preload = 'none';
    audio.src = item.file;
    audio.onplay = () => {
      for (const el of grid.querySelectorAll('audio')) if (el !== audio) el.pause();
    };
    preview.replaceWith(audio);
    const credit = document.createElement('div');
    credit.className = 'credit';
    for (const [text, href] of [[item.artist, item.source], [item.license, item.licenseUrl]]) {
      if (!text) continue;
      if (credit.childNodes.length) credit.append(' · ');
      const link = document.createElement(href ? 'a' : 'span');
      if (href) { link.href = href; link.target = '_blank'; link.rel = 'noopener'; }
      link.textContent = text;
      credit.append(link);
    }
    if (item.note) credit.append(document.createElement('br'), item.note);
    card.append(credit);
  } else {
    const image = new Image();
    image.loading = 'lazy';
    image.decoding = 'async';
    image.alt = item.name;
    image.onload = () => { preview.dataset.size = image.naturalWidth + ' × ' + image.naturalHeight; };
    image.onerror = () => { preview.dataset.size = 'Không tìm thấy ảnh'; };
    image.src = item.file;
    if (item.lights) card.classList.add('lights');
    preview.href = item.file;
    preview.append(image);
  }
  return card;
}

function refreshCatalog() {
  const query = normalize(search.value.trim());
  const items = query
    ? allItems.filter(item => normalize(item.name + ' ' + item.file).includes(query))
    : categories[current];
  for (const button of nav.children) {
    button.setAttribute('aria-pressed', !query && button.textContent === current);
  }
  document.querySelector('.summary').textContent =
    (query ? 'Tìm trong tất cả danh mục' : current) + ' · ' + items.length + ' tệp';
  grid.querySelectorAll('audio').forEach(el => el.pause());
  grid.replaceChildren(...items.map(createCard));
  if (!items.length) grid.textContent = 'Không có kết quả. Thử tên khác hoặc xóa từ khóa.';
}

for (const label of Object.keys(categories)) {
  const button = document.createElement('button');
  button.textContent = label;
  button.onclick = () => { current = label; search.value = ''; refreshCatalog(); };
  nav.append(button);
}
search.oninput = refreshCatalog;
refreshCatalog();
