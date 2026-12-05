# Phân tích UX: Premium chọn gói (có Plus "sắp ra mắt"), Giá và Nil, Thu chi (05/12/2026)

Theo mẫu của `nilaza-ux-design-gate`. Đặc tả đầy đủ: [NIL_ADMIN_PRICING_FINANCE_2026-12-05.vi.md](../../NIL_ADMIN_PRICING_FINANCE_2026-12-05.vi.md). Trạng thái: **Owner đã duyệt thiết kế 05/12/2026** (sau hai vòng hội đồng khách hàng giả định); chưa có mã giao diện. Admin đã có ô «Gói truy cập» cho từng Người dẫn, không cần vẽ thêm.

## 0. Tiêu đề

- Task: `nil-pricing-admin-2026-12-05`.
- Màn trong phạm vi: **(1) Premium · Chọn gói** (ứng dụng, thay đổi: thêm Plus sắp ra mắt, thanh năng lượng, hạng "nhìn sâu hơn"); **(2) Admin · Giá và Nil**; **(3) Admin · Thu chi**.
- Registry đã kiểm: `nil-wallet-2026-12-03` (draft, chưa duyệt) và board `Premium` / `PremiumStates` (done / partial theo `SCREEN_CONTRACTS.json`). Không có bản `owner-approved` cho Plus "sắp ra mắt", thanh năng lượng theo quyết định 05/12, hay hai màn Admin này, nên phải qua Bước 3 đến 6.
- Tác động hệ thống (Bước 1): xem mục 6 của tài liệu đặc tả. Lối vào Premium: thẻ Premium ở Trang chủ, cửa khóa nhẹ ở tính năng Premium, mục Tôi. Lối ra: Google Play (thanh toán), quay lại tính năng đang dùng. Dữ liệu ghi: không ở bước thiết kế. Admin phải thấy: hai màn mới. Riêng tư: dashboard tổng hợp. Truy cập: TalkBack đọc thanh năng lượng bằng chữ, chữ 150–200%, giảm chuyển động. Liên quan: Tarot lá làm rõ, Chiêm tinh đọc sâu, Chat người dẫn, Hội đồng.

## 1. Mục tiêu người dùng

- **Người mua cân nhắc (premium_considering_buyer):** "Khi tôi đang cân nhắc trả tiền hằng tháng, tôi muốn biết mình được gì, tốn bao nhiêu, và hủy thế nào, để tôi không bị bất ngờ." Thành công theo lời họ: "Tôi hiểu gói này cho mình dùng thoải mái cỡ nào và không có phí ẩn."
- **Người đang dùng Premium:** "Khi năng lượng sắp hết, tôi muốn biết còn bao lâu và có cách nào tiếp tục, để buổi trò chuyện không bị cắt cụt."
- **Owner (Admin):** "Khi cảm nhận về giá của khách thay đổi, tôi muốn chỉnh giá và mức rộng rãi mà không sợ làm sập biên lãi, để tôi quyết nhanh và có lý do." Và: "Cho tôi xem tiền vào, tiền ra, lãi lỗ từng hoạt động."
- Bỏ đi nếu thiếu: thấy "bể", "token", "Nil" khó hiểu; thấy giá không rõ (có VAT chưa); thấy Plus mà không biết có mua được không; Owner không hiểu tại sao đổi mỏ neo mà khách không thấy gì.

## 2. Bối cảnh vào màn và cảm xúc

- Người mua: vừa nhận một lời đọc hay hoặc chạm một cửa khóa nhẹ; tò mò, còn dè dặt chuyện tiền. Câu đầu tiên phải nói **giá trị đã nhận** trước khi nói giá.
- Người dùng gần hết năng lượng: giữa buổi trò chuyện, dễ khó chịu nếu bị chặn; câu chữ phải nhẹ, không đổ lỗi, không đếm ngược.
- Owner: ngồi máy tính, tập trung, quyết định có hệ quả tiền; cần số rõ, nhãn nguồn, hoàn tác được.

## 3. Mô hình hành vi

- Màn Premium: người dùng lướt xuống hết, so hai thẻ, nhìn nút. Kỳ vọng 30–60 giây. Nút chính nằm vùng ngón cái; so sánh gói đọc được chỉ bằng tiêu đề và dòng đầu. Thoát quay lại tính năng cũ.
- Admin: đọc bảng, đổi một ô, nhìn bản xem trước đổi ngay; sợ bấm nhầm xuất bản, nên xuất bản luôn qua một câu xác nhận.

## 4. Kế hoạch dễ tìm thấy nội dung

| Khối | Ở đâu | Cách tìm | Nguy cơ bỏ sót |
|---|---|---|---|
| Quyền lợi Premium (3 lợi ích bằng lời) | Đầu màn Premium | thấy ngay | thấp |
| Gói tháng / năm | Giữa màn | hai thẻ cạnh nhau, năm ghi "tiết kiệm bằng chữ" (không hiện phần trăm giả) | thấp |
| **Premium Plus "sắp ra mắt"** | Dưới hai thẻ | thẻ mờ, nhãn "Sắp ra mắt", không nút | có thể bị đọc nhầm là bị khóa: nói rõ "chưa mở bán" |
| Thanh năng lượng | Trang chủ (dải nhỏ) và màn Premium (người đã có gói) | chữ và hình; chạm mở "Năng lượng của bạn" | thấp |
| "Muốn nhìn sâu hơn?" | Sau câu trả lời của người dẫn | nút phụ ngay dưới câu trả lời, không là cửa chặn | trung bình: phải kéo xuống hết câu trả lời |
| Mua thêm năng lượng | Khi sắp hết hoặc đã hết, và ở mục Tôi | thẻ nhẹ, không toàn trang | thấp |
| Admin: bản xem trước | Cột phải màn Giá và Nil, luôn thấy | đổi ô là số đổi | thấp |
| Admin: hệ số lãi thực tế | Dòng đầu bản xem trước | luôn ở đầu, tô màu theo ngưỡng | thấp |

Quy tắc đã áp dụng: mỗi khối có bước tiếp theo; không có thẻ chọn sẵn trông như phán quyết (thẻ tháng và năm đều ở trạng thái "chưa chọn" cho đến khi chạm); màn cuối dẫn về nơi hữu ích (quay lại tính năng).

## 5. Phản hồi cho từng hành động bất đồng bộ hoặc đổi trạng thái

| Hành động | Phản hồi tức thì | Tiến trình | Kết quả hiện ở | Cuộn/focus | Lỗi và thử lại |
|---|---|---|---|---|---|
| Chạm gói để mua | thẻ nhấn (180ms), nút chuyển "Đang mở Google Play" | tờ thanh toán của Google | màn "Cảm ơn" + dải năng lượng đã cấp | focus vào tiêu đề kết quả | hủy: về màn Premium nguyên trạng; lỗi: giải thích và nút thử lại |
| "Nhìn sâu hơn" | nút đổi chữ "Đang nhìn sâu hơn…" | thanh bước | phần phân tích sâu chèn ngay dưới câu trả lời | cuộn tới phần mới | lỗi: hoàn năng lượng, giữ câu trả lời cũ |
| Hết năng lượng giữa lượt | lượt đang chạy **hoàn tất** | không | gợi ý nhẹ sau lượt | không | không có lỗi |
| Admin đổi một ô | bản xem trước đổi < 100ms | không | cột xem trước | không | ô sai: viền và dòng lỗi |
| Admin xuất bản | nút chuyển "Đang xuất bản" | không | dải "Bản v7 có hiệu lực từ …" | focus vào dải | lỗi: giữ bản nháp |

## 6. Tâm lý mua

- Lần đầu gặp Premium: sau khi đã nhận câu trả lời hoặc lá bài miễn phí (giá trị trước lời đề nghị).
- Một điều cá nhân Premium cho mà web miễn phí không có: người dẫn nhớ câu chuyện của họ và đọc kết hợp bản đồ riêng của họ.
- Miễn phí / khóa: nói trước khi chạm; màn khóa nhẹ có chữ "Premium" và nêu lợi ích, không dọa.
- **Đã kiểm là không có:** đồng hồ đếm ngược, khan hiếm giả, giảm giá giả (không hiện phần trăm "giảm" vì giá gói năm so với tháng được nói bằng chữ và số thật), câu chữ gây tội lỗi, giá ẩn, ô mua thêm tích sẵn, "mở khóa vận mệnh". Plus "sắp ra mắt" **không tạo khan hiếm giả**: không số người chờ, không ngày hẹn tự bịa.
- Giá và hủy: giá lấy từ Google Play (hiện đúng đơn vị và kỳ); ghi "đã gồm hay chưa gồm thuế theo Google Play hiển thị"; dòng "Hủy bất cứ lúc nào trong Google Play" kèm hướng dẫn.
- **Chữ "năng lượng", không hiện số Nil.** Mua thêm là gói **chỉ cho người đang có Premium**, nói rõ "dùng sau phần năng lượng của tháng, hết hạn sau 12 tháng".

## 7. Khoảnh khắc chia sẻ

Màn giá và Admin không có khoảnh khắc chia sẻ; N/A (không thiết kế thẻ chia sẻ trong lô này).

## 8. Danh sách trạng thái (có trong prototype)

| Trạng thái | Thiết kế / chữ |
|---|---|
| Chưa đăng nhập (khách) | Premium hiện quyền lợi, nút "Đăng nhập để tiếp tục" |
| Free | hai thẻ gói + Plus sắp ra mắt; dòng "những gì bạn đang có miễn phí" |
| Premium, năng lượng còn nhiều / còn ít (≈ 20%) / hết | thanh chữ + hình; cảnh báo nhẹ ở 20%; hết = chế độ nhẹ + mua thêm |
| Chế độ nhẹ | nhãn rõ "Chế độ nhẹ"; hết ngày thì nói còn bao nhiêu tin hôm nay |
| Gói năm (kỳ cấp kế tiếp) | nói còn bao nhiêu ngày đến lần cấp tiếp |
| Mất mạng | không hiện giá; "Cần mạng để xem gói"; không mất trạng thái |
| Lỗi Google Play / hủy thanh toán | giữ màn, giải thích, thử lại |
| Chữ dài / chữ 150% | thẻ xếp dọc, không cắt chữ |
| Giảm chuyển động | thanh năng lượng không hoạt ảnh |
| Admin: nháp / xem trước / cảnh báo / chặn xuất bản / đã xuất bản / quay về bản cũ / dữ liệu cũ / chưa có dữ liệu | có trong prototype |
| Lặp lại | lần sau mở màn vẫn sạch, không giữ trạng thái "đã chọn" |

## 9. Câu hỏi cho Owner

1. ~~Tên hạng model cho khách~~ **Đã đóng (Owner 05/12 vòng 2):** không còn tên hạng ở giao diện thường; chỉ còn thẻ «nhìn sâu hơn» có điều kiện, nhãn «Nhẹ» khi hết hạn mức, Free không bài mẫu và không dùng thử/hoàn tiền. Câu hỏi còn mở ở mục 12.5 của tài liệu giá Nil.
2. Có "Báo cho tôi khi Plus ra mắt" không (cần đồng ý rõ, thu thập quan tâm): không chặn.
3. Vị trí hai màn Admin: không chặn.
4. Kịch bản thuế thật: không chặn thiết kế.

## 10. Giả thuyết để hội đồng tấn công

1. Thẻ Plus "sắp ra mắt" không làm người mua phân vân giữa hai gói mà ngược lại làm gói Premium trông là gói giữa hợp lý.
2. Thanh năng lượng bằng chữ đủ để người dùng hiểu mình còn bao nhiêu mà không cần số.
3. Nút "Muốn nhìn sâu hơn?" đặt sau câu trả lời được tìm thấy và không bị hiểu thành "câu trả lời trên là dở".
4. Chế độ nhẹ giúp giữ người dùng thay vì làm họ thấy bị hạ cấp.
5. Owner hiểu rằng đổi mỏ neo không đổi trải nghiệm khách, nhờ bản xem trước đặt hệ số lãi thực tế ở dòng đầu.
