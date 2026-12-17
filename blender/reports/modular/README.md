# Nghiệm thu Meadow 05.1 · 17/12/2026

[Mở đảo](../../../index.html) · [So sánh chín mẫu và đổi phong cách](../../../modular-preview.html) · [Quy trình sản xuất](../../MODULAR.md) · [45 tệp nguồn Blender](../../models/modular/)

![Chín cấu hình cùng tỷ lệ, màu cam chỉ phần ghép thêm](../../renders/modular/previews/same-scale.webp)

## Sản phẩm đã dựng và tích hợp

Trên mỗi lô, A1, B1 và C1 đều xây được ngay. Mỗi căn gốc có hai hướng mở rộng độc lập. B3 có hai cửa và hai cầu thang, giữ chung ID lô và dữ liệu xã hội. Nhóm C giữ cố định bếp, thang, cửa chính và lầu. Mặt bằng lầu thể hiện mái gian trệt bằng nét phụ.

| Mẫu | Trệt, m² | Lầu, m² | Tổng, m² | Mặt bằng kê đồ | Mái Nắng |
| --- | ---: | ---: | ---: | --- | --- |
| A1 | 63 | — | 63 | [Trệt](../../renders/modular/previews/A1-ground-plans.png) | [A1](../../../assets/models/architectural_realism_v1/modular/A1-nang-roof.webp) |
| A2 | 84 | — | 84 | [Trệt](../../renders/modular/previews/A2-ground-plans.png) | [A2](../../../assets/models/architectural_realism_v1/modular/A2-nang-roof.webp) |
| A3 | 87 | — | 87 | [Trệt](../../renders/modular/previews/A3-ground-plans.png) | [A3](../../../assets/models/architectural_realism_v1/modular/A3-nang-roof.webp) |
| B1 | 63 | 63 | 126 | [Trệt](../../renders/modular/previews/B1-ground-plans.png) · [Lầu](../../renders/modular/previews/B1-upper-plans.png) | [B1](../../../assets/models/architectural_realism_v1/modular/B1-nang-roof.webp) |
| B2 | 87 | 87 | 174 | [Trệt](../../renders/modular/previews/B2-ground-plans.png) · [Lầu](../../renders/modular/previews/B2-upper-plans.png) | [B2](../../../assets/models/architectural_realism_v1/modular/B2-nang-roof.webp) |
| B3 | 126 | 126 | 252 | [Trệt](../../renders/modular/previews/B3-ground-plans.png) · [Lầu](../../renders/modular/previews/B3-upper-plans.png) | [B3](../../../assets/models/architectural_realism_v1/modular/B3-nang-roof.webp) |
| C1 | 70 | 42 | 112 | [Trệt](../../renders/modular/previews/C1-ground-plans.png) · [Lầu](../../renders/modular/previews/C1-upper-plans.png) | [C1](../../../assets/models/architectural_realism_v1/modular/C1-nang-roof.webp) |
| C2 | 91 | 42 | 133 | [Trệt](../../renders/modular/previews/C2-ground-plans.png) · [Lầu](../../renders/modular/previews/C2-upper-plans.png) | [C2](../../../assets/models/architectural_realism_v1/modular/C2-nang-roof.webp) |
| C3 | 94 | 42 | 136 | [Trệt](../../renders/modular/previews/C3-ground-plans.png) · [Lầu](../../renders/modular/previews/C3-upper-plans.png) | [C3](../../../assets/models/architectural_realism_v1/modular/C3-nang-roof.webp) |

- **Blender 5.3.1** đã render lần lượt Nắng, Biển, Thông, Đào, Trăng. Có 45 ngoại thất, 45 ảnh đèn, 75 ảnh nội thất, 30 lớp tô phần ghép và 9 ảnh mái nhìn thẳng từ trên. [Manifest theo ID](../../modular-manifest.json) · [Đối chiếu lớp tô](../../modular-masks.json)
- **Game và catalog** dùng [dữ liệu web](../../../data/modular.js) và [thư mục WebP](../../../assets/models/architectural_realism_v1/modular/). Hai atlas 2496 × 1536 dùng chung điểm neo và độ phân giải. Có thể mở [C3 Nắng](../../models/modular/C3-nang.blend) và các scene khác để chỉnh sửa.
- **Bản vẽ** gồm [tất cả mái](../../renders/modular/previews/roofs.webp), [mặt bằng trệt](../../renders/modular/previews/ground-plans.webp), [mặt bằng lầu](../../renders/modular/previews/upper-plans.webp), [mặt cắt qua ô mở C1, C2, C3](../../renders/modular/previews/C-sections.webp), [nội thất trệt](../../renders/modular/previews/ground.webp), [nội thất lầu](../../renders/modular/previews/upper.webp) và [ban đêm](../../renders/modular/previews/night.webp).

## Đã kiểm tra

**Hình học.** Mở lại [45 scene](models.json) và kiểm tra mã băm, camera, điểm neo, sàn trừ ô thang, số vế thang, vị trí cửa chính, khối giường đôi, tủ áo, tủ bếp, vùng ảnh đèn và lớp tô. Sửa hở mái chữ L và sàn lầu B2 chồng dải ở chỗ giao. Kết quả sau cùng qua cả 45 mẫu. Sàn hoàn thiện trệt ở 0 m, lầu ở 3,25 m. Dữ liệu [mặt bằng](../../config/modular_houses.json) có vị trí cửa, cửa sổ, đồ và đường tới từng phòng. Kiểm tra chồng lấn hộp đồ, khoảng mở cửa chính, tủ lạnh và dải thao tác bếp 1,22 m.

**Lối đi và khoảng trống.** Đã đối chiếu mặt ghế trong các tệp Blender với mặt bằng và thử kéo từng ghế 30 cm ra khỏi bàn. Cả 225 vị trí đều có đủ khoảng trống theo hình chữ nhật chiếm chỗ. Giường đôi có vùng đứng 64 × 64 cm ở hai bên và cuối giường. Đã đo bằng tia thẳng đứng tại 3.255 điểm trên 35 cầu thang, gồm giữa các bậc, chiếu nghỉ và hai đầu. Khoảng trống nhỏ nhất tại các điểm đo là 3,05 m. Đã kiểm tra các tuyến từ cửa chính đến bàn ăn, cửa trượt và gian mở rộng của nhóm C không lấn vào dải thao tác bếp.

**Tỷ lệ.** Lô 135 đơn vị ứng với 33,75 m. Cùng camera, một tầng tạo chênh lệch 13,78 đơn vị chiếu dọc, cửa chính rộng 4 đơn vị thế giới. Sai số chiếu lớn nhất ở các điểm mẫu dưới 0,001 px trong ảnh HD. [Đo tỷ lệ](scale.json) · [A1 cạnh cổng, đường và xe Y](../../renders/modular/previews/scale.webp) · [Dữ liệu atlas](assets.json). Cả 100 lô có đường phía +Y. Trạm nằm gần cổng được chừa lối bằng cách bẻ đoạn cuối của đường vào sân.

**Hành trình trong game.** [Chrome desktop và giả lập 390 × 844](test-modular.json) · [Trang so sánh](test-modular-gallery.json). Kiểm tra WebGL, Canvas, điểm bấm cả 45 mẫu, tải HD theo yêu cầu, xây ba nhóm và cả sáu nhánh, so sánh cùng zoom, hủy, lưu, tải lại giữa công trình, chuyển tầng, bốn thời điểm, Wall, Star, Shell, bình luận, thư, xe chạy và tàu về bến. Các lượt xây hàng loạt rút ngắn thời gian bằng cách đổi mốc khởi công trong bộ nhớ thử. Một căn C1 chạy đúng 15 giây. Mô phỏng lỗi ghi và kiểm tra lại bản đã lưu.

**Dữ liệu cũ.** [Chạy 75 mẫu thử](storage.json) bằng `node blender/scripts/test_modular.mjs`. Giữ đúng phong cách, ghi bản sao và trạng thái riêng, lần đọc thứ hai không ghi thêm. Có 45 mẫu chuyển gần đúng do cao hơn hai tầng hoặc cấu trúc không tương ứng trực tiếp. [Ánh xạ từng mẫu](migration.json) · [Ví dụ thử gồm một ID không nhận dạng](migration-example.json). Chỉ dùng dữ liệu thử. Không đọc hồ sơ trình duyệt cá nhân.

## Ảnh trong game

- [Xây C1](../../renders/modular/previews/C1-build.webp) · [Đường đến bếp](../../renders/modular/previews/C1-route.webp) · [Nối C3](../../renders/modular/previews/C3-preview.webp) · [Thi công khi vẫn giữ C1](../../renders/modular/previews/C3-site.webp)
- [C3 ban ngày](../../renders/modular/previews/C3-day.webp) · [Tối](../../renders/modular/previews/C3-night.webp) · [Trệt](../../renders/modular/previews/C3-ground.webp) · [Lầu](../../renders/modular/previews/C3-upper.webp) · [Hai nửa B3](../../renders/modular/previews/B3-upper.webp)
- [Mobile chọn nhà](../../renders/modular/previews/mobile-families.webp) · [Mở rộng](../../renders/modular/previews/mobile-expansion.webp) · [Wall](../../renders/modular/previews/mobile-wall.webp) · [Lầu](../../renders/modular/previews/mobile-floor.webp) · [Mặt bằng](../../renders/modular/previews/mobile-plan.webp)
- [Trạm S03](../../renders/modular/previews/station.webp) · [Cổng đảo](../../renders/modular/previews/gate.webp) · [Tàu về bến](../../renders/modular/previews/berth.webp)

## Phạm vi

Diện tích hiển thị là số phủ bì. Tìm đường dùng vùng chiếm chỗ rộng 64 cm trên lưới 5 cm. Người chơi xem đường đi bằng cách chạm vào mặt bằng. Chưa kiểm chứng mọi lối đạt 1–1,2 m hoặc mô phỏng chuyển động của người đang ngồi. Hình mái, khe thu nước, đường ống, chiều cao thang và mặt cắt phục vụ mô phỏng. Chưa tính kết cấu chịu lực, lưu lượng thoát nước hay lập hồ sơ thi công. Kiểm tra mobile dùng Chrome giả lập. Chưa thử trên điện thoại vật lý hoặc Safari.
