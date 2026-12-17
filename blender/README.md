# Island1000 · Architectural Realism C

**Nhà dân 05.1** · [Quy trình riêng](MODULAR.md) · [Chín mẫu A, B, C](../modular-preview.html) · [Kết quả](reports/modular/README.md). Phần nhà dân trong quy trình 87 mẫu dưới đây dành cho kho cũ. Game dùng `render-modular.bat` và manifest riêng.

[Đảo](../index.html) · [Thư viện mỹ thuật](../blender-preview.html) · [Catalog](../catalog.html) · [Thư viện và ảnh nghiệm thu](reports/architectural_realism_v1/index.html) · [Báo cáo](reports/architectural_realism_v1/FINAL.md) · [Manifest](production-manifest.json)

![Khu trưng bày 87 mẫu](renders/architectural_realism_v1/previews/district.webp)

## Xem trên máy

Chạy máy chủ trong thư mục gốc dự án. Trên Windows có thể dùng Python đi kèm Blender.

```powershell
& "C:\Program Files\Blender Foundation\Blender 5.3\5.3\python\bin\python.exe" -m http.server 8000 --bind 127.0.0.1
```

Mở [thư viện](http://127.0.0.1:8000/blender-preview.html). Tìm theo tên hoặc ID, có thể gõ không dấu. Bánh xe và nút cộng trừ thay đổi độ phóng đại, kéo để di chuyển. **Vừa khung** đặt lại camera. Hai ảnh ở chế độ so sánh dùng chung tỉ lệ và điểm neo. **Footprint** vẽ ranh lô, nền công trình, cầu tàu hoặc đường nước của thân tàu. **Steamship** cho phép phát, dừng, tiến lùi từng khung và kéo góc. Cột bên trái hiển thị bản Blender trước khi chốt C, bao gồm cả đèn tàu.

**City Preview** đặt mỗi mẫu nhà một lần trên 75 lô của lưới đảo, dùng vị trí thực của 10 công trình công cộng và cảng. Chế độ này dùng địa hình, đường, atlas và sprite trong trang độc lập. Để xem thêm xe, cư dân, đèn đường, sóng và hành trình tàu, mở [game](http://127.0.0.1:8000/). Ảnh chụp thực tế nằm trong [renders/architectural_realism_v1/previews/](renders/architectural_realism_v1/previews/).

## Cảnh quan, đường phố và xe buýt · Prompt 04

[Xem mô hình](../street-preview.html) · [Ảnh và kết quả đo](reports/streets/index.html) · [Manifest 73 nguồn](streets-manifest.json) · [Kiểm tra mô hình](reports/streets/models.json) · [Mô phỏng](reports/streets/transit.json)

Thư viện dùng chung `config/architectural_realism_v1.json`, `scripts/studio.py`, vật liệu và hệ trục của bộ nhà. Các nguồn chỉnh sửa được ở `models/streets/`. Mỗi tài sản có seed, phiên bản, SHA-256 cho tệp Blender và từng ảnh PNG, trạng thái render và kết quả kiểm tra riêng. Không chạy hai tiến trình ghi cùng manifest một lúc.

Chạy các lệnh dưới đây từ thư mục gốc trong PowerShell. Tệp lệnh tìm Blender và Pillow giống `render.bat` của bộ kiến trúc.

| Mục đích | Lệnh |
| --- | --- |
| Góc phố thử nghiệm | `.\blender\render-streets.bat pilot` |
| Cây và cảnh quan | `.\blender\render-streets.bat green` |
| Đồ dùng đường phố và trạm | `.\blender\render-streets.bat street` |
| Đường và vỉa hè | `.\blender\render-streets.bat roads` |
| Cả hai xe hoặc riêng xe điện | `.\blender\render-streets.bat bus` hoặc `.\blender\render-streets.bat E` |
| Tiếp tục từ checkpoint, kể cả sau gián đoạn | `.\blender\render-streets.bat resume` |
| Tiếp tục bằng CPU khi cần | `.\blender\render-streets.bat all --cpu` |
| Đóng gói khi đủ 73 mẫu | `.\blender\render-streets.bat pack` |
| Mở lại scene, kiểm tra điểm neo, bánh, ảnh và bộ C | `.\blender\render-streets.bat check` |

Khi sửa trực tiếp .blend, gọi tên mẫu để render phần đã đổi. Khi sửa công thức trong `components/buses.py` hoặc `components/meadow.py`, chỉ dựng lại mẫu cần thiết, ví dụ `.\blender\render-streets.bat lime --rebuild`. Bản .blend trước đó được sao lưu trong `blender/.work/` theo mã băm. Tham số `--lighting` cho phép render lại riêng lớp đèn xe. Không thêm các tham số này khi tiếp tục công việc bình thường.

Ảnh nguồn tại `renders/streets/` và các tệp Blender chỉ dùng cho sản xuất. Web cần `assets/models/architectural_realism_v1/streets/`, `data/streets-art.js`, `data/transit.js`, `data/coast.js` và các script liên kết trong `index.html`. Chỉ chạy lại `scripts/coast.py` khi thay đổi địa hình hoặc mạng đường. Xe có 64 góc liên tiếp ở các frame 0–63 và ba bước mở cửa theo từng hướng trục ở 64–75. Đóng cửa phát ngược ba bước. Mỗi xe có một lớp đèn nội thất, đèn tín hiệu và phanh lấy tọa độ từ metadata.

Sau khi đóng gói và chạy `check`, mở máy chủ cục bộ cổng 8000 theo hướng dẫn trên. Node 22+ và Chrome dùng hồ sơ kiểm thử tạm. Chạy tuần tự để tránh tranh tài nguyên khi đo.

```powershell
node blender/scripts/test_transit.mjs
if ($LASTEXITCODE) { throw "Kiểm tra tuyến lỗi" }
foreach ($mode in 'controls','fallback','live','viewer','game','preview','acceptance','journey','mobile','result') {
  node blender/scripts/review.mjs "streets-$mode"
  if ($LASTEXITCODE) { throw "Kiểm thử lỗi ở $mode" }
}
.\blender\render-streets.bat verify
if ($LASTEXITCODE) { throw "Chưa đủ kết quả kiểm thử" }
node blender/scripts/review.mjs streets-report
```

Kịch bản kiểm tra thời gian, ảnh S07, số xe và số trạm dùng cấu hình bàn giao. Khi chỉnh kế hoạch chạy xe cần đối chiếu lại các mốc thử trong `scripts/test_transit.mjs` và `scripts/review_streets.mjs`. Dữ liệu trước thay đổi đã lưu ở `reports/streets/baseline.json`. Lệnh `streets-result` chỉ ghi dữ liệu sau thay đổi.

**Quay lui** bằng cách đặt `useMeadowStreets = false` trong `data/transit.js` rồi tải lại trang. Thao tác này khôi phục đường, cây và 32 ô tô cũ, giữ nguyên kiến trúc C và dữ liệu lưu. Bản sao mã web và manifest trước Prompt 04 nằm tại `blender/rollback/meadow-before-streets.zip` trên máy này. Nếu cần đối chiếu mã, giải nén sang thư mục riêng để giữ những chỉnh sửa về sau.

## Sản xuất từ checkpoint

Chạy từ thư mục gốc bằng PowerShell. `render.bat` tìm Blender trên PATH hoặc trong Program Files. Để chọn phiên bản, đặt `$env:BLENDER_EXE` thành đường dẫn đầy đủ tới `blender.exe`. Dự án dùng Blender 5.3.1, NumPy đi kèm Blender và Pillow 13.0.0. Lần đầu trên máy mới, tệp lệnh cài Pillow vào `blender/.deps/` nếu thiếu.

| Thao tác | Lệnh |
| --- | --- |
| Xem trạng thái | `blender\render.bat status` |
| Tiếp tục sau gián đoạn | `blender\resume.bat` |
| Một căn theo ID | `blender\render-house.bat 04-nha-hien-nang` |
| Theo kích thước | `blender\render.bat 2x2` hoặc `blender\render.bat 4x4` |
| Theo bộ sưu tập | `blender\render-collection.bat bien` |
| Tất cả nhà dân | `blender\render-houses.bat` |
| Quốc hội | `blender\render-parliament.bat` |
| Chín công trình | `blender\render-landmarks.bat` |
| Thương cảng | `blender\render-harbor.bat` |
| Tàu và 49 góc quay | `blender\render-ship.bat` |
| Ghép lại atlas và tạo dữ liệu web từ ảnh đã render | `blender\render-atlas.bat` |
| Kiểm tra và bổ sung toàn thư viện | `blender\render-all.bat` |
| Chủ động render lại toàn bộ phần có thể chỉnh sửa | `blender\render-all.bat --force` |

Năm mã bộ sưu tập là `nang`, `bien`, `thong`, `dao`, `trang`. Danh sách ID, số thứ tự, footprint, các khối nhà và hạt giống nằm trong [config/production.json](config/production.json). Có thể chọn trực tiếp theo ID, tên nhóm hoặc mã phase A đến G.

- Mặc định chỉ xử lý mục chưa xong, thiếu đầu ra hoặc có thay đổi trong tệp nguồn Blender. Giữ nguyên ba bản C đã khóa. Sau khi sửa bằng tay và lưu đúng đường dẫn, chạy lại lệnh theo ID. Giữ nguyên thuộc tính scene `model_id`, `art_version`, máy quay, đèn và tên vật liệu dùng cho lớp phát sáng.
- `--force` render lại từ các tệp Blender đang lưu. **`--rebuild` ghi đè mô hình đã chỉnh thủ công** bằng hình học sinh từ script. Chỉ dùng cờ này sau khi lưu bản sao nếu cần giữ phần chỉnh tay. Thay đổi công thức Python không tự kích hoạt dựng lại.
- `--no-pack` hoãn ghép atlas. Ghép sau bằng `render-atlas.bat`. `--cpu` dùng CPU. Mặc định Cycles chọn GPU tương thích. Một tiến trình Blender chạy tối đa 5 nhà nhỏ hoặc 3 mục khác, khởi tạo scene sạch cho từng mục. Mục lỗi được thử lại riêng trên CPU. Tàu có checkpoint từng khung ở cả hai lượt.
- [Manifest](production-manifest.json) lưu trạng thái, thời gian, kích thước, lỗi, đường dẫn và SHA-256 của mô hình, ảnh nguồn và sprite đã xác minh. Trạng thái đi từ Pending qua Modeling, Modeled, Rendering, Rendered, Integrated và Verified. Xem [nhật ký](reports/architectural_realism_v1/production.log) nếu có Failed. Sau khi sửa nguyên nhân, chạy `resume.bat`. Một lần chỉ chạy một lệnh sản xuất.

## Tệp nguồn và tiêu chuẩn đã duyệt

- Thư mục `models/architectural_realism_v1/` chứa 87 scene chỉnh sửa được, chia theo nhóm. Mọi đường dẫn chính xác có trong manifest.
- [Cấu hình C](config/architectural_realism_v1.json) định nghĩa tiết diện gốc, hệ số kích thước tuyến tính còn lại, vật liệu, camera, ánh sáng và render. Mỗi đơn vị tương ứng 0,25 m. Nhà nhỏ có hai nhóm tỷ lệ theo nhịp mặt đứng. Nhà lớn dùng nhóm biệt thự. Quốc hội giữ 92% bán kính cột, các công trình biểu tượng dùng 88%. Chi tiết cửa và gờ nhỏ kế thừa mẫu C của biệt thự. Cáp và khung cabin có quy tắc riêng trong [monuments.py](components/monuments.py).
- [realism.py](components/realism.py) xử lý từng thanh theo trục cục bộ trên hình học vừa tạo. Cột, chân, đầu và rãnh cột được định kích thước khi dựng để chúng tiếp xúc nhau. Mở lại và render scene đã lưu không áp dụng hệ số lần thứ hai. [check_models.py](scripts/check_models.py) đo trực tiếp đỉnh và bevel của các thanh mẫu trong từng scene, kiểm tra ánh sáng, camera và trục tàu.
- Ba mẫu Nắng `cottage`, `town`, `villa` dùng nguyên tệp C và ảnh ngày đã được duyệt trong [nghiên cứu](studies/proportions/). Khóa SHA-256 áp dụng cả khi ép dựng lại. Chỉ tạo thêm lượt đèn và các bản xuất web. Năm nguồn của giai đoạn cũ vẫn được bảo vệ theo [approved.json](config/approved.json).
- [studio.py](scripts/studio.py) dùng camera trực giao 45°, góc nâng 35,2643897°, hiệu chỉnh về phép chiếu `x−y, 0,53(x+y)−1,06z`. Giữ Cycles 48 mẫu, khử nhiễu, AgX Medium High Contrast, exposure 0,12 và lượt emission 8 mẫu. [worker.py](scripts/worker.py) ghi scene trước khi chuyển vật liệu tạm sang lượt đèn.
- `components/` chứa cấu kiện dùng lại, `residential/`, `civic/` và `maritime/` phụ trách từng nhóm. `materials/` quản lý vật liệu. [publish.py](scripts/publish.py) lấy ảnh PNG từ ba thư mục `hd`, `lights`, `animation` trong `renders/architectural_realism_v1/`, ghép hai atlas trong thư mục con `atlas` và cập nhật `data/architecture.js` cùng metadata cho thư viện.
- Tàu xoay quanh `Keel | waterline pivot` từ frame 0 đến 48. Khung 0 và 48 có WebP riêng. Góc giữa dùng 47 ô theo thứ tự hàng, 8 cột × 6 hàng, ô cuối trong suốt. Điểm neo trong game là (144, 165) trên khung 288×240.

## Kiểm thử

Mở máy chủ như trên. Chạy từ gốc dự án với Node.js 22 trở lên và Chrome. Đặt `$env:CHROME` nếu Chrome ở đường dẫn riêng. Kiểm thử dùng hồ sơ tạm, kể cả khi tạo dữ liệu theo định dạng lưu cũ.

```powershell
$blenderDir = "C:\Program Files\Blender Foundation\Blender 5.3"
& "$blenderDir\blender.exe" -b --factory-startup --python-exit-code 1 -P blender/scripts/check_models.py
node blender/scripts/review.mjs startup
node blender/scripts/review.mjs game
node blender/scripts/review.mjs journey
node blender/scripts/review.mjs preview
node blender/scripts/review.mjs after
node blender/scripts/review.mjs mobile
node blender/scripts/review.mjs acceptance
node blender/scripts/review.mjs gallery
& "$blenderDir\5.3\python\bin\python.exe" blender/scripts/verify.py --finalize
```

`verify.py` không có cờ sẽ chỉ kiểm tra ảnh và ghi thống kê. `--finalize` yêu cầu báo cáo kiểm tra mô hình đúng hash cùng kết quả Chrome sau khi xuất ảnh, rồi mới ghi Verified. Giữ [before.json](reports/before.json) làm mốc đo trước giai đoạn 2.

## Phát hành và khôi phục

Triển khai ba trang HTML ở thư mục gốc cùng `assets/`, `data/`, `js/`, `css/` và `vendor/`. Game và catalog lấy phiên bản trong `data/architecture.js`. Blender Preview dùng `library.js` do cùng lượt ghép atlas tạo ra. Tệp mới nằm dưới `assets/models/architectural_realism_v1/`. Các bộ cũ vẫn cần cho so sánh và chế độ ảnh gốc. Thư mục `blender/` dành cho máy sản xuất và nghiệm thu nội bộ.

[Manifest cũ](rollback/phase2.json) và kho `blender/rollback/meadow-phase2.zip` giữ bản trước khi chốt C. Để quay lại đúng giao diện và tài sản Blender cũ, giải nén kho ra thư mục tạm. Sau khi lưu thay đổi mới của bạn, chép lại ba HTML ở gốc, `data/architecture.js`, `data/houses.js`, `css/blender-preview.css`, `js/blender-preview.js` và `js/render/sprites.js`. Nạp lại không dùng cache. Các sprite cũ đã ở đúng đường dẫn. Riêng `useBlenderHouses = false` chọn bộ ảnh có trước Blender trong game và catalog.
