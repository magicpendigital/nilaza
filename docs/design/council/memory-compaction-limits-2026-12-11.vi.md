# Giới hạn nén bộ nhớ và ngữ cảnh: đề xuất có tính toán (11/12/2026)

Trả lời Owner 11/12/2026, câu 3 của vòng Admin 2: «tính toán và đưa ra giới hạn compact phù hợp để chi phí không tăng theo context; khi đạt giới hạn thì tự kích hoạt agent compact lại, hoặc phân tích và đề xuất phương án tối ưu, vẫn giữ chất lượng nội dung».

Đây là **đề xuất thiết kế**, chưa phải mã và chưa chạy. Mọi con số token và tiền là **ước tính**, chưa đo trên lưu lượng thật. Giá lấy từ `council-architecture-2026-12-07.vi.md` (bảng Claude chính thức; DeepSeek V4.1 Flash 0,0505 USD vào mỗi triệu token, số đo 04/12, hôm nay chưa tra lại) và quy đổi 1 USD = 28.600đ. Một lượt (câu hỏi + trả lời) giả định 700 token; một token tiếng Việt khoảng 3 ký tự. Cả hai là GIẢ ĐỊNH.

## 1. Vấn đề: ngữ cảnh thô tăng theo độ dài cuộc trò chuyện

| Số lượt đã trò chuyện | Nếu gửi nguyên văn mọi lượt | Chi phí đầu vào cho **một** lượt tiếp, DeepSeek flash | Cùng lượng đó trên Sonnet 5.5, chưa đệm |
| --- | --- | --- | --- |
| 10 | 7.000 token | 0,00035 USD ≈ 10đ | 0,014 USD ≈ 400đ |
| 20 | 14.000 | 0,0007 USD ≈ 20đ | 0,028 USD ≈ 800đ |
| 40 | 28.000 | 0,0014 USD ≈ 40đ | 0,056 USD ≈ 1.600đ (**vượt trần 0,02 USD mỗi lệnh gọi**) |
| 80 | 56.000 | 0,0028 USD ≈ 81đ | 0,112 USD ≈ 3.200đ |

Với thiết kế đã duyệt (**tóm tắt tự động + 3 tin gần nhất**), ngữ cảnh lịch sử không đổi dù cuộc trò chuyện dài bao nhiêu: khoảng 600 + 3 × 350 ≈ **1.650 token**, tức 2,4đ trên DeepSeek và 94đ trên Sonnet mỗi lượt. Vậy phần phải kiểm soát chặt là **kích thước của chính bản tóm tắt, Sổ ghi nhớ và ghi chú Hội đồng**, chứ không phải số lượt.

Một cuộc trò chuyện 40 lượt (tổng đầu vào cộng dồn):

| | Nguyên văn | Tóm tắt + 3 tin | Chênh lệch |
| --- | --- | --- | --- |
| DeepSeek flash | 0,029 USD ≈ 829đ | 0,0033 USD ≈ 94đ | giảm khoảng 9 lần |
| Sonnet 5.5, chưa đệm | 1,15 USD ≈ 32.800đ | 0,13 USD ≈ 3.700đ | giảm khoảng 9 lần |

Chi phí của việc nén: một lần gập (khoảng 2.200 token vào + 500 ra, mô hình rẻ như Haiku 5.5) ≈ 0,0005 USD ≈ **13đ**; 20 lần gập trong 40 lượt ≈ 270đ. Trên chuỗi DeepSeek rẻ, nén **vẫn lời** (829đ so với 94đ + 270đ) nhưng chênh không lớn; lý do chính phải nén ở chuỗi rẻ là **chất lượng và độ dài ổn định**, không phải tiền. Trên hạng cao (Sonnet, hạng Tri thức sâu) nén tiết kiệm hàng chục nghìn đồng cho mỗi cuộc dài.

Trong Hội đồng, mỗi 1.000 token ngữ cảnh thừa nhân với số người dẫn: 5 người dẫn trên Sonnet chưa đệm tốn thêm khoảng 0,01 USD ≈ 286đ mỗi vòng. Vì vậy hạn mức bên dưới áp cho **mỗi vòng Hội đồng**, không chỉ cho mỗi tin.

## 2. Giới hạn đề xuất

Đơn vị là token ước tính (ký tự chia 3). «Mềm» là ngưỡng kích hoạt nén; «cứng» là mức không bao giờ vượt khi ghép prompt (cắt có thứ tự, không cắt giữa câu). Admin chỉnh được trong màn «Dữ liệu gửi cho AI» (thiết kế vòng sau), trong khoảng mã cho phép.

| Khối | Lớp | Mềm | Cứng | Khi chạm mềm |
| --- | --- | --- | --- | --- |
| Tóm tắt buổi (1-1 hoặc Hội đồng) | L5 | 500 | 800 | Nén lại (mục 3, bậc 2) |
| Tin gần nhất | L5 | 3 tin, mỗi tin tối đa 800 ký tự | như mềm | Cắt ở hết câu |
| Ý kiến người dẫn trước (Hội đồng lần lượt) | L5 | 1.200 tổng | 2.400 | Rút gọn từng ý kiến còn nguyên điểm chính và chỗ bất đồng |
| Ghi chú bối cảnh Hội đồng | L3/L4 | 8 ghi chú × 200 ký tự (≈ 530) | như mềm, từ chối khi lưu | Báo người dùng gọn lại, không tự cắt chữ của họ |
| Sổ ghi nhớ | L4 | 12 mục (≈ 400) | 600 | Nén lại (mục 3, bậc 2) hoặc mời người dùng dọn |
| Tổng L3 + L4 | | 650 | 1.000 | Cắt theo thứ tự: bối cảnh bổ sung trước, Sổ ghi nhớ sau, hồ sơ cuối cùng |
| Tổng ngữ cảnh người dùng + lịch sử (L3 đến L5, không tính câu hỏi) | | 2.500 | 3.500 | Bậc 3: phân tích và đề xuất |

Hạn lưu (Owner 11/12): **Sổ ghi nhớ tự xóa sau 90 ngày không có tương tác nào**; mỗi mục được gia hạn khi chủ đề xuất hiện lại (như đã thiết kế). Khớp với vòng đời cuộc trò chuyện đã duyệt (30 ngày không hoạt động chuyển lưu trữ, xóa ở ngày 90).

## 3. Ba bậc khi chạm giới hạn

**Bậc 1, gập nhẹ (tự động, mô hình rẻ).** Khi có từ 4 tin trở lên cũ hơn 3 tin gần nhất mà chưa nằm trong bản tóm tắt, hoặc chúng cộng lại trên 1.200 token, tác vụ nền gập chúng vào bản tóm tắt. Chạy **sau** khi đã trả lời người dùng, không làm chậm lượt hiện tại. Dùng khuôn cố định (điều người dùng đang cần, điều đã thống nhất, việc còn mở, giọng muốn được trò chuyện), không suy đoán, không ghi chi tiết nhạy cảm; vòng bị gắn cờ an toàn không đưa vào tóm tắt.

**Bậc 2, nén lại (tự động).** Khi tóm tắt hoặc Sổ ghi nhớ vượt ngưỡng mềm: viết lại ngắn hơn về ≤ 500 (tóm tắt) hoặc ≤ 400 (Sổ ghi nhớ), giữ nguyên các mục người dùng đã ghim và điều họ nói rõ ràng; bỏ trùng lặp, mục quá hạn, mục ít dùng nhất. Kiểm máy sau khi nén: không mất mục đã ghim, không vượt ngưỡng, không thêm từ khóa bị cấm; không đạt thì giữ bản cũ và sang bậc 3. Với Sổ ghi nhớ, người dùng thấy bản nén và có thể sửa hoặc khôi phục mục đã bị gộp (chưa quá 7 ngày).

**Bậc 3, phân tích và đề xuất (cho Admin, không tự đổi).** Khi sau bậc 2 vẫn vượt ngưỡng cứng, hoặc tỉ lệ chạm ngưỡng của một người dẫn hay một bề mặt cao bất thường, hệ thống lập một **thẻ đề xuất** trong Admin chỉ từ số liệu tổng hợp (không đọc nội dung): ví dụ «Hội đồng hạng Tri thức sâu: ngữ cảnh trung bình 3.100 token, chi phí mỗi vòng cao gấp 4 lần mặc định; đề xuất giảm ý kiến trước xuống 1.200 hoặc dùng hạng Tiêu chuẩn cho ghế thứ 4 và 5». Admin duyệt, từ chối hoặc chỉnh; thay đổi đi qua phát hành có bản nháp và quay lại như mọi cấu hình khác.

## 4. Bảo đảm chất lượng

- Bộ chấm song hành (đã duyệt trong thiết kế) thêm hai tiêu chí cho bản tóm tắt: «giữ đúng điều người dùng cần» và «không thêm điều người dùng chưa nói». Mỗi thay đổi khuôn tóm tắt hoặc ngưỡng phải qua bộ chấm trước khi phát hành.
- Số liệu Admin thấy (tổng hợp, không nội dung): tỉ lệ chạm ngưỡng mềm và cứng theo bề mặt và người dẫn, số lần nén bậc 1 và 2, tỉ lệ nén thất bại sang bậc 3, token ngữ cảnh trung vị, chi phí nén trên chi phí tiết kiệm.
- Người dùng nhìn được Sổ ghi nhớ và ghi chú Hội đồng của mình, sửa hoặc xóa từng mục. Nén không bao giờ chạy với Sổ ghi nhớ đang tắt.

## 5. Chưa kiểm chứng và việc kế tiếp

- Chưa đo kích thước tóm tắt thật, tỉ lệ nén làm mất ý, chi phí nén thật, hay hành vi bộ đệm DeepSeek qua OpenRouter.
- Chưa có cột lưu hạn, tác vụ nền, bảng Sổ ghi nhớ hay màn nào trong mã; đây là thiết kế cho các lô mã sau (lô 6 của kế hoạch chuyển đổi) và cho vòng thiết kế Admin «Dữ liệu & quyền riêng tư» (hạng 6).
- Màn người dùng «Hội đồng đang biết gì về bạn» và màn bật Sổ ghi nhớ phải qua cổng thiết kế và bảng khách hàng trước khi code.
- Ngưỡng cụ thể (500, 800, 2.500…) là điểm khởi đầu để đo, sẽ chỉnh sau khi có số liệu từ canary.
