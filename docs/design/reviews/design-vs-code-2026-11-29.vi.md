# Rà soát "Thiết kế ↔ Mã" và kế hoạch tái cấu trúc Nilaza (29/11/2026)

> **Tình trạng:** Owner duyệt kế hoạch này ngày 29/11/2026. Sổ đối chiếu từng artboard ↔ mã nằm ở [`docs/design/SCREEN_CONTRACTS.json`](../SCREEN_CONTRACTS.json) (65 màn, kiểm bằng `npm run design:contract-check`). Khi một bước R1–R7 sửa màn nào, cập nhật dòng của màn đó trong sổ trong cùng PR.

## Bối cảnh
Owner rà canvas **"Nilaza – Thiết kế lại Tarot & Astrology"** (https://claude.ai/artifact/UyhXpoqEUT3RMFJzgPUJ8y, trang `thiet-ke-lai`, 12 hàng, ~53 màn) và thấy phần lớn vấn đề đã được tính trong thiết kế (đặc biệt mục 10 – Lô C), nhưng app thật không làm theo. Yêu cầu: rà soát, đánh giá đúng / thiếu / sai, lập kế hoạch tái cấu trúc cả UI/UX lẫn logic, ghi lại để Owner duyệt trước khi triển khai.

Cách rà: đọc từng artboard trên canvas (bản v87) rồi đối chiếu mã ở `main` (commit 27ed366). Mục 10 tôi tự đọc; hàng 1–9, 11–12 chia cho 3 trợ lý chỉ đọc. **Chưa chạy app, chưa thử trên điện thoại** — mọi kết luận là từ đọc mã.

---
## Phần 1 — Mục 10 "Lô C" (tự kiểm)

**Phát hiện quan trọng:** Lô C *không thiếu backend*. Đã code, gộp `main` (PR 61, 65), áp 2 migration và deploy 4 hàm lên Singapore ngày 24/11 (`PLAN.md` dòng 21). Thứ sai là **cách lắp màn kết quả**: các thành phần mới được *gắn thêm* vào màn kết quả cũ trong `App.tsx` thay vì dựng lại màn theo artboard.

| Artboard | Phần tử thiết kế | Trạng thái | Bằng chứng |
|---|---|---|---|
| TarotFreeNote | Hộp "Lời nhắn riêng" ngay dưới "Tóm lại", badge, câu "nhu cầu" lớn, 2–3 đoạn, câu hỏi người thật, dòng nguồn AI, "Đúng / Chưa" | ĐÚNG | `features/tarot/TarotFreeNote.tsx:105-196`, gắn ở `App.tsx:8651` (children ngay sau Tóm lại, `TarotResultView.tsx:74`) |
| | Màu badge teal, nền hộp chuyển sắc | KHÁC nhẹ | badge nền vàng, nền phẳng `#1F1B17` (`TarotFreeNote.tsx:220-223`) |
| | **"BÁO CÁO ĐẦY ĐỦ · 9 PHẦN"**: phần 1 đọc được, 2–9 có khóa, một dòng mờ, nút "Mở báo cáo đầy đủ" → Premium, "Báo cáo được lưu" | **THIẾU** | Không có ở đâu. Thay bằng khung cũ `TarotDeepAnalysis.tsx` (3 gạch đầu dòng + "Đọc chuyên sâu cho câu hỏi này"). Owner đã duyệt hướng này ngày 21/11 (Q3: Free xem mục lục + phần đầu, phần sau mờ). Prompt đọc sâu không có khuôn 9 phần (`_shared/tarot-prompt.ts:173-174`: summary/reflection/sections tự do) |
| | Bấm đọc sâu → kết quả là khối riêng | **SAI** | `onRetryInterpretation` thay *tại chỗ* "Tóm lại" và từng lá (`App.tsx:8686-8690`, `5487-5605`) → người dùng tưởng lỗi (vấn đề 7b của Owner) |
| | 3 thẻ lá thu gọn, đặt **sau** báo cáo | KHÁC | Thẻ đầu tiên mở sẵn (`TarotResultView.tsx:46`); thêm "Đọc thêm diễn giải" + "Câu hỏi để viết" sau thẻ |
| | Thẻ gọn **"HỎI TIẾP VỚI [người dẫn] · lý do"** → mở màn Gợi ý người dẫn | **SAI** | Không có thẻ gọn. Cả bảng `ReaderSuggestPanel` nằm **cuối trang**, sau "Câu hỏi để viết" (`App.tsx:8696-8709`) → "Hợp nhất với câu hỏi này" xa và rời (vấn đề Owner nêu) |
| | Dock "Lưu trải bài / Hỏi tiếp / ⋯" | ĐÚNG | `TarotResultView.tsx:140-171` |
| | Dòng đầu "TÌNH YÊU · 3 LÁ · [BỘ BÀI]" | CHƯA KIỂM | |
| ReaderSuggest | Là **màn riêng** "Ai nên đi tiếp cùng bạn?" | **SAI** | Nhúng trong trang kết quả; nút "Hỏi tiếp" ở dock mở thẳng trò chuyện (`App.tsx:8817`), bỏ qua màn gợi ý |
| | Chip "Nilaza hiểu bạn đang hỏi về…" + "Không đúng?" | ĐÚNG | `ReaderSuggestPanel.tsx:157-166` |
| | Thẻ chính: lý do nối câu hỏi + lá, 2 dòng "Khớp…", 2 câu mở đầu, nút "Hỏi tiếp với…" | ĐÚNG | `:168-207`; luật chọn theo chủ đề + câu hỏi + lá ở `readerSuggest.ts`, tầng AI `reader_router` khi luật chưa chắc (`:98`) |
| | "Hoặc nhìn theo góc khác" (2 người) + "Xem tất cả" | ĐÚNG | `:209-242` |
| | Nhắc nhẹ khi chọn lệch chủ đề, 1 lần mỗi trải bài, không chặn | ĐÚNG | `ReaderMismatchSheet` + `App.tsx:7748-7760` |
| TarotNoteStates | Đang viết (skeleton) | ĐÚNG, thiếu câu "đọc từng lá trong lúc chờ" | `TarotFreeNote.tsx:198-217` |
| | Chưa đăng nhập | ĐÚNG | `:148-158` |
| | Đã dùng lượt hôm nay: nêu câu hỏi đã dùng, "Đọc lại lời nhắn đó", nút "Mở báo cáo đầy đủ" | **THIẾU một phần** | chỉ một câu chung (`:160-164`) |
| | Lỗi/mất mạng, không chữ dự phòng | ĐÚNG | `:184-193`; máy chủ trả 503 `note_unavailable` |
| | Khủng hoảng → thẻ 115 | ĐÚNG | `:109` |
| AdminModelCampaigns | Tuyến model theo tính năng (tarot_note, tarot_reading, reader_router) | ĐÚNG | `apps/admin/model-campaigns.js`, `model-providers.js:43` |
| | Chiến dịch A/B/C, chia cố định theo người dùng, bảng chỉ số, cảnh báo dừng sớm, Chọn bản thắng / Tạm dừng / Sửa tỉ lệ | ĐÚNG (cảnh báo không tự dừng — đúng ý thiết kế) | `model-campaigns.js:7-32,166-219` |
| | Cột "Mở báo cáo", "Hỏi tiếp" | THIẾU | không có trong bảng (`:182`); và "Mở báo cáo" chưa thể đo vì chưa có báo cáo 9 phần |
| | "Thử mù trước khi chạy thật" 20 câu, ẩn tên model | THIẾU ở trang này | đề xuất Eval Arena ghi trong PLAN, chưa làm |
| | "Gợi ý người dẫn · số đo" Luật vs Luật+AI | THIẾU | không có bảng so sánh |

**Chưa kiểm chứng ở Lô C (theo PLAN):** gọi thật lời nhắn và gợi ý người dẫn khi đã đăng nhập; gọi thật model `jev`; trang Admin trên bản thật; bản Android có Lô C chưa được thử trên điện thoại.

---
## Phần 2 — Các hàng khác (từ 3 trợ lý)

### Hàng 1 — Vòng lặp hằng ngày (Trang chủ, Lá hôm nay, Onboarding, Khám phá)
- **Đúng:** bố cục Trang chủ, ô Bầu trời bấm được, ô năng lượng cung, ô "Hỏi Nilaza" + 3 gợi ý, "Viết về một mối quan hệ" mở Nhật ký, "Đọc tiếp"; Lá hôm nay đủ ảnh/từ khóa/thông điệp/việc nhỏ/tâm trạng + Lưu/Hỏi sâu/Chia sẻ; Onboarding 2 bước đúng lời; Khám phá đủ khối Tarot.
- **Sai / thiếu:**
  - **Nút Oracle nổi vẫn còn** trên Tarot, Nhật ký, Hồ sơ (`App.tsx:5963, 6531-6541`) — trái quyết định "bỏ hẳn".
  - Mục tiêu onboarding chỉ cá nhân hóa 2/5 (`topicForGoal`, `HomeExperience.tsx:63`): Chữa lành / Quyết định / Tò mò rơi về "Bản thân".
  - "Đổi chủ đề" chỉ xoay vòng 3 chủ đề, không có bảng chọn, thiếu "Quyết định".
  - Ô Bầu trời thiếu tên pha trăng + một câu gợi ý.
  - Lá hôm nay thiếu tab góc nhìn Tình yêu / Công việc / Bản thân.
  - "Hai bạn hợp nhau?" bị thay bằng "Hỏi về một người" → lối vào Hợp nhau không có ở Trang chủ.
  - "Một câu cho hôm nay" mang tên "Lời người xưa"; ô mục tiêu là chip chữ, không icon.

### Hàng 2 — Tarot "từ 6 bước còn 3"
- **Đúng:** một màn Hỏi gộp câu hỏi + chủ đề + kiểu trải + bộ bài; nhận câu hỏi thật và gợi cách hỏi nhẹ hơn; chọn chủ đề tự động; trạng thái chọn màu vàng; quạt 78 lá vuốt được; tiến trình theo vị trí; kết quả "Tóm lại" trước; dock luôn ở đáy; tên lá tiếng Việt; nút cuộn lên đã nâng (`App.tsx:8781`, cần kiểm trên máy).
- **Thiếu:** **gợi ý bộ bài theo chủ đề** (hỏi tình yêu không tự đề xuất Rose Mirror; ô "Trải bài tình yêu" ở Trang chủ cũng không đặt bộ bài, `App.tsx:4723`).

### Hàng 6 — Tarot v2 (logic rút, AI, nghi thức, thư viện, kiểu trải)
- **Đúng (trong mã):** cùng kiểu trải + chủ đề trong ngày → cùng bài; rút không bị giới hạn bởi lượt AI (tối đa 3 trải/ngày); rút miễn phí ra bài đọc Nilaza, AI chỉ khi bấm; khách rút được nhưng nghĩa khóa và mang bài theo khi đăng nhập; lá làm rõ miễn phí; `readingGuide` gửi cho AI.
- **Sai / thiếu:**
  - Xác nhận AI là **hộp thoại hệ thống** `Alert` (`App.tsx:6079-6095`), không phải bottom sheet `TarotAISheet`: thiếu 3 dòng giá trị, chip mức "Sâu", **thanh năng lượng**, "nhả tiếp lúc 00:00", các trạng thái khách / hết năng lượng / đang viết / lỗi "thử lại, còn 2 lần".
  - **Nghi thức** gần như chưa có: không có cảnh thở 4-2-6, phát sáng, bụi sao, âm thanh + công tắc; chỉ có hiệu ứng lá bay (`TarotCardFlight.tsx`). Lá hôm nay không có nghi thức 10 giây.
  - **3 kiểu trải mới** (Đầu–Tim–Tay, Công việc 4 lá, Celtic) và **bảng chọn kiểu trải theo mục đích** chưa có (chỉ 5 kiểu).
  - Thư viện 5 lớp: lá ngược theo chủ đề mới có mẫu 6 lá (~390 đoạn còn thiếu).
  - Bộ bài Premium: chưa nhóm "Miễn phí / Premium", nhãn "Đã gồm"/"Sắp ra mắt".

### Hàng 4, 7, 8, 12 (Trò chuyện, Hội đồng, Nhật ký, Hồ sơ, Đăng nhập, Thư viện lá, Premium, Admin)
- **Đúng phần lớn:** Hub trò chuyện (Tiếp tục → Oracle → Hội đồng, lưới người dẫn), Hội đồng 1 màn 3 người dẫn + ô nhập cố định + 1 lượt/ngày (máy chủ chặn), Nhật ký dải 7 ngày, Hồ sơ có Xóa tài khoản, Premium 11 trạng thái, Admin Free/Premium có nháp → xem thử → Owner xuất bản → quay lại bản trước.
- **Thiếu / sai:**
  - Đăng nhập Google **không có** (mọi nút xã hội `signsIn:false`, `auth/AuthFlow.tsx:192-193`).
  - Bộ bài/người dẫn khóa vẫn ghi **"Sắp ra mắt"**, không có lối "Xem gói Premium" (`App.tsx:1125,8356,8369,8429`; `ChatHub.tsx:168,180`).
  - Bản đồ sao "Đọc sâu": thiếu chọn chủ đề, câu đồng ý mỗi lượt, thanh năng lượng, trạng thái hết lượt (`astrology/AiDeepRead.tsx`).
  - Thư viện Hội đồng: chỉ 4 mẫu cùng 3 người dẫn, không có biên bản mẫu miễn phí, chỉ 1 hội đồng riêng (thiết kế: tới 10).
  - Hồ sơ thiếu công tắc "Cho Oracle đọc Nhật ký"; nhóm Tài khoản / Cá nhân hóa / Riêng tư chưa tách.
  - Thư viện lá thiếu ô tìm kiếm.
  - Premium thiếu thẻ "Lỗi thanh toán" (máy chủ biết `past_due` nhưng app không hiện).
  - Admin Free/Premium: app mới tuân theo cho **1** tính năng (Một câu cho hôm nay); 4 tính năng mới (Bói Kiều, Rune, Big Five, Enneagram) chưa có mã.
  - Còn một màn Hội đồng cũ (`CouncilHub`, `App.tsx:6973-7080`) trộn tiếng Anh, có vẻ không còn lối vào.

### Hàng 3, 9 — Bản đồ sao, Bầu trời hôm nay, Thần số (Bản đồ số), Tôi là ai
- **Đúng phần lớn:** Hub Bản đồ sao (Big 3, câu tóm, thẻ "Hôm nay" Nghiêng về / Nhẹ tay với, Hợp nhau, 12 cung, lá số đã lưu); nhập ngày sinh kiểu Việt + chế độ giờ sinh + "Tính ngay trên máy"; lá số mở bằng câu tóm + tab chủ đề, bánh xe thu gọn; Bầu trời hôm nay đủ (trăng, dải 7 ngày, ca thiếu giờ sinh); Bản đồ số đủ 4 tab, Cách tính, lưới ngày sinh, Nhịp, báo cáo tổng hợp; Tôi là ai đủ (và "Hai hệ cùng nhìn bạn" còn đi trước thiết kế).
- **Sai / thiếu:**
  - **Màn xác nhận ngày sinh hiện "Khoảng UTC", "hệ nhà Whole Sign"** ngay luồng chính (`AstrologyExperience.tsx:1388-1399`) — thiết kế ghi rõ không hiện.
  - Hub không có tranh 12 cung, không có ô **Lịch trăng**; nút "⋯" (múi giờ, sao lưu) không nằm ở đầu hub.
  - Lá số: chỉ 1 nút "Đọc sâu" cố định, thiếu **3 chip "Hỏi Nilaza về lá số"**; thiếu thanh dính "Lưu lá số / So với một người".
  - Bầu trời hôm nay thiếu thẻ "Lời nhắn riêng · AI".
  - Bản đồ số: **màu riêng `#9FD3CF`, bo góc riêng** (không theo token), **ô lưới mở sẵn**, không có liên kết "phần tiếp theo"; **Hợp số tra theo gốc số** nên A và B ra chữ giống nhau (đúng lỗi Owner nêu, đã có trong L4).
  - Nội dung Đỉnh cao / Thử thách còn mỏng (đã có trong L5).

### Hàng 5 — Xem tướng mặt
- **Chưa có gì** ngoài dòng xám "Xem tướng mặt · Sắp có" ở Khám phá. Không camera, không đồng ý 18+, không lưu đồng ý, không xóa/thu hồi. PLAN ghi "cần Owner + luật sư" → **không đưa vào đợt tái cấu trúc này**; chỉ đề xuất ẩn dòng "Sắp có" nếu Owner muốn.

### Hàng 11 — Soi chiếu mới
- **Đúng:** "Lời người xưa" (303 trích dẫn, 1 lần/ngày, Free/Premium) — đã theo quyết định 28/11 nên **canvas cũ hơn mã** (canvas vẫn vẽ 5 tab sách và tên "Một câu cho hôm nay").
- **Thiếu:** Vận 9 có bộ não ở máy chủ (`ai-persona-chat` v13) nhưng **app không có lối vào** (chip "Vận 9 là gì?", "Gieo một quẻ"); **Bói Kiều, Rune, Big Five, Enneagram** chỉ có khóa Free/Premium, chưa có dữ liệu, màn hay trạng thái — đúng như PLAN ghi "Đợt 2". Ghi chú trên canvas "chưa có trong mã" cho cả hàng đã lỗi thời một phần.

---
## Phần 3 — Vì sao mã lệch thiết kế (nguyên nhân gốc)

1. **Giao việc theo "backend/tính năng", không theo "màn hình".** Lô C được chia thành "lời nhắn", "gợi ý người dẫn", "chiến dịch model" → mỗi phần làm đúng logic, rồi *gắn thêm* vào màn kết quả cũ. Không ai chịu trách nhiệm "màn kết quả phải giống artboard TarotFreeNote".
2. **`App.tsx` khổng lồ (~10.000 dòng) giữ toàn bộ màn kết quả Tarot.** Sửa bố cục ở đó rủi ro cao, nên người làm chọn cách chèn `children` vào chỗ trống thay vì dựng lại thứ tự khối.
3. **Không có bước "so ảnh chụp với artboard" trước khi gọi là xong.** Kiểm tra chỉ là test + typecheck + preflight (kiểm hồ sơ, không kiểm hình). App chưa được thử trên điện thoại sau Lô C.
4. **Phần Premium bị bỏ qua vì `premiumOnSale:false` / `mode:"all_premium"`.** Báo cáo 9 phần, nhãn "Xem gói Premium", thẻ lỗi thanh toán đều phụ thuộc Premium → bị coi là "làm sau" dù Owner đã duyệt hướng ngày 21/11.
5. **Canvas và mã không có sổ đối chiếu.** Ghi chú trên canvas ("đề xuất, chưa có trong mã") không được cập nhật; khi quyết định đổi (Lời người xưa 28/11) canvas không sửa theo → không ai biết bản nào là đúng. `ARTIFACT_REGISTRY.json` mới ghi mức artifact, chưa ghi mức artboard → mã.
6. **Quyết định nằm rải rác** (PLAN, tài liệu đề xuất, ghi chú canvas, trò chuyện) → các lô sau không đọc lại quyết định cũ (vd: "bỏ hẳn Oracle nổi", "không hiện UTC/Whole Sign").

Cổng thiết kế L0 (29/11) chặn được nguyên nhân 3 một phần cho việc *mới*, nhưng chưa xử lý phần *đã lệch* và chưa có sổ artboard → mã.

---
## Phần 4 — Kế hoạch tái cấu trúc (đề xuất, chờ Owner duyệt)

Nguyên tắc: **làm theo màn hình**, mỗi màn có "hợp đồng" artboard ↔ thành phần mã ↔ trạng thái; một màn chỉ "xong" khi có ảnh chụp đặt cạnh artboard và hội đồng khách hàng chấm lại. Gắn vào các lô L0–L9 đã duyệt, không tạo lô trùng. Mỗi bước: hồ sơ `docs/feature-plans/<tên>.json` → `npm run feature:preflight` → code → kiểm → báo cáo → xin duyệt commit/merge/push một lần (nhắc: mỗi push `main` tự deploy Admin staging).

### R0 — Hợp đồng Thiết kế ↔ Mã (làm đầu tiên, không đổi giao diện)
- Thêm sổ **`docs/design/SCREEN_CONTRACTS.json`** (hoặc mở rộng `ARTIFACT_REGISTRY.json`): mỗi artboard → màn/thành phần mã (`features/tarot/TarotFreeNote.tsx`…) → trạng thái `done | partial | missing | different | superseded` → quyết định Owner liên quan → bằng chứng (ảnh chụp).
- Nạp toàn bộ kết quả rà soát này vào sổ (≈53 màn).
- Bộ kiểm preflight: hồ sơ có writeScope UI phải nêu `contractScreens` và, khi đóng lô, có ảnh chụp sau code; thêm script `npm run design:contract-check` báo màn nào lệch.
- Sửa ghi chú lỗi thời trên canvas (Lời người xưa, hàng 11, các ghi chú "chưa có trong mã" của Lô C) — Owner đồng ý 29/11.
- Lưu bản rà soát này thành `docs/design/reviews/design-vs-code-2026-11-29.vi.md`.
- Model: Sonnet 5.5 high (tài liệu, sổ), Opus 5.5 (script kiểm + test). Duyệt: gộp.

### R1 — Màn kết quả Tarot theo artboard (trọng tâm mục 10; = L2 + L2b mở rộng)
1. **Tách màn kết quả khỏi `App.tsx`** → `features/tarot/result/TarotResultScreen.tsx` + hook trạng thái; không đổi giao diện, test giữ nguyên hành vi. (Opus 5.5 high)
2. **Sắp lại thứ tự khối:** dòng đầu "CHỦ ĐỀ · N LÁ · BỘ BÀI" → câu hỏi → lá → Tóm lại → Lời nhắn riêng → **khối Báo cáo** → **thẻ gọn "HỎI TIẾP VỚI [người dẫn] · lý do"** → 3 thẻ lá **đều thu gọn** → Câu hỏi để viết. Dock giữ nguyên.
3. **Đọc sâu thành khối riêng**, không ghi đè "Tóm lại" và nghĩa từng lá; cuộn tới khối, có tiến trình.
4. **Báo cáo 9 phần:** prompt + khuôn trả về cố định 9 phần trong `_shared/tarot-prompt.ts` và handler `ai-tarot-reading` (kiểm đủ 9 phần, không chữ dự phòng); lưu báo cáo theo trải bài để "Báo cáo được lưu" và đọc lại; app hiện mục lục, phần 1, phần 2–9 có khóa + một dòng mờ, nút "Mở báo cáo đầy đủ" theo quyền Free/Premium (khóa mới trong `feature-access.json`, Admin chỉnh được). **Cần Owner duyệt riêng:** migration lưu báo cáo, deploy `ai-tarot-reading`, chạy thử 20 câu ở Admin Eval.
5. **Gợi ý người dẫn thành màn riêng** "Ai nên đi tiếp cùng bạn?" — mở từ thẻ gọn và từ nút "Hỏi tiếp" ở dock (hiện dock mở thẳng trò chuyện). Tái dùng nguyên `ReaderSuggestPanel` + `useReaderSuggestion` + `ReaderMismatchSheet`.
6. **Hoàn thiện Lời nhắn riêng:** badge teal, nền chuyển sắc; trạng thái "đã dùng lượt" nêu câu hỏi đã dùng + "Đọc lại lời nhắn đó" + nút báo cáo (máy chủ cần trả thêm câu hỏi/trải bài của lời nhắn hôm nay → deploy, cần duyệt); trạng thái đang viết thêm câu "đọc từng lá bên dưới trong lúc chờ".
7. **`TarotAISheet` thay hộp thoại hệ thống `Alert`:** 3 dòng giá trị, mức "Sâu", thanh năng lượng, giờ hồi lượt, trạng thái khách / hết năng lượng / đang viết / lỗi "thử lại, còn N lần". Tái dùng cho Đọc sâu Bản đồ sao (R5).
- Model: Opus 5.5 high (UI + handler), Sonnet 5.5 high (test, eval, hội đồng khách hàng). Thiết kế: artboard đã có (TarotFreeNote, TarotNoteStates, ReaderSuggest, TarotAISheet) — chỉ cần Owner xác nhận đây là bản duyệt.

### R2 — Luồng Tarot trước kết quả (Hàng 2, 6; = phần còn lại của L1/L2)
- Gợi ý bộ bài theo chủ đề (tình yêu → Rose Mirror…), ô "Trải bài tình yêu" ở Trang chủ đặt sẵn bộ bài.
- Nghi thức theo thiết kế L1 đang chờ duyệt (1 nhịp thở + "Lật ngay", phát sáng, bụi sao, âm thanh có công tắc); nghi thức 10 giây cho Lá hôm nay.
- Mặt lá + tab góc nhìn Tình yêu / Công việc / Bản thân cho Lá hôm nay.
- 3 kiểu trải mới + bảng chọn kiểu trải theo mục đích (vị trí lá qua `nilaza-tarot-content-qc`).
- Bộ bài nhóm Miễn phí / Premium.
- ~390 đoạn lá ngược theo chủ đề: **lô nội dung riêng** qua `nilaza-tarot-content-qc`, không chặn UI.
- Model: Fable 5.2 (thiết kế bổ sung nếu thiếu), Opus 5.5 high (UI/hoạt ảnh), Sonnet 5.5 high (nội dung).

### R3 — Trang chủ & vòng lặp ngày (Hàng 1; gồm L3)
- **Bỏ nút Oracle nổi** (L3), thêm lối vào theo ngữ cảnh.
- Mục tiêu onboarding cá nhân hóa đủ 5/5; "Đổi chủ đề" mở bảng chọn có "Quyết định".
- Ô Bầu trời: tên pha trăng + một câu gợi ý.
- Trả lại lối vào "Hai bạn hợp nhau?" ở Trang chủ (gắn L8).
- Model: Sonnet 5.5 medium/high. Duyệt: gộp.

### R4 — Bản đồ sao & Thần số (Hàng 3, 9; gồm L4, L5, L6, L9)
- Màn xác nhận: chuyển UTC / Whole Sign vào "Chi tiết kỹ thuật" thu gọn.
- Hub: tranh cung, ô Lịch trăng, "⋯" ở đầu; lá số: 3 chip "Hỏi Nilaza", thanh dính Lưu / So sánh; Đọc sâu dùng `TarotAISheet` pattern (chọn chủ đề, đồng ý, năng lượng, hết lượt).
- Bầu trời hôm nay: thẻ "Lời nhắn riêng · AI" (cần quyết định tái dùng `ai-astrology-insight` hay hàm mới → deploy cần duyệt).
- Bản đồ số: token chung, không mở sẵn ô, liên kết "Tiếp theo" (L6); Hợp số tra theo cặp số (L4); nội dung kết hợp, Đỉnh cao/Thử thách (L5) — qua `nilaza-content-review`.
- Model: Opus 5.5 high (logic + UI), Sonnet 5.5 high (nội dung).

### R5 — Premium, tài khoản, trò chuyện (Hàng 4, 7, 8, 12)
- Thay "Sắp ra mắt" trên bộ bài/người dẫn khóa bằng nhãn đúng trạng thái (xem quyết định Q2 dưới).
- Thẻ "Lỗi thanh toán" khi `past_due`.
- Hồ sơ: công tắc "Cho Oracle đọc Nhật ký", tách nhóm Tài khoản / Cá nhân hóa / Riêng tư.
- Thư viện lá: ô tìm kiếm. Thư viện Hội đồng: biên bản mẫu, nhiều hội đồng riêng (gắn L7).
- Nối Admin Free/Premium cho **mọi** tính năng (hiện chỉ "Lời người xưa" tuân theo).
- Xóa `CouncilHub` cũ không còn lối vào.
- **Đăng nhập Google** (xem Q3): cần Owner tạo OAuth client Google + bật nhà cung cấp trong Supabase — Owner tự làm.
- Model: Opus 5.5 (quyền, đăng nhập), Sonnet 5.5 high (màn đơn giản, test).

### R6 — Admin đo lường model (mục 10, phần Admin)
- Cột "Mở báo cáo", "Hỏi tiếp" trong bảng chiến dịch (app gửi sự kiện; sau R1).
- Bảng "Gợi ý người dẫn · Luật vs Luật+AI" (tỉ lệ nhận gợi ý, đổi người).
- "Thử mù 20 câu, ẩn tên model" trước khi chạy chiến dịch thật (dùng chung Admin Eval của L2b/L7).
- Cần duyệt: migration view số đo (nếu có), deploy `admin-model-campaigns`.
- Model: Opus 5.5 (backend + Admin), Sonnet 5.5 (test).

### R7 — Soi chiếu mới (Hàng 11), để sau
- Lối vào Vận 9 (chip trong trò chuyện người dẫn) — nhỏ, có thể làm cùng R3.
- Bói Kiều, Rune, Big Five, Enneagram: **nội dung trước** (`nilaza-content-review`), rồi màn theo artboard. Tướng mặt: chờ Owner + luật sư.

### Thứ tự đề xuất
R0 → R1 (song song R3 vì khác tệp) → R2 → R4 → R5 → R6 → R7. Mỗi bước là một PR nhỏ vào `main`. R1 là ưu tiên số 1 vì đó là màn Owner thấy lệch rõ nhất và người dùng gặp sau mỗi lần rút bài.

### Việc cần Owner duyệt riêng (không nằm trong "duyệt gộp")
| Việc | Bước |
|---|---|
| Migration lưu báo cáo 9 phần; sửa và deploy `ai-tarot-reading` | R1 |
| Deploy thay đổi trả "lời nhắn hôm nay" cho trạng thái đã dùng lượt | R1 |
| Deploy hàm lời nhắn Bầu trời hôm nay (nếu làm) | R4 |
| Migration/deploy `admin-model-campaigns` cho số đo mới | R6 |
| Tạo OAuth Google, bật nhà cung cấp trong Supabase | R5 |
| Sửa ghi chú trên canvas thiết kế đã duyệt | R0 |

### Câu hỏi Owner cần chốt trước khi triển khai
- **Q1. Báo cáo 9 phần khi mọi người đang là Premium (`all_premium`):** đề xuất dựng đủ cổng khóa ngay, hiện tại ai cũng đọc đủ; Owner xem phiên bản Free bằng chế độ xem thử trong Admin.
- **Q2. Nhãn trên bộ bài/người dẫn khóa khi chưa bán Premium:** đề xuất "Đã gồm trong bản thử" (vì đang `all_premium`), chuyển sang "Xem gói Premium" khi mở bán.
- **Q3. Đăng nhập Google làm trước hay sau khi lên Google Play?**
- **Q4. Lô L1 (thiết kế Tarot) vẫn chờ 3 câu trả lời** (lượt AI bản A; 1 nhịp thở + "Lật ngay"; chia sẻ để ngoài, bỏ "⋯") — R2 phụ thuộc vào đây.

**Owner trả lời 29/11/2026:**
- Q1: đồng ý đề xuất — dựng đủ cổng khóa báo cáo 9 phần ngay.
- Q2: đồng ý đề xuất — "Đã gồm trong bản thử", chuyển sang "Xem gói Premium" khi mở bán.
- Q3: **làm đăng nhập Google ngay**. Owner tự tạo OAuth client Google và bật nhà cung cấp Google trong Supabase; agent không nhập khóa.
- Q4: nút chia sẻ để ngoài, bỏ nút "⋯". Phần dùng AI phải theo **hạn mức Nil** đã chốt trước đây — rà lại các quyết định về Nil trước khi chốt bảng xác nhận AI (L1, R1).
- Owner đồng ý sửa ghi chú lỗi thời trên canvas thiết kế.

---
## Kiểm chứng (cho mỗi bước)
- **Tự động:** `npm run feature:preflight`, typecheck + test của `apps/mobile` (thêm test thứ tự khối và trạng thái cho màn kết quả, test không ghi đè "Tóm lại", test đủ 9 phần ở handler), test Deno cho `ai-tarot-reading`, `npm run design:contract-check` (R0).
- **So hình:** chụp màn trên máy ảo Android / bản EAS preview, đặt cạnh artboard trong cùng Artifact rà soát; hội đồng 5 khách hàng giả định chấm lại sau code (`nilaza-customer-panel`).
- **Thật:** Owner thử trên điện thoại (bản thử nội bộ) các luồng: rút 3 lá → lời nhắn → báo cáo → Hỏi tiếp → màn gợi ý → trò chuyện; khách chưa đăng nhập; đã dùng lượt; mất mạng.
- **Admin:** mở trang chiến dịch model trên Admin staging sau mỗi push, xem cột số đo mới.
- Mỗi báo cáo ghi rõ *đã kiểm chứng* / *chưa kiểm chứng*; cập nhật `PLAN.md` và sổ hợp đồng màn hình trong cùng PR.

## Tình trạng R0 (29/11/2026)
- **Đã làm:** lưu bản rà soát này; lập sổ `docs/design/SCREEN_CONTRACTS.json` (65 màn: 51 ở trang `thiet-ke-lai`, 14 ở trang `tarot-l1-2026-11-29`); script `scripts/design-contract.mjs` + test; preflight bắt hồ sơ có phần giao diện phải nêu `designReview.contractScreens` (mã artboard có trong sổ) và nhận link trang canvas dạng `…#page-<id>`; CI chạy kiểm sổ.
- **Chưa làm trong R0:** bắt buộc ảnh chụp sau code khi đóng lô (sổ đã có mức `screenshot` / `device` để ghi, nhưng preflight chưa ép); sửa ghi chú lỗi thời trên canvas (Owner đồng ý 29/11, làm sau khi gộp R0); cập nhật skill `nilaza-ux-design-gate` để nhắc `contractScreens` (làm cùng lô L1 để tránh xung đột tệp đang sửa dở).
- **Mức kiểm chứng của sổ:** mọi dòng là `code-read` — đối chiếu bằng đọc mã, chưa chạy app, chưa đặt ảnh chụp cạnh artboard.
