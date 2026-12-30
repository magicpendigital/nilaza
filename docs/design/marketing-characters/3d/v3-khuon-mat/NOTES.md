# Nhân vật 3D, bản 3: khuôn mặt và biểu cảm

Dựng tiếp từ `../v2-codex/`. Tóc, quần áo, tay và khung xương giữ nguyên; phần mái bên có kẹp được nâng nhẹ để lộ lông mày.

- Mắt: mống nâu chuyển sắc, viền mống, hai đốm sáng, mắt tròn hơn, mi hất nhẹ.
- Miệng làm mới (`ma/mouth.py`): môi mềm, có khoang miệng, răng và lưỡi. Phần dưới khuôn mặt ngắn lại 7,5 mm.
- Bảy thanh chỉnh từ 0 đến 1: `blink`, `smile`, `worry`, `brow_up`, `joy` (mắt cười cong), `open` (hé miệng), `oh` (miệng chữ "ô").
- Công thức từng biểu cảm nằm ở `MIX` trong `ma/build.py`.
- Trong tệp GLB, các thanh trùng tên ở mọi khối phải đặt cùng giá trị. Mống mắt chỉ lùi vào khi `blink` hoặc `joy` vượt 0,6; phần này do driver của Blender làm, phần mềm khác phải tự tính.

Ảnh xem nhanh: `truoc-sau.png`, `bieu-cam.png`.

Đã kiểm: mở lại `.blend` và nhập lại `.glb`, xoay thử khớp, đủ 25 ảnh và 7 thanh chỉnh.
Chưa kiểm: người lạ xem và nhận xét; chấm mù với bản vẽ 2D.
Còn yếu: nhìn ngang hoàn toàn (90 độ) miệng còn là một nét ngắn, môi hơi nhô.

Dựng lại: chép `ma/` ra một thư mục làm việc, thêm `ref/A-face-standard.png` và `review/reference.png` (là `ref3d.png`), tạo sẵn thư mục `out/`, rồi chạy `build.py` bằng Blender 5.2, tiếp theo `python compare.py out` và `python validate.py`.
