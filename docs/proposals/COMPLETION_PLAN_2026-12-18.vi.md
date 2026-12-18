# Kế hoạch hoàn thiện Nilaza — bản đề xuất chờ Owner duyệt (18/12/2026)

> Nguồn: đọc `PLAN.md` + 5 agent kiểm chứng chỉ-đọc trên `origin/main` (`cb61f0d`). **Chưa kiểm chứng:** trạng thái thật trên Supabase/Vercel/Play Console/EAS (agent không gọi các dịch vụ này), chạy trên điện thoại thật, ~90 test Deno (mạng sandbox chặn `deno.land`/`esm.sh`).
> Tệp này chưa commit. Chưa có mã, SQL, deploy hay cài đặt nào bị thay đổi.

## A. Hiện trạng

### A1. Chất lượng mã (đã chạy thật)
- `tsc` sạch. Jest app: 165 suite, 1.584 test, 0 lỗi (một test `BookQuoteScreen` từng quá hạn khi chạy song song, chạy riêng thì đạt).
- `admin:test` 375 (373 qua, 2 bỏ qua), `admin:check`, `validate:data/backend/governance`, `design:contract-check`, `skills:validate`, `web:check`: đều PASS. CI trên `main` xanh.
- **Nhưng CI hẹp:** Deno test (billing, xóa tài khoản, RevenueCat, mọi hàm AI, ~90 tệp), `ai-operations:test`, test SQL **không** nằm trong CI. `mobile:check` chỉ chạy `tsc`, không chạy jest.
- Lỗi thật của bộ kiểm tra: 2 test SQL import cứng đường dẫn `output/…` không có trong git (6 test PGlite bị bỏ qua âm thầm); `validate:brand` lệch hash `geometry.json`; `validate:launch` trỏ thư mục `design/` đã mất; `growth:validate` hết hạn bằng chứng (Sep 2026).

### A2. Tính năng đã hoạt động (có mã + test)
Trang chủ/Hôm nay · Tarot (rút bài, kiểu trải, đọc AI, 3 khối miễn phí) · Chiêm tinh (Big 3, bản đồ sao, Đọc sâu) · Bản đồ số (28/28 ca vàng) · Chat người dẫn (streaming, hạng model) · Council · Oracle gọi AI · Nhật ký · Tôi/Hồ sơ/«Ai đọc được chuyện bạn kể» · Đăng nhập email + Google · Chia sẻ thẻ · «Một câu cho hôm nay» (303 câu) · Giao diện sáng/tối/theo thiết bị · Admin: nội dung, prompt, chạy thử + cổng phát hành, nhà cung cấp, thành viên & quyền, lịch sử thao tác, bộ chọn hạng (đo đang TẮT) · Web: trang chủ, share, compare, pháp lý, xóa tài khoản, danh sách chờ.

### A3. Đang làm dở / ẩn sau cờ
| Mục | Tình trạng |
|---|---|
| Xóa tài khoản | UI + hàm đã có, `accountDeleteLive=false` (`App.tsx:228`) → **chặn Play** |
| Premium/RevenueCat | mã xong, `premiumOnSale:false`, mọi tài khoản là Premium (`all_premium`); chưa có sản phẩm Play, offering, khóa SDK |
| Hai hệ cùng nhìn bạn | 72 khối còn là bản nháp, màn ghi «Bản thử» |
| Thẻ linh hoạt FlexCard | có component + trang xem thử dev; chưa dùng ở Trang chủ (bước 3 cần duyệt) |
| Thông báo | nhắc cục bộ chạy; đẩy/email phía máy chủ chưa có nguồn gửi, chưa cron, chưa FCM |
| Admin «Tăng trưởng» | chỉ đọc, ảnh chụp tĩnh; chưa có danh sách người dùng/chân dung, chưa có máy gửi email |
| Bộ chọn hạng (router) | SQL + deploy xong, đo quan sát TẮT |
| Nội dung lên máy chủ chống sao chép, kiểm tra máy chủ khi mở app | làm một phần |

### A4. Chưa làm
Đăng nhập Apple (PLAN nói có, mã không có) · Big Five/Enneagram/Rune/Bói Kiều (mới có khung cờ) · Vận 9 như tính năng riêng (chỉ là mục trong hồ sơ Kinh Dịch) · ví Nil + tính tiền theo token thật (N0–N4) · Admin: Giá & Nil, Thu chi, Sự kiện mở quyền, Gói & quyền lợi, Dữ liệu & riêng tư (có thiết kế, `code: []`) · iOS 2–6 · crash reporting (không có Sentry/Crashlytics) · e2e trên thiết bị · chữ lớn 150–200%.

### A5. Lỗi và vấn đề tồn đọng (xếp mức)
**P0 — trước khi mời người dùng thật**
1. Xóa tài khoản bị ẩn trong mọi bản build (Play bắt buộc). Trang web xóa dữ liệu còn chỉ đường «Tôi › Tài khoản › Xóa tài khoản» không tồn tại.
2. Chính sách riêng tư **công khai** (`apps/web/src/content/legal/vi/privacy.md`) thiếu: đăng nhập/Google, AI chung, luồng ngày–giờ–nơi sinh và tên gọi gửi AI, danh sách nhà cung cấp AI (app liệt kê 5 nhà, trang chỉ nêu 3), chuyển dữ liệu ra nước ngoài, thời hạn lưu, Resend, Expo push. Data safety đã khai 27/11 cần khai lại cho khớp.
3. Chưa có bản sao lưu CSDL nào, chưa thử khôi phục (workflow `db-backup` chưa từng chạy; thiếu 2 secret — việc Owner).
4. Không có trần chi phí AI toàn hệ thống: chỉ có trần mỗi lượt và hạn mức mỗi người/ngày; «ngân sách QA 5 USD/ngày» không được mã nào thực thi. Model production đắt hơn route thử 24–80 lần (ước tính).
5. `ai-council`: hạn mức đếm trước, ghi sau khi model chạy xong → gửi song song vượt hạn mức; `req.json()` không giới hạn kích thước.
6. CI không chạy Deno test/test SQL → phần lõi (billing, xóa tài khoản, AI) có thể vỡ mà CI vẫn xanh.
7. Chưa xác nhận đồng hồ closed test (≥12 người × 14 ngày) đã chạy: biên nhận ghi 11 email, cần ≥12; không có tài liệu nào ghi kết quả Google duyệt hay ngày bắt đầu.

**P1**
- `EXPO_PUBLIC_*` trên EAS: profile `play-internal` dùng env `preview`, PLAN/tài liệu nói gắn vào `production`; chưa có bằng chứng env nào đủ biến → có nguy cơ ra AAB không có backend. `EXPO_PUBLIC_SUPPORT_EMAIL` chưa đặt.
- Giả mạo `safety_events` (RLS cho user tự INSERT) để lấy quyền Người dẫn Premium — đang ngủ, hiện hình khi bật `premiumOnSale`.
- Chính sách gói đóng gói trong build: đổi `all_premium` phải deploy lại mọi hàm AI; quên một hàm là lệch.
- Sổ migration lệch hai tầng: sổ cũ trỏ project QA đã dừng; sổ Singapore dừng ở 08/11, **36 migration sau đó chưa vào sổ**; nhiều SQL chạy tay không ghi lịch sử. `20261215090000_ai_eval_budget_5usd` chờ Owner áp. `ai-tarot-reading` trong mã đi trước bản deploy (commit 14/12).
- Webhook RevenueCat bỏ qua `TRANSFER`; iOS chưa kiểm; `revenuecat_webhook_events` giữ `app_user_id` sau khi xóa tài khoản.
- `notificationDeviceId()` trả chuỗi cố định theo nền tảng → hai điện thoại cùng tài khoản ghi đè đăng ký đẩy; `notification-dispatch` không giữ chỗ nên có thể gửi trùng.
- Admin: không CSP/X-Frame-Options/HSTS; `supabase-js` nạp CDN không SRI; phiên lưu localStorage; ~102 chỗ `innerHTML` chưa có test quét.
- Nhà cung cấp `jev` (reader-router, câu hỏi Tarot đi qua) chưa kiểm chính sách dữ liệu.
- Chưa từng thử trên máy thật: Back, TalkBack, chữ lớn, nhắc sáng, chọn giờ native; hầu hết tính năng mới chỉ kiểm bằng test/trình duyệt.

**P2 (nợ kỹ thuật)**
`App.tsx` 13.092 dòng · hai hàm stub đang chạy trên máy chủ (`generate-today-pulse`, `group-chat-orchestrator`) · 13 hàm thiếu test (nhất là 6 hàm `notification-*`, `profile-upsert`) · màu cứng rải rác (~100 chỗ) · `versionCode` commit (4) vs Play (8–12) vs EAS remote · backlog JSON lệch (51 xong/33 một phần/23 mở; PLAN ghi 50/24/33; AD-07/11/20/23, AI-07 đã làm nhưng JSON chưa cập nhật) · tài liệu mâu thuẫn (HANDOFF 26/10, bảng giai đoạn PLAN, nhãn «STAGING»).

### A6. `PLAN.md` không còn dùng được làm nguồn điều phối
336 dòng / 376 KB (quy định ≤200 dòng); dòng 3 dài 177 KB; một số dòng sai thực tế (xóa tài khoản «chờ app trỏ Singapore», hai migration «chờ áp» đã áp, đợt 2 Soi chiếu «đang làm»). Phải dọn trước (lô 0.1).

---

## B. Quyết định cần Owner (trước khi chạy)

| # | Câu hỏi | Đề xuất của PM |
|---|---|---|
| Q1 | Billing/Premium: (a) closed test chạy `all_premium` như hiện nay, chốt bán Premium ở cổng Production; (b) làm trọn Nil + RevenueCat trước khi mở closed test | **(a)**; làm Nil/billing song song trong 14 ngày closed test, quyết lại ở cổng Production. Ghi chú: trái chữ quyết định 15/11 «bán Premium từ bản đầu», nên cần Owner xác nhận |
| Q2 | Đăng nhập Apple và iOS | Hoãn iOS đến sau Play Production; chỉ làm khi Owner đăng ký Apple Developer |
| Q3 | Đợt 2 Soi chiếu (Big Five, Enneagram, Rune, Bói Kiều) | Hoãn sau Play Production (chưa có mã, mỗi tính năng cần thiết kế + duyệt nội dung) |
| Q4 | Xóa hai hàm stub trên Singapore | Đồng ý (Owner duyệt riêng khi xóa) |
| Q5 | Trần chi phí AI toàn hệ thống: mức/ngày và hành vi khi chạm trần (chặn AI, giữ nội dung tĩnh) | Owner chọn số; PM đề xuất hành vi «tạm dừng AI, báo thân thiện» |
| Q6 | Đồng hồ closed test đã chạy chưa? | Owner nhìn Play Console và báo lại — quyết định thứ tự mọi thứ bên dưới |

---

## C. Lộ trình (ước lượng, chưa kiểm chứng; phụ thuộc thời gian Owner duyệt)

Quy tắc chung (theo `CLAUDE.md`): mỗi lô = hồ sơ `docs/feature-plans/*.json` + `npm run feature:preflight` trước khi sửa; nhánh ngắn từ `origin/main`; xong thì báo cáo Owner (đã/chưa kiểm chứng) và xin duyệt gộp một lần; **SQL, deploy hàm, bí mật, cài đặt EAS/Play/Supabase/Vercel, phát hành: Owner duyệt riêng từng lần**. Lô có giao diện chỉ code khi có bản vẽ đã duyệt.

### Chặng 0 — Nền điều phối (tuần 1, không đụng người dùng)
| Lô | Việc | Model · effort |
|---|---|---|
| 0.1 | Dọn `PLAN.md` ≤200 dòng (lịch sử → `docs/status/archive/`), tách `docs/OWNER_QUEUE.md`, đồng bộ `review-2026-10-30.json`, thêm `scripts/check-plan-size.mjs` vào CI | Sonnet 5.5 · medium |
| 0.2 | CI: thêm Deno test + `ai-operations:test`; sửa import PGlite sang biến môi trường + devDependency; jest vào `mobile:check`; sửa/xóa `validate:launch`, điều tra hash brand, gia hạn/bỏ evidence growth | Sonnet 5.5 · high |
| 0.3 | Bảng phiên bản deploy theo hàm; hợp nhất sổ migration (đối chiếu qua MCP Supabase chỉ-đọc nếu Owner cho phép); chuẩn bị gói xóa 2 hàm stub | Sonnet 5.5 · high |

### Chặng 1 — Gỡ chặn Google Play (đường găng, tuần 1–3)
| Lô | Việc | Ai | Model · effort |
|---|---|---|---|
| 1.1 | Bật xóa tài khoản: đổi `accountDeleteLive`, kiểm luồng gồm RevenueCat/purge, sửa trang web xóa dữ liệu, test | Agent; Owner: secret `REVENUECAT_API_KEY` + deploy lại `account-delete` | Opus 5.5 · high (code + bảo mật); kiểm thử Sonnet 5.5 · high |
| 1.2 | Viết lại chính sách riêng tư công khai (vi/en) + bản khai Data safety mới; qua `nilaza-content-review`; gói câu hỏi luật sư cập nhật | Agent soạn; Owner công bố, khai Play, gửi luật sư | Sonnet 5.5 · high; rà an toàn pháp lý bước cuối Opus 5.5 · high |
| 1.3 | Chuẩn bị AAB: đối chiếu `eas.json`↔`app.json`↔Play, danh sách biến EAS cần đặt (không đọc giá trị), lệnh dựng, kịch bản thử máy thật (Back, TalkBack, chữ lớn, nhắc sáng, ngày giờ native) | Agent chuẩn bị; Owner đặt biến, dựng AAB, thử máy | Sonnet 5.5 · high |
| 1.4 | Sửa `notificationDeviceId`, test `notifications.ts`/`safety` | Agent | Sonnet 5.5 · high |
| 1.5 | Owner: xác nhận closed test, tuyển đủ ≥12 (nên 15–20), tài khoản thử còn dùng được, sao lưu D1a (2 secret), nâng Supabase Pro | Owner | — |

### Chặng 2 — An toàn, chi phí, bảo mật (tuần 2–4, song song chặng 1)
| Lô | Việc | Model · effort |
|---|---|---|
| 2.1 | `ai-council`: hạn mức nguyên tử (dùng `nilaza_claim_daily_attempt`) + giới hạn body | Opus 5.5 · high |
| 2.2 | Trần chi phí AI toàn hệ thống: nối `ai-usage-operation` (giữ chỗ/chốt) vào hàm AI, công tắc tự dừng, hiển thị Admin. **Thiết kế trước, cần Owner duyệt SQL + deploy** | Opus 5.5 · xhigh |
| 2.3 | Sửa giả mạo `safety_events` (RLS/ghi phía máy chủ) — chặn trước khi bật `premiumOnSale` | Opus 5.5 · high |
| 2.4 | Admin: CSP + `frame-ancestors`, SRI/vendoring `supabase-js`, test quét `innerHTML`, rà RPC quyền | Opus 5.5 · high |
| 2.5 | `notification-dispatch` giữ chỗ chống gửi trùng + test cho cụm `notification-*`, `profile-upsert`, `ai-feedback`; webhook xử lý `TRANSFER`; dọn `revenuecat_webhook_events` khi xóa tài khoản | Opus 5.5 · high (thiết kế) + Sonnet 5.5 · high (test) |
| 2.6 | Rà chính sách dữ liệu nhà cung cấp `jev`; thống nhất chính sách gói thành một nguồn đọc lúc chạy | Opus 5.5 · high |

### Chặng 3 — Closed test và vòng sửa lỗi (14 ngày khi đồng hồ chạy)
| Lô | Việc | Model · effort |
|---|---|---|
| 3.1 | Phân loại phản hồi tester → lỗi/sửa nhanh theo lô nhỏ; hồi quy | Sonnet 5.5 · high |
| 3.2 | Chữ lớn 150–200% (`maxFontSizeMultiplier`), danh sách dài, màu cứng → token (Gói B/R-series) | Sonnet 5.5 · high (cơ học) / Opus 5.5 · high (màn phức tạp) — **cần bản vẽ đã duyệt** |
| 3.3 | Crash reporting (Sentry/Crashlytics) — cần Owner chọn nhà cung cấp, cập nhật Data safety | Opus 5.5 · medium |
| 3.4 | Duyệt nội dung «Hai hệ cùng nhìn bạn» (Owner) rồi bỏ nhãn «Bản thử» | Sonnet 5.5 · high (rà) |

### Chặng 4 — Cổng Production và Premium (sau Q1)
- Nếu (a): chọn lại nhãn Premium/«Sắp có», gỡ nội dung bán hàng chưa sẵn sàng, nộp Production.
- Nếu làm Premium: N0→N4→P theo `PLAN` §13 (ví Nil sổ cái, tính tiền theo token thật, sản phẩm Play/RevenueCat). Opus 5.5 · xhigh cho ví Nil/sổ cái; Sonnet 5.5 · high cho kiểm thử, eval.
- Tách `App.tsx` 13k dòng thành module: Opus 5.5 · xhigh, từng lô nhỏ, mỗi lô có test hồi quy; không chạy song song với lô khác sửa `App.tsx`.

### Chặng 5 — Sau Play
iOS (Apple Developer, đăng nhập Apple, TestFlight) · đợt 2 Soi chiếu · Admin người dùng/chân dung + máy gửi email/đẩy (thiết kế, nhà cung cấp, đồng ý, luật sư) · FlexCard bước 3 ở Trang chủ · Admin v3 còn lại (Giá & Nil, Thu chi, Sự kiện mở quyền, Dữ liệu & riêng tư).

---

## D. Cách PM điều phối và đảm bảo chất lượng

1. **Mỗi lô một brief cho sub-agent:** mục tiêu, phạm vi ghi tệp, tiêu chí nghiệm thu, lệnh phải chạy, điều cấm (không đọc `.env`, không SQL/deploy/bí mật). Lô chạm `App.tsx`/`workflow-catalog.js`/`PLAN.md` xếp hàng, không song song. Lô viết mã song song dùng worktree riêng.
2. **Nghiệm thu bốn lớp trước khi báo Owner:** (i) tự động: `mobile:check` + jest, `admin:check/test`, `validate:*`, `feature:preflight`, Deno test (sau lô 0.2); (ii) soát chéo bởi agent khác không thấy suy luận của người viết (`code-review`; lô bảo mật thêm `security-review`); (iii) PM đọc diff và đối chiếu tiêu chí brief; (iv) lô nội dung qua `nilaza-content-review`, lô giao diện qua cổng thiết kế + hội đồng khách hàng.
3. **Báo cáo mỗi lô bằng tiếng Việt, tách «đã kiểm chứng / chưa kiểm chứng»,** nêu rõ cần Owner duyệt gì (gộp, SQL, deploy, bí mật). Nhắc mỗi push lên `main` tự deploy Admin staging.
4. **PLAN.md cập nhật trong cùng PR** của từng lô; không ghi «xong» khi chưa kiểm trên máy thật mà chỉ ghi «chưa kiểm».
5. **Cổng chuyển chặng:** không sang Production khi còn P0; bật `premiumOnSale` chỉ sau lô 2.3; mời tester thật chỉ sau lô 1.1, 1.2 và sao lưu D1a.

## E. Rủi ro của chính kế hoạch
- Đường găng nằm ở việc Owner (Play Console, EAS, secret, công bố chính sách, luật sư) — agent không làm thay được.
- Trạng thái máy chủ thật chưa đối chiếu: có thể phát hiện lệch deploy khi Owner cho phép kiểm chỉ-đọc.
- Ước lượng thời gian chưa có số đo; chặng 2.2 (trần chi phí) và Premium có thể dài hơn dự kiến.
