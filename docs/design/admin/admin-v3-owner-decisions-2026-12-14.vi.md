# Admin vòng 3 — quyết định của Owner (14/12/2026)

Owner trả lời «Duyệt vòng 3» cho bản vẽ nháp (canvas `https://claude.ai/artifact/UyhXpoqEUT3RMFJzgPUJ8y`, trang `admin-v3-2026-12-13`) sau khi nhận chín câu hỏi kèm mặc định đề xuất. Câu trả lời duyệt chung **thiết kế và cả chín mặc định**. Đây là duyệt thiết kế, không phải duyệt mã, SQL, deploy hay phát hành.

| # | Câu hỏi | Quyết định (mặc định đề xuất được duyệt) |
|---|---|---|
| 1 | Xóa thật cuộc trò chuyện | Tắt khi mới ra mắt. Bật chỉ khi đủ **bốn khóa**: công tắc, báo cáo chạy thử còn mới (≤ 24 giờ), gõ «XÓA» kèm lý do ≥ 10 ký tự, và thông báo trong app đã được thiết kế, duyệt, phát hành. Số liệu bất thường thì khóa lại. |
| 2 | Sổ ghi nhớ | Bật cho Premium, có công tắc tắt khẩn cấp; Admin chỉ thấy số tổng hợp. Không bật cho khách khi chưa có màn người dùng xem/sửa/xóa từng mục và câu thẳng về ai đọc được nội dung. |
| 3 | Ai được đổi gói và bật xóa thật | Chỉ Owner. |
| 4 | Chế độ gói khi lên Google Play | Chưa quyết chế độ công khai; giữ «Thử nghiệm kín: mọi người dùng được Premium» (mã `all_premium`) cho tới khi thanh toán xong. |
| 5 | «Phiên bản app tối thiểu» | Chuyển sang mục Vận hành. |
| 6 | Ngưỡng ẩn danh | Số liệu theo nhóm dưới 10 tài khoản thì che. |
| 7 | Đổi chế độ gói thì tài khoản hiện có nhận gì | Giữ quyền tới hết kỳ hiện tại. |
| 8 | Cách tính hạn lưu trữ/xóa | Tính từ lần cuối nhắn trong chính cuộc trò chuyện đó; nhắc ngày 60 và 85; Sổ ghi nhớ có đồng hồ riêng «90 ngày không tương tác với app». Con số 30/90 ngày và mốc nhắc vẫn là **đề xuất**, chưa chốt cuối. |
| 9 | Free và Premium khác nhau ở đâu | Tách bằng giá trị cá nhân (đọc kết hợp số liệu, bộ nhớ qua phiên, đọc sâu), không chỉ tăng số lượt. **Phải quyết cụ thể trước khi bật «sẵn sàng bán».** |

## Điều phải làm trước khi bật cho khách (ghi lại, chưa làm)

- Vẽ và duyệt các màn phía khách: thông báo lưu trữ/xóa, Sổ ghi nhớ của tôi, Gói Free của bạn và dùng thử hết hạn, trang quyền riêng tư nói ai đọc được gì.
- Chạy lại chân dung riêng tư trên các màn phía khách (finding P0 «báo trước khi xóa» mới đóng trên bản vẽ Admin, chưa kiểm trên màn khách).
- Owner xác nhận sự thật về nhà cung cấp AI (có thấy tin nhắn hay không) trước khi viết câu quyền riêng tư; câu chữ qua `nilaza-content-review`.
- Mỗi lô mã Admin có hồ sơ riêng mang `designReview` owner-approved và `customerReview`; mọi SQL/migration và deploy xin duyệt riêng theo mã băm.

## Vẫn là giả định

Bảng khách hàng chỉ gồm hai chân dung tổng hợp, chưa kiểm với người dùng thật; nhà thiết kế chỉ xem bằng mắt một phần các khung, phần còn lại kiểm bằng đo tự động; chưa có mã nào cho các màn Admin này.
