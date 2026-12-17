# Island1000 · Nghiệm thu Architectural Realism C

Ngày 17/12/2026 · `architectural_realism_v1` · Blender 5.3.1 · Cycles OptiX

**87/87 tài sản đã được tích hợp và xác minh.** Cả 49 góc tàu có ảnh ngày và đèn khớp nhau. Mở [trang tổng hợp](index.html) để xem ảnh ở ba mức zoom, bốn thời điểm và hai kích cỡ màn hình. Chọn một công trình để xem bản HD trong [Blender Preview](../../../blender-preview.html).

[Đảo Meadow](../../../index.html) · [Catalog](../../../catalog.html) · [Manifest](../../production-manifest.json) · [Thiết lập mỹ thuật](../../config/architectural_realism_v1.json) · [Quy trình sản xuất](../../README.md)

![Khu trung tâm vào buổi sáng](../../renders/architectural_realism_v1/previews/desktop-district-morning.webp)

## Khối lượng đã kiểm tra

| Nhóm | Đạt | Thời gian render và xuất ảnh | WebP riêng, byte |
| --- | ---: | ---: | ---: |
| Nhà 2×2 | 50/50 | 234,09 giây | 8.049.480 |
| Nhà 4×4 | 25/25 | 320,98 giây | 11.921.628 |
| Quốc hội Hải Đăng | 1/1 | 6,59 giây | 137.108 |
| Công trình biểu tượng | 9/9 | 30,23 giây | 412.758 |
| Thương cảng Meadow | 1/1 | 10,16 giây | 234.910 |
| Tàu hơi nước | 1/1 | 88,24 giây | 900.114 |
| **Tổng** | **87/87** | **690,29 giây** | **21.655.998** |
| Trạng thái góc quay, đã tính trong mục tàu | 49/49 | | |

Mỗi bộ Nắng, Biển, Thông, Đào và Trăng có 10 nhà nhỏ và 5 nhà lớn. 84 tài sản được dựng theo công thức gốc với tỷ lệ C. Ba bản Nắng đã duyệt gồm Nhà vườn, Nhà phố và Biệt thự được sao chép nguyên tệp Blender và PNG ngày, kiểm tra theo SHA-256, render bổ sung lớp đèn và xuất lại định dạng web.

Tổng thời gian các công đoạn xử lý từng tài sản là 749,27 giây, gồm dựng, mở và lưu scene. Từ checkpoint đầu tiên lúc 15 giờ 52 phút 25 giây đến khi tích hợp lúc 16 giờ 06 phút 30 giây là 14 phút 05 giây, gồm khởi chạy Blender theo lô và đóng gói. Không tính thời gian chuẩn bị và nghiệm thu sau đó. [Nhật ký](production.log) ghi nhận 87 lượt chọn OptiX, không có tài sản Failed.

## Hình học và vật liệu

[Kiểm tra mô hình](models.json) đã mở lại 87 scene, tổng cộng 11.551.824 mặt lưới nguồn. Kiểm tra trên đỉnh thực của các nhóm cấu kiện gồm 4.636 nẹp đá cửa sổ, 4.636 thanh đứng khung cửa, 2.318 đố đứng, 256 nẹp cổng, 3.078 thanh lan can sắt, 547 đoạn diềm mái và 251 tấm đầu cột. Sai số chiếu lớn nhất dưới 0,000040 pixel theo hệ tọa độ bản đồ. Camera trực giao có góc nâng 35,2643897°, góc phương vị 45° và hệ số hiệu chỉnh mặt đất 0,53.

Các số dưới đây là kích thước của những cấu kiện chuẩn khi chúng có mặt trong scene. Một đơn vị Blender tương ứng 250 mm. Hệ số được áp dụng một lần trên tiết diện ban đầu, giữ nguyên trục và nhịp công trình.

| Nhóm C | Nẹp đá cửa sổ | Đố đứng | Nẹp cửa chính | Chiều cao diềm mái | Bán kính cột còn lại |
| --- | ---: | ---: | ---: | ---: | ---: |
| Nhà vườn | 80,60 mm | 32,20 mm | 134 mm | 118,63 mm | 70% |
| Nhà phố | 85,80 mm | 35,65 mm | 138 mm | 124,10 mm | 76% |
| Biệt thự | 84,50 mm | 34,50 mm | 144 mm | 125,93 mm | 77% |

Nhà dân có hiên cột mở, hiên mái hông, giàn lam, hiên có vách thoáng, hàng vòm và ban công. Quốc hội giữ 92% bán kính cột chính. Tỷ lệ tương ứng ở nhóm công trình biểu tượng là 88%. Cảng và tàu có điều chỉnh riêng cho hệ giằng, cáp, lan can, cột buồm, khung kính và vành cửa tròn. Lưới dọc thân tàu tăng từ 80 lên 160 đoạn, giữ trục gốc tại đường nước.

Cycles dùng 48 mẫu có khử nhiễu cho ảnh ngày và 8 mẫu phát sáng cho đèn. Bóng tiếp xúc do truy vết ánh sáng của Cycles tạo ra, không thêm lớp AO tối cạnh hay viền đen. Giữ AgX Medium High Contrast, phơi sáng 0,12 và đèn mặt trời có góc 8°. Mái dùng các hàng ngói hình học chồng mí. Vật liệu có biến thiên độ nhám và độ nổi theo tọa độ vật thể.

## Dữ liệu web và chi phí lưu trữ

| Thành phần | Dung lượng |
| --- | ---: |
| 87 tệp .blend chỉnh sửa được | 285.447.876 byte |
| 270 ảnh PNG nguồn gồm 86 cặp tĩnh và 49 cặp góc tàu | 111.496.350 byte |
| 178 WebP riêng theo tài sản | 21.655.998 byte |
| Atlas ngày 2240 × 3240 | 1.839.070 byte |
| Atlas đèn 2240 × 3240 | 661.914 byte |
| Ảnh thu nhỏ của 87 mẫu | 491.952 byte |
| Metadata thư viện | 60.081 byte |
| **Tổng gói web phiên bản C** | **24.709.015 byte** |
| Toàn thư mục assets/models gồm các bộ cũ | 66.785.441 byte |
| 65 ảnh chụp Chrome dùng cho nghiệm thu | 14.960.122 byte |

[Đối chiếu đầu ra](audit.json) đã giải mã 178 sprite, kiểm tra alpha với ảnh gốc và so 150 ô ngày và đèn của hai atlas. Kiểm tra mép sáng có dung sai một pixel do khử răng cưa. Kích thước HD nhà nhỏ là 896 × 1024, nhà lớn là 1792 × 1568. Lanczos thu nhỏ ảnh về ô bản đồ. Game lấy mặt nạ bấm từ alpha của atlas mới, đọc khung nhà và giới hạn công trình từ [dữ liệu phát sinh](../../../data/architecture.js). Đường dẫn có phiên bản tách riêng. Preview chỉ dùng bộ cũ khi mở so sánh.

## Kiểm tra thực tế

- [24 cảnh](acceptance.json) kết hợp rạng sáng, sáng, chiều và tối với toàn đảo, khu dân cư và Ghé thăm HD. Cả hai kích cỡ đều dùng PixiJS WebGL, không phát hiện yêu cầu tải mô hình cũ trong game. Đảo mẫu trong game hiển thị 84 nhà trên 84 lô. Chế độ City Preview trưng bày mỗi mẫu nhà một lần.
- [Kiểm tra game](test-game.json) bao gồm menu xây nhà, chọn nhà bằng mặt nạ, Tier 1–5, mở Wall, Ghé thăm, chuyển tầng, Canvas 2D và đọc lại 75 chỉ số mẫu theo định dạng lưu cũ trong hồ sơ tạm. Đã đối chiếu khối nhà và hồ bơi của 75 sơ đồ, vị trí 10 công trình công cộng và đường dẫn bộ ảnh gốc dự phòng.
- [Kiểm tra thư viện](test-preview.json) duyệt đủ 87 mẫu, chế độ đèn, so sánh, City Preview, bộ điều khiển tàu và đường dẫn của 178 sprite trong catalog. [Trang tổng hợp](test-gallery.json) cũng được kiểm tra ở chiều rộng 390 pixel.
- [Hải trình](journey.json) đã ghi nhận rời bến, quay đầu, ra khơi, trở về, cập bến và neo lại. Thu đủ 49 góc từ 0° đến 180° cách nhau 3,75°, không phát hiện đèn lệch khung. Kiểm tra tạm dừng và tiếp tục, 17 lệnh vẽ khói, 138 nét sóng khi chạy và hai dây neo khi đỗ. Điểm neo là (144, 165) trên khung 288 × 240. Ô thứ 48 của tấm 8 × 6 được để trong suốt theo quy ước vì hai góc đầu cuối có ảnh riêng.

![Tàu neo tại Thương cảng Meadow ban đêm](../../renders/architectural_realism_v1/previews/berth-night.webp)

### Độ ổn định khi thu nhỏ

[Phép đo chuyển động](motion.json) so sánh cùng một atlas C trên năm mẫu nhà, dịch theo bước 1/8 pixel trong WebGL. Chỉ đo phần bên trong có alpha gần như đặc. Sai lệch chuyển động là độ lệch độ sáng so với nội suy giữa hai vị trí cách nhau một pixel. Sai lệch lấy mẫu dùng trung bình 8 × 8 vị trí lân cận làm mốc. Số nhỏ hơn phản ánh biến thiên thấp hơn.

| Mức nhìn | Chuyển động, lọc tuyến tính | Chuyển động, mipmap | Lấy mẫu, lọc tuyến tính | Lấy mẫu, mipmap |
| --- | ---: | ---: | ---: | ---: |
| Toàn đảo | 18,38 | 3,05 | 16,12 | 2,02 |
| Khu dân cư | 6,58 | 2,37 | 5,92 | 1,93 |

Giữ mipmap cho atlas dùng chung. Sai lệch chuyển động trung bình giảm 83,4% ở toàn đảo và 64,0% ở khu dân cư trên năm mẫu. Ở mức toàn đảo trên điện thoại, thanh nhỏ hơn một pixel vẫn có thể hòa vào bề mặt xung quanh. Mipmap cần thêm bộ nhớ texture trên GPU. Không tải đồng thời 75 ảnh HD.

### Hiệu năng và giới hạn

| Lượt đo 60 lần vẽ lại | Sẵn sàng | FPS đo được | Trung vị vẽ | P95 |
| --- | ---: | ---: | ---: | ---: |
| [Chrome desktop 1440 × 940](after.json) | 1.466 ms | 42,0 | 14,1 ms | 17,0 ms |
| [Chrome mobile mô phỏng 390 × 844, DPR 2](mobile.json) | 1.708 ms | 33,0 | 17,5 ms | 19,4 ms |

Desktop tải 4.469.359 byte khi đo, trong đó tài sản mô hình chiếm 2.570.860 byte. Các chỉ số chỉ mô tả lượt đo localhost trên máy này. Chưa đo điện thoại thật, Safari hay tốc độ trên mạng di động. Chrome chạy không phát âm thanh. Kiểm tra Wall giới hạn ở mở và điều hướng. Các tính năng xã hội, tiền tệ, thư và nhạc được giữ nguyên mã, chưa kiểm thử từng thao tác.

Một lượt khởi động khi chạy nhiều phiên Chrome đồng thời báo chưa định nghĩa `fx`. Đã bổ sung ghi nhận lỗi tải script. Bài kiểm tra game chạy lại độc lập thành công, [bốn lượt khởi động](startup.json) gồm hai lượt tắt cache và hai lượt dùng cache đều có lớp hiệu ứng thi công và không tải trước ảnh HD. Chưa tái hiện được sự cố để xác định nguyên nhân. Cảnh báo Blender về cache extension trong hồ sơ Windows và thư viện HIP không ngăn Cycles dùng OptiX.

## Khôi phục và tiếp tục

Đã kiểm tra CRC 728 mục trong `blender/rollback/meadow-phase2.zip`. Các mô hình cũ, ảnh cũ, cấu hình đã khóa và mã ngoài phạm vi nâng cấp được đối chiếu với bản sao. [Manifest trước khi chuyển](../../rollback/phase2.json) giữ nguyên trạng thái cũ. Chạy lại `blender\resume.bat` sau nghiệm thu vẫn có 87 Verified, SHA-256 của manifest không đổi. Xem [hướng dẫn khôi phục](../../README.md). Kho sao lưu ZIP lưu tại máy, được loại khỏi Git. Không push lên GitHub.
