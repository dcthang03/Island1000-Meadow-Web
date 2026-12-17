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

// Chỉ dành cho thư viện kiến trúc lưu trữ ở blender-preview.html.
function atlasFrame(size, index) {
  const small = size === 2;
  const width = small ? 224 : 448;
  const height = small ? 256 : 392;
  const cols = small ? 10 : 5;
  const x = (index % cols) * width;
  const y = (small ? 0 : 1280) + Math.floor(index / cols) * height;
  return { x, y, width, height };
}
