# Nhật ký 14 ngày closed test (mẫu, 18/12/2026)

Owner sao chép tệp này sang bản làm việc của mình (không ghi email hay tên người thử vào repo). Điền mỗi ngày một dòng.

## Thông tin chung

| Mục | Giá trị |
|---|---|
| Ngày Owner bấm triển khai kênh khép kín (Ngày 0) | `[dd/mm/yyyy]` |
| Bản đang ở kênh (versionCode, phiên bản) | `[ví dụ 12 (0.1.3)]` |
| Số email đã mời | `[ ]` |
| Số người đã opt-in lúc bắt đầu | `[ ]` |
| Quy tắc Play đã đối chiếu trong Console (12 người, 14 ngày liên tục, cách đếm) | `[ĐÃ đối chiếu ngày __ / CHƯA]` |
| Số trong bộ đếm của Console, nếu có | `[ ]` |

Chú ý: số người **còn opt-in** (đã bấm tham gia và chưa rời) mới quan trọng, không phải số người được mời. **Chưa kiểm chứng** cách Play đếm; ghi lại đúng số Console hiện.

## Bảng theo dõi (14 dòng)

Cột "Đủ 12?" ghi Có nếu số còn opt-in từ 12 trở lên. Nếu một ngày dưới 12, ghi nguyên nhân và cách bù ở cột Ghi chú, rồi xem tiêu chí bên dưới.

| Ngày | Ngày lịch | Còn opt-in | Đủ 12? | Mở app (ước) | Lỗi mới (số) | Phản hồi mới (số) | Bản đang ở kênh | Việc đã làm hôm nay / Ghi chú |
|---|---|---|---|---|---|---|---|---|
| 1 | | | | | | | | |
| 2 | | | | | | | | |
| 3 | | | | | | | | |
| 4 | | | | | | | | |
| 5 | | | | | | | | |
| 6 | | | | | | | | |
| 7 | | | | | | | | |
| 8 | | | | | | | | |
| 9 | | | | | | | | |
| 10 | | | | | | | | |
| 11 | | | | | | | | |
| 12 | | | | | | | | |
| 13 | | | | | | | | |
| 14 | | | | | | | | |

"Mở app (ước)": số người báo đã mở app hôm qua hoặc hôm nay (hỏi nhóm chat). Chỉ để biết mức tham gia.

## Sổ lỗi

Mức: **P0** (mất dữ liệu, lộ dữ liệu, AI gây hại, không đăng nhập được, app không mở), **P1** (hỏng một tính năng chính), **P2** (khó chịu, chữ, giao diện).

| # | Ngày | Mức | Màn hình / việc đang làm | Mô tả ngắn | Máy, Android | Bản app | Có ảnh? | Trạng thái (mới, đã báo agent, đã sửa, bản sửa đã lên kênh) |
|---|---|---|---|---|---|---|---|---|
| 1 | | | | | | | | |

## Sổ phản hồi

| # | Ngày | Từ (ghi tên viết tắt, không email) | Nội dung | Loại (khó hiểu, thiếu, khen, đề xuất) | Đã xử lý? |
|---|---|---|---|---|---|
| 1 | | | | | |

## Sổ người thử rời hoặc thay

| Ngày | Số còn opt-in trước | Chuyện gì (rời, gỡ app, không nhận mời) | Đã mời người thay chưa | Số còn opt-in sau |
|---|---|---|---|---|
| | | | | |

## Mốc kiểm tra gợi ý

- **Ngày 1:** đã đủ 12 người opt-in chưa? Nếu chưa, mời thêm hôm nay.
- **Ngày 3:** có P0 nào chưa? Nếu có, tạm ngừng triển khai kênh (xem OWNER_CHECKLIST mục 2, cổng dừng).
- **Ngày 7:** đã đưa bản mới (xóa tài khoản, chính sách, thẻ 115) lên kênh chưa? Nếu có, kiểm bộ đếm Console **trước và sau** để xem đồng hồ có chạy lại không.
- **Ngày 14:** xem tiêu chí bên dưới.

## Tiêu chí "đủ điều kiện nộp Production"

Chỉ khi **tất cả** ô dưới đây là Có thì Owner mới nộp đơn Production (**quy tắc Play ở dòng 1 và 2 chưa kiểm chứng; Owner đối chiếu Console**):

| # | Tiêu chí | Có / Chưa | Bằng chứng |
|---|---|---|---|
| 1 | Console cho phép nộp (nút/mục xin quyền truy cập Production sáng lên hoặc ghi đủ điều kiện) | | Ảnh chụp Console |
| 2 | Từ 12 người trở lên opt-in **liên tục** 14 ngày, không có ngày nào tụt dưới 12 (hoặc Console xác nhận đủ) | | Cột "Đủ 12?" của bảng trên |
| 3 | Không còn lỗi P0 mở; mọi P1 đã sửa hoặc có quyết định hoãn có lý do | | Sổ lỗi |
| 4 | Bản sắp nộp Production đã lên kênh khép kín và chạy ít nhất vài ngày không báo P0 | | Bản app, sổ lỗi |
| 5 | Xóa tài khoản đã bật trong bản build (không còn `accountDeleteLive = false`), trang web xóa dữ liệu chỉ đúng đường dẫn thật | | PLAN, bản build, thử trên máy |
| 6 | Chính sách riêng tư công khai và bản khai An toàn dữ liệu đã cập nhật khớp thực tế, Owner đã công bố và khai lại | | Đường dẫn chính sách, ảnh Console |
| 7 | Thẻ 115 khi có dấu hiệu tự hại có trong bản nộp, đã thử trên máy thật | | Bản app, ảnh/video thử |
| 8 | Quyết định Premium (bán hay "Sắp có") đã chốt và nội dung trang cửa hàng khớp | | Quyết định Owner (Q1) |
| 9 | Khai báo nội dung ứng dụng còn hợp lệ (đối tượng 18+, AI, tư cách người bán, URL điều khoản không còn chỗ trống) | | Console |
| 10 | Có sao lưu CSDL đã thử khôi phục, và trần chi phí AI đã đặt (hoặc Owner chấp nhận rủi ro bằng văn bản) | | PLAN |
| 11 | Có đường liên hệ hỗ trợ công khai (email thật đã đặt `EXPO_PUBLIC_SUPPORT_EMAIL` trong bản build) | | Bản build, Console |

Nếu tiêu chí 1 và 2 đạt nhưng 5 đến 7 chưa: **không nộp**. Đưa bản sửa lên kênh khép kín, chờ vài ngày rồi đánh giá lại, đừng để mất số người thử (giữ 12 người opt-in trong khi chờ).

## Việc khi kết thúc ngày 14

- Ghi lại số cuối, ngày, bản cuối cùng, tổng lỗi theo mức, các việc còn dở.
- Cảm ơn người thử (kể cả người đã rời) và hỏi họ có muốn tiếp tục thử không.
- Gửi sổ cho agent để cập nhật `PLAN.md`.
