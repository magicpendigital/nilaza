# Bộ lọc AI chạy ngầm cho báo cáo Bản đồ số — hướng dẫn Owner (21/12/2026)

Lô mã: `supabase/functions/_shared/report-judge.ts` (mới), `supabase/functions/ai-numerology-report/handler.ts` và `index.ts` (thêm vài dòng). **Chưa deploy, chưa đặt bí mật, chưa chạy SQL.** Mã này **mặc định TẮT**: deploy xong mà chưa đặt bí mật `REPORT_JUDGE_MODE=shadow` thì không có gì gửi đến Google và báo cáo chạy y như hôm nay.

## 1. Nó làm gì

- Sau khi báo cáo đã qua kiểm cấu trúc và bộ lọc từ khóa (như hiện nay), nếu `REPORT_JUDGE_MODE` đúng bằng `shadow`, hàm hỏi Google (Decisions API, bốn câu hỏi đã đo ở P0d) **từng chương** một, cộng một lần cho ba câu hỏi gợi mở. Mỗi báo cáo tối đa 8 yêu cầu.
- Giữa hai yêu cầu chờ 0,35 giây; gặp lỗi quá tải (429) hay lỗi máy chủ thì thử lại tối đa 2 lần, chờ 1 giây rồi 2,5 giây (quyết định J1; lỗi 429 đã thấy ở lần đo nhanh). Tổng thời gian cộng thêm tối đa 25 giây; chương nào chưa kịp thì đếm là «bỏ qua».
- Ngưỡng gắn cờ **0,35** (quyết định J2).
- **Không chặn, không sửa báo cáo.** Bộ lọc từ khóa vẫn là bộ quyết định. Mọi lỗi của bộ lọc AI chỉ được ghi lại, khách vẫn nhận báo cáo.
- Kết quả ghi vào cột `metadata.judgeShadow` của dòng `numerology_report_generated` trong `usage_events`: **chỉ số đếm** (số chương đã chấm, chương bị gắn cờ theo tên chương cố định, loại câu hỏi bị gắn cờ, mã lỗi không chứa nội dung, token, tiền ước tính, thời gian, và `wouldBlock` = «nếu ở chế độ thật thì báo cáo này bị từ chối»). Không ghi chữ nào của báo cáo.

## 2. Điều cần cân nhắc trước khi bật

- Khi bật, **nội dung từng chương báo cáo của khách (dữ liệu nhạy cảm) được gửi cho Google** (khóa trả phí). Bạn đã đồng ý về nguyên tắc (J3), nhưng **mục 8 của chính sách riêng tư và khai báo Play Data safety vẫn là bản nháp, chưa công bố**. Đề nghị: chỉ bật `shadow` khi (a) chỉ bạn tự thử báo cáo bằng tài khoản của mình, hoặc (b) chính sách đã công bố. Công tắc `numerology_report` trong Admin đang tắt theo thiết kế, nên hiện chưa có khách thật nào nhận báo cáo.
- Giá và điều khoản dữ liệu của Decisions API chưa kiểm chứng từng chữ; số tiền trong `judgeShadow` là ước tính.
- Cần khóa `GEMINI_API_KEY` trả phí đã có trên Supabase (bạn nói đã thêm; tôi không đọc khóa và chưa kiểm).

## 3. Các bước (mỗi bước bạn tự làm hoặc duyệt từng lần)

1. **Gộp mã vào `main`** (PR của lô này; Admin staging sẽ build lại, vô hại).
2. **Deploy một hàm duy nhất** từ thư mục `main` mới nhất (tôi nêu lại mã băm khi xin duyệt):
   ```powershell
   npx supabase functions deploy ai-numerology-report --project-ref etfajmrwyywokgafzxsb
   ```
   Sau deploy, hàm vẫn **tắt bộ lọc AI**. Xác nhận: gọi thử như bình thường, báo cáo chạy như cũ.
3. **Bật chạy ngầm** (khi bạn sẵn sàng): Supabase → Edge Functions → Secrets (Manage secrets) → thêm `REPORT_JUDGE_MODE` = `shadow`. Giá trị khác (`off`, `enforce`, gõ sai) đều là TẮT.
4. **Tạo vài báo cáo thử** bằng tài khoản của bạn (bật tạm công tắc `numerology_report` nếu bạn muốn; việc này là cài đặt riêng, cần bạn duyệt).
5. **Xem kết quả** (chỉ đọc), trong Supabase → SQL Editor:
   ```sql
   select created_at, metadata->'judgeShadow' as judge
   from public.usage_events
   where event_name = 'numerology_report_generated' and metadata ? 'judgeShadow'
   order by created_at desc limit 30;
   ```
   Dán kết quả cho tôi; tôi tóm tắt: bao nhiêu báo cáo bị gắn cờ, ở loại câu hỏi nào, bao nhiêu lỗi 429, thời gian và tiền.
6. **Tắt**: xóa secret `REPORT_JUDGE_MODE` hoặc đặt `off`.

## 4. Chế độ thật (chưa làm)

Theo quyết định J4 (giữ bước chạy ngầm), chế độ thật sẽ là lô riêng, viết **sau khi có số liệu chạy ngầm**: bỏ phần chữ cấm khỏi lần kiểm trong router, báo cáo bị gắn cờ thử lại một lần bằng mô hình dự phòng, vẫn bị gắn cờ hoặc bộ lọc AI lỗi thì báo lỗi (J1). Lô đó cần deploy và duyệt riêng, và khai báo chính sách đã công bố.

## 5. Đã kiểm chứng và chưa

- Đã kiểm chứng (cục bộ): 697 bài kiểm Deno qua (gồm 11 bài mới cho bộ lọc chạy ngầm, 3 bài mới cho đường báo cáo: tắt thì không có khóa `judgeShadow`, bật thì chỉ thêm số đếm, lỗi bộ lọc không làm hỏng báo cáo, báo cáo bị từ chối thì không gọi bộ lọc); câu hỏi bản v2 trong mã chạy thật khớp từng chữ với bản đã đo; kiểm kiểu của `index.ts` qua.
- **Chưa kiểm chứng:** chưa gọi Google thật từ hàm đã deploy; thời gian cộng thêm thực tế (ước vài giây); hạn mức yêu cầu của khóa (nguyên nhân 429); giá và điều khoản dữ liệu; kết quả trên báo cáo thật do AI sinh (bộ đo trước toàn là câu giả).
