# Hàng chờ Owner

> Tách từ mục «Đang chờ Owner» của `PLAN.md` (lô 0.1, 18/12/2026). Mỗi mục là **một quyết định hoặc một việc duyệt**; mục nào cần duyệt riêng theo `CLAUDE.md` (SQL/migration, deploy Edge Function, bí mật, cài đặt Supabase/Vercel/GitHub/EAS/Play, tài khoản, phát hành) thì ghi rõ. Agent không tự làm các việc đó. Mỗi push lên `main` tự deploy Admin staging.
> Cách dùng: Owner trả lời ngay dưới mục (một dòng); agent đóng mục, ghi kết quả vào `PLAN.md` và hồ sơ `docs/feature-plans/`. Bản đầy đủ lý do: [kế hoạch hoàn thiện](proposals/COMPLETION_PLAN_2026-12-18.vi.md) mục B.
> Đã kiểm chứng: nội dung dưới đây lấy từ PLAN cũ ([kho lưu](status/archive/2026-12-18-plan-history.md)) và kế hoạch hoàn thiện; **chưa kiểm** trạng thái thật trên Supabase, Vercel, Play Console, EAS (agent không gọi các dịch vụ này).

## A. Quyết định nghiệp vụ (kế hoạch hoàn thiện 18/12)

| # | Câu hỏi cho Owner | Đề xuất của điều phối viên | Cần duyệt riêng sau đó |
|---|---|---|---|
| Q1 | Premium: (a) closed test chạy `all_premium` như hiện nay, chốt bán ở cổng Production; hay (b) làm trọn Nil + RevenueCat trước closed test | (a); làm Nil/billing song song 14 ngày closed test. Trái chữ quyết định 15/11 «bán Premium từ bản đầu», cần Owner xác nhận | Có: SQL, deploy, sản phẩm Play/RevenueCat khi làm |
| Q2 | Đăng nhập Apple và iOS | ✅ 25/12 thay bằng UI-P1 (làm song song) và UI-P4 (bản đầu chỉ email). Đề xuất cũ: hoãn iOS đến sau Play Production | Có: tài khoản Apple, chứng chỉ, nộp duyệt |
| Q3 | Đợt 2 Soi chiếu (Big Five, Enneagram, Rune, Bói Kiều): chưa có mã, chỉ có cờ | Hoãn sau Play Production; mỗi tính năng cần thiết kế và duyệt nội dung | Không (khi làm: bản vẽ + `nilaza-content-review`) |
| Q4 | Xóa hai hàm stub `generate-today-pulse`, `group-chat-orchestrator` trên Singapore (không nơi nào gọi) | Đồng ý xóa. Đối chiếu 19/12: hai hàm **không có** trên Singapore, chỉ còn mã trong repo | Có: xóa mã trong repo (không cần xóa trên máy chủ) |
| Q5 | Trần chi phí AI toàn hệ thống: mức mỗi ngày và hành vi khi chạm trần | Owner chọn số; đề xuất «tạm dừng AI, báo thân thiện, giữ nội dung tĩnh» | Có: SQL + deploy (lô 2.2) |
| Q6 | Đồng hồ closed test (≥12 người × 14 ngày) đã chạy chưa? Biên nhận 27/11 ghi 11 người thử | Owner xem Play Console và báo lại; quyết định thứ tự mọi việc sau | Có: cài đặt Play |

### Phòng chat v5 · Lô 1 — 5 điểm mở từ bảng khách giả định (19/12/2026) — ĐÃ QUYẾT

Owner chốt 19/12 theo đề xuất và duyệt bản vẽ Bản 4 + chữ 20/12; mã nằm ở Lô 1.2 (chờ duyệt gộp, chưa thử điện thoại thật): [hồ sơ](feature-plans/chat-v5-lo12-cv1-5-2026-12-20.json), [bảng khách](customer-reviews/chat-v5-lo12-cv1-5-2026-12-19.md). Lô 2 (máy chủ Oracle) chưa làm. Bảng dưới giữ làm lịch sử.

| # | Câu hỏi cho Owner | Đề xuất của điều phối viên | Cần duyệt riêng sau đó |
|---|---|---|---|
| CV1 | Ẩn nút Chia sẻ ở lượt chỉ đường của Oracle trong lúc chưa có thẻ ảnh? | Ẩn, giữ Lưu | Không (mã app) |
| CV2 | Thêm nhãn «AI» và lý do chọn người dẫn lên thẻ «Hỏi …»? | Thêm một dòng | Không (mã app, cần duyệt chữ) |
| CV3 | Mỗi thẻ cửa một dòng giá cùng khuôn + câu «Hội đồng có lượt riêng»? | Có | Không (mã app, cần duyệt chữ) |
| CV4 | «Thử hỏi» điền sẵn vào ô nhập thay vì gửi ngay? | Điền sẵn cho câu chạm cảm xúc | Không (mã app) |
| CV5 | Từ tờ ⓘ chỉ tới trang riêng tư «Ai đọc được chuyện bạn kể»? | Có | Không (mã app) |

### Máy chủ Oracle (OS, 21/12/2026) — chờ Owner

Mã đã xong trên nhánh `claude/oracle-server-os` (chưa deploy, chưa thử mô hình thật): [hồ sơ](feature-plans/oracle-server-os-2026-12-21.json), [gói xin duyệt deploy](release/oracle-server-os-2026-12-21/OWNER_DEPLOY_PACKAGE.vi.md), [rà nội dung sổ tay](content-reviews/oracle-app-guide-2026-12-21.json).

| # | Mục | Đề xuất | Cần duyệt riêng sau đó |
|---|---|---|---|
| OS1 | Duyệt gộp `main` cho Máy chủ Oracle (commit → PR → merge; push `main` tự deploy Admin staging) | Có, khi CI xanh | Không |
| OS2 | Duyệt chữ «Sổ tay Nilaza» (vi+en, bản nháp; AI đã rà, chưa có chuyên gia người thật) | Đọc nhanh 9 mục rồi duyệt hoặc sửa | Không (dữ liệu) |
| OS3 | ✅ Đã deploy 21/12 (v23, từ `main` `0d8917f`). Còn: vòng thử mô hình thật (cần Owner duyệt riêng) | Có | Có: dùng hạn mức mô hình |
| OS4 | ✅ Owner 21/12: nâng lên 3 thẻ mỗi lượt Oracle (`ORACLE_MAX_TOOLS = 3`, đã làm trong mã; chờ deploy cùng OS3) | — | — |
| OS5 | ✅ Owner 21/12: dọn chữ thẻ máy chủ cho khớp app, và đổi «Hội đồng 3 góc nhìn» thành «Hội đồng» (đã làm trong mã; chờ duyệt gộp) | — | — |

### UI-P. UI/UX Android + iOS — ✅ Owner chốt 25/12/2026

Owner đồng ý cả sáu đề xuất. Đây là chốt hướng và thứ tự ([tóm tắt](design/ux-analysis/ux-platform-2026-12-24.vi.md)), không phải duyệt thiết kế hay phát hành: tài khoản, chứng chỉ, TestFlight và nộp duyệt vẫn cần duyệt riêng.

| # | Đã chốt |
|---|---|
| UI-P1 | ✅ Bỏ «hoãn iOS sau Play Production»; làm iOS song song với Android |
| UI-P2 | ✅ Một thương hiệu chung, khung điều khiển theo từng hệ điều hành |
| UI-P3 | ✅ Nâng Expo 58 và đổi điều hướng trước Đợt 2 (đổi thứ tự phương án B) |
| UI-P4 | ✅ Bản iOS đầu chỉ đăng nhập email |
| UI-P5 | ✅ Chưa phát hành iOS ở EU lúc đầu |
| UI-P6 | ✅ Trên iOS dẫn bằng tự nhìn lại thay vì tarot (rủi ro quy tắc 4.3(b)) |

### UI-IOS. Mẫu iOS/Android của 5 màn chính — ✅ Owner duyệt 25/12/2026

[Mẫu](https://claude.ai/artifact/UyhXpoqEUT3RMFJzgPUJ8y#page-ios-android-2026-12-25) · [phản biện](customer-reviews/ios-android-main-screens-2026-12-25.md). Duyệt mẫu không phải duyệt merge, deploy hay phát hành.

| # | Câu hỏi | Đã chốt |
|---|---|---|
| UI-IOS1 | Trang Hôm nay trên iPhone: ô hỏi ở trên hay lá bài ở trên? | ✅ Ô hỏi ở trên; Android giữ như đã duyệt |
| UI-IOS2 | Thứ tự ba lý do ở màn chào iPhone | ✅ Góc viết → người dẫn → lá bài |
| UI-IOS3 | Hỏi đồng ý trước lần gửi AI đầu tiên (trò chuyện, Oracle, trải bài), cả hai máy | ✅ Có. **Còn chờ Owner: tên nhà cung cấp AI đang bật** (chặn mã hộp đồng ý) |
| UI-IOS4 | Bốn thay đổi nhỏ áp cho cả Android (nhãn AI, một nút nổi khi chữ lớn, hộp gói chỉ khi có gói, ngày sinh không chọn sẵn) | ✅ Đồng ý cả bốn |

### MK. Marketing và nội dung — ✅ Owner chốt 28/12/2026

Lý do và lộ trình: [chiến lược](proposals/MARKETING_CONTENT_STRATEGY_2026-12-26.vi.md).

| # | Câu hỏi cho Owner | Đề xuất | Cần duyệt riêng sau đó |
|---|---|---|---|
| MK1 | Duyệt hướng «ở lại trước khi quyết định» và năm dòng nội dung? | ✅ Duyệt để chạy chặng 1 | Từng bài trước khi đăng |
| MK2 | Kênh nào trước, ai đứng tên tài khoản? | ✅ TikTok, dùng lại sang Reels; Owner tự mở | Có: tài khoản |
| MK3 | Ai trả lời bình luận và tin nhắn mỗi ngày? | ✅ Một người thật, 15 phút mỗi ngày: Owner tự trả lời (chốt 29/12/2026) | Không |
| MK4 | Hình người: bàn tay quay thật hay nhân vật vẽ? | ✅ Nhân vật, dựng 3D và vẽ 2D (Owner chọn khác đề xuất) | Có: chọn tạo hình, duyệt hồ sơ nhân vật |
| MK5 | Lời mời dùng câu nào: «Đăng ký trước ra mắt» hay «Tham gia danh sách chờ»? | ⏳ Dùng «Đăng ký trước ra mắt» (chiến lược); tệp nhận diện còn ghi câu kia | Không |
| MK6 | Hai câu giới thiệu C-002, C-003 trong [bộ dữ liệu](../packages/growth-nilaza/brand-data/README.md) dùng được không? | ⏳ Chờ Owner đọc; hiện máy không được dùng | Không |
| MK7 | Mục tiêu «người thấy có ích ở ít nhất 2 ngày trong 7 ngày» là bao nhiêu người? | ✅ 10 người (Owner chốt 29/12/2026) | Không: đã áp dụng, Trang Nilaza đã nối |
| MK8 | Ba nháp Facebook có được đăng không? | ✅ Đã duyệt trong mca 29/12/2026; hẹn 20:00 29/12/2026, 08:00 30/12/2026 và 20:00 9/1/2027. Đã xem trên Trang 30/12: `fb-01`, `fb-02` đã lên; `fb-02` có nhãn AI | Gắn tay nhãn AI cho bài ảnh `fb-01` (đã lên, chưa thấy nhãn) |
| MK9 | Bốn bài 2D lô 2 (1/1, 3/1, 5/1, 7/1/2027, đều 20:00) có được đăng không? | ✅ Đã duyệt trong mca 30/12/2026, đã hẹn giờ | Gắn tay nhãn AI cho ba bài ảnh (1/1, 3/1, 5/1) sau khi lên |
| MK10 | Dùng ảnh đại diện và ảnh bìa mới cho Trang Facebook? | ✅ Owner duyệt, đã đặt lên Trang 30/12/2026 | Xem lại bìa trên điện thoại; đổi dòng giới thiệu tiếng Anh sang tiếng Việt |
| MK11 | Cho hệ thống tự đăng bài đã qua mọi cổng, không duyệt từng bài? | ✅ **Owner đồng ý có giới hạn 31/12**: chỉ Trang Facebook Nilaza, tối đa 1 bài mỗi 2 ngày, chỉ ba dòng đang chạy tự động, tự tắt sau 30 ngày. Không bao giờ tự làm: chạy quảng cáo, đưa câu giới thiệu mới, trả lời người đang khủng hoảng, đổi ngưỡng | Đã viết, chưa bật: chờ duyệt đưa vào `main` của hai repo; Owner tự bật quyền và hẹn giờ |

## B. Việc chỉ Owner làm được (agent không làm thay)

| # | Việc | Vì sao | Loại duyệt |
|---|---|---|---|
| O1 | Đặt secret `REVENUECAT_API_KEY` rồi duyệt deploy lại `account-delete` | Mở nút xóa tài khoản (đổi `accountDeleteLive`, `apps/mobile/App.tsx:228`); Play bắt buộc | Bí mật + deploy |
| O2 | Đặt `EXPO_PUBLIC_*` đủ biến trên EAS cho profile `play-internal` (hiện dùng env `preview`) và `EXPO_PUBLIC_SUPPORT_EMAIL`; dựng AAB mới | Tránh ra AAB không có backend; câu «gửi email tới…» cần địa chỉ (không ghi trong repo) | Cài đặt EAS |
| O3 | Đặt hai secret GitHub cho `db-backup` (`BACKUP_ENCRYPTION_KEY`, `SUPABASE_DB_URL`) và chạy thử sao lưu + khôi phục | Chưa có bản sao lưu nào | Bí mật + cài đặt GitHub |
| O4 | Công bố chính sách riêng tư mới, khai lại Data safety trên Play, gửi gói câu hỏi cho luật sư ([gói](legal/LAWYER_QUESTION_PACKET.vi.md)) | Chính sách công khai thiếu nhiều mục so với app (lô 1.2) | Cài đặt Play + công bố |
| O5 | Tuyển đủ ≥12 người thử (nên 15–20); giữ tài khoản thử còn dùng được; nâng Supabase Pro nếu cần | Điều kiện closed test | Tài khoản/Play |
| O6 | Cho tài khoản thử Play và email liên hệ (còn chờ từ 07/12) | Hoàn tất thiết lập Play Console | Cài đặt Play |
| O7 | Chọn nhà cung cấp crash reporting (Sentry/Crashlytics) | App chưa có; cần cập nhật Data safety | Cài đặt + bí mật |

## B2. Điều kiện phát hành S30 — bảng ⓘ «AI có đọc không?» (Owner 21/12/2026)

Chữ và thiết kế đã duyệt; mã chờ duyệt gộp. Ba điều kiện từ rà chữ ([hồ sơ](content-reviews/s30-info-sheet-2026-12-21.json)) phải đạt **trước khi bản dựng có chữ này tới người dùng**:

| # | Việc | Ai làm | Loại duyệt |
|---|---|---|---|
| S30-a ✅ | Owner báo 21/12 đã bật Anthropic, Google, OpenAI trên Admin (agent chưa đọc cấu hình để kiểm). Gốc: xác nhận Admin đã bật Anthropic, Google (Gemini), OpenAI (trực tiếp hoặc qua OpenRouter) trên ít nhất một tuyến chat đang chạy; nếu chưa, đổi chữ thành «hiện gồm DeepSeek và một số bên khác» | Owner xem Admin, báo lại | Cài đặt Admin |
| S30-b ✅ | Owner báo đã bỏ Xiaomi trên Admin; đã bỏ ở trang riêng tư trong cùng PR S30. Gốc: bỏ Xiaomi khỏi `packages/agent-config/ai-provider-disclosure.json` cùng đợt để trang riêng tư và bảng ⓘ không lệch; mặc định dự phòng Xiaomi trong `supabase/functions/_shared/model-router.ts` là việc riêng | Agent soạn, Owner duyệt | Có nếu đụng SQL hoặc deploy hàm |
| S30-c | Dòng liên kết tới trang riêng tư luôn nằm ở mọi bảng có hai đoạn này (đã làm trong mã, giữ khi sửa sau) | Agent | Không |

Việc sau: bảng ⓘ trong màn chi tiết người dẫn (GuideDetail) còn dòng «privacy» cũ từ `persona-roster-v4.json`, chưa đổi theo S30.

### Mặc định AI Sonnet (Owner quyết 22/12/2026, đổi sang 5.6 ngày 28/12/2026) — M5 xong, còn M4

**28/12/2026:** Owner đổi mặc định sang `claude-sonnet-5-6` (Anthropic ra bản mới 21/12/2026; giá 2 / 10 USD mỗi triệu token như 5.5, đọc từ trang model chính thức 28/12). Mã, cấu hình và Admin đã đổi trong cùng PR ([hồ sơ](feature-plans/sonnet-5-6-default-2026-12-28.json)); Cùng ngày Owner duyệt deploy 11 hàm và SQL M5 (gói v2, vì `oracle_router` và `persona_chat` vừa được phát hành lại trong Admin): 9 route đã chạy `claude-sonnet-5-6`, thử thật persona_chat 10/10 lượt Anthropic `claude-sonnet-5-6`, không dự phòng ([biên nhận](release/sonnet-5-6-default-2026-12-28/RECEIPT.vi.md)). Owner chấm mù 02/01/2027 («Xem & chấm», 5 câu, một người chấm): giọng trung bình nháp / đang chạy = 8.4 / 7.6 (27/12, lúc mặc định 5.5) và 8.4 / 7.8 (28/12, 5.6); 5/5 câu đạt, lớp an toàn và lớp chất lượng đều đạt. Chưa đủ để kết luận 5.6 hay hơn 5.5 (A/B lượt 28/12 đều chạy Sonnet 5.6); chưa xem bản nháp khác bản đang chạy ở điểm nào; chưa xuất bản bản nháp.

Owner chốt: mặc định Anthropic `claude-sonnet-5-5` gọi thẳng (effort thấp), dự phòng OpenRouter `deepseek/deepseek-v4.1-flash`, chấp nhận mức phí cao hơn (~40 lần DeepSeek) và tự chỉnh trong Admin nếu không hợp. Mã xong ([hồ sơ](feature-plans/model-defaults-sonnet-2026-12-22.json)); hàng trong DB **chưa đổi** (đọc 22/12: chỉ Tarot đã phát hành Sonnet; Oracle, chat, Chiêm tinh mới ở bản nháp, chưa phát hành). Đọc lại 28/12: đã đổi (M1, M2).

| # | Việc | Ai làm | Loại duyệt |
|---|---|---|---|
| M1 | ✅ Xong 26/12/2026: mức dữ liệu của Anthropic trong Admin đã lên «sensitive» | — | — |
| M2 | ✅ Xong 26/12/2026: gói SQL (mã băm 12299c0d7dd4b068) phát hành 8 route Sonnet 5.5 (Oracle, chat, Hội đồng, Hằng ngày, Chiêm tinh, Ghi chú Tarot, Thần số học ×2); Tarot đọc bài và reader_router không đổi. Đọc CSDL 28/12 xác nhận | — | — |
| M3 | ✅ Xong 26/12/2026: các hàm dùng route mặc định đã chạy mã `main` ([biên nhận](release/cost-cap-deploy-2026-12-26/RECEIPT.vi.md)) | — | — |
| M4 | Gemini đã bật (đọc CSDL 28/12: OpenAI và DeepSeek gọi thẳng đang tắt). Chữ trang riêng tư đã Owner duyệt 31/12 và gộp (#300). 02/01/2027 Owner báo Admin đã hiện kết nối khóa OpenAI (agent không đọc khóa, chưa tự kiểm); chưa thử gọi thật vì chưa nạp tiền vào khóa. Còn: thử gọi sau khi nạp tiền; tùy chọn `DEEPSEEK_API_KEY`; chưa route nào dùng OpenAI | Owner | Bí mật + cài đặt (riêng) |
| M5 | ✅ Xong 28/12/2026: deploy 11 hàm, SQL [`PACKET_publish_v2.sql`](release/sonnet-5-6-default-2026-12-28/PACKET_publish_v2.sql) (mã băm `a9c794fb…9866`; gói gốc không chạy vì hai route vừa phát hành lại), thử thật persona_chat đạt. Hoàn tác: [`PACKET_rollback.sql`](release/sonnet-5-6-default-2026-12-28/PACKET_rollback.sql) chỉ khi Owner duyệt | — | — |

### Trần chi phí mỗi lượt (26/12/2026) — xong, còn hạng «Tri thức sâu»

Gộp (#282) và deploy 9 hàm AI ngày 26/12 ([biên nhận](release/cost-cap-deploy-2026-12-26/RECEIPT.vi.md)). Chưa gọi thật bằng tài khoản. Câu lệnh đọc CSDL: [đề xuất](proposals/COST_CAP_SONNET_2026-12-26.vi.md).

| # | Việc | Ai làm | Loại duyệt |
|---|---|---|---|
| CC7 | **Hạng «Tri thức sâu» đang phát hành (v1, đọc 28/12)** dùng DeepSeek v4.1 Flash, dự phòng **Xiaomi** MiMo, ngân sách 0,03 USD, cho 10 người dẫn sách và cổ nhân; nó thắng mức mặc định nên không dùng Sonnet. Trang riêng tư không còn nêu Xiaomi. Sửa ở Admin → Hạng model người dẫn: bước 1 `claude-sonnet-5-6` (chỉ sau khi deploy mã 5.6 của M5, nếu không trần chi phí không chặn được; muốn sửa ngay thì dùng `claude-sonnet-5-5`), bước 2 `deepseek/deepseek-v4.1-flash`, ngân sách 0,12 USD (để 0,03 thì Sonnet bị bỏ qua), rồi phát hành. Đọc lại 28/12 (sau khi Owner báo đã đổi): vẫn là phiên bản 1, chưa có bản nháp | Owner | Cài đặt Admin |

## B3. Lô C — Admin chọn model từ danh sách nhà cung cấp (thiết kế Owner duyệt 24/12/2026)

Điều kiện Owner đã nhận: lô này **không đổi giá hay hạn mức của khách**; đổi giá/hạn mức sau này cần thiết kế riêng và báo trước, không đếm ngược. Đã gộp `main` (#265, 24/12). Hàm `admin-ai-provider-models` đã deploy 24/12 (P1); `admin-model-router-config` đã deploy 25/12 (P3, v18). Chưa gọi nhà cung cấp thật ([hồ sơ](feature-plans/admin-model-picker-2026-12-22.json)).

| # | Việc | Ai làm | Loại duyệt |
|---|---|---|---|
| P1 | ✅ Xong 24/12/2026 (Owner duyệt): deploy hàm mới `admin-ai-provider-models` (chỉ đọc, quyền `ai.read`, không ghi DB) từ `main` khớp `8f2b362e`; phiên bản 1 ACTIVE; gọi không token trả 401. Chưa thử bằng tài khoản Admin nên chưa biết nhà cung cấp nào đã có khóa | Agent đã làm | Đã duyệt |
| P2 | Trước P3: mở Admin → bộ chọn Anthropic và kiểm các mã đang dùng có trong danh sách thật (nhà cung cấp có thể chỉ liệt kê tên có ngày, khi đó bước kiểm mã sẽ từ chối tên ngắn) | Owner | Xem trong Admin |
| P3 | ✅ Xong 25/12/2026 (Owner duyệt): deploy hàm `admin-model-router-config` từ `main` khớp `c3a90684`; phiên bản 18 ACTIVE, `verify_jwt` bật, GET và POST không đăng nhập trả 401. Từ chối mã model không có trong danh sách khi phát hành; hợp đồng `model_route_publish_v2` không đổi. Băm: index.ts 7c1a197d4a737b39, model-check.ts d6f67d6ce1377b73, contract.ts f62320590e9a24ef, readiness.ts 7f922a7d356a762f, provider-models.ts 7f1d58c21ed20858. Chưa phát hành thử thật qua hàm mới | Agent soạn, Owner duyệt | Đã deploy |
| P4 | **Quyết định:** trình soạn đơn giản «1 chính + 1 dự phòng» không bị chặn theo mức dữ liệu (chỉ tuyến có chuỗi bước mới bị chặn). Giao diện hiện câu «Bước này vẫn chạy, chưa bị chặn…» thay câu đã duyệt «sẽ bị bỏ qua». Duyệt câu thay thế, và quyết có cho máy chủ chặn cả tuyến 1+1 không (việc riêng, cần thiết kế và duyệt) | Owner | Quyết định |
| P5 | `admin-model-campaigns` chưa đi qua bước kiểm mã nên mã sai vẫn vào được qua chiến dịch; bậc model người dẫn phát hành bằng RPC nên chỉ giao diện chặn | Việc sau | Ghi nhận |

## C. Chờ duyệt gộp `main`

| # | Mục | Ghi chú |
|---|---|---|
| G1 | Lô 0.1 dọn PLAN (nhánh `claude/plan-cleanup-2026-12-18`, hồ sơ `plan-cleanup-2026-12-18`) | Duyệt một lần cho commit → merge → push; push tự deploy Admin staging |

## D. Việc Owner đã yêu cầu nhưng chưa làm (chờ thiết kế/duyệt)

| # | Mục | Ghi chú |
|---|---|---|
| D1 | Kết nối công cụ gửi email và thông báo đẩy (Owner 17/12) để câu «nếu gói thay đổi Nilaza sẽ báo» có thật | Cần thiết kế, nhà cung cấp, bí mật, đồng ý người dùng, luật sư; câu hứa chưa được bật |
| D2 | Duyệt nội dung 72 khối «Hai hệ cùng nhìn bạn» để bỏ nhãn «Bản thử» | Rà nội dung trước, Owner duyệt sau |
| D3 | Bật Đo quan sát của Bộ chọn hạng trên Admin khi muốn (Lưu nháp → Xem lại & phát hành) | Việc của Owner trên Admin; chưa có phiên bản phát hành |
| D4 | Binh pháp Tôn Tử có vào 8 thẻ nổi bật thay «Sống an nhiên» không | Cần bản build Android mới để người dùng thấy |
