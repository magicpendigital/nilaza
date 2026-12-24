# Chiều sâu bài đọc Tarot (trải bài quan trọng) và Bản đồ sao: áp dụng bài học từ báo cáo Thần số học (22/12/2026)

> Đề xuất để Owner quyết. **Chưa có mã, chưa có bản vẽ giao diện mới cho phần này; không thay đổi gì trong ứng dụng.** Căn cứ: khảo sát mã `origin/main` ngày 22/12 (qua một tác tử đọc mã; tôi tự kiểm lại ba điểm: màn Bản đồ sao cắt 4 dòng, có `spreadGuide` và `cardFacts` trong hàm Tarot, và kho chữ chiêm tinh đã duyệt không được hàm `ai-astrology-insight` dùng), [báo cáo giá trị Tarot và Bản đồ sao 21/11](TAROT_ASTRO_VALUE_REPORT_2026-11-21.vi.md) (Owner đã duyệt 5 khuyến nghị, Lô A trở đi), [chiều sâu báo cáo Thần số học 22/12](NUMEROLOGY_REPORT_DEPTH_2026-12-22.vi.md).

## 1. Kết luận nhanh

Ba nguyên nhân làm báo cáo Thần số học mỏng và chung chung (tài liệu gốc mỏng, luật khóa «chỉ dùng ý có sẵn», một lần gọi mô hình) **không giống nhau ở Tarot và Bản đồ sao**. Vì vậy không áp nguyên công thức Thần số học; nên lấy ra bốn ý và chỉnh theo từng phần:

| Ý từ Thần số học | Tarot (trải bài quan trọng) | Bản đồ sao |
|---|---|---|
| E. Dòng tiêu điểm tính sẵn, không dùng AI, hiện ở phần bị khóa | Làm được: từ các lá đã rút (số lá Đại bí mật, lá ngược, cặp lá căng/hòa, lá nằm ở vị trí «lời khuyên») | Làm được: từ sự kiện đã tính (Mặt Trời, Mặt Trăng, Cung Mọc, góc chiếu chặt nhất) |
| A. Làm giàu nền nội dung đã duyệt | **Ít cần:** nền đã dày (gần 64 nghìn từ) và đã gửi cho AI | **Cần nhất:** AI hiện **không** nhận chữ nào đã duyệt, chỉ nhận dữ kiện số |
| D. Chương dài có cấu trúc | Đã được Owner duyệt từ 21/11 (Lô D, báo cáo 9 phần) nhưng **chưa làm** | Đã duyệt hướng (Lô E, báo cáo theo chương) nhưng **chưa làm**; màn đang chỉ hiện 4 dòng |
| B. Nhiều bước (bố cục, viết từng chương, biên tập) | Chỉ sau khi chấm mù xong | Như vậy |

## 2. Hiện trạng đã đọc trong mã (chưa chạy bản thật, chưa đọc đầu ra thật)

### 2.1 Bản đồ sao: Đọc sâu bằng AI
- Một lần gọi mô hình mỗi bài (`ai-astrology-insight`); đọc lại cùng bài thì phát lại, không gọi lại. Mô hình mặc định: Sonnet 5.5, nhiệt độ 0.58, **tối đa 2.000 token đầu ra**, suy luận ở mức thấp.
- AI chỉ nhận **dữ kiện tính sẵn** (tối đa 30: vị trí hành tinh, góc chiếu, nhà 1/4/7/10, các lưu ý). Kho chữ đã duyệt của chiêm tinh (hơn 33 nghìn từ: Big 3, hành tinh theo chủ đề, cung hoàng đạo, Mặt Trăng–nhà, hợp đôi…) **không được gửi** cho AI trong bài đọc sâu (khảo sát grep: không thấy dùng). Nghĩa là bài đọc dựa vào kiến thức chung của mô hình, không phải ngôn ngữ đã duyệt của Nilaza.
- Kiểm tra đầu ra: lược đồ và mã dữ kiện phải khớp; **không** có danh sách từ cấm, **không** kiểm tổng hợp chéo. Trần ký tự khoảng 12.000, nhưng lời nhắc dặn «ngắn gọn» và chỉ 2.000 token.
- **Đã kiểm lại:** màn tổng quan chỉ hiện đoạn đầu tối đa 4 dòng và nút «Đọc đầy đủ» (`AiDeepRead.tsx`, dòng 66–68); nút ghi «Viết bài đọc sâu · 1 lượt/ngày».
- Hiện ai đăng nhập cũng dùng được (`all_premium`, chưa bán Premium). Lượt: 1 mỗi ngày.

### 2.2 Tarot: bài đọc AI
- Một lần gọi (`ai-tarot-reading`, hành động `interpret`), Sonnet 5.5, nhiệt độ 0.64, **tối đa 2.000 token**, không suy luận; lời nhắn riêng miễn phí là một lần gọi khác (700 token, 150–250 chữ).
- AI nhận rất nhiều: ý nghĩa xuôi/ngược của từng lá, câu hỏi suy ngẫm, hướng dẫn trải bài (mỗi vị trí hỏi gì, quan hệ giữa các lá, cặp lá trọng tâm), thống kê tính sẵn (số lá Đại bí mật, lá ngược, bộ, nguyên tố, căng/hòa) và ý nghĩa theo chủ đề tình/việc/bản thân. Nền nội dung đã duyệt khoảng 64 nghìn từ.
- Kiểm tra đầu ra: cấu trúc và mã lá phải nằm trong các lá đã rút; không danh sách từ cấm. Câu hỏi khủng hoảng được chuyển hướng **trước** khi gọi mô hình (thẻ 115).
- Hiện không khóa Premium (1 bài đọc AI mỗi ngày cho mọi tài khoản, kèm 2 lần thử lại khi lỗi); rút bài tối đa 3 lần mỗi ngày.
- Năm kiểu trải: `daily-one` (1 lá), `past-present-future` (3 lá), `situation-challenge-advice` (3 lá), `love-three` (3 lá), `crossroads-four` (4 lá, quyết định). Ứng dụng tự gợi ý `situation-challenge-advice` khi chủ đề là quyết định, tình cảm hoặc công việc.
- Kết quả hiện: từng lá là một thẻ gập (chỉ lá đầu mở sẵn), phần giải thêm nằm dưới «Đọc thêm diễn giải».

### 2.3 Điều chưa biết
Độ dài và chất lượng bài thật của hai tính năng (chưa đọc dấu vết nào), nội dung lời nhắc đang chạy trên máy chủ (có thể khác bản dự phòng trong mã), mô hình nào thật sự trả lời bài của Owner (đường mặc định đổi ngày 22/12).

## 3. Phạm vi «trải bài cho tình huống quan trọng»

Đề xuất xác định theo **kiểu trải đã có**, không thêm bước hỏi mới:

| Kiểu trải | Vào phạm vi? | Lý do |
|---|---|---|
| `daily-one` | Không | Thông điệp một lá hằng ngày, nhẹ, giữ như hiện nay |
| `past-present-future` | Không (hoặc để sau) | Dòng thời gian tổng quát, ít gắn tình huống cụ thể |
| `situation-challenge-advice` | **Có** | Tình huống cụ thể và bước tiếp theo |
| `love-three` | **Có** | Quan hệ (bạn, người kia, mối quan hệ): dễ nhạy cảm, đáng làm kỹ |
| `crossroads-four` | **Có** | Ngã rẽ quyết định |

Câu hỏi cho Owner: chấp nhận ba kiểu trải này (còn «gợi ý tự động theo chủ đề» giữ như cũ)? Hay thêm một nút do người dùng tự bấm «Đây là chuyện quan trọng với mình»?

## 4. Đề xuất theo bốn ý

### 4.1 E cho Tarot: «Dòng tiêu điểm» tính sẵn, không dùng AI
Trước khi gọi AI (hoặc khi người dùng miễn phí chưa dùng lượt), màn kết quả đã hiện 2–3 dòng rút từ chính các lá đã rút, ví dụ «Trong 4 lá có 2 lá Đại bí mật: chuyện này có trọng lượng lớn với bạn», «Lá ở vị trí lời khuyên là lá ngược: đang có điều cản lời khuyên ấy». Chữ lấy từ nền đã duyệt hoặc mẫu câu được rà soát; không tạo ý mới. Mục đích như ở Thần số học: cho thấy bài đọc riêng cho bạn trước khi mời bước tiếp theo. Cần xem trước khi làm: màn kết quả Tarot đã được Owner duyệt (`tarot-l1-2026-11-29`) nên thêm dòng là thay đổi giao diện nhỏ cần bản vẽ.

### 4.2 D cho Tarot: bài đọc chuyên sâu cho ba kiểu trải quan trọng
Dùng đúng khung 9 phần Owner đã duyệt ngày 21/11, nhưng **chỉ cho ba kiểu trải ở mục 3**: (1) câu trả lời ngắn, (2) bức tranh tổng thể, (3) từng lá trong câu chuyện của bạn, (4) điều nằm dưới câu hỏi, (5) hai hoặc ba kịch bản, (6) khung quan sát 7–14 ngày, (7) kế hoạch ba bước và một câu nên hỏi người kia, (8) liên hệ với lần đọc trước, (9) câu hỏi nhật ký. Nâng trần đầu ra lên mức đủ (hiện 2.000 token chỉ vừa một bài ngắn). Giữ nguyên ranh giới an toàn đã chốt: hướng nghiêng rõ kèm điều kiện, kịch bản thay cho dự đoán, không nói người kia nghĩ gì, không lời khuyên y tế–pháp lý–tài chính, khủng hoảng chỉ thẻ 115. Miễn phí vẫn có bài đọc Nilaza và lời nhắn riêng 1 lần/ngày; báo cáo chuyên sâu là phần mở rộng (Premium khi Premium mở bán).

### 4.3 A cho Bản đồ sao: cho AI dùng chữ đã duyệt (ưu tiên số 1)
Đây là khác biệt lớn nhất so với Thần số học: nền chữ đã có (hơn 33 nghìn từ) nhưng AI không thấy. Đề xuất: ghép từ các khối đã duyệt cho đúng dữ kiện của lá số (Mặt Trời theo cung, Mặt Trăng theo cung và nhà, Cung Mọc, góc chiếu chặt nhất) rồi gửi kèm làm «nền ngôn ngữ». Có thể kiểm tra sau: mỗi nhận định phải truy được về một dữ kiện. Cần rà soát nội dung theo `nilaza-content-review` cho đoạn nào mới viết thêm.

### 4.4 D cho Bản đồ sao: bài đọc theo chương và màn đọc đủ chữ
Bài hiện cắt 4 dòng; mở ra là bảng trượt. Đề xuất báo cáo lá số theo chương (bản chất, cảm xúc, cách bước vào đời, các nhịp hay vướng, một việc nhỏ để thử) với dòng tiêu điểm tính sẵn cho từng chương (E), lưu bất biến như Owner đã duyệt cho Lô E ngày 21/11. Cần bản vẽ mới: **chưa có mục đăng ký nào cho bảng AI của lá số** (khảo sát) và phải qua cổng thiết kế, chân dung khách hàng.

### 4.5 B (nhiều bước) cho cả hai
Chỉ khi chấm mù 20 báo cáo Thần số học xong và Owner cho phép; không làm trước. Với Tarot và Bản đồ sao, nên chạy cùng bộ thử mù (mẫu 20 câu hỏi tiếng Việt, đã nêu ở Lô C ngày 21/11) trước khi chọn.

## 5. Thứ tự đề xuất (mỗi bước cần Owner duyệt riêng; deploy, SQL, cài đặt luôn tách riêng)

1. **Bản bàn thảo + bản vẽ** cho: dòng tiêu điểm Tarot (4.1), màn đọc đủ chữ của Bản đồ sao (4.4), màn báo cáo chuyên sâu Tarot (4.2); chạy năm chân dung giả định; Owner duyệt thiết kế.
2. **Bản đồ sao nền chữ đã duyệt (4.3)**: đo thử trước/sau trên cùng bộ dữ kiện (Owner chạy phần có phí), chưa đổi mặc định cho tới khi chấm mù.
3. **Tarot báo cáo chuyên sâu (4.2)** cho ba kiểu trải: nới trần đầu ra, khung 9 phần, bộ kiểm tra cấu trúc; thử mù; có thể cần deploy hàm.
4. **Dòng tiêu điểm tính sẵn** (4.1, 4.4): chạy trên điện thoại, không đụng máy chủ.
5. B chỉ khi mục 4.5 cho phép.

## 6. Quyết định cần Owner

1. Phạm vi «trải bài quan trọng» như mục 3 (ba kiểu trải) hay thêm nút người dùng tự đánh dấu?
2. Làm theo thứ tự mục 5 (bản bàn thảo + bản vẽ trước), có cho phép tôi lập bản vẽ Artifact và chạy năm chân dung cho Tarot và Bản đồ sao ở bước tiếp theo?
3. Tarot báo cáo chuyên sâu: miễn phí hay Premium? (Hiện chưa bán Premium; mọi tài khoản đăng nhập đều dùng được. Đề xuất: giữ như hiện nay cho tới khi bán Premium, rồi chuyển phần chuyên sâu vào Premium theo quyết định 21/11, không đếm ngược.)
4. Bản đồ sao: cho phép đưa kho chữ đã duyệt vào lời gọi AI (tăng token đầu vào, tăng chi phí mỗi bài; chưa đo)?

## 7. Đã kiểm chứng / chưa kiểm chứng

- **Đã kiểm chứng (tôi tự đọc):** màn tổng quan Bản đồ sao cắt 4 dòng; kho chữ chiêm tinh đã duyệt không được dùng trong hàm AI chiêm tinh; có `spreadGuide`/`cardFacts` cho Tarot; lộ trình 21/11 đã duyệt các Lô A–E.
- **Từ báo cáo của tác tử đọc mã, chưa tự kiểm từng dòng:** trần 2.000 token, nhiệt độ, mô hình dự phòng, số lần gọi, năm kiểu trải, hạn mức theo ngày, kích thước nền nội dung.
- **Chưa kiểm chứng:** độ dài, chất lượng và chi phí thực của hai loại bài; nội dung lời nhắc đang chạy trên máy chủ; cảm nhận của khách hàng thật; Lô B–C của 21/11 đã làm đến đâu trong ứng dụng (khảo sát thấy có `spreadGuide`, `cardFacts`, lớp diễn giải và lời nhắn riêng, nhưng tôi chưa mở bản dựng); thang giá và quy tắc Premium.
- Không có lệnh trả phí, không đọc `.env`, không chạm Supabase trong lượt khảo sát này.
