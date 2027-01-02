# PLAN — bảng tiến độ sống của Nilaza

> **Cập nhật lần cuối: 02/01/2027** — Owner thử AAB 14 trên Android 16: ổn; Owner duyệt bản vẽ Nhịp v2. Hội đồng + Lịch sử Oracle gộp (#271). Đợt 0 xong (#264). AI mặc định Sonnet 5.6 (đã chạy). Lô 1.3: [AAB 0.1.4](docs/release/aab-prep-2026-12-20/AAB_OWNER_GUIDE.vi.md). Chính sách + Data safety ([mục 8](docs/legal/PRIVACY_DRAFT_2026-12.vi.md)). Owner: [`docs/OWNER_QUEUE.md`](docs/OWNER_QUEUE.md).
> 30/12: [dây chuyền nội dung tự kiểm soát](packages/growth-nilaza/content-engine/README.md) do agent chạy trọn. 31/12 Owner đồng ý tự đăng có giới hạn (MK11): phần mca đã vào `main` của mca, chưa bật.
> 28/12: Owner **duyệt** [chiến lược marketing cảm xúc](docs/proposals/MARKETING_CONTENT_STRATEGY_2026-12-26.vi.md) (MK1–MK4), nhân vật và khuôn mặt 3D. 29/12: [bộ dữ liệu thương hiệu](packages/growth-nilaza/brand-data/README.md) đã vào mca; bảy bài Facebook hẹn tới 9/1/2027 (MK8, MK9). Chưa chi tiền.
> 29/12: sửa lỗi Admin bấm chuột vào model không chọn được ([hồ sơ](docs/feature-plans/model-picker-click-2026-12-29.json)); CC7 còn chờ Owner phát hành.
> 26/12: trần chi phí mỗi lượt 0,05 USD đã gộp (#282) và deploy; đọc CSDL 28/12: route Sonnet đang chạy (M1, M2 xong). Còn CC7: hạng «Tri thức sâu» đang phát hành dùng DeepSeek → Xiaomi — [hàng chờ](docs/OWNER_QUEUE.md).
> 25/12: Owner chốt UI-P1..P6: iOS làm song song; nâng Expo 58 rồi đổi sang điều hướng gốc, trước Đợt 2 — [tóm tắt](docs/design/ux-analysis/ux-platform-2026-12-24.vi.md).
> 25/12: Owner **duyệt** [mẫu iOS/Android 5 màn chính](https://claude.ai/artifact/UyhXpoqEUT3RMFJzgPUJ8y#page-ios-android-2026-12-25) (chưa có mã; còn chờ tên nhà cung cấp AI) — [phản biện](docs/customer-reviews/ios-android-main-screens-2026-12-25.md).
> 25/12: sửa nút «Xóa tài khoản»: nhận cả XÓA/XOÁ và bàn phím gửi dấu tách rời (#281; Owner duyệt gộp 25/12; Jest đạt; 🔍 chưa thử trên máy thật) — `delete-account-phrase-2026-12-25.json`.
> Đây là **tệp đầu tiên** Owner và mọi Agent đọc khi bắt đầu phiên mới: *đang ở đâu, còn gì, chờ ai*. Lý do, quy trình, bẫy môi trường: [`docs/HANDOFF_CURRENT_STATE.vi.md`](docs/HANDOFF_CURRENT_STATE.vi.md); chi tiết từng việc: `docs/feature-plans/*.json`.
> Kế hoạch hoàn thiện đã Owner duyệt 18/12/2026: [`docs/proposals/COMPLETION_PLAN_2026-12-18.vi.md`](docs/proposals/COMPLETION_PLAN_2026-12-18.vi.md) (chặng 0 nền, 1 gỡ chặn Play, 2 an toàn/chi phí, 3 closed test, 4 Production).

## Quy tắc cập nhật (bắt buộc với Agent)

1. **Đầu phiên:** `git fetch` rồi làm trên `origin/main` mới nhất. Đọc tệp này, chỉ mở tài liệu mà mục liên quan trỏ tới.
2. **Cuối mỗi PR / phiên:** sửa tệp này trong **cùng PR**: đổi trạng thái, thêm số PR, cập nhật «Cập nhật lần cuối». Mã mục (HO-02, AD-01…) phải khớp `docs/backlog/review-2026-10-30.json`; cập nhật `status`/`pr`/`note` ở đó luôn.
3. Chỉ ghi điều **đã kiểm chứng**; cái gì chưa thử trên máy thật/cloud thì ghi rõ «chưa kiểm».
4. Giữ tệp ngắn: **≤ 200 dòng, mỗi dòng ≤ 400 ký tự** (`npm run validate:governance` kiểm). Việc xong hoặc chi tiết dài chuyển sang `docs/status/archive/` hoặc hồ sơ `docs/feature-plans/`; lịch sử đã có trong Git.
5. **Giao việc về `main` (Owner quyết 15/11/2026):** xong một tính năng thì báo cáo Owner và xin duyệt một lần cho commit → merge → push **vào `main`** (nhánh ngắn hạn + PR, CI xanh mới merge, xóa nhánh sau đó). Không giữ nhánh dài hạn. Chi tiết: `CLAUDE.md`, `AGENTS.md`, skill `nilaza-plan-qc`.
6. **Nhiều phiên chạy song song (Owner 11/12/2026):** trước khi sửa tệp này `git fetch` rồi gộp `origin/main` vào nhánh (không rebase, không ghi đè); chỉ thêm hoặc sửa đúng mục của việc mình; phần của mình thêm ở đầu dòng «Cập nhật lần cuối», viết ngắn (còn trong 400 ký tự/dòng). Trước khi commit: `git grep -nE "^(<<<<<<<|=======|>>>>>>>)" PLAN.md` phải rỗng.
7. Quyết định chờ Owner ghi ở [`docs/OWNER_QUEUE.md`](docs/OWNER_QUEUE.md) (mỗi mục một quyết định); khi Owner trả lời, đóng mục ở đó và ghi kết quả vào mục liên quan ở đây.

**Phiên đang chạy song song (đối chiếu 18/12/2026, thêm dòng khi bắt đầu, xóa khi xong):**

| Phiên | Nhánh / hồ sơ | Phạm vi ghi | Trạng thái |
|---|---|---|---|
| Lô 0.1 dọn PLAN | `claude/plan-cleanup-2026-12-18` | PLAN.md, OWNER_QUEUE, kho lưu, backlog JSON, kiểm tra kích thước | xong, chờ Owner duyệt gộp |
| Các lô 0.2, 0.3 và chặng 1–2 của kế hoạch hoàn thiện | tên nhánh `claude/<lô>-2026-12-18` | theo brief từng lô; mỗi lô tự thêm một dòng vào bảng này | do điều phối viên giao; chưa xác nhận từng lô |
| UI/UX Đợt 0 (24/12) | `claude/ecstatic-galileo-0rcdp7`, `dot0-trust-fixes-2026-12-24.json` | App.tsx, MainActivity.kt, apps/mobile/src, ai-persona-chat | ✅ gộp và deploy 24/12; chờ thử máy thật |
| UI/UX Đợt 1 (24/12) | `claude/ecstatic-galileo-0rcdp7`, `dot1-dead-code-…`, `dot1-design-2026-12-24.json` | App.tsx, `apps/mobile/src/navigation`, `docs/design/`, `docs/customer-reviews/` | ✅ 1.1–1.4 gộp (#273, #276, #277); 🔍 chờ thử máy; tiếp: nâng Expo 58 |
| Phiên cũ ghi 11/12 (Sự kiện mở quyền/Người dẫn; Hội đồng và Admin; Data safety Play `claude/zen-poincare-a685b1`) | — | — | không còn xác nhận được; chi tiết cũ ở kho lưu; kiểm `git branch -r` trước khi tin |

Ký hiệu: ✅ xong · 🟡 làm một phần · ⬜ chưa làm · ⛔ bị chặn (chờ Owner/cloud) · 🔍 chờ kiểm trên máy thật

## 1. Mục tiêu và quyết định đang hiệu lực

- **Mục tiêu:** bản Android lên Google Play (iOS làm sau, Owner 24/11 chuẩn bị mã song song); closed test ≥ 12 người × 14 ngày (tài khoản Play cá nhân). Repo phát triển: `github.com/magicpendigital/nilaza`, nhánh `main`.
- **Premium:** Owner 15/11 quyết bán Premium từ bản đầu; hiện mã xong nhưng `premiumOnSale:false` và mọi tài khoản đăng nhập là Premium trong closed test (`all_premium`). Có nên giữ cách này đến cổng Production: câu Q1 ở OWNER_QUEUE.
- **Nil (điểm năng lượng theo gói):** chiến lược v2 03/12 ([NIL_STRATEGY_V2](docs/NIL_STRATEGY_V2_2026-12-03.vi.md)) thay bản 15/11; chuỗi N0 → N4 → P chưa làm xong (ví Nil, tính tiền theo token thật).
- AI qua **OpenRouter** (khóa chỉ ở backend), model cấu hình trong Admin; mặc định mã: Anthropic `claude-sonnet-5-5` (effort thấp) → dự phòng OpenRouter `deepseek/deepseek-v4.1-flash` (Owner 22/12, thay DeepSeek→Xiaomi 02/11; mã xong, hàng DB còn chờ Owner); nhà cung cấp trực tiếp ưu tiên Anthropic → Gemini → OpenAI → DeepSeek (04/11).
- 18+; khách xem được nội dung tĩnh; tính năng gọi AI cần đăng nhập. Hạn mức: Chat+Oracle 5/ngày, Tarot AI 1/ngày, Chiêm tinh AI 1/ngày, Council 1/ngày (+4 câu tiếp). Chưa có trần chi phí AI toàn hệ thống (lô 2.2).
- Crisis: chỉ dùng số **115**. Tên lá Tarot: tên gốc tiếng Anh là tiêu đề, tên Việt dòng nhỏ. Chỉ Owner phát hành nội dung/prompt trên Admin (15/11).
- Cổng thiết kế & khách hàng (29/11): không code giao diện khi chưa có bản vẽ Owner duyệt (`docs/design/ARTIFACT_REGISTRY.json`, `docs/design/SCREEN_CONTRACTS.json`) và hội đồng khách hàng giả định.
- Backend: Supabase **Singapore** `etfajmrwyywokgafzxsb` (schema + 18 Edge Function từ 09/11, nay nhiều hơn; đăng ký bật lại 16/11; Admin staging trỏ Singapore từ 15/11). App lấy URL từ `EXPO_PUBLIC_SUPABASE_URL` lúc dựng.
- Mỗi push lên `main` tự deploy Admin staging (Vercel, Root `apps/admin`). Sổ migration còn lệch: xem `supabase/migration-ledger.json` và kế hoạch hoàn thiện A5.

## 2. Giai đoạn

| GĐ | Nội dung | Trạng thái |
|---|---|---|
| 0 | Repo sạch, Vercel, CI | ✅ (CI hẹp: Deno test và test SQL chưa chạy trong CI, lô 0.2) |
| 1 | Làm sạch Android release (manifest) | ✅ |
| 2 | Backend Singapore: 33 migration + seed 08/11, 18 hàm + khóa OpenRouter 09/11, Auth/SMTP Resend 15–16/11 | ✅ phần dựng; 🟡 sổ migration lệch, chưa có trần chi phí AI toàn hệ thống |
| 3 | UI/UX trước closed test (Gói A + rà soát 30/10) | 🟡 phần lớn xong, xem mục 3 |
| 4 | QA + AAB | 🟡 AAB 0.1.3 đã dựng nhiều lần (versionCode 8–12, bản 12 ở kênh nội bộ Play 02/12); AAB 0.1.4 (versionCode 13, sha256 `8175C68F…D817`) dựng 21/12, ở kênh nội bộ Play từ 22/12; Owner báo biến EAS đủ và các tính năng mới «chạy khá ổn» trên máy thật (chưa có bảng ✅/❌ từng dòng; Back/TalkBack/chữ lớn chưa ghi nhận) ([lô 1.3](docs/release/aab-prep-2026-12-20/AAB_OWNER_GUIDE.vi.md)) |
| 5 | Play Console, Data safety, store listing | 🟡 app tạo 27/11, thiết lập xong 07/12 ([biên nhận](docs/release/PLAY_CONSOLE_SETUP_2026-11-27.vi.md)); chính sách riêng tư công khai và Data safety cần viết lại (lô 1.2) |
| 6–7 | Internal → Closed (≥12 người, ≥14 ngày) → Production | 🟡 nội bộ có; closed ghi 11 người thử (cần ≥12); chưa xác nhận đồng hồ 14 ngày (Q6) |

## 3. Việc còn mở theo khu vực

Bảng rà soát 30/10: 107 mục, **53 xong / 36 một phần / 18 chưa làm** (đối chiếu mã 18/12, `docs/backlog/review-2026-10-30.json`).

### App

- 🟡 Phòng chat v5 · Lô 1 ✅ gộp 19/12 (PR #234, chỉ mã app): khung chung + Chat người dẫn, Hội đồng, Oracle. **Chưa thử trên điện thoại thật.** Máy chủ Oracle làm riêng (dòng «Máy chủ Oracle (OS)» dưới); thẻ ảnh chia sẻ, «còn N lượt» hoãn — [hồ sơ](docs/feature-plans/chat-v5-lo1-shared-frame-2026-12-18.json), [bảng khách](docs/customer-reviews/chat-v5-lo1-2026-12-18.md).
- 🟡 Chat v5 · Lô 1.2 (CV1–CV5, Owner duyệt bản vẽ Bản 4 và chữ 20/12; chờ duyệt gộp): Oracle ẩn Chia sẻ (giữ Lưu); thẻ «Hỏi …» có chip «AI» + lý do; mỗi thẻ cửa một dòng giá; «Thử hỏi» điền sẵn vào ô nhập; tờ ⓘ có đường tới «Ai đọc được chuyện bạn kể». Kiểm: tsc, 1700 test, preflight xanh; **chưa thử điện thoại thật** — [hồ sơ](docs/feature-plans/chat-v5-lo12-cv1-5-2026-12-20.json).
- 🔍 Xóa tài khoản: mã đã bật `accountDeleteLive=true` (`features/profile/accountDeletion.ts`, lô 1.1, 19/12); chưa thấy ghi nhận thử xóa thật trên máy (PR-01) — [web](docs/feature-plans/web-account-deletion-page-2026-11-11.json), [RevenueCat](docs/feature-plans/revenuecat-account-deletion-legal-2026-11-16.json).
- 🟡 UI/UX phương án B (Owner 24/12, 5 đợt): Đợt 0 ✅ gộp (#264); `ai-persona-chat` v31 deploy 24/12 ([biên nhận](docs/release/persona-chat-dot0-2026-12-24/RECEIPT.vi.md)); 🔍 chờ gửi thử một tin chat và bản build mới (Back, bàn phím). Đợt 1–4 cần bản vẽ được duyệt — [tóm tắt](docs/design/ux-analysis/ux-review-2026-12-23.vi.md).
- 🟡 Đợt 1 (24–25/12): ✅ 1.1 bỏ mã chết (#273); ✅ Owner duyệt [mẫu 5 màn](docs/design/ux-analysis/dot1-main-screens-2026-12-24.md) (câu chữ chờ rà soát); ✅ 1.2 nút/khung chung + 1.3 Back (#276); ✅ 1.4 trợ năng (#277); 🔍 AAB 14 thử chung 02/01 không báo lỗi; chưa ghi nhận TalkBack. Chưa đủ 48/cỡ chữ lớn: nút ở Thông báo, chip giọng Hội đồng, Bản đồ số, Chiêm tinh.
- 🟡 Nâng Expo 58 (UI-P3, [kế hoạch](docs/proposals/EXPO58_UPGRADE_PLAN_2026-12-25.vi.md)): ✅ #283, #285, #287 (CI `main` xanh). AAB 0.1.4, versionCode 14, commit `dced0e0` ([EAS](https://expo.dev/accounts/magicpen/projects/nilaza/builds/e0ed7f1f-40cf-4b06-adf8-73d5571a6147)): đã lên Play nội bộ; ✅ Owner thử 02/01 (Android 16) ổn. Trước Expo 58: `3b52b10`. Tiếp: PR 3 (kiểu chặt), N1–N5.
- ⬜ Chờ Owner: Back từ «Viết theo gợi ý» ở Hôm nay có nên về thẳng Hôm nay (nay qua Nhật ký)?
- ⬜ Phát hiện khi làm Đợt 0, chờ Owner quyết: chat người dẫn không tải lại trên máy mới; sự kiện dùng app phần lớn nằm trên máy nên chưa đo được phễu.
- 🟡 Thẻ linh hoạt: bước 0 ✅ (#215, #219), bước 2 ✅ (#221), bước 3a (#235, chờ duyệt gộp): hàng «Dành cho bạn» dùng FlexRail; chưa thử điện thoại. 3b (thẻ cung/mời vào hàng, «Để sau») cần bản vẽ cả Trang chủ — [3a](docs/feature-plans/flex-card-home-rail-2026-12-19.json), [bước 2](docs/feature-plans/flex-card-ui-2026-12-18.json).
- 🟡 «Ai đọc được chuyện bạn kể»: bản rút gọn (#222) và trang khách mở bằng biểu tượng mắt (#238) đã gộp, thử trên máy 20–21/12: Back, chữ 150% (mở lại app), TalkBack ổn, hàm `tarot-guest-draw` trả mã 200. S32 (biểu ngữ ngoại tuyến riêng) Owner bỏ 21/12; email hỗ trợ chờ bản EAS — [hồ sơ](docs/feature-plans/customer-privacy-c4-guest-2026-12-19.json).
- 🟡 S30 (Owner duyệt 21/12; mã xong, chờ duyệt gộp, chưa thử điện thoại): bảng ⓘ của Oracle, Hội đồng, người dẫn thêm hai đoạn «AI có đọc không?» (+liên kết). Owner báo đã bật Anthropic/Google/OpenAI, bỏ Xiaomi (Admin chưa kiểm); trang riêng tư đã bỏ Xiaomi, Xiaomi đã bỏ ở lô 22/12 bên dưới ([hàng chờ](docs/OWNER_QUEUE.md)) — [hồ sơ](docs/feature-plans/s30-info-sheet-2026-12-21.json).
- 🟡 AI 22/12: M1–M3 xong 26/12; 28/12 Owner đổi mặc định Sonnet 5.6 (#292), deploy 11 hàm và SQL M5 v2 xong, thử thật persona_chat: 10/10 lượt `claude-sonnet-5-6`, không dự phòng ([biên nhận](docs/release/sonnet-5-6-default-2026-12-28/RECEIPT.vi.md)). Chấm giọng và M4: dòng dưới ([hàng chờ](docs/OWNER_QUEUE.md)). Lô C (#265): Admin chọn model từ danh sách; P4–P5 chờ Owner.
- 🟡 Chấm giọng 02/01/2027 (Owner chấm mù persona_chat): giọng nháp/đang chạy 8.4/7.6 (27/12, 5.5), 8.4/7.8 (28/12, 5.6), 5/5 câu đạt; mẫu nhỏ (5 câu, một người chấm), chưa kết luận. M4: Admin báo có khóa OpenAI (Owner báo, chưa thử gọi vì chưa nạp tiền).
- 🟡 Chữ trang «Ai đọc được chuyện bạn kể» (Owner duyệt 31/12; đã gộp #300): hai câu nói đúng tuyến Anthropic chính, OpenRouter dự phòng, không gọi tên nhà cung cấp chính ([rà](docs/content-reviews/privacy-ai-route-copy-2026-12-31.json)). Chưa thử máy thật.
- 🟡 Màn «Gói của bạn» và nhãn «Thông báo» (17/12, PR #218); P3, P6, S24, S25, S27, S29 chờ lô sau — [hồ sơ](docs/feature-plans/customer-plan-screen-lot1-2026-12-17.json).
- 🟡 «Hai hệ cùng nhìn bạn»: 72 khối còn là bản nháp, màn ghi «Bản thử» — [hồ sơ](docs/feature-plans/two-systems-h0-h1-2026-11-28.json).
- 🟡 Thông báo: nhắc cục bộ chạy; đẩy/email phía máy chủ chưa có nguồn gửi, cron, FCM; `notificationDeviceId()` đã cấp mã riêng từng máy (lô 1.4, 19/12).
- 🟡 Bản đồ sao (phiên khác 29/12): ✅ múi giờ 40 nơi Việt Nam đã gộp vào `main` (#296, Owner duyệt; dữ liệu tới điện thoại qua AAB sau, bản đồ đã lưu chưa tính lại); MC ở vĩ độ ≥~66° bị xoay 180°: chờ Owner chọn quy ước ([hồ sơ](docs/feature-plans/vn-place-timezone-2026-12-29.json)).
- 🟡 Thẻ bản đồ sao trả phí: ✅ Owner duyệt thiết kế + giá thử 39.000₫ (29/12), chữ rà (#298); bản vẽ v2 ✅ duyệt 31/12 ([hội đồng](docs/customer-reviews/astro-card-v2-2026-12-30.md)). 02/01: «theo đề xuất» cho hoàn tiền, dữ liệu, câu hỏi mở ([đề xuất](docs/proposals/ASTRO_CARD_POLICY_2027-01-02.vi.md), Owner xác nhận 2 đề xuất đầu, vẫn chưa tra Play/luật). Chưa mã/Play/chữ.
🟡 Thẻ bản đồ sao — 36 mô tả cung (02/01): Owner đã duyệt chữ (giữ Ma Kết «đi đường dài từng bước một», đổi Thiên Yết Mặt Trăng «chậm tin nhưng đã tin thì bền»); rà 4 vòng bởi chuyên gia sub-agent; PR #306 chờ Owner duyệt gộp; chưa vào app; chưa có chuyên gia người thật.
- ⬜ CH-12 bàn phím che ô nhập (cần máy Android thật) · HO-07 nối «lá hôm nay» với Tarot · JO-08 xuất Nhật ký · chữ lớn 150–200%, danh sách dài, màu cứng (~100 chỗ).
- 🟡 Còn một phần trong backlog: TA-06, HO-04, JO-06, JO-07, JO-09, CH-13, N-04, PR-04, CO-03 (chi tiết trong JSON).
- 🔍 Còn chờ ghi kết quả thử máy thật (tính năng mới đã «khá ổn» theo Owner 23/12) ([kịch bản mục 6](docs/release/aab-prep-2026-12-20/AAB_OWNER_GUIDE.vi.md)): Back, TalkBack, nhắc buổi sáng, chọn ngày giờ native, bàn phím, chữ lớn. Google Sign-In đã thử trên điện thoại thật 02–05/12 ([hồ sơ](docs/feature-plans/google-sign-in-2026-11-29.json)).
- ⬜ Chưa làm: đăng nhập Apple (không có mã), đợt 2 Soi chiếu (Big Five, Enneagram, Rune, Bói Kiều: mới có cờ), Vận 9 như tính năng riêng (chỉ là mục trong hồ sơ Kinh Dịch), crash reporting, e2e trên thiết bị.

### Admin

- 🟡 Admin vòng 3: thiết kế duyệt 14/12; lô «Lịch sử thao tác» ✅ (PR #196); còn Giá & Nil, Thu chi, Sự kiện mở quyền, Gói & quyền lợi, Dữ liệu & riêng tư — [thiết kế](docs/feature-plans/admin-v3-design-2026-12-13.json), [lô 1](docs/feature-plans/admin-v3-lot1-history-2026-12-14.json).
- 🟡 Bộ chọn hạng người dẫn (router, giai đoạn 1a): SQL `20261218090000` + `ai-persona-chat` v27 đã áp/deploy 18/12, đo quan sát TẮT — [biên nhận](docs/feature-plans/persona-router-observe-1a-rollout-receipt-2026-12-18.json).
- 🟡 Admin «Tăng trưởng»: chỉ đọc, ảnh chụp tĩnh; chưa có danh sách người dùng/chân dung, chưa có máy gửi email/đẩy.
- 🟡 Backlog Admin: AD-01, AD-03, AD-06, AD-11, AD-23 một phần; ⬜ AD-05 nội dung sửa ở Admin chưa tới AI, AD-19, AD-28–31. Làm xong: AD-07, AD-20 (18/12).
- ⬜ Rà bảo mật Admin: chưa CSP/X-Frame-Options/HSTS, `supabase-js` nạp CDN không SRI, ~102 chỗ `innerHTML` chưa có test quét (lô 2.4).

### AI / backend

Các mục ⬜ ở AI/backend, Admin bảo mật và Phát hành lấy từ kế hoạch hoàn thiện mục A (5 agent đọc mã 18/12); lô 0.1 chưa kiểm lại từng mục.

- ⬜ Trần chi phí AI toàn hệ thống chưa có; `ai-council` đếm hạn mức trước, ghi sau và `req.json()` không giới hạn (lô 2.1, 2.2) — [đo chi phí](docs/feature-plans/nil-cost-measurement-2026-12-04.json).
- 🟡 Nil và Premium: mã RevenueCat xong; chưa có sản phẩm Play, offering, khóa SDK; webhook bỏ qua `TRANSFER` — [Nil v2](docs/feature-plans/nil-strategy-v2-2026-12-03.json), [giá model](docs/feature-plans/nil-model-pricing-2026-12-05.json), [webhook](docs/feature-plans/revenuecat-webhook-entitlement-2026-11-15.json).
- ⬜ Giả mạo `safety_events` (RLS cho user tự INSERT) để lấy quyền Người dẫn Premium: sửa trước khi bật `premiumOnSale` (lô 2.3).
- 🟡 Báo cáo 9 phần và lưu kết quả AI — [spec](docs/feature-plans/report-spec-contract-p1-2026-12-15.json), [lưu](docs/feature-plans/ai-result-persistence-2026-12-14.json). Bộ lọc AI: P0–P0d ✅ (đo: bắt 51/54, nhầm 0/63); đã deploy 21/12, đang chạy ngầm (chờ số liệu thật), [hướng dẫn](docs/release/judge-shadow-2026-12-21/OWNER_DEPLOY_SHADOW.vi.md); chưa SQL.
- 🟡 Máy chủ Oracle (OS, 21/12; PR #248 và #251 gộp; **đã deploy** `ai-oracle-turn` v23 từ `0d8917f`, Owner duyệt): tên người dẫn một nguồn, bỏ `reflect_here`, kiểm chữ lạ, Sổ tay nháp, 3 thẻ/lượt, «Hội đồng». **Chưa thử mô hình thật** — [hồ sơ](docs/feature-plans/oracle-os-followup-2026-12-21.json), [gói deploy](docs/release/oracle-server-os-2026-12-21/OWNER_DEPLOY_PACKAGE.vi.md).
- 🟡 Sửa UI chat theo Bản 4 (21–23/12): đã gộp chữ phẳng, 👍 👎 Oracle, người dẫn, Hội đồng, thẻ «Danh sách người dẫn» (`ai-oracle-turn` v24). Gộp #261, #262 (bỏ «không đoán tương lai», khối «Một bước nhỏ»); `ai-council` v20 đã deploy 24/12 ([gói](docs/release/council-remaining-turns-2026-12-22/OWNER_DEPLOY_PACKAGE.vi.md)), chưa thử trên máy. Thư viện và «Lịch sử»: xem dòng dưới.
- 🟡 «Thư viện Hội đồng» và «Lịch sử trò chuyện» + «Đã lưu trữ» (24/12): jest đạt, gộp #271 (Owner duyệt 24/12); **chưa thử máy thật**. Trước phát hành: công bố quy tắc xóa ([nháp mục 9](docs/legal/PRIVACY_DRAFT_2026-12.vi.md); Data safety không đổi), kiểm route AI đang chạy, ghi vết AI, chuyển máy Android — [hồ sơ](docs/feature-plans/chat-library-history-code-2026-12-24.json).
- ⬜ Sau Máy chủ Oracle: bộ kiểm chữ lạ cho chat người dẫn/Hội đồng (nay chỉ Oracle); `oracle_router_system` trong prompt-library lệch (cần phiên bản prompt mới); câu «bản tóm tắt ngắn» ở thẻ người dẫn chưa khớp (180 ký tự đầu). UI chat/Hội đồng còn LỆCH bản vẽ (thiếu thẻ «Hỏi về Nilaza», ⋮ Lịch sử, 👍👎, bong bóng AI…): [SCREEN_CONTRACTS](docs/design/SCREEN_CONTRACTS.json), chờ Owner xếp lô.
- 🟡 «Một bước nhỏ» ở chat người dẫn (Owner 24/12, phương án B): lời AI có nhãn «Một bước nhỏ:» được tách thành khối riêng theo Bản 4; chỉ đổi hiển thị, không đổi máy chủ. PR #262, Owner duyệt gộp 24/12; chưa thử máy thật.
- 🟡 Oracle/Hội đồng v4 và danh sách Người dẫn — [hồ sơ](docs/feature-plans/oracle-council-v4-2026-12-13.json), [gợi ý Người dẫn](docs/feature-plans/guide-recommender-gr1-2026-12-08.json).
- 🟡 AI trong backlog: AI-06 (cờ không lưu dữ liệu), AI-07 (cổng chấm chưa phủ đổi chuỗi model), AI-08 một phần; ⬜ AI-03, AI-05, AI-10.
- ⬜ Hai hàm stub `generate-today-pulse` và `group-chat-orchestrator` (trả dữ liệu soạn sẵn, không nơi nào gọi): chờ Owner duyệt xóa (Q4).
- ⬜ 13 hàm chưa có test (nhất là sáu hàm `notification-*`, `profile-upsert`); nhà cung cấp `jev` chưa kiểm chính sách dữ liệu (lô 2.5, 2.6).

### Phát hành và hạ tầng

- ⛔ Sao lưu CSDL (D1a): workflow `db-backup` chưa từng chạy, thiếu 2 secret GitHub (việc Owner), chưa thử khôi phục — [hồ sơ](docs/feature-plans/d1a-db-backup-2026-12-01.json), [quy trình](docs/runbooks/DB_BACKUP_RESTORE.vi.md).
- ⬜ Chính sách riêng tư công khai thiếu nhiều mục (đăng nhập Google, AI, nhà cung cấp, chuyển dữ liệu ra nước ngoài); khai lại Data safety (lô 1.2) — [nháp](docs/legal/PRIVACY_DRAFT_2026-12.vi.md), [gói luật sư](docs/legal/LAWYER_QUESTION_PACKET.vi.md).
- ⬜ CI hẹp: Deno test, `ai-operations:test`, test SQL ngoài CI; `validate:brand`, `validate:launch`, `growth:validate` đang lỗi (lô 0.2).
- ⬜ iOS 2–6 (TestFlight, nộp duyệt): Owner 25/12 chốt [làm song song với Android](docs/design/ux-analysis/ux-platform-2026-12-24.vi.md), bản đầu chỉ email, chưa mở EU; chờ Apple duyệt tài khoản; mỗi bước phát hành cần duyệt riêng — [cấu hình iOS lô 1](docs/feature-plans/ios-lo-1-config-2026-11-28.json).
- ⬜ Trước bản iOS: chữ «Google Play» ghi cứng (màn cập nhật, lưu ý gói khi xóa tài khoản); ô xóa tài khoản chưa nhận «XOÁ» hay chữ tổ hợp (NFD); phần «Tóm lại» trải bài chưa gắn lá với câu hỏi (đợt nội dung).
- ⬜ Sổ phiên bản deploy theo hàm (`ai-tarot-reading` trong mã đi trước bản deploy 14/12); hợp nhất sổ migration (lô 0.3).

## 4. Đang chờ Owner

- **Mẫu iOS/Android 5 màn (duyệt 25/12, UI-IOS1–4):** còn chờ **tên nhà cung cấp AI đang bật** (chặn mã hộp đồng ý).
- **Bản đồ số Lô 1 (duyệt gộp 24/12):** chưa thử máy Android. Owner còn quyết: tắt thẻ ở Hôm nay, đọc báo cáo khi hết Premium, giá/chu kỳ/hủy ở bước mua. Sau đó: A + D + C một phần, B sau chấm mù. Đề xuất: [nội dung](docs/proposals/NUMEROLOGY_REPORT_DEPTH_2026-12-22.vi.md), [sao/Tarot](docs/proposals/TAROT_ASTRO_DEPTH_2026-12-22.vi.md).
- **Bản đồ số sau thử máy (25/12):** 5 điểm theo bản vẽ `num-fix-2026-12-24` đã gộp (PR #284); thử lại trên máy Android với `main` 26/12: Back về đúng báo cáo. Owner quyết 26/12: viết từ Hôm nay thì Back một lần về Hôm nay (PR #288, Owner duyệt gộp; chưa thử trên máy). Chưa thử chữ 150%, TalkBack, bản sáng. [Phản biện](docs/customer-reviews/numerology-post-device-fixes-2026-12-24.md).
- 🔍 **Bản đồ số, phản hồi 02/01** (tab «Nhịp» rối, chưa đủ sâu; chưa xem được cho người khác): [bản vẽ, Owner duyệt 02/01](https://claude.ai/artifact/UyhXpoqEUT3RMFJzgPUJ8y#page-nhip-v2-2027-01-02), [phân tích](docs/design/ux-analysis/nhip-v2-2027-01-02.md), [khách giả định](docs/customer-reviews/nhip-v2-2027-01-02.md).
  Tiếp: viết chữ, `nilaza-content-review`, Owner duyệt chữ, rồi mới code (giữ câu hỏi Khớp/Chưa khớp).

Toàn bộ danh sách, mỗi mục một quyết định và việc cần duyệt riêng theo `CLAUDE.md`: [`docs/OWNER_QUEUE.md`](docs/OWNER_QUEUE.md). Việc đầu tiên: Q6 (đồng hồ closed test đã chạy chưa), Q1 (Premium), duyệt gộp lô 0.1.

## 5. Đã xong gần đây (đến 18/12)

- ✅ 19/12: Phòng chat v5 Lô 1 (PR #234); 20/12: Lô 1.2 (PR #240).
- ✅ 18/12: «Ai đọc được chuyện bạn kể» (PR #222), biên nhận Bộ chọn hạng 1a (PR #223), Admin Bộ chọn hạng (PR #220), thẻ linh hoạt bước 2 (PR #221); 17/12: màn «Gói của bạn» (PR #218), bước 0 thẻ linh hoạt (PR #215).
- ✅ Lịch sử đầy đủ trước 18/12 (mục 4 cũ, các lô 11/11–17/12, rà soát thiết kế–mã, Nil, Tarot, Bản đồ số, Chat tri thức, Soi chiếu, iOS): [kho lưu](docs/status/archive/2026-12-18-plan-history.md).

## 6. Bản đồ tài liệu (chỉ mở khi cần)

| Cần | Đọc |
|---|---|
| Quyết định, bẫy môi trường, việc cấm tự làm | `docs/HANDOFF_CURRENT_STATE.vi.md` mục 2, 6, 7 |
| Sửa ở đâu, kiểm bằng lệnh nào | `docs/AGENT_TASK_ROUTER.md` |
| Cổng Plan & QC, preflight | `docs/PLAN_QC_PROTOCOL.md`, `docs/feature-plans/` |
| Danh sách 107 mục rà soát + trạng thái | `docs/backlog/review-2026-10-30.json` |
| Lịch sử PLAN cũ nguyên văn | `docs/status/archive/2026-12-18-plan-history.md` |
| Lộ trình Google Play | `docs/release/GOOGLE_PLAY_ROADMAP_AND_UX_REVIEW_2026-10-23.vi.md` |
| Gói backend Singapore | `docs/release/singapore-backend-readiness-2026-10-25/`, bản v2: `docs/release/singapore-packet-v2-2026-11-04/` |
| Skill nào cho việc gì | `docs/SKILLS_REVIEW_2026-11-04.vi.md` |
