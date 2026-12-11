# Admin Nilaza — kiểm kê toàn bộ màn cấu hình, độ phủ thiết kế và đề xuất khung thông tin một lượt (10/12/2026)

**Loại tài liệu:** kiểm kê CHỈ ĐỌC, làm đầu vào cho nhà thiết kế. Không sửa mã, không chạy SQL, không deploy, không đọc `.env` hay giá trị khóa, không gọi mô hình thật.
**Nguồn:** `D:/nilaza_clean_staging/repo` ở `origin/main` (commit `9766864`, đã gồm PR #164 «Sự kiện mở quyền»). Mọi đường dẫn tính từ gốc repo đó.
**Đọc kèm:** `docs/design/council/admin-provider-retention-audit-2026-12-10.vi.md` (kiểm toán 10/12, được dùng lại và kiểm tra lại ở các mục 4 và 7).
**Nhãn:** **[ĐÃ KIỂM]** = đã đọc trực tiếp, kèm `tệp:dòng`. **CHƯA KIỂM** = không xác minh được từ mã (thường vì cần dữ liệu hay môi trường thật).
**Chuẩn đọc:** «người dùng thật» = có mã chạy trong Edge Function hay app đọc giá trị đó. «Trường chết» = Admin lưu được nhưng không có người dùng thật.

---

## 0. Tóm tắt cho Owner (đọc phần này là đủ nếu bận)

1. **Admin hiện có 6 «không gian làm việc» (workspace), 1 menu trái 5 nhóm, và 17 «đường dẫn con» (route) chỉ riêng AI Studio** (`apps/admin/admin-capabilities.json`, `apps/admin/shell.js:24-52`). Có thêm ít nhất 8 màn nằm trong thân một route khác (ví dụ «Sự kiện mở quyền» và «Phiên bản app tối thiểu» nằm trong trang «Miễn phí / Premium»). Bản kiểm kê chi tiết ở mục 3.
2. **Thiết kế trên canvas: rất không đều.** Chỉ **3 nhóm màn Admin có bản vẽ Owner đã duyệt**: «Sự kiện mở quyền» (đã có mã), «Giá và Nil», «Thu chi» (**chưa có mã**). Bộ 19 màn Admin 04/11 vẫn ghi `draft` trong sổ đăng ký dù mã A1–A7 đã dựng theo nó. **Khoảng 14 màn đang chạy không có bản vẽ riêng nào** (mục 5).
3. **Ba kiểu «luồng/sơ đồ» khác nhau cùng tồn tại** (Sơ đồ luồng cứng trong mã, Sơ đồ dữ liệu mẫu chỉ xem trước, và sơ đồ ngữ cảnh trong «Dữ liệu gửi cho AI» **có thật sự đọc/ghi cấu hình**). Chỉ cái thứ ba chạm cấu hình thật (mục 3.4, 7c).
4. **Chuỗi nhà cung cấp: cùng một nhà cung cấp với model khác nhau ĐƯỢC chấp nhận ở cả giao diện, SQL và runtime** (mục 7d). Mã mặc định còn tự dùng OpenRouter hai lần. Giới hạn: tối đa 4 bước, model phải nằm trong danh mục cố định của giao diện, cầu dao tính theo **nhà cung cấp** chứ không theo model.
5. **Admin có ba chỗ cùng quyết định «model nào trả lời chat người dẫn»** (Nhà cung cấp & Model; Hạng model người dẫn; Chọn model cũ) và **ba chỗ nói về prompt người dẫn** (Nội dung > Người dẫn có ô «Prompt người dẫn»; AI Studio > Prompt người dẫn; Hội đồng không dùng cái nào). Cần hợp nhất trước khi thêm tính năng mới (mục 6).
6. **Trường chết đã xác định:** 7 mục (mục 4), trong đó có «Nil thưởng cho Premium» của Sự kiện mở quyền, câu «hết lượt/tạm nghỉ», nhóm chia lượt, và nhiều trường mẫu Hội đồng.
7. **Phần Owner vừa yêu cầu mà Admin CHƯA có chỗ nào:** mẫu Hội đồng mặc định + «áp dụng cho free», chế độ gói (`all_premium`, `premiumOnSale` chỉ nằm trong tệp JSON của mã), giữ cuộc trò chuyện 30/90 ngày, Sổ ghi nhớ, thống kê bộ nhớ, quản lý độ dài trả lời (mục 7).
8. **Đề xuất:** gom thành **7 mục menu** thay cho 5 nhóm/12 mục hiện nay, định nghĩa **8 thành phần dùng chung một lần** và thiết kế **9 màn trước khi viết mã mới** (mục 8 đến 10).

---

## 1. Menu hiện tại và nơi mỗi màn thật sự nằm

Menu trái do `apps/admin/shell.js:24-52` dựng (đã duyệt Owner 13/11, chú thích `shell.js:20-21`); chữ tiếng Việt của đường dẫn ở `shell.js:11-19`. Mỗi workspace là một `iframe` (`shell.js:206-213`) nên **mỗi trang có thể có giao diện riêng**.

| Nhóm menu | Mục menu | Đường dẫn con (workspace/route) | Tệp dựng màn | Quyền xem |
|---|---|---|---|---|
| (đầu) | Tổng quan | `overview/home`, `content/overview`, `content/documentation` | `overview.js`, `content.js:466`, `content.js:704` | `hub.read`; Hướng dẫn Owner cần `ai.read` |
| Nội dung | Người dẫn | `content/personas` | `content.js:647` | `content.read` |
| Nội dung | Bộ bài & 78 lá | `content/decks`, `cards`, `assets` | `content.js:663,677,694` | `content.read` |
| Nội dung | Văn bản trong app | `content/frontend` | `content.js:698` | `content.read` |
| AI | Tính năng AI | `ai-studio/features`, `access`, `context`, `workflow` | `ai-features.js`, `feature-access.js` (+`access-events.js`, `release-policy.js`), `context-config.js`, `workflow-view.js` + `app.js` | `ai.read` |
| AI | Nhà cung cấp & Model | `providers`, `model-router` | `model-providers.js`; `app.js:2209` (bản 1+1 cũ) | `ai.read` |
| AI | Model và chiến dịch | `campaigns` | `model-campaigns.js` | `ai.read` |
| AI | Hạng model người dẫn | `model-tiers` | `persona-model-tiers.js` | `ai.read` |
| AI | Prompt & phiên bản | `versions`, `prompt`, `persona-studio`, `council-builder` | `prompt-versions.js`, `app.js:2511,1933,2001,2833` | `ai.read` |
| AI | Chạy thử & chấm điểm | `test` | `ai-evals.js` + `release-gate.js` | `ai.read` |
| Vận hành | Phản hồi người dùng | `feedback` | `feedback-inbox.js` | `ai.read` **và** `safety.review` (`shell.js:23`) |
| Vận hành | Nhật ký AI | `trace-explorer` | `app.js:2338` | `ai.read` |
| Vận hành | Lịch sử thao tác | `timeline/home`, `ai-studio/audit` | `timeline.js`, `app.js:2866` | `hub.read` / `ai.read` |
| Vận hành | Thành viên & quyền | `team/members` | `team.js` | `roles.manage` (chỉ Owner) |
| (cuối) | Tăng trưởng | `growth/*` (8 tab) | `growth.js` | `overview.read` |

**Màn có trong mã nhưng KHÔNG có trong menu:** «Công tắc AI» (`ai-studio/switches`, `app.js:608`, `feature-switches.js`) chỉ mở được khi vào thẳng `ai-studio.html`; nó trùng chức năng với khối công tắc trong «Tính năng AI» (`ai-features.js:154-166`). Trang «Quên mật khẩu» (`recovery.html`) tách riêng ngoài shell.

**Ba cấp điều hướng chồng nhau** trong cùng một trang AI Studio khi mở độc lập: menu trái shell → thanh «route-bar» → các tab chi tiết ở `ai-studio.html:52-54`. Tên tab và tên menu **không khớp nhau** (xem 6.3).

---

## 2. Quyền và vai trò (áp cho mọi màn)

Bảng vai → quyền do cơ sở dữ liệu quyết định (`supabase/migrations/20261115090000_owner_only_publish.sql:19-40`), Admin chỉ hiển thị (`apps/admin/admin-access.js`).

| Quyền | Ai có | Dùng để |
|---|---|---|
| `hub.read` | owner, admin, editor, safety_reviewer | Tổng quan, Lịch sử thao tác chung |
| `content.read` / `content.draft` | read: cả 4 vai; draft: owner, admin, editor | Xem / lưu nháp nội dung |
| `content.publish`, `content.delete` | **chỉ Owner** (từ 15/11) | Phát hành / xóa nội dung |
| `ai.read` | cả 4 vai | Xem mọi cấu hình AI |
| `ai.manage` | **chỉ Owner** | Phát hành AI, công tắc, đổi nhà cung cấp, kiểm khóa, lên lịch sự kiện |
| «lưu nháp AI» | `ai.manage` **hoặc** `ai.read`+`content.draft` (admin, editor) | Quy tắc lặp lại ở từng mô-đun (ví dụ `ai-features.js:53-60`) |
| `roles.manage` | chỉ Owner | Thành viên & quyền |
| `overview.read` | owner (sau 15/11) | Tăng trưởng |
| `safety.review` | owner, admin, safety_reviewer | Phản hồi người dùng |
| `notifications.dispatch` | owner | **Có quyền, không có màn Admin** (mục 3.13) |

Hệ quả cho thiết kế: **vai admin/editor luôn thấy «nút Phát hành» bị khóa hoặc ẩn**, chỉ có «Lưu nháp». Mọi màn mới phải có sẵn ba trạng thái quyền: *Owner (phát hành)*, *Biên tập (chỉ lưu nháp)*, *Chỉ xem*.

---

## 3. Kiểm kê chi tiết từng màn

Ký hiệu cột «Vòng đời»: **N** = nháp trên máy chủ, **P** = phát hành có ghi chú, **V** = danh sách phiên bản, **R** = quay lại/khôi phục, **A** = ghi nhật ký thao tác. «—» là không có.

### 3.1 Tính năng AI — công tắc, hạn mức (`ai-features.js`, tuyến `ai-studio/features`)

| Mục | Chi tiết |
|---|---|
| Cấu hình | Mỗi tính năng AI một thẻ. Công tắc khẩn cấp (lý do 3–200 ký tự, `ai-features.js:161`); hạn mức (`quotaDaily` 1–100), câu hỏi tiếp (chỉ Hội đồng, 0–10), tổng thời gian chờ (5–140 giây), câu «hết lượt/tạm nghỉ» VI+EN (≤300 ký tự), ghi chú nháp (`ai-features.js:176-189`). Tính năng: Trò chuyện người dẫn, Oracle, Giải bài Tarot, Thông điệp hằng ngày, Chiêm tinh, Hội đồng có cấu hình; 5 tính năng khác chỉ có công tắc (`ai-features.js:25-45`). |
| Đọc/ghi | RPC `get_ai_feature_switches`, `set_ai_feature_switch`, `get_ai_feature_configs`, `save_ai_feature_config_draft`, `publish_ai_feature_config`, `publish_ai_feature_config_bypass`; bảng `ai_feature_configs`. |
| Vòng đời | N, P (ghi chú 10–500, `ai-features.js:234`), V (bảng «Đang chạy / Bản nháp»), **không R**, A. Có cổng chạy thử (`release-gate.js`) và đường «bỏ qua chất lượng có lý do». |
| Trường chết | `copy.quotaExhausted/paused` (UI tự ghi «chưa áp dụng», `ai-features.js:185`; mã tự ghi «Stored only», `supabase/functions/_shared/feature-config.ts:22`); `quota_group` (`feature-config.ts:14`). **Chữ lệch:** dòng «Trần chi phí mỗi lượt — Chưa áp dụng — cần backend A7» (`ai-features.js:170`) đã **lỗi thời**: `model-router.ts:417,829-834` đã đọc `cost_cap_micro`; chỉ là chưa có ô nhập trong Admin. |
| Trạng thái | Đang tải / lỗi (`ai-features.js:154-157`); chưa có migration (`MIGRATION_NOTE`, `:49`); biên tập chỉ lưu nháp («Chỉ Owner phát hành», `:192`); phiên đổi → thông báo «Phiên đã thay đổi». |

### 3.2 Miễn phí / Premium (`feature-access.js`, `access-events.js`, `release-policy.js`; tuyến `ai-studio/access`)

Trang này **ghép ba màn không liên quan** trong một route (`app.js:1319-1332`, `feature-access.js:583-612`).

| Màn | Cấu hình | Đọc/ghi | Vòng đời | Ghi chú |
|---|---|---|---|---|
| Theo tính năng | Mỗi tính năng phản chiếu một công tắc Free/Premium + giới hạn Free và Premium (`unlimited / per_day / per_item_per_day / retake_after_days`, 1–100 hoặc 1–365). Chỉ 5 tính năng sửa được: `book_quote, boi_kieu, rune_draw, big_five, enneagram` (`feature-access.js:23`). Tính năng AI hiển thị chỉ xem (`feature-access.js:13-14`). | RPC `get_feature_access_configs`, `save_feature_access_draft`, `publish_feature_access_config`, `rollback_feature_access_config`, `get_feature_access_audience` | N, P, V, **R một cú bấm** («Quay lại bản trước», `feature-access.js:319-325`), A, có «Xem trước như người dùng miễn phí» (`:296`) | Là mô-đun **hoàn chỉnh nhất** về vòng đời; nên là mẫu chuẩn |
| Sự kiện mở quyền | Tên (3–80), bắt đầu/kết thúc (giờ VN, UTC+7), danh sách Người dẫn Premium, **Nil thưởng Premium mỗi ngày (0–100)**, ghi chú; số ngày tối đa (1–30); lên lịch, kết thúc sớm, hủy, xóa nháp (`access-events.js:34,538-548,480`) | RPC `get_access_events`, `save_access_event`, `schedule_access_event`, `end_access_event_early`, `cancel_access_event`, `delete_access_event_draft`, `set_access_event_max_days` (migration `20261206090000`) | N, P (lên lịch có xác nhận), **R không** (có hủy/kết thúc sớm), A (lý do 10–500) | **Trường chết:** `premiumBonusNil` chỉ có trong migration, không có người dùng thật trong `supabase/functions` hay `apps/mobile/src` (đã tìm: chỉ `20261206090000_access_events.sql`). Bảng kết quả, «Lời trong app» và kết thúc giai đoạn «Xem thử» **chưa dựng** (`SCREEN_CONTRACTS.json`, bảng `nilp-Admin-Event`). |
| Phiên bản app tối thiểu | Số phiên bản `x.y.z` (trống = không bắt buộc), số ngày ân hạn, lý do 10–500 (`release-policy.js:93-100`) | RPC `get_app_release_policies`, `set_app_release_policy` (migration `20261128090000`) | P có lý do; **không V/R** | Nằm nhầm chỗ: không liên quan Free/Premium |

### 3.3 Dữ liệu gửi cho AI (`context-config.js`, tuyến `ai-studio/context`)

| Mục | Chi tiết |
|---|---|
| Cấu hình | Mỗi tính năng là một sơ đồ ống (đầu vào → khối dữ liệu → lớp prompt → chuỗi model → kiểm tra đầu ra → câu trả lời, `context-config.js:3`). Khối bật/tắt và **thu nhỏ** giới hạn (số mục, ký tự, lượt). Sửa được 3 tính năng: `persona_chat`, `daily_insight`, `ai_council`; 3 tính năng còn lại chỉ xem (`context-config.js:10-11,394`). Khối khóa hiện biểu tượng khóa + lý do (`:530`). |
| Quy tắc cứng | Chỉ khối có tên trong `packages/agent-config/ai-context-blocks.json` tồn tại; mọi giới hạn **không vượt giá trị trong mã** (cấu hình chỉ gửi ÍT hơn); lỗi đọc = hành vi mặc định (`context-config.js:6-9`). JSON, SQL, `context-config.js` phải giống nhau. |
| Đọc/ghi | RPC `get_ai_context_configs`, `save_ai_context_config_draft`, `publish_ai_context_config` (migration `20261114090200`); bảng `ai_context_configs`; người dùng thật: `supabase/functions/_shared/context-config.ts`. |
| Vòng đời | N, P (ghi chú ≥10), **không V/R trong giao diện**, A. |
| Giới hạn hiện tại | Chat 1–1: lịch sử ≤8 lượt × 800 ký tự; Hội đồng ≤12 × 800 (audit 10/12 mục 1.5). Khối cố định `language` + `selectedPersona` (`persona-prompt-assembler.ts:358-361`). |

### 3.4 Luồng xử lý — ba loại «sơ đồ» (tuyến `ai-studio/workflow`)

| Sơ đồ | Tệp | Dữ liệu từ đâu | Sửa được? |
|---|---|---|---|
| Sơ đồ luồng (tab «payload») | `workflow-view.js`, `workflow-catalog.js` (737 dòng) | **Viết cứng trong mã**, tự ghi «immutable display metadata» (`workflow-catalog.js:1`); chỉ lớp «đã ghi nhận» lấy từ vết `ai_trace` (`workflow-view.js:19-22`) | **Không**: «cannot run, edit or publish» (`workflow-view.js:67`); ô «Luồng xử lý — Chỉ xem» (`ai-studio.html:46`). Sơ đồ Council còn **lỗi thời** (nút «Auth tùy cấu hình» `workflow-catalog.js:117-123`, trong khi `ai-council/index.ts:392` bắt buộc đăng nhập). |
| Sơ đồ dữ liệu mẫu (tab «dataMindmap») | `app.js:2759-2813` | Danh sách biến từ bản nháp **cục bộ** của trình duyệt; tự ghi «Preview only» (`app.js:2784-2786`) | Không |
| Sơ đồ ống trong «Dữ liệu gửi cho AI» | `context-config.js:556-600` | **Cấu hình thật** (`ai_context_configs`), bật/tắt khối qua nháp/phát hành | **Có**, nhưng chỉ các khối dữ liệu của 3 tính năng |

Tab còn lại trong thân AI Studio: «Vòng cải thiện» (`app.js:1411`) chỉ là hộp thông báo «not connected» — **màn rỗng đang nằm trong menu tab**.

### 3.5 Nhà cung cấp & Model (`model-providers.js`, `app.js:1999-2335`)

| Phần | Cấu hình | Đọc/ghi | Vòng đời / ghi chú |
|---|---|---|---|
| Bảng nhà cung cấp | 5 nhà cung cấp văn bản (`model-providers.js:14`) + 3 «API quyết định» chỉ cho Gợi ý người đọc (`:16-20`). Cột: thứ tự, bật/tắt, đã có khóa hay chưa (chỉ từ lần kiểm gần nhất), loại dữ liệu được nhận (Công khai/Cá nhân/Nhạy cảm), lượt/lỗi 24 giờ, cầu dao, kết quả kiểm khóa. **Không có ô nhập khóa** (khóa ở Supabase Secrets). | RPC `list_ai_providers`, `set_ai_provider` (có ghi chú); Edge `admin-ai-provider-probe` («Kiểm tra khóa») | A; không có nháp/phát hành (đổi là có hiệu lực) |
| Chuỗi model mỗi tính năng | Mỗi bước: nhà cung cấp, model (chọn trong danh mục cố định `:25-35`), chờ tối đa (1–140 giây), token trả lời tối đa (64–8192), nhiệt độ (0–2), chế độ JSON, suy luận ẩn (mức + trần). Tối đa 4 bước (`:13`); tổng thời gian tối đa ≤140 giây. 10 tính năng (`:37-48`). | Edge `admin-model-router-config` → `model_route_versions` | N, P (ghi chú 10–500, `publishRequestId`, `expectedActiveId` chống đè), V ở tab «Phiên bản» cũ (`app.js:2833`), A. |
| Chọn model (bản 1 chính + 1 dự phòng cũ) | `app.js:2209-2270`. **Tự khóa khi tuyến đang chạy có `steps`** (`app.js:1442-1446,1488`). | cùng Edge | Trùng chức năng với bảng trên |

### 3.6 Model và chiến dịch (`model-campaigns.js`)

Chia người dùng đã đăng nhập vào 2–4 biến thể (A là đối chứng), mỗi biến thể một chuỗi model riêng; số đo theo biến thể từ vết AI và tín hiệu sản phẩm (chỉ đếm; dưới 100 lượt = «chưa đủ dữ liệu»); «Chọn bản thắng» phát hành chuỗi thắng qua hàm tuyến chuẩn (`model-campaigns.js:2-9`). Edge `admin-model-campaigns` (+ `admin-model-router-config`). Vòng đời: N/P/A, **cảnh báo dừng chỉ hiện, không tự dừng**. Thiết kế: bảng `AdminModelCampaigns` (**partial**, thiếu cột «Mở báo cáo», «Hỏi tiếp», thử mù 20 câu — `SCREEN_CONTRACTS.json:100`).

### 3.7 Hạng model người dẫn (`persona-model-tiers.js`)

| Mục | Chi tiết |
|---|---|
| Cấu hình | 3 hạng: `standard` (dùng tuyến đang chạy), `deep_knowledge`, `premium`; mỗi hạng riêng: các bước model, nhiệt độ (0–1,5), suy luận, **`maxOutputTokens` 256–16000**, tổng thời gian (5–300 giây), phần chia cho model chính (30–90%), trần chi phí/lượt, lịch sử (0–12 lượt × 100–2500 ký tự), **phong cách trả lời** (`concise` / `knowledge`) (`persona-model-tiers.js:15-40`, `packages/agent-config/persona-model-tiers.json`). Gán mỗi người dẫn một hạng; hiện 5 sách gán `deep_knowledge`. |
| Đọc/ghi | RPC `get_ai_persona_model_tiers`, `save_ai_persona_model_tiers_draft`, `publish_ai_persona_model_tiers` (migration `20261125100000`) |
| Vòng đời | N, P, V; quay lại = «Dùng làm nháp» rồi phát hành lại (`persona-model-tiers.js:434`) |
| Ghi chú | **Chỉ áp cho chat 1–1; Hội đồng không dùng** (audit 10/12 mục 1.2). Là chỗ **thứ hai** sửa chuỗi model + token cho `persona_chat`. |

### 3.8 Prompt & phiên bản (`prompt-versions.js` + vài tab của `app.js`)

| Phần | Chi tiết |
|---|---|
| Danh sách mọi prompt | Một bảng: prompt chung theo tính năng (`persona_chat`, `tarot_reading`, `daily_insight`, `ai_council`, `oracle_router`) + một dòng «Prompt riêng — <người dẫn>» cho mỗi `personas.id` (`prompt-versions.js:21-26,138-146`). Soạn VI và EN, ≤12000 ký tự, chặn dấu hiệu chèn lệnh, thiếu một ngôn ngữ thì không phát hành (`NZP02`). |
| Đọc/ghi | RPC `list_prompt_versions`, `save_prompt_draft`, `publish_prompt_version`, `publish_prompt_version_bypass`; bảng `prompt_versions` |
| Vòng đời | N, P (≥10 ký tự), V (so sánh với bản đang chạy), **R gián tiếp** («Khôi phục» thành bản nháp rồi phát hành lại, `:199-208`), A; có cổng chạy thử từng ngôn ngữ |
| Ngoại lệ | **Prompt Chiêm tinh có trình soạn riêng** (cặp VI+EN, Edge `admin-astrology-prompt-config`, `app.js:2511-2545`), không đi qua `prompt_versions` UI chung |
| Phần không sửa được | Gói phương pháp (3 gói) và hồ sơ tri thức sách nằm trong mã (`persona-prompt-assembler.ts:56-107,132-142`; tự ghi «AI-13», `app.js:1952`); lớp an toàn và hợp đồng đầu ra luôn ghép sau, khóa chủ ý (`prompt-versions.js:20`). |
| «Minh họa cách ghép prompt» (tab Prompt người dẫn) | Các ô «Archetype, Voice, Boundary, Layered prompt…» **là bản minh họa, AI không đọc** (`app.js:1952`). |

### 3.9 Hội đồng — Council Builder (`app.js:2001-2206`, Edge `admin-ai-council-config`)

| Mục | Chi tiết |
|---|---|
| Cấu hình thấy được | Chọn mẫu tình huống, chế độ họp (4), tối đa người dẫn, kiểu tổng hợp (4), xem danh sách vai, luồng họp, hợp đồng đầu ra; nút «Tải cấu hình đang chạy (chỉ xem)» (`app.js:2112`). Mọi chỉnh sửa chỉ là xem trước cục bộ. |
| Khóa | **Phát hành bị khóa** (`app.js:1435,1487,1583,1628`). Backend `POST` tồn tại nhưng không chống đè phiên bản, không ghi chú bắt buộc, không cổng chấm điểm và 3–4 lệnh ghi không nằm trong một giao dịch (`admin-ai-council-config/index.ts:138-185`). |
| Giới hạn cứng | `max_guides` 2–4 ở DB (`20260626000002_ai_council_admin_config.sql:10,32`), hàm kẹp 4 (`ai-council/index.ts:427`), hàm Admin kẹp 2–4 (`admin-ai-council-config/index.ts:141`). |
| Người dùng thật | Chỉ `default_template_key`, `max_guides_per_turn` (cấu hình) và `template_key, meeting_mode, max_guides, synthesis_mode, roster(slug), output_contract` (mẫu) được `ai-council` đọc (`index.ts:261-310`). Còn lại là trường chết (mục 4). |
| Tiếng | Màn này **gần như toàn tiếng Anh** («Situation templates», «Council meeting config», «Guide roster and roles»). |

### 3.10 Chạy thử & chấm điểm (`ai-evals.js`, `release-gate.js`)

Bộ câu mẫu tổng hợp theo tính năng (bắt buộc có câu khủng hoảng; email/số điện thoại bị chặn); chạy một bộ với bản nháp và bản đang chạy bằng tuyến model thật (Edge `admin-ai-eval-run`, ước tính 0,02 USD/lượt, ngân sách 1 USD/tháng); chấm mù A/B (`score_ai_eval_result`); cổng phát hành hai lớp (an toàn không bỏ qua được; chất lượng ≥8/10 câu ≥7 điểm, Owner được bỏ qua có lý do và bị gắn «Chưa chấm» 24 giờ) (`ai-evals.js:2-14`, `release-gate.js:2-9`). RPC `list_ai_eval_sets`, `save_ai_eval_set`, `list_ai_eval_runs`, `get_ai_eval_run`, `get_ai_eval_gate`. **Chưa có bộ câu riêng cho Hội đồng nhiều người dẫn** (audit 10/12 mục 1.2).

### 3.11 Vận hành: phản hồi, nhật ký, lịch sử, thành viên

| Màn | Cấu hình/hành vi | Đọc/ghi | Ghi chú |
|---|---|---|---|
| Phản hồi người dùng (`feedback-inbox.js`) | Hộp thư: người phụ trách, mức độ (An toàn / Chất lượng / Lỗi kỹ thuật), ghi chú nội bộ, «Đã xong», «Thêm vào bộ câu mẫu» (chỉ chữ người biên tập tự dán). **Không chứa lời người dùng**. | RPC `get_ai_feedback_inbox`, `review_ai_feedback` (v2), `list_ai_feedback_assignees` | Cần `safety.review`; **đây là toàn bộ phần «Báo cáo/An toàn» của Admin** |
| Nhật ký AI (Trace Explorer, `app.js:2338`) | Xem vết đã che dữ liệu: tuyến, nhà cung cấp, nhảy bước, an toàn, độ trễ, token. Owner có đường mở dữ liệu QA (Edge `admin-ai-trace-qa-payload`). | RPC `search_ai_trace_runs`, `get_ai_trace_detail` | Chỉ đọc |
| Lịch sử thao tác chung (`timeline.js`) | Một dòng thời gian chỉ đọc của nhân viên (nội dung, AI, an toàn, vai trò) | RPC `get_admin_timeline` | Tách khỏi «Thao tác AI» |
| Thao tác AI (`app.js:2866`) | Lịch sử thao tác cấu hình AI | RPC `get_ai_admin_audit_events` | **Hai nhật ký thao tác cho cùng một khái niệm** |
| Thành viên & quyền (`team.js`) | Mời bằng email, đổi vai, thu hồi — mỗi bước có hộp xác nhận (3 hộp, đếm `role="dialog"`); bảng «được/không được» theo vai từ `get_admin_role_matrix` | RPC `list_admin_team`, `set_admin_member_role`, `revoke_admin_member`, `get_admin_role_matrix`; Edge `admin-team-invite` | Chỉ Owner |

### 3.12 Nội dung (`content.js`, 1065 dòng)

| Màn | Trường (kiểu) | Đọc/ghi | Vòng đời |
|---|---|---|---|
| Người dẫn | ID, slug (chỉ đọc), Trạng thái (chọn: draft/review/active/archived), **Gói truy cập** (chọn: free / premium-preview / premium), Tên, Vai trò, Mô tả, Ghi chú minh bạch, **Prompt người dẫn** (văn bản dài), Câu gợi ý (danh sách) — `content.js:647-661` | RPC `save_content_item_draft`, `publish_content_items`, `list_content_item_history`, `restore_content_item_version`, `discard_content_item_draft`; bảng `admin_content_bundles` | N, P (xem khác biệt + ghi chú), V, **R** («Lịch sử» từng mục), A |
| Bộ bài / 78 lá | Trạng thái, Gói truy cập, tên, mô tả, từ khóa, nghĩa xuôi/ngược, câu hỏi suy ngẫm, định hướng hình ảnh (`content.js:663-693`) | như trên | như trên |
| Hình ảnh | Tên, loại, đường dẫn lưu trữ, tải ảnh, xem trước (`content.js:694`) | Storage + như trên | như trên |
| Văn bản trong app | Vị trí (chỉ đọc), tiêu đề, nội dung, nhãn nút VI/EN (`content.js:698`) | như trên | như trên |
| Hướng dẫn Owner | Tài liệu bảo vệ, mỗi lần tải ghi nhật ký | Edge `admin-documentation` (`ai.read`) | — |

**Trường chết đáng ngờ:** ô «Prompt người dẫn» ở Nội dung > Người dẫn: câu truy vấn runtime chỉ chọn `id, slug, type, name, short_description, transparency_note, themes, tone` (`persona-prompt-assembler.ts:272`), **không có cột `prompt`**. Prompt thật của người dẫn nằm ở `prompt_versions`. Người dùng sẽ tưởng mình đang sửa prompt thật. **CHƯA KIỂM** đường phát hành từ trang Nội dung xuống bảng `personas` (audit 10/12 mục 1.3).

**Ngôn ngữ:** Nội dung trộn Việt–Anh ở cùng màn («No personas. Add a persona draft», `content.js:649`).

### 3.13 Tổng quan, Tăng trưởng, và những khu vực KHÔNG có màn Admin

| Khu vực | Hiện trạng |
|---|---|
| Tổng quan (`overview.js`) | Đèn công tắc AI, số phản hồi mới, lỗi AI gần đây, **chi phí AI theo tính năng** (`get_ai_cost_summary`), danh sách bản «Chưa chấm» chờ chấm (`list_ai_release_gate_pending`) (`overview.js:1-8`). Ngân sách hiển thị, **không sửa**. Mỗi khối ẩn khi thiếu quyền. |
| Tăng trưởng (8 tab) | 4 tab đọc ảnh chụp tĩnh `generated/growth-operations.json`, 1 tab Waitlist đọc RPC `get_growth_waitlist_overview` (chỉ tổng hợp), Bản đồ chiến dịch, Sức khỏe gửi. Nhãn «dữ liệu mẫu/live». Giao diện tiếng Anh+Việt song ngữ riêng (`growth.js:87`). |
| **Người dùng / Hỗ trợ** | **CHƯA CÓ.** Không có màn tra cứu tài khoản, không có công cụ hỗ trợ. (Bảng `nilp-Admin-Event` có «công cụ kiểm tra tài khoản» nhưng chưa dựng.) |
| **Giá, Nil, Thu chi** | **CHƯA CÓ MÃ.** Đã thiết kế và Owner duyệt 05/12 (`nilp-Admin-Price`, `nilp-Admin-Finance`, `SCREEN_CONTRACTS.json`, `code: []`). Đặc tả: `docs/NIL_ADMIN_PRICING_FINANCE_2026-12-05.vi.md`. |
| **Chế độ gói** (`all_premium`/`new_account_trial`/`free`, `premiumOnSale`, hạn mức Hội đồng/Chat theo gói) | **CHƯA CÓ MÀN.** Chỉ là tệp `packages/agent-config/account-tier-policy.json` (hiện `mode: "all_premium"`, `premiumOnSale: false`). Đổi phải sửa mã và build lại. |
| Thông báo | Có quyền `notifications.dispatch` và hàm `notification-send-test`, **không có màn Admin**. |
| Giữ cuộc trò chuyện 30/90 ngày, Sổ ghi nhớ, thống kê bộ nhớ | **CHƯA CÓ** (tìm `retention`, `archived_at`, `last_message_at`, `memory` trong `apps/admin/*.js`: không có màn nào; cột/bảng cũng chưa có theo audit 10/12 mục 4). |
| Đọc khuôn mặt | Bị hoãn; chỉ xuất hiện như một dòng «chưa phát hành model» (`app.js:1450`). |

---

## 4. Trường chết / không người tiêu thụ (đã xác minh bằng mã)

Quy tắc dự án: «Mỗi field phải có consumer… chưa dùng thì hiện rõ preview/read-only» (`docs/TAROT_ASTROLOGY_CONTENT_ADMIN_REVIEW_2026-10-14.vi.md:127`).

| # | Trường (màn) | Bằng chứng | Giao diện đã nói thật chưa? |
|---|---|---|---|
| 1 | Câu «hết lượt», «tạm nghỉ» (Tính năng AI) | `feature-config.ts:22` «Stored only»; không hàm nào đọc | **Có** (`ai-features.js:185`) |
| 2 | `quota_group` (Tính năng AI) | `feature-config.ts:14` | Có (`ai-features.js:169`) |
| 3 | «Trần chi phí mỗi lượt» (Tính năng AI) | **Ngược lại:** có người dùng thật (`model-router.ts:417,829-834`) nhưng Admin ghi «chưa áp dụng» và không có ô nhập | **Sai chữ** (`ai-features.js:170`) |
| 4 | **Nil thưởng Premium mỗi ngày** (Sự kiện mở quyền) | Chỉ có trong `20261206090000_access_events.sql`; không hàm/app đọc | **Không**; ô nhập trông như có tác dụng (`access-events.js:545`) |
| 5 | Mẫu Hội đồng: `flow`, `situation_tags`, `purpose`, `role` trong roster | `ai-council/index.ts:274-276` không chọn; `parseRosterSlugs` chỉ lấy `slug` (`:240-249`) | Không (nhãn «xem trước» chung) |
| 6 | Cấu hình Hội đồng: `context_policy`, `turn_policy`, `safety_boundaries`, `runtime_config`, `max_transcript_turns` | `ai-council/index.ts:261-264` chỉ chọn 4 cột | Không |
| 7 | **Ô «Prompt người dẫn»** (Nội dung > Người dẫn) | Runtime không chọn cột này (`persona-prompt-assembler.ts:272`) | **Không** |
| 8 | Chế độ họp / tổng hợp của mẫu Hội đồng | Mô hình thấy chữ nhưng **không có luật khóa ép theo chế độ** (audit 10/12 mục 1.4) | Một phần |
| 9 | «Vòng cải thiện» (tab) | Màn trống «not connected» (`app.js:1411-1423`) | Có (tự nhận) |
| 10 | «Minh họa cách ghép prompt» (Prompt người dẫn) | Tự ghi AI không đọc (`app.js:1952`) | Có |

---

## 5. Độ phủ thiết kế (canvas Artifact)

**Nguồn:** `docs/design/ARTIFACT_REGISTRY.json` (20 mục), `docs/design/SCREEN_CONTRACTS.json` (133 bảng, trong đó chỉ 7 bảng nhắc Admin), thư mục `docs/design/ux-analysis`, `docs/proposals/ADMIN_SCREENS_SPEC_2026-11-04.vi.md`, `docs/feature-plans/*.json` (trường `designReview`).

**Sự kiện quan trọng:**
- Cổng thiết kế bắt đầu 29/11; **mọi màn Admin dựng trước đó không có `designReview`** (kiểm: `ai-context-config`, `chat-knowledge-admin-tiers`, `model-campaigns`, `startup-gate`, `feature-access-switch`, `admin-a7-providers`, `admin-team-roles` đều `designReview: null`). Chỉ `access-events-2026-12-06.json` có `designReview` owner-approved.
- Sổ đăng ký chỉ có **một** mục thuần Admin cũ: `admin-redesign-2026-11-04` («Nilaza Admin mới», `https://claude.ai/artifact/JfSTk3fKJANL1T8Ptcxo9k`), trạng thái **`draft`**, «Admin shell and navigation», `approvedOn: null`. Nhưng `PLAN.md:84` ghi Owner đã chốt nhiều quyết định trên đó và A1–A7 dựng theo (19 artboard theo `ADMIN_SCREENS_SPEC_2026-11-04.vi.md:5`). **Nội dung từng artboard CHƯA KIỂM** (canvas ngoài repo).
- **Sổ đăng ký và hợp đồng màn đang lệch nhau:** `SCREEN_CONTRACTS.json` ghi bảng `nilp-Admin-Event` là «dựng trên nhánh … chưa gộp main», trong khi PR #164 đã gộp (commit `9766864`).

| Màn Admin | Có thiết kế? | Id / link | Ghi chú |
|---|---|---|---|
| Shell, menu trái | **Nháp** | `admin-redesign-2026-11-04` (draft) | Menu A2 «Owner duyệt 13/11» (`shell.js:20`) nhưng sổ đăng ký không ghi |
| Đăng nhập, Tổng quan, Người dẫn, Bộ bài, Văn bản trong app, Tính năng AI, 7 màn cấu hình theo tính năng, Nhà cung cấp, Prompt, Chạy thử, Phản hồi, Nhật ký AI, Lịch sử thao tác | **Nháp** (19 artboard 04/11, theo đặc tả) | cùng canvas `JfSTk3…` | Trạng thái `draft`; sau đó mã đi xa hơn bản vẽ (xem các dòng dưới) |
| Miễn phí / Premium theo tính năng | **Nháp, partial** | board `AdminFeatureAccess` (`SCREEN_CONTRACTS.json:108`) | Gap: app mới theo cho 1 tính năng |
| Model và chiến dịch | **Nháp, partial** | board `AdminModelCampaigns` (`:100`) | Thiếu cột «Mở báo cáo», thử mù |
| **Sự kiện mở quyền** | **Owner đã duyệt 06/12** | `nil-pricing-2026-12-05`, board `nilp-Admin-Event` | Đã có mã (tab); phần chưa dựng nêu ở 3.2 |
| **Giá và Nil** | **Owner đã duyệt 05/12** | board `nilp-Admin-Price` | **Chưa có mã** |
| **Thu chi** | **Owner đã duyệt 05/12** | board `nilp-Admin-Finance` | **Chưa có mã** |
| Gợi ý Người dẫn (GR3) | **Nháp, chưa Owner xem** | board `gf-Admin` (`SCREEN_CONTRACTS.json:202`) | Mục registry `guide-fit-2026-12-08` ghi `owner-approved` cho lô GR1 (app); **riêng `gf-Admin` hợp đồng ghi «chưa được Owner duyệt»** — cần Owner làm rõ |
| Dữ liệu gửi cho AI | **Không có bản vẽ** | chỉ đề xuất văn bản `docs/proposals/AI_CONTEXT_CONFIG_2026-11-14.vi.md` | Sơ đồ ống tự thiết kế trong mã |
| Hạng model người dẫn | **Không** | đề xuất `CHAT_KNOWLEDGE_CHARACTERS_2026-11-24.vi.md` | |
| Phiên bản app tối thiểu | **Không** | đề xuất `STARTUP_GATE_SERVER_CONTENT_2026-11-27.vi.md` | |
| Thành viên & quyền | **Không** (spec 04/11 §3.15 chỉ nhắc «bảng quyền») | | Owner yêu cầu 14/11 |
| Dòng thời gian chung | Một phần (artboard `Audit` 04/11) | | Có thêm tab «Thao tác AI» tách riêng |
| Hội đồng (Council Builder) | **Không** | Chỉ có bảng Hội đồng phía **app** (`Council` done, `CouncilLibrary` partial) | |
| Sơ đồ luồng / dữ liệu mẫu | **Không** | | |
| Công tắc AI (trang riêng), Vòng cải thiện | **Không** | | Nên xóa hoặc gộp |
| Tăng trưởng (8 tab) | **Không** | | Dựng từ tháng 9–10 |
| Nội dung: Hình ảnh | Một phần (`Deck`, `AppCopy` artboard) | | |
| Giữ cuộc trò chuyện, Sổ ghi nhớ, Hội đồng mẫu, Cổng chuỗi nhà cung cấp mới, Chế độ gói | **Không** (chưa có mã cũng chưa có bản vẽ) | | Mục 7 |

**Tóm lại:** đã có bản vẽ Owner duyệt: 3 (Sự kiện, Giá/Nil, Thu chi). Có bản nháp: khoảng 20 artboard cũ (chưa duyệt trong sổ). **Không có bản vẽ nào: 12 màn đang chạy hoặc đang cần** (Dữ liệu gửi cho AI, Hạng model, Phiên bản app tối thiểu, Thành viên, Hội đồng, hai sơ đồ, Công tắc AI, Vòng cải thiện, Tăng trưởng, Hình ảnh, và mọi nhu cầu mới).

---

## 6. Tính nhất quán: mẫu giao diện và chỗ lệch nhau

### 6.1 Mẫu dùng chung hiện có (nên giữ)

| Mẫu | Nơi dùng | Nhận xét |
|---|---|---|
| Lưu nháp → Xem lại & phát hành → hộp thoại có ghi chú 10–500 ký tự → nhật ký | `ai-features`, `feature-access`, `context-config`, `model-providers`, `model-campaigns`, `persona-model-tiers`, `prompt-versions`, `release-policy` | Khá đồng nhất về ý, **mỗi mô-đun tự cài lại một hộp thoại** (12 tệp, mỗi tệp một `role="dialog"`, đếm bằng `grep`) |
| Mã lỗi từ máy chủ → chữ Việt (`errorMessage`) | `ai-features.js:134`, các mô-đun khác | Cùng ý, cài riêng |
| Cổng đánh giá hai lớp trong hộp phát hành | `release-gate.js` dùng chung | Tốt |
| Báo thiếu migration bằng chữ rõ | mọi mô-đun (`MIGRATION_NOTE`) | Tốt cho Owner; nên thành một thành phần |
| «Phiên đã thay đổi» khi đổi tài khoản/máy chủ | `clear()` từng mô-đun | Cùng ý, cài riêng |
| Băng môi trường + đếm thay đổi chưa lưu | `env-band.js`, `unsaved-changes.js`, `shell.js` | Dùng chung thật sự |
| Phân quyền 3 trạng thái (Owner / biên tập chỉ nháp / chỉ xem) | `ai-features.js:192`, `feature-access.js`, `access-events.js` | Chữ khác nhau mỗi nơi |

### 6.2 Chỗ lệch cần đồng bộ một lần

| # | Vấn đề | Bằng chứng |
|---|---|---|
| 1 | **Nút Phát hành ở thanh trên không thống nhất:** AI Studio có nút chung ở đầu trang mà nhãn là «Lưu nháp trên trình duyệt này — chưa lên máy chủ» (`ai-studio.html:36`), còn các mô-đun có «Lưu nháp»/«Xem lại & phát hành» riêng. Hàm `publishActionForSurface` trả 6 giá trị (`none`, `councilBlocked`, `modelRoute`, `modelBlocked`, `astrologyPrompt`, `browserDraft`) (`app.js:1485-1491`). | Người dùng có thể bấm nút ở đầu trang tưởng là phát hành |
| 2 | **Nháp ở hai nơi:** nháp trên máy chủ (RPC) và nháp trình duyệt `localStorage` (`app.js:596-601`, `content.js:79`). Nhãn «nháp» không phân biệt. | |
| 3 | **Phiên bản/khôi phục bốn kiểu:** (a) Quay lại bản trước một cú bấm (`feature-access.js:319`); (b) «Khôi phục thành bản nháp» rồi phát hành (`prompt-versions.js:199`); (c) «Dùng làm nháp» (`persona-model-tiers.js:434`); (d) «Lịch sử» từng mục nội dung (`content.js:583`); và chuỗi model/Context/Tính năng AI/Nhà cung cấp **không có Quay lại** | |
| 4 | **Hai nhật ký thao tác:** «Lịch sử thao tác» chung (`timeline.js`) và «Thao tác AI» (`app.js:2866`); nhân đôi menu «Lịch sử thao tác» với hai route | `shell.js:48` |
| 5 | **Bốn nơi hiển thị phiên bản:** tab «Phiên bản» của AI Studio (chuỗi model + prompt Chiêm tinh), bảng «Tất cả prompt & phiên bản», bảng phiên bản trong từng mô-đun, «Lịch sử» nội dung | `app.js:2833-2864` |
| 6 | **Tên cùng một khái niệm khác nhau:** «Prompt người dẫn» (menu/tab AI Studio) = «Persona Studio» = «Prompt người dẫn» (ô trong Nội dung). «Hội đồng» (menu) = «Council Builder» (tab, `ai-studio.html:52`). «Chọn model» (tab) vs «Model chính & dự phòng» (menu, `shell.js:16`) vs «Nhà cung cấp & chuỗi model» vs «Nhà cung cấp & Model». «Chạy thử» (sidebar cũ) vs «Chạy thử & chấm điểm». «Phiên bản» vs «Tất cả prompt & phiên bản». «Công tắc AI» (không có trong menu). | `shell.js:11-19`, `ai-studio.html:23-29` |
| 7 | **Ba chỗ chỉnh model cho chat người dẫn:** Nhà cung cấp & Model (`persona_chat`), Hạng model người dẫn (hạng `standard` dùng tuyến đó; hạng khác ghi đè), tab «Chọn model» cũ (tự khóa khi có chuỗi). Chủ sở hữu của câu «model nào trả lời» không rõ ràng. | `persona-model-tiers.json`, `app.js:1488` |
| 8 | **Bốn chỗ nói về prompt người dẫn:** Nội dung > Người dẫn («Prompt người dẫn», trường chết), AI Studio > Prompt người dẫn (`prompt_versions`, thật), Persona Studio minh họa (AI không đọc), Hội đồng (không dùng lớp nào). | mục 4 |
| 9 | **Trang đặt sai chỗ:** «Phiên bản app tối thiểu» trong «Miễn phí / Premium»; «Sự kiện mở quyền» cũng trong trang Free/Premium nhưng là tab riêng; Context nằm cạnh Hạn mức dưới «Tính năng AI» chứ không gần Prompt. | `app.js:1319` |
| 10 | **Năm hệ giao diện:** `styles.css` (AI Studio, `.button`/`.code-card`/`.pill`), `overview.css` (Tổng quan, Thành viên, Lịch sử), `content.css`, `growth.css`, `shell.css` — mỗi tệp tự khai báo màu và lớp riêng; chỉ **chế độ tối**. Bảng thiết kế hệ thống chung duyệt 03/12 có cả sáng và tối (`ARTIFACT_REGISTRY.json` mục `designSystem`); bảng `nilp-Admin-Event` đã vẽ «theme sáng». **CHƯA KIỂM** Admin hiện có hỗ trợ sáng hay không (chỉ thấy `color-scheme: dark`). | `styles.css:3-4`, `overview.css:4`, `content.css:1`, `growth.css:3` |
| 11 | **Chữ trộn Việt–Anh:** Council Builder, Nội dung, trình soạn Chiêm tinh, Tăng trưởng, Nhật ký AI; nhãn trạng thái «Strict/Medium/GPT-4o/Schema v3» trong dải trạng thái trên cùng (`ai-studio.html:46-48`) là **giá trị mẫu cố định**. | `app.js:2001-2140`, `content.js:649` |
| 12 | **Chip trạng thái ba kiểu:** `.pill`, `.risk-chip`, `.status` (+ màu) ở các mô-đun khác nhau; Nội dung dùng `draft/review/active/archived`, mô-đun AI dùng `draft/active/archived`, Sự kiện dùng `upcoming/running/ended/cancelled`. | grep |
| 13 | **Bảng và biểu mẫu:** `config-table` + `config-field` (AI), `form-grid`+`field()` (Nội dung), `overview.css` bảng riêng (Thành viên), bảng ngang trong Growth. | |
| 14 | **Trạng thái rỗng/lỗi/đang tải:** mô-đun AI dùng chuỗi `idle/loading/ok/missing/error` chuẩn (`model-providers.js`, `feature-access.js`), nhưng Nội dung, Tăng trưởng, Tổng quan mỗi nơi một kiểu; Nội dung có tiếng Anh. | |
| 15 | **Màn khóa/chỉ xem khác chữ:** «Chỉ Owner phát hành» (`ai-features.js:192`), «Bạn chỉ có quyền xem…» (`feature-access.js:394`), «Council publishing is disabled…» (`app.js:1435`), «Tính năng này đang chạy chuỗi…» (`app.js:1442-1446`). | |
| 16 | **Thông báo «chưa áp dụng» lệch sự thật:** mục 4 dòng 3. | |
| 17 | **Đường vào trùng:** «Công tắc AI» (trang riêng) vs công tắc trong thẻ «Tính năng AI»; «Nhật ký AI» menu vs nút nhảy từ Phản hồi vào Trace (`app.js:1383-1390`). | |
| 18 | **Cùng nhà cung cấp, hai nhãn:** Gemini «(khóa trả phí)» và DeepSeek «(trực tiếp)» chỉ ở `model-providers.js:14`; trong `app.js` bản cũ nhãn khác (`providerCatalog`). **CHƯA KIỂM** từng nhãn. | |

---

## 7. Nhu cầu Admin mới (quyết định Owner 10/12/2026)

### 7a. Mẫu Hội đồng mặc định + «Áp dụng cho free» + danh sách người dẫn cố định + tối đa 3 người cho free + hạn mức theo gói

| Có hôm nay | Thiếu |
|---|---|
| Bảng `ai_council_config_versions` + `ai_council_template_versions` (cột `template_key, meeting_mode, max_guides, synthesis_mode, roster, output_contract`); `default_template_key` và `max_guides_per_turn` có người dùng thật (`ai-council/index.ts:261-310`). Hàm Admin `POST` tạo bản mới (`admin-ai-council-config/index.ts:138-185`) nhưng UI **khóa** (`app.js:1435`). Mẫu hiện nằm trong `packages/agent-config/ai-council.json` mà **app cũng đọc cùng tệp** (audit mục 2). Hạn mức/ngày và câu hỏi tiếp: `ai_feature_configs` (`ai-features.js`), một giá trị cho mọi người dùng. Gói truy cập mỗi người dẫn: `free / premium-preview / premium` ở Nội dung > Người dẫn (`content.js:654`). | (1) **Cột/tick «áp dụng cho free»** trên mẫu: **chưa có** ở cột, hàm hay UI. (2) **Kiểm Premium trong `ai-council`: chưa có** (không thấy `premium/entitle` — audit mục 2); `account-tier-policy.json` ở chế độ `all_premium` nên mọi người đã đăng nhập coi như Premium. (3) **Trần người dẫn:** DB `2–4`, mã `≤4`, Admin kẹp `2–4` — Owner muốn tối đa 5 cho gói khác/3 cho free → đổi ở **3 nơi**. (4) **Hạn mức theo gói:** chỉ một giá trị/tính năng, không có «Free 1/ngày, Premium n/ngày». (5) **Danh sách người dẫn cố định** của mẫu: có `roster` nhưng chỉ lấy `slug` và không kiểm quyền người dẫn. (6) Lệch giữa mẫu của app (tệp JSON) và mẫu máy chủ. |
| **Nơi nên đặt** | **Mục «Hội đồng»** (một mục menu riêng, thay cho tab Council Builder lẻ) với 3 tab: *Mẫu mặc định* (danh sách mẫu + tick «cho Free»), *Người dẫn* (prompt riêng Hội đồng, 7b), *Hạn mức theo gói*. Hạn mức theo gói nên **dùng chung** thành phần «Hạn mức theo gói» với mục Gói & quyền (không tạo ô riêng cho Hội đồng). |

### 7b. Prompt hệ thống theo từng người dẫn có phiên bản/phát hành/quay lại; prompt riêng cho từng người dẫn trong Hội đồng

| Có hôm nay | Thiếu |
|---|---|
| Prompt chung và prompt từng người dẫn cho **chat 1–1** đã có nháp/phát hành/khôi phục gián tiếp (`prompt-versions.js:138-208`); bản VI/EN bắt buộc đủ; cổng chạy thử. Một nhân vật = một prompt riêng (feature `persona_chat`). Hội đồng chỉ dùng **một** prompt chung `ai_council` và **không** dùng lớp người dẫn (`ai-council/index.ts:431,464`). | (1) Feature mới `ai_council_guide` và `ai_council_synthesis` — **cần migration** vì ràng buộc kiểm feature (`20260626000000_ai_council_contract.sql:5-7`). (2) **Quay lại một cú bấm** cho prompt (hiện phải khôi phục → nháp → phát hành); mô-đun `feature-access.js` đã có mẫu. (3) Gói phương pháp và hồ sơ tri thức sách **không sửa được** (`persona-prompt-assembler.ts:56-107,132-142`). (4) Bộ câu chấm riêng cho Hội đồng. |
| **Nơi nên đặt** | **«Người dẫn → Prompt & phiên bản»** làm tab của chính màn **Người dẫn** (cạnh hồ sơ, gói truy cập, hạng model) thay vì 3 chỗ như hôm nay; Hội đồng dùng **cùng danh sách** với bộ chọn «Dùng trong: Chat 1–1 / Hội đồng / Tổng hợp». |

### 7c. Cấu hình biến ngữ cảnh theo luồng chạy (sơ đồ «mindmap»)

| Có hôm nay | Thiếu / việc để sơ đồ phản ánh và điều khiển cấu hình thật |
|---|---|
| Sơ đồ ống trong «Dữ liệu gửi cho AI» **đã đọc/ghi** cấu hình khối (bật/tắt/thu nhỏ) cho 3 tính năng (`context-config.js:556-600`). «Sơ đồ luồng» là hằng số trong mã (`workflow-catalog.js:1`) và **đã sai** ở Hội đồng. «Sơ đồ dữ liệu mẫu» chỉ xem trước. Quy tắc cứng: chỉ khối có tên trong JSON mới tồn tại; chỉ được gửi ÍT hơn mã (`context-config.js:6-9`). | (1) **Một mô hình dữ liệu duy nhất** «luồng đang chạy» mỗi tính năng, ghép từ: `ai_feature_configs`, `ai_context_configs`, `prompt_versions` (đang chạy), `model_route_versions`/`steps`, `ai_providers`+health, hạng model, mẫu Hội đồng, quyền Free/Premium. Cần một RPC chỉ đọc kiểu `get_effective_ai_flow(feature)` trả bản ghép này; **chưa có**. (2) Mỗi nút sơ đồ phải **mở đúng màn cấu hình** (nút ngữ cảnh → khối dữ liệu; nút prompt → phiên bản; nút model → chuỗi). (3) **Thêm biến mới** bị cấm chủ ý; muốn khối `memory` (Sổ ghi nhớ) phải thêm ở **3 nơi** (JSON `ai-context-blocks.json`, SQL `nilaza_private.ai_context_block_spec`, `context-config.js`) + rà quyền riêng tư (audit mục 1.5). Đề xuất: Admin chỉ **bật/tắt/thu nhỏ** biến có trong «sổ biến» (đúng nghĩa hôm nay), Owner/đội kỹ thuật thêm biến mới qua PR. (4) Khối ngữ cảnh người dùng phải nằm **sau** điểm đệm prompt (hiện `[Allowed User Context]` đứng trước `[Output Contract]`, `persona-prompt-assembler.ts:358-366`). (5) Sơ đồ chỉ cho phép sửa nút **nào có người dùng thật**. |
| **Nơi nên đặt** | **«Luồng chạy»** (mục menu riêng) thành màn trung tâm của AI: mỗi tính năng một sơ đồ; bấm nút → mở panel cấu hình ngay bên cạnh (không rời trang). Thay thế cả «Sơ đồ luồng», «Sơ đồ dữ liệu mẫu» và «Dữ liệu gửi cho AI». |

### 7d. Cổng nhà cung cấp: chuỗi dự phòng (nhà cung cấp + model mỗi bước), sức khỏe, cầu dao

**Đã kiểm trực tiếp trong mã (không dựa vào audit):**

| Câu hỏi | Kết luận | Bằng chứng |
|---|---|---|
| Hai định dạng nào biểu diễn bước? | (a) **Cũ:** các cột `primary_provider/primary_model/fallback_provider/fallback_model` (tối đa 2 bước); (b) **Chuỗi:** cột `steps jsonb` 1–4 bước. Khi có `steps`, cột cũ **phải bằng** bước 1–2 (để router cũ chạy được). Hàng không có `steps` chạy theo cột cũ. | `20261113140000_model_route_steps.sql:1-5,152-163`; `model-route-steps.ts:19-22`; `model-providers.js:121-136` |
| Cùng nhà cung cấp, khác model có được không? | **Được ở cả ba lớp.** UI không kiểm trùng (`model-providers.js:138-166`); SQL `model_route_steps_valid` chỉ kiểm từng bước, không kiểm duy nhất (`:16-57`); `parseRouteSteps` không kiểm trùng (`model-route-steps.ts:19-47`). Mã mặc định **tự dùng** OpenRouter hai lần (`model-router.ts:99-108,172-173,193-194`) và tuyến sống `persona_chat`/`ai_council` cũng là OpenRouter→OpenRouter (dữ kiện đã biết). | như trên |
| Cùng nhà cung cấp, cùng model hai lần? | Cũng không bị chặn ở UI/SQL/runtime (vô ích nhưng hợp lệ). Nên chặn bằng cảnh báo. | như trên |
| Giới hạn | Tối đa **4 bước** (`MAX_STEPS`, `MAX_ROUTE_STEPS=4`); model chỉ chọn trong **danh mục cố định** trong mã giao diện (`model-providers.js:25-35`; một model ngoài danh mục chỉ giữ nguyên nếu đang chạy, `:149-151`); mỗi bước chờ 1–140 giây; tổng ≤140 giây (`:159,176-179`); token 64–8192; nhiệt độ 0–2. API quyết định chỉ cho `reader_router`. | `model-providers.js:13,138-170`; `20261113140000:36-47` |
| Điều gì khiến nhảy bước? | Lỗi tạm thời, 429, 402, 401/403, 404, vượt ngữ cảnh, và định dạng đầu ra hỏng (1 lần) (audit 10/12 mục 3.2). Bước bị bỏ qua nếu nhà cung cấp tắt, thiếu khóa, không được nhận loại dữ liệu, **cầu dao mở**, hết hạn, vượt trần chi phí. | audit; `model-router.ts` ~`:819-995` |
| Cầu dao tính theo gì? | Theo **nhà cung cấp**, không theo model: bảng `ai_provider_health` có khóa `provider` (`provider-registry.ts:143`). Hệ quả: hai bước cùng OpenRouter **cùng bị bỏ khi cầu dao OpenRouter mở**; chuỗi «OpenRouter model A → OpenRouter model B» **không bảo vệ** trước sự cố nhà cung cấp; muốn dự phòng thật phải có một bước ở nhà cung cấp khác. Giao diện không cảnh báo điều này. | `provider-registry.ts:143,187-196` |
| Có hiển thị sức khỏe/cầu dao không? | **Có** ở bảng nhà cung cấp: bật/tắt, khóa đã cấu hình, lượt/lỗi 24 giờ, cầu dao (Đóng / Mở tới …), kết quả kiểm khóa gần nhất (`model-providers.js:203-221`). **Không có:** sức khỏe theo model, kiểm chủ động theo lịch, cảnh báo ra ngoài (audit mục 3.3). |
| Ba nơi sửa chuỗi | `model-providers.js` (chuỗi tính năng), `persona-model-tiers.js` (chuỗi theo hạng, tối đa 4 bước, `persona-model-tiers.js:30`), `model-campaigns.js` (chuỗi theo biến thể). Cùng một khái niệm «chuỗi bước» nhưng **ba trình soạn khác nhau**. | |
| Chưa kiểm | Tuyến sống có cột `steps` khác `null` hay chỉ cột cũ — **CHƯA KIỂM** (cần SQL; chỉ đọc cũng cần Owner duyệt). Nếu chỉ cột cũ, tab «Chọn model» cũ vẫn dùng được và bảng «Nhà cung cấp & Model» dựng bước từ cột cũ (`stepsFromRoute`, `model-providers.js:121-136`). |
| **Nơi nên đặt** | **«Nhà cung cấp & Model»**: tab *Nhà cung cấp & sức khỏe*, tab *Chuỗi theo tính năng*. Chuỗi theo hạng người dẫn và theo biến thể chiến dịch **dùng cùng trình soạn chuỗi**, chỉ khác phạm vi. Thêm một dòng cảnh báo «hai bước cùng nhà cung cấp không dự phòng sự cố nhà cung cấp». |

### 7e. Giữ cuộc trò chuyện: 30 ngày hoạt động, lưu trữ tới ngày 90, rồi xóa cùng bộ nhớ; có báo cáo chạy thử (dry-run) và nhật ký

| Có hôm nay | Thiếu |
|---|---|
| Chỉ `chat_sessions.status in ('active','archived','deleted')` (`202606120001_mvp_schema.sql:149-157`). Việc nền xóa **vết AI** quá hạn có sẵn (`20260926152118_ai_studio_operations.sql:310-333`, chỉ chạy nếu có pg_cron). **Không có màn Admin nào** về giữ dữ liệu (đã tìm trong `apps/admin`). | Toàn bộ: cột `last_message_at`/`archived_at`; hàm quét; lịch chạy (pg_cron **CHƯA KIỂM** đã bật trên Singapore); khóa quyền ghi cột; **báo cáo chạy thử** (đếm phiên sẽ chuyển lưu trữ/xóa, không đụng dữ liệu); bước xóa mềm tuỳ chọn; ngưỡng cấu hình (30/90) có phát hành + nhật ký; trạng thái lần chạy gần nhất. Mọi thay đổi cần Owner duyệt SQL/cài đặt (audit 10/12 mục 4.4). |
| **Nơi nên đặt** | Mục **«Dữ liệu & quyền riêng tư»** (mục menu mới, 8) với màn *Giữ dữ liệu*: ba ô số (ngày hoạt động, ngày lưu trữ, bật/tắt xóa thật), nút **«Chạy thử (không xóa gì)»** hiện báo cáo, lịch sử các lần chạy, nhật ký. Dùng thành phần **Báo cáo chạy thử** và **Thanh phát hành** chung. |

### 7f. «Sổ ghi nhớ» (bộ nhớ cấp tài khoản): Admin chỉ thấy số liệu tổng hợp, không bao giờ thấy nội dung thô

| Có hôm nay | Thiếu |
|---|---|
| Không có bảng bộ nhớ nào (`user_memory`, `memory_summary`: không tìm thấy trong migrations/functions, audit mục 2); Admin cũng không có màn nào. RLS hiện cho `is_admin()` đọc `chat_messages` (`202606120001_mvp_schema.sql:384-388`) — **CHƯA KIỂM** bản hiện hành sau các migration phân quyền; phải làm rõ trước khi hứa «Admin không đọc». | Bảng + RPC **chỉ trả số liệu tổng hợp** (số tài khoản bật, số mục trung bình, tỷ lệ xóa, số lần dùng trong prompt, kích thước khối bộ nhớ gửi cho model, kích thước tóm tắt) — **không có đường nào trả nội dung**; công tắc toàn cục; trần số mục; khối ngữ cảnh `memory` trong sổ biến (7c). Hạn của Sổ ghi nhớ chờ Owner (audit mục 4.6). |
| **Nơi nên đặt** | Cùng mục **«Dữ liệu & quyền riêng tư»**, tab *Sổ ghi nhớ*: công tắc, trần, bảng số liệu tổng hợp; **thiết kế phải thể hiện rõ «không có nút xem nội dung»**. |

### 7g. Bỏ trần cứng độ dài câu trả lời (chất lượng quan trọng hơn độ dài)

Nơi độ dài đang bị giới hạn (đã kiểm):

| Tầng | Giá trị | Nơi đặt | Admin sửa được? |
|---|---|---|---|
| Token trả lời tối đa trong mã mặc định | **2000** cho 6 tuyến mặc định; 600–4000 ở các chuỗi bước mặc định | `model-router.ts:78,92,106,120,138,152`; `:172-236` | Qua chuỗi model (bước: 64–8192, `model-providers.js:160`) |
| Cột `max_output_tokens` của `model_route_versions` (sống: `persona_chat` và `ai_council` = **2000**, dữ kiện đã biết) | 2000 | DB; kiểm 64–8192 (`20261113140000:36-47`) | Có, nhưng chỉ khi phát hành tuyến mới |
| Hạng model người dẫn | **256–16000** (`deep_knowledge` mặc định 8000) | `persona-model-tiers.json:8,40`, `persona-model-tiers.js:16` | Có |
| Suy luận ẩn tính vào cùng trần | Giao diện chặn phát hành nếu chỉ còn <512 token cho câu trả lời | `app.js:1452-1472` (`minimumAnswerTokens = 512`) | Có (bản 1+1 cũ); chuỗi mới: `model-providers.js:152` |
| Quy tắc độ dài trong prompt | «một câu trả lời **ngắn gọn**» (prompt dự phòng, `persona-prompt-assembler.ts:188`); «giữ câu trả lời ngắn» (kỹ năng dự phòng, `:222`); hợp đồng `CONCISE_OUTPUT_CONTRACT` «one concise guide reply» (`:149`, dùng `:365`); hợp đồng `knowledge` «mặc định **150 đến 300 từ**… thay cho mọi gợi ý ngắn gọn» (`:153`). | Mã, **lớp hợp đồng đầu ra khóa** | **Không**: Admin chỉ sửa được lớp 1–2 (prompt chung, kỹ năng người dẫn); lớp hợp đồng (lớp 4) chỉ qua Git (`persona-prompt-assembler.ts:358-366`, audit 1.3). Phong cách `concise/knowledge` chọn theo hạng model. |
| Giới hạn ở Hội đồng | Mỗi người dẫn một luồng (kiến trúc mới); trần token theo tuyến `ai_council`; mỗi mục gợi ý hỏi tiếp tối đa 4 (`council-contract.ts:175,221`) | mã | Một phần |

Admin cần phơi bày thay cho «trần độ dài» (đề xuất, **chờ Owner**):
1. **«Độ dài trả lời» như chính sách có phiên bản**, không phải số token: lựa chọn «theo câu hỏi — tự nhiên» (mặc định), «gọn», «sâu»; viết thành **hợp đồng đầu ra có phiên bản** (hiện là hằng số mã).
2. **Số token tối đa chuyển tên thành «Trần an toàn chi phí»** với giải thích «trả lời bị cắt nếu vượt»; hiển thị **tỷ lệ bị cắt** (`finish_reason=length`) và **độ dài trung bình/phân vị** từ vết — **CHƯA KIỂM** vết có lưu `finish_reason` và số token hay không.
3. **Cảnh báo suy luận ăn token** (đã có logic ở bản cũ; chuyển sang trình soạn chuỗi).
4. **Chất lượng đo bằng bộ câu mẫu** (đã có `ai-evals.js`) thay vì giới hạn độ dài: thêm tiêu chí «bị cắt giữa câu» và «lạc đề dài dòng».
5. **Tách «trần dự phòng khi nhảy bước»** (nhà cung cấp dự phòng thường rẻ/ngắn) khỏi trần bước chính.

---

## 8. Đề xuất khung thông tin MỘT LƯỢT (menu mới)

**Nguyên tắc:** mỗi khái niệm chỉ có **một chỗ sửa**; mọi màn cấu hình dùng cùng thanh phát hành; phân biệt «Cấu hình» (sửa được, có vòng đời) với «Quan sát» (chỉ đọc). Giữ tên tiếng Việt, đồng nhất «Phát hành», «Bản nháp», «Phiên bản».

| # | Mục menu | Tab con | Hấp thụ từ hiện tại | Ghi chú |
|---|---|---|---|---|
| 1 | **Tổng quan** | — | Tổng quan, Hướng dẫn Owner | Thêm thẻ: số bản «Chưa chấm», cầu dao đang mở, lần chạy giữ dữ liệu gần nhất |
| 2 | **Người dẫn** | Hồ sơ · Gói truy cập & hạng model · **Prompt & phiên bản** (chat 1–1, Hội đồng, tổng hợp) · Câu gợi ý | Nội dung > Người dẫn, Prompt người dẫn, Hạng model người dẫn, Persona Studio | **Một** nơi cho người dẫn; bỏ ô «Prompt người dẫn» ở Nội dung và phần minh họa |
| 3 | **Nội dung** | Bộ bài · 78 lá · Hình ảnh · Văn bản trong app | Nội dung (trừ Người dẫn) | Giữ quy trình từng mục |
| 4 | **AI** | **Luồng chạy** (sơ đồ trung tâm) · Tính năng & hạn mức · Dữ liệu gửi cho AI · Prompt chung & phiên bản · Nhà cung cấp & chuỗi model · Model & chiến dịch · Chạy thử & chấm điểm | Tính năng AI, Dữ liệu gửi cho AI, Luồng xử lý, Nhà cung cấp & Model, Model và chiến dịch, Prompt & phiên bản, Chạy thử, Công tắc AI | Hợp nhất công tắc vào «Tính năng & hạn mức»; bỏ «Vòng cải thiện» và «Chọn model» cũ |
| 5 | **Hội đồng** | Mẫu mặc định · Người dẫn & prompt · Hạn mức theo gói | Council Builder | Mở lại phát hành khi backend xong (CAS + giao dịch) |
| 6 | **Gói & quyền lợi** | Miễn phí / Premium theo tính năng · Chế độ gói & hạn mức theo gói · Sự kiện mở quyền · Giá & Nil · Thu chi · Phiên bản app tối thiểu | Miễn phí/Premium, Sự kiện, Phiên bản app, (mới) Giá/Nil/Thu chi, chế độ gói | Giá/Nil/Thu chi đã duyệt thiết kế 05/12 |
| 7 | **Vận hành** | Phản hồi người dùng · Nhật ký AI · **Lịch sử thao tác** (một nhật ký, lọc AI/Nội dung/Vai trò) · Thành viên & quyền | Phản hồi, Nhật ký AI, Lịch sử thao tác chung + Thao tác AI, Thành viên | Hợp nhất hai nhật ký |
| 8 | **Dữ liệu & quyền riêng tư** | Giữ cuộc trò chuyện (dry-run) · Sổ ghi nhớ (số liệu) | (mới) | Chỉ Owner; **không có màn xem nội dung** |
| 9 | **Tăng trưởng** | giữ nguyên | Tăng trưởng | Không thuộc đợt đồng bộ này; vẫn cần thống nhất giao diện |

(9 mục, trong đó 5 hoàn toàn thay thế mục cũ; số tab dưới «AI» giảm từ 14 xuống 7; bỏ 3 màn trùng.)

---

## 9. Thành phần dùng chung cần định nghĩa **một lần**

| # | Thành phần | Thay cho | Nội dung cần chốt |
|---|---|---|---|
| 1 | **Thanh phát hành** (publish bar) | nút «Lưu nháp trên trình duyệt này» ở `ai-studio.html:36` và 12 hộp thoại riêng | Trạng thái: Chưa có nháp / Có nháp chưa lưu / Nháp trên máy chủ / Đang chạy; nút Lưu nháp, Xem lại & phát hành; ô ghi chú 10–500; môi trường; cổng chạy thử; chữ khi vai biên tập/chỉ xem |
| 2 | **Danh sách phiên bản + quay lại một cú bấm** | 4 kiểu hiện nay (6.2 #3) | Hàng phiên bản (số, ngày, người, ghi chú, nhãn «Chưa chấm»), so sánh với bản đang chạy, nút Quay lại tạo bản mới |
| 3 | **Chip trạng thái** | `.pill/.risk-chip/.status` | Bộ giá trị chung: Nháp · Chờ xem lại · Đang chạy · Đã lưu trữ · Lên lịch · Đang diễn ra · Đã kết thúc; kèm màu và biểu tượng (không chỉ dựa vào màu) |
| 4 | **Trạng thái khóa / chỉ xem / thiếu migration** | chữ riêng mỗi nơi | Ba mẫu: «Chỉ Owner phát hành», «Bạn chỉ có quyền xem», «Máy chủ chưa có … (cần Owner áp dụng)»; thêm «Bị khóa có chủ đích» (Hội đồng) |
| 5 | **Báo cáo chạy thử (dry-run)** | (mới) | Số đếm «sẽ đổi», danh sách mẫu (ẩn nội dung), cảnh báo, nút xác nhận chạy thật; dùng cho giữ dữ liệu, xóa, kết thúc sớm sự kiện |
| 6 | **Vệt thao tác (audit trail) nhúng** | hai nhật ký thao tác | Mỗi màn có «Lịch sử màn này» lọc từ cùng nguồn |
| 7 | **Trình soạn chuỗi bước** | 3 trình soạn chuỗi | Bước = nhà cung cấp + model + thông số, thêm/xóa/sắp xếp, cảnh báo trùng/không có nhà cung cấp khác, sức khỏe từng bước |
| 8 | **Khung màn cấu hình** | 5 hệ CSS | Một hệ token (theo Design System 03/12, tối + sáng), một bảng, một ô nhập, một trạng thái rỗng/tải/lỗi; chữ hoàn toàn tiếng Việt |
| (+) | **Hộp thoại xác nhận** (lý do 10–500, hậu quả, hoàn tác được/không) | `team.js`, `access-events.js`, … | Nói rõ «hoàn tác được hay không» (mẫu có trong thiết kế Sự kiện) |
| (+) | **Ô số liệu tổng hợp** (chỉ đếm) | Tổng quan, Sổ ghi nhớ | Nhãn nguồn số liệu (thật/mẫu/chưa có), luôn không có nội dung thô |

---

## 10. Thứ tự thiết kế (xếp theo «chặn việc viết mã mới»)

| Hạng | Màn / bộ phận | Vì sao trước | Chặn việc gì | Cần Owner quyết trước |
|---|---|---|---|---|
| 1 | **Khung chung**: menu mới (mục 8) + thanh phát hành + danh sách phiên bản + chip + trạng thái khóa (mục 9) | Mọi màn mới/ cũ dùng lại; gỡ bất đồng bộ | Tất cả màn bên dưới | Duyệt khung menu 9 mục |
| 2 | **Hội đồng**: Mẫu mặc định (tick «áp dụng cho free», tối đa 3 free), Người dẫn & prompt riêng Hội đồng, Hạn mức theo gói | Quyết định 10/12; hiện **khóa phát hành** và 3 giới hạn cứng | Backend mẫu Hội đồng, `ai_council_guide`, kiểm Premium | Chế độ gói (`all_premium`?), «free tối đa 3» có tính cả người dẫn miễn phí cố định? |
| 3 | **Luồng chạy** (sơ đồ cấu hình được) + sổ biến ngữ cảnh + khối `memory` | Hiện 3 sơ đồ rời rạc, một sai | RPC `get_effective_ai_flow`, thêm khối ngữ cảnh | Nghĩa «thêm biến»: Admin chỉ bật/tắt/thu nhỏ (khuyến nghị) hay thêm tay? |
| 4 | **Nhà cung cấp & chuỗi model** (trình soạn chuỗi chung, cảnh báo cầu dao theo nhà cung cấp, độ dài trả lời) | Mở lại 3 trình soạn chuỗi; bỏ trần độ dài | Gộp 3 trình soạn; chính sách độ dài | Có bỏ hợp đồng «ngắn gọn» khỏi mã? |
| 5 | **Người dẫn** (hợp nhất hồ sơ + prompt + hạng model) | Bỏ ô «Prompt người dẫn» gây hiểu nhầm | Prompt riêng Hội đồng | Gộp hạng model vào Người dẫn? |
| 6 | **Dữ liệu & quyền riêng tư**: Giữ cuộc trò chuyện (dry-run), Sổ ghi nhớ (chỉ số liệu) | Chưa có chỗ nào; ràng buộc SQL/cron/chính sách | Migration, job nền, chính sách quyền riêng tư | 4 câu của audit mục 4.6 |
| 7 | **Gói & quyền lợi**: chế độ gói + sắp xếp lại Free/Premium, Sự kiện (bổ sung kết quả), Giá & Nil, Thu chi | Giá/Nil/Thu chi **đã duyệt**, chưa có mã; ô «Nil thưởng» là trường chết | Lô ví Nil | Xếp thứ tự lô Nil/Thu chi |
| 8 | **Lịch sử thao tác** (hợp nhất hai nhật ký) | Dễ, giá trị cao | — | — |
| 9 | **Tổng quan / Vận hành / Tăng trưởng** đồng bộ lại theo khung chung | Cuối cùng; không chặn tính năng mới | — | — |

**Việc nhỏ nên làm cùng đợt thiết kế (không cần bản vẽ riêng):** sửa chữ «Trần chi phí… chưa áp dụng» (mục 4 dòng 3); thêm nhãn «chưa có người dùng» cho ô «Nil thưởng»; ẩn «Vòng cải thiện»; bỏ «Công tắc AI» (trang riêng).

---

## 11. Điều CHƯA KIỂM (tổng hợp)

- Nội dung từng artboard của canvas `JfSTk3fKJANL1T8Ptcxo9k` (19 màn 04/11): chỉ có đặc tả văn bản trong repo.
- Tuyến sống `persona_chat`/`ai_council` có cột `steps` hay chỉ cột cũ; số lượt bị cắt vì trần token (cần SQL/vết, chưa chạy).
- Admin có chế độ sáng hay không; từng nhãn nhà cung cấp ở bản 1+1 cũ.
- Đường phát hành từ trang Nội dung xuống bảng `personas`; bản `ai-council` đang chạy trên Singapore đã đọc `prompt_versions` chưa.
- pg_cron đã bật trên Singapore chưa; chính sách `is_admin()` đọc `chat_messages` sau các migration phân quyền; vết AI có `finish_reason`.
- Không chạy giao diện Admin trên trình duyệt trong lần kiểm kê này: mọi mô tả giao diện lấy từ **mã nguồn** (chưa xem màn thật).
