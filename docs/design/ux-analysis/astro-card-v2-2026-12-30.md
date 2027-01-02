# Phân tích UX: Thẻ bản đồ sao, lô thiết kế bản 2 (30/12/2026)

Trạng thái: **nháp phục vụ lô thiết kế**, chờ hội đồng khách hàng giả định và Owner duyệt bản vẽ. Bổ sung cho [`astro-card-2026-12-29.md`](astro-card-2026-12-29.md) (bản 1, đã duyệt bản vẽ 29/12); chỉ ghi phần **thay đổi**. Mọi nhận định về khách hàng là giả thuyết, chưa hỏi người thật.

## 0. Phạm vi lô này

Owner đã trả lời 8 câu và «Duyệt đề xuất» (30/12). Lô thiết kế vẽ lại các điểm dưới đây, **không** viết mã, **không** đụng sản phẩm Play:

1. Công tắc **«Hiện chi tiết vị trí»** (bảng độ/nhà ẩn sẵn trên ảnh chia sẻ; bật thì có một dòng nói thật).
2. Thẻ mẫu dựng lại bằng **số liệu thật của bộ tính** ([mẫu](../samples/astro-card-sample-chart-2026-12-30.json)): Cung mọc Ma Kết, nhà theo cung (Mặt Trời nhà 6, Mặt Trăng nhà 1…), thay số hư cấu của bản 1.
3. **Thẻ rút gọn miễn phí khi chưa có giờ sinh chính xác** (phương án C): ba biến thể (Mặt Trời + Mặt Trăng; chỉ Mặt Trời; chỉ Mặt Trăng vì Mặt Trời đổi cung trong ngày) và lối nâng lên thẻ đầy đủ.
4. Nút **«Gửi lời mời cho người thân»** ở màn «Tạo xong» (bước 1 của lộ trình vòng kết nối; chỉ đo số người bấm), bảng gửi lời mời, màn người nhận.
5. **Giá Premium:** 1 thẻ cho chính mình; thẻ cho người khác (qua lời mời, người nhận tự nhập dữ liệu) trả như người thường, Premium giảm 50%.
6. **Một tên nút mua** («Mua ảnh đầy đủ») và **cảnh báo ở bước đặt hình nền/màn hình khóa** (DON-16/17).

Không vẽ: màn «Những người bạn đã mời» (bước 2), màn vòng kết nối đầy đủ (bước 3), 36 mô tả cung (lô riêng), cách Owner tạo sản phẩm Play.

## 1. Rà tác động hệ thống (cổng thiết kế, bước 1)

- **Màn và luồng:** Lối vào thẻ (kết quả Chiêm tinh, Hôm nay, Tôi) → xem trước → mua → tạo xong/tải về. Thêm nhánh «chưa có giờ chính xác» ngay ở lối vào, và nhánh «mời người thân» ở «Tạo xong». Thoát: Quay lại giữ nguyên lựa chọn; «Để sau» không phạt.
- **Dữ liệu:** thẻ vẽ bằng mã từ lá số đã có; thẻ rút gọn dùng khoảng cung khả dĩ của bộ tính (không bịa vị trí). Lời mời chỉ mang **liên kết và lời nhắn của người gửi**, không mang ngày giờ nơi sinh nào. Admin: chưa có gì; số lần bấm «Gửi lời mời» cần một sự kiện đo (việc mã sau, cần duyệt riêng).
- **Chia sẻ và riêng tư:** ảnh chia sẻ mặc định không in bảng độ/nhà, tên, ngày giờ nơi sinh, QR. Người nhận lời mời tự nhập dữ liệu của họ trên máy họ; người gửi **không** nhập hộ và **không** thấy dữ liệu đó. Chưa cho trẻ dưới 18 ở bản đầu.
- **Premium và thanh toán:** Premium thấy «1 thẻ cho bạn»; thẻ qua lời mời giá thường, Premium giảm 50% (cần sản phẩm Play riêng, chưa kiểm Play xử lý thế nào). Không đếm ngược, không giảm giá giả, không «còn thiếu thẻ của mẹ bạn».
- **Hỗ trợ tiếp cận:** nhãn TalkBack cho công tắc, chip, nút gửi lời mời; chữ 150–200%; giảm chuyển động; tương phản ≥ 4,5:1.
- **Tính năng liên quan:** Chiêm tinh (kết quả), Hôm nay, Tôi/Premium, Nil (không dính), thẻ chia sẻ miễn phí đã có (giữ nguyên).

## 2. Mục tiêu và cảm xúc (thay đổi so với bản 1)

- **Người chưa biết giờ sinh** (nhiều người Việt) vào bằng tò mò, dễ thấy mình «bị đóng cửa» nếu app đòi giờ. Cần: có ngay một thẻ nhỏ của riêng mình, nói thật phần nào chưa có, không ép đoán giờ.
- **Người vừa tạo xong thẻ** đang vui, muốn khoe hoặc gửi cho người thân; nút mời phải ở đúng khoảnh khắc này, nhẹ, không trộn với nút mua.
- **Người nhận lời mời** là người lạ với app: cần biết ngay ai mời, họ sẽ nhập gì, ai thấy gì, bỏ qua cũng được.

## 3. Thúc mua trung thực

- Thẻ rút gọn miễn phí là **sản phẩm thật**, không phải mẫu cắt xén để làm khó. Dòng nâng cấp nói điều kiện («cần giờ sinh chính xác»), không gợi thiếu hụt.
- Premium: nêu rõ «1 thẻ cho chính bạn đã gồm trong Premium»; giảm 50% là giá thật, hiển thị cả hai giá (giá thường gạch bỏ **không dùng**: chỉ ghi «giá Premium» và «giá thường» cạnh nhau, không gạch).
- Một tên nút mua duy nhất xuyên suốt (xem trước, mua, tạo xong): **«Mua ảnh đầy đủ»**.

## 4. Khoảnh khắc chia sẻ và lời mời

- Lời mời là **lời nhắn thân mật của người gửi**, mẫu có thể sửa, không chứa dữ liệu sinh, không nhắc «hợp/khắc».
- Người nhận bấm vào → thấy ai mời, nội dung (một dòng), điều họ sẽ làm (nhập ngày giờ nơi sinh của chính họ), điều họ nhận (thẻ rút gọn miễn phí; đủ giờ thì thẻ đầy đủ trả phí), nút «Để sau».

## 5. Trạng thái cần có bản vẽ

Công tắc «Hiện chi tiết vị trí» tắt/bật; thẻ rút gọn 3 biến thể và mẫu sáng/tối; lối vào khi chưa có giờ chính xác (và khi giờ «gần đúng», xử lý như không có giờ); bảng gửi lời mời (có/không có mạng, đã gửi); màn người nhận (chưa cài app, đã cài, bỏ qua); màn giá Premium (còn thẻ cho mình / đã dùng / mua cho người khác); cảnh báo bước đặt hình nền (có thể bị cắt phần trên/dưới bởi đồng hồ và nút màn hình khóa). Chữ 150% và một ca chữ dài.

## 6. Giả thuyết cho hội đồng khách hàng giả định tấn công

1. Người không biết giờ sinh có thấy thẻ rút gọn là «hàng thật» hay «hàng thử»? Có bấm thêm giờ sinh hoặc bỏ đi?
2. Nút «Gửi lời mời cho người thân» có làm người dùng thấy bị bán thêm sau khi vừa mua?
3. Người nhận lời mời có hiểu vì sao một người thân gửi họ lời mời về «bản đồ sao» mà không thấy dữ liệu của họ?
4. Premium thấy «giảm 50%» có thấy công bằng, hay thấy bị ép mua cho người khác?
5. Cảnh báo ở bước đặt hình nền có làm khô cứng một khoảnh khắc đang vui?
