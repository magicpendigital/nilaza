# Báo cáo thần số học: vì sao 7 phần còn chung chung và cách nâng chiều sâu (22/12/2026)

Trạng thái: **đề xuất, chưa viết mã, chưa duyệt.** Nguồn: báo cáo thật Owner tạo ngày 22/12/2026 (5 ảnh chụp), đối chiếu với mã và dữ liệu trong repo.

## 1. Góp ý của Owner

1. "Tôi là ai" / Bản đồ số hấp dẫn nhưng bị chôn: cần lối tắt ở khu vực trên các màn hình chính.
2. 7 phần báo cáo còn chung chung, ngắn, chưa thuyết phục. Người nâng Premium để xem sẽ hụt hẫng.
3. Khi đã có báo cáo thì không hiện nút "Quay lại" về giao diện "chưa phân tích"; báo cáo phải là nội dung chính của trang Bản đồ số.

Phần này bàn điểm 2. Điểm 1 và 3 là giao diện, có bản vẽ trên Artifact (mục 7).

## 2. Nhận xét từ báo cáo thật (đã đọc từ ảnh)

- Phần 1 không do AI viết: ghép từ khối đã duyệt ("Số chủ đạo 5… Số ngày sinh 9…").
- Phần 2 đến 6 mỗi phần khoảng 100 đến 140 từ, một đoạn. Cụm "có thể nghiêng về" lặp khoảng 12 lần trong cả báo cáo. Nhiều phần kết bằng câu rào đón "đây là gợi ý để tự soi".
- Phần 2 (Họ tên) không nói rõ con số nào. Phần 3 mở bằng câu lấp chỗ trống rồi liệt kê chữ số 1, 3, 9 mỗi số một câu. Phần 4 gần như là khối "Năm cá nhân 2" viết lại. Phần 5 lặp gần nguyên khối giai đoạn hai, không có tuổi. Phần 6 ngắn. Phần 7 có ba câu hỏi ổn nhưng chung.
- Không có nhận xét nối hai con số (ví dụ số chủ đạo 5 thích chuyển động đặt cạnh số ngày sinh 9 thích nghĩ cho người khác), không tình huống cụ thể, không việc nhỏ để thử.

## 3. Gốc rễ (đã kiểm trong mã và dữ liệu)

| Nguyên nhân | Chứng cứ |
|---|---|
| Nguyên liệu quá mỏng | `packages/content/data/numerology-blocks.json`: mỗi số 1 đến 9 có 5 trường, trung bình khoảng 20 từ mỗi trường, cả chín số khoảng 709 từ. Chữ số 1 đến 9 mỗi số một câu. Mỗi người chỉ có chừng hai mươi lăm câu ngắn để AI diễn đạt lại. |
| Luật khóa chống sáng tạo | `supabase/functions/_shared/numerology-report-prompt.ts`: "chỉ dùng ý có trong khối, không thêm sự kiện, không dự đoán". |
| Không thể nối con số giữa các phần | Validator: `blockIds` của mỗi phần chỉ được lấy từ khối của chính phần đó (lỗi `block_not_in_section`). |
| Danh sách từ cấm rộng | Cấm tiền, giàu, hôn nhân, sức khỏe, hợp, khắc, "sẽ"… đúng các chủ đề người dùng muốn nghe nhất. |
| Một lần gọi, một đoạn | Yêu cầu 80 đến 300 từ nhưng nguyên liệu mỏng nên ra khoảng 110. Không có bước nào soi lặp từ hay độ cụ thể. |

Chưa đo: chi phí tạo một báo cáo thật. Chỉ biết chi phí bộ lọc AI chạy ngầm (khoảng 0,0005 USD một báo cáo, đã kiểm). Mô hình mặc định đổi sang Sonnet 5.5 (PR #260, 22/12): chưa biết báo cáo ngày 22/12 viết bằng mô hình nào, và chất lượng mới thế nào.

## 4. Năm hướng, xếp từ rẻ đến tốn công

- **E. Dòng nổi bật tính sẵn, không AI.** Mỗi phần bị khóa (người dùng miễn phí) hiện một câu rút từ chính con số của họ, lấy từ khối đã duyệt (ví dụ "Bạn đang ở Năm cá nhân 2", "Giai đoạn hai mang số 8"). Tạo lý do nâng cấp, không tốn chi phí AI. Làm được ngay, không cần nội dung mới.
- **D. Khuôn dài hơn có cấu trúc.** Mỗi phần: nêu rõ con số của người đọc, nét nổi bật, trong công việc, khi bận rộn, một việc nhỏ để thử; khoảng 250 đến 400 từ. Cần nguyên liệu nhiều hơn.
- **C. Nới luật khóa (Owner quyết).** Cho nối con số giữa các phần, cho tình huống cụ thể có rào "có thể", xét lại từ cấm theo chính sách bộ lọc AI Owner chốt 20/12 (rào được, khẳng định thì không). Giữ cấm: lời khuyên y tế, pháp lý, tài chính, dự đoán chắc chắn, giọng phán xét.
- **A. Làm giàu kho nội dung đã duyệt.** Mỗi con số thêm: trong công việc, trong quan hệ, khi áp lực, điểm cần mở rộng, hai đến ba tình huống, một việc nhỏ để thử. Khoảng 11 số (1 đến 9, 11, 22) × 6 trường × 50 từ, khoảng 3.300 từ. Qua `nilaza-content-review` và Owner duyệt. Đây là đòn bẩy lớn nhất vì AI chỉ giỏi bằng nguyên liệu nó có.
- **B. Viết nhiều bước ("Nilaza tự điều phối").** Dàn ý tìm hai ba chủ đề nối nhiều con số, rồi viết từng phần theo dàn ý, rồi biên tập giọng và lặp từ, rồi máy kiểm (mỗi phần phải nêu con số của người đọc), rồi bộ lọc AI từng phần. **Chưa chứng minh tốt hơn một lần gọi mạnh**: chấm mù bộ 20 ca (`D:\nilaza-bench-out-2\blind`, KEY.json còn niêm phong) chưa xong. Chưa xây cho bản chạy thật (P2 đến P6 chưa được phép).

Đề xuất thứ tự: E (cùng lô giao diện), rồi A + D + C một phần (lô nội dung), rồi B chỉ khi chấm mù xong và Owner cho phép.

## 5. Bản mẫu viết tay (KHÔNG phải kết quả AI, CHƯA qua rà soát nội dung)

Chỉ để bàn khuôn trình bày. Câu về chữ số lấy từ khối đã duyệt; các câu về công việc, lúc bận rộn, việc nhỏ do người soạn nghĩ ra, cần rà soát.

**Phần 3: Ba con số bạn mang theo: 1, 3 và 9**

Số 1 nói về tiếng nói riêng, số 3 về biểu đạt, số 9 về cái nhìn rộng và lòng cảm thông. Đặt cạnh số chủ đạo 5, một người thích chuyển động, có thể thấy một điều thú vị: bạn vừa muốn đi nhanh, vừa muốn mang theo người khác.

- Trong công việc: bạn có thể là người nêu ý mới rồi rủ những người xung quanh cùng thử, thay vì tự đi một mình.
- Khi bận rộn: vì thấy ai cũng cần giúp, bạn có thể dễ nhận thêm việc của người khác, rồi sau đó thấy mình hụt hơi.
- Một việc nhỏ để thử tuần này: thử nói "để mình nghĩ rồi trả lời" một lần thay vì nhận lời ngay, và để ý cảm giác của mình lúc đó.

So với bản hiện tại (khoảng 110 từ, không nối số, không tình huống): mẫu này nêu rõ con số, nối hai số thành một nhận xét, có việc nhỏ để thử. Giọng một người bạn, tích cực, theo sứ mệnh nội dung của Owner.

## 6. Quyết định cần Owner

1. Chọn hướng: A + D + C một phần (khuyến nghị) có thêm B hay chưa.
2. Có nới luật "chỉ dùng ý trong khối" và cho nối con số giữa các phần.
3. Có xét lại danh sách từ cấm theo chính sách bộ lọc AI đã chốt.
4. Độ dài mỗi phần mục tiêu 250 đến 400 từ.
5. Có chạy một lần đo chi phí và chất lượng với mô hình mặc định mới (Owner chạy, vì dùng khóa trả phí).

## 7. Phần giao diện (điểm 1 và 3)

Bản vẽ tối ưu trên Artifact "Nilaza — Bản đồ số: lối tắt và báo cáo ngay trên trang (22/12)" gồm: thẻ Bản đồ số đứng đầu hàng "Dành cho bạn" trên Hôm nay (chưa có báo cáo / đã có báo cáo), trang Bản đồ số khi chưa và đã có báo cáo (báo cáo là nội dung chính, không còn nút Quay lại của thẻ, mục lục dính, dòng nổi bật bị khóa), so sánh nội dung, ghi chú quyết định. Chưa chạy năm chân dung khách hàng giả định, chưa đăng ký vào `docs/design/ARTIFACT_REGISTRY.json`; Owner chưa duyệt nên chưa viết mã giao diện.

## 8. Đã kiểm chứng và chưa

- Đã kiểm: nội dung báo cáo (đọc từ ảnh), nguyên liệu và luật trong mã/dữ liệu, bộ lọc ngầm chạy trọn vẹn trên một báo cáo thật (8 phần được chấm, không chặn gì).
- Chưa kiểm: chi phí và mô hình của báo cáo ngày 22/12, hiệu quả hướng B, bản mẫu mục 5, bản vẽ trên máy 360 dp, cỡ chữ 150% và chế độ sáng, phản biện của chân dung khách hàng.
