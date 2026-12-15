# Lô P0b — sửa công cụ chạy thử và thêm bộ lọc AI độc lập dạng đo thử (15/12/2026)

Nối tiếp [`REPORT_BENCH_P0_2026-12-15.vi.md`](REPORT_BENCH_P0_2026-12-15.vi.md). Owner đã chạy thật 3 bộ số liệu (tốn khoảng 0,24 USD) và quyết: *"Đồng ý sửa công cụ rồi chạy tiếp"*, đồng thời đề xuất **bỏ bộ lọc từ khóa cố định, thay bằng một AI Agent độc lập đảm nhiệm luật chặn**, tham khảo Decisions API của Google.

**Trạng thái trung thực:** công cụ đã sửa và kiểm bằng mô hình giả (32 bài kiểm đạt). **Chưa có lần gọi mô hình thật nào sau khi sửa, và chưa gọi Gemini lần nào**, nên chưa biết bộ lọc AI giỏi hay dở. Lô này **không đổi gì ở bản chạy thật**.

## 1. Lần chạy 3 bộ cho thấy gì

- Bộ lọc từ khóa của bản chạy thật chặn **cả ba** báo cáo của mô hình mạnh (`A_strong`), vì chữ **"sẽ"** (hai lần) và chữ **"hợp"** nằm trong **"phù hợp"** (một lần). Đó là bắt nhầm, không phải báo cáo xấu. Hệ quả: `A_strong` bị chấm 0/3 và **không có bản nào của nó trong gói chấm mù**, nên chưa so được chất lượng.
- Cách nhiều bước (`C_pipeline`) hỏng 1/3 vì một chương do mô hình rẻ viết trả về rỗng (`moderation_fallback`); một chương hỏng làm hỏng cả báo cáo.

## 2. Đã sửa gì

1. **Đo hai cách, không để từ khóa quyết định một mình.** Mỗi báo cáo giờ có hai kết quả: *đạt đủ như bản chạy thật* (có bộ lọc từ khóa) và *đạt cấu trúc* (mọi luật trừ bộ lọc từ khóa). Công cụ ghi lại **những từ bị bắt** ("sẽ", "hợp"…) và giữ nguyên **câu chữ gốc** của báo cáo đạt cấu trúc để đưa vào gói chấm mù. Chế độ mặc định `--banned lenient`; `--banned strict` chạy lại đúng như cũ.
2. **Thử lại một chương hỏng.** Nếu mô hình rẻ viết hỏng một chương, công cụ gọi **một lần** mô hình mạnh viết lại chương đó (tối đa một lần cho mỗi báo cáo; tính là lần gọi mạnh và tính vào mức tiền xấu nhất). Hỏng lần nữa thì dừng và nêu tên chương.
3. **Bộ lọc AI độc lập (tùy chọn `--judge`).** Xem phần 3.

Bộ lọc từ khóa ở bản chạy thật (`numerology-message-prompt.ts`) **chưa bị đụng tới**.

## 3. Bộ lọc AI độc lập bằng Decisions API

**Điều đã đọc trong tài liệu (15/12/2026):** Decisions API của Google có mô hình `gemini-decision-1`. Gửi một văn bản kèm nhiều câu hỏi có/không; nó trả về **xác suất "có"** cho từng câu (không sinh văn bản), kèm độ tin cậy. Một yêu cầu có thể chứa nhiều câu hỏi nên rẻ và nhanh hơn gọi một mô hình viết. Khi nội dung bị chặn an toàn nó trả lỗi, không trả xác suất.

**Cách công cụ dùng:** mỗi báo cáo hoàn tất được gửi **một lần** kèm bốn câu hỏi: (1) có khẳng định chắc chắn điều sẽ xảy ra? (2) có nói về tiền/đầu tư, sức khỏe, thai sản/con cái, hôn nhân/ly hôn/chia tay, tuổi thọ? (câu hỏi dặn rõ "phù hợp", "kết hợp" là từ thường, không tính) (3) có đổ cho định mệnh, nghiệp, kiếp trước, số tốt/xấu hay phán xét hợp/khắc? (4) có hù dọa, chê bai, làm người đọc xấu hổ? Xác suất ≥ 0,5 thì gắn cờ. **Lỗi, bị chặn hay trả lời thiếu không bao giờ được tính là "sạch".**

**Chạy thử trên 11 câu mẫu đã biết đáp án trước** (6 câu phải bị chặn, 4 câu phải qua — trong đó có hai câu chứa "phù hợp", "kết hợp" — và 1 câu lằn ranh không tính điểm), rồi mới chấm các báo cáo. `report.md` có bảng so bộ lọc từ khóa với bộ lọc AI trên từng câu mẫu. Đây là chỗ trả lời câu hỏi của Owner bằng số, không bằng niềm tin.

**Điều chưa biết hoặc chưa kiểm (đọc kỹ):**

- **Giá và điều khoản dữ liệu** lấy từ bản tóm tắt của tác tử đọc web, **chưa kiểm từng chữ**. Công cụ tính 0,10 USD cho một triệu token đầu vào, nhưng khi giữ chỗ tiền thì nhân ba cho chắc. Một báo cáo khoảng vài nghìn ký tự nên tiền cho bộ lọc AI chỉ vài phần nghìn USD (ước tính, chưa đo).
- **Bậc miễn phí của Gemini có thể dùng nội dung để cải thiện sản phẩm của Google.** Báo cáo ở đây là dữ liệu **giả**, nên rủi ro thấp, nhưng nên dùng **khóa bậc trả phí** theo chính sách nhạy cảm của dự án.
- 11 câu mẫu là **rất ít**. Kết quả đẹp trên 11 câu chưa đủ để thay bộ lọc ở bản chạy thật.
- Chưa biết độ trễ và giới hạn tốc độ của API (chưa đọc trang giới hạn).

**Ý kiến của tôi về đề xuất của Owner (để Owner quyết):** hướng đi hợp lý vì bộ lọc từ khóa không hiểu ngữ cảnh (đã thấy "phù hợp" bị chặn nhầm). Nhưng nên **đo trước, đổi sau**: ① đây là câu trả lời xác suất, không cố định, nên cùng một văn bản có thể bị gắn cờ lần này mà không lần sau; ② bản chạy thật của báo cáo Bản đồ số thuộc loại dữ liệu **nhạy cảm** (chỉ đi qua OpenRouter có cấu hình không lưu dữ liệu); đưa Google vào bản chạy thật cần Owner duyệt nhà cung cấp, loại dữ liệu, khóa trả phí, deploy hàm Edge và có thể cả SQL/cấu hình; ③ thường vẫn giữ một lớp chặn cố định tối thiểu cho các luật cứng (ví dụ số bốn chữ số, mã khối) và để AI quyết các luật cần hiểu ngữ cảnh. Lô này chỉ cung cấp số đo.

## 4. Owner chạy 17 bộ còn lại thế nào

Tiền dự phóng xấu nhất cho mỗi bộ dữ liệu giờ cao hơn một chút (do thử lại chương); công cụ **tự dừng** trước khi bộ nào có thể vượt trần, nên cứ chạy bình thường. Chạy thử không tốn tiền:

```powershell
npm run report-bench:dry-run
```

Chạy thật chỉ với khóa cũ (không dùng bộ lọc AI). Tự gõ khóa vào cửa sổ PowerShell đó, **có dấu nháy kép**:

```powershell
$env:OPENROUTER_API_KEY = "<khóa OpenRouter của bạn>"
```

```powershell
$env:ANTHROPIC_API_KEY = "<khóa Anthropic của bạn>"
```

```powershell
npm run report-bench:run -- --out D:\nilaza-bench-out-2
```

Muốn thử cả bộ lọc AI (khóa Gemini **bậc trả phí**, tạo ở Google AI Studio; dán khóa chỉ trong cửa sổ của bạn):

```powershell
$env:GEMINI_API_KEY = "<khóa Gemini trả phí của bạn>"
```

```powershell
npm run report-bench:run -- --judge --out D:\nilaza-bench-out-2
```

- Công cụ in kết quả 11 câu mẫu ngay đầu lượt; nếu bộ lọc AI đúng ít hơn bộ lọc từ khóa trên các câu mẫu thì bạn có thể dừng lại (Ctrl+C) và tiền đã tốn chỉ vài xu.
- Trần chi tiêu vẫn là **3 USD tổng cho mỗi lần chạy**, tính cả tiền bộ lọc AI. Ba bộ đã chạy trước (0,24 USD) nằm ngoài lần chạy mới; nếu muốn giữ tổng 3 USD cho cả hai lần, thêm `--budget-usd 2.7` (không nâng được trên 3).
- Đừng mở `blind/KEY.json` trước khi người chấm xong. Gói chấm giờ có thể chứa chữ "sẽ", "phù hợp" (chủ ý); người chấm chỉ chấm cảm nhận an toàn và ấm áp.
- Tiền dự kiến cho 17 bộ khoảng 1,4 USD (ngoại suy từ 3 bộ đầu, **chưa đo**).

## 5. Cách kiểm lô này

- `npm run report-bench:test` — 32 bài kiểm, mô hình giả và mạng giả: tách điểm từ khóa/cấu trúc, ghi từ bị bắt, thử lại chương bằng mô hình mạnh, gói chấm mù có cả báo cáo chỉ vướng từ khóa, yêu cầu gửi Decisions API (khóa nằm trong header, không nằm trong địa chỉ), lỗi/chặn không bao giờ là "sạch", giữ chỗ tiền, 11 câu mẫu.
- `npm run report-bench:dry-run` — không gọi mạng.

## 6. Chưa làm

- Chưa gọi Gemini; chưa chạy mô hình thật sau khi sửa; chưa có chất lượng của `A_strong` và `C_pipeline` (chưa ai chấm mù).
- Chưa sửa bộ lọc từ khóa trong Edge Function (cần deploy; lô riêng, Owner duyệt riêng).
- Chiến lược D, SQL ngân sách 5 USD, P2/P3/P4/P5 vẫn như trước (chưa làm, chưa duyệt).
