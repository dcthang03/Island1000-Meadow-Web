// Mỗi dòng ứng với một mẫu trong atlas và một ảnh HD khi ghé thăm.
// Giữ thứ tự để những nhà đã xây vẫn trỏ tới mẫu cũ.
// frame = [mép trên, mép dưới] của nhà, dùng để đặt camera.
// Khi thay ảnh HD, thêm thuộc tính updateMap: true vào dòng đó để cập nhật cả bản đồ.
// Đổi thành false để dùng lại ảnh gốc trên đảo.
const useBlenderHouses = true;
const artRoot = "assets/models/" + artVersion + "/";
const houseAtlas = useBlenderHouses ? artRoot + "houses-blender/city.webp" : "assets/models/houses/atlas.webp";
const glassFile = useBlenderHouses ? artRoot + "houses-blender/city-lights.webp" : "assets/models/houses/windows.webp";
const houseModels = {
  2: [
    { name: "Nhà vườn · Nắng", file: "assets/models/houses/2x2/01-nha-vuon-nang.webp", frame: [-18.5, 56.0] },
    { name: "Nhà phố · Nắng", file: "assets/models/houses/2x2/02-nha-pho-nang.webp", frame: [-26.0, 56.0] },
    { name: "Nhà gạch · Nắng", file: "assets/models/houses/2x2/03-nha-gach-nang.webp", frame: [-31.5, 56.0] },
    { name: "Nhà hiên · Nắng", file: "assets/models/houses/2x2/04-nha-hien-nang.webp", frame: [-17.0, 56.0] },
    { name: "Nhà lệch tầng · Nắng", file: "assets/models/houses/2x2/05-nha-lech-tang-nang.webp", frame: [-26.0, 56.0] },
    { name: "Nhà mái đôi · Nắng", file: "assets/models/houses/2x2/06-nha-mai-doi-nang.webp", frame: [-18.0, 56.0] },
    { name: "Nhà sân trong · Nắng", file: "assets/models/houses/2x2/07-nha-san-trong-nang.webp", frame: [-14.5, 56.0] },
    { name: "Nhà sân thượng · Nắng", file: "assets/models/houses/2x2/08-nha-san-thuong-nang.webp", frame: [-18.0, 56.0] },
    { name: "Nhà góc · Nắng", file: "assets/models/houses/2x2/09-nha-goc-nang.webp", frame: [-26.0, 56.0] },
    { name: "Nhà hồ bơi · Nắng", file: "assets/models/houses/2x2/10-nha-ho-boi-nang.webp", frame: [-20.0, 56.0] },
    { name: "Nhà vườn · Biển", file: "assets/models/houses/2x2/11-nha-vuon-bien.webp", frame: [-26.0, 56.0] },
    { name: "Nhà phố · Biển", file: "assets/models/houses/2x2/12-nha-pho-bien.webp", frame: [-39.0, 56.0] },
    { name: "Nhà gạch · Biển", file: "assets/models/houses/2x2/13-nha-gach-bien.webp", frame: [-44.5, 56.0] },
    { name: "Nhà hiên · Biển", file: "assets/models/houses/2x2/14-nha-hien-bien.webp", frame: [-30.0, 56.0] },
    { name: "Nhà lệch tầng · Biển", file: "assets/models/houses/2x2/15-nha-lech-tang-bien.webp", frame: [-39.0, 56.0] },
    { name: "Nhà mái đôi · Biển", file: "assets/models/houses/2x2/16-nha-mai-doi-bien.webp", frame: [-31.0, 56.0] },
    { name: "Nhà sân trong · Biển", file: "assets/models/houses/2x2/17-nha-san-trong-bien.webp", frame: [-27.5, 56.0] },
    { name: "Nhà sân thượng · Biển", file: "assets/models/houses/2x2/18-nha-san-thuong-bien.webp", frame: [-18.0, 56.0] },
    { name: "Nhà góc · Biển", file: "assets/models/houses/2x2/19-nha-goc-bien.webp", frame: [-39.0, 56.0] },
    { name: "Nhà hồ bơi · Biển", file: "assets/models/houses/2x2/20-nha-ho-boi-bien.webp", frame: [-27.5, 56.0] },
    { name: "Nhà vườn · Thông", file: "assets/models/houses/2x2/21-nha-vuon-thong.webp", frame: [-18.5, 56.0] },
    { name: "Nhà phố · Thông", file: "assets/models/houses/2x2/22-nha-pho-thong.webp", frame: [-57.5, 56.0] },
    { name: "Nhà gạch · Thông", file: "assets/models/houses/2x2/23-nha-gach-thong.webp", frame: [-31.5, 56.0] },
    { name: "Nhà hiên · Thông", file: "assets/models/houses/2x2/24-nha-hien-thong.webp", frame: [-17.0, 56.0] },
    { name: "Nhà lệch tầng · Thông", file: "assets/models/houses/2x2/25-nha-lech-tang-thong.webp", frame: [-26.5, 56.0] },
    { name: "Nhà mái đôi · Thông", file: "assets/models/houses/2x2/26-nha-mai-doi-thong.webp", frame: [-18.0, 56.0] },
    { name: "Nhà sân trong · Thông", file: "assets/models/houses/2x2/27-nha-san-trong-thong.webp", frame: [-14.5, 56.0] },
    { name: "Nhà sân thượng · Thông", file: "assets/models/houses/2x2/28-nha-san-thuong-thong.webp", frame: [-18.0, 56.0] },
    { name: "Nhà góc · Thông", file: "assets/models/houses/2x2/29-nha-goc-thong.webp", frame: [-26.0, 56.0] },
    { name: "Nhà hồ bơi · Thông", file: "assets/models/houses/2x2/30-nha-ho-boi-thong.webp", frame: [-20.0, 56.0] },
    { name: "Nhà vườn · Đào", file: "assets/models/houses/2x2/31-nha-vuon-dao.webp", frame: [-31.5, 56.0] },
    { name: "Nhà phố · Đào", file: "assets/models/houses/2x2/32-nha-pho-dao.webp", frame: [-26.0, 56.0] },
    { name: "Nhà gạch · Đào", file: "assets/models/houses/2x2/33-nha-gach-dao.webp", frame: [-44.5, 56.0] },
    { name: "Nhà hiên · Đào", file: "assets/models/houses/2x2/34-nha-hien-dao.webp", frame: [-30.0, 56.0] },
    { name: "Nhà lệch tầng · Đào", file: "assets/models/houses/2x2/35-nha-lech-tang-dao.webp", frame: [-39.0, 56.0] },
    { name: "Nhà mái đôi · Đào", file: "assets/models/houses/2x2/36-nha-mai-doi-dao.webp", frame: [-31.0, 56.0] },
    { name: "Nhà sân trong · Đào", file: "assets/models/houses/2x2/37-nha-san-trong-dao.webp", frame: [-27.5, 56.0] },
    { name: "Nhà sân thượng · Đào", file: "assets/models/houses/2x2/38-nha-san-thuong-dao.webp", frame: [-18.0, 56.0] },
    { name: "Nhà góc · Đào", file: "assets/models/houses/2x2/39-nha-goc-dao.webp", frame: [-39.0, 56.0] },
    { name: "Nhà hồ bơi · Đào", file: "assets/models/houses/2x2/40-nha-ho-boi-dao.webp", frame: [-27.5, 56.0] },
    { name: "Nhà vườn · Trăng", file: "assets/models/houses/2x2/41-nha-vuon-trang.webp", frame: [-44.5, 56.0] },
    { name: "Nhà phố · Trăng", file: "assets/models/houses/2x2/42-nha-pho-trang.webp", frame: [-39.0, 56.0] },
    { name: "Nhà gạch · Trăng", file: "assets/models/houses/2x2/43-nha-gach-trang.webp", frame: [-57.5, 56.0] },
    { name: "Nhà hiên · Trăng", file: "assets/models/houses/2x2/44-nha-hien-trang.webp", frame: [-43.0, 56.0] },
    { name: "Nhà lệch tầng · Trăng", file: "assets/models/houses/2x2/45-nha-lech-tang-trang.webp", frame: [-52.5, 56.0] },
    { name: "Nhà mái đôi · Trăng", file: "assets/models/houses/2x2/46-nha-mai-doi-trang.webp", frame: [-44.0, 56.0] },
    { name: "Nhà sân trong · Trăng", file: "assets/models/houses/2x2/47-nha-san-trong-trang.webp", frame: [-40.5, 56.0] },
    { name: "Nhà sân thượng · Trăng", file: "assets/models/houses/2x2/48-nha-san-thuong-trang.webp", frame: [-18.5, 56.0] },
    { name: "Nhà góc · Trăng", file: "assets/models/houses/2x2/49-nha-goc-trang.webp", frame: [-52.0, 56.0] },
    { name: "Nhà hồ bơi · Trăng", file: "assets/models/houses/2x2/50-nha-ho-boi-trang.webp", frame: [-46.0, 56.0] }
  ],
  4: [
    { name: "Biệt thự · Nắng", file: "assets/models/houses/4x4/01-biet-thu-nang.webp", frame: [-28.0, 113.0] },
    { name: "Chung cư · Nắng", file: "assets/models/houses/4x4/02-chung-cu-nang.webp", frame: [-48.5, 113.5] },
    { name: "Nhà đôi · Nắng", file: "assets/models/houses/4x4/03-nha-doi-nang.webp", frame: [-25.0, 113.0] },
    { name: "Dinh thự · Nắng", file: "assets/models/houses/4x4/04-dinh-thu-nang.webp", frame: [-27.0, 113.5] },
    { name: "Khu nhà vườn · Nắng", file: "assets/models/houses/4x4/05-khu-nha-vuon-nang.webp", frame: [-16.5, 113.0] },
    { name: "Biệt thự · Biển", file: "assets/models/houses/4x4/06-biet-thu-bien.webp", frame: [-41.0, 113.5] },
    { name: "Chung cư · Biển", file: "assets/models/houses/4x4/07-chung-cu-bien.webp", frame: [-61.5, 113.0] },
    { name: "Nhà đôi · Biển", file: "assets/models/houses/4x4/08-nha-doi-bien.webp", frame: [-38.0, 113.0] },
    { name: "Dinh thự · Biển", file: "assets/models/houses/4x4/09-dinh-thu-bien.webp", frame: [-40.0, 113.5] },
    { name: "Khu nhà vườn · Biển", file: "assets/models/houses/4x4/10-khu-nha-vuon-bien.webp", frame: [-29.5, 113.0] },
    { name: "Biệt thự · Thông", file: "assets/models/houses/4x4/11-biet-thu-thong.webp", frame: [-28.0, 113.0] },
    { name: "Chung cư · Thông", file: "assets/models/houses/4x4/12-chung-cu-thong.webp", frame: [-74.5, 113.0] },
    { name: "Nhà đôi · Thông", file: "assets/models/houses/4x4/13-nha-doi-thong.webp", frame: [-25.0, 113.0] },
    { name: "Dinh thự · Thông", file: "assets/models/houses/4x4/14-dinh-thu-thong.webp", frame: [-27.0, 113.0] },
    { name: "Khu nhà vườn · Thông", file: "assets/models/houses/4x4/15-khu-nha-vuon-thong.webp", frame: [-16.5, 113.0] },
    { name: "Biệt thự · Đào", file: "assets/models/houses/4x4/16-biet-thu-dao.webp", frame: [-41.0, 113.0] },
    { name: "Chung cư · Đào", file: "assets/models/houses/4x4/17-chung-cu-dao.webp", frame: [-48.5, 113.5] },
    { name: "Nhà đôi · Đào", file: "assets/models/houses/4x4/18-nha-doi-dao.webp", frame: [-38.0, 113.0] },
    { name: "Dinh thự · Đào", file: "assets/models/houses/4x4/19-dinh-thu-dao.webp", frame: [-40.0, 113.5] },
    { name: "Khu nhà vườn · Đào", file: "assets/models/houses/4x4/20-khu-nha-vuon-dao.webp", frame: [-29.5, 113.0] },
    { name: "Biệt thự · Trăng", file: "assets/models/houses/4x4/21-biet-thu-trang.webp", frame: [-54.0, 113.0] },
    { name: "Chung cư · Trăng", file: "assets/models/houses/4x4/22-chung-cu-trang.webp", frame: [-61.5, 113.0] },
    { name: "Nhà đôi · Trăng", file: "assets/models/houses/4x4/23-nha-doi-trang.webp", frame: [-51.0, 113.0] },
    { name: "Dinh thự · Trăng", file: "assets/models/houses/4x4/24-dinh-thu-trang.webp", frame: [-53.0, 113.5] },
    { name: "Khu nhà vườn · Trăng", file: "assets/models/houses/4x4/25-khu-nha-vuon-trang.webp", frame: [-42.5, 113.5] }
  ]
};

if (useBlenderHouses) {
  for (const n of [2, 4]) houseModels[n].forEach((item, m) => {
    item.file = item.file.replace("assets/models/houses/", artRoot + "houses-blender/");
    item.lights = item.file.replace(n + "x" + n + "/", "lights/");
    item.frame = houseFrames[n][m];
  });
  landmarks.forEach((place, id) => {
    place.day = place.day.replace("assets/models/landmarks/", artRoot + "landmarks-blender/");
    place.lights = place.lights.replace("assets/models/landmarks/", artRoot + "landmarks-blender/");
    place.bounds = civicBounds[id];
  });
  wharfFiles.forEach((file, i) => {
    wharfFiles[i] = file.replace("assets/models/harbor/", artRoot + "harbor-blender/");
  });
}
const shipLightFiles = useBlenderHouses
  ? wharfFiles.slice(2).map(file => file.replace(".webp", "-lights.webp"))
  : [];
