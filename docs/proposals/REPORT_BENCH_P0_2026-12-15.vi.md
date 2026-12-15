# Lô P0 — bộ chạy thử so sánh cách viết báo cáo (15/12/2026)

Thuộc lộ trình mục 10 của [`ADVISOR_REPORT_PIPELINE_2026-12-05.vi.md`](ADVISOR_REPORT_PIPELINE_2026-12-05.vi.md). Owner đã đặt **ngân sách chạy thử 3 USD** (câu Q3, 15/12/2026).

**Trạng thái trung thực:** đã dựng xong công cụ và kiểm bằng mô hình giả. **Chưa có một lần gọi mô hình thật nào**, nên chưa có số liệu chất lượng, tiền hay thời gian thật. Người chạy bản thật là Owner (mục 3), vì khóa nhà cung cấp là bí mật tôi không được đọc hay nhập thay.

## 1. Đã làm gì

- **Công cụ chạy thử** ở `scripts/report-bench/` (chạy bằng Deno). Nó viết báo cáo Bản đồ số cho **20 bộ số liệu giả** bằng ba cách:
  - `v1_cheap` — đúng cách đang chạy thật: một lần gọi, tuyến rẻ hai bước (deepseek → mimo), cùng lời nhắc, cùng bộ kiểm tra.
  - `A_strong` — cùng lời nhắc và bộ kiểm tra, nhưng một mô hình mạnh (mặc định `anthropic:claude-sonnet-5-5`, đổi được).
  - `C_pipeline` — **Bản thiết kế** (mạnh) → **mỗi chương một người viết** (rẻ; chương cuối chờ các chương trước) → **biên tập** (mạnh) → kiểm tra cứng. Đúng 2 lần gọi mạnh. Nếu biên tập hỏng, bản nháp đã qua kiểm vẫn được giao và công cụ ghi lại điều đó.
- **Dữ liệu giả cố định:** 20 bộ sinh bằng bộ tạo số cố định (không có tên, không có ngày sinh, không có người thật; 3 bộ không có số tên). Công cụ **không có tùy chọn nhận dữ liệu nào khác**, nên không thể gửi dữ liệu thật qua nó.
- **Chặn chi tiêu trong mã:** trần 3 USD không nâng được (nhập số lớn hơn bị từ chối). Trước mỗi lần gọi, công cụ giữ chỗ mức xấu nhất; không đủ tiền thì **không gọi**. Không bắt đầu một bộ dữ liệu nếu tiền còn lại không đủ cho mọi cách của bộ đó, nên phần kết quả dừng giữa chừng vẫn so sánh công bằng. Lần gọi không rõ giá được tính bằng mức dự phóng cao.
- **Đi qua đúng đường gọi mô hình của bản chạy thật** (`generateWithModelRoute`, kiểm bên trong bộ định tuyến), nên đo được sự cố thật như từ chối đầu ra hay dự phòng.
- **Đầu ra** (thư mục do Owner chọn, mặc định thư mục tạm của máy): `report.md` (tóm tắt tiếng Việt), `results.json` (mọi số đo), `blind/` (gói chấm mù: mỗi bộ số liệu một tệp, các bản gắn chữ X/Y/Z ngẫu nhiên; `KEY.json` tách riêng; `rating-sheet.csv` để chấm).

## 2. Phát hiện: vì sao không dùng `admin-ai-eval-run`

Đề án mục 10 cho phép "tái dùng `admin-ai-eval-run` nếu phù hợp". **Không phù hợp**, vì:

1. Nó chạy trong Edge Function, cần phiên Admin và gọi RPC `start_ai_eval_run`, giữ chỗ tiền trong **ngân sách đánh giá 1 USD/tháng** (migration 20261114090100), nhỏ hơn 3 USD đã duyệt.
2. Danh sách tính năng cố định (persona_chat, oracle_router, tarot_reading, daily_insight, ai_council, astrology_insight); **không có `numerology_report`**, và không biểu diễn được chuỗi nhiều bước.
3. Muốn dùng phải thêm SQL và deploy hàm: hai việc cần Owner duyệt riêng và tạo thêm rủi ro cho một thử nghiệm dùng một lần.

Vì vậy công cụ độc lập chạy ở máy Owner; nó **không** ghi gì vào cơ sở dữ liệu, không deploy gì, không đổi cài đặt nào.

## 3. Owner chạy thế nào (khi sẵn sàng)

**Bước 1 — chạy thử không tốn tiền** (chưa cần khóa), từ thư mục repo:

```powershell
npm run report-bench:dry-run
```

Nó in: số bộ dữ liệu, mô hình, mức tiền xấu nhất cho mỗi cách và cho cả 20 bộ (hiện **2,74 USD**, dưới 3 USD), và tên các khóa cần có. Tiền thật thường thấp hơn nhiều vì câu trả lời ngắn hơn giới hạn.

**Bước 2 — chạy thật** (tốn tiền, tối đa 3 USD). Mở một cửa sổ PowerShell, **tự gõ** khóa của bạn vào biến môi trường của cửa sổ đó (không gửi khóa cho tôi hay dán vào chat), rồi chạy:

```powershell
$env:OPENROUTER_API_KEY = "<khóa OpenRouter của bạn>"
```

```powershell
$env:ANTHROPIC_API_KEY = "<khóa Anthropic của bạn>"
```

```powershell
npm run report-bench:run -- --out D:\nilaza-bench-out
```

- Nếu bạn chỉ có khóa OpenRouter, thêm `--strong openrouter:anthropic/claude-sonnet-4.6` (giá có trong bảng giá của mã; tên mô hình còn hiệu lực hay không thì bạn cần kiểm trên OpenRouter) và không cần khóa Anthropic.
- Muốn thử nhỏ trước: thêm `--cases 3` (3 bộ; trần dự phóng xấu nhất khoảng 0,4 USD).
- Đóng cửa sổ là khóa biến mất. Công cụ chỉ đọc đúng hai biến trên, không in, không ghi khóa vào tệp nào.
- Thời gian chạy cả lượt **chưa đo** (20 bộ × 3 cách, mỗi bộ nhiều lần gọi nối tiếp); cứ để cửa sổ mở, công cụ in một dòng sau mỗi bộ.

**Bước 3 — đọc kết quả:** mở `report.md`, rồi nhờ 1–2 người (không phải người đã biết cách nào là cách nào) chấm gói `blind/` vào `rating-sheet.csv`. Chỉ mở `KEY.json` sau khi chấm xong.

## 4. Cách đọc các số, và điều chúng không nói

- **Đạt kiểm tra cứng, tiền, thời gian chờ, số lần gọi** là số đo thật (khi chạy thật).
- **Lặp giữa các chương** và **giống nhau giữa người** (độ trùng cụm ba từ) và **bám khối đã duyệt** chỉ là **chỉ báo tự động**: bắt được lặp và sao chép, **không** đo được chất lượng đọc. Quyết định chất lượng phải dựa trên bản chấm mù.
- Đề xuất ngưỡng để cân nhắc làm C (Owner quyết, tôi chỉ đề xuất): người chấm mù chọn C hơn `A_strong` ở **ít nhất 60%** số bộ **và** tiền cho mỗi báo cáo đạt của C không quá **3 lần** `v1_cheap` **và** tỉ lệ đạt kiểm tra cứng của C không thấp hơn `v1_cheap`. Nếu C không hơn `A_strong` rõ rệt, cách rẻ và đơn giản là chỉ đổi mô hình mạnh hơn trong một lần gọi.

## 5. Đề xuất sửa chính sách "không gọi lồng" (chỉ là văn bản, **chưa áp dụng**)

Hiện `supabase/functions/_shared/ai-usage-operation.ts` ghi: *"One provider attempt only. No hidden retries, tools or nested agent calls."* Câu này đúng cho một thao tác một lần gọi, nhưng chặn luôn pipeline nhiều bước. Đề xuất thay bằng:

> Một **lần thử** (attempt) là đúng một lần gọi nhà cung cấp. Một **thao tác** có thể gồm nhiều giai đoạn **chỉ khi** chúng được khai báo trước trong Report Spec đã duyệt (vai, mô hình, giới hạn đầu ra, số lần gọi mạnh tối đa), mỗi giai đoạn là một lần thử riêng có hạn mức riêng và **cùng tính vào một trần chi phí của cả thao tác**. Không thử lại ngầm; không để mô hình tự chọn gọi thêm công cụ hay agent khác ngoài những gì đã khai báo; một lệnh gọi phía nhà cung cấp (ví dụ công cụ Advisor) chỉ được dùng khi spec khai báo rõ số lần dùng tối đa và chi phí được đọc từ phần báo cáo sử dụng của nhà cung cấp.

Thực thi (sửa mã, nối `ai-usage-operation.ts` vào hàm nào) thuộc lô P3, cần Owner duyệt riêng.

## 6. Chưa làm, chưa kiểm

- **Chưa chạy mô hình thật:** chưa biết cách nào hay hơn, rẻ hơn hay nhanh hơn. Mọi con số tiền trong tài liệu này là **trần dự phóng theo bảng giá trong mã** (bảng ghi ngày kiểm giá 15/11 và 29/11/2026), không phải hóa đơn.
- **Chiến lược D (công cụ Advisor gốc) chưa dựng:** adapter Anthropic hiện chưa có header beta, chưa xử lý `pause_turn`, chưa đọc chi phí của lần gọi phụ (`usage.iterations`); phần đó thuộc lô P2 (cần deploy). Câu Q5 (nhà cung cấp có bật không lưu dữ liệu) vẫn chưa xác minh. Vì dùng **dữ liệu giả**, thử nghiệm này không phụ thuộc Q5; bản thật với dữ liệu người dùng thì có.
- Công cụ cho phép Anthropic gọi trực tiếp trong thử nghiệm này (dữ liệu giả); cổng loại dữ liệu của bản chạy thật (dữ liệu nhạy cảm chỉ qua OpenRouter) **không đổi**. Nếu muốn dùng Sonnet trực tiếp cho dữ liệu thật thì cần quyết định riêng.
- Số "revision" tối đa (`maxRevisionRounds`) trong Report Spec chưa được thử: công cụ chỉ có một lượt biên tập.
- Bài kiểm tự động chạy cục bộ bằng Deno, **không chạy trong CI** (CI cài phụ thuộc với `--ignore-scripts` nên không có chương trình Deno).
- Chưa thử trên máy Owner; chưa thử với khóa thật.

## 7. Lệnh kiểm của lô này

- `npm run report-bench:test` — 24 bài kiểm bằng mô hình giả và bằng giả lập mạng (chạy qua đúng bộ định tuyến thật; xác nhận trần 3 USD, giữ chỗ tiền, thứ tự các giai đoạn, đúng 2 lần gọi mạnh, rơi về bản nháp khi biên tập hỏng, chỉ đọc hai biến môi trường, không có mạng khi hết tiền).
- `npm run report-bench:dry-run` — in kế hoạch và mức tiền xấu nhất, không gọi mạng.
