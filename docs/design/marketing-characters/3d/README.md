# Nhân vật 3D và cảnh thử “Gõ rồi xóa”
- `go-roi-xoa-thu-1.mp4`: 8 giây, dọc 1080×1920, có tiếng.
- `so-2d-3d.png`: gương mặt đã duyệt đặt cạnh bản 3D.
- `ma/`: mã dựng bằng Blender 5.2. Chép cả thư mục ra chỗ tạm rồi chạy `python ui.py` (màn hình điện thoại), `bash still.sh TÊN 20,120,170` (ảnh thử), `bash film.sh THƯ_MỤC` (đủ 192 khung), `python post.py THƯ_MỤC TÊN PHÔNG_CHỮ` (tiếng, chữ, ghép phim). Tạo thư mục khung hình trước khi chạy `film.sh`.
- Tiếng gõ phím và nhạc nền tự tạo bằng mã, không dùng mẫu của ai.

## Bản 2 — `v2-codex/` (29/12/2026)

Codex dựng trong Blender theo plugin SVG & 3D Design, hai vòng; vòng ba chỉnh mắt, mi, má, miệng bằng tay. Toàn thân, 98 khối, 18 xương, 4 biểu cảm. Xem `overview.png`, `compare.png`, `NOTES.md`; mã dựng ở `ma/`.
Bản này đã được thay bằng `v3-khuon-mat/`. Lúc đó còn yếu: góc nghiêng và sau lưng (tóc nặng, cằm hơi phẳng), bốn ngón tay cử động cùng nhau, chưa thử chuyển động.
Phim `go-roi-xoa-thu-1.mp4` vẫn dùng model cũ.

Cập nhật cùng ngày theo góp ý "Sửa tóc và góc nghiêng": tóc dựng lại toàn bộ, mặt nghiêng có khối, kẹp lùi về thái dương. `truoc-sau.png` = bản vẽ / trước / sau. Mục "còn yếu" ở trên về tóc đã xử lý phần lớn; còn cằm hơi vuông khi nhìn nghiêng. Tóc chưa có chuyển động phụ.

## Phim thử 2 (29/12/2026): `go-roi-xoa-thu-2.mp4`

Dựng lại cảnh «Gõ rồi xóa» với nhân vật đã duyệt trong `v2-codex/`. 8 giây, 1080×1920, 24 khung/giây, có tiếng. Các khung chính: `go-roi-xoa-thu-2-khung.png`.

- **Chuyện:** gõ một tin dài → xóa sạch → nhắm mắt, nín thở → Đốm sáng tới gần → gõ lại «Tớ nhớ cậu.» → trời hửng. Phim không cho biết tin có gửi hay không.
- **Mới so với bản 1:** từng ngón tay có khớp riêng, tóc đung đưa theo đầu, mí mắt mềm khi nhìn xuống, trời chuyển từ đêm sang bình minh.
- **Mã:** `ma-2/`. Chép `v2-codex/character.blend` vào cùng thư mục rồi chạy `bash film.sh <EBGaramond-Regular.ttf>` (khoảng 5 phút). `rig2.py` thêm xương, `act.py` là diễn xuất theo khung hình, `film.py` là bối cảnh và máy quay.
- **Chưa làm:** 3 người lạ xem tắt tiếng; agent khác chấm mù; so nhận diện với bản 2D.

## Khuôn mặt mới — `v3-khuon-mat/` và phim thử 3 (29/12/2026, **Owner duyệt khuôn mặt: "Đạt"**)

Owner góp ý biểu cảm chưa tự nhiên và dễ thương. Xem `v3-khuon-mat/truoc-sau.png`, `v3-khuon-mat/bieu-cam.png`, `v3-khuon-mat/NOTES.md`. Phim: `go-roi-xoa-thu-3.mp4`; các khung chính: `go-roi-xoa-thu-3-khung.png`.

- **Mặt:** mắt tròn hơn, mống nâu có chiều sâu và hai đốm sáng, môi mềm có khoang miệng và răng, cằm ngắn hơn, má ửng, mái hé lông mày. Bảy cần chỉnh: nhắm mắt, cười, lo, nhướng mày, vui, mở miệng, "ồ".
- **Diễn xuất:** chần chừ → thở ra → khẽ "ồ" khi thấy đốm sáng → nụ cười lớn dần và ở lại.
- **Hình:** quầng sáng nhẹ và chỉnh màu ấm khi ghép phim.
- **Mí mắt:** `act.py` giữ mống mắt và lòng trắng nằm sau mí ở mọi khung. Phần này nằm trong mã phim, chưa nằm trong tệp nhân vật.
- **Mã:** `ma-3/`. Chép `v3-khuon-mat/character.blend` vào cùng thư mục rồi chạy `bash film.sh <EBGaramond-Regular.ttf>`.
- **Chưa làm:** 3 người lạ xem tắt tiếng; agent khác chấm mù; nghe lại tiếng. Còn yếu: miệng khi nhìn nghiêng hẳn 90°.

### Chấm mù phim thử 3 (29/12/2026): 11/16, chưa qua cửa (cần ≥13/16)

Một agent khác xem 32 khung hình tĩnh, không được cho biết ý đồ. Thang chấm chỉnh từ tám mục trong chiến lược: thay "che logo" và "đúng sản phẩm" bằng "biểu cảm tự nhiên" và "dễ mến", vì cảnh thử chưa có app.

- **Đạt:** kể đúng chuyện; kết nhẹ hơn mở; lời nhắn tự nhiên; không có bói toán hay hứa hẹn; chọn đúng bản vẽ gốc trong bốn bản (chắc khoảng 90%, chủ yếu nhờ tóc, kẹp và áo).
- **Lỗi cần sửa:** ngón cái to, không móng, che phím; mắt khép hờ lúc chớp trông ranh mãnh; thân và ngón tay gần như đứng yên; chữ "Gõ rồi xóa." hiện lúc cười dễ hiểu nhầm là sắp xóa tiếp; gần 2 giây đầu chưa thấy rõ chuyện.
- **Lưu ý:** agent xem ảnh tĩnh 4 khung/giây nên có thể nặng tay với khung chớp mắt. Đây là lần trượt thứ nhất; chiến lược cho phép hai lần trước khi chuyển sang 2D trước.

## Phim thử 4 (29/12/2026): `go-roi-xoa-thu-4.mp4`, xen 2D và 3D

154 trong 250 khung là 2D (62%): các cảnh nhìn màn hình điện thoại. Mã: `ma-4/`.

| Lần chấm mù | Kết quả | Sau đó |
|---|---|---|
| Bản cắt đầu | 15/16, qua cửa | Sửa: câu kết ở lại lâu hơn, bỏ cười sớm, ngón cái động nhiều hơn |
| Bản cắt lại, kèm lời đăng Facebook | 14/16, qua cửa | Sửa: thêm logo ở cuối, lời đăng khớp với câu trong ghi chú. **Chưa chấm lại sau lần sửa này** |

Còn yếu: đốm sáng ở góc dưới một cảnh 3D, tay 3D ít động, da và nền 2D khác 3D. Chưa ai nghe tiếng; chưa cho 3 người lạ xem.
