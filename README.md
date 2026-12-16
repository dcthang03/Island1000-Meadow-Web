# Island 1000 · Meadow Isle

Mở [đảo Meadow](index.html) để chơi hoặc [thư viện tài nguyên](catalog.html) để tìm ảnh, nghe thử nhạc và sao chép đường dẫn. Giữ nguyên cấu trúc thư mục sau khi giải nén. Web chạy bằng HTML, CSS và JavaScript thuần, có sẵn PixiJS 8.6.6.

## Chạy thử trên máy

- **Xem nhanh** — Mở `index.html` bằng Chrome hoặc Edge. Khi mở trực tiếp dưới dạng tệp, trang dùng Canvas 2D và ước lượng vùng bấm trên ảnh. Chức năng lưu lớp nền và nhà thành PNG cần địa chỉ web.
- **Chạy đầy đủ** — Mở cả thư mục trong VS Code. Nếu có Live Server, nhấp chuột phải vào `index.html` và chọn **Open with Live Server**. Hoặc nếu có Python, mở Terminal tại thư mục chứa `index.html` và chạy lệnh dưới đây.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Mở [đảo](http://127.0.0.1:8000/) hoặc [thư viện](http://127.0.0.1:8000/catalog.html). Dùng Ctrl+C để dừng. Nếu trình duyệt chặn tự phát nhạc, chạm **Bắt đầu**.

## Đưa lên GitHub Pages

1. Sao lưu trang cũ. Giải nén gói web.
2. Đặt `index.html`, `catalog.html`, `assets/`, `css/`, `data/`, `js/` và `vendor/` cạnh nhau trong thư mục mà GitHub Pages đang phục vụ. Không tải riêng tệp ZIP lên làm trang web.
3. Có thể chia thành các lần đưa lên theo thư mục. Giữ nguyên tên, chữ hoa và chữ thường. Nếu cần thay bản đang dùng, nên đưa tài nguyên lên trước và cập nhật `index.html` cuối cùng.
4. Mở trang, vào một căn nhà, thử **Ghé thăm**, chuyển thời điểm trong ngày và đổi nhạc. Nếu thấy ảnh cũ, dùng Ctrl+F5. Sau lần đầu, chỉ cần cập nhật tệp đã sửa.

## Tìm đúng chỗ cần chỉnh

| Muốn chỉnh | Tệp hoặc thư mục |
| --- | --- |
| Nhà nhỏ, nhà lớn, thông số góc nhìn | `assets/models/houses/2x2/`, `assets/models/houses/4x4/`, `data/houses.js` |
| Quốc hội và 9 công trình | `assets/models/landmarks/day/`, `assets/models/landmarks/lights/`, `data/landmarks.js` |
| Thương cảng, tàu và chuyển động | `assets/models/harbor/`, `js/world/harbor.js` |
| Địa hình, cảnh vật, ánh sáng | `assets/world/`, `data/world.js`, `js/render/lighting.js` |
| Tọa độ lô đất và đường | `data/map.js` |
| Thời gian xây, cấp nhà, bài Wall mẫu | `data/settings.js` |
| Bài nhạc và thông tin tác giả | `assets/music/`, `data/music.js` |
| Tiếng xây nhà, âm thanh khi tương tác | `js/audio/effects.js` |
| Wall, Star, Shell, bình luận | `js/social/wall.js`, `css/wall.css` |
| Hộp thư và bảng thông báo | `js/social/mail.js`, `js/social/markers.js` |
| Chọn nhà, xây dựng, ghé thăm và nội thất | `js/homes/` |
| Camera, chuột, cảm ứng và các nút | `js/core/` |
| Đường, cây, xe và công trình | `js/world/` |
| Khởi động, vòng lặp hoạt ảnh | `js/main.js` |
| Bố cục, giao diện và font | `index.html`, `css/`, `assets/fonts/` |
| Trang tra cứu độc lập | `catalog.html`, `css/catalog.css`, `js/catalog.js` |

## Thay một mẫu nhà

1. Mở `catalog.html`, tìm tên nhà và sao chép đường dẫn. Hai nhóm 2×2 và 4×4 là bộ ảnh gốc dùng chung cho năm cấp nhà.
2. Thay đúng tệp WebP nền trong suốt. Giữ kích thước **896 × 1024** cho nhóm 2×2 hoặc **1792 × 1568** cho nhóm 4×4, góc nhìn và vị trí chân nhà. Khi giữ nguyên đường dẫn, ảnh mới sẽ hiện trong chế độ Ghé thăm.
3. Để bản đồ và menu xây nhà cũng hiện ảnh mới, mở `data/houses.js`, tìm đúng dòng và thêm `updateMap: true` như mẫu sau.

```js
{ name: "Nhà vườn · Nắng", file: "assets/models/houses/2x2/01-nha-vuon-nang.webp", frame: [-18.5, 56.0], updateMap: true },
```

Bản đồ mặc định dùng ảnh ghép `atlas.webp` 2240 × 3240. Chỉ mẫu có cờ trên mới tải thêm ảnh HD lúc mở đảo. Web thay đúng ô trong bộ nhớ và bỏ lớp đèn cũ ở mẫu đó để cửa sổ không lệch. Khi đã cập nhật cả `atlas.webp` và `windows.webp`, bỏ cờ để dùng lại bộ ảnh ghép. Nếu thay hình dáng nhà, cần chỉnh thêm mặt bằng và bóng đổ trong `js/homes/exterior.js`, `js/homes/interior.js` và `js/render/lighting.js`. Các mẫu là ảnh dựng sẵn 2.5D. Tệp Blender gốc được lưu riêng nếu có.

## Thêm một bài nhạc

Chép MP3 vào `assets/music/`. Trong `data/music.js`, sao chép một mục của `playlist`, ngăn cách các mục bằng dấu phẩy và sửa tên, đường dẫn, tác giả, giấy phép cùng nguồn. Chỉ giữ các trường phù hợp với bài mới. Số thứ tự, tổng số bài và nút chuyển tiếp tự cập nhật. Dùng âm nhạc mà bạn có quyền phát trên web.

## Lưu dữ liệu và nâng cấp

- ID lô đất được xác định theo thứ tự trong `data/map.js`. Mẫu nhà được xác định theo thứ tự trong từng nhóm của `data/houses.js`. Hãy sửa tại chỗ để nhà đã xây và Wall vẫn khớp đúng lô.
- Nhà, tiến độ, Wall, thư và tùy chọn âm thanh vẫn lưu trong `localStorage` của trình duyệt. Bản hiện tại chưa đồng bộ giữa các thiết bị. Giữ cùng giao thức, tên miền và cổng để trình duyệt tiếp tục đọc dữ liệu cũ. Chuyển từ tệp mở trực tiếp lên web hoặc đổi địa chỉ sẽ tạo vùng lưu riêng.
- Đường dẫn trong `data/` tính từ thư mục có `index.html`. Đường dẫn trong CSS tính từ tệp CSS đang dùng. Các script dùng chung phạm vi toàn trang và được nạp theo thứ tự `defer`. Khi thêm chức năng, khai báo tệp trước `js/main.js`.
- Trang tra cứu chỉ phục vụ việc tìm tài nguyên. Muốn giữ riêng trang này, có thể để `catalog.html`, `css/catalog.css` và `js/catalog.js` trên máy.

## Ghi công

PixiJS 8.6.6 có giấy phép MIT ở đầu `vendor/pixi-8.6.6.min.js`. Inter có giấy phép trong `assets/fonts/OFL.txt`. Ba bản nhạc George Street Shuffle, Bossa Antigua và Local Forecast - Elevator của Kevin MacLeod dùng CC BY 4.0. Thông tin bản gốc, giấy phép và các thay đổi âm thanh được giữ trong `data/music.js` và hiển thị theo từng bài.
