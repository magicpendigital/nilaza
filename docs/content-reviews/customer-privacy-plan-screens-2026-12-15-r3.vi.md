# Rà nội dung vòng 5 và 6: chữ bốn màn phía khách sau tám câu trả lời của Owner (17/12/2026)

Hồ sơ máy đọc: `customer-privacy-plan-screens-2026-12-15-r3.json`. Chữ sẵn cho mã: `docs/design/ux-analysis/customer-privacy-plan-screens-2026-12-15.copy.json` (đã cập nhật). Chữ **chưa** được Owner duyệt và chưa có mã.

## Đã áp tám câu trả lời của Owner (16/12)

1. Trang «Ai đọc được chuyện bạn kể» bỏ hẳn mục huấn luyện AI (cả hai bản A/B); không viết câu thay thế.
2. Khung Sổ ghi nhớ chỉ xem (Mem-M14-24) bị bỏ.
3. Ba khung sự kiện và ba mục «Sắp ra mắt» của Premium vẫn giữ, dành cho bản thử trước khi bán. Quy tắc K4 trong mã sẽ chỉnh ở lô mã riêng.
4. «Giữ thêm 90 ngày» tính 90 ngày từ hôm bấm: các khung A3, A4, A7, A9, A10, S5, S12 và trang riêng tư nói thống nhất; ngày đến hạn chỉ hiện khi xóa thật được bật.
5. Đồng hồ lưu trữ: không đổi chữ.
6. Sổ ghi nhớ bật sẵn (có câu nói rõ lần đầu); xóa cuộc trò chuyện **không** xóa dòng trong Sổ (nói rõ ở hộp xác nhận, màn «đã xóa» và trang riêng tư); thêm thông báo trước khi Sổ hết 90 ngày ({noticeDays} ngày, trong Thông báo, có thể kèm thông báo đẩy chung).
7. Sau dùng thử, Sổ ghi nhớ và Nhật ký (kể cả bài đọc Premium đã lưu) vẫn được giữ: một câu ở các khung dùng thử.
8. Tên màn là «Thông báo»; thông báo trên điện thoại gọi là «thông báo đẩy».

## Kết quả rà

27 khung bị đổi được ba loại người rà độc lập xem (vòng 5): ngôn ngữ 19 đạt / 8 sửa, an toàn 19 / 8, đối chiếu mã 17 / 10. Các lỗi chính, đều đã sửa:

- «sẽ trở lại khi bạn dùng Premium» (bốn khung dùng thử) hàm ý khách Free mất quyền xem Nhật ký; nay chỉ nói «vẫn được giữ».
- Thông báo xóa (A9) mở đầu «quá 90 ngày kể từ tin cuối» sai với cuộc đã được giữ thêm; nay nói «đến hạn là 90 ngày sau tin cuối, hoặc sau ngày bạn bấm Giữ thêm nếu mốc đó mới hơn».
- Ngày đến hạn ở S5 trỏ tới việc xóa chưa có; nay chỉ hiện khi xóa thật được bật.
- Dòng «Nilaza đã báo trước» ở Sổ hết hạn cần cờ `memoryExpiryNotice`.
- Trang riêng tư: câu về Sổ nói rõ AI đọc cuộc trò chuyện để viết dòng tóm tắt; thêm dòng «nằm trên máy chủ» khi Sổ mở.

Vòng 6 xem lại 14 khung đã sửa: ngôn ngữ 14 đạt, an toàn 14 đạt, đối chiếu mã 12 đạt / 2 sửa nhỏ (thêm cờ `keepMore` cho S12; một chữ tiếng Anh ở trang riêng tư), đã áp nguyên văn nhưng **chưa rà lại**.

| Kết quả cuối | Số khung |
|---|---|
| Đạt | 64 |
| Chờ Owner (trang riêng tư bản đủ) | 1 |
| Bị chặn | 0 |
| Bỏ khung | 3 (S17, P1b, M14) |

«Đạt» chỉ có nghĩa chữ đúng khi các cờ `dependsOn` đúng; phần lớn tính năng chưa có mã.

## Việc Owner còn phải quyết hoặc xác nhận

- `{noticeDays}`: báo trước khi Sổ hết hạn bao nhiêu ngày.
- `{providerList}`: danh sách nhà cung cấp AI phải lấy từ cấu hình đang chạy (mã dùng DeepSeek và Xiaomi qua OpenRouter, khác danh sách bạn nêu).
- «Giữ thêm 90 ngày» có áp cho Hội đồng không (hiện là giả định thiết kế).
- Bộ nhớ qua các phiên: Sổ đang bật sẵn cho mọi người nhưng ghi là mục Premium ở khung gói; cần thống nhất hạng.
- Người không mở ứng dụng và tắt thông báo đẩy sẽ không thấy báo trước khi xóa thật; có cần kênh khác không.
- Khi xóa thật chạy mà chưa có «Tải về», khách chỉ lấy bản sao bằng email tới {supportEmail}.
- Bản chính cần nút xóa tài khoản trong ứng dụng (Google Play yêu cầu; `accountDeleteLive` hiện tắt).

## Chưa kiểm chứng

Người rà đều là AI, không có chuyên gia con người; hai chỉnh sau vòng 6 chưa rà lại; nhà cung cấp AI, truy cập của đội, sao lưu và thời hạn giữ tin ở nhà cung cấp vẫn «chưa xác nhận»; chưa có mã nào. Bước tiếp theo, khi Owner duyệt chữ: lập hồ sơ tính năng kèm `designReview` và `customerReview`, rồi viết mã theo lô (kể cả sửa quy tắc K4); SQL và Edge Function cần duyệt riêng theo từng mã băm.
