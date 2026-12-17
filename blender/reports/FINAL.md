# Island1000 Meadow · Kết quả sản xuất Blender giai đoạn 2

**17/12/2026 · 87/87 tài sản đã tích hợp và kiểm thử.** [Manifest](../production-manifest.json) ghi nhận 87 mục Verified, không còn Pending, Rendering hay Failed. Khi tiếp tục công việc, 64 mục đã có đầu ra và 23 nhà 4×4 còn chờ. Đợt tiếp tục chỉ render 23 mục đó. Chạy lại `blender\resume.bat` sau khi kiểm thử vẫn giữ nguyên SHA-256 của manifest.

[Chơi trên localhost](http://127.0.0.1:8000/) · [Thư viện mỹ thuật](http://127.0.0.1:8000/blender-preview.html) · [Catalog](http://127.0.0.1:8000/catalog.html) · [Hướng dẫn sản xuất](../README.md)

## Đảo mẫu trong game

Ảnh chụp Chrome 1440×940 với 84 nhà trên đảo mẫu, cùng cao độ camera và khung hình ở hai thời điểm.

![Đảo Meadow ban ngày](../renders/previews/after-day.webp)

![Đảo Meadow ban đêm](../renders/previews/after-night.webp)

Đối chiếu với ảnh trước giai đoạn 2 vào [ban ngày](../renders/preview/before-day.webp) và [ban đêm](../renders/preview/before-night.webp). [City Preview](../renders/previews/district.webp) có bố cục trưng bày riêng trên 75 lô để xem mỗi kiểu nhà đúng một lần. [Bản đêm](../renders/previews/district-night.webp) hiển thị lớp đèn của cả 87 tài sản.

## Kiểm kê

| Nhóm | Tệp Blender | WebP ngày và đèn | Kích thước WebP |
| --- | ---: | ---: | --- |
| Nhà 2×2 | 50 | 100 | 896×1024 |
| Nhà 4×4 | 25 | 50 | 1792×1568 |
| Quốc hội Hải Đăng | 1 | 2 | 1152×1080 và 800×750 |
| Chín công trình biểu tượng | 9 | 18 | 800×750 và 480×450 |
| Thương cảng Meadow | 1 | 2 | 1848×1100 và 1260×750 |
| Tàu hơi nước | 1 | 6 | 576×480, 432×360, 2304×1440 cho từng lượt |
| **Tổng** | **87** | **178** | **21.550.750 byte ảnh riêng** |

Hai atlas 2240×3240 ngoài bảng gồm [city.webp](../../assets/models/houses-blender/city.webp) 1.872.616 byte và [city-lights.webp](../../assets/models/houses-blender/city-lights.webp) 629.924 byte. Ảnh gốc render gồm 86 PNG ngày, 86 PNG đèn tĩnh và 98 PNG cho 49 góc của tàu. [Bảng tài sản](assets.json) có tên, ID, đường dẫn cũ và mới, kích thước, dung lượng, trạng thái và thông số bố trí.

Blender 5.3.1 đã mở riêng 87 scene dùng trong thư viện, tổng dung lượng 284.387.879 byte. [Kết quả đọc mô hình](models.json) ghi nhận 12.261 đối tượng mesh và 11.525.640 mặt trước khi áp dụng modifier. Có thêm 5 tệp đối chứng của giai đoạn 1 ngoài số lượng này. Đối chiếu SHA-256 cho thấy năm mô hình đã duyệt cùng các PNG và WebP tương ứng vẫn giữ nguyên. [Mốc thời gian của 5 mẫu](approved-timing.json) lấy từ bài thử mở tệp đã lưu của giai đoạn 1, tính từ lúc đọc scene đến khi ghi PNG đèn. Tổng thời gian trong bước render và xuất ảnh của 82 tài sản mới ở giai đoạn 2 là 662,33 giây, không gồm dựng hình, khởi động Blender, lần thử lỗi, ghép atlas và kiểm thử.

## Mỹ thuật và tích hợp

- Giữ camera trực giao, ánh sáng, AgX và cấu hình Cycles của 5 mẫu đã duyệt. Mười kiểu nhà nhỏ và năm kiểu nhà lớn sử dụng năm dòng Nắng, Biển, Thông, Đào, Trăng. Các biến thể sử dụng mái ngói, mái dốc, mái mansard, sân thượng, giàn che, ban công và cây trồng theo dòng. [So sánh chung cư Đào](../renders/previews/compare.webp) và [mặt cắt](../renders/previews/interior-heritage.webp).
- [Quốc hội](../renders/previews/00-quoc-hoi.webp) dùng hai cánh cân đối, mái vòm và hàng cột. Quảng trường và đài phun nước dùng hệ thống cảnh quan sẵn có của đảo. Giữ nguyên ID, tên, lĩnh vực, vị trí và hướng xoay của cả mười công trình. [Nhà thi đấu](../renders/previews/05-nha-thi-dau.webp) dùng biểu tượng trăng và bóng, phần mô tả được cập nhật theo hình mới.
- [Thương cảng](../renders/previews/berth.webp) giữ nguyên vị trí, quayBox, vùng chọn theo alpha và lịch chạy tàu. Mặt nước, phản chiếu, khói, sóng, nhấp nhô và dây neo do game xử lý. Lớp đèn tàu chuyển động theo cùng khung hình, phép chiếu và độ nhấp nhô với thân tàu. [Bến đêm](../renders/previews/berth-night.webp) · [Góc quay](../renders/previews/ship-preview.webp).
- Tàu dùng một scene, camera cố định, 49 góc từ 0° đến 180° cách nhau 3,75°. Hai đầu có ảnh riêng. Khung 1–47 chiếm 47 ô trên lưới 8×6, mỗi ô 288×240. Ô cuối trống ở cả hai lượt. Đã kiểm tra trục đứng, tỉ lệ, tâm xoay và tính khác biệt của tất cả ảnh từng lượt.
- Game tiếp tục dùng PixiJS WebGL và Canvas 2D. Atlas nhà dùng chung cho bản đồ và menu. Ảnh HD được yêu cầu khi Ghé thăm, lớp đèn theo thời điểm. Các hướng tàu còn lại bắt đầu tải khi rời bến. Trang mỹ thuật dùng một bảng ảnh thu nhỏ, có bảy nhóm, tìm kiếm, zoom, kéo, ngày đêm, footprint, so sánh, thông tin tệp, phát, tạm dừng và kéo góc.
- Chỉ triển khai ba trang HTML cùng `assets/`, `css/`, `data/`, `js/` và `vendor/`. Giữ thư mục `blender/` ngoại tuyến. Ảnh cũ được giữ để so sánh và khôi phục. Đổi `useBlenderHouses` thành `false` trong `data/houses.js` để game và catalog dùng lại bộ cũ.

## Kiểm thử đã chạy

| Phạm vi | Kết quả |
| --- | --- |
| [Mô hình](models.json) và [ảnh](audit.json) | Đủ 87 scene, camera trực giao, 48 mẫu ngày, nền trong suốt. Sai số lớn nhất tại các điểm chiếu kiểm tra dưới 0,00004 đơn vị màn hình ở tỉ lệ 1×. Kiểm tra viền alpha, kích thước, 150 ô atlas, 178 sprite và hai sheet quay tàu. Các điểm đèn mạnh nằm trong hình học với dung sai một pixel ở mép khử răng cưa. |
| [Xây và ghé thăm](test-game.json) | Đã chọn nhà từ menu, xây, nâng qua 5 Tier, mở Wall, xem HD, đổi tầng và trở lại đảo. Chờ xây thật ở lượt đầu và tăng tiến độ đồng hồ kiểm thử ở các lượt sau. Đã kiểm tra WebGL và ép chạy nhánh Canvas. Đối chiếu khối nhà, tầng và hồ bơi của 75 mẫu với cấu hình gốc. |
| [Dữ liệu lưu cũ](../renders/previews/old-save.webp) | Trong hồ sơ Chrome tạm, tạo dữ liệu theo khóa cũ chứa đủ 75 chỉ số mẫu, tải lại và kiểm tra đúng tên nhà, thứ tự, kích thước, Tier. Mở hai nhà từ dữ liệu này và đọc lại hai khóa nhà và Tier, giá trị không đổi. Kiểm tra ánh xạ cả hai chế độ ảnh gốc và Blender. Không truy cập hồ sơ thật của người chơi. |
| [Hành trình](journey.json) | Thử vùng chọn ở 10 công trình và bến, chạy hết hành trình 24,6 giây theo đồng hồ game, gồm tạm dừng và tiếp tục. Qua đủ 6 trạng thái và 49 góc. Camera thay đổi theo hành trình. Không ghi nhận lệch chỉ số đèn tàu ở các khung quan sát. [Quay đầu](../renders/previews/turn.webp) · [Ra khơi](../renders/previews/outbound.webp) · [Trở về](../renders/previews/return.webp) · [Neo lại](../renders/previews/moored.webp). |
| [Thư viện và catalog](test-preview.json) | Mở đủ 87 cặp cũ và mới, kiểm tra đèn, tìm kiếm, danh sách, góc tàu, City Preview và 178 đường dẫn ảnh trong catalog. [Màn hình lớn](../renders/previews/review.webp) · [Màn hình hẹp](../renders/previews/mobile-compare.webp). |

Không ghi nhận ngoại lệ JavaScript, cảnh báo console hay lỗi HTTP trong các lượt kiểm thử trên. [Nhật ký Blender](production.log) còn lưu lỗi nhập module khi chuyển thư mục và lỗi tham số ở thư viện Hải Âu trong những lần chạy đầu. Hai lỗi đã được sửa và hai scene đã qua kiểm tra. Cảnh báo ghi cache tiện ích Blender và dò HIP xuất hiện trong môi trường này. Các lượt render GPU sử dụng OptiX.

## Dung lượng và tốc độ

Đo trên Chrome headless tại localhost, khung 1440×940, tắt cache, đảo mẫu 84 nhà. Tính 60 lần chủ động gọi hàm vẽ toàn cảnh qua requestAnimationFrame. Số liệu là từng lần đo trên máy này và có thể dao động theo tải máy. Dung lượng web tính theo tệp trên đĩa, gồm ảnh cũ, trang thư viện và catalog, loại trừ thư mục sản xuất. Lượng tải là tổng transferSize các tài nguyên trình duyệt đã ghi nhận tại mốc sẵn sàng.

| Chỉ số | [Trước](before.json) | [Sau](after.json) |
| --- | ---: | ---: |
| Dung lượng web | 27.528.871 byte | 50.805.249 byte |
| Tải ban đầu | 5.079.157 byte | 4.513.408 byte |
| Thời điểm sẵn sàng | 1.443 ms | 1.523 ms |
| Tốc độ khi vẽ lại toàn cảnh | 44,68 FPS | 43,18 FPS |
| Thời gian vẽ trung vị | 13,0 ms | 13,3 ms |
| Phân vị 95% thời gian vẽ | 15,9 ms | 18,2 ms |

Dung lượng lưu trữ tăng 23,28 MB khi giữ song song các phiên bản. Lượng tải ban đầu giảm khoảng 11,1%. Trình duyệt không yêu cầu ảnh HD nhà riêng lúc mở đảo. Ở lần đo sau, thời gian sẵn sàng tăng 80 ms và tốc độ vẽ toàn cảnh giảm 1,50 FPS.

[Chrome mô phỏng di động](mobile.json) ở 390×844, tỉ lệ điểm ảnh 2, hiển thị 84 nhà và đạt khoảng 36 FPS trong cùng phép thử. [Ảnh ban ngày](../renders/previews/mobile-day.webp) · [Bến đêm](../renders/previews/mobile-berth.webp). Chưa đo trên điện thoại thật, Safari hay Firefox. Chrome kiểm thử tắt âm thanh đầu ra nên chưa đánh giá bằng tai tiếng chuông và nhạc. Giữ nguyên mã chuông, nhạc, dữ liệu địa hình, đường, xe và các hệ thống xã hội. Không đẩy mã hoặc tài sản lên GitHub.
