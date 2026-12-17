# Island1000 · Hồ sơ thử nghiệm tỷ lệ kiến trúc Nắng

**Đã kết thúc.** Phương án C được duyệt và trở thành [tiêu chuẩn sản xuất](../../config/architectural_realism_v1.json). Các nhận xét và phép kiểm bên dưới được lưu theo thời điểm thử nghiệm. Xem [thư viện chính thức](../../reports/architectural_realism_v1/index.html).

[Mở trang so sánh trên máy](http://127.0.0.1:8000/blender/studies/proportions/) · [Mở trực tiếp](index.html) · [Ảnh HD](images/) · [Sáu bản Blender thử nghiệm](models/)

Đợt thử chỉ có Nhà vườn, Nhà phố và Biệt thự. A được render từ scene gốc đã khóa. B và C được chỉnh trực tiếp trên từng nhóm đỉnh, lưu thành các tệp riêng. Ở thời điểm chụp mốc này, thư viện 87 tài sản còn ở bản trước. [Kiểm tra SHA-256](checks/integrity.json) xác nhận 813 tệp đã đối chiếu giữ nguyên, gồm manifest, mô hình, ảnh, atlas, script sản xuất và website.

## Nhận xét để chọn phương án

**C gần tinh thần ảnh tham chiếu nhất ở góc Ghé thăm HD.** Cột hiên Nhà vườn thoáng hơn, đố kính nhường diện tích cho mặt kính. Ở Biệt thự, nét viền vòm nhẹ hơn trong khi chân và đầu cột vẫn đỡ được nhịp vòm về thị giác. **B giữ lan can Nhà phố dễ đọc hơn khi nhìn cả khu.** Nên xem thêm Mặt tiền và Lan can ở hai mức thu phóng trước khi chọn một chuẩn.

| Mẫu | Ghé thăm HD | Chi tiết cần xem | Ảnh PNG |
| --- | --- | --- | --- |
| Nhà vườn | [So sánh](checks/cottage-hd.webp) | [Cột hiên](checks/cottage-porch.webp) · [Cửa sổ](checks/cottage-window.webp) | [A](images/cottage-A.png) · [B](images/cottage-B.png) · [C](images/cottage-C.png) |
| Nhà phố | [So sánh](checks/town-hd.webp) | [Dãy cửa](checks/town-porch.webp) · [Sắt uốn](checks/town-rail.webp) | [A](images/town-A.png) · [B](images/town-B.png) · [C](images/town-C.png) |
| Biệt thự | [So sánh](checks/villa-hd.webp) | [Hàng vòm](checks/villa-porch.webp) | [A](images/villa-A.png) · [B](images/villa-B.png) · [C](images/villa-C.png) |

## Đọc ảnh tham chiếu

Ảnh có 16 kiểu hiên. Sáu mẫu được ưu tiên cho thấy những tương quan dưới đây. Do góc chiếu và độ phân giải, các phần trăm thử nghiệm được chọn từ khoảng người dùng đề xuất và số đo scene, không suy ra kích thước xây dựng thực từ ảnh.

| Hiên tham chiếu | Điểm quan sát và cách vận dụng |
| --- | --- |
| Farmer’s Porch | Dầm trắng ôm sát mép mái, cột thẳng tách rõ các khoảng trống. Giảm đường kính cột Nhà vườn, giữ trục và cao độ gối đỡ. |
| Wraparound Porch | Tay vịn chạy liên tục quanh góc, các thanh đứng mảnh hơn trụ chính. Thu riêng các tiết diện của sắt và tay vịn trên ban công, giữ chiều cao lan can. |
| Corner Porch | Góc đổi hướng mái vẫn đọc rõ nhờ mép mái liên tục. Thu diềm, máng và gờ tại hai hướng mái, giữ độ vươn ban đầu. |
| Screened Porch | Nhịp khung bao rõ hơn thanh chia bên trong. Giảm đố và thanh ngang nhiều hơn khung gỗ, giữ nguyên kích thước ô kính. |
| Veranda | Nét trang trí dày về mật độ nhưng thoáng ở khoảng rỗng. Giữ số họa tiết sắt uốn, giảm đường kính riêng để hạn chế mất nét. |
| Hip Roof Porch | Mặt mái lớn, diềm hẹp, ngói tạo nhịp nhỏ. Giữ từng hàng ngói và độ dốc của Biệt thự, giảm độ nổi của viên úp và gờ mái. |

## Số đo Blender

Mỗi ô ghi **A / B / C**, đơn vị Blender. Số đo cột là đường kính tại phần rộng nhất của thân cột. Nhà phố dùng chiều rộng trụ ốp. Tỷ lệ giảm tính theo kích thước tuyến tính. Không thu tỷ lệ toàn bộ nhà.

| Chi tiết | Nhà vườn | Nhà phố | Biệt thự |
| --- | --- | --- | --- |
| Diềm mái | 0,730 / 0,577 / 0,475 | 0,730 / 0,591 / 0,496 | 0,730 / 0,584 / 0,504 |
| Khung cửa sổ | 0,220 / 0,174 / 0,136 | 0,220 / 0,176 / 0,145 | 0,220 / 0,176 / 0,143 |
| Đố đứng | 0,230 / 0,179 / 0,129 | 0,230 / 0,186 / 0,143 | 0,230 / 0,182 / 0,138 |
| Cột hoặc trụ ốp | 1,120 / 0,907 / 0,784 | 0,990 / 0,832 / 0,752 | 1,540 / 1,309 / 1,186 |
| Tay vịn | 0,190 / 0,156 / 0,124 | 0,190 / 0,158 / 0,129 | 0,190 / 0,154 / 0,120 |
| Gờ tường | 0,260 / 0,208 / 0,174 | 0,260 / 0,211 / 0,179 | 0,260 / 0,213 / 0,187 |
| Bevel diềm | 0,060 / 0,047 / 0,033 | 0,060 / 0,048 / 0,037 | 0,060 / 0,049 / 0,036 |

[Số đo đầy đủ](measurements.js) · [Hệ số theo nhà](details.py) · [Kiểm tra khi mở lại](checks/reopened.json)

Blender 5.3.1, Cycles OptiX 48 mẫu, AgX Medium High Contrast, exposure 0,12, năng lượng mặt trời 4,4 và góc nguồn sáng 8°. Ba phiên bản mỗi căn dùng cùng camera, seed, vật liệu, nguồn sáng và cấu hình khử nhiễu. Kích thước xuất là 896×1024 cho hai nhà nhỏ và 1792×1568 cho Biệt thự. Phép chiếu, lô, tường, sàn, cao độ tầng, ngói, hồ bơi và cây giữ nguyên. Alpha của A trùng ảnh duyệt. Sai khác trung bình từng kênh màu A so với PNG duyệt dưới 0,00004 trên thang 255 do render lại.

Các scene không có node AO riêng và không bật Fast GI. Bóng tiếp xúc đến từ chiếu sáng Cycles. Giữ nguyên bump vật liệu và không thêm viền đen. Trên vùng mặt tiền cố định, độ sáng trung bình chênh dưới 1,4 mức trên thang 255 giữa A và C. Phần trăm pixel tối dưới mức 48 lần lượt thay đổi từ 5,17% đến 5,52% ở Nhà vườn, 6,59% đến 4,52% ở Nhà phố và 9,78% đến 10,21% ở Biệt thự. Các số này gồm cả vùng vật liệu tối.

## Khi thu nhỏ và lia máy

[Toàn đảo](checks/town-island.webp) · [Khu phố](checks/town-district.webp) · [Màn hình hẹp](checks/mobile-detail.webp) · [Dữ liệu WebGL](checks/motion.json)

Trang so sánh dùng Canvas 2D trên ảnh nền lấy từ lô 16 trong hồ sơ Chrome tạm. Chế độ toàn đảo có thêm vùng cắt ở tỷ lệ game. Mức 100% HD vừa khung, nút 1:1 đưa một pixel ảnh về một pixel màn hình. Lớp bản đồ dùng atlas riêng thu về 1/4 mỗi cạnh, WebP chất lượng 94. Tất cả A/B/C dùng cùng cách lọc ảnh trong mỗi chế độ.

Thử thêm bằng PixiJS WebGL của dự án ở tỷ lệ 0,274 và 0,852. Mỗi ô ghi **A / B / C**. Chỉ số chuyển động là sai lệch độ sáng trung bình so với nội suy giữa hai vị trí cách nhau một pixel, lấy 17 vị trí dịch ngang từng 1/8 pixel. Chỉ số răng cưa là sai lệch trung bình giữa mẫu trung tâm và trung bình 8×8 mẫu dưới pixel trên cùng texture. Cả hai đo trên vùng gần như đặc, thang 0–255. Đây là phép so sánh độ nhạy lấy mẫu, không phải số lần nhấp nháy mà mắt người nhìn thấy.

| Mẫu | Chuyển động toàn đảo | Chuyển động khu phố | Răng cưa toàn đảo | Răng cưa khu phố |
| --- | --- | --- | --- | --- |
| Nhà vườn | 19,72 / 18,95 / 18,27 | 6,68 / 6,61 / 6,42 | 17,63 / 16,96 / 16,83 | 6,51 / 6,41 / 6,28 |
| Nhà phố | 22,33 / 20,64 / 19,28 | 8,59 / 8,11 / 7,45 | 19,72 / 18,11 / 16,80 | 7,11 / 6,61 / 6,19 |
| Biệt thự | 18,25 / 17,56 / 16,89 | 7,27 / 6,95 / 6,59 | 15,18 / 14,69 / 14,23 | 6,43 / 6,22 / 5,95 |

C có sai lệch lấy mẫu thấp hơn A trong phép thử này. Một phần đến từ tương phản giảm. Chênh lệch độ sáng trung bình giữa pixel kề nhau của Nhà phố ở khu phố giảm từ 26,67 xuống 23,26. Đố kính nhỏ và nét uốn lan can vẫn có thể hòa vào mặt đứng, nhất là khi nhìn toàn đảo. Chưa đánh giá trên thiết bị di động thật hoặc mọi mức DPI.

## Tái kiểm tra

Chạy từ thư mục gốc khi máy chủ dự án đang ở cổng 8000. Lệnh render mặc định bỏ qua ảnh thử đã có, cờ `--force` chỉ ghi lại bản thử. Lệnh `map` dùng Chrome với hồ sơ riêng để lấy nền và đo WebGL.

```powershell
$dir = "C:\Program Files\Blender Foundation\Blender 5.3"
$study = "blender/studies/proportions"
& "$dir\blender.exe" -b --factory-startup --python-exit-code 1 -P "$study/study.py" -- A B C
& "$dir\blender.exe" -b --factory-startup --python-exit-code 1 -P "$study/study.py" -- --verify
& "$dir\5.3\python\bin\python.exe" "$study/measure.py"
node "$study/review.mjs" map
node "$study/review.mjs" compare
```

Chưa có thay đổi nào cho Quốc hội, công trình công cộng, cảng, tàu hoặc những mẫu nhà khác. Chờ quyết định A, B hoặc C trước khi mở rộng.
