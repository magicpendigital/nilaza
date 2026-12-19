# Gói xin duyệt — Lô 2.3: chặn giả mạo «sự kiện an toàn» và số liệu sử dụng (18/12/2026)

Trạng thái: **chưa áp SQL, chưa deploy**. Mọi bước dưới đây cần Owner duyệt riêng.

## 1. Vấn đề, nói gọn

- Hiện nay một người đã đăng nhập có thể **tự thêm dòng** vào hai bảng `safety_events` (sự kiện an toàn) và `usage_events` (số liệu sử dụng) cho chính tài khoản mình, kèm **thời điểm tùy ý** (kể cả năm 2099).
- Ngoại lệ khủng hoảng của Người dẫn Premium (Owner 07/12) tin một dòng «persona_chat safety redirect» trong 24 giờ qua. Vì vậy một tài khoản Free có thể tự tạo dòng giả để tiếp tục trò chuyện với Người dẫn Premium của sự kiện vừa đóng, không tốn năng lượng.
- Hiện **đang ngủ**: Premium chưa bán (`premiumOnSale = false`). Phải xong lô này (áp SQL + deploy) **trước khi** bật bán Premium.
- Số liệu sử dụng: người dùng chỉ có thể thêm dòng cho **chính mình** (không sửa, không xóa, không chạm tài khoản khác). Hậu quả: tự làm hụt hạn mức của chính mình, và **làm bẩn số liệu Admin** (chiến dịch model, «Bộ chọn hạng») vì các bảng tổng hợp đó đếm mọi dòng. Không thấy đường nào làm tăng hạn mức hay giảm chi phí.

## 2. Ai ghi, ai đọc (đã đọc mã, chưa kiểm trên máy chủ)

| Bảng | Ghi | Đọc |
| --- | --- | --- |
| `safety_events` | Edge Function: ai-persona-chat, ai-council, ai-daily-insight, ai-numerology-message, ai-numerology-report, ai-oracle-turn, ai-tarot-reading — **trước đây bằng client của người dùng** | ai-persona-chat (cửa sổ an toàn; gợi ý Người dẫn), Admin qua hàm SECURITY DEFINER (hàng chờ an toàn, tổng quan), app (`getSafetyEvents`, chỉ dòng của mình) |
| `usage_events` | Như trên + ai-daily-zodiac-pulse, ai-astrology-insight, admin-ai-council-config (trước đây client người dùng); share-events và các hàm SQL giữ chỗ (đã dùng service role) | Đếm hạn mức (hàm SQL service role, ai-council), Admin (hàm SECURITY DEFINER), app (`getUsageEvents`, chỉ dòng của mình) |

App di động **không** tự chèn vào hai bảng (chỉ đọc). Không cần đổi app.

## 3. Thay đổi trong nhánh

1. **Migration** `supabase/migrations/20261218120000_lock_safety_usage_events_writes.sql`
   - sha256 (nội dung LF): `8fc5c59886d5eac41d3c2510a4590a4d07d691233888fedcc37554b4d1a66f74`
   - Bỏ hai policy cho người dùng tự chèn; thu hồi INSERT/UPDATE/DELETE của `anon`, `authenticated`; `anon` mất cả SELECT. Giữ policy «đọc dòng của mình».
   - Cấp rõ cho `service_role`: usage_events (select, insert, delete), safety_events (select, insert, update).
   - Dời các dòng có thời điểm ở tương lai về «bây giờ» (không xóa dòng nào).
   - Tự kiểm ở cuối tệp: nếu client còn quyền ghi hay còn policy chèn thì báo lỗi và không áp gì (một giao dịch).
2. **10 Edge Function** ghi hai bảng bằng client service role, luôn với user id đã xác thực từ JWT.
3. `_shared/persona-access.ts`: cửa sổ an toàn đọc bằng client service role, bỏ qua dòng có thời điểm sau «bây giờ», thiếu client thì trả «không».
4. Chỉ cập nhật mã băm nguồn trong `apps/admin/workflow-catalog.js` (không đổi giao diện).

## 4. Thứ tự áp — deploy trước, SQL sau

**Bước 1 — deploy lại 10 hàm** (theo thứ tự nào cũng được):
`ai-persona-chat`, `ai-council`, `ai-daily-insight`, `ai-daily-zodiac-pulse`, `ai-numerology-message`, `ai-numerology-report`, `ai-oracle-turn`, `ai-astrology-insight`, `ai-tarot-reading`, `admin-ai-council-config`.

Vì sao trước: hàm mới ghi bằng service role, vốn **đã có quyền** ghi hai bảng, nên chạy đúng cả khi SQL chưa áp. Nếu áp SQL trước, hàm cũ (client người dùng) sẽ bị từ chối: mất dòng số liệu và dòng an toàn; Lời chào ngày và Nhịp hoàng đạo báo `usage_error`; câu trả lời cho người dùng vẫn ra, nhưng cửa sổ an toàn sẽ không mở được cho ai.

Không cần đặt bí mật mới: `SUPABASE_SERVICE_ROLE_KEY` do Supabase cấp sẵn cho Edge Function (các hàm Tarot, Chiêm tinh, share-events đã dùng).

**Bước 2 — áp SQL** `20261218120000_lock_safety_usage_events_writes.sql` (kiểm sha256 trước khi chạy).

**Bước 3 — chờ ít nhất 24 giờ** sau bước 2 rồi mới được bật `premiumOnSale`: dòng giả cũ (nếu có) mang thời điểm áp và hết hiệu lực sau 24 giờ.

## 5. Kiểm sau khi áp (chỉ đọc)

```sql
-- Mong đợi: authenticated chỉ còn SELECT; anon không còn dòng nào; service_role có quyền ghi.
select grantee, privilege_type from information_schema.role_table_grants
where table_schema = 'public' and table_name in ('usage_events', 'safety_events')
  and grantee in ('anon', 'authenticated', 'service_role') order by table_name, grantee, privilege_type;

-- Mong đợi: false, false, true.
select has_table_privilege('authenticated', 'public.safety_events', 'INSERT'),
       has_table_privilege('authenticated', 'public.usage_events', 'INSERT'),
       has_table_privilege('service_role', 'public.safety_events', 'INSERT');

-- Mong đợi: chỉ ba policy: "admins review safety events", "users read own safety reports", "users read own usage events".
select tablename, policyname, cmd from pg_policies
where schemaname = 'public' and tablename in ('usage_events', 'safety_events') order by 1, 2;

-- Mong đợi: 0.
select count(*) from public.safety_events where created_at > now();
```

Thử trên staging: gửi một tin chat thường cho Người dẫn → có dòng `persona_message_generated` mới; xem Admin › hàng chờ an toàn vẫn hiện và vẫn đổi trạng thái được.

## 6. Rủi ro hồi quy

- Áp SQL trước khi deploy → mất số liệu như mục 4 (không làm hỏng câu trả lời).
- Dòng `persona_router_observed` (không gắn tài khoản) trước đây **bị từ chối âm thầm** vì RLS; nay ghi được. Số liệu «Bộ chọn hạng» chỉ bắt đầu có khi Owner bật đo quan sát.
- Dòng giả đã có trước khi áp **không phân biệt được** với dòng thật (khi đó máy chủ cũng ghi bằng client người dùng): không xóa, chỉ dời thời điểm. Số liệu Admin cũ có thể đã lẫn dòng giả.
- Ngoài phạm vi, ghi lại để xử lý riêng: ghi chú Tarot ghi `reason` = `self_harm_signal`/`regulated_request`, không nằm trong danh sách cho phép của bảng, nên dòng an toàn đó vẫn bị từ chối (lỗi có từ trước, cách ghi «cố gắng hết sức»).

## 7. Hoàn tác

Chỉ khi Owner yêu cầu: chạy khối «Rollback» ghi ở đầu tệp SQL (cấp lại INSERT cho `authenticated`, tạo lại hai policy). Hàm mới vẫn chạy được khi đã hoàn tác.

## 8. Sổ migration

`npm run supabase:migration-ledger:check` không đòi thêm mục cho migration mới (sổ vẫn ở trạng thái `blocked_pending_reconciliation` từ trước); không sửa sổ.

## 9. Đã / chưa kiểm chứng

- Đã: test PGlite (trước khi áp người dùng giả mạo được; sau khi áp bị từ chối; service role vẫn ghi; vẫn đọc được dòng của mình; chạy hai lần không lỗi), test nguồn (mọi chỗ ghi hai bảng dùng client service role), test Deno `persona-access` và test của các hàm liên quan, kiểm kiểu 10 hàm — tất cả chạy trong sandbox với bản thay thế cục bộ cho thư viện tải từ deno.land/esm.sh.
- Chưa: áp lên máy chủ thật; deploy; thử trên máy thật.
