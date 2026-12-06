# UX analysis: Admin «Sự kiện mở quyền» (06/12/2026)

Board `nilp-Admin-Event`, trang `nil-pricing-2026-12-05` trên canvas Nilaza Tarot & Chiêm tinh. Chỉ phần Admin; màn phía khách trong app **chưa vẽ**.

## 1. Mục tiêu và người dùng
- Người dùng: Owner (đặt và kết thúc sự kiện); người trợ giúp chỉ tạo nháp.
- Việc cần làm: cho tất cả người dùng được dùng một số Người dẫn đang thuộc Premium trong một khoảng thời gian có hạn, hết giờ thì về đúng gói của từng tài khoản. Sau giai đoạn thử nghiệm chỉ còn hai hạng `free` và `premium`; `premium-preview` trở thành một dạng sự kiện.

## 2. Quy tắc Owner chốt (06/12/2026)
- Phạm vi chọn **theo từng Người dẫn**, không có «mở tất cả Premium».
- Bắt buộc có giờ kết thúc, tối đa 14 ngày (Admin chỉnh được); không chồng thời gian giữa hai sự kiện; giờ hiển thị UTC+7, lưu UTC.
- Chỉ Owner lên lịch hoặc kết thúc sớm; người khác tạo nháp.
- Tài khoản Free trừ thẳng vào ví Nil Miễn phí của mình (cộng mỗi chu kỳ); Nil này dùng được cả nội dung Premium trong phạm vi sự kiện. Bỏ lựa chọn «Nilaza gánh có trần».
- Tài khoản Premium được cộng thêm Nil mỗi lần làm mới dữ liệu hằng ngày, reset mỗi lần, không cộng dồn; **thưởng này chỉ trong thời gian sự kiện** (Owner xác nhận 06/12); số do Admin đặt (mẫu 30, tối đa 100).
- Hết giờ: lượt đang trả lời xong; từ lượt sau không gửi được; cuộc cũ đọc lại được; không nới thêm; lỗi thì về gói thật của tài khoản.
- Lời bắt buộc trong app: dòng ngày kết thúc luôn hiện; lời khép lại trong khung trò chuyện; dòng chi phí (không số Nil) trước tin đầu tiên.
- Không tự động mời mua sau sự kiện; khung an toàn và 115 luôn hoạt động; bản nháp đang gõ giữ nguyên, «Lưu vào Nhật ký» vẫn dùng được.
- Hạng Free hay Premium của từng Người dẫn do Owner cấu hình trên Admin (ô «Gói truy cập» đã có); bản vẽ giữ màn chọn cho 6 nội dung «Xem thử».

## 3. Khám phá và phản hồi
- Tab mới «Sự kiện» cạnh Miễn phí và Premium; danh sách có trạng thái (đang chạy, đã lên lịch, nháp, đã kết thúc) và cột «Nil trong sự kiện».
- Mọi thao tác không hoàn tác được (lên lịch, kết thúc sớm) có tờ xác nhận nêu rõ số người ảnh hưởng và giờ; kết quả hiện ngay ở thẻ trạng thái.
- Chốt chặn chặn lưu: quá 14 ngày, chồng lịch, thiếu giờ kết thúc, Nil thưởng vượt mức tối đa.

## 4. Tâm lý mua
- Không đếm ngược, không giảm giá giả, không mời mua tự bật sau sự kiện. Số «mua gói trong 7 ngày sau» chỉ để đo trong báo cáo.

## 5. Trạng thái có trong prototype
Danh sách; biểu mẫu mới; chốt chặn; xác nhận lên lịch; kết thúc sớm; đang chạy; đã kết thúc; chưa có dữ liệu; kết thúc giai đoạn thử nghiệm cho 6 nội dung «Xem thử»; dòng chi phí ở Thu chi; theme sáng.

## 6. Còn mở / chưa kiểm chứng
- Màn trong app phía khách cần bản vẽ và panel riêng trước khi dựng.
- Chữ lời khép lại và dòng ngày kết thúc cần `nilaza-content-review`.
- Chi phí AI thật của sự kiện chưa đo; mọi số trong bản vẽ là số mẫu.
- Máy chủ chưa có lớp tra hạng Người dẫn trong `ai-persona-chat` (làm ở N3); bảng dữ liệu sự kiện chưa tạo (N2, cần Owner duyệt SQL).
