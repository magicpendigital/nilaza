# Rà nội dung bốn màn phía khách — kết quả vòng 1 (15/12/2026)

Hồ sơ máy đọc: `customer-privacy-plan-screens-2026-12-15.json`. Bảng rà: ngôn ngữ (vi/en), an toàn, và đối chiếu mọi câu khẳng định với mã nguồn. Bản tiếng Anh do một agent dịch rồi mới đưa vào rà. Reviewer là AI, không thay chuyên gia thật.

## Kết luận

**Chưa đạt.** 68 khung chữ: 10 PASS, 40 REVISE, 18 BLOCK. Trong 15 khung của «Bản ra mắt đầu»: 12 BLOCK, 2 REVISE, 1 PASS. Vì vậy **chưa viết mã giao diện nào** cho bốn màn.

Lý do chính không phải câu chữ vụng mà là **bản vẽ nói điều app chưa làm hoặc đang không đúng**:

| # | Bản vẽ nói | Thực tế trong mã | Khung bị chặn |
|---|---|---|---|
| 1 | «Hiện bạn dùng gói Free», «Gói Free của bạn» | Cấu hình gói là `all_premium`: mọi tài khoản đăng nhập đang được tính là Premium (Owner giữ cho bản thử kín). | P1b, P5, M8, S28 |
| 2 | «Nilaza không gửi thông báo ra ngoài app» | App có nhắc hằng ngày trên máy và thông báo đẩy tùy chọn. | A2, A9, V1, V2, S11 |
| 3 | Chế độ khách có Nhật ký và nhắn Người dẫn (P7, V2, S16, S31) | Chế độ khách chỉ là bản xem trước tĩnh, không Nhật ký, không chat; máy chủ từ chối người chưa đăng nhập gọi AI. | P7, V2, S16, S31 |
| 4 | «Đã lưu trữ», «Giữ thêm 90 ngày» | Chưa có mã đặt trạng thái lưu trữ hay đặt lại đồng hồ; không có việc tự xóa nào. | A10, M1, S10 |
| 5 | «Mỗi lần mở đều ghi lại lý do»; ví dụ nhân viên chỉ xem phần cần | Bản nháp pháp lý ghi đây mới là thiết kế, chỉ công bố khi cơ chế chạy. | V1 |
| 6 | «Nilaza cũng không khôi phục được»; mọi câu về sao lưu, nhà cung cấp AI giữ hay huấn luyện | Chưa có xác nhận của Owner hay luật sư. | A4, V1, V2 |
| 7 | Sổ ghi nhớ «sắp có, đang làm», «Người dẫn nhớ bạn» | Chưa có mã, bảng hay hàm nào cho Sổ ghi nhớ. | mọi khung Sổ, S23, S26 |
| 8 | Mốc 30/60/85/90 ngày, báo trước 7 ngày, ân hạn 14 ngày | Mới là đề xuất, nhiều khung viết như quy tắc đã chốt. | A1–A9, S1–S11 |

Mẫu chung phải sửa dù Owner quyết thế nào: ghi chú của nhà thiết kế lọt vào danh sách chữ hiển thị («Khung thiết kế, chưa phải câu đưa lên app», «(đề xuất)», TalkBack, «Nút bị mờ…»); chữ «ví dụ»; «bị xóa» nên thành «được xóa / đến hạn xóa»; thuật ngữ trôi (Sổ ghi nhớ / Bộ nhớ qua các phiên, mục / dòng / phần, chúng tôi / Nilaza); đếm ngược «còn 45 ngày», «Nhắc lần cuối»; «lượt» chưa rõ nghĩa; tiếng Anh «Who can read what you share» nên là «what you tell Nilaza».

## Khung đã PASS (có thể dùng sau khi bỏ chữ ghi chú)

Chữ cố định chung (S13–S15, bản «Dùng ở mọi bản») và các khung tương lai S7–S9, S18, S19 và M4 (chỉ khi tính năng tương ứng có thật). S30 («AI có đọc không?» ở bản đầu) PASS về chữ và đúng sự thật: tin nhắn đi qua máy chủ tới nhà cung cấp mô hình.

## Điều Owner cần quyết hoặc xác nhận

1. Bản Android đầu chạy chế độ gói nào: `all_premium` hay `free`? (quyết định này đổi cả màn «Gói của bạn»).
2. Thông báo đẩy có bật ở bản đầu không, và nhắc xóa có được đi qua đó không?
3. Lưu trữ tự động và «Giữ thêm» có làm ở bản đầu không, hay bản đầu chỉ có Riêng tư và dữ liệu hiện có?
4. Chốt các con số 30/60/85/90 ngày, báo trước 7 ngày, ân hạn 14 ngày, đồng hồ 90 ngày của Sổ; trả lời câu 1 và câu 12 còn mở.
5. Nhà cung cấp AI nào nhận tin (có OpenRouter làm trung gian, có dự phòng nhiều nhà), họ có giữ hay huấn luyện không; ai trong đội mở được nội dung; sao lưu; «không lấy lại được» có đúng sau khi xóa không.
6. Sổ ghi nhớ có thật sự được xây không, lưu ở đâu, AI có thấy các dòng tóm tắt không; số phận Sổ sau khi hết dùng thử.
7. Các lần đọc Premium có được lưu vào Nhật ký không (tin nhắn Bản đồ số hiện không được lưu).
8. Địa chỉ email hỗ trợ ở câu 11 có phải địa chỉ công khai không.
9. «Nilaza báo trước khi đổi hạn mức» có phải cam kết thật không (Admin đổi được ngay).
10. Ba điều Premium («Đọc kết hợp số liệu», «Bộ nhớ qua các phiên», «Đọc sâu») có thật đang làm không; nếu không, bỏ khỏi màn.

## Đề xuất của điều phối (chờ Owner)

Nếu Owner muốn có mã sớm: tách một **lô nhỏ chỉ dùng điều đã có thật**, không cần máy chủ mới: (a) màn «Gói của bạn» nói đúng chế độ gói đang chạy, hạn mức Free đúng số trong chính sách, «Premium chưa mở bán», không liệt kê tính năng chưa có; (b) trang «Ai đọc được chuyện bạn kể» chỉ gồm các câu đã đối chiếu đúng với mã (đường đi của tin tới AI, tin chat lưu chữ thường, dữ liệu trên máy, xóa dữ liệu trên máy có sẵn, 115), các ô chưa xác nhận để «Chúng tôi chưa xác nhận được điều này» và theo điều kiện chặn đã ghi (nhà cung cấp, giữ tin, huấn luyện) thì **chưa đưa lên app** cho tới khi Owner xác nhận. Cả hai cần bản vẽ sửa và rà vòng 2 trước khi viết mã. Phần lưu trữ/xóa/Sổ ghi nhớ giữ nguyên chờ máy chủ và SQL duyệt riêng.

## Owner trả lời mười câu (15/12/2026)

Các câu trả lời dưới đây là lời Owner trong chat; chúng **chưa** biến chữ thành đã duyệt (`ownerDecision` vẫn `pending`), vì chữ phải được sửa lại theo đây và rà vòng 2.

1. Chế độ `all_premium` chỉ chạy trong giai đoạn thử nghiệm. Bản chính thức chạy theo đúng thiết kế: gói Free. Hệ quả: chữ «Gói Free» chỉ đúng từ bản chính thức; trong giai đoạn thử nghiệm màn «Gói của bạn» phải khớp chế độ đang chạy.
2. Thông báo đẩy được bật ở bản đầu. Hệ quả: câu «Nilaza không gửi thông báo ra ngoài app» phải bỏ hoặc sửa.
3. Lưu trữ tự động và «Giữ thêm» được làm ở bản đầu. Hệ quả: cần mã, bảng và hàm máy chủ mới; mọi thay đổi SQL hay deploy vẫn cần Owner duyệt riêng theo mã băm.
4. Đồng ý các mốc 30/60/85/90 ngày, báo trước 7 ngày, ân hạn 14 ngày. Câu 1 (viết lại có đặt lại đồng hồ không) và câu 12 (đọc có tính là hoạt động không) **chưa được trả lời**, còn mở.
5. Nhà cung cấp AI đang dùng: Anthropic, OpenAI, Google, DeepSeek. Dữ liệu không dùng để huấn luyện. Đây là lời Owner, chưa có hợp đồng hay chính sách của từng nhà cung cấp được đối chiếu; câu về nhân viên, sao lưu và «không khôi phục được» **chưa được trả lời**.
6. Sổ ghi nhớ được xây. Chưa nêu nơi lưu, ai đọc được, AI có thấy dòng tóm tắt không.
7. Các lần đọc Premium được lưu vào Nhật ký. Hệ quả: câu này đúng sau khi mã làm xong; hiện chưa đúng.
8. Email hỗ trợ là địa chỉ công khai.
9. Bỏ câu «Nilaza báo trước khi đổi hạn mức».
10. Ba điều Premium đang được làm. Chưa có mã; nhãn «Sắp ra mắt» hay «đang làm» cần khớp quy ước của app.

Bước tiếp theo (chưa làm, cần Owner duyệt từng bước): sửa chữ theo các câu trả lời trên và chữa mẫu chung (ghi chú thiết kế lọt vào chữ, đếm ngược, «bị xóa»); rà vòng 2; chỉ khi đạt mới lập hồ sơ lô mã. Lô mã đầu tiên đề xuất: màn «Gói của bạn» và trang riêng tư, dùng các câu đã khớp mã.
