# Hội đồng nhiều người dẫn — kiểm toán Admin, nhà cung cấp mô hình và lưu trữ (10/12/2026)

**Loại tài liệu:** kiểm toán CHỈ ĐỌC. Không sửa mã, không chạy SQL, không deploy, không đọc `.env` hay giá trị khóa, không gọi mô hình thật.
**Nguồn:** `D:/nilaza_clean_staging/repo` ở `origin/main` (commit `6482eea`, 09/12/2026). Đường dẫn dưới đây tính từ thư mục gốc của repo đó.
**Đọc kèm:** `docs/design/council/council-architecture-2026-12-07.vi.md` (kiến trúc mới đã đề xuất; tài liệu này không lặp lại).
**Nhãn:** **ĐÃ CÓ** = có mã chạy được và tôi đã đọc; **MỘT PHẦN** = có nhưng thiếu ý quan trọng; **CHƯA CÓ** = không thấy trong mã. **[ĐÃ KIỂM]** = đã đọc trực tiếp (kèm `tệp:dòng`). **[CHƯA KIỂM]** = chưa xác minh được (thường vì phụ thuộc dữ liệu hay môi trường thật).

## 0. Tóm tắt cho Owner (đọc phần này là đủ nếu bận)

1. **Admin đã có nền khá dày**, nhưng phần "luồng chạy theo mindmap" **chỉ để xem**, không chỉnh được gì. Hai sơ đồ (Sơ đồ luồng, Sơ đồ dữ liệu mẫu) là bản vẽ dựng sẵn trong mã, không đọc từ cấu hình thật.
2. **Prompt hệ thống từng nhân vật: ĐÃ sửa/phát hành được cho chat 1–1** (bảng `prompt_versions`, có nháp, ghi chú, cổng chấm điểm, khôi phục). **Hội đồng hiện không dùng** các prompt này (một prompt chung "đóng vai" tất cả). Phần "gói phương pháp" và "hồ sơ tri thức sách" của nhân vật **nằm cứng trong mã**, Admin không sửa được.
3. **Biến ngữ cảnh:** Admin chỉ **bật/tắt và thu nhỏ giới hạn** (tên gọi, mục tiêu, giọng, giờ, lịch sử). **Không thêm được biến mới** — đây là chủ ý an toàn của mã. Muốn "bộ nhớ ngữ cảnh" cho Hội đồng phải thêm một khối mới ở **3 nơi** (JSON, SQL, Admin JS).
4. **Hội đồng trong Admin:** có xem cấu hình đang chạy; **nút phát hành đang bị khóa** trong giao diện. Hàm backend ghi cấu hình có tồn tại nhưng thiếu kiểm tra xung đột và không có "áp dụng cho free". Hiện **không có kiểm Premium** trong `ai-council`; giới hạn cứng DB là 2–4 người dẫn (cần 5).
5. **Nhà cung cấp: nền tảng đã có nhiều hơn Owner có thể nghĩ.** Đã có 5 nhà cung cấp (OpenRouter, Anthropic, Gemini, OpenAI, DeepSeek), chuỗi tối đa 4 bước, tự nhảy bước khi lỗi, cầu dao ngắt (circuit breaker), Admin đổi thứ tự/bật tắt. **Còn thiếu:** kiểm sức khỏe chủ động theo lịch, bộ nối Anthropic chưa hiện chữ dần và chưa đệm prompt, chỉ OpenRouter hiện chữ dần; chưa kiểm khóa thật của nhà cung cấp nào ngoài OpenRouter.
6. **Lưu trữ 30/90 ngày: CHƯA CÓ.** Không có cột "tin nhắn cuối", không có việc nền dọn dữ liệu cuộc hội thoại. `chat_sessions` đã có trạng thái `active/archived/deleted` nên thêm 30/90 ngày là việc **vừa**, nhưng cần migration + một job + sửa Hội đồng để mỗi câu hỏi tiếp không tạo phiên mới.
7. **Mâu thuẫn cần Owner quyết:** xóa bộ nhớ theo cuộc hội thoại sẽ khiến AI "quên" người dùng đã vắng mặt hơn 90 ngày. Đề xuất dung hòa ở mục 4.6 (đánh dấu rõ **ĐỀ XUẤT — CHỜ OWNER**).

---

## 1. Admin (apps/admin)

### 1.1 "Mindmap" / sơ đồ luồng — **MỘT PHẦN (chỉ xem)**

Có **hai** thứ có thể là "mindmap" Owner nhắc tới. Cả hai đều **chỉ đọc**.

| Thứ | Ở đâu | Vẽ luồng nào | Lấy dữ liệu từ đâu | Sửa được không |
|---|---|---|---|---|
| **Sơ đồ luồng** (tab "payload", mở mặc định ở mục "Luồng xử lý") | Tab tại `apps/admin/ai-studio.html:52`; bộ vẽ `apps/admin/workflow-view.js`; dữ liệu `apps/admin/workflow-catalog.js` | Mỗi tính năng AI một đồ thị nút–cạnh: Tarot, Oracle, Chat người dẫn, **Council** (`workflow-catalog.js:116-138`), Daily, Chiêm tinh, Thông báo, v.v. Nút có đầu vào/đầu ra/quyền riêng tư; cạnh có điều kiện và ánh xạ trường | **Viết cứng trong mã**, ghi rõ "Reviewed, immutable display metadata" (`workflow-catalog.js:1`). Chỉ phần "đã ghi nhận" lấy từ vết `ai_trace` (span) ở `workflow-view.js:19-22`, và chính trang này ghi "writer origin unverified" | **Không.** Văn bản trên trang: "This source graph cannot run, edit or publish" (`workflow-view.js:67`); ô trạng thái "Luồng xử lý — Chỉ xem" (`ai-studio.html:46`) |
| **Sơ đồ dữ liệu mẫu** (tab "dataMindmap") | `apps/admin/app.js:2759-2813` (`renderDataMindmapDetail`) | 3 cột: Nguồn (hồ sơ, tin nhắn, dữ liệu tính năng) → Xem trước ngữ cảnh → Prompt hiệu lực → Model Router → Đầu ra (schema, phản hồi, vòng phản hồi) | Danh sách biến `@variable` lấy từ `enabledFields()` trong trình duyệt; dòng Model Router lấy `provider/model/fallback` của **bản nháp cục bộ** của trang. Trang tự ghi "Preview only. The runtime prompt is assembled in the backend" (`app.js:2784-2786`) | **Không** (xem trước) |

Phát hiện quan trọng:
- **Sơ đồ Council trong Admin đã lỗi thời so với mã.** Nút "Auth tùy cấu hình" và cạnh "Không user/config — vẫn generation" (`workflow-catalog.js:117-123`) mô tả bản cũ; mã hiện **bắt buộc đăng nhập** (`supabase/functions/ai-council/index.ts:392`, trả 401). Tiêu đề đồ thị "một lần sinh nhiều voice" cũng sẽ sai khi chuyển sang mỗi người dẫn một luồng. **Sơ đồ Council phải được viết lại cùng lô code**, không tự cập nhật theo cấu hình.
- Vì sơ đồ là hằng số trong mã, "chạy theo mindmap" (Owner mong muốn: Admin chỉnh trong sơ đồ rồi luồng thật đổi theo) **không có sẵn**. Cần một thiết kế mới: sơ đồ đọc từ cấu hình đã phát hành (mẫu Hội đồng + tuyến model + khối ngữ cảnh + prompt). Đây là việc **lớn** và phải qua cổng thiết kế (xem mục 5).

### 1.2 Trang AI Studio: sửa được gì — **ĐÃ CÓ phần lớn**

Thanh bên và tab: `ai-studio.html:23-29` (Tính năng AI, Luồng xử lý, Chạy thử, Phiên bản, Lịch sử thao tác, Phản hồi người dùng, Công tắc AI) và các tab chi tiết `ai-studio.html:52-54` (Sơ đồ luồng, Sơ đồ dữ liệu mẫu, Soạn prompt, **Prompt người dẫn**, **Hội đồng (Council Builder)**, Vòng cải thiện, **Chọn model**, Nhật ký AI, Kết quả chạy thử, Phiên bản, Lịch sử thao tác). Bản đồ trang → màn: `app.js:608`.

| Việc | Có không | Cách làm / nơi | Ghi chú |
|---|---|---|---|
| Prompt hệ thống chung từng tính năng (gồm `ai_council`) | **ĐÃ CÓ** | `apps/admin/prompt-versions.js:21-26` (danh sách); lưu nháp `save_prompt_draft` (`:354`), phát hành `publish_prompt_version` (`:414`), có ghi chú 10–500 ký tự (`:274`), kiểm băm SHA-256 (`:412-414`), cổng đánh giá và đường vòng có lý do (`:412`, `release-gate.js`) | Lớp an toàn/khủng hoảng và định dạng đầu ra **luôn ghép sau trong mã**, không sửa được (`prompt-versions.js:20`) |
| Prompt riêng **từng người dẫn** (chat 1–1) | **ĐÃ CÓ** | `prompt-versions.js:138-146` tạo một dòng "Prompt riêng — <tên người dẫn>" cho mỗi `personas.id` (`owner_type=persona`); chế độ tab "Prompt người dẫn" gọi `mountPromptVersions(..., {mode:"persona"})` (`app.js:1998`) | Tách bản VI/EN; thiếu một ngôn ngữ thì không phát hành được (mã lỗi `NZP02`, `prompt-versions.js:34`) |
| Phiên bản / khôi phục | **MỘT PHẦN** | Bản cũ thành `archived`; nút "Khôi phục thành bản nháp" (`prompt-versions.js:199-208`, `:375-386`) rồi phát hành lại | Không phải "một cú bấm quay lại"; phải đi lại quy trình phát hành. (Khác với `feature-access`, có `rollback_feature_access_config` một cú bấm, `feature-access.js:5-7`) |
| Tuyến model từng tính năng | **ĐÃ CÓ** | `model-providers.js` (chuỗi tối đa 4 bước, `MAX_STEPS=4`, `:19`), qua hàm `admin-model-router-config`; nháp → xem lại → phát hành với ghi chú | Mục 3 |
| Công tắc khẩn cấp từng tính năng | **ĐÃ CÓ** | `feature-switches.js`, `ai-features.js` | Hội đồng đọc ở `ai-council/index.ts:406` |
| Hạn mức, chờ tối đa, trần chi phí, câu hỏi tiếp | **ĐÃ CÓ** | `ai-features.js` (`ai_feature_configs`) | Xem bảng consumer ở 1.4 |
| Khối ngữ cảnh gửi cho model | **ĐÃ CÓ** (chỉ thu nhỏ) | `context-config.js` + `ai_context_configs` | 1.5 |
| Bộ chấm điểm / cổng phát hành | **ĐÃ CÓ** | `ai-evals.js`, `release-gate.js` | Có bộ câu mẫu; chưa có bộ riêng cho Hội đồng nhiều người dẫn |
| Thử A/B mô hình | **ĐÃ CÓ** | `model-campaigns.js`, hàm `admin-model-campaigns` | |
| Phản hồi người dùng, vết AI | **ĐÃ CÓ** | `feedback-inbox.js`, tab Nhật ký AI | |
| Bậc model theo người dẫn (chat 1–1) | **ĐÃ CÓ** | `persona-model-tiers.js` + `packages/agent-config/persona-model-tiers.json` | Chỉ áp cho chat 1–1; Hội đồng không dùng |
| Miễn phí/Premium cho tính năng phản chiếu | **ĐÃ CÓ cho nhóm khác** | `feature-access.js:1-27`: chỉ `editableFeatures` = `book_quote, boi_kieu, rune_draw, big_five, enneagram` (`:23`) | `ai_council` chỉ hiện **chỉ xem** (`packages/agent-config/feature-access.json:62`; chú thích "existing AI features are shown read-only", `feature-access.js:13-14`) |

### 1.3 System prompt từng nhân vật nằm ở đâu — **MỘT PHẦN**

Một nhân vật khi chat 1–1 được ghép từ **bốn lớp** (`supabase/functions/_shared/persona-prompt-assembler.ts:336-366`):

| Lớp | Nằm ở đâu | Admin sửa được? | Có versioning/rollback? |
|---|---|---|---|
| 1. Prompt chung tính năng (`persona_chat` global) | Bảng `prompt_versions` (đọc `:320`); thiếu thì chữ dự phòng trong mã (`:186-191`) | **Có** | Có (nháp, phát hành, lưu trữ, khôi phục thành nháp) |
| 2. "Persona skill" của nhân vật | Bảng `prompt_versions`, `owner_type=persona`, `owner_id=personas.id` (đọc `:323`); thiếu thì sinh từ cột `personas` (`fallbackPersonaSkill`, `:192-222`) | **Có** | Có |
| 3. Gói phương pháp (3 gói) **hoặc** hồ sơ tri thức sách | Gói phương pháp: hằng số trong mã (`:56-107`, chọn bằng `selectMethodPack`). Hồ sơ sách: tệp sinh `_shared/knowledge-briefs.generated.ts` từ `scripts/build-knowledge-briefs.mjs` (tra bằng `knowledgeBriefFor`, `:132-142`) | **Không** (Admin tự ghi: "gói phương pháp vẫn nằm trong mã (AI-13)", `app.js:1952`) | Chỉ qua Git |
| 4. Hợp đồng đầu ra, quy tắc dữ liệu người dùng | Mã (`:358-366`, `ai-user-context.ts:125`) | Không (khóa chủ ý) | Chỉ qua Git |

Hồ sơ nhân vật (`personas`: tên, mô tả, giọng, chủ đề, ghi chú minh bạch) sinh từ seed và gói nội dung (`apps/admin/content-model.mjs`, `scripts/generate-supabase-seed.mjs`). **[CHƯA KIỂM]** đường phát hành sửa nhân vật từ trang Nội dung xuống bảng `personas` trên Singapore.

**Hội đồng hiện không dùng lớp nào ở trên**: một hàm gọi mô hình một lần, `system = assembleCouncilSystem(prompt "ai_council")` (`ai-council/index.ts:431, 464`), nhân vật chỉ vào dưới dạng id/tên/vai (`:477-482`). Vì vậy **yêu cầu "system prompt từng nhân vật chỉnh được trong Admin" cho Hội đồng mới = CHƯA CÓ ở phía Hội đồng**, nhưng **phần chỉnh sửa/phát hành đã có sẵn** và có thể tái dùng (kiến trúc mới gọi lại `assemblePersonaPromptStack`).

Hai điều cần để tái dùng đúng ý Owner:
- **Chỉnh riêng cho Hội đồng?** Hiện một nhân vật chỉ có **một** prompt riêng (feature `persona_chat`). Nếu Owner muốn nhân vật nói **khác** trong Hội đồng (ví dụ ngắn hơn, biết có người khác trong phòng) thì cần thêm feature `ai_council_guide` (phải thêm vào danh sách feature hợp lệ của `prompt_versions`; ràng buộc kiểm tra feature trong DB ở `supabase/migrations/20260626000000_ai_council_contract.sql:5-7`) — **cần migration**.
- Prompt cho "Tổng hợp" cần feature riêng (`ai_council_synthesis`) tương tự.

### 1.4 Quy tắc "trường Admin sửa phải có người tiêu thụ thật" — kiểm từng trường liên quan Hội đồng

Quy tắc nằm ở `docs/TAROT_ASTROLOGY_CONTENT_ADMIN_REVIEW_2026-10-14.vi.md:127` ("Mỗi field phải có consumer và kiểm chứng. Field chưa được dùng hiện rõ preview/read-only").

| Trường Admin | Người tiêu thụ trong Edge Function | Kết luận |
|---|---|---|
| `ai_feature_configs.quota_daily` | `ai-council/index.ts:409-423` qua `configuredDailyLimit` | **Có consumer** |
| `follow_ups` (câu hỏi tiếp) | `ai-council/index.ts:411-413` | **Có consumer** |
| `deadline_ms` | `ai-council/index.ts:442` | **Có consumer** |
| `cost_cap_micro` | `_shared/model-router.ts:829-834` (đọc khi không truyền vào) | **Có consumer** |
| `copy.quotaExhausted`, `copy.paused` | Không thấy hàm nào đọc; `feature-config.ts:20-22` tự ghi "Stored only: the app keeps its own limit and resting messages"; tìm trong `supabase/functions` và `apps/mobile/src` không ra chỗ dùng | **KHÔNG có consumer** → vi phạm quy tắc, giao diện nên đánh dấu "chưa áp dụng" **[ĐÃ KIỂM bằng tìm kiếm; chưa kiểm hiển thị Admin]** |
| `quota_group` | `feature-config.ts:15` "Stored only" | Không có consumer |
| Prompt `ai_council` (`prompt_versions`) | `ai-council/index.ts:431` (`resolveGlobalPrompt`) | Có consumer trong mã. Admin còn ghi "chờ Owner deploy lại hàm" (`prompt-versions.js:24`, `pendingDeploy`). **[CHƯA KIỂM]** bản `ai-council` đang chạy trên Singapore đã đọc `prompt_versions` chưa (PLAN ghi `ai-council v2` deploy 11/11 và đợt Admin A5 deploy 14/11 nhưng không nêu rõ từng hàm) |
| Khối ngữ cảnh (`ai_context_configs`) | `ai-council/index.ts:435-437` (`contextPolicyFor`, `userDataPolicy`) | Có consumer |
| `ai_council_config_versions.default_template_key`, `max_guides_per_turn` | `ai-council/index.ts:251-310` | Có consumer |
| Mẫu: `meeting_mode`, `synthesis_mode`, `output_contract`, `roster` | `:290-303`; gửi nguyên mẫu cho mô hình như **dữ liệu** (`:480-484`) và ghi vào vết | **MỘT PHẦN**: mô hình thấy chữ, nhưng không có luật khóa nào ép theo chế độ; chỉ là gợi ý trong dữ liệu |
| Mẫu: `flow`, `situation_tags`, vai/mục đích trong `roster` | Câu `select` chỉ lấy `template_key, meeting_mode, max_guides, synthesis_mode, roster, output_contract` (`:274-276`); chỉ lấy `slug` từ roster (`parseRosterSlugs`, `:240-249`) | **KHÔNG có consumer** cho `flow`, `situation_tags`, `purpose`, `role` |
| Cấu hình: `context_policy`, `turn_policy`, `safety_boundaries`, `runtime_config`, `max_transcript_turns` | Câu `select` ở `:261-264` chỉ lấy `id, version, default_template_key, max_guides_per_turn` | **KHÔNG có consumer** |

Điểm quan trọng: **Trang Council Builder ở Admin hiện cho Owner "soạn" nhiều trường không có người tiêu thụ** (đa số đang là bản xem trước), và nút phát hành bị khóa có chủ đích: `app.js:1435` "Council publishing is disabled …", `:1583`. Trước khi mở lại phải loại hay đánh nhãn các trường trên.

### 1.5 Biến ngữ cảnh (`[Allowed User Context]` …) — **MỘT PHẦN**

Khối `[Allowed User Context]` trong system prompt **chỉ có hai biến cố định trong mã**: `language` và `selectedPersona` (`persona-prompt-assembler.ts:358-361`). Mọi dữ liệu người dùng **không** nằm trong system prompt mà ở một khối dữ liệu đầu tin nhắn người dùng, bọc `<nilaza_user_data>` (`_shared/ai-user-context.ts:15-16, 91-125`) kèm luật "chỉ là dữ liệu, không phải chỉ dẫn" (`:125`).

| Biến | Nguồn dữ liệu | Giới hạn trong mã | Admin chỉnh được |
|---|---|---|---|
| `nickname` (tên gọi) | App gửi lên từ hồ sơ | 40 ký tự (`ai-user-context.ts:14`) | Bật/tắt |
| `goals` (mục tiêu) | App gửi | ≤ 5 mục × 60 ký tự (`:12-13`) | Bật/tắt, thu số mục và ký tự (min 1/10) |
| `tone` (giọng) | App gửi | 7 giá trị cố định (`:11`) | Bật/tắt (tắt = gửi `gentle`) |
| `localDateTime` | Máy chủ tự sinh, múi UTC+7 (`:53`) | — | Bật/tắt |
| `recentMood` | Nhãn tâm trạng 24h của nhật ký — chỉ ở Daily (`:103`) | 32 ký tự | Bật/tắt (không có cho Hội đồng) |
| Lịch sử (`history`) | App gửi lịch sử đã làm sạch, máy chủ cắt lại | Hội đồng: ≤ 12 lượt × 800 ký tự (`packages/agent-config/ai-context-blocks.json`, mục `ai_council`) | Bật/tắt, thu lượt/ký tự |
| `handoff` | Chỉ ở chat 1–1 (mang bài Tarot/Chiêm tinh sang) | 300/600 ký tự | Bật/tắt, thu |
| Câu hỏi, ngôn ngữ, người dẫn/mẫu | Khóa, không phải khối | — | **Không** (`"locked"` trong `ai-context-blocks.json`) |

Nơi cấu hình: `apps/admin/context-config.js` ↔ bảng `ai_context_configs` ↔ `supabase/functions/_shared/context-config.ts`. Quy tắc khóa (đã kiểm `context-config.ts:5-10`): chỉ khối có tên trong `ai-context-blocks.json` mới tồn tại; mọi giới hạn bị kẹp trong khoảng, **max bằng giá trị trong mã nên cấu hình chỉ có thể gửi ÍT hơn**; lỗi đọc = hành vi mặc định. JSON, SQL (`nilaza_private.ai_context_block_spec`) và `context-config.js` phải **giống nhau** (test giữ, theo chú thích đầu `ai-context-blocks.json`).

**Hệ quả cho yêu cầu A của Owner:**
- "Chỉnh/cập nhật dữ liệu các biến ngữ cảnh trong Admin" **hiểu theo nghĩa bật/tắt/thu nhỏ = ĐÃ CÓ**. Hiểu theo nghĩa **Admin tự thêm biến mới hoặc tự nhập giá trị = CHƯA CÓ và bị cấm có chủ đích** (không cho Admin đưa dữ liệu tùy ý vào prompt). Cần Owner xác nhận nghĩa.
- Thêm "bộ nhớ ngữ cảnh Hội đồng" = thêm một **khối mới** (ví dụ `memory`) cho `ai_council` ở cả ba nơi và nâng loại dữ liệu lên `sensitive` (đã là sàn của Hội đồng, `provider-registry.ts:FEATURE_DATA_CLASS`). Việc **nhỏ–vừa** về mã nhưng **phải qua rà quyền riêng tư**.
- Theo kiến trúc mới, khối ngữ cảnh người dùng phải nằm **sau** điểm đệm prompt; hiện `assemblePersonaPromptStack` đặt `[Allowed User Context]` (chỉ `language`, `selectedPersona`) trước `[Output Contract]` nên cần sắp lại — đã nêu trong tài liệu 07/12.

---

## 2. Hội đồng hiện tại trong Admin

| Hạng mục | Trạng thái | Hành vi thật |
|---|---|---|
| Cấu hình mặc định `ai-council.json` | **ĐÃ CÓ (trong repo)** | `packages/agent-config/ai-council.json`: `maxGuidesPerTurn: 3`, `maxTranscriptTurns: 32`, `allowSingleGuideFollowup: true`, `journalSaveEnabled: true`, mẫu `love_confusion`, `career_fog`… Mã seed (`scripts/generate-supabase-seed.mjs:249-278`) đưa vào bảng `ai_council_config_versions` / `ai_council_template_versions`. Ứng dụng đọc cùng tệp (`apps/mobile/App.tsx`) |
| Cấu hình đang chạy trên máy chủ | **[CHƯA KIỂM]** | `ai-council/index.ts:251-310` đọc bản `status='active'`; nếu không có thì dùng mẫu trong payload ứng dụng (`source: "mobile_payload"`). Không biết trên Singapore có dòng active hay không |
| Admin xem cấu hình | **ĐÃ CÓ** | Nút "Tải cấu hình đang chạy (chỉ xem)", `app.js:2112`, `:3256` → `GET admin-ai-council-config` (cần `ai.read`, `admin-ai-council-config/index.ts:87-88`) |
| Admin sửa & phát hành | **MỘT PHẦN — bị khóa ở giao diện** | Giao diện: `app.js:1435, 1583, 1824` "chưa phát hành được". Backend: `admin-ai-council-config` `POST` có thể tạo phiên bản + mẫu, và nếu `status: "active"` thì lưu trữ bản cũ rồi nâng bản mới (`admin-ai-council-config/index.ts:138, 166-185`). **Không có** kiểm xung đột phiên bản/khóa lạc quan, **không** ghi chú bắt buộc, **không** cổng chấm điểm, và 3–4 câu lệnh ghi **không nằm trong một giao dịch** (nếu lỗi giữa chừng có thể để lại bản vừa lưu trữ vừa chưa nâng) → chính lý do UI không mở khóa |
| Khái niệm "mẫu Hội đồng mặc định" | **MỘT PHẦN** | Có `defaultTemplateId` (`ai-council.json`; cột `default_template_key`) và chọn mẫu theo `input.councilTemplate?.id` (`ai-council/index.ts:~264`). Không có khái niệm "mẫu mặc định cho người mới / cho nhóm người dùng" |
| "Áp dụng cho free" (không tick = chỉ Premium) | **CHƯA CÓ** | Không cột, không tick, không logic trong `ai_council_template_versions`. Xem kiểm Premium bên dưới |
| Trần số người dẫn | **MỘT PHẦN** | Hàm chặn cứng 4 (`ai-council/index.ts:427`); DB `check (max_guides between 2 and 4)` (`20260626000002_ai_council_admin_config.sql:10, 32`); hàm admin kẹp 2–4. Muốn 5 người dẫn phải đổi cả ba |
| Kiểm Premium | **CHƯA CÓ** | Không có `premium`/`entitle` trong `ai-council/index.ts` (đã kiểm bằng tìm kiếm). Năm hàm khác dùng `premium-entitlement.ts` (Tarot, Chiêm tinh, Số học…). Hiện `account-tier-policy.json`: `mode: "all_premium"`, `premiumOnSale: false` → mọi tài khoản đã đăng nhập được coi như Premium |
| Hạn mức | **ĐÃ CÓ** | Đếm sự kiện `ai_council_turn_generated` trong `usage_events` từ đầu ngày địa phương (`index.ts:416-423`); mặc định 1 Hội đồng/ngày + 4 câu hỏi tiếp (`account-tier-policy.json`). Admin đổi qua `ai_feature_configs` (1–100 và 0–10, `feature-config.ts:73-75`). **Chú ý:** hạn mức đếm theo `usage_events`, **không** theo `chat_sessions` → xóa cuộc hội thoại cũ **không** làm lại hạn mức (tốt) |
| Cấu hình bộ nhớ ngữ cảnh cho Hội đồng | **CHƯA CÓ** | Chỉ có khối lịch sử ≤ 12 × 800. Không có bảng bộ nhớ nào (tìm `user_memory`, `memory_summary` trong `supabase/migrations` và `supabase/functions`: không có) |
| Giao diện soạn mẫu | **MỘT PHẦN** | `app.js:2001-2206`: chọn mẫu, đổi chế độ họp/số người/kiểu tổng hợp, xem roster, luồng cuộc họp, hợp đồng đầu ra; mọi thứ là bản xem trước cục bộ. Không có "tạo mẫu mới" lưu lên máy chủ |

---

## 3. Nhà cung cấp mô hình và dự phòng

### 3.1 Số nhà cung cấp và hạ tầng — **ĐÃ CÓ phần lớn**

- **5 nhà cung cấp văn bản**: `openrouter, anthropic, gemini, openai, deepseek` (`supabase/functions/_shared/model-provider.ts:4-11`), mỗi bên một bộ nối trong `_shared/providers/` (`openrouter.ts`, `anthropic.ts`, `gemini.ts`, `openai.ts`, `deepseek.ts`). Thêm 3 "nhà cung cấp quyết định" chỉ cho Gợi ý người đọc (`model-provider.ts:17-23`).
- **Khóa theo nhà cung cấp**: tên biến bí mật cố định `OPENROUTER_API_KEY`, `ANTHROPIC_API_KEY`, `GEMINI_API_KEY`, `OPENAI_API_KEY`, `DEEPSEEK_API_KEY` (`model-provider.ts:4-10`) — giá trị nằm ở **Supabase Secrets**, Admin không có ô nhập khóa (`model-providers.js:5-6`). Mã chỉ kiểm "có giá trị khác rỗng hay không" (`provider-registry.ts`, hàm `secretPresent`). **Tôi không đọc giá trị khóa nào.**
- **Bảng và quyền:** `ai_providers` (thứ tự, bật/tắt, `allowed_data_class`) + `ai_provider_health` (số lần lỗi, `opened_until`) tại `supabase/migrations/20261113140100_ai_providers.sql`. Mặc định: chỉ OpenRouter bật, 4 bên còn lại tắt (`provider-registry.ts:49-56`; PLAN ghi "5 nhà cung cấp (chỉ OpenRouter bật)").
- **Loại dữ liệu mỗi nhà cung cấp được nhận:** Hội đồng/chat/Oracle/Daily/Chiêm tinh = `sensitive` (`provider-registry.ts:17-30`); mặc định bên trực tiếp chỉ được `personal` hoặc `public` → **bật Anthropic cho Hội đồng cần Admin nâng `allowed_data_class` lên `sensitive`** (một quyết định quyền riêng tư của Owner).

### 3.2 Cơ chế dự phòng (fallback) hiện tại — **ĐÃ CÓ**

Chuỗi tối đa **4 bước** (`MAX_ROUTE_STEPS = 4`, `model-provider.ts:49`) trong cột `model_route_versions.steps` (migration `20261113140000_model_route_steps.sql`, áp lên Singapore 14/11 theo `PLAN.md` mục 4.6). Bộ định tuyến (`_shared/model-router.ts`, đoạn `generateWithModelRoute` ~`:820-1000`):

| Cơ chế | Có không | Hành vi / nơi |
|---|---|---|
| Thử bước tiếp khi lỗi | **Có** | Bước lỗi **tạm thời, 429, 402, 401/403, 404, vượt độ dài ngữ cảnh**, và (một lần mỗi yêu cầu) **định dạng đầu ra không dùng được** → sang bước kế (`:819-823`, `:952-995`) |
| Bỏ qua bước không dùng được | **Có** | Lý do ghi lại: `disabled`, `missing_secret`, nhà cung cấp không được nhận loại dữ liệu này, `circuit_open`, `deadline`, `cost_cap` (`:866-895`) |
| Hết giờ từng bước + tổng hạn | **Có** | `timeout_ms` mỗi bước (1.000 ms đến 140.000 ms, `model-route-steps.ts:20-24`); tổng hạn của chuỗi (`FEATURE_DEADLINE_MAX_MS = 140_000`) |
| Cầu dao (circuit breaker) | **Có** | `provider-registry.ts:187-196`: lỗi thanh toán (`payment`) hoặc xác thực (`auth`) → mở 5 phút; 3 lỗi liên tiếp (tạm thời) → mở 60 giây; một lần thành công đóng lại. Trạng thái được ghi vào DB (`record_ai_provider_probe`, `20261113140100_ai_providers.sql:135, 177-185`) nên **chia sẻ giữa các instance**; mỗi instance cache 15 giây (`PROVIDER_REGISTRY_CACHE_MS`) |
| Trần chi phí mỗi lượt khi nhảy bước | **Có** | `DEFAULT_COST_CAP_MICRO = 20_000` (0,02 USD) hoặc `cost_cap_micro` của tính năng (`model-router.ts:829-834, 1039`); bước bị bỏ nếu dự kiến vượt trần (`:892-893`) |
| Ghi nhận sự cố | **Có** | Vết `ai_trace` mỗi bước, `skipped[]`, `errorClass`; Admin có "sức khỏe 24 giờ" mỗi nhà cung cấp (`list_ai_providers`, `20261113140100_ai_providers.sql:57-79`) |
| Đổi tuyến trong Admin | **Có** | `model-providers.js` → `admin-model-router-config` (nháp → xem lại → phát hành, ghi chú 10–500 ký tự); hàm `set_ai_provider` đổi thứ tự/bật tắt/loại dữ liệu; "Kiểm tra khóa" gọi `admin-ai-provider-probe` (một lệnh gọi tối thiểu, kết quả `ok/bad_key/no_credit/unreachable/not_configured`, không trả khóa) |
| Thử A/B | **Có** | `model_campaigns` (`model-router.ts` ~`:1010-1032`) |
| Bảng `model_route_versions` | **Có** | Migration `20260630000000_model_route_versions.sql` và `20261014074711_model_route_publish_contract_v2.sql`; tuyến cũ (không `steps`) vẫn chạy bằng cột `primary/fallback` — cột này luôn bằng bước 1–2 để bản router cũ không gãy |

### 3.3 Điều còn thiếu để có "nhiều nhà cung cấp, fallback ngay lập tức, không gián đoạn" — **MỘT PHẦN**

| Thiếu | Chi tiết | Mức |
|---|---|---|
| **Kiểm sức khỏe chủ động theo lịch** | Cầu dao chỉ học từ **lưu lượng thật** (người dùng đầu tiên gặp lỗi mới mở), và "Kiểm tra khóa" chỉ chạy khi Admin bấm. Không có job định kỳ. Không có pg_cron nào đang bật cho việc này; repo chỉ có hai migration cron mặc định **tắt** (`20260622000001_weekly_reflection_cron.sql`, `20260909014614_ai_trace_observability.sql:218-235` chỉ bật khi đặt `app.enable_*_cron = on`); duy nhất GitHub Action có lịch là `db-backup.yml` (chủ nhật hàng tuần). **[CHƯA KIỂM]** pg_cron đã bật trên Singapore hay chưa | vừa |
| **Fallback tức thì khi đang hiện chữ dần** | Hợp đồng chat dừng ở "một khi đã gửi chữ ra thì lỗi giữa chừng là `streamInterrupted`, không nhảy bước" (`model-router.ts:424-426, 771-784`). Với Hội đồng (nhiều luồng), một luồng đứt sẽ cần "thử lại từ đầu" chứ không "vá" được | thiết kế |
| **Chỉ OpenRouter hiện chữ dần** | Bộ nối Anthropic/Gemini/OpenAI/DeepSeek trả cả khối (không có `stream` — tìm trong `providers/*.ts` ngoài OpenRouter không ra), nên Hội đồng mới (kỳ vọng chữ chạy dần theo từng người dẫn) sẽ **mất chữ dần** khi nhảy sang nhà cung cấp trực tiếp, hoặc phải viết thêm bộ nối stream cho từng bên | vừa–lớn (mỗi bộ nối) |
| **Cùng định dạng công cụ/đầu ra** | Router đã chuẩn hóa văn bản và JSON mode (`jsonMode` cho Claude, PLAN 30/11 lô 2). Hội đồng mới không dùng công cụ (tool) nên không phải ràng buộc. Tuy vậy **tham số khác nhau**: Sonnet 5.5 không cho tắt suy luận và từ chối nhiệt độ khác mặc định (đã nêu ở tài liệu 07/12, mục D.2 ghi chú d) — một chuỗi OpenRouter→Anthropic phải đặt tham số theo từng bước (đã có: mỗi bước có `temperature`, `reasoning`, `json_mode`, `model-route-steps.ts:24-33`) | nhỏ (cấu hình) |
| **Chất lượng/giọng khác nhau giữa các mô hình** | Dự phòng sang model rẻ hơn làm người dẫn "nhạt vai". Chưa có bộ câu hỏi thử so chất lượng theo nhà cung cấp cho Hội đồng | vừa |
| **Khóa thật chưa kiểm** | PLAN (30/11) ghi: bộ nối Anthropic/OpenAI/DeepSeek "chưa kiểm khi đăng nhập và với khóa thật". Hôm nay **không** kiểm được khóa nào có/không (tôi không đọc Secrets). **[CHƯA KIỂM]** | — |
| **Giới hạn tốc độ tài khoản** | 5 lệnh song song/vòng × nhiều người dùng có thể chạm giới hạn của từng nhà cung cấp; lỗi 429 đã được phân loại `rate_limit` và nhảy bước, nhưng giới hạn thật **[CHƯA KIỂM]** | — |
| **Ghi nhận sự cố ra ngoài** | Không có cảnh báo (email/ chat) khi cầu dao mở; Admin chỉ thấy khi mở trang | nhỏ–vừa |

### 3.4 Prompt caching khi chuyển nhà cung cấp

- Hiện **không bộ nối nào gửi `cache_control`** và không truyền `session_id` cho OpenRouter (tìm `cache_control`, `session_id` trong `providers/openrouter.ts` và các bộ nối khác: không có; OpenRouter chỉ có `zdr: true, data_collection: "deny"` ở `openrouter.ts:60`). Billing đã **đọc** `cachedInputTokens/cacheWriteTokens` (`openrouter-billing.ts`), nên đo tỉ lệ trúng đệm không cần bảng mới.
- **Bộ nhớ đệm không dùng chung giữa nhà cung cấp** (và với Anthropic cũng tách theo mô hình): nhảy sang bước dự phòng nghĩa là **mất toàn bộ đệm** của người dẫn đó; lượt dự phòng trả giá không đệm (ví dụ Sonnet 5.5 + sách ~7.000 token). Theo tài liệu 07/12 mục E, chi phí gấp 2,5–3 lần so với đệm ấm. Hệ quả: **trần chi phí theo lượt** (đã có, `cost_cap_micro`) phải tính theo **bước đắt nhất không đệm**, không theo giá đệm.
- OpenRouter tự "giữ" nhà cung cấp đã phục vụ lệnh có đệm trong 60 phút không dùng (tài liệu 07/12 mục D.3). Khi OpenRouter tự chuyển nhà cung cấp bên dưới (nội bộ của họ) đệm cũng mất; chưa có cách ép. **[CHƯA KIỂM]** hành vi thật.
- Đề xuất: ghi `cacheHit` và `provider` vào vết mỗi bước; hiện bảng "tỉ lệ trúng đệm theo nhà cung cấp" ở Admin; **không** đưa đệm vào cam kết giá.

---

## 4. Lưu trữ

### 4.1 Bảng liên quan hiện có

| Bảng | Cột/ràng buộc quan trọng | Nguồn |
|---|---|---|
| `chat_sessions` | `id`, `user_id → auth.users on delete cascade`, `title`, `status in ('active','archived','deleted')` mặc định `active`, `created_at`, `updated_at`; thêm `session_kind in ('persona_chat','ai_council')`, `transcript_summary jsonb`, `council_config_version(_id)`, `council_template_key` | `supabase/migrations/202606120001_mvp_schema.sql:149-157`; `20260626000000_ai_council_contract.sql:9-17`; `20260626000002_ai_council_admin_config.sql:42-44` |
| `chat_messages` | `session_id → chat_sessions on delete cascade`, `user_id → auth.users on delete cascade`, `role`, `content` (**nguyên văn**), `moderation_status`, `created_at`, `council_round_id`, `response_lens` | `202606120001_mvp_schema.sql:159-170`; `20260626000000_ai_council_contract.sql:19-22` |
| `chat_session_personas` | `session_id → chat_sessions on delete cascade` | `20260622000000_upgrade_mvp.sql:4-9` |
| `council_*` | **Không có bảng `council_*` riêng cho hội thoại.** Hội đồng dùng `chat_sessions` (`session_kind='ai_council'`) + `chat_messages`. Chỉ các bảng cấu hình `ai_council_config_versions`, `ai_council_template_versions` | cùng nguồn |
| `usage_events` | Sự kiện đếm hạn mức (`ai_council_turn_generated`); xóa khi xóa tài khoản | `account_deletion_v1.sql:83-85` |
| `journal_entries` | `source_type` gồm `'chat'`, `source_id uuid` **không có khóa ngoại**; `summary`, `user_note` là bản sao riêng; có `deleted_at` | `202606120001_mvp_schema.sql` (khối `journal_entries`) |

Không có cột `last_message_at`, `archived_at`, `deleted_at`, `expires_at` cho `chat_sessions` **[ĐÃ KIỂM]**. Chỉ có `updated_at`: chat 1–1 cập nhật mỗi tin (`ai-persona-chat/index.ts:352-354`), nhưng **không có trigger** cập nhật (tìm "trigger … updated_at" cho `chat_sessions` trong migrations không ra) nên `updated_at` đáng tin **chỉ khi hàm gọi** — Hội đồng không cập nhật phiên cũ vì **mỗi lượt tạo phiên mới** (`ai-council/index.ts:516-537`, kể cả câu hỏi tiếp). RLS: `for all using (user_id = auth.uid() or public.is_admin())` (`202606120001_mvp_schema.sql:379-388`) → **người dùng tự đặt được `status`** (ví dụ `deleted`) bằng client; ứng dụng đã bỏ qua `status='deleted'` khi đọc (`apps/mobile/src/backendClient.ts:1585-1608`) nhưng **chưa có nơi nào xóa thật**. **[CHƯA KIỂM]** các migration sau (`20260902131408_owner_capability_boundary.sql`, `20261004183447_client_table_privilege_boundary.sql`) có đổi chính sách quyền `is_admin()` đọc tin nhắn người dùng hay không; cần xác nhận vì ảnh hưởng lời hứa "Admin không đọc nội dung hội thoại" ở tài liệu 07/12 mục F.3.

### 4.2 Việc nền dọn dữ liệu — **CHƯA CÓ cho hội thoại**

- Có một việc nền xóa **vết AI** quá hạn (`nilaza_private.prune_ai_traces()`, `20260926152118_ai_studio_operations.sql:310-333`), lịch `20 * * * *`, **chỉ khi pg_cron cài sẵn** (nếu không: notice "needs an operator purge schedule", `:333`). Migration gốc chỉ bật khi `app.enable_ai_trace_prune_cron = on` (`20260909014614_ai_trace_observability.sql:218-235`).
- `ai_feedback` hết hạn 30 ngày bằng cột `expires_at`, **ẩn khi đọc** (`...ai_feedback_conversation_features.sql:45,73`); **[CHƯA KIỂM]** có xóa thật hay chỉ ẩn.
- **Không** có job nào đụng tới `chat_sessions` / `chat_messages`. Không có Edge Function theo lịch; GitHub Action duy nhất có lịch là sao lưu DB hằng tuần (`.github/workflows/db-backup.yml:10-12`).
- **[CHƯA KIỂM]** pg_cron/pg_net đã được bật trên dự án Singapore chưa (cần xem trong cài đặt dự án; thao tác đổi cài đặt là việc Owner duyệt).

### 4.3 Xóa tài khoản xóa những gì — **ĐÃ CÓ (một phần đã kiểm)**

Luồng `account-delete` (`supabase/functions/account-delete/handler.ts:48-89`): `begin` → `purge` → xóa khách hàng RevenueCat → `auth.admin.deleteUser` → `finish`. `purge` xóa tường minh `generation_jobs`, `usage_events`, `marketing_waitlist` theo email băm (`20261025000000_account_deletion_v1.sql:83-92`); phần còn lại **dựa vào `on delete cascade`** từ `auth.users`: `chat_sessions`, `chat_messages` (đã kiểm khóa ngoại cascade, bảng ở 4.1), kéo theo `chat_session_personas`. **[CHƯA KIỂM]** từng bảng còn lại (bản sao lưu, vết AI, `ai_feedback`, `safety_events`) có thật sự cascade hay còn sót; đầu tệp migration chỉ ghi ý định. **Bản sao lưu hằng tuần** (`db-backup.yml`) chứa dữ liệu trước khi xóa → lời hứa "xóa sau 90 ngày" phải ghi rõ **bản sao lưu** (thời hạn giữ bản sao lưu **[CHƯA KIỂM]**).

### 4.4 Quy tắc 30/90 ngày cần thêm gì — **CHƯA CÓ**

Định nghĩa dùng để thiết kế (Owner quyết 10/12): **Hoạt động** = trong 30 ngày kể từ tin nhắn gần nhất; **Lưu trữ (deactive)** = từ ngày 31 đến hết ngày 90; **Xóa** = sau ngày 90. Giờ tính theo ngày Việt Nam (UTC+7, như các hạn mức ngày khác).

| # | Việc | Chi tiết | Cần Owner duyệt | Cỡ |
|---|---|---|---|---|
| 1 | Cột mới trên `chat_sessions` | `last_message_at timestamptz` (điền ngược từ `max(chat_messages.created_at)`, cập nhật bằng trigger khi chèn `chat_messages` — để không phụ thuộc hàm nào nhớ cập nhật), `archived_at timestamptz`. Có thể tái dùng `status='archived'` làm "deactive" (đã có trong check). Thêm chỉ mục `(status, last_message_at)` | Có — SQL/migration | nhỏ |
| 2 | Job chuyển trạng thái | Hàm `nilaza_private.sweep_chat_retention()`: (a) `active` → `archived` khi `last_message_at < now() - 30 ngày`; (b) **xóa cứng** khi `last_message_at < now() - 90 ngày` (cascade xóa `chat_messages`, `chat_session_personas`). Chạy mỗi giờ, giới hạn lô (ví dụ 500 phiên/lần) để không khóa bảng | Có — SQL | vừa |
| 3 | Lịch chạy | Một trong ba: pg_cron (cần bật tiện ích trên Singapore — đổi cài đặt), Edge Function được gọi định kỳ (cần nơi gọi: GitHub Action `schedule` hoặc dịch vụ cron ngoài, cần khóa dịch vụ → việc Owner), hoặc Supabase Scheduled Functions. Chưa có cách nào đang chạy | Có — cài đặt/bí mật | nhỏ–vừa |
| 4 | RLS / khóa quyền | Cấm client tự ghi `status`, `last_message_at`, `archived_at` (hiện `for all` cho phép; `202606120001_mvp_schema.sql:379-382`) — dùng cột chỉ máy chủ ghi hoặc tách chính sách `update` | Có — SQL | vừa |
| 5 | Hội đồng dùng **một phiên cho cả câu hỏi mở và câu hỏi tiếp** | Hiện mỗi lượt tạo phiên mới (`ai-council/index.ts:516-537`) nên "30 ngày từ tin gần nhất" của một cuộc Hội đồng không có nghĩa. Đã nằm trong kiến trúc mới (tài liệu 07/12 mục C.8) | Có — deploy | (thuộc lô Hội đồng) |
| 6 | Hành vi khi nhắn vào cuộc đã lưu trữ | Cần Owner quyết: nhắn tiếp **đưa về `active`** (đặt lại 30 ngày; khuyến nghị) hay **chỉ đọc**? | Quyết định sản phẩm | — |
| 7 | Hiển thị cho người dùng | Nhãn "Đang hoạt động / Đã lưu trữ — sẽ bị xóa ngày …", nút xóa ngay, cảnh báo trước khi xóa (ví dụ 7 ngày trước); **đi qua cổng thiết kế** | Cổng thiết kế | vừa |
| 8 | Dọn bản sao trên máy | Xem rủi ro 4.5 | — | vừa |
| 9 | Chính sách quyền riêng tư và khai báo Google Play "An toàn dữ liệu" | Phải ghi 30/90 ngày và bản sao lưu; hiện chính sách chưa nêu hạn lưu hội thoại **[CHƯA KIỂM nội dung bản đang công khai]** | Owner/pháp lý | nhỏ |

**Cách xóa bộ nhớ theo cuộc hội thoại** (nếu giữ nguyên ý Owner): bộ nhớ sẽ nằm trong bảng mới có khóa ngoại tới `chat_sessions` với `on delete cascade`; xóa phiên → xóa bộ nhớ gắn với phiên. Cách này **đơn giản và bảo thủ về quyền riêng tư** nhưng gây mâu thuẫn ở 4.6.

### 4.5 Rủi ro

| Rủi ro | Mô tả | Giảm thiểu |
|---|---|---|
| Xóa nhầm do `last_message_at` sai | Hiện `updated_at` không đáng tin (không trigger; Hội đồng không cập nhật). Nếu dùng nhầm cột, phiên đang dùng bị coi là cũ và **xóa cứng không hoàn lại** | Trigger trên `chat_messages`; chạy thử **chế độ khô** (chỉ đếm, không xóa) 1–2 tuần và Owner xem số liệu; xóa theo lô nhỏ; giữ sao lưu trước lần chạy thật đầu tiên |
| Xóa là **không hoàn lại** | Xóa cứng + cascade; bản sao lưu hằng tuần vẫn còn bản cũ | Cho hạn "xóa mềm" 7 ngày (`status='deleted'`, ẩn khỏi người dùng) trước khi xóa cứng — **ĐỀ XUẤT**, thêm 1 trạng thái trung gian |
| Tin đã đồng bộ **trên máy khách** | Hội đồng lưu tối đa 20 phiên trên máy (`useAiCouncilRoom.ts:42`); khi tải lịch sử, ứng dụng **gộp** phiên máy chủ vào bản trên máy và không xóa gì (`:~420-425`, `mergeById`), nên phiên đã xóa trên máy chủ **vẫn còn trên điện thoại**; ngược lại bản trên máy có thể bị đồng bộ lên lại nếu app có đường đẩy lên. **[CHƯA KIỂM]** có đường đẩy phiên cục bộ lên máy chủ hay không, và chat 1–1 lưu cục bộ bao lâu | Quy tắc "máy chủ xóa → máy khách xóa theo" khi đồng bộ; ghi rõ trong chính sách rằng bản trên máy do người dùng tự quản |
| Bản lưu **Nhật ký** (`journal_entries`) | Nhật ký là bản sao riêng của người dùng (`summary`, `user_note`); `source_id` **không có khóa ngoại** nên xóa cuộc hội thoại **không** xóa mục Nhật ký (đã kiểm). Đây là hành vi **nên giữ**: Nhật ký là dữ liệu của người dùng, họ chủ động lưu | Giữ nguyên; nút "Lưu vào Nhật ký" cần nói rõ "bản lưu này không bị xóa theo cuộc trò chuyện"; liên kết `source_id` có thể trỏ vào phiên đã xóa → giao diện phải chịu được |
| Quota bị đặt lại | Không: hạn mức đếm bằng `usage_events`, không phải `chat_sessions` (`ai-council/index.ts:416-423`) | Giữ |
| Hiệu năng/khóa bảng | Xóa hàng loạt cascade lên `chat_messages` | Lô nhỏ, ngoài giờ cao điểm, chỉ mục theo `(status, last_message_at)` |
| Admin có đọc được nội dung | RLS cho `public.is_admin()` đọc `chat_messages` (`202606120001_mvp_schema.sql:384-388`) | **[CHƯA KIỂM]** bản hiện hành sau các migration phân quyền; làm rõ trước khi hứa "Admin không đọc" |
| Hợp quy | GDPR, Nghị định 13/2023/NĐ-CP, Google Play "An toàn dữ liệu" | **[CHƯA KIỂM]** — cần luật sư (đã nêu ở tài liệu 07/12 mục F.4) |

### 4.6 Điểm mâu thuẫn tiềm ẩn và đề xuất dung hòa — **ĐỀ XUẤT, CHỜ OWNER QUYẾT**

**Mâu thuẫn:** Owner muốn (a) AI "ngày càng hiểu người dùng" nhờ bộ nhớ theo tài khoản, và (b) khi cuộc hội thoại bị xóa thì bộ nhớ của **nó** cũng xóa. Nếu mọi mảnh bộ nhớ gắn với cuộc hội thoại sinh ra nó, thì một người dùng **không hoạt động hơn 90 ngày** (hoặc dùng thưa, mỗi cuộc cách nhau >90 ngày) sẽ bị AI **quên sạch**, trái với cảm giác "hiểu" ở yêu cầu (a). Ngược lại nếu giữ bộ nhớ vô hạn thì trái yêu cầu (b) và là rủi ro riêng tư lớn.

**Đề xuất dung hòa (gạch rõ: ĐỀ XUẤT, CHỜ OWNER):**
1. **Hai tầng bộ nhớ, hai vòng đời khác nhau.**
   - *Tầng cuộc hội thoại:* tóm tắt/ngữ cảnh của **chính** cuộc đó (ví dụ "ba tin nhắn gần nhất + bản tóm tắt", đúng quyết định 07/12). **Gắn với phiên, xóa theo phiên** (`on delete cascade`) — đúng ý (b).
   - *Tầng tài khoản ("Sổ ghi nhớ"):* vài mục ngắn, người dùng thấy rõ (chủ đề đang quan tâm, giá trị, cách muốn được trò chuyện), **có hạn riêng** (đề xuất 90 ngày không xuất hiện lại thì hết hạn; mỗi lần chủ đề xuất hiện lại thì gia hạn), **không** tự động xóa khi một cuộc hội thoại bị xóa. Mỗi mục lưu "đến từ cuộc hội thoại nào" **chỉ để người dùng đối chiếu**, không phải khóa xóa.
2. **Người dùng nắm quyền:** bật/tắt Sổ ghi nhớ (mặc định **tắt**, khuyến nghị tài liệu 07/12 mục F.2), xem/sửa/xóa từng mục và "xóa tất cả"; xóa tài khoản xóa cả Sổ ghi nhớ. Khi cuộc hội thoại bị xóa mà còn mục trong Sổ ghi nhớ sinh ra từ đó, giao diện nêu rõ ("Một số điều AI đã nhớ từ cuộc này vẫn còn trong Sổ ghi nhớ — xem/xóa").
3. **Lựa chọn thay thế (nếu Owner muốn đúng chữ yêu cầu C):** giữ nguyên 100% "xóa phiên → xóa bộ nhớ gắn phiên", và **chấp nhận** AI quên người dùng đã vắng >90 ngày; thông báo trung thực trong sản phẩm. Đơn giản hơn nhưng giảm giá trị "ngày càng hiểu".
4. **Điểm cần Owner trả lời:** (i) chọn phương án 1–2 hay 3; (ii) hạn của Sổ ghi nhớ (nếu có tầng tài khoản); (iii) có cần bước xóa mềm 7 ngày trước khi xóa cứng không; (iv) nhắn vào cuộc đã lưu trữ có đưa về hoạt động không.

---

## 5. Kết luận

### 5.1 Bảng thay đổi cần làm

Ký hiệu: **UI** = cần qua cổng thiết kế (`nilaza-ux-design-gate`, có prototype Owner duyệt và `nilaza-customer-panel` trước khi viết mã giao diện); **SQL** = migration cần Owner duyệt riêng; **DEP** = deploy Edge Function cần Owner duyệt riêng; **CFG** = đổi cài đặt (Supabase/GitHub…) cần Owner duyệt riêng. Mỗi lần đẩy lên `main` tự deploy Admin staging (nhắc theo `CLAUDE.md`).

| # | Thay đổi | Phần | Cần duyệt | Cỡ | Ghi chú |
|---|---|---|---|---|---|
| 1 | Đọc tuyến model đang hiệu lực của `ai_council` + xem có dòng `ai_council_config_versions` active không | DB chỉ-đọc | Owner duyệt đọc | nhỏ | Bước 0, mở khóa các quyết định sau |
| 2 | Bảng vòng Hội đồng (vòng/lượt từng người dẫn/Tổng hợp), nới `max_guides` lên 5, thêm `prompt_versions.feature` `ai_council_guide`, `ai_council_synthesis` | SQL | **SQL** | vừa | Đã mô tả ở tài liệu 07/12 mục G |
| 3 | `council-start`, `council-guide-turn`, `council-synthesis`, kiểm Premium, tối đa 5, tái dùng `assemblePersonaPromptStack` | Edge | **DEP** | lớn | Kiến trúc 07/12 |
| 4 | Cột "áp dụng cho free" trên mẫu Hội đồng + kiểm tra phía máy chủ (không tick = chỉ Premium); mẫu mặc định | SQL + Edge + Admin | **SQL, DEP, UI** | vừa | Dùng `premium-entitlement.ts` có sẵn; xử lý chế độ `all_premium` hiện hành |
| 5 | Mở khóa phát hành cấu hình Hội đồng trong Admin: giao dịch nguyên tử, kiểm xung đột phiên bản, ghi chú bắt buộc, cổng chấm; loại/ đánh nhãn các trường không có consumer | SQL (hàm RPC) + Edge + Admin | **SQL, DEP, UI** | lớn | Cùng khuôn với `publish_prompt_version`/`publish_feature_access_config` đã có |
| 6 | Khối ngữ cảnh mới `memory` cho `ai_council` (JSON + SQL + `context-config.js`) và màn cấu hình bộ nhớ Hội đồng | SQL + Edge + Admin | **SQL, DEP, UI** | vừa | Sau quyết định mục 4.6 |
| 7 | Sổ ghi nhớ (bảng, việc nền tóm tắt, lọc nhạy cảm, màn xem/sửa/xóa, đồng ý) | SQL + Edge + Mobile + Admin | **SQL, DEP, UI** + rà pháp lý | lớn | Theo F.2 của 07/12 |
| 8 | Sơ đồ luồng Admin: viết lại đồ thị Council theo mỗi-người-dẫn-một-luồng (bản xem); **sau đó** (tùy Owner) sơ đồ đọc từ cấu hình thật để "chạy theo mindmap" | Admin | **UI** | vừa (viết lại) / lớn (đọc cấu hình thật) | Phần "chỉnh trên sơ đồ" là tính năng mới; cần prototype |
| 9 | Prompt riêng người dẫn **trong Hội đồng** (tùy chọn): feature `ai_council_guide` hiện trong "Prompt người dẫn" | Admin + SQL | **SQL, UI** | nhỏ–vừa | Nếu Owner muốn cùng prompt chat 1–1 thì bỏ mục này |
| 10 | Nhà cung cấp: bộ nối stream cho Anthropic (và OpenAI/Gemini nếu dùng), `cache_control`, `session_id` OpenRouter | Edge dùng chung | **DEP** | vừa–lớn | Có chi phí kiểm thử bằng khóa thật |
| 11 | Nhà cung cấp: bật Anthropic cho dữ liệu `sensitive`, đặt khóa, đặt chuỗi dự phòng cho `ai_council` | Admin + Secrets | **CFG** (Owner tự đặt khóa) | nhỏ | Việc Admin đã có, chỉ là cấu hình + một quyết định riêng tư |
| 12 | Nhà cung cấp: kiểm sức khỏe chủ động theo lịch + cảnh báo khi cầu dao mở | SQL/Edge + lịch | **SQL/DEP/CFG** | vừa | Sau khi có lịch chạy (mục 14) |
| 13 | Lưu trữ: cột `last_message_at`/`archived_at`, trigger, khóa quyền ghi, hàm `sweep_chat_retention`, chế độ chạy khô | SQL | **SQL** | vừa | Mục 4.4 #1,2,4 |
| 14 | Lưu trữ: lịch chạy (pg_cron hoặc cron ngoài) | CFG | **CFG** | nhỏ–vừa | Chưa biết pg_cron có bật không |
| 15 | Lưu trữ: UI nhãn "Hoạt động/Lưu trữ", cảnh báo trước xóa, nút xóa ngay; đồng bộ xóa trên máy | Mobile | **UI** | vừa | |
| 16 | Chính sách quyền riêng tư + khai báo Play | Tài liệu | Owner/pháp lý | nhỏ | |

### 5.2 Thứ tự lô đề xuất

| Lô | Nội dung | Điều kiện |
|---|---|---|
| 0 | Mục 1 + Owner trả lời các câu ở 5.4 | Owner duyệt đọc dữ liệu |
| 1 | Mục 13 chế độ **chạy khô** + 2 (SQL), `council-start/guide/synthesis` sau công tắc **tắt** (mục 3) | SQL + DEP; chưa lộ ra người dùng |
| 2 | Mục 10, 11 và đo thật (token, độ trễ, tỉ lệ trúng đệm, độ lệch giữa nhà cung cấp) bằng bộ câu hỏi thử | CFG + DEP; gọi mô hình thật tốn tiền, Owner duyệt |
| 3 | Mục 4, 5 (Admin phát hành an toàn + "áp dụng cho free") + mục 8 (viết lại sơ đồ) | UI cần prototype + khách hàng giả định |
| 4 | Mục 13 chạy thật + 14 + 15 + 16 | Sau khi chế độ khô cho số liệu ổn |
| 5 | Mục 6, 7, 12 | Sau quyết định 4.6 và rà pháp lý |

### 5.3 Rủi ro và đường lui

| Rủi ro | Đường lui |
|---|---|
| Xóa cứng nhầm hội thoại | Chế độ khô trước; lô nhỏ; xóa mềm 7 ngày (đề xuất); sao lưu trước lần chạy đầu. Đường lui: tắt job (xóa lịch); dữ liệu đã xóa cứng chỉ lấy lại từ bản sao lưu hằng tuần |
| Phát hành cấu hình Hội đồng lỗi nửa chừng | Hàm RPC nguyên tử + kiểm phiên bản; đường lui = khôi phục phiên bản trước (phải có nút một cú bấm) |
| Chuỗi nhà cung cấp làm tăng chi phí/đổi giọng | Trần chi phí theo lượt; bước dự phòng tính giá không đệm; tắt bước trong Admin |
| Bộ nối stream mới lỗi | Giữ cờ "không stream" cho nhà cung cấp đó; hạ về trả cả khối |
| Mở Premium/free gây lộ chi phí | Công tắc tính năng + hạn mức ngày; mặc định không tick "áp dụng cho free" |
| Sơ đồ Admin gây hiểu nhầm là điều khiển được | Giữ nhãn "Chỉ xem" tới khi có luồng chỉnh thật |
| Migration | Chỉ thêm cột/bảng, không sửa bảng cũ; chạy chế độ khô; có tệp hoàn tác |

### 5.4 Câu hỏi cần Owner trả lời (ngoài 10 câu của tài liệu 07/12)

1. "Chỉnh dữ liệu biến ngữ cảnh trong Admin" có nghĩa **bật/tắt/thu nhỏ** (đã có) hay **thêm biến/nhập giá trị** (mã hiện cấm có chủ đích)?
2. Nhân vật nói **cùng prompt** ở chat 1–1 và Hội đồng, hay cần prompt riêng cho Hội đồng (mục 9)?
3. Phương án dung hòa bộ nhớ ở 4.6: chọn 1–2 hay 3? Hạn Sổ ghi nhớ? Có xóa mềm 7 ngày không? Nhắn vào cuộc đã lưu trữ có đưa về hoạt động không?
4. Cho phép bật Anthropic ở loại dữ liệu `sensitive` (quyết định riêng tư) và thứ tự chuỗi dự phòng cho Hội đồng?
5. Lịch chạy job dọn dẹp: dùng pg_cron (cần xác nhận/bật trên Singapore) hay cron ngoài?

### 5.5 Danh sách CHƯA kiểm chứng

1. Tuyến model và cấu hình Hội đồng **đang hiệu lực** trên Singapore (có dòng active trong `ai_council_config_versions` hay không; `model_route_versions` của `ai_council`).
2. Bản `ai-council` đang chạy đã đọc `prompt_versions` (A5) chưa.
3. Đường phát hành sửa nhân vật (bảng `personas`) từ trang Nội dung Admin xuống máy chủ.
4. pg_cron/pg_net đã bật chưa; có job nào đang chạy ngoài những gì repo mô tả.
5. Khóa thật của Anthropic/OpenAI/Gemini/DeepSeek (PLAN 30/11: chưa kiểm); giới hạn tốc độ tài khoản.
6. Quyền đọc `chat_messages` của `is_admin()` sau các migration phân quyền (`20260902131408`, `20261004183447`).
7. Các bảng khác có thật sự cascade khi xóa tài khoản (vết AI, `ai_feedback`, `safety_events`); thời hạn giữ bản sao lưu hằng tuần.
8. Cách ứng dụng đồng bộ/đẩy phiên cục bộ lên máy chủ, và nơi lưu cục bộ của chat 1–1.
9. Nội dung bản chính sách quyền riêng tư đang công khai về hạn lưu hội thoại; pháp lý GDPR/NĐ 13/Google Play.
10. Hiển thị trong Admin của trường `copy` (có nhãn "chưa áp dụng" hay không).
11. Không chạy bất kỳ test, SQL hay gọi mô hình nào; mọi kết luận ở trên là từ **đọc mã và tài liệu** tại `origin/main` ngày 10/12/2026.
