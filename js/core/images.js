// Tải ảnh theo nhu cầu. Chỉ cập nhật bản đồ sau khi khởi động xong.

const localPreview = location.protocol === "file:";
let mapStarted = false;

function loadPlate(url) {
  const image = new Image();
  image.onload = () => {
    if (mapStarted) render();
  };
  image.onerror = () => console.warn("Không tải được ảnh", url);
  image.src = url;
  return image;
}

// Những ảnh HD được đánh dấu trong data/houses.js sẽ thay riêng từng ô
// trong atlas ở bộ nhớ. Tệp ảnh gốc trên đĩa giữ nguyên.
async function applyHouseUpdates(original) {
  const changed = [];
  for (const size of [2, 4]) {
    houseModels[size].forEach((item, index) => {
      if (item.updateMap) changed.push({ size, index, file: item.file });
    });
  }
  if (!changed.length) return original;

  const surface = document.createElement("canvas");
  surface.width = original.naturalWidth;
  surface.height = original.naturalHeight;
  const context = surface.getContext("2d");
  context.drawImage(original, 0, 0);
  context.imageSmoothingQuality = "high";
  for (const { size, index, file } of changed) {
    const image = new Image();
    image.src = file;
    try {
      await image.decode();
      const { x, y, width, height } = atlasFrame(size, index);
      context.clearRect(x, y, width, height);
      context.drawImage(image, x, y, width, height);
    } catch (error) {
      console.warn("Giữ ảnh cũ trên bản đồ vì không đọc được", file, error);
    }
  }
  return surface;
}

function atlasFrame(size, index) {
  const small = size === 2;
  const width = small ? 224 : 448;
  const height = small ? 256 : 392;
  const cols = small ? 10 : 5;
  const x = (index % cols) * width;
  const y = (small ? 0 : 1280) + Math.floor(index / cols) * height;
  return { x, y, width, height };
}
