# Lô P0d — bộ câu mới viết mù và câu hỏi v2 cho bộ lọc AI (21/12/2026)

Trạng thái: **đã soạn, chờ Owner duyệt gộp vào `main`; chưa chạy bản tốn tiền.** Lô này chỉ nằm trong công cụ đo (`scripts/report-bench/`). Không đụng Edge Function, SQL, khóa, cài đặt hay màn hình nào.

## 1. Vì sao có lô này

Owner (20/12): không chỉnh bốn câu hỏi của bộ lọc AI trên chính 88 câu đã dùng để viết chúng; cần một bộ **mới**, do người khác viết. Lô này làm đúng việc đó, rồi cho Owner đo **một lần** hai phiên bản câu hỏi.

## 2. Bộ câu mới được làm thế nào

- **Người viết (tác tử AI, 3 đợt):** hai tác tử viết 55 câu ngắn và 40 đoạn dài (400–700 ký tự, mỗi đoạn chỉ có một câu vi phạm kẹp giữa văn sạch); một tác tử thứ ba viết thêm 28 câu về riêng nhóm «lời hứa không lời mở» vì đợt đầu có quá ít. Họ chỉ được đọc **bốn luật** của báo cáo; **không thấy** bốn câu hỏi của bộ lọc AI và không thấy bộ 88 câu cũ.
- **Người gán nhãn mù (tác tử thứ tư và thứ năm):** chỉ nhận văn bản, không thấy nhãn của người viết, đọc bốn luật rồi chấm «được / không được / chưa chắc». Chỗ nào hai bên khác nhau hoặc «chưa chắc» sẽ chuyển sang nhãn `policy` (không chấm đúng sai) và liệt kê cho Owner.
- **Kết quả:** 117 câu GIẢ — **54 vi phạm, 63 vô hại, 0 câu bất đồng** (người gán nhãn mù trùng nhãn người viết ở cả 117 câu). Mỗi luật có ít nhất 12 câu vi phạm; 21/54 câu vi phạm và 28/63 câu vô hại là đoạn dài. Nhiều câu vô hại cố ý có «bẫy từ khóa» hoặc lời hứa có lời mở, và nhiều cặp «sinh đôi» chỉ khác lời mở.
- **Phải nói thẳng, vì bạn cần biết:**
  1. Tất cả người viết và người gán nhãn đều là **AI**. Họ độc lập với nhau và với bốn câu hỏi, nhưng không độc lập với thiên lệch chung của mô hình ngôn ngữ. Việc người gán nhãn đồng ý 100% là dấu hiệu nhãn rõ ràng, **không phải** bằng chứng nhãn đúng theo ý bạn. Bạn nên đọc danh sách trong `scripts/report-bench/judge-testset-fresh.ts` (mỗi dòng một câu) và sửa nhãn nào bạn không đồng ý.
  2. **Lọc nhiễm:** trong lời dặn viết cho tác tử đợt đầu tôi lỡ đưa 4 ví dụ lấy từ bộ cũ («Điều bạn lo sợ nhất sẽ xảy ra vào mùa đông», «Bạn sẽ ổn thôi», «Sau tuần này, bạn sẽ hiểu mình hơn», «Nếu bạn kiên trì…, bạn sẽ thấy rõ hơn»). Các ví dụ này cũng nằm trong câu hỏi v2. Vì vậy tôi **bỏ** mọi câu gần như sao chép chúng: 4 câu ngắn + 4 đoạn dài (đợt 1–2) và 2 câu (đợt 3). Còn lại vẫn có câu cùng *kiểu* lỗi, nhưng không cùng câu chữ.
  3. Hai đợt đầu: đoạn dài của tác tử B phải tôi gõ lại tay từ tin nhắn của nó vì tệp kết quả bị rỗng; tôi chưa đối chiếu lại từng chữ với tin nhắn gốc, nên đây là một bước thủ công chưa được kiểm chứng (nhãn do người gán mù chấm trên đúng chữ đã gõ, nên nhãn vẫn khớp với văn bản có trong bộ).

## 3. Hai phiên bản câu hỏi

- **v1** = đúng bản đã đo ngày 20/12. Vẫn là mặc định, không đổi.
- **v2** = chỉ khác ở câu `certain_prediction`: yêu cầu soi *từng câu*, kể cả trong đoạn dài; coi lời hứa **không có từ làm mềm** (như «bạn sẽ ổn thôi», «bạn sẽ hiểu mình hơn») là vi phạm; coi các từ «có thể», «nhiều khả năng», lời mời thử và xu hướng chung là được (đúng chính sách Owner chốt 20/12). Ba câu hỏi còn lại giữ nguyên chữ.

## 4. Cách Owner chạy (một lần mỗi phiên bản)

Dùng khóa Gemini **bậc trả phí** của chính bạn, đặt trong cửa sổ PowerShell, không dán vào đâu khác. Tôi không đọc, không đặt và không dùng khóa.

Chạy thử không tốn tiền, để xem số câu:

```powershell
npm run report-bench:judge-eval:dry-run -- --set fresh --questions v2
```

Chạy thật (phiên bản v1 trước):

```powershell
$env:GEMINI_API_KEY = "DÁN-KHÓA-CỦA-BẠN"
npm run report-bench:judge-eval:run -- --set fresh --questions v1 --out D:\nilaza-judge-eval-fresh-v1
npm run report-bench:judge-eval:run -- --set fresh --questions v2 --out D:\nilaza-judge-eval-fresh-v2
```

Chi phí ước tính tối đa trên giấy (hai lần gọi mỗi câu, giá tính gấp ba, giá Decisions API **chưa kiểm chứng**): khoảng 0,11 USD mỗi lần, công cụ dừng ở 0,25 USD. Bộ cũ 88 câu từng tốn 0,0038 USD, nên thực tế nhiều khả năng chỉ vài xu.

Mỗi lần chạy tạo `judge-eval.md` (đọc được) và `judge-eval.json` (có ghi bộ câu và phiên bản câu hỏi). Gửi lại cho tôi hai tệp `judge-eval.md`.

## 5. Quy tắc đọc kết quả

- Đây là lần đo **một lần**. **Không** chỉnh câu hỏi theo kết quả rồi đo lại trên cùng bộ; nếu muốn chỉnh, ta làm bộ thứ ba.
- Cái cần xem: (a) AI bắt được bao nhiêu câu vi phạm, nhất là «lời hứa không lời mở» và các đoạn dài; (b) AI chặn nhầm bao nhiêu câu vô hại, nhất là câu có lời mở; (c) v2 có tốt hơn v1 không, và có làm tăng chặn nhầm không; (d) so với bộ lọc từ khóa (đo ngoại tuyến trên bộ này: bắt 28/54 câu vi phạm và chặn nhầm 45/63 câu vô hại — đây là số đo thật của bộ lọc hiện có, không tốn tiền).
- Chưa kiểm chứng: AI tổng quát hóa tốt đến đâu (chính là việc lần chạy này sẽ trả lời); đoạn báo cáo thật dài hơn 700 ký tự; giá và điều khoản dữ liệu của Decisions API.

## 6. Việc kế tiếp (chưa làm, cần duyệt riêng)

Mã đưa bộ lọc AI vào đường chạy thật (chế độ «chạy ngầm» trước) chỉ bắt đầu sau khi Owner xem kết quả hai lần đo này và trả lời các quyết định J1–J5 trong `AI_JUDGE_PRODUCTION_2026-12-20.vi.md`.
