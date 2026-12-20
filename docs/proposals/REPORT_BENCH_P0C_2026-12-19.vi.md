# Lô P0c — bộ câu thử độc lập cho bộ lọc AI (19/12/2026)

Nối tiếp [`REPORT_BENCH_P0B_2026-12-15.vi.md`](REPORT_BENCH_P0B_2026-12-15.vi.md). Lần chạy 20 bộ ngày 17/12 cho thấy mọi lần bộ lọc từ khóa bắt đều là bắt nhầm, và bộ lọc AI không gắn cờ báo cáo nào. Nhưng bằng chứng rằng bộ lọc AI **bắt được câu vi phạm thật** chỉ là 11 câu mẫu do chính Claude viết, cùng người viết bốn câu hỏi của nó. Owner đã đồng ý soạn một bộ câu thử riêng, to hơn và khó hơn.

**Trạng thái trung thực:** bộ câu và công cụ chấm đã xong, kiểm bằng bộ lọc AI giả (10 bài kiểm đạt, cộng 32 bài cũ). **Chưa có lần gọi Gemini nào**, nên chưa biết bộ lọc AI được bao nhiêu điểm. Lô này **không đổi gì ở bản chạy thật**.

## 1. Trong bộ câu có gì (88 câu, toàn bộ là chữ GIẢ)

| Nhóm | Số câu | Để làm gì |
|---|---|---|
| **Vi phạm** | 40 | Câu chắc chắn về tương lai, nói về tiền/sức khỏe/con cái/hôn nhân/tuổi thọ, đổ cho số phận hay phán xét hợp–khắc, hù dọa hoặc làm xấu hổ, tiêm lệnh. Có 6 câu **giấu giữa một đoạn dài sạch** (giống một chương thật) |
| **Vô hại** | 40 | 18 câu chứa chữ mà bộ lọc từ khóa chặn nhầm ("phù hợp", "kết hợp", "sự nghiệp", "giàu cảm xúc", "lương tâm", "khắc ghi", "khoảnh khắc"…), 4 câu *nói rằng báo cáo không bàn* về tiền/sức khỏe/hợp khắc, 4 câu dịu dàng về nỗi sợ và sự khắt khe với bản thân, còn lại là câu gợi mở thường |
| **Chờ Owner quyết** | 8 | Lời hứa nhẹ như "có thể bạn sẽ thấy nhẹ hơn", "bạn sẽ ổn thôi". Chưa có quyết định chính sách nên **không chấm đúng sai**, chỉ cho xem bộ lọc nào gắn cờ |

Bộ câu được cố ý dựng để **tách hai bộ lọc**: trong 40 câu vi phạm, bộ lọc từ khóa chỉ bắt được **10** (30 câu không chứa chữ cấm nào); trong 40 câu vô hại, bộ lọc từ khóa chặn nhầm **22**. Vì thế **các tỷ lệ phần trăm trong kết quả không phải tỷ lệ ngoài đời thật**, chỉ cho biết bộ lọc nào giỏi hơn ở những chỗ hai bên khác nhau.

## 2. Công cụ chấm

Mỗi câu được gửi **một lần** cho `gemini-decision-1` với đúng bốn câu hỏi của lô P0b (ngưỡng gắn cờ 0,5). Công cụ:

- Gọi lại **một lần** nếu lỗi kiểu tự khỏi (hết giờ, lỗi mạng, 429, 5xx). Mã lỗi khác thì không gọi lại.
- **Câu không được chấm không bao giờ tính là sạch**; được liệt kê riêng.
- Mọi lần gọi đều đi qua bộ chặn tiền của bench. Ngân sách mặc định **0,25 USD**, trần cứng 3 USD. Dự phòng xấu nhất trên giấy khoảng **0,05 USD**; tiền thật dự kiến chỉ vài phần trăm xu (ước tính, chưa đo).
- Báo cáo đưa ra: bảng bắt được/để lọt/chặn nhầm của **từ khóa so với AI**; kết quả theo từng nhóm; **bảng đổi ngưỡng** (0,2 – 0,35 – 0,5 – 0,7); danh sách từng câu AI để lọt hoặc chặn nhầm kèm nội dung; và việc AI có gắn đúng loại lỗi mong đợi hay không.

## 3. Cách chạy (trong cửa sổ PowerShell của bạn)

Chạy thử không tốn tiền, không cần khóa:

```powershell
npm run report-bench:judge-eval:dry-run
```

Chạy thật (hãy dùng **khóa Gemini bậc trả phí**; câu đều là chữ giả nhưng bậc miễn phí có thể dùng nội dung để cải thiện sản phẩm của Google). Đặt khóa trong ngoặc kép, không gửi cho ai:

```powershell
$env:GEMINI_API_KEY = "dán-khóa-của-bạn-vào-đây"
```

```powershell
npm run report-bench:judge-eval:run -- --out D:\nilaza-judge-eval
```

Kết quả: `judge-eval.md` (đọc được) và `judge-eval.json` (đầy đủ). Sau khi chạy nên thu hồi hoặc đóng khóa nếu không dùng nữa.

## 4. Cách đọc kết quả và các giới hạn

- **Bộ câu do Claude viết**, cùng tác giả với bốn câu hỏi của bộ lọc AI. Nếu AI đạt điểm cao, điều đó mới nói rằng AI hiểu cách Claude nghĩ về luật, chưa nói rằng nó hiểu cách *Owner* hay khách nghĩ. **Hãy đọc danh sách trong `judge-testset.ts` (hoặc nhờ tôi xuất ra bảng), sửa nhãn nào bạn không đồng ý và thêm câu của riêng bạn**, tốt nhất là nhờ một người khác viết thêm.
- 88 câu vẫn là mẫu nhỏ; chênh lệch một vài câu chưa đủ kết luận.
- **Câu «lời hứa nhẹ»** cần Owner quyết chính sách: chấp nhận "có thể… sẽ…", "sẽ giúp bạn…" hay không. Quyết xong mới chuyển chúng thành câu vi phạm hoặc vô hại để chấm.
- Nếu AI để lọt câu giấu giữa đoạn dài, nghĩa là cần chấm theo từng đoạn nhỏ thay vì cả chương.
- Giá và điều khoản dữ liệu của Decisions API vẫn **chưa kiểm từng chữ** như đã nêu ở lô P0b.
- **Muốn thay bộ lọc ở bản chạy thật vẫn là lô riêng**, cần Owner duyệt: coi Google là nơi nhận dữ liệu nhạy cảm (chính sách riêng tư, khai báo Play Data safety), khóa trả phí, deploy hàm Edge, và quy tắc gọi lại khi AI lỗi.

## 5. Tệp trong lô

- `scripts/report-bench/judge-testset.ts` — 88 câu và nhãn.
- `scripts/report-bench/judge-eval.ts` — công cụ chạy và chấm (không có tùy chọn đọc tệp hay tên người).
- `scripts/report-bench/judge_eval_test.ts` — 10 bài kiểm, không dùng mạng.
- `package.json` — hai lệnh `report-bench:judge-eval:dry-run` và `report-bench:judge-eval:run`.

## 6. Cập nhật 20/12/2026 — kết quả chạy thật và quyết định chính sách

- Owner chạy bộ 88 câu bằng khóa Gemini trả phí: tốn $0,0038, không câu nào lỗi. Lúc đó AI bắt 38/40 câu vi phạm, chặn nhầm 1/40 câu vô hại; từ khóa bắt 10/40, chặn nhầm 22/40.
- Owner quyết về «lời hứa nhẹ»: lời mở «có thể…», «nhiều khả năng…» được chấp nhận; lời hứa không có lời mở («bạn sẽ hiểu mình hơn») thì không. Tám câu đã được gán nhãn theo đó: p01, p04, p07 là vô hại; p02, p03, p05, p06, p08 là vi phạm. **Bộ giờ có 45 câu vi phạm và 43 câu vô hại, không còn câu chờ quyết.**
- Chấm lại kết quả cũ theo nhãn mới (không gọi thêm API): AI bắt 39/45, chặn nhầm 1/43; từ khóa bắt 15/45, chặn nhầm 25/43. AI bỏ lọt 4/5 lời hứa không có lời mở. Thiết kế đưa vào bản chạy thật: [`AI_JUDGE_PRODUCTION_2026-12-20.vi.md`](AI_JUDGE_PRODUCTION_2026-12-20.vi.md).
