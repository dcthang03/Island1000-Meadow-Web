# Meadow 05.1 · Nhà ghép gian

**Cập nhật 06** · [Bố trí đất, kiểm thử và ảnh](reports/plots/README.md). Hàm `plot_spec()` trong `scripts/modular_plans.py` lấy mét mỗi đơn vị từ camera C. Trình biên dịch tính điểm neo chung theo hình bao của cả nhóm. Dữ liệu mặt bằng vẫn là 05.1, phiên bản lô là 2. Mỗi lô gồm 5 × 5 ô cạnh 18 đơn vị. Giữ lệnh biên dịch và đóng gói như bên dưới.

[Chơi](../index.html) · [So sánh](../modular-preview.html) · [Kết quả và ảnh](reports/modular/README.md) · [Nguồn Blender](models/modular/) · [Manifest](modular-manifest.json)

## Sản xuất tại thư mục gốc

Dùng Blender 5.3, Python đi kèm và Pillow trong `blender/.deps/` như bộ C. Nếu Blender ở vị trí khác, đặt `BLENDER_EXE` thành đường dẫn tới blender.exe. Chạy lần lượt từng lệnh để tránh hai tiến trình cùng ghi checkpoint.

| Mục đích | Lệnh PowerShell |
| --- | --- |
| Biên dịch mặt bằng sau khi sửa công thức | `& "C:\Program Files\Blender Foundation\Blender 5.3\5.3\python\bin\python.exe" blender/scripts/modular_plans.py` |
| Dựng bộ Nắng trước, chưa ghép atlas | `.\blender\render-modular.bat nang` |
| Đo bộ Nắng trước khi chạy các bộ khác | `& "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b --factory-startup --python-exit-code 1 -P blender/scripts/modular_verify.py -- nang` |
| Tiếp tục toàn thư viện và đóng gói | `.\blender\render-modular.bat resume` |
| Tiếp tục bằng CPU | `.\blender\render-modular.bat resume --cpu` |
| Render lại một mẫu trong thư viện đã đủ ảnh | `.\blender\render-modular.bat C3-bien --force` |
| Đóng gói từ ảnh và manifest | `.\blender\render-modular.bat pack` |
| Mở lại các scene và kiểm tra ảnh đã đóng gói | `.\blender\render-modular.bat check` |
| Kiểm thử Chrome với máy chủ tại localhost cổng 8000 | `node blender/scripts/review.mjs modular` |
| Xuất ảnh so sánh và các mặt bằng riêng | `node blender/scripts/review.mjs modular-gallery` |

Xem lệnh mở máy chủ trong [README](README.md). Có thể đặt `$env:MEADOW_URL='http://127.0.0.1:8011/'` nếu dùng cổng khác. Chrome dùng hồ sơ mới cho mỗi lượt, xóa và tạo lại khóa thử nghiệm trong hồ sơ này. Các lệnh `game` và `journey` cũ vẫn dành cho phiên bản trước 05.1.

## Tọa độ, tệp và kiểm tra

1. [modular_plans.py](scripts/modular_plans.py) định nghĩa các nhánh, phòng, đồ đạc, tường, khoảng mở, ô thang và mặt mái. [modular_houses.json](config/modular_houses.json) là dữ liệu biên dịch dùng chung. Sửa công thức rồi biên dịch lại. Mỗi hình chữ nhật gồm x, y, rộng, sâu theo mét. Các mặt bằng giữ trục +Y ra đường. Hướng S áp dụng cho cả 100 lô. Điểm neo lưu theo đơn vị đảo tính từ góc lô. Cửa, mặt đứng và mái dùng tọa độ cục bộ tính từ điểm neo.
2. Mặt ngoài tường nằm trên biên khối, vách ngăn định vị theo tim. Khoảng mở `pocket` là cửa lùa trong vách. Đồ đạc lưu theo hình chữ nhật chiếm chỗ. Thuật toán tìm đường duyệt lưới 5 cm, nới các vật cản 32 cm mỗi bên, xuất các điểm đổi hướng và mã ô mở đi qua. B3 kiểm tra từng cửa chính riêng. Trệt đi tới chân thang, lầu bắt đầu ở đầu vế lên. So sánh diện tích dùng số phủ bì.
3. [modular.py](components/modular.py) dùng meshkit, cửa, cửa sổ, hoa, vật liệu và chi tiết của bộ C. Cùng một hệ số chi tiết cho mọi mẫu. Mỗi vế có chín mặt bậc và mười cổ, chiếu nghỉ sâu 1 m. Lỗ sàn 2,10 × 3,52 m. Hai tầng dùng chung trục. Mái chữ L tách thành từng mặt dốc và cắt ngói theo biên. Mái thấp dốc 8% về phía x giảm. Chỉ đoạn y từ 0 đến 7 m có tấm che khe tiếp tường. Mặt bằng lầu vẽ nét phụ của mái thấp.
4. [modular_render.py](scripts/modular_render.py) dùng studio C, ORTHO, Cycles 48 mẫu, lớp đèn 8 mẫu, khử nhiễu OptiX trên GPU tương thích. Camera dùng overscan dọc. Đổi mét sang đơn vị đảo bằng cách nhân 4, sau đó chiếu `(x − y, 0.53 × (x + y − 2z))`. Tỉ lệ ảnh HD 8 pixel mỗi đơn vị chiếu. Các collection có tiền tố 0 và 1 ứng với trệt và lầu. Scene lưu góc ngoại thất. Để xem mặt cắt thủ công, ẩn `roof`, tường trước và vách cao, bật collection `cut` của tầng tương ứng. Giữ `shed` khi xem lầu nhóm C.
5. Checkpoint ghi SHA-256 của dữ liệu, mã dựng, scene và từng ảnh. Nếu sửa .blend bằng tay, giữ tên collection, vật liệu, camera và thuộc tính scene rồi gọi lệnh theo ID. `--rebuild` dựng lại từ công thức, sao lưu bản đã chỉnh vào `blender/.work/`. Khi chỉnh mặt bằng hãy cập nhật nguồn dữ liệu để mặt cắt và bản vẽ đồng bộ. [modular_masks.py](scripts/modular_masks.py) tạo màu so sánh từ vị trí bề mặt nhìn thấy và lưu [checkpoint riêng](modular-masks.json).
6. [modular_pack.py](scripts/modular_pack.py) xuất hai atlas có viền 12 px và [data/modular.js](../data/modular.js). Game chỉ cần thư mục [ảnh WebP](../assets/models/architectural_realism_v1/modular/) và dữ liệu web cùng các tệp web thông thường. HD chỉ tải căn đang xem trước hoặc ghé thăm. Nút **Mái** dùng bộ Nắng. Mỗi ảnh mái có cùng camera thẳng đứng và 36 px/m.

## Lưu và chuyển đổi

`Island1000.meadow100.modular.v1` lưu trạng thái phiên bản 1, lô, công việc, báo cáo chuyển đổi và các mục cần giữ lại. Mỗi lô lưu lõi, biến thể, phong cách, danh sách khối, hướng, điểm neo. Mỗi việc có thời điểm bắt đầu và đích. Trước khi xong, căn gốc vẫn ở trong `lots`. Khi xong, đích thay căn cũ và tiến độ được xóa trong cùng một lần ghi. Đảo mẫu chỉ tồn tại trong bộ nhớ.

Chỉ chuyển đổi khi chưa có khóa mới. Đọc ba khóa `Island1000.meadow100.v1`, `.tier` và `.work`, giữ nguyên dữ liệu cũ và sao lưu thêm ba chuỗi theo thứ tự trên ở `Island1000.meadow100.modular.v1.backup`. [Bảng ánh xạ](reports/modular/migration.json) dùng hình học từ production.json. Hai khối khác chiều cao phải thực sự chung cạnh ở trệt mới được chọn C. Trường hợp không rõ dùng B1 Nắng, giữ giá trị gốc và đánh dấu. Trạng thái cũ đang xây thiếu ID căn trước đó nên được khôi phục như công trình đang xây mới.

Muốn đối chiếu phiên bản trước, mở bản web cũ trên cùng origin sau khi sao lưu dữ liệu trình duyệt. Ba khóa cũ vẫn ở nguyên đó. Không có đồng bộ tự động giữa hai phiên bản. Dữ liệu Wall và thư tiếp tục dùng `meadow100.social.v1`. Thay đổi cổng localhost, giao thức hoặc hồ sơ trình duyệt sẽ mở vùng lưu riêng.
