// Vẽ bằng PixiJS trên máy hỗ trợ WebGL, chuyển sang Canvas 2D khi cần.

const gpuCanvas = document.getElementById('residences')
const mobileApple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
let gpu = null, usedSprites = 0
function softwareMode() {
  gpu = null;
  gpuCanvas.hidden = true;
  document.documentElement.dataset.renderer = 'Canvas2D';
  render()
}

async function initRenderer() {
  if (mobileApple || localPreview || !window.PIXI) {
    softwareMode();
    return
  }
  if (!atlasReady) return
  try {
    const app = new PIXI.Application()
    await app.init({canvas: gpuCanvas, preference: 'webgl', autoStart: false, backgroundAlpha: 0, width: innerWidth, height: innerHeight, resolution: ratio, autoDensity: true, antialias: false, sharedTicker: false})
    const base = PIXI.Texture.from(sheet)
    // Use the same source for every atlas frame. Trilinear filtering reduces
    // subpixel shimmer on railings, glazing and roof tiles in the island view.
    base.source.autoGenerateMipmaps = true
    base.source.style.mipmapFilter = 'linear'
    const frames = new Map()
    for (let n of [2, 4]) {
      for (let i = 0; i < houseModels[n].length; i++) {
        const {x, y, width, height} = atlasFrame(n, i)
        const frame = new PIXI.Rectangle(x, y, width, height)
        frames.set(n + ':' + i, new PIXI.Texture({source: base.source, frame}))
      }
    }
    gpu = {app, frames, pool: []}
    gpuCanvas.addEventListener('webglcontextlost', softwareMode)
    document.documentElement.dataset.renderer = 'PixiJS WebGL'
    render()
  } catch (e) {
    console.warn('WebGL unavailable', e);
    softwareMode()
  }
}

function startSprites(W, H) {
  usedSprites = 0
  if (!gpu) return
  gpu.showHD = false
  const {app} = gpu
  if (app.screen.width !== W || app.screen.height !== H || app.renderer.resolution !== ratio) app.renderer.resize(W, H, ratio)
  app.stage.position.set(W / 2 + X, H / 2 + Y)
  app.stage.scale.set(s)
}

function drawSprite(n, m, x, y, alpha, hd, k = 1) {
  const tex = hd ? (hdTex ??= PIXI.Texture.from(hdImage)) : gpu.frames.get(n + ':' + m)
  const stage = gpu.app.stage
  let item
  if (hd) {
    // Nhà đang ghé thăm luôn vẽ cuối. Tách nó khỏi các sprite dùng chung atlas
    // để Pixi bỏ lệnh vẽ cũ trước khi giải phóng texture HD ở lần thăm tiếp.
    item = gpu.hdSprite ??= new PIXI.Sprite(tex)
    gpu.showHD = true
    if (stage.children.at(-1) !== item) stage.addChild(item)
  } else {
    item = gpu.pool[usedSprites++]
    if (!item) {
      item = new PIXI.Sprite(tex)
      gpu.pool.push(item)
      stage.addChild(item)
    }
  }
  item.texture = tex;
  item.alpha = alpha;
  item.visible = true
  item.position.set(x, y);
  item.scale.set(k * (hd ? .125 : .5))
}

function finishSprites() {
  if (!gpu) return
  if (gpu.hdSprite && !gpu.showHD) {
    gpu.hdSprite.destroy()
    gpu.hdSprite = null
  }
  for (let i = usedSprites; i < gpu.pool.length; i++) gpu.pool[i].visible = false
  gpuCanvas.hidden = houses.hidden
  try {
    gpu.app.render()
  } catch (e) {
    console.warn(e);
    softwareMode()
  }
}
