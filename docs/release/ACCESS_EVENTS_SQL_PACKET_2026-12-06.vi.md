# Gói SQL «Sự kiện mở quyền» (N2) và kiểm quyền ở máy chủ (N3) · 06/12/2026

Trạng thái (10/12/2026): **SQL ĐÃ ÁP lên Singapore và `ai-persona-chat` ĐÃ DEPLOY v21** theo duyệt của Owner 10/12, xem mục 7 và [biên nhận](singapore-edge-functions-2026-11-09/access-events-rollout-2026-12-10.json). Phần còn lại (tạo sự kiện, bật `premiumOnSale`, mã app) cần Owner duyệt riêng, từng lần.

## 1. Gói gồm gì

| Phần | Tệp | Việc làm |
|---|---|---|
| SQL (N2) | `supabase/migrations/20261206090000_access_events.sql` | Tạo bảng `access_events` (mỗi dòng là một sự kiện: các Người dẫn được mở, giờ bắt đầu, giờ kết thúc bắt buộc, tên, số Nil thưởng cho Premium từ 0 đến 100, trạng thái nháp/lên lịch/kết thúc sớm/hủy), bảng `access_event_settings` (độ dài tối đa, mặc định 14 ngày), bảy hàm cho Admin và một hàm cho app. |
| Máy chủ (N3) | `supabase/functions/_shared/access-events.ts`, `persona-access.ts`, `ai-persona-chat/index.ts` | Máy chủ tra hạng Người dẫn **theo mã slug trong cơ sở dữ liệu** (chỉ khi Premium đã mở bán; hiện chưa bán nên không tra gì thêm, hành vi và tốc độ như cũ) (không tin giá trị app gửi) và tra sự kiện đang chạy, rồi mới cho trò chuyện. **Ngoại lệ khủng hoảng (Owner duyệt 07/12):** sau khi sự kiện đóng, một tài khoản vừa nhận lời an toàn 115 trong 24 giờ qua vẫn nhắn tiếp được với các Người dẫn Premium của sự kiện vừa đóng (không trừ năng lượng, không mời mua). Máy chủ đọc thêm các sự kiện đã kết thúc trong 24 giờ; **không cần đổi SQL** (bảng và quyền đọc của service_role đã có trong gói này). |
| Admin (N3) | `apps/admin/access-events.js`, `.css`, `feature-access.js`, `workspace-guard.js` | Tab «Sự kiện mở quyền» trong Admin AI Studio > Quyền theo tính năng. |

SHA-256 của tệp SQL (đã chuẩn hóa LF, tệp thực không có CRLF): `d3ca9aabb6a40d5e6e47fe5e164dd6545de2eaaddfe361972bb367dc91d1e500`. Nếu tệp đổi dù một ký tự, lời duyệt này hết hiệu lực và phải duyệt lại.

## 2. Luật đã mã hóa (Owner chốt 06/12)

- Phạm vi theo từng Người dẫn; giờ kết thúc bắt buộc; tối đa 14 ngày (Owner đổi được từ 1 đến 30); hai sự kiện đã lên lịch không được chồng giờ (chốt ở cơ sở dữ liệu, nên hai người bấm cùng lúc cũng không lọt).
- Giờ lưu UTC, Admin hiển thị UTC+7.
- Chỉ Owner (`ai.manage`) lên lịch, kết thúc sớm, hủy, đổi độ dài tối đa. Biên tập viên (`ai.read` + `content.draft`) chỉ tạo và sửa nháp. Người chỉ xem (`ai.read`) chỉ xem.
- Mọi thay đổi ghi vào `admin_audit_logs`.
- Sự kiện chỉ **thêm** quyền, không khóa ai. Lỗi đọc sự kiện coi là «không có sự kiện» (rơi về gói thật của tài khoản).
- App chỉ đọc hàm `get_current_access_event()` (giờ kết thúc và danh sách slug, không có số Nil).
- `premium_bonus_nil` chỉ là con số được lưu; chưa có ví Nil nên **chưa có gì đọc nó**. Ví Nil là gói SQL riêng sau này.

## 3. Đã kiểm chứng và chưa kiểm chứng

Đã kiểm chứng (máy này, không đụng Supabase):
- Chạy lại toàn bộ SQL trên Postgres cục bộ (PGlite) cùng bài kiểm: quyền theo vai trò, mọi mã lỗi hợp lệ, chồng giờ, lên lịch, kết thúc sớm, hủy (ô giờ được trả lại), độ dài tối đa, hàm cho app, các hành động ghi audit. 2/2 đạt.
- 12 bài kiểm Deno cho phần máy chủ (gồm cửa sổ khủng hoảng 24 giờ: chỉ sau lời an toàn, chỉ đúng Người dẫn của sự kiện vừa đóng, lỗi đọc thì không mở); `deno check` ai-persona-chat đạt.
- 14 bài kiểm Admin cho tab mới; `admin:check` đạt, `admin:test` 340 bài, 338 đạt, 0 lỗi (số còn lại bị bỏ qua).
- `validate:backend`, `supabase:check` đạt; `supabase:migration-ledger:check` báo «blocked» như dự kiến (sổ QA cũ bị khóa, không `db push` hay sửa).

Chưa kiểm chứng:
- Chưa chạy SQL trên Supabase QA hay production.
- Chưa triển khai `ai-persona-chat`; chưa thử gọi thật với tài khoản thật.
- Tab Admin chưa mở trên trình duyệt thật (chỉ giả lập JSDOM): cách hiển thị, ô chọn ngày giờ, hộp xác nhận chưa xem bằng mắt.
- Tab Admin chưa dựng: thẻ kết quả, trình kiểm tài khoản, màn kết thúc giai đoạn thử nghiệm, dòng chi phí, ô sửa «Lời trong app» (máy chủ chưa có dữ liệu cho các phần này).
- Màn trong app phía khách chưa có mã (còn là bản nháp, xem mục 6).

## 4. Rủi ro

| Rủi ro | Mức | Cách giảm |
|---|---|---|
| SQL lỗi khi chạy thật (khác biệt Supabase so với PGlite) | Trung bình | Chạy ở QA trước; có câu hoàn tác (mục 5). |
| Khóa nhầm người dùng | Thấp | Cổng quyền chỉ bật khi `accountTierPolicy.premiumOnSale === true` (hiện là false), sự kiện chỉ thêm quyền, lỗi đọc quyền không mở thêm quyền mà trả 503 `tier_unavailable` chỉ khi khóa đang bật. |
| Máy chủ đọc nhầm Người dẫn | Thấp | Tra cả `persona.id` (bỏ tiền tố `book-`/`figure-`) lẫn `persona.slug` trong bảng; Người dẫn lạ trả lỗi. |
| Hai sự kiện chồng giờ | Thấp | Ràng buộc loại trừ trong cơ sở dữ liệu. |
| Danh sách Người dẫn trong Admin lấy từ `generated/content-seed.json` có thể lệch với bản chạy | Thấp | Máy chủ vẫn kiểm `unknown_persona`. |
| Lời hứa trong chữ của app (lịch sử «đọc lại lúc nào cũng được», chữ viết dở «được giữ lại») chưa kiểm bằng hành vi thật | Trung bình | Chặn bởi cổng thiết kế: chưa có mã app trước khi Owner duyệt (mục 6). |

## 5. Thứ tự chạy đề xuất (mỗi bước Owner duyệt riêng)

1. Owner duyệt **chạy SQL trên Supabase QA** (đúng tệp, đúng hash ở mục 1). Em kiểm lại bằng truy vấn chỉ đọc: bảng, hàm, RLS bật, quyền `execute`.
2. Mở Admin đã gắn QA, tạo một sự kiện nháp, lên lịch một khung ngắn, kiểm trạng thái, kết thúc sớm.
3. Owner duyệt **triển khai `ai-persona-chat`** lên QA, thử với tài khoản Free và Premium thử, bật khóa trong môi trường thử.
4. Owner duyệt **chạy SQL trên production**, sau đó **triển khai hàm lên production**. Khóa Premium (`premiumOnSale`) vẫn tắt cho đến khi Owner quyết.
5. Sau khi đã gộp vào `main`, Admin staging tự triển khai (mỗi lần đẩy lên `main` là Admin staging được triển khai).

Hoàn tác SQL: khối «Rollback» ở đầu tệp SQL (xóa các hàm, bảng sự kiện, bảng cài đặt; dòng audit đã ghi giữ lại làm lịch sử). Hoàn tác hàm: triển khai lại bản trước.

## 6. Màn trong app phía khách

Bản vẽ `nilp-Event`: **bản 7 Owner duyệt thiết kế ngày 10/12/2026** (canvas `1796714192-4ef8`, hàng 1 đến 11). Sau lúc duyệt đã thêm hàng 12 «khách chưa đăng nhập» và bản tiếng Anh (canvas hiện hành `1796837650-db6b`), Owner chưa xem hai phần này. Việc chạy lại panel trên bản 7 Owner cho dời sang lô sau. Đã qua hội đồng khách hàng giả định vòng 5 (ba chân dung; 3 P1 giả thuyết đã được Owner quyết ở bản 7: bỏ nút 115 nhỏ, hết năng lượng thì gửi tắt kèm lý do, khung khủng hoảng lúc hết năng lượng chỉ còn câu an toàn; panel chưa chạy lại trên bản 7; rủi ro an toàn Owner đã chấp nhận 08/12) và rà chữ vòng 5-6 (41 dòng, 41 đạt, 0 chặn). Owner đã chốt 08/12: ô nhập vẫn gõ được khi tạm dừng/đã đóng (phương án A) và không thêm câu 115 vào lỗi mạng. Chưa có mã app nào. Xem `docs/customer-reviews/access-events-in-app-2026-12-06.md` và `docs/content-reviews/access-events-in-app-2026-12-06.json`.

## 7. Đã chạy ngày 10/12/2026

- **Đích:** project Singapore `etfajmrwyywokgafzxsb` (Owner chốt là bản thật ngày 12/11). Lời duyệt «Duyệt chạy SQL» không nêu project; bước «QA trước» của gói không làm được vì project QA cũ đang tạm dừng, nên dùng đúng đích của mọi lần áp đã duyệt trước đó. Nếu Owner chỉ muốn QA, báo lại và hoàn tác theo khối Rollback.
- **SQL:** đúng tệp `20261206090000_access_events.sql`, mã băm `d3ca9aab…e500` khớp trước khi chạy; một giao dịch, thoát 0; ghi sổ lịch sử bằng `migration repair`. Đọc lại: hai bảng bật RLS, không chính sách, `anon` và `authenticated` không đọc được; mười một hàm có mặt; hàm Admin không gọi được bằng `anon`; `get_current_access_event` mở cho app như thiết kế; `max_days` 14; 0 sự kiện.
- **Hàm:** `ai-persona-chat` v20 → v21 từ `main` 9766864 (`--use-api`, không đụng bí mật). Trước khi deploy đã kiểm hàm `nilaza_claim_daily_attempt` mà bản mới gọi có trên Singapore, nên chat không rơi vào lỗi 503. Gọi không đăng nhập trả 401. 27 hàm khác không đổi.
- **Chưa kiểm:** chat thật có đăng nhập trên bản v21; tab Admin trên trình duyệt thật; tạo, lên lịch, kết thúc sớm một sự kiện thật; `get_current_access_event` qua API công khai. Cổng kiểm quyền chưa chạy thật vì `premiumOnSale` tắt.
- **Chưa làm:** mã app (xem PLAN.md, mục N3), sổ lịch sử Singapore còn thiếu hai dòng cũ (`20261201090000`, `20261201120000`) dù hàm của chúng đã có, giữ nguyên.
- **Hoàn tác:** SQL theo khối Rollback ở đầu tệp rồi `migration repair --status reverted 20261206090000`; hàm: triển khai lại từ commit `6482eea`.
