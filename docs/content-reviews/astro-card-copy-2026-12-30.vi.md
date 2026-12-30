# Thẻ bản đồ sao cá nhân: rà chữ vòng 1 (30/12/2026)

Hồ sơ máy đọc: [`astro-card-copy-2026-12-30.json`](astro-card-copy-2026-12-30.json) (305 dòng chữ, từng dòng có kết quả của bốn chuyên gia). Chữ nằm trên bản vẽ (canvas trang `astro-card-2026-12-29`), không có tệp dữ liệu trong repo.

**Trạng thái: chưa duyệt chữ.** Owner gõ «Duyệt chữ thẻ» ngày 30/12/2026 để bắt đầu bước này. Chữ chưa được trình bản cuối, vòng 1 còn 1 dòng bị chặn, 122 dòng cần sửa, 21 dòng chưa rõ. Theo quy trình `nilaza-content-review`, bản sửa phải qua rà lại (vòng 2) trước khi được tính là Đạt.

## 1. Kết quả vòng 1

Bốn chuyên gia độc lập (sub-agent, không ai rà chữ do mình viết): ngôn ngữ, an toàn và đạo đức, chiêm tinh, nguồn và quyền sử dụng. Gộp theo quy tắc: có một Chặn thì Chặn; có một Sửa thì Sửa; còn Chưa rõ thì chưa Đạt.

| Kết quả gộp | Số dòng |
|---|---|
| Đạt | 161 |
| Sửa | 122 |
| Chưa rõ | 21 |
| Chặn | 1 (AC-STA-33) |

Dòng cần xử lý theo bảng: Trạng thái 32, Mua 27, Xem trước 20, Tạo xong 17, Thẻ 15, Dấu ấn cá nhân 15, Lối vào 11, Riêng tư 7.

## 2. Việc phải xử lý trước khi chữ có thể Đạt

**A. Lời hứa về dữ liệu sinh đang sai (Chặn, AC-STA-33).** Bản vẽ ghi «Ngày giờ nơi sinh không gửi đi đâu». Mình đã đọc mã: `supabase/functions/profile-upsert` ghi ngày, giờ, nơi sinh vào bảng `birth_profiles`, và `apps/mobile/src/auth/birthSync.ts` gọi nó. Mình chưa kiểm điều kiện (đồng ý, đăng nhập) nên không nói được ai bị ảnh hưởng, chỉ biết câu hiện tại không đúng với app. Cụm «vẽ ngay trên máy bạn» (AC-PRI-12) chưa kiểm cho thẻ mới; thẻ chia sẻ hiện có chụp bằng `captureRef` trên máy (`captureShareCard.ts`). Đề xuất: bỏ mọi câu «không gửi đi đâu» và chỉ nói điều đúng: «Ảnh thẻ chỉ in tên, ngày giờ nơi sinh khi bạn bật.»

**B. Khẳng định về thanh toán là lời của Google, không phải của Nilaza.** «Google Play sẽ hoàn lại» (AC-STA-51), «Đã gồm thuế», «Biên nhận trong lịch sử đơn» (AC-BUY-16), «chưa bị trừ tiền», «không tự gia hạn», «Nilaza không thu thẻ ngân hàng» (AC-BUY-35). Chưa ai tra chính sách chính thức. Đề xuất: đổi thành câu không khẳng định thay Google («Thanh toán và hoàn tiền do Google Play xử lý.»), bỏ «đã gồm thuế». Giá 39.000 ₫ đang ghi cứng ở 14 chỗ; khi làm app nên lấy giá Google Play trả về.

**C. Lời hứa chưa có mã hay chính sách đỡ lưng.** Tải lại miễn phí «bất cứ lúc nào» (mâu thuẫn xóa tài khoản), đổi mẫu miễn phí trong 7 ngày (AC-DON-38; ba chỗ nói khác nhau), một thẻ Premium mỗi 12 tháng (hai dòng lệch nhau), «xóa khỏi Nilaza», «QR không chứa dữ liệu sinh», «không lưu được ảnh xem trước» (chụp màn hình vẫn được). Đề xuất: tới khi có mã, bản chữ không hứa; chỉ nói những gì đã chắc.

**D. Ghi chú thiết kế lọt vào chữ người dùng.** Ví dụ «(Owner chốt, Q4)», «NHÁP», «(giả định, cần kiểm chứng)», «(cần nhà chiêm tinh xác nhận)», cùng các dòng chỉ có ở bản vẽ. Hơn 20 dòng. Loại khỏi bộ chữ app.

**E. Số nhà trên thẻ mẫu sai hệ.** Bản vẽ chia nhà đều 30° từ độ Cung mọc. App dùng hệ nhà theo cung (Whole Sign). Cung mọc Ma Kết thì Mặt Trời Song Tử ở nhà 6, bản vẽ ghi nhà 5 (10 dòng, AC-CRD-15 đến 24; chuyên gia đã kèm số đúng). Cần dựng lại thẻ mẫu bằng bản đồ tính thật của app. Vị trí Sao Mộc, Hỏa, Thổ, Diêm Vương cho ngày 07/06/1993 cũng nghi sai (theo trí nhớ của chuyên gia, chưa kiểm).

**F. Bảng 10 thiên thể kèm độ-phút và số nhà làm công tắc riêng tư thành giả.** Tắt «In ngày giờ nơi sinh» mà thẻ vẫn in vị trí hành tinh thì người có phần mềm tính ngược được ngày giờ sinh gần đúng (suy luận của chuyên gia, chưa thử). Đề xuất: giữ công tắc nhưng thêm một dòng nói thật, hoặc mặc định ẩn bảng độ-phút khỏi ảnh chia sẻ. Cần Owner chọn (mục 3, câu 1).

**G. Số liệu in.** Bản giao chỉ có một tệp 2000×3000 px. Bảng ghi 1200×1800 px (300 dpi) cho 10×15 cm là sai tệp; 2000×3000 px ở 10×15 cm là khoảng 508 dpi. Câu «nét nhất ở 20×30» sai logic. Cần chốt kích thước xuất một lần rồi sửa mọi dòng.

**H. Bộ mô tả 12 cung × 3 vị trí chưa có.** Bản vẽ chỉ có câu mẫu «Một người tò mò, tìm sự hài hòa và bước đi vững vàng.» Cần 36 mô tả (kèm bản tiếng Anh, biến thể khi thiếu giờ sinh), viết theo tiêu chí: 2 đến 5 âm tiết (tối đa 7), tích cực hoặc trung tính, không «sẽ, phải, luôn, cần», không nói ngoại hình hay giới tính, thêm «thường» để không khẳng định cứng. Một phần tái dùng được từ `packages/content/data/astrology-big3.json` (Owner duyệt 31/10): `sunHeadline` bỏ chữ «Người», `moonClause`; `risingLook` phải rút ngắn. Hai chỗ lệch chữ đã duyệt: Mặt Trăng Thiên Bình («tìm sự hài hòa» và «quý sự hòa thuận»), Cung mọc Ma Kết («bước đi vững vàng» và «chín chắn, điềm đạm»). Lô này cần rà riêng, kể cả 1.728 tổ hợp ghép câu.

**I. Thuật ngữ thống nhất (đề xuất).**

| Hiện lẫn lộn | Chốt đề xuất |
|---|---|
| lá số, bản đồ sao, bánh xe sao | «lá số» là dữ liệu của bạn; «thẻ bản đồ sao» là sản phẩm; «bánh xe lá số» |
| góc chiếu, góc hợp | góc hợp (đang dùng trong app) |
| tiệm in, nhà in | nhà in |
| ba khổ, 3 khổ | ba khổ |
| «ba dấu hiệu», «Big 3» | «Mặt Trời, Mặt Trăng, Cung mọc» |
| Thiên Vương, Hải Vương, Diêm Vương | Sao Thiên Vương, Sao Hải Vương, Sao Diêm Vương |
| Bọ Cạp, Thiên Yết | giữ «Bọ Cạp» như app đang dùng |
| Premium, thẻ tặng | thẻ Premium |
| ảnh gốc, ảnh đầy đủ | chờ Owner (mục 3, câu 2) |

**J. Chữ gây áp lực và nơi đặt lời mời.** Hạn đổi mẫu 7 ngày (AC-DON-38) là một kiểu hạn chót; nhãn «Dành cho bạn» (AC-ENT-21) cần xem lại. Quy tắc nơi đặt lời mời thẻ (chưa có trong bản vẽ): không hiện trong phòng chat hay luồng an toàn, không sau check-in tâm trạng thấp, không trong thông báo đẩy, không lặp lại sau khi bấm «Để sau». Thẻ chỉ gắn với lá số của chính người dùng, không với lá số người thứ hai đã lưu.

**K. Lỗi ngôn ngữ nhỏ.** Calque và câu cụt («Còn 1 trên 1», «34 trên 40 ký tự», «Bạn cảm thế nào»), «Bạn đã nhận 1 thẻ» (thực ra là đã dùng), nút «Thanh toán 39.000 ₫ qua Google Play» (34 ký tự, dễ xuống dòng ở màn 360 px), hai nút trùng nghĩa «Đăng lên story hoặc gửi» và «Chia sẻ». Chi tiết từng dòng và bản sửa đề xuất nằm trong hồ sơ JSON.

## 3. Bốn quyết định cần Owner

1. **Công tắc riêng tư (mục F):** (a) giữ bảng độ-phút nhưng thêm dòng «Vị trí hành tinh vẫn phản ánh ngày sinh», hay (b) ẩn bảng độ-phút khỏi ảnh chia sẻ theo mặc định? Đề xuất (b).
2. **«Ảnh gốc» hay «ảnh đầy đủ»** cho nút mua và nhãn xem trước? Một chuyên gia ghi như bạn đã chọn «ảnh đầy đủ» ở Q9 nhưng mình không thấy bạn chọn. Đề xuất «ảnh đầy đủ» (không cần thuật ngữ thiết kế).
3. **Lời hứa chưa có mã (mục C):** bản chữ đầu không ghi «tải lại bất cứ lúc nào», «đổi mẫu trong 7 ngày», «một thẻ mỗi 12 tháng» tới khi có mã và chính sách. Đồng ý?
4. **Kích thước tệp xuất** (mục G): giữ 2000×3000 px và ghi «hợp in 10×15 cm», hay chọn kích thước khác?

## 4. Chưa kiểm

Không có chuyên gia người thật (chiêm tinh, ngôn ngữ, pháp lý, thuế). Chưa tra chính sách, phí, thuế, hoàn tiền Google Play; chưa kiểm nhãn «Lịch sử đặt hàng» tiếng Việt. Chưa rà bản tiếng Anh (bản vẽ không có), chữ lời mời và chú thích chia sẻ, chữ đồng ý dữ liệu sinh, bộ 36 mô tả cung. Chưa đo độ dài chữ trên màn 360 px. Chưa đối chiếu thiên văn.

## 5. Bước tiếp theo (không cần Owner)

Sửa bộ chữ theo các mục A đến K (sau khi Owner trả lời mục 3), rà lại vòng 2 với đúng bốn chuyên gia, rồi trình bản cuối để Owner duyệt. Sau khi chữ Đạt: Owner tạo sản phẩm trên Play Console, đối chiếu chính sách Play, rồi mới tới kế hoạch mã.
