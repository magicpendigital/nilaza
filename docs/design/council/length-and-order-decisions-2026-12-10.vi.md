# Độ dài trả lời và thứ tự prompt: phân tích và đề xuất (10/12/2026)

Nguồn: `prompt-architecture-2026-12-10.vi.md` (mục 1, 2) và đọc lại `supabase/functions/_shared/persona-prompt-assembler.ts` ở `origin/main` `9766864`. Đây là **đề xuất**, chưa phải quyết định của Owner. Mọi con số về token và chi phí là ước tính; hành vi bộ đệm của từng nhà cung cấp **CHƯA KIỂM**.

## A. Quy tắc độ dài trong lõi

### Hiện trạng (đã đọc trong mã)
- Chế độ "concise" (mặc định): "Return one concise guide reply… Include one reflective question or one low-risk next step" (`persona-prompt-assembler.ts:149`).
- Chế độ "knowledge" (người dẫn sách): "mặc định khoảng 150 đến 300 từ" (`:153-154`).
- Prompt chung dự phòng: "ấm áp, ngắn gọn" (`:188`); kỹ năng dự phòng: "giữ câu trả lời ngắn, kết bằng một bước nhỏ" (`:222`).
- Tuyến model: `max_output_tokens = 2000` cho chat nhân vật và Hội đồng (cơ sở dữ liệu).
- Phiếu nhân vật nháp còn các khoảng từ (ví dụ 120-200 từ); phiếu Aristotle đã sửa.
- Hệ quả: độ dài bị ép ở **ba nơi** (lõi, hợp đồng đầu ra, trần token), mâu thuẫn nhau và trái quyết định "chất lượng hơn độ dài, bỏ trần cứng".

### Ba phương án
| | Cách làm | Ưu | Nhược |
|---|---|---|---|
| A1 | Giữ khoảng từ theo từng nơi (1-1, Hội đồng) | Dễ đoán, dễ đo | Đúng thứ Owner đã bỏ; cắt ý hay hoặc độn chữ cho đủ số |
| A2 | Bỏ mọi hướng dẫn độ dài | Đơn giản | Dễ lan man, tốn tiền, Hội đồng 5 người thành "bức tường chữ" |
| **A3 (khuyên)** | **Hướng dẫn mềm theo giá trị, đặt ở lớp "Vai theo ngữ cảnh"; không có con số trong Lõi; trần token chỉ là rào kỹ thuật** | Giữ chất lượng, đổi chỉnh được ở Admin, không đụng giọng người dẫn | Cần bộ chấm để biết có lan man không |

### Đề xuất A3 cụ thể
1. **Lõi người dẫn (L1) và Luật nền (L0) không chứa bất kỳ con số hay câu về độ dài nào.** Lõi chỉ nói giọng, cách nghĩ, điều không làm. (Dọn `:149`, `:153-154`, `:188`, `:222`.)
2. **Lớp "Vai theo ngữ cảnh" (L2) giữ một đoạn "Độ dài theo giá trị"**, Admin sửa được, có phiên bản. Nội dung nguyên tắc:
   - Trả lời đủ để người dùng hiểu và có bước tiếp theo; không dạo đầu, không lặp lại câu hỏi, không nhắc lại điều đã nói.
   - Ngắn khi câu hỏi đơn giản hoặc khi người dùng đang đau buồn (đây là quy tắc an toàn/cảm xúc, không phải trần chữ).
   - Dài hơn khi người dùng hỏi sâu hoặc bấm "Đào sâu".
   - **Chat 1-1:** lượt đầu gọn, mời "Đào sâu" cho phần sau (tránh tường chữ trên màn hình điện thoại).
   - **Hội đồng:** mỗi người dẫn chỉ đóng góp điều **riêng** của mình, không lặp ý người khác; phần tổng hợp giữ bất đồng và ai nói gì.
3. **Trần token chỉ là rào an toàn kỹ thuật.** Cấu hình theo từng bề mặt (1-1, người dẫn trong Hội đồng, tổng hợp), Admin sửa trong trình soạn chuỗi. Khi model dừng vì chạm trần (finish reason = length) thì **đánh dấu** và không cắt ngang câu cho người dùng thấy (cắt ở hết câu hoặc cho "Tiếp tục"). Admin có ô số liệu "tỉ lệ chạm trần".
4. **Đo, không ép:** bộ chấm song hành thêm tiêu chí "giá trị trên mỗi đoạn" (không lặp, có bước tiếp theo); theo dõi độ dài trung vị theo người dẫn và theo bề mặt như số quan sát, cảnh báo khi lệch bất thường, **không** coi là quy tắc.
5. Hợp đồng đầu ra kiểu "một câu hỏi hoặc một bước nhỏ" (`:149`) chuyển vào L2 dưới dạng gợi ý mềm; riêng người dẫn sách vẫn "không bắt buộc kết bằng câu hỏi".

Rủi ro: model rẻ (DeepSeek flash) có thể dài hơn khi bỏ khoảng từ. Giảm bằng: bước 2 (hướng dẫn mềm), bước 4 (đo), và bước canary ở mục B.

## B. Thứ tự prompt

### Hiện trạng
`persona-prompt-assembler.ts:337-366`: (1) prompt chung → (2) kỹ năng người dẫn → (3) hồ sơ tri thức hoặc gói phương pháp → (4) khối ngữ cảnh cho phép → (5) hợp đồng đầu ra. Dữ liệu người dùng đã nằm ngoài system prompt (tin nhắn người dùng). Không bộ nối nào gửi `cache_control`.

Vấn đề: khối chung đứng **trước** khối riêng nên sửa prompt chung làm mất bộ đệm của **mọi** người dẫn; và Hội đồng chưa dùng bộ ghép này.

### Phương án
| | Thứ tự | Nhận xét |
|---|---|---|
| B1 | Giữ nguyên | Không rủi ro hành vi; nhưng Hội đồng không dùng chung được và bộ đệm yếu |
| **B2 (khuyên)** | **Luật nền (L0) + Lõi người dẫn và tri thức (L1) → Vai theo ngữ cảnh (L2) → [khối dữ liệu người dùng: hồ sơ Hội đồng, bối cảnh, bộ nhớ] → lượt hiện tại** | Phần lớn nhất và ít đổi nhất ở đầu: dùng chung giữa mọi người dùng và giữa 1-1 với Hội đồng; sửa L2 không làm mất bộ đệm L1 |
| B3 | Như B2 nhưng đưa luật độ dài/đầu ra xuống cuối cùng | Một số model nghe lời chỉ dẫn ở cuối rõ hơn; nhưng làm mất tiền tố chung nếu đặt vào system |

### Đề xuất: B2, kèm các biện pháp giảm rủi ro
1. **Lô 0, không đổi hành vi:** tách bộ ghép thành một trình biên dịch dùng chung (chat 1-1 gọi nó); đầu ra phải **giống hệt từng byte** hôm nay (kiểm bằng so sánh băm trên bộ mẫu). Chưa đổi thứ tự.
2. **Lô 1, đổi thứ tự sau cổng:**
   - Chạy bộ câu hỏi chuẩn qua thứ tự cũ và mới (ngoại tuyến), so bằng bộ chấm; chỉ tiếp tục khi chất lượng 1-1 **không giảm**.
   - Triển khai bằng công tắc và **canary** (ví dụ 10% lượt) qua cơ chế chiến dịch model/biến thể đã có trong Admin; theo dõi phản hồi và bộ chấm; tăng dần hoặc quay lại một cú bấm.
3. **Giữ lời nhắc cuối lượt cho hành vi dễ trôi:** riêng chế độ lần lượt, đặt 2-3 dòng nhắc ở lớp lượt hiện tại ("đã có ý kiến của …; thêm góc nhìn riêng, đừng lặp") thay vì kéo cả luật xuống cuối system.
4. **Bộ đệm theo nhà cung cấp, qua một lớp điều hợp:** nhà cung cấp nào hỗ trợ đánh dấu điểm đệm thì gắn ở sau L1 (điểm A) và sau L2 (điểm B); nhà cung cấp tự đệm theo tiền tố (cần kiểm với DeepSeek/OpenRouter: **CHƯA KIỂM**) hưởng lợi từ thứ tự B2 mà không cần đánh dấu; khi chuỗi dự phòng nhảy sang nhà cung cấp khác, bộ đệm mất — trần chi phí phải tính theo giá **không đệm**.
5. Ghi mã phiên bản L0/L1/L2 vào từng tin để truy vết; kiểm băm `L0 + L1` giữa 1-1 và Hội đồng trong CI.

## C. Tổng hợp việc cần làm và cần ai duyệt
| Việc | Loại | Cần Owner duyệt |
|---|---|---|
| Dọn câu độ dài khỏi Lõi, chuyển vào L2 (nội dung prompt đang chạy) | Dữ liệu prompt + mã | Duyệt nội dung mới; deploy riêng |
| Trình biên dịch dùng chung (lô 0) | Mã, không đổi hành vi | PR/merge; deploy riêng |
| Đổi thứ tự (lô 1) + canary | Mã + cấu hình chiến dịch | Deploy riêng; bật canary riêng |
| Trần token theo bề mặt + dấu "chạm trần" | Mã + Admin (cần thiết kế) | Thiết kế Admin vòng sau |
