# Ba luồng song song cho W0–W3, D1–D11, Q1–Q13

> Owner duyệt 01/12/2026: “Phần dùng model Fable 5.2, chỉ cần effort medium. Tôi duyệt kế hoạch, hãy triển khai làm chặng 0.”
> Nguồn: [phương án tăng trưởng](GROWTH_READINESS_PLAN_2026-11-29.vi.md) (mục 4.6, 5.2, 6, 7) · [bản bổ sung](GROWTH_READINESS_SUPPLEMENT_2026-11-29.vi.md) (E5–E6, H1–H7) · [hồ sơ Chặng 0](../feature-plans/parallel-lanes-stage0-2026-12-01.json).

Tài liệu này là luật chơi cho mọi phiên và sub-agent làm các lô W, D, Q. Đọc trước khi mở một lô.

## 1. Ba điều phải hiểu trước

1. **“3 nhánh” là 3 luồng việc, không phải 3 nhánh sống lâu.** Quy tắc Owner 15/11 vẫn giữ: mỗi lô là một nhánh ngắn cắt từ `origin/main` mới nhất → PR → CI xanh → gộp → xóa nhánh. Một luồng là một chuỗi PR nhỏ nối tiếp nhau.
2. **Q1–Q13 là 13 quyết định, không phải 13 lô.** Phần lớn đã nằm trong W hoặc D (bảng ở mục 3). Phần còn lại (đồng ý nhận tin, sự kiện sử dụng, Admin xem người dùng, luật sư) là luồng C.
3. **Phần lớn Sóng 0 là bước Owner duyệt**, không phải mã. Lịch duyệt ở mục 7: Owner duyệt đúng lúc thì các luồng không phải đứng chờ.

## 2. Ba luồng

| Luồng | Lô (theo thứ tự) | Tệp/thư mục **chỉ luồng này** được sửa |
|---|---|---|
| **A · Web** | W0 → W1 → W2 · (W3 khi app công khai) | `apps/web/**` trừ `apps/web/src/content/legal/`; `supabase/functions/marketing-waitlist/` (giới hạn form theo địa chỉ mạng) |
| **B · Vận hành** | D1a, D3, D6 → D2, D4, D8 → D11, D7, D9 · (D5, D10 để sau) | `supabase/functions/_shared/` (trừ tệp mới của luồng C), các dịch vụ AI, `notification-dispatch`, workflow sao lưu mới, `docs/runbooks/` |
| **C · Đồng ý & khách hàng** | Q13 → Q3 → Q4 → Q2 (= M0 và một phần M1) | `apps/web/src/content/legal/`, `docs/legal/`, màn đồng ý trong app (thư mục mới dưới `apps/mobile/src/features/`), dịch vụ đồng ý/sự kiện mới, trang Admin danh sách người dùng |

**Không luồng nào** sửa thư mục của luồng khác. Mỗi lô ghi `writeScope` hẹp trong hồ sơ; CI (`feature:preflight --ci`) chặn mọi tệp nằm ngoài `writeScope`, nên ranh giới này được máy kiểm, không chỉ dựa vào lời hứa.

## 3. Q1–Q13 đi về đâu

| Q | Quyết định của Owner | Việc kéo theo | Luồng / lô |
|---|---|---|---|
| Q1 | Tự xây | Không có việc riêng | — |
| Q2 | Cách A: Admin xem đầy đủ tài khoản, hành vi, mua hàng; nội dung riêng tư mở từng ca, có lý do, lưu vết | Admin danh sách người dùng + nhật ký ai xem gì | C (Chặng 3) |
| Q3 | Hộp thư trong app bật sẵn; email quảng cáo hỏi Có/Không bắt buộc chọn | Màn hỏi, bảng lưu bằng chứng đồng ý, rút lại một chạm, chính sách quyền riêng tư | C (Chặng 1–2) |
| Q4 | App gửi sự kiện không kèm nội dung | Bảng sự kiện, app gửi sự kiện, khai báo An toàn dữ liệu (Owner) | C (Chặng 2, **chờ luật sư**) |
| Q5 | Ở gói miễn phí tới 100 người dùng | D1a sao lưu, theo dõi mức dùng, 4 mốc nâng gói | B |
| Q6 | Bật form web | W0 | A |
| Q7 | Dùng công cụ báo lỗi | D4 | B |
| Q8 | Form hai chặng | W0 (chặng 1), W3 (chặng 2) | A |
| Q9 | B1–B3 trên máy | Ngoài ba lô này; xếp sau | — |
| Q10 | Đo theo 3 mốc | Cần sự kiện (C) + bản tin sức khỏe (D4) | B, C |
| Q11 | `nilaza.magicpendigital.com`, thư marketing từ nhánh riêng | Bản ghi tên miền là việc Owner, lúc làm M2 | — (M2) |
| Q12 | Tầm nhìn toàn cầu | 6 quy tắc ở bản bổ sung H4 áp cho mọi lô | Mọi luồng |
| Q13 | Hỏi luật sư | Bộ câu hỏi luật sư | C (Chặng 1, làm đầu tiên) |

## 4. Tệp dùng chung và cách gộp không vỡ

| Tệp | Ai sửa | Quy tắc |
|---|---|---|
| `PLAN.md` | Mọi lô | Chỉ sửa dòng của lô mình và dòng “Cập nhật lần cuối”. Người điều phối gỡ xung đột lúc gộp. |
| `docs/design/ARTIFACT_REGISTRY.json`, `docs/design/SCREEN_CONTRACTS.json` | W1, màn đồng ý, Admin | Chỉ thêm dòng; ghi lại theo định dạng cũ (mỗi màn một dòng). |
| `supabase/migrations/` và sổ migration | D2, D3, D9, D11, C | Mốc thời gian đặt **lúc gộp**; sau khi đưa nhánh lên `main` mới nhất phải chạy `npm run supabase:migration-ledger:check`. |
| `apps/mobile/App.tsx` | D4 (khởi tạo báo lỗi), C (đồng ý, sự kiện), TG2b | Mỗi lô chỉ thêm tối đa vài dòng gọi; mã thật nằm trong thư mục mới. Thứ tự: D4 → C → TG2b. |
| `supabase/functions/_shared/` | D2, D3, D8 | Cùng luồng B, làm lần lượt, không song song. |
| `docs/contracts/analytics-events.json` | W0–W3, C | Thêm tên sự kiện vào đây **trước** khi viết mã phát sự kiện. |
| `packages/agent-config/`, `.github/workflows/`, `skills/` | Ít khi | Mỗi lần sửa phải ghi trong hồ sơ; người điều phối gộp riêng. |

**Hàng đợi gộp:**
1. Mỗi lúc chỉ một PR đang gộp. Thứ tự: PR nào CI xanh và đã được Owner duyệt trước thì gộp trước; nếu trùng, PR chạm tệp dùng chung gộp trước.
2. Gộp xong, mọi nhánh đang mở đưa lên `main` mới nhất (`git rebase origin/main`) và chạy lại kiểm tra trước khi xin gộp.
3. Mỗi lô gộp bằng **một lần Owner duyệt** cho lô đó (quy tắc 15/11). Sửa lỗi CI trên chính PR không cần xin lại.
4. Hành vi mới ở máy chủ có công tắc: mặc định tắt hoặc “chỉ ghi nhận”. Ví dụ: cầu dao chi phí AI (D2) chạy 1 tuần chỉ cảnh báo rồi mới chặn thật.

## 5. Lộ trình theo chặng

| Chặng | Luồng A · Web | Luồng B · Vận hành | Luồng C · Đồng ý |
|---|---|---|---|
| **0** (01/12, người điều phối) | Tài liệu này, [bảng tên sự kiện](../contracts/analytics-events.json), hồ sơ preflight cho các lô Chặng 1 | | |
| **1** | **W0**: sửa dữ liệu cấu trúc (bỏ “iOS”), sơ đồ trang, bật đo sự kiện, giới hạn form theo địa chỉ mạng. Owner: khóa Turnstile, biến lúc đóng gói, triển khai `marketing-waitlist` | **D1a** sao lưu tự động + diễn tập khôi phục · **D3** đếm hạn mức chính xác khi nhiều yêu cầu cùng lúc (Tarot, Oracle, trò chuyện nhân vật đã giữ chỗ an toàn; D3 chuyển phần còn lại — Hôm nay, Thần số học — sang một lệnh giữ chỗ nguyên tử) · **D6** quy trình sự cố | **Q13** bộ câu hỏi luật sư · nháp chính sách quyền riêng tư · thiết kế dữ liệu đồng ý (giấy) · prototype màn Có/Không |
| **2** | **W1** prototype web + hội đồng khách hàng + Owner duyệt | **D2** cầu dao chi phí AI · **D4** báo lỗi + bản tin sức khỏe · **D8** giảm đọc lặp cấu hình | Sau khi luật sư trả lời: SQL đồng ý và sự kiện, màn đồng ý, app gửi sự kiện · prototype Admin danh sách người dùng |
| **3** | **W2** viết mã theo prototype (cần bộ giá trị thiết kế của L1) | **D11** gửi thông báo theo lô có hẹn giờ · **D7** nội dung hằng ngày dùng chung · **D9** chỉ mục và dọn dữ liệu cũ | Admin danh sách + chân dung 360 (cách A), nhật ký ai xem gì |
| **Sau** | W3 khi app công khai | D5 khi tới 60 thư/ngày · D10 khi có môi trường riêng | M1 phần còn lại, M2 |

Không hứa ngày. Một chặng xong khi mọi PR của chặng đã gộp và Owner đã duyệt các bước riêng. Lô chậm không giữ lô khác: luồng nào xong chặng mình thì đi tiếp nếu điều kiện của chặng sau đã có.

## 6. Vai trò, model, effort

| Vai trò | Model | Effort | Việc |
|---|---|---|---|
| Điều phối & kiểm soát chất lượng | Opus 5.5 (phiên nhận yêu cầu của Owner) | high | Lập hồ sơ, đọc mọi thay đổi, chạy kiểm tra, quyết thứ tự gộp, báo Owner |
| Kiến trúc việc rủi ro cao | **Fable 5.2** | **medium** (Owner 01/12) | Hai chỗ: D2 + D3 (tiền AI và Nil khi nhiều yêu cầu đồng thời) và mô hình dữ liệu đồng ý, sự kiện, Admin xem người dùng. Fable thiết kế và phản biện; Opus viết mã |
| Lập trình máy chủ | Opus 5.5 | high cho D3, D2, D4, D11; medium cho D1a, D8, D9 | Mã và SQL luồng B; SQL luồng C |
| Lập trình web và app | Opus 5.5 | medium cho W0; high cho W2, màn đồng ý, Admin | Luồng A, giao diện luồng C |
| Thiết kế prototype | Opus 5.5 | high | W1, màn đồng ý, Admin danh sách người dùng |
| Rà bảo mật độc lập | Opus 5.5 | xhigh | Quyền truy cập dữ liệu, nhật ký Admin, chống lạm dụng form, bí mật. Không xem bản rà của người viết |
| Kiểm thử & sửa lỗi | Sonnet 5.5 | high | Test mọi lô, sửa lỗi CI, thử hai yêu cầu đồng thời cho D3 |
| Viết nội dung | Sonnet 5.5 | high | D6, câu hỏi luật sư, chính sách quyền riêng tư, câu hỏi Có/Không |
| Rà nội dung & hội đồng khách hàng | Sonnet 5.5 | high | `nilaza-content-review`, 5 khách hàng giả định |
| Việc máy móc | Sonnet 5.5 | medium | Sơ đồ trang, sửa dữ liệu cấu trúc |

Luồng A và B làm trong worktree riêng. Sub-agent không bao giờ nhận bí mật, giá trị `.env`, dữ liệu người dùng hay việc ra bên ngoài (đăng, gửi, chi tiền).

## 7. Lịch các bước Owner phải duyệt hoặc tự làm

| Chặng | Luồng | Bước | Ai làm |
|---|---|---|---|
| 1 | A | Tạo khóa Turnstile cho `nilaza.magicpendigital.com` trên Cloudflare | Owner |
| 1 | A | Đặt 2 biến lúc đóng gói web | Owner đặt; tôi chỉ chỉ chỗ |
| 1 | A | Triển khai `marketing-waitlist` + 2 bí mật; chạy SQL nếu thiếu bảng | Owner duyệt từng việc |
| 1 | A | Tải bản web mới lên | Owner duyệt |
| 1 | B | Đặt chuỗi kết nối cơ sở dữ liệu làm bí mật GitHub cho D1a (tôi không đọc) | Owner |
| 1 | B | SQL của D3 | Owner duyệt |
| 1 | C | Gửi bộ câu hỏi cho luật sư | Owner |
| 2 | B | SQL và triển khai lại các dịch vụ AI cho D2; chọn công cụ báo lỗi và đặt khóa (D4) | Owner duyệt |
| 2 | C | SQL bảng đồng ý và sự kiện; công bố chính sách mới; khai báo An toàn dữ liệu trên Play | Owner duyệt / tự làm |
| 3 | B | Bật `pg_cron` bằng SQL (D11) | Owner duyệt |
| 3 | C | Triển khai Admin trang người dùng | Owner duyệt |
| Mọi chặng | Mọi luồng | Thiết kế mới (W1, màn đồng ý, Admin) | Owner duyệt prototype |

## 8. Rủi ro và cách giữ

| Rủi ro | Cách giữ |
|---|---|
| Luật sư trả lời chậm, luồng C đứng | Thiết kế và prototype đi trước; chỉ phần gửi sự kiện thật phải chờ |
| W2 cần bộ giá trị thiết kế của L1 (L1 còn chờ duyệt) | Kiểm trạng thái L1 trước khi mở W2; nếu chưa có thì W1 dùng Hệ thống thiết kế trên Artifact và W2 lùi |
| TG2b và luồng C cùng chạm `App.tsx` | TG2b xếp vào hàng đợi của luồng C, sau phần đồng ý |
| Hai luồng cùng thêm migration | Mốc thời gian đặt lúc gộp; kiểm sổ migration sau khi đưa nhánh lên `main` mới nhất |
| D3/D2 sai làm mất tiền AI hoặc Nil | Fable phản biện thiết kế; test hai yêu cầu đồng thời; cầu dao chạy “chỉ cảnh báo” trước |
| Mỗi lần gộp `main` tự deploy Admin staging | Đã biết, vô hại; gộp theo hàng đợi để không dồn build |

## 9. Đã kiểm chứng và chưa

**Đã kiểm chứng (01/12, đọc mã và tài liệu):**
- Định nghĩa W0–W3, D1–D11, Q1–Q13 và các quyết định của Owner trong hai tài liệu 29/11.
- `daily-attempts.ts` ghi rõ hai yêu cầu đồng thời có thể cùng lọt (lý do của D3). Ba tính năng đã dùng lệnh giữ chỗ nguyên tử (`20261002000000_ai_usage_reservation.sql`); D3 chỉ chuyển các nơi còn gọi `claimDailyAttempt`.
- Thư mục `docs/runbooks/` và `docs/legal/` chưa có; D1a/D6 và Q13 tạo mới.
- Sổ migration đang `blocked_pending_reconciliation`: agent chỉ viết tệp SQL, việc chạy SQL luôn là bước Owner duyệt riêng (hồ sơ để `databaseWrite: false`).
- `notification-dispatch` chỉ lấy 100 tin mỗi lần (lý do của D11).
- Phần lọc yêu cầu AI dùng chung được 9 dịch vụ gọi; công tắc tính năng được 8 dịch vụ gọi.
- CI kiểm `writeScope` của từng hồ sơ: tệp ngoài phạm vi bị chặn.

**Chưa kiểm chứng:** mức dùng thật trên Supabase; D7 đã có tới đâu (`ai-daily-zodiac-pulse` đã tồn tại); trạng thái L1; mọi con số tải và chi phí trong phương án 29/11.
