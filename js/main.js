// Khởi động sau khi trình duyệt đã nạp cấu hình và các nhóm chức năng.

function animate(now) {
  moveCamera(now)
  construction()
  let dt = Math.max(0, Math.min(transit ? .25 : .06, (now - lastTime) / 1000));
  advanceShip(Math.max(0, Math.min(.25, (now - lastTime) / 1000)));
  lastTime = now
  if (!ground.hidden) {
    if (carsOn && !document.hidden) advance(dt)
    let old = c;
    c = traffic.getContext('2d')
    c.resetTransform()
    c.clearRect(0, 0, traffic.width, traffic.height)
    c.save();
    c.setTransform(ground.getContext('2d').getTransform())
    waterLight(now);
    reflections(now);
    packet(now)
    if (carsOn && transit && streetsReady()) paintTransit(now)
    if (carsOn && !transit) fleet.map(pose).filter(({x, y}) => Math.abs((x - y) * s + X) < innerWidth / 2 + 32 * s && Math.abs((x + y) * .53 * s + Y) < innerHeight / 2 + 32 * s).sort((a, b) => a.x + a.y - b.x - b.y).forEach(automobile)
    c.restore();
    c = old
  }
  if (ground.hidden) packetLamps.hidden = true
  if (ground.hidden || !carsOn) busLightCanvas.hidden=true
  requestAnimationFrame(animate)
}

document.addEventListener('visibilitychange',()=>{lastTime=performance.now()})

onresize = () => {
  if (monumentID >= 0) {
    readPlace(monumentID);
    return
  }
  if (visit) {
    if (flight?.exit) {
      moveCamera(flight.time + 3000);
      return
    }
    finishCamera({to: destination(openLot)})
    if (!streamPanel.hidden) sizeComposer()
  } else constrain()
  render()
};

function startIsland() {
  bindControls();
  portArt[0] = loadPlate(wharfFiles[0]);
  portArt[2] = loadPlate(wharfFiles[2]);
  props[0] = meadow?.sheet || loadPlate(propFiles[0]);
  mapStarted = true;
  draw();
  restoreWork();

  if (storageNotice) hint.textContent = storageNotice
  if (!seenIsland && !storageNotice) {
    showcase();
  } else {
    overview = true;
    constrain();
    render();
  }

  sheet.onload = async () => {
    if (sheet.naturalWidth !== modular.atlas.width || sheet.naturalHeight !== modular.atlas.height) {
      console.warn("Kích thước atlas nhà không khớp dữ liệu.");
      return;
    }
    atlasReady = true;
    initRenderer();
    render();
    if (selected && !choices.hidden && !comparison) {
      const pos = choices.scrollTop;
      menu(false);
      choices.scrollTop = pos;
    }
  };
  sheet.onerror = () => console.warn("Không tải được bộ ảnh nhà", modular.atlas.file);
  sheet.src = modular.atlas.file;
  terrain.onload = () => {
    terrainReady = true;
    render();
  };
  terrain.onerror = () => {
    hint.hidden = false;
    hint.textContent = "Thiếu ảnh địa hình. Kiểm tra thư mục assets/world.";
  };
  terrain.src = terrainFile;
  radioUI();
  radioPlay();
}

startIsland();
