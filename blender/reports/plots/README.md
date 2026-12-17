# Meadow 06 · Lô ở 5 × 5

[Đảo](../../../index.html) · [Kéo để so sánh trước và sau](index.html) · [Dữ liệu gốc](before.json) · [Dữ liệu mới](after.json) · [Kiểm tra hình học](geometry.json)

## Đo tại cùng vị trí

Đo trên trục X của mặt đất. ORTHO 45° / 35,2643897°, hệ số mặt đất 0,53. Một mét bằng 4 đơn vị. Khi chiếu 1 m ở zoom 2,6×, độ dịch trên màn hình là (10,4 px, 5,512 px), độ dài 11,77 px. Ảnh Chrome 1.440 × 940, buổi sáng, cùng điểm dừng S03. Dùng A1 Nắng, B3 Biển và C3 Đào trong hồ sơ thử. Điểm neo khung WebP giữ ở (60, 56).

| Mốc | 05.1 | 06 |
| --- | ---: | ---: |
| [Phố trước](images/before-street.webp) · [Sau](images/after-street.webp) · Ngang A1, zoom 2,6× | 105,93 px | 105,93 px |
| [Ranh trước](images/before-bounds.webp) · [Sau](images/after-bounds.webp) · Cạnh lô, zoom 2,6× | 397,25 px | 264,83 px |
| [S03 trước](images/before-station.webp) · [Sau](images/after-station.webp) · Ngang A1, zoom 4,25× | 173,16 px | 173,16 px |
| [Vừa lô trước](images/before-fit.webp) · [Sau](images/after-fit.webp) · Ngang A1 | 162,97 px ở 4× | 244,46 px ở 6× |
| Cạnh lô | 135 đơn vị / 33,75 m | 90 đơn vị / 22,5 m |
| Diện tích | 1.139,0625 m² | 506,25 m² |

Chỉ cặp vừa lô thay mức zoom, giữ cạnh lô trên màn hình dài 611,16 px. A1 và B1 rộng 9 m, từ 26,67% lên 40% cạnh lô. Trệt 63 m² chiếm 12,44%. B3 rộng 18 m, chiếm 80%, chừa 2,25 m mỗi bên trước mái đua. C3 bao 10 × 13 m, trệt chữ L 94 m² chiếm 18,57%, lầu 42 m².

## Thay đổi chính

- [Nguồn kích thước](../../scripts/modular_plans.py) tạo [cấu hình](../../config/modular_houses.json) và bộ đóng gói xuất [dữ liệu web](../../../data/modular.js). Gốc nhóm A, B, C lần lượt ở (21, 19), (9, 19), (31, 19) đơn vị từ góc lô. Đã đối chiếu mã băm đầu vào 45 mẫu cũ trước khi cập nhật [manifest](../../modular-manifest.json). Chỉ thay điểm đặt trên đất. Giữ nguyên tệp Blender, ảnh nhà, atlas và camera.
- [Bản đồ](../../../data/map.js) giữ thứ tự ID và mặt tiền +Y ở cả 100 lô. Có 32 dãy gồm 75 lô liền ranh và 25 lô riêng. Đã bỏ 14 đoạn phân cách nội bộ không chạy bus, cập nhật nút giao, vỉa hè và cột đèn theo mạng 228 đoạn. Dành đất dư cho [lối đi và vườn chung](../../../js/world/meadow.js). Tệp [coast.py](../../scripts/coast.py) loại cả vùng xanh khi gieo cây, xuất lại đúng 41 nhóm ven biển cũ. Kho trưng bày 75 nhà lịch sử dùng lưới riêng.
- [Vườn từng lô](../../../js/world/gardens.js), [cổng và đường vào](../../../js/homes/exterior.js), [cảnh](../../../js/render/scene.js), [chọn đất](../../../js/core/controls.js), [biển và hộp thư](../../../js/social/markers.js) cùng dùng ranh mới. Nút **Đo** bật [lưới, thước, tường, mái và neo](../../../js/homes/survey.js). Số liệu thuộc lô đang chọn hoặc gần tâm màn hình.
- [Lưu trữ](../../../js/homes/plots.js) đặt `plotVersion=2` trong khóa nhà hiện hành. Chép nguyên chuỗi 05.1 sang `Island1000.meadow100.modular.v1.before-plots-06` trước lần ghi đầu tiên. Đổi neo theo ID nhà và lô, giữ phong cách, thời điểm xây, khóa xã hội và các bản sao cũ. Nếu không ghi được bản sao thì không ghi đè bản cũ.

## Kết quả

- [Hình học](../../scripts/test_plots.mjs) kiểm tra 4.500 lần đặt và 3.000 lần mở rộng, 5.000 cửa. Cả 43 ranh chung cách tâm 22,5 m. Trong 21.000 lượt kiểm tra cây và bụi qua các nhánh, 20.225 giữ chỗ, 775 đổi chỗ do vướng. Không mất cây khi nối gian.
- Blender mở lại [45 nhà](../modular/models.json) và [73 tài sản đường phố](../streets/models.json). Xe vàng và xe điện cùng rộng 1,9 m, dài 6,3 / 5,6 m, trục bánh cách 3,55 / 3,4 m. Vận tốc đặt 8,5 m/s. [Mô phỏng](../streets/transit.json) qua 4 tuyến, 20 trạm, 242 lần mở và đóng cửa, không trùng xe, kẹt nút hay vượt mặt đường. Thử 120.118 hình bao xe ở góc thực và góc ảnh, bước 6,25 cm, không chạm lô hoặc nhà chờ.
- [Chrome](test-lots-after.json) thử 86 lần chọn hai phía ranh, thêm chạm cảm ứng, chuyển dữ liệu B1 đang ghép B3 ở [lô 069 cạnh S14](images/B3-S14.webp) và tải lại. [Sáu nhánh](test-modular.json) gồm xây, hủy, tiếp tục, các tầng, Wall, thư, ngày đêm, PixiJS và Canvas. [Xe vào cua](images/corner.webp) · [Lưới](images/survey-B3.webp) · [Di động](images/mobile-survey.webp) · [Đèn đêm](images/plots-night.webp).
- Chỉ dùng dữ liệu thử. Mobile giả lập Chrome 390 × 844. Chưa thử điện thoại thật hoặc Safari. Kiểm tra vùng quét theo mẫu rời rạc, phạm vi cây theo vùng dự trữ trên mặt đất.

## Chạy lại

Ở gốc dự án, mở máy chủ cổng 8000 theo [README](../../../README.md). Ảnh trước được chụp trên mã nguồn 32ca0a1, giữ làm mốc cố định.

```powershell
.\blender\render-modular.bat check
.\blender\render-streets.bat check
node blender/scripts/test_modular.mjs
node blender/scripts/test_transit.mjs
$env:MEADOW_REVIEW='06'
foreach ($mode in 'lots-after','modular','modular-gallery','streets-controls','streets-fallback','streets-live','streets-viewer','streets-result','lots-report') {
  node blender/scripts/review.mjs $mode
  if ($LASTEXITCODE) { throw $mode }
}
node blender/scripts/test_plots.mjs
```
