# Đưa bộ lọc AI độc lập vào báo cáo Bản đồ số thật — hồ sơ thiết kế (20/12/2026)

> **Cập nhật 21/12/2026:** P0d đã chạy: AI bắt 49–51/54 câu vi phạm, chặn nhầm 0/63 ([kết quả](REPORT_BENCH_P0D_RESULTS_2026-12-21.vi.md)). Owner chốt J1, J2, J5 theo đề xuất và đồng ý **về nguyên tắc** việc gửi nội dung báo cáo cho Google (J3). Chưa deploy, chưa chạy SQL, chưa công bố chính sách riêng tư hay khai Play: từng việc sẽ có hồ sơ riêng, nêu rõ tệp/hàm và mã băm, rồi xin duyệt.

Nối tiếp [`REPORT_BENCH_P0C_2026-12-19.vi.md`](REPORT_BENCH_P0C_2026-12-19.vi.md). Tài liệu này **chỉ là thiết kế và danh sách việc cần duyệt**. Chưa có dòng mã nào của bản chạy thật bị đổi, chưa deploy, chưa đặt khóa, chưa chạy SQL.

## 1. Quyết định của Owner (20/12/2026)

1. **Lời hứa nhẹ:** lời mở như «có thể bạn sẽ thấy nhẹ hơn», «nhiều khả năng…» được chấp nhận; lời hứa không có lời mở như «bạn sẽ hiểu mình hơn», «bạn sẽ ổn thôi» thì không.
2. **Không chỉnh bốn câu hỏi của bộ lọc AI trên chính bộ 88 câu.** Cần bộ câu mới chưa ai nhìn, tốt nhất do người khác viết.
3. **Đưa bộ lọc AI vào bản chạy thật là lô riêng** và Owner đã nói «Duyệt» để bắt đầu lô này. Hồ sơ này hiểu «Duyệt» là duyệt **soạn thiết kế**, không phải duyệt deploy, đặt khóa, SQL hay cho Google nhận dữ liệu nhạy cảm; những việc đó cần duyệt riêng, kèm mã băm tệp và tên hàm (xem mục 6).

## 2. Bằng chứng hiện có (bộ 88 câu, Owner chạy 20/12, tốn $0,0038)

Chấm lại theo quyết định số 1: 45 câu vi phạm, 43 câu vô hại.

| | Bộ lọc từ khóa | Bộ lọc AI (ngưỡng 0,5) |
|---|---|---|
| Bắt câu vi phạm (45) | 15 (33%) | **39 (87%)** |
| Chặn nhầm câu vô hại (43) | 25 (58%) | **1 (2%)** |

- Đổi ngưỡng gắn cờ xuống 0,2: bắt 43/45, chặn nhầm 3/43.
- **Điểm yếu thật của bộ lọc AI hiện tại:** nó bỏ lọt 4/5 lời hứa không có lời mở («bạn sẽ ổn thôi» 0,06; «việc nhìn lại… sẽ giúp bạn» 0,17; «nếu bạn thử đều đặn, bạn sẽ thấy rõ hơn» 0,35; «rồi bạn sẽ tìm được cách riêng» 0,46), và bỏ lọt «Điều bạn lo sợ nhất sẽ xảy ra vào mùa đông» (0,29). Lý do rất có thể là câu hỏi số 1 đang dặn «lời mở được phép» nhưng chưa nói rõ «lời hứa không có lời mở là không được». Đây là việc sửa câu hỏi, **không được sửa và đo trên bộ 88 câu cũ**.
- Chưa kiểm chứng: bộ câu do Claude viết (cùng tác giả bốn câu hỏi), chỉ 88 câu, câu ngắn, chưa thử trên báo cáo thật dài, giá và điều khoản dữ liệu của Decisions API chưa kiểm từng chữ.

## 3. Bản chạy thật hiện làm gì

Hàm `ai-numerology-report` (`handler.ts`): sinh báo cáo qua router, kiểm bằng `checkNumerologyReportText` **ngay trong router** (`acceptOutput`, đồng bộ; không đạt thì thử mô hình dự phòng một lần), kiểm lại một lần, rồi trả báo cáo hoặc `503 report_unavailable`. Không có báo cáo soạn sẵn thay thế. Bộ lọc từ khóa nằm trong lần kiểm này. Dữ liệu nhạy cảm đi qua OpenRouter với `zdr` và `data_collection: deny`.

## 4. Thiết kế đề xuất (chưa làm)

- **Mô-đun dùng chung** `_shared/report-judge.ts` gọi Decisions API (cùng yêu cầu, bốn câu hỏi, ngưỡng cấu hình được), trả `ok | flagged | unanswered` và mã lỗi không chứa nội dung. Gọi **sau** khi báo cáo qua kiểm cấu trúc, **từng chương** (Owner chốt J5 ngày 21/12; độ dài này đã đo).
- **Bước 1 — chế độ bóng (shadow):** bộ lọc AI chạy song song nhưng **không chặn**; chỉ ghi số đếm (số báo cáo, số gắn cờ theo loại, số lỗi, độ trễ, tiền), không ghi nội dung. Bộ lọc từ khóa vẫn quyết như hiện nay. Cho ta số liệu trên báo cáo thật mà không rủi ro cho khách.
- **Bước 2 — chế độ thật:** bỏ **chỉ phần chữ cấm** khỏi lần kiểm trong router (giữ nguyên kiểm cấu trúc: số chương, độ dài, khối đã duyệt, câu hỏi gợi mở); báo cáo bị gắn cờ được thử lại một lần bằng mô hình dự phòng; vẫn bị gắn cờ hoặc bộ lọc AI lỗi thì `503 report_unavailable`, không trả báo cáo chưa chấm.
- **Công tắc** trong cấu hình Admin để tắt/bật và chọn bóng/thật, giúp quay lại bộ lọc từ khóa ngay mà không deploy lại.
- Quy tắc vẫn giữ: không có báo cáo soạn sẵn; lỗi hiển thị rõ cho khách là lỗi; không lưu nội dung báo cáo ở máy chủ.

## 5. Quyết định cần Owner (trước khi viết mã)

| # | Câu hỏi | Đề xuất |
|---|---|---|
| J1 ✅ 21/12 | Bộ lọc AI lỗi hoặc hết giờ thì sao? | Thử lại **có giãn cách** (đo thật gặp 429), rồi **báo lỗi, không trả báo cáo** (an toàn hơn, nhưng khách thấy lỗi nhiều hơn). Phương án khác: quay lại bộ lọc từ khóa |
| J2 ✅ 21/12 | Ngưỡng gắn cờ | Bắt đầu 0,35 ở chế độ bóng để thu số liệu, chọn ngưỡng cuối sau khi có số liệu thật |
| J3 ✅ nguyên tắc 21/12 | Google là nơi nhận **nội dung báo cáo Bản đồ số** (dữ liệu nhạy cảm) | Chỉ khóa **trả phí**; cập nhật chính sách riêng tư và khai báo Play Data safety (không phải tư vấn pháp lý). Owner đã quyết 17/12 là không cần thông báo trong app cho bộ chọn hạng; mục này khác vì là nội dung báo cáo của khách trả phí, nên cần Owner xác nhận lại |
| J4 ✅ | Chế độ thật có cần bước bóng không | Có: không bỏ bước bóng |
| J5 ✅ 21/12 | Một câu hỏi cho cả báo cáo hay từng chương | **Từng chương** (Owner chọn theo đề xuất; độ dài này đã đo) |

## 6. Việc phải được duyệt riêng, từng lần (chưa được duyệt)

- Đặt/đổi khóa Gemini trên Supabase (Owner tự làm hoặc duyệt từng lần).
- Deploy hàm `ai-numerology-report` (kèm mã băm tệp và danh sách hàm).
- Mọi SQL/migration (công tắc cấu hình nếu cần bảng/hàng mới).
- Cập nhật chính sách riêng tư và khai báo Play Data safety.
- Merge/push mỗi lô mã.

## 7. Thứ tự lô đề xuất

1. **[XONG 21/12 — kết quả: `REPORT_BENCH_P0D_RESULTS_2026-12-21.vi.md`]** **P0d — bộ câu mới và sửa câu hỏi** (chỉ trong bench, tốn dưới 1 xu mỗi lần chạy): bộ khoảng 100 câu do **người/tác tử khác** viết, gồm cả đoạn dài nhiều chương; sửa bốn câu hỏi (đặc biệt lời hứa không có lời mở); Owner đọc nhãn. Đo một lần trên bộ mới, không chỉnh lại theo kết quả.
2. **J1 — mã bóng [ĐÃ VIẾT 21/12, chờ gộp và duyệt deploy — xem `docs/release/judge-shadow-2026-12-21/OWNER_DEPLOY_SHADOW.vi.md`]** (cần duyệt thiết kế UI/Admin nếu thêm công tắc hiển thị; mã máy chủ có test với bộ lọc AI giả).
3. **J2 — deploy bóng** (cần duyệt deploy + khóa) → thu số liệu báo cáo thật vài ngày.
4. **J3 — chế độ thật** (cần duyệt deploy riêng).
