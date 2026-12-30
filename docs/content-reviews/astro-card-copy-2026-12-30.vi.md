# Thẻ bản đồ sao cá nhân: rà chữ, 5 vòng (30/12/2026)

Hồ sơ máy đọc: [`astro-card-copy-2026-12-30.json`](astro-card-copy-2026-12-30.json) (291 dòng chữ, mỗi dòng có kết quả của bốn chuyên gia và mã băm). **Bản chữ xin duyệt: [`astro-card-copy-2026-12-30.wording.vi.md`](astro-card-copy-2026-12-30.wording.vi.md).** Chữ nằm trên bản vẽ (canvas trang `astro-card-2026-12-29`), không có tệp dữ liệu trong repo.

**Trạng thái: chưa duyệt chữ.** Owner gõ «Duyệt chữ thẻ» (bắt đầu bước duyệt) và «Theo đề xuất» cho 4 câu ở vòng 1 (mục 4). Bản chữ cuối chưa được Owner đọc và duyệt. Chuyên gia là sub-agent AI, không phải người thật.

## 1. Kết quả

| Vòng | Số dòng | Kết quả |
|---|---|---|
| 1 | 305 | 161 đạt, 122 sửa, 21 chưa rõ, **1 chặn** (STA-33: «không gửi đi đâu» sai với app) |
| 2 | 285 | hết chặn; ngôn ngữ 272 đạt, 13 sửa |
| 3 | 290 | ngôn ngữ 254/32/4; an toàn 5 sửa; chiêm tinh 5 sửa; nguồn 2 sửa |
| 4 | 33 dòng vừa sửa | ngôn ngữ 24 đạt/7 sửa; chiêm tinh 8/3; an toàn 30/3; nguồn 24/2/7 chưa rõ |
| 5 | 9 dòng vừa sửa | không chặn; còn 5 chỗ sửa nhỏ (đã áp dụng) |

**Gộp cuối: 232 đạt · 6 sửa (đã áp dụng, chưa rà lại độc lập) · 53 chưa rõ · 0 chặn · 2 dòng bỏ.** Phần «chưa rõ» chủ yếu là chữ phải chờ Owner quyết, chờ mã, chờ chính sách Google Play hoặc chờ bộ 36 mô tả cung.

## 2. Đã sửa so với bản vẽ

- Bỏ mọi câu «không gửi đi đâu»; chữ chỉ nói «tên, ngày giờ nơi sinh và chi tiết vị trí chỉ hiện trên thẻ khi bạn bật». Câu cảnh báo bánh xe vẫn lộ vị trí hành tinh (PRI-12).
- Bảng độ/nhà ẩn mặc định, có công tắc «Hiện chi tiết vị trí» (dòng NEW-01..06) và câu cảnh báo riêng tư (NEW-05, giữ «có thể»).
- «ảnh đầy đủ» thay «ảnh gốc»; một tệp 2000×3000 px, «hợp in 10×15 cm»; bỏ lời hứa tải lại không giới hạn, đổi mẫu 7 ngày, 1 thẻ mỗi 12 tháng (các dòng này ở trạng thái **hold**).
- Chữ chuyển sang «hiện trên thẻ» thay «in»; «Mặc định tắt»; nút ≤ 24 ký tự (ví dụ «Đăng nhập một chạm», «Thử gửi thẻ miễn phí»).
- Trường hợp không có giờ sinh chính xác viết đúng theo bộ tính: chỉ có Mặt Trời và Mặt Trăng (khi xác định được cung); Cung mọc, nhà, bánh xe, bảng chi tiết cần giờ sinh chính xác. Có biến thể riêng cho ngày Mặt Trăng (NEW-09) và ngày Mặt Trời (NEW-15) đổi cung.
- Lỗi thanh toán chờ (STA-44, STA-51): «đừng mua lại», xem đơn hàng trong Google Play trước, có đường email hỗ trợ. Lỗi vẽ thẻ (STA-36) dùng email vì nút «Báo lỗi cho Nilaza» chưa có trong app.
- Bỏ 2 dòng chỉ có trên bản vẽ (BUY-34, BUY-35). Ghi chú thiết kế lọt vào chữ người dùng đã bị loại.

## 3. Câu hỏi còn mở (chỉ Owner hoặc mã trả lời được)

1. **Thẻ khi chưa có giờ sinh chính xác:** đề xuất thẻ chỉ có Mặt Trời (và Mặt Trăng nếu cả ngày một cung), không Cung mọc, nhà, bánh xe, bảng. Cần ba biến thể (cả hai rõ, Mặt Trăng đổi cung, Mặt Trời đổi cung ~3% ngày sinh). Giờ **gần đúng** có đủ xác định cung không là quyết định thiết kế (NEW-08/09/15, BUY-08, PER-15, PRV-30).
2. **Thẻ Premium và hạn mức «1 thẻ»:** cơ chế chưa có mã; chữ BUY-21..29, STA-13..20, DON-42 giữ ở hold.
3. **Lưu thẻ, tải lại, xóa tài khoản:** chính sách chưa có (DON-39/43, STA-55/57, PRI-05..11). Chữ hiện giữ ở hold hoặc chưa rõ.
4. **Một nút mua duy nhất:** «Mua thẻ · {giá}» đụng «thẻ Premium» (phiếu dùng); nút đang là «Mua ảnh đầy đủ» theo câu 2 của Owner. Cần chốt tên nút.
5. **Cảnh báo khi đặt hình nền màn hình khóa** (DON-16/17): thẻ có tên/ngày sinh thì ai cầm máy cũng thấy; hiện chỉ có cảnh báo ở bảng F1, chưa ngay bước chọn.
6. **Công tắc mới «Hiện chi tiết vị trí»:** đổi bản vẽ đã duyệt, cần cập nhật canvas, sổ đăng ký và `SCREEN_CONTRACTS.json` trước khi viết mã giao diện.
7. **Thẻ mẫu phải dựng lại bằng bộ tính thật:** bản vẽ ghi Cung mọc Ma Kết nhưng số nhà khớp Cung mọc Bảo Bình (app dùng nhà theo cung): đúng phải là nhà 6, 10, 12; vị trí Sao Mộc, Hỏa, Thổ, Diêm Vương cho 07/06/1993 nghi sai.
8. **36 mô tả cung** (12 cung × 3 vị trí, CRD-08..11, NEW-10, NEW-11): lô riêng, có hồ sơ nguồn và bản tiếng Anh riêng.

## 4. Quyết định Owner đã đưa ra (30/12, «Theo đề xuất»)

Hướng dẫn soạn chữ, không phải duyệt chữ cuối, gộp #298, sản phẩm Play, mã hay phát hành: (1) ẩn bảng độ/nhà mặc định + công tắc; (2) «ảnh đầy đủ»; (3) không hứa tải lại/đổi mẫu/1 thẻ mỗi 12 tháng khi chưa có mã và chính sách; (4) một tệp 2000×3000, «hợp in 10×15 cm».

## 5. Chưa kiểm chứng

- Chuyên gia là AI; không có người thật (chiêm tinh, ngôn ngữ, pháp lý, thuế).
- Chưa tra chính sách, phí, thuế, hoàn tiền của Google Play; chưa kiểm nhãn «Lịch sử đặt hàng» tiếng Việt trên máy thật.
- Chưa rà bản tiếng Anh (bản vẽ không có).
- 6 dòng sửa theo vòng 5 chưa có vòng rà độc lập sau sửa.
- Suy ngược ngày/giờ sinh từ bảng/bánh xe chưa thử bằng phần mềm thật (giữ «có thể»); tỉ lệ ngày đổi cung chưa tính bằng bộ tính.
- Điều kiện đồng bộ ngày giờ sinh vào tài khoản (công tắc đồng ý, xóa tài khoản, khách) chưa kiểm; chưa kiểm thẻ mới vẽ trên máy.
- Chữ có sẵn của màn Hôm nay (ENT-11, 18, 19, 20) lọt vào lô, ngoài phạm vi thẻ, cần rà riêng.

## 6. Owner trả lời 8 câu mở (30/12/2026, khi duyệt gộp #298)

1. Câu 1 (thẻ khi chưa có giờ sinh chính xác): nhờ phân tích; đề xuất C (thẻ rút gọn miễn phí + thẻ trả phí cần giờ chính xác) trong [đề xuất](../proposals/ASTRO_CARD_CIRCLE_2026-12-30.vi.md), Owner duyệt 30/12 («Duyệt đề xuất»).
2. Câu 2 (thẻ Premium): theo đề xuất; Premium xem 1 thẻ cho chính họ; thẻ cho người khác trả phí như người dùng thường, Premium giảm 50%. Đổi thiết kế đã duyệt «chỉ làm cho chính bạn»: cần thiết kế, chính sách dữ liệu người thứ ba/trẻ em, sản phẩm Play riêng.
3. Câu 3, 4, 5: theo phương án đề xuất.
4. Câu 6: duyệt cập nhật bản vẽ cho công tắc «Hiện chi tiết vị trí» (chưa làm, cần cổng thiết kế).
5. Câu 7: đồng ý dựng lại thẻ mẫu bằng bộ tính thật (chưa làm).
6. Câu 8: đồng ý soạn riêng bộ 36 mô tả cung (chưa làm, lô riêng).

Chữ cuối vẫn **chưa được duyệt**: các dòng hold chờ chốt mô hình thẻ cho người khác và câu 1.

Sau đó Owner gõ «Duyệt đề xuất» (30/12): duyệt phương án C, mô hình lời mời, lộ trình ba bước. Bước kế tiếp là lô thiết kế (cổng thiết kế + hội đồng khách hàng giả định) trước mọi mã.
