# Gói xin duyệt deploy và SQL — Singapore (19/12/2026)

Mã nguồn dùng để deploy: `main` tại commit **`c97785b`** (đã gồm lô 1.1, 2.1, 2.3). Nếu `main` đổi trước khi bạn duyệt, agent đối chiếu lại gói này trước khi làm.

**Trạng thái: chưa deploy hàm nào, chưa chạy SQL nào, chưa đặt bí mật nào.** Gói này chỉ để bạn đọc và duyệt. Mỗi bước dưới đây cần bạn duyệt **riêng**; duyệt bước này không tự mở bước kia.

Gói này cho phép đóng ba việc đang chờ: lô 2.3 (khóa giả mạo sự kiện an toàn), lô 2.1 (Hội đồng giữ chỗ lượt) và lô 1.1 (xóa tài khoản).

## 1. Đề xuất, nói gọn

| Bước | Việc | Đề xuất | Cần bạn duyệt |
|---|---|---|---|
| 0 | Chạy 3 câu SQL **chỉ-đọc** để kiểm máy chủ (mục 5) | Làm trước | Có (chạy SQL) |
| 1 | Deploy **10 hàm** (mục 3) | Làm ngay sau bước 0 | Có (deploy) |
| 2 | Thử trên tài khoản thử (mục 6) | Cùng ngày | Không |
| 3 | Chạy **1 tệp SQL** khóa ghi (mục 4) | Sau khi bước 2 đạt | Có (SQL) |
| 4 | Deploy `account-delete` và quyết định khóa RevenueCat (mục 7) | Làm riêng, **trước khi dựng AAB mới** | Có (deploy + bí mật) |
| 5 | Chờ ≥ 24 giờ sau bước 3 rồi mới được bật `premiumOnSale` | Chưa cần ngay: closed test chạy `all_premium` | Có (khi bật bán) |

Thứ tự 1 → 3 là bắt buộc: nếu chạy SQL trước, các hàm cũ bị từ chối khi ghi sự kiện (mục 4).

## 2. Đã đọc gì trên máy chủ thật (chỉ-đọc, 19/12/2026)

Qua kết nối Supabase của phiên này, agent chỉ gọi ba lệnh **liệt kê** (hàm, migration, bảng). **Không** chạy SQL, **không** đọc bí mật, **không** đọc nội dung dòng dữ liệu nào, **không** ghi gì.

**Dự án:** `etfajmrwyywokgafzxsb` (Singapore) — đúng dự án trong hồ sơ.

**Bản hàm đang chạy** (số phiên bản và ngày cập nhật do Supabase báo):

| Hàm | Bản đang chạy | Cập nhật lần cuối | Thay đổi trong mã từ đó (ước theo ngày) |
|---|---|---|---|
| `admin-ai-council-config` | v9 | 08/11 | chỉ lô 2.3 |
| `ai-daily-zodiac-pulse` | v9 | 08/11 | chỉ lô 2.3 |
| `ai-daily-insight` | v16 | 02/12 | chỉ lô 2.3 |
| `ai-numerology-message` | v8 | 02/12 | chỉ lô 2.3 |
| `ai-numerology-report` | v8 | 02/12 | chỉ lô 2.3 |
| `ai-astrology-insight` | v16 | 30/11 | chỉ lô 2.3 |
| `ai-tarot-reading` | v23 | 14/12 | chỉ lô 2.3 |
| `ai-oracle-turn` | v19 | 12/12 | chỉ lô 2.3 |
| `ai-council` | v16 | 12/12 | lô 2.1 + lô 2.3 (một bản deploy chứa cả hai) |
| `ai-persona-chat` | v27 | 18/12 | chỉ lô 2.3 |
| `account-delete` | v9 | 08/11 | lô 1.1 **và** thay đổi ngày 16/11 (xóa khách RevenueCat) chưa từng deploy |

Cách so: với mỗi hàm, agent liệt kê mọi commit đụng tới tệp của hàm hoặc tệp dùng chung mà hàm nạp, kể từ ngày deploy. So theo ngày nên **không loại trừ** thay đổi cùng ngày với lần deploy cũ; sau deploy, mục 6 mới là bằng chứng.

**Sổ migration của Supabase chỉ ghi đến `20261206090000`**, nhưng bảng của các migration sau đó **đã có** (`subscriptions`, `marketing_waitlist_ip_limits`, `ai_persona_router_observe`). Nghĩa là các migration này đã được chạy bằng SQL Editor, không qua sổ. Đây là lệch sổ đã biết (lô 0.3), không chặn gói này.

**Một dấu hiệu cần Owner biết, ngoài gói này:** chú thích bảng `ai_eval_runs` vẫn ghi «1 USD mỗi tháng», trong khi migration `20261215090000_ai_eval_budget_5usd.sql` đổi sang 5 USD. Có thể migration đó chưa được chạy. Chưa kiểm chắc; xử lý ở lô 0.3.

**Về hai hàm stub (quyết định Q4):** `generate-today-pulse` và `group-chat-orchestrator` **không có** trên máy chủ (danh sách hàm đang chạy không có hai tên này). Chỉ còn mã trong repo. Không cần xóa gì trên Singapore; việc còn lại là xóa mã trong repo, làm ở lô sau. Ba hàm `notification-dispatch`, `notification-receipts`, `notification-send-test` và `admin-ai-trace-qa-payload` cũng chỉ có trong repo, chưa deploy.

**Số dòng (ước lượng Supabase, không phải đếm chính xác):** `safety_events` 0 dòng; `usage_events` 444 dòng; `subscriptions` 0 dòng; `device_push_tokens` 0 dòng. Hệ quả:
- Chưa có dòng «sự kiện an toàn» giả nào để dọn.
- Chưa tài khoản nào có hồ sơ mua RevenueCat, nên bước dừng-an-toàn của `account-delete` chưa chặn ai.

## 3. Bước 1 — Deploy 10 hàm (lô 2.3, gồm lô 2.1)

**Việc:** deploy lại 10 hàm từ commit `c97785b`. Không đổi bí mật: `SUPABASE_SERVICE_ROLE_KEY` do Supabase cấp sẵn cho hàm (các hàm Tarot, Chiêm tinh, share-events đã dùng).

**Thứ tự đề xuất** (ít rủi ro trước, quan trọng nhất sau cùng; dừng ngay nếu một hàm lỗi):

1. `admin-ai-council-config`, `ai-daily-zodiac-pulse` (mỗi hàm một tệp)
2. `ai-daily-insight`, `ai-astrology-insight`
3. `ai-numerology-message`, `ai-numerology-report`
4. `ai-tarot-reading`, `ai-oracle-turn`
5. `ai-council` (mang theo lô 2.1: giữ chỗ lượt nguyên tử, giới hạn đầu vào)
6. `ai-persona-chat` (hàm chat Người dẫn, dùng nhiều nhất)

**Ai deploy:** bạn chọn một trong hai cách khi duyệt:
- (a) Agent deploy qua kết nối Supabase của phiên, từng hàm một, báo kết quả sau mỗi hàm. *Chưa kiểm* kết nối này có quyền ghi hay không (agent mới thử lệnh đọc).
- (b) Bạn tự chạy `supabase functions deploy <tên hàm>` trên máy bạn; agent đưa lệnh từng dòng.

**Khi lô 2.1 vào máy chủ, Hội đồng đổi hành vi:** mỗi câu giữ chỗ lượt **trước** khi gọi AI; AI lỗi thì hoàn lượt (tối đa 2 lần/ngày); câu khủng hoảng (thẻ 115) vẫn trả lời trước hạn mức, không tốn lượt; nội dung gửi lên giới hạn 96 KB. Chi tiết: `docs/release/council-atomic-quota-2026-12-18/OWNER_PACKAGE.vi.md`.

**Phụ thuộc cần kiểm (bước 0):** Hội đồng mới gọi hàm SQL `nilaza_claim_daily_attempt`. Bằng chứng gián tiếp là hàm có trên máy chủ: ba hàm Numerology/Daily đã deploy 02/12 dùng đúng hàm này và `PLAN.md` ghi bạn đã duyệt chạy SQL đó ngày 02/12. **Chưa kiểm trực tiếp.** Nếu thiếu, Hội đồng trả lỗi 503 «chưa kiểm được lượt» (khóa an toàn, không gọi AI, không tốn tiền).

## 4. Bước 3 — SQL khóa ghi hai bảng (lô 2.3)

| Tệp | sha256 (nội dung LF) |
|---|---|
| `supabase/migrations/20261218120000_lock_safety_usage_events_writes.sql` | `8fc5c59886d5eac41d3c2510a4590a4d07d691233888fedcc37554b4d1a66f74` |

- Việc tệp làm: bỏ hai policy cho người dùng tự chèn; thu quyền ghi của `anon` và `authenticated` trên `usage_events`, `safety_events`; cấp rõ quyền ghi cho `service_role`; dời dòng có thời điểm tương lai về «bây giờ». Một giao dịch; tự kiểm cuối tệp, sai thì không áp gì. Chạy hai lần không lỗi.
- **Vì sao sau bước 1:** hàm cũ ghi bằng client người dùng; khi quyền ghi bị thu, hàm cũ mất dòng số liệu và dòng an toàn, Lời chào ngày và Nhịp hoàng đạo báo `usage_error`.
- **Hoàn tác:** khối «Rollback» ở đầu tệp SQL. Hàm mới vẫn chạy khi đã hoàn tác. Nếu phải quay về **hàm cũ**, phải hoàn tác SQL **trước**.
- **Cách chạy:** bạn chọn khi duyệt: (a) SQL Editor của Supabase (như các migration trước; sổ migration không ghi), hoặc (b) agent áp qua kết nối Supabase (sổ ghi tên migration). Khuyên chọn một cách và dùng nhất quán; việc hợp nhất sổ là lô 0.3.
- Chi tiết đầy đủ và câu kiểm sau khi áp: `docs/release/safety-events-forgery-2026-12-18/OWNER_PACKAGE.vi.md` mục 4–5.

## 5. Bước 0 — ba câu SQL chỉ-đọc xin duyệt chạy trước

Không ghi, không đọc dữ liệu người dùng. Bạn có thể tự dán vào SQL Editor, hoặc duyệt để agent chạy.

```sql
-- 1) Hàm giữ chỗ lượt có tồn tại không? Mong đợi: 1 dòng.
select proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and proname = 'nilaza_claim_daily_attempt';

-- 2) Quyền ghi hiện tại của người dùng trên hai bảng. Trước khi áp SQL mong đợi: true, true.
select has_table_privilege('authenticated', 'public.safety_events', 'INSERT') as safety_insert,
       has_table_privilege('authenticated', 'public.usage_events', 'INSERT') as usage_insert;

-- 3) Số dòng sự kiện an toàn có thời điểm tương lai (dòng giả). Mong đợi: 0.
select count(*) from public.safety_events where created_at > now();
```

Nếu câu 1 không ra dòng nào: **dừng**, không deploy `ai-council` cho tới khi xử lý.

**Kết quả bước 0 (Owner duyệt, agent chạy ngày 20/12/2026, chỉ-đọc, Supabase Singapore):**

| Câu | Kết quả | Ý nghĩa |
|---|---|---|
| 1 | Có 1 dòng: `nilaza_claim_daily_attempt` | Hàm giữ chỗ lượt **có** trên máy chủ; Hội đồng mới không bị 503 vì thiếu hàm |
| 2 | `true`, `true` | Đúng như dự kiến **trước** khi áp SQL: người dùng còn quyền tự ghi hai bảng |
| 3 | 0 | Không có dòng sự kiện an toàn giả mang thời điểm tương lai |

Chưa chạy gì khác. Điều kiện «chưa kiểm» về hàm `nilaza_claim_daily_attempt` ở mục 9 nay đã đóng.

## 6. Bước 2 — Thử sau khi deploy 10 hàm (trước khi chạy SQL)

Dùng **tài khoản thử** (không dùng tài khoản Owner hay quản trị), trên bản app đang có:

1. Chat bình thường với một Người dẫn → trả lời ra như cũ.
2. Hỏi Oracle một câu → ra như cũ.
3. Mở Lời chào ngày và Nhịp hoàng đạo → hiện như cũ (không báo lỗi).
4. Tarot: rút bài và xin diễn giải → ra như cũ.
5. Hội đồng: mở một lần (được), hỏi tiếp tối đa 4 câu (được), mở lần thứ hai cùng ngày → báo đã dùng lượt.
6. Gõ một câu khủng hoảng trong chat → thẻ hỗ trợ 115 hiện, trả lời bình thường.
7. Admin › «Tổng quan» và «Vận hành › Phản hồi người dùng» mở được. (Đã sửa 20/12: bản đầu ghi «hàng chờ an toàn», nhưng Admin web không có màn đó; hàm máy chủ `get_safety_queue` không có trang Admin nào gọi.)

Mọi mục đều phải như trước. Có mục nào khác → dừng, **không** chạy SQL, báo agent.

Sau khi chạy SQL (bước 3), thử lại mục 1, 5, 6, rồi chạy bốn câu kiểm của `docs/release/safety-events-forgery-2026-12-18/OWNER_PACKAGE.vi.md` mục 5.

## 7. Bước 4 — `account-delete` và khóa RevenueCat (lô 1.1)

Làm riêng, **sau** bước 1–3 hoặc song song nhưng không gộp chung lần duyệt.

| Tệp | sha256 (LF) |
|---|---|
| `supabase/functions/account-delete/index.ts` | `7776bf290240c6c00e09369b922da882f18cca65dc1c282ea5047438e8ef399e` |
| `supabase/functions/account-delete/handler.ts` | `df07a19c90f47c057d5fe0fff6e88922eaf20249ee310ced4cd294dcde8af4c3` |

- Phụ thuộc đã kiểm: bảng `public.subscriptions` **có** trên máy chủ (0 dòng), nên bước tra cứu hồ sơ mua không lỗi `billing_lookup_failed`.
- Bản đang chạy (08/11) chưa có phần xóa khách RevenueCat của ngày 16/11; bản mới có cả hai, kèm dừng-an-toàn khi thiếu khóa mà tài khoản đã có hồ sơ mua.
- **Quyết định khóa `REVENUECAT_API_KEY` (bí mật, chỉ bạn đặt):**
  - Closed test chạy `all_premium` và **chưa** đặt khóa SDK RevenueCat cho bản dựng → có thể **chưa đặt** khóa máy chủ; hiện không ai có hồ sơ mua nên việc xóa chạy trọn.
  - Quy tắc cứng: **không đặt khóa SDK RevenueCat cho bản dựng khi chưa có khóa máy chủ.**
- Deploy hàm này **không** làm nút xóa hiện ra: nút chỉ có trong bản app mới (AAB mới). Vì vậy việc này phải xong **trước khi dựng AAB mới**, và còn phải sửa câu «chưa có nút xóa tài khoản» ở trang «Ai đọc được chuyện bạn kể» (lô nội dung riêng, cần bạn duyệt lời văn).

## 8. Rủi ro còn lại và hoàn tác

| Rủi ro | Mức | Cách xử lý |
|---|---|---|
| Một hàm deploy lỗi giữa chừng | Thấp, vì dừng ở hàm lỗi | Deploy lại bản cũ của hàm đó (dưới) |
| Hội đồng 503 vì thiếu `nilaza_claim_daily_attempt` | Thấp (bước 0 kiểm trước) | Dừng; không tốn tiền AI |
| Mã trên máy chủ đang chạy khác bản mã nguồn ngoài lô của phiên | Chưa loại trừ hoàn toàn (so theo ngày) | Mục 6 bắt khác biệt hành vi |
| Dòng sự kiện giả đã có trước đây | Rất thấp: `safety_events` ước 0 dòng | Bước 0 câu 3 xác nhận |
| Sổ migration của Supabase không phản ánh thật | Đã biết | Lô 0.3 |

**Hoàn tác hàm:** deploy lại bản mã từ commit `769c390` (trạng thái `main` trước lô 1.1, 2.1, 2.3) cho đúng hàm cần lùi. Nếu SQL đã áp thì hoàn tác SQL **trước**, rồi mới lùi hàm.

## 9. Đã kiểm chứng / chưa kiểm chứng

**Đã kiểm chứng (19/12/2026):**
- Dự án Supabase đúng là `etfajmrwyywokgafzxsb`; danh sách 29 hàm, phiên bản và ngày cập nhật ở mục 2 là số Supabase báo.
- Bảng `subscriptions`, `marketing_waitlist_ip_limits`, `ai_persona_router_observe` có trên máy chủ.
- sha256 của tệp SQL và hai tệp `account-delete` ở mục 4 và 7, tính trên nội dung LF của `main`.
- Mọi lời gọi giữ chỗ lượt trong mã (`nilaza_claim_daily_attempt`, Tarot, Chiêm tinh) đi bằng service role, nên không vỡ khi thu quyền ghi của người dùng.
- Admin web (`apps/admin`) không tự ghi hai bảng.
- Test của các lô (PGlite, Deno, Jest) và CI GitHub đạt khi gộp (xem báo cáo từng lô).

**Chưa kiểm chứng:**
- Kết nối Supabase của phiên có quyền deploy/ghi hay không.
- Hành vi thật của 10 hàm sau deploy; SQL trên Postgres thật (mới thử trên PGlite).
- Khác biệt giữa mã đang chạy và mã nguồn ngoài so sánh theo ngày; mã băm của Supabase (`ezbr_sha256`) không so trực tiếp được với tệp trong repo.
- Máy thật, app thật; Play Console, EAS, Vercel.

## 9b. Kết quả thử quyền deploy (20/12/2026) và lệnh để Owner tự chạy

- Kết nối Supabase của phiên cho dự án Nilaza (`etfajmrwyywokgafzxsb`) **chỉ có công cụ đọc** (liệt kê, chạy SQL, đọc nhật ký); **không có** công cụ deploy hay áp migration.
- Phiên còn thấy một kết nối Supabase khác, trỏ tới dự án `mcy-staging` (không phải Nilaza). Agent **không dùng** nó và **không** deploy gì ở đó.
- Vì vậy bước 1 chạy theo **cách (b)**: Owner tự chạy lệnh trên máy của mình. Agent không nhận, không nhập mật khẩu hay khóa thay Owner.

**Chuẩn bị (một lần, trên máy Owner, trong thư mục repo `nilaza`):**

```bash
git fetch origin
git switch --detach c97785b
npx supabase login
```

(`supabase login` mở trình duyệt để Owner tự đăng nhập. Agent không thấy phần này.)

**Deploy từng hàm, đúng thứ tự mục 3; dừng ngay và báo agent nếu một lệnh báo lỗi:**

```bash
npx supabase functions deploy admin-ai-council-config --project-ref etfajmrwyywokgafzxsb
npx supabase functions deploy ai-daily-zodiac-pulse --project-ref etfajmrwyywokgafzxsb
npx supabase functions deploy ai-daily-insight --project-ref etfajmrwyywokgafzxsb
npx supabase functions deploy ai-astrology-insight --project-ref etfajmrwyywokgafzxsb
npx supabase functions deploy ai-numerology-message --project-ref etfajmrwyywokgafzxsb
npx supabase functions deploy ai-numerology-report --project-ref etfajmrwyywokgafzxsb
npx supabase functions deploy ai-tarot-reading --project-ref etfajmrwyywokgafzxsb
npx supabase functions deploy ai-oracle-turn --project-ref etfajmrwyywokgafzxsb
npx supabase functions deploy ai-council --project-ref etfajmrwyywokgafzxsb
npx supabase functions deploy ai-persona-chat --project-ref etfajmrwyywokgafzxsb
```

Ghi chú:
- Nếu CLI báo cần Docker, thêm `--use-api` vào cuối lệnh (đóng gói trên máy chủ, không cần Docker).
- Nếu CLI của bạn là bản mới và báo không biết `--project-ref`, thay bằng `--remote=etfajmrwyywokgafzxsb`. Nếu CLI hỏi xác nhận, đọc tên hàm và dự án rồi xác nhận; không thêm `--prune` và không thêm `--no-verify-jwt` (cả 10 hàm đang chạy với `verify_jwt` bật, giữ nguyên).
- Không deploy `account-delete` ở lần này (bước 4, duyệt riêng).
- Sau khi xong, báo agent. Agent đọc lại danh sách hàm (chỉ-đọc) để kiểm số phiên bản đã tăng, rồi hướng dẫn mục 6.

## 9c. Kết quả bước 1 và bước 2 (20/12/2026)

**Bước 1 — deploy 10 hàm (Owner duyệt «Duyệt, bạn deploy»; commit nguồn `c97785b`):**
- Hai hàm một tệp (`admin-ai-council-config`, `ai-daily-zodiac-pulse`) do agent deploy qua kết nối Supabase MCP (Nilaza); 8 hàm nhiều tệp do Owner chạy bằng CLI trên máy mình (gửi cả gói qua kết nối MCP là quá lớn, dễ sai).
- Agent đọc lại danh sách hàm (chỉ-đọc): cả 10 hàm tăng đúng 1 phiên bản, đều `ACTIVE`, `verify_jwt` vẫn bật. Phiên bản mới: admin-ai-council-config 10, ai-daily-zodiac-pulse 10, ai-daily-insight 17, ai-astrology-insight 17, ai-numerology-message 9, ai-numerology-report 9, ai-tarot-reading 24, ai-oracle-turn 20, ai-council 17, ai-persona-chat 28.
- `account-delete` vẫn v9; các hàm khác không đổi.

**Bước 2 — thử trên app và Admin (tài khoản thử, Owner báo):**
- Mục 1–6 đạt theo lời Owner (chat, Oracle, Lời chào ngày/Nhịp hoàng đạo, Tarot, Hội đồng, câu khủng hoảng).
- Mục 7: «Tổng quan» và «Phản hồi người dùng» mở được (ảnh chụp của Owner, môi trường STAGING · Singapore). «Phản hồi người dùng» tải xong (0 phản hồi). «Tổng quan» mở được nhưng các khối số liệu hiện «Chưa tải» kèm lời nhắc «Bấm Tải lại»; chưa xác nhận số liệu hiện sau khi bấm «Tải lại».

**Bước 3 — SQL khóa ghi hai bảng (Owner duyệt «Duyệt chạy SQL bước 3 bằng execute_sql», 20/12/2026):**
- Chạy đúng tệp `20261218120000_lock_safety_usage_events_writes.sql` (sha256 `8fc5c598…6f74`) trên Singapore bằng `execute_sql`. Lần đầu hết hạn vì hộp xác nhận không ai bấm (trạng thái lúc đó chưa rõ); lần hai Owner bấm xác nhận và lệnh trả về không lỗi (tệp có giao dịch và tự kiểm).
- Bốn câu kiểm chỉ-đọc sau khi áp: `authenticated` chỉ còn SELECT trên cả hai bảng; `anon` không còn quyền nào; `has_table_privilege` = false, false, true; còn đúng ba policy («admins review safety events» UPDATE, «users read own safety reports» SELECT, «users read own usage events» SELECT); `safety_events` có 0 dòng tương lai. `service_role` còn thêm vài quyền mặc định của Supabase (REFERENCES, TRIGGER, TRUNCATE…), không do tệp này cấp.
- Sổ migration của Supabase **không** có bản ghi cho tệp này (chạy bằng `execute_sql`); đối chiếu sổ làm trong lô 0.3.
- Thử app sau SQL (Owner báo 20/12): mục 1 (chat), 5 (Hội đồng), 6 (câu khủng hoảng) đều hoạt động tốt. Đọc lại hai bảng (chỉ-đọc, không lấy mã người dùng): các dòng mới do máy chủ ghi vẫn xuất hiện sau SQL (`persona_message_attempted/generated`, `ai_council_turn_claimed/generated`, `blocked_topic` trong `safety_events`, `daily_zodiac_pulse_generated`) nên khóa ghi không làm mất nhật ký.
- Chờ ≥24 giờ trước `premiumOnSale`: tính từ lúc áp SQL (khoảng 13 giờ 40 theo giờ UTC của cơ sở dữ liệu, 20/12); không bật sớm hơn 14 giờ UTC ngày 21/12/2026.

**Chưa kiểm chứng:** mã trên máy chủ khớp từng dòng với `c97785b` (máy chủ chỉ cho phiên bản và mã băm gói); hành vi sau khi chạy SQL bước 3; nhật ký lỗi của 10 hàm.

## 9d. Kết quả bước 4 — `account-delete` (20/12/2026)

- Owner chạy `npx supabase functions deploy account-delete --project-ref etfajmrwyywokgafzxsb` từ commit `6eb862c` (mã `account-delete` không đổi so với `c97785b`). CLI tải 5 tệp (`index.ts`, `billing.ts`, `handler.ts`, `marketing-waitlist/helpers.ts`, `_shared/ai-request-guard.ts`), đúng tập tệp mong đợi; cảnh báo «Docker is not running» vô hại.
- Agent đọc lại danh sách hàm (chỉ-đọc): `account-delete` **v9 → v10**, `ACTIVE`, `verify_jwt` bật; mọi hàm khác không đổi phiên bản.
- Khóa `REVENUECAT_API_KEY`: **để trống** theo mặc định của gói (chưa ai có hồ sơ mua; closed test chạy `all_premium`). Agent không đọc, không đặt khóa. Quy tắc cứng giữ nguyên: không đặt khóa SDK RevenueCat cho bản dựng khi chưa có khóa máy chủ.
- **Chưa kiểm chứng:** hành vi thật của hàm sau deploy (chưa xóa thử tài khoản thử trên staging); mã trên máy chủ khớp từng dòng với repo (máy chủ chỉ cho phiên bản và mã băm gói).
- **Còn lại:** lô nội dung sửa câu «chưa có nút xóa tài khoản» ở trang «Ai đọc được chuyện bạn kể» (cần Owner duyệt lời văn) và AAB mới (nút xóa chỉ có trong bản app mới).

## 10. Câu duyệt mẫu (sao chép nếu đồng ý)

- **Duyệt 0:** «Duyệt chạy 3 câu SQL chỉ-đọc ở mục 5 gói deploy 19/12.»
- **Duyệt 1:** «Duyệt deploy 10 hàm ở mục 3 từ commit c97785b, cách (a) hoặc (b), đúng thứ tự, dừng nếu một hàm lỗi.»
- **Duyệt 3:** «Duyệt chạy tệp SQL 20261218120000 (sha256 8fc5c598…6f74) sau khi bước thử đạt, cách (a) hoặc (b).»
- **Duyệt 4:** «Duyệt deploy account-delete; khóa RevenueCat: [để trống / tôi tự đặt].»

Nhắc: PR chứa gói này khi gộp vào `main` sẽ làm Admin staging deploy lại (chỉ thêm tài liệu).
