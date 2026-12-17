// Số thứ tự bắt đầu từ 0 (Quốc hội), tiếp theo là chín lĩnh vực.
// placement = [x, y, tỉ lệ, rộng, sâu, xoay]. bounds = [trái, trên, phải, dưới].
const landmarks = [
  {
    name: "Quốc hội Hải Đăng",
    field: "Trung tâm đảo",
    detail: "Dưới mái vòm trắng ngà là sảnh tròn nối hai cánh nghị viện. Bậc thềm rộng dẫn từ hàng cột chính xuống quảng trường và đài phun nước.",
    day: "assets/models/landmarks/day/00-quoc-hoi.webp",
    lights: "assets/models/landmarks/lights/00-quoc-hoi.webp",
    placement: [0, -18, 1.69, 212, 121, 0],
    bounds: [-118.8, -126.8, 118.8, 63.6]
  },
  {
    name: "Thư viện Hải Âu",
    field: "Ngôn ngữ",
    detail: "Cuốn sách mở trên hàng cột đánh dấu lối vào thư viện, nơi lưu giữ truyện, thơ và ký ức của cư dân.",
    day: "assets/models/landmarks/day/01-thu-vien.webp",
    lights: "assets/models/landmarks/lights/01-thu-vien.webp",
    placement: [-378, -126, 1.47, 152, 105, 0],
    bounds: [-92.0, -86.4, 92.0, 49.2]
  },
  {
    name: "Đài thiên văn Kinh Tuyến",
    field: "Logic và toán học",
    detail: "Từ mái vòm quan sát đến mặt đồng hồ, từng chi tiết gợi cách con người dùng con số và quy luật để đọc bầu trời.",
    day: "assets/models/landmarks/day/02-dai-thien-van.webp",
    lights: "assets/models/landmarks/lights/02-dai-thien-van.webp",
    placement: [-126, -378, 1.51, 147, 105, 1],
    bounds: [-90.4, -98.4, 90.4, 48.4]
  },
  {
    name: "Bảo tàng Hình Khối",
    field: "Không gian và thị giác",
    detail: "Ba mái kính dẫn ánh sáng vào phòng tranh. Trước thềm là hai tác phẩm điêu khắc ghép từ những khối hình học.",
    day: "assets/models/landmarks/day/03-bao-tang.webp",
    lights: "assets/models/landmarks/lights/03-bao-tang.webp",
    placement: [126, -378, 1.49, 156, 113, 0],
    bounds: [-96.4, -73.6, 96.4, 51.2]
  },
  {
    name: "Nhạc viện Sóng Vàng",
    field: "Âm nhạc",
    detail: "Chiếc đàn lia trên mặt tiền đánh dấu lối vào khán phòng, nơi cư dân gặp nhau trong những buổi hòa nhạc nhỏ.",
    day: "assets/models/landmarks/day/04-nhac-vien.webp",
    lights: "assets/models/landmarks/lights/04-nhac-vien.webp",
    placement: [378, -126, 1.47, 153, 112, 1],
    bounds: [-94.8, -84.4, 94.8, 50.8]
  },
  {
    name: "Nhà thi đấu Vành Nguyệt",
    field: "Vận động cơ thể",
    detail: "Vầng trăng và quả bóng đánh dấu lối vào. Mái vòm vượt nhịp lớn che trọn sân thi đấu trong nhà, dành cho bóng rổ, cầu lông và bóng chuyền.",
    day: "assets/models/landmarks/day/05-nha-thi-dau.webp",
    lights: "assets/models/landmarks/lights/05-nha-thi-dau.webp",
    placement: [-126, 378, 1.66, 167, 133, 1],
    bounds: [-107.2, -93.2, 107.2, 57.2]
  },
  {
    name: "Quảng trường Chuông Đồng",
    field: "Giao tiếp xã hội",
    detail: "Hai dãy hành lang dẫn về đài phun nước và khu chợ dưới tháp chuông, nơi cư dân hẹn gặp và trao đổi ý tưởng.",
    day: "assets/models/landmarks/day/06-quang-truong.webp",
    lights: "assets/models/landmarks/lights/06-quang-truong.webp",
    placement: [126, 378, 1.46, 160, 113, 0],
    bounds: [-98.0, -122.4, 98.0, 52.4]
  },
  {
    name: "Thiền viện Tĩnh Liên",
    field: "Nội tâm",
    detail: "Cầu gỗ bắc qua hồ sen dẫn vào ngôi tháp ba tầng giữa hai cây anh đào. Đây là góc yên tĩnh để đọc và suy ngẫm.",
    day: "assets/models/landmarks/day/07-thien-vien.webp",
    lights: "assets/models/landmarks/lights/07-thien-vien.webp",
    placement: [-378, 126, 1.42, 143, 120, 1],
    bounds: [-94.4, -96.0, 94.4, 50.4]
  },
  {
    name: "Vườn thực vật Lục Bảo",
    field: "Thiên nhiên",
    detail: "Sau hàng cọ là những vòm kính của khu bảo tồn thực vật, nơi cư dân quan sát cây cỏ qua bốn mùa.",
    day: "assets/models/landmarks/day/08-vuon-thuc-vat.webp",
    lights: "assets/models/landmarks/lights/08-vuon-thuc-vat.webp",
    placement: [378, 378, 1.49, 166, 113, 0],
    bounds: [-100.0, -72.4, 100.0, 53.2]
  },
  {
    name: "Đền Thiên Cầu",
    field: "Hiện sinh và triết học",
    detail: "Giữa hàng cột mở, những quỹ đạo bằng đồng ôm lấy một thiên cầu, gợi câu hỏi về vị trí của con người trong vũ trụ.",
    day: "assets/models/landmarks/day/09-den-thien-cau.webp",
    lights: "assets/models/landmarks/lights/09-den-thien-cau.webp",
    placement: [378, 126, 1.38, 143, 124, 1],
    bounds: [-95.6, -77.6, 95.6, 50.8]
  }
];
