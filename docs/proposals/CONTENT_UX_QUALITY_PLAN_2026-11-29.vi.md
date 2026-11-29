<!-- Bản phân tích và kế hoạch Owner duyệt ngày 29/11/2026 trong phiên Claude Code. Lô L0 (quy trình) được làm trong PR đầu tiên; các lô sau mỗi lô có hồ sơ docs/feature-plans/ riêng. -->

# Phân tích và kế hoạch: Chất lượng nội dung & trải nghiệm Nilaza (29/11/2026)

## Bối cảnh
Owner dùng thử và thấy 7 nhóm vấn đề: màn hình không cùng hệ thiết kế; Hợp số mâu thuẫn/trùng chữ; nội dung hay nhưng người dùng không tìm thấy (Bản đồ số, Biểu đồ); diễn giải chưa "kết hợp" theo bộ số riêng; Đỉnh cao & Thử thách sơ sài; Council thiếu bản sắc, máy móc; nút Oracle nổi thừa; Hợp số/so sánh bản đồ sao chưa hấp dẫn để chia sẻ; Tarot (lá hôm nay, nghi thức rút, luồng "Đọc chuyên sâu", nút cuộn lên đè dock). Owner yêu cầu thêm: **sửa quy trình** để không code khi chưa có thiết kế trên Artifact, có hội đồng khách hàng mô phỏng phản biện, phân tích tâm lý/hành vi mua sớm, và chia việc cho đội sub-agent theo model phù hợp.

**Owner đã chọn (29/11):** Council → làm cả hai cách rồi **thử mù** chọn; nút Oracle nổi → **bỏ hẳn**; ưu tiên code → **Tarot trước** (sau quy trình + thiết kế).

## Phần A — Chẩn đoán (đã kiểm chứng bằng đọc mã)

| # | Vấn đề | Nguyên nhân gốc (tệp) |
|---|---|---|
| 1 | Không cùng hệ thiết kế | `apps/mobile/src/theme.ts` có token nhưng Bản đồ số tự định nghĩa bảng màu riêng (`NumerologyScreen.tsx:23-29`, teal `#9FD3CF` ≠ token `#0E5A5A`, bo góc 14/16/24 ≠ 8), chép lại ở `NumerologyTime/Compat/Report.tsx`; ~197 màu cứng ở Chiêm tinh, ~126 ở Tarot. Thư mục `design/` bị gitignore; không có cổng "phải có thiết kế trước khi code" trong `feature-preflight.mjs`. |
| 2 | Hợp số mâu thuẫn, A giống B | `relationshipLine()` (`content.ts:87`) chỉ tra theo **gốc số 1–9**, không theo loại số → số chủ đạo 7 của bạn và số biểu đạt 7 của người kia ra **cùng một đoạn**. Đoạn "Người ấy" viết ngôi "bạn" (`numerology-blocks.json:314-322`). Phần chung chọn theo **3 loại quan hệ chẵn/lẻ** (`compat.ts:12-15`), không theo cặp số → mâu thuẫn với đoạn riêng (vd 1 & 7 "cùng chủ động" nhưng 7 "cần khoảng riêng"). Nhãn trên (`Duo`) chỉ lấy dòng số chủ đạo, thẻ dưới có nhãn khác. 11 với 2 bị tính "Cùng số". ("Tôi là ai" không có nội dung hợp số — lỗi nằm ở Hợp số trong Bản đồ số.) |
| 3a | Người dùng không thấy Biểu đồ/Nhịp/Hợp số | `SectionBar` ở đầu trang chỉ đổi nội dung; **không có liên kết "phần tiếp theo"** ở cuối mỗi phần; đổi tab không về đầu trang. |
| 3b | Biểu đồ: tưởng nội dung đầu là của mình | Màn mở sẵn ô **số lặp nhiều nhất** (`NumerologyScreen.tsx:276-277`) → đoạn đầu tiên trông như "kết luận" về họ; gợi ý chạm chỉ là chữ nhỏ. |
| 3c | Diễn giải không kết hợp | Mọi khối là **từng số riêng lẻ**; chỉ "Hai hệ" (Mặt Trời × số chủ đạo, bản nháp) và AI Báo cáo tổng hợp (chưa bật) có kết hợp. |
| 3d | Đỉnh cao/Thử thách sơ sài | Mỗi mục 25–45 từ cùng một khuôn ("Giai đoạn này có thể nghiêng về…"), không liên hệ số chủ đạo, thử thách không có tuổi, không nối với giai đoạn (`numerology-blocks.json:279-310`, `NumerologyTime.tsx:77-92`). |
| 4 | Council máy móc | **Một lần gọi, một prompt đóng tất cả** (`ai-council/index.ts:440-495`); mỗi người dẫn chỉ có `{name, displayRole}` (`index.ts:315-333`) — không triết lý, không giọng; prompt đòi "ngắn", khuôn JSON cứng `lens/kind`; hồ sơ sâu 24–39 KB chỉ có cho 5 sách và chỉ dùng ở chat. Câu "để tự phản chiếu" là chữ của app (`AiCouncilRoom.tsx:171,520`), không phải của AI. |
| 5 | Nút Oracle | `App.tsx:6530-6541`, hiện ở Nhật ký, Tôi, Bản đồ số, Một câu, Hộp thư; tab "Trò chuyện" đã mở Hub có Oracle đứng đầu → nút thừa. |
| 6 | Hợp số/so sánh sao kém hấp dẫn | Hợp số chỉ là thẻ chữ; synastry dùng một bộ chữ cho mọi quan hệ, hai chiều cùng chữ (`synastry.ts:79-85,124`); `/compare` web chỉ so cung Mặt Trời. |
| 7a | Lá hôm nay | Hero luôn hiện **mặt lưng** (`HomeExperience.tsx:147`) dù đã rút; không có hiệu ứng ở Trang chủ (nghi thức thở/lật đã có ở `TarotCardFlight.tsx` nhưng không dùng). |
| 7b | "Đọc chuyên sâu" tưởng lỗi | Bấm → `setReading` **thay tại chỗ** phần "Tóm lại" (`App.tsx:5487-5605`), không cuộn tới, chỉ đổi chữ nút, không spinner; prompt chung, 2000 token, không giọng người đọc (`tarot-prompt.ts:157-175`). "Hợp nhất với câu hỏi này" nằm **cuối trang**, tách xa. |
| 7c | Nút cuộn lên | `bottom:24` (`App.tsx:10095`) đè **dock kết quả** ("Lưu / Hỏi tiếp / ⋯") — thanh tab đã ẩn ở Tarot. |

## Phần B — Sửa quy trình & bộ skills/agents (làm đầu tiên)

1. **Skill mới `nilaza-ux-design-gate`** (`skills/nilaza-ux-design-gate/`): bước bắt buộc trước code cho mọi việc chạm giao diện:
   - Rà tác động hệ thống (màn nào, luồng nào, dữ liệu, Admin, chia sẻ, Premium).
   - Kiểm có thiết kế trên Artifact chưa (sổ `docs/design/ARTIFACT_REGISTRY.json`: màn → link Artifact → trạng thái `draft/owner-approved`). Chưa có → phân tích UI/UX (mục tiêu người dùng, hành vi, cảm xúc, điểm rơi) → vẽ prototype trên Artifact dùng **Design System Nilaza** → hội đồng khách hàng phản biện → Owner duyệt.
   - **Cấm code** khi màn chưa có prototype/ảnh/video được duyệt.
   - Tham chiếu: `references/ux-analysis-template.md`, `references/design-system-rules.md`.
2. **Skill mới `nilaza-customer-panel`** + `references/personas/*.md` (5 chân dung, mở rộng từ 3 vai trong `docs/CUSTOMER_PERSPECTIVE_QA.md`): Gen Z tò mò khám phá; người đang rối chuyện tình cảm; người tìm hiểu sâu/học thuật; người lướt mạng xã hội thích chia sẻ (đối tượng lan truyền); người cân nhắc trả tiền Premium (hoài nghi, nhạy giá). Mỗi chân dung có: bối cảnh, động cơ, nỗi sợ, hành vi cuộn/đọc, lý do mua/không mua, lý do chia sẻ, câu họ hay nói. Chạy **song song mỗi chân dung một sub-agent** "dùng thử" prototype (Artifact) hoặc bản chạy thật, trả về: chỗ bỏ đi, chỗ bối rối, chỗ muốn chia sẻ, chỗ muốn trả tiền; điều phối viên gộp thành biên bản phản biện cho team UI/UX. Ghi chú rõ: chân dung là **giả thuyết** cho tới khi có nghiên cứu khách thật.
3. **Cập nhật `nilaza-plan-qc`** (v1.8.0): thêm "Cổng thiết kế" và "Cổng khách hàng & hành vi mua" vào quy trình; bảng **định tuyến model** cho sub-agent: Fable 5.2 / Opus 5.5 cho code phức tạp + hiệu năng + hình ảnh và thiết kế prototype, effort theo tính chất và độ khó; Sonnet 5.5 (ưu tiên effort High; Medium chỉ cho việc thuần cơ học — Owner chỉnh 29/11) cho viết nội dung, kiểm thử, sửa lỗi, rà soát; điều phối viên giữ kết quả cuối.
4. **`scripts/feature-preflight.mjs`**: thêm trường bắt buộc khi `writeScope` chạm `apps/mobile/src/**/*.tsx`, `apps/web/**`, `apps/admin/src/**`:
   - `designReview {artifactUrl (https://claude.ai/...), screens[], ownerApproval, status}` — thiếu → preflight **thất bại**.
   - `customerReview {personas[], recordPath, purchasePsychology, shareMotivation}`.
   - Cho phép `designReview.exempt` kèm lý do chỉ với sửa lỗi không đổi bố cục (vd sửa vị trí nút).
   - Thêm test cho bộ kiểm.
5. **`packages/agent-config/feature-workflows.json`**: chuyển `customer_perspective` thành **trước khi code** (giữ cả vòng sau code).
6. Sửa trôi tài liệu: `AGENTS.md` (thiếu 2 skill), `skills/README.md` (sync sang cả `~/.claude`), `docs/AGENT_TASK_ROUTER.md` (bỏ trỏ `design/` bị gitignore, trỏ sổ Artifact), `CLAUDE.md` (thêm 2 dòng cổng thiết kế/khách hàng); `scripts/sync-project-skills.mjs` thêm 2 tên skill mới; cập nhật `skills/manifest.json` → `npm run skills:validate` → `npm run skills:sync`.

## Phần C — Thiết kế trên Artifact (chưa code)

- **C0 Design System Nilaza** (Artifact, từ loại Design System): gộp token từ `theme.ts` + `BRAND_GUIDELINES.md`; quyết định một bảng màu nền tối duy nhất (thay bảng riêng của Bản đồ số), thang chữ, bo góc, thẻ, chip, nút, "khối đọc" (reading block), thẻ chương, thẻ chia sẻ, chuyển động (thở/lật 800–1500 ms, giảm chuyển động).
- **C1 Prototype** (một Artifact thiết kế, nhiều màn), mỗi nhóm qua hội đồng khách hàng rồi Owner duyệt:
  1. **Tarot** — Lá hôm nay (mặt lá đã rút + 2–3 câu + mở rộng); nghi thức chạm: lá phập phồng → "Hít chậm… thở sâu" → lật; màn kết quả mới: bấm "Đọc chuyên sâu" → chuyển sang **khối "Bài đọc chuyên sâu"** riêng, cuộn tới, có tiến trình từng bước (đọc từng lá → nối các lá → câu trả lời), giữ "Tóm lại" miễn phí phía trên; ngay sau bài đọc là **"Hỏi tiếp với [người đọc hợp nhất]"** (gộp 2 khu vực làm một mạch "Đi sâu hơn"); nút cuộn lên nằm trên dock.
  2. **Bản đồ số** — mạch đọc theo chương: cuối mỗi phần có thẻ "Tiếp: Biểu đồ của bạn →", đổi phần về đầu trang, thanh chương dính đỉnh có dấu đã đọc; Biểu đồ mở bằng **"Biểu đồ của bạn nói gì"** (tóm tắt kết hợp) thay vì mở sẵn một ô, ô có hiệu ứng mời chạm; khối "Khi các số của bạn gặp nhau"; Đỉnh cao/Thử thách dạng dòng thời gian tuổi.
  3. **Hợp số + So sánh bản đồ sao** — "câu chuyện hai người": bìa đôi (tên/nhãn, hai số/hai cung), 3 chương (Điểm hút nhau · Chỗ dễ va · Điều mỗi người cần), câu hỏi cho hai người; thẻ chia sẻ 4:5 + Story 9:16 (theo hệ thẻ chia sẻ v2) không lộ ngày sinh người kia.
  4. **Council** — bố cục mỗi người dẫn có "chữ ký" (biểu tượng, màu, câu mở đặc trưng), nội dung tự do hơn; tuyên bố "AI có thể sai / để tự phản chiếu" gom vào **một dòng nhỏ có thể mở** ở cuối.
  5. **Bỏ nút Oracle nổi** — Oracle đứng đầu tab Trò chuyện, ô hỏi ở Trang chủ, lối vào theo ngữ cảnh ("Hỏi Oracle về lá này/số này") cuối các bài đọc.
- Ghi tất cả link vào `docs/design/ARTIFACT_REGISTRY.json`.

## Phần D — Triển khai theo lô (mỗi lô: hồ sơ `docs/feature-plans/*.json` + preflight → nhánh ngắn từ `origin/main` → PR → CI xanh → Owner duyệt gộp `main`)

| Lô | Nội dung | Đội (model) | Cổng Owner riêng |
|---|---|---|---|
| **L0** | Phần B (quy trình, skills, preflight) | Sonnet 5.5 high (tài liệu/skill), Opus 5.5 (bộ kiểm preflight + test) | duyệt gộp |
| **L1** | C0 Design System + C1 prototype 5 nhóm; hội đồng khách hàng phản biện | Fable 5.2 (thiết kế), 5 × Sonnet 5.5 medium (chân dung) | **duyệt thiết kế** trước mọi lô code |
| **L2 Tarot** | Lá hôm nay mặt lá + tóm tắt + mở rộng (tái dùng `TarotCardFlight`, `TodayCardReflection`); nghi thức thở/lật; luồng Đọc chuyên sâu mới (khối riêng, cuộn tới, tiến trình, không thay "Tóm lại"); gộp "Hợp nhất với câu hỏi này" ngay dưới bài đọc; sửa nút cuộn lên (nâng trên dock) | Opus 5.5 high (UI/animation, tách khối kết quả khỏi `App.tsx`), Sonnet 5.5 (test) | duyệt gộp |
| **L2b Tarot AI** | Prompt đọc chuyên sâu: cấu trúc bắt buộc (trả lời thẳng → từng lá trong vị trí và câu hỏi → chỗ các lá gặp/lệch → điều nên làm → câu hỏi tiếp cho người đọc), độ dài mục tiêu, nâng `maxOutputTokens`; chạy thử 20 câu trong Admin Eval | Opus 5.5 (prompt + handler), Sonnet 5.5 (eval) | **duyệt deploy `ai-tarot-reading`** + prompt |
| **L3 Bỏ Oracle nổi** | Xóa `oracleLauncher`, thêm lối vào theo ngữ cảnh | Sonnet 5.5 medium | duyệt gộp |
| **L4 Thần số – sửa lỗi Hợp số** | Khối người ấy viết ngôi thứ ba, tra theo **loại số + gốc số**; phần chung tra theo **cặp số** (45 cặp gốc + 11/22) thay chẵn/lẻ; nhãn trên = tổng hợp nhất quán với thẻ dưới; 11 ≠ 2; test chống trùng chữ A/B | Opus 5.5 (logic + test), Sonnet 5.5 high (viết 45+ đoạn cặp số) | **duyệt nội dung** (qua `nilaza-content-review`) |
| **L5 Thần số – diễn giải kết hợp** | Lớp "Khi các số của bạn gặp nhau": quy tắc ghép trên máy (số chủ đạo × biểu đạt × linh hồn theo nhóm hòa/căng/bổ sung, số lặp, mũi tên trống) + mẫu câu đã duyệt; viết lại Đỉnh cao/Thử thách (mỗi số: đời đang đòi gì, cảm giác bên trong, dấu hiệu, cạm bẫy, câu hỏi; ghép với giai đoạn + số chủ đạo; thử thách có tuổi và nối với đỉnh cao) | Sonnet 5.5 high (nội dung, nhiều vòng review), Opus 5.5 (bộ ghép + UI) | **duyệt nội dung** |
| **L6 Bản đồ số – điều hướng** | Mạch chương, thẻ "Tiếp theo", về đầu trang, Biểu đồ không mở sẵn ô, liên kết chéo từ Trang chủ/Tôi là ai; chuyển màn Bản đồ số sang token chung | Opus 5.5 high | duyệt gộp |
| **L7 Council thử mù** | Bản A: một lượt + "thẻ giọng nói" đầy đủ mỗi người dẫn; Bản B: mỗi người dẫn một lượt song song có prompt/hồ sơ riêng + một lượt tổng hợp. Viết "thẻ giọng nói" (triết lý cốt lõi, cách nhìn vấn đề, nhịp câu, ẩn dụ quen dùng, điều không bao giờ nói) cho các người dẫn có trong Council; bỏ "concise"; tuyên bố gom vào dòng nhỏ ở app. Chạy 20 câu trên Admin Eval, Owner đọc mù chọn | Opus 5.5 (backend), Sonnet 5.5 high (thẻ giọng nói + review `persona-fidelity`) | **duyệt deploy `ai-council`**, prompt, ngân sách thử |
| **L8 Hợp số & So sánh sao – kể chuyện, chia sẻ** | Giao diện "câu chuyện hai người", thẻ chia sẻ mới, synastry tách chữ theo chiều; trang `/compare` web nâng theo | Opus 5.5 high (UI + thẻ ảnh), Sonnet 5.5 (nội dung) | duyệt gộp; deploy web/`share-events` nếu cần |
| **L9 Dọn hệ thiết kế** | Thay màu/bo góc cứng bằng token ở các màn đã chạm; thêm bộ kiểm đếm màu cứng (chỉ được giảm) | Sonnet 5.5 medium | duyệt gộp |

Thứ tự: L0 → L1 → (L2 + L2b + L3) → (L4 → L5 → L6) → L7 → L8 → L9. Lô không chung tệp có thể chạy song song bằng sub-agent ở worktree riêng; điều phối viên (phiên này) gộp kết quả, rà diff, chạy kiểm tra, báo cáo Owner. Không SQL/deploy/đổi cài đặt khi Owner chưa duyệt từng lần. Cuối mỗi lô cập nhật `PLAN.md` (mục mới "11. Chất lượng nội dung & trải nghiệm").

## Tệp chính sẽ chạm
- Quy trình: `skills/nilaza-plan-qc/**`, `skills/nilaza-ux-design-gate/**` (mới), `skills/nilaza-customer-panel/**` (mới), `skills/manifest.json`, `scripts/feature-preflight.mjs`, `scripts/sync-project-skills.mjs`, `packages/agent-config/feature-workflows.json`, `AGENTS.md`, `CLAUDE.md`, `docs/AGENT_TASK_ROUTER.md`, `docs/design/ARTIFACT_REGISTRY.json` (mới).
- Tarot: `apps/mobile/src/features/home/HomeExperience.tsx`, `TodayCardReflection.tsx`, `features/tarot/TarotCardFlight.tsx`, `TarotResultView.tsx`, `TarotDeepAnalysis.tsx`, `ReaderSuggestPanel.tsx`, `App.tsx` (drawCards, nút cuộn lên), `supabase/functions/_shared/tarot-prompt.ts`, `model-router.ts`.
- Thần số: `features/numerology/{NumerologyScreen,NumerologyTime,NumerologyCompat}.tsx`, `content.ts`, `compat.ts`, `packages/content/data/numerology-blocks.json`, `numerology-reading-extra.json`.
- Council: `supabase/functions/ai-council/{index,council-prompt}.ts`, `packages/agent-config/prompt-library.json`, `features/council/AiCouncilRoom.tsx`, dữ liệu persona mới (thẻ giọng nói).
- Oracle: `App.tsx` (`oracleLauncher`), `features/chat/ChatHub.tsx`.

## Kiểm chứng
- Mỗi lô: `npm run feature:preflight`, `mobile:check` (tsc + test), `validate:data`, `skills:validate`, Deno test cho Edge Function đổi; test mới: chống trùng chữ A/B trong Hợp số, nhãn trên/dưới nhất quán, preflight thất bại khi thiếu `designReview`.
- So prototype với bản chạy thật: chạy web preview/Expo, chụp màn đặt cạnh Artifact; hội đồng khách hàng dùng thử bản chạy thật (vòng sau code).
- AI: chạy 20 câu tiếng Việt trên Admin Eval (Tarot sâu, Council A/B) — chỉ sau khi Owner duyệt deploy; Owner đọc mù.
- Ghi rõ **chưa kiểm** trên điện thoại thật cho tới khi Owner thử bản build Android mới (Back, TalkBack, chữ lớn 150–200%, giảm chuyển động).
