# Trần chi phí AI toàn hệ thống mỗi ngày — bản thiết kế (lô 2.2, 18/12/2026)

> **Trạng thái:** bản thiết kế chờ Owner duyệt. Tệp SQL đã viết sẵn nhưng **chưa chạy** trên máy chủ nào. Mã dùng chung đã có nhưng **chưa hàm AI nào bật**. Chưa có màn Admin (chờ bản vẽ được duyệt, xem [bàn giao UX](AI_DAILY_COST_CEILING_ADMIN_UX_BRIEF_2026-12-18.vi.md)).
> **Yêu cầu của Owner (Q5):** trần chi phí AI toàn hệ thống mặc định **5 USD/ngày**, Owner chỉnh được trên Admin, vì khi thương mại hóa sẽ nâng trần theo hiệu quả chiến dịch marketing.

## 0. Tóm tắt cho Owner (đọc trong 3 phút)

**Hôm nay thiếu gì.** Mỗi lượt chat, Tarot, Oracle… có trần riêng của lượt đó (khoảng 0,02 USD) và mỗi người có số lượt mỗi ngày. Nhưng **không có gì chặn tổng tiền AI của cả hệ thống trong một ngày**. Con số «ngân sách 5 USD/ngày» trong chính sách cũ chỉ nằm trên giấy: không đoạn mã nào thực thi nó. Nếu một ngày có nhiều người dùng bất thường, có lỗi lặp, hay ai đó lạm dụng, hóa đơn chỉ lộ ra sau.

**Đề xuất.** Một «két tiền AI» cho mỗi ngày theo giờ Việt Nam:

1. Trước mỗi lần gọi model, máy chủ **giữ chỗ** số tiền tối đa mà lần gọi đó có thể tốn (tính theo bảng giá, phần lớn dưới 0,001 USD).
2. Nếu tổng «đã tiêu + đang giữ chỗ + lần này» vượt trần thì **không gọi model**.
3. Gọi xong, máy chủ **thay số giữ chỗ bằng số tiền thật** (hoặc giữ nguyên số ước tính nếu nhà cung cấp không báo giá — thà tính dư còn hơn tính thiếu).
4. Hai yêu cầu đến cùng lúc không thể cùng lấy phần tiền cuối cùng: cơ sở dữ liệu xếp chúng lần lượt (khóa một dòng).

**Khi chạm trần, người dùng thấy gì.** AI «tạm nghỉ»: app hiện câu thân thiện **đã có sẵn** («… đang tạm nghỉ một chút. Lượt của bạn vẫn còn, hãy thử lại sau»), lượt trong ngày của họ **không bị trừ**. Nội dung tĩnh (thư viện lá bài, bản đồ số, câu cho hôm nay, nhật ký…) vẫn dùng bình thường. 00:00 giờ Việt Nam két mở lại.

**Điều không bao giờ bị chặn.** Câu trả lời khi người dùng có dấu hiệu khủng hoảng (thẻ hỗ trợ với **số 115**) và mọi câu trả lời an toàn khác: chúng không gọi model và chạy **trước** két tiền, nên trần không chạm tới được.

**Owner chỉnh ở đâu.** Một ô «Trần chi phí AI mỗi ngày» trên Admin (vị trí chốt ở bản vẽ). Chỉ tài khoản có quyền `ai.manage` (hiện là **chỉ Owner**) được sửa; cách làm giống các cấu hình khác: **Lưu nháp → Xem lại & phát hành**, bắt buộc ghi lý do; mọi lần đổi được ghi lịch sử (ai, lúc nào, cũ → mới, lý do). Giới hạn đề xuất: **tối thiểu 1 USD, tối đa 100 USD/ngày (Owner chốt số tối đa)**, mặc định 5 USD.

**Đổi giữa ngày.** Có tác dụng ở lần gọi model kế tiếp (vài giây, không cần deploy). Hạ trần xuống dưới số đã tiêu hôm nay ⇒ AI tạm nghỉ ngay tới 00:00 hoặc tới khi nâng lại; các lượt đang chạy dở vẫn chạy xong. Nâng trần ⇒ AI mở lại ngay.

**Thiếu cấu hình.** Chưa phát hành phiên bản nào, hoặc giá trị hỏng ⇒ dùng **5 USD**. Không bao giờ «không có trần». Nếu máy chủ không đọc được két (mất kết nối cơ sở dữ liệu) ⇒ AI tạm nghỉ (an toàn trước, tiền sau), không mở toang.

**Cảnh báo.** Admin hiện mức 50 % / 80 % / 100 % của ngày và thời điểm đầu tiên chạm mỗi mức. Gửi email/thông báo cho Owner để giai đoạn sau (hiện app chưa có máy gửi).

**Owner cần trả lời:** xem mục 17 (mức tối đa, Admin có được lưu nháp không, chạy thử eval có bị chặn không, có cần xác nhận hai lần khi nâng mạnh, ngưỡng cảnh báo cố định hay chỉnh được).

**Đã / chưa kiểm chứng (tóm tắt, chi tiết mục 16).** Đã chạy: kiểm thử SQL trên PGlite (Postgres nhúng, một kết nối) và kiểm thử Deno của mã dùng chung và bộ định tuyến. Chưa: chạy SQL trên Postgres thật, thử nhiều yêu cầu đồng thời thật, nối vào hàm AI, deploy, màn Admin.

---

## 1. Hiện trạng (khảo sát 18/12/2026 trên `origin/main` `cb61f0d`)

| Khối | Ở đâu | Đã nối vào hàm AI chạy thật? |
|---|---|---|
| Giữ chỗ/chốt theo thao tác `runMeteredOperation` + kho `createUsageStore` | `supabase/functions/_shared/ai-usage-operation.ts`, `ai-usage-store.ts` | **Không.** Chỉ có test (`ai-usage-operation_test.ts`); `docs/NIL_PRICING_STRATEGY_2026-11-15.vi.md` cũng ghi «chưa nối vào endpoint nào». |
| Bảng/RPC `nilaza_ai_usage_*`, chiến dịch QA `qa-g1` (trần ngày 5 USD, cả đợt 50 USD, eval 10 USD) | `supabase/migrations/20261002000000_ai_usage_reservation.sql` | SQL đã áp trên Singapore (biên nhận `docs/release/singapore-packet-v2-2026-11-04/execution-receipt-2026-11-08.json`), chiến dịch ở trạng thái `disabled`; không hàm nào gọi RPC. |
| Trần mỗi lượt 0,02 USD (dự tính trước khi gọi) | `_shared/model-router.ts` (`DEFAULT_COST_CAP_MICRO`, `projectCallCostMicro`) | **Có**, nhưng chỉ cho tuyến có `steps`; tuyến cũ (primary/fallback) không có trần lượt. Một lượt, không phải cả ngày. |
| Số lượt mỗi người mỗi ngày (nguyên tử) | `nilaza_claim_daily_attempt` (`20261201090000`), `_shared/daily-attempts.ts` | **Có** cho chat, Oracle, nhắn riêng/báo cáo Thần số học, gợi ý người đọc Tarot, thông điệp hằng ngày; Hội đồng còn đếm rồi ghi (lô 2.1 đang sửa). Không giới hạn tổng tiền. |
| Ngân sách chạy thử eval hằng tháng | `20261114090100`, `20261215090000_ai_eval_budget_5usd.sql` (1 → 5 USD/tháng, chờ Owner áp) | **Có** cho `admin-ai-eval-run`, riêng eval. |
| Ghi chi phí mỗi lần gọi model | Bộ định tuyến ghi `cost_micro`, `cost_source` vào vết (`ai_trace_spans`) | **Có.** Đọc qua `get_ai_cost_summary` (`20261115120000`), Admin › Tổng quan khối «Chi phí AI» (chỉ đọc). |
| Hiển thị «ngân sách» trên Admin | `apps/admin/overview.js` (`BUDGET_POLICY_G1`) | Chỉ hiển thị con số chính sách, ghi «chưa kích hoạt trên máy chủ». |
| Công tắc tạm dừng từng tính năng | `ai_feature_switches`, `_shared/feature-switch.ts` | **Có.** App đã có câu «đang tạm nghỉ» cho `feature_paused`. |
| Quyền | `nilaza_private.has_capability`: `ai.read` (owner, admin, editor, safety_reviewer); `ai.manage` **chỉ owner** từ 15/11 (`20261115090000`) | **Có.** |
| Mẫu cấu hình Nháp → Phát hành có nhật ký | `ai_persona_router_observe` (`20261218090000`), `ai_persona_model_tiers` | **Có**, đang chạy. |

**Các nơi gọi model** (đều qua `generateWithModelRoute`, trừ hai ngoại lệ): `ai-persona-chat` (3 chỗ: trả lời chính, gợi ý người dẫn, tóm tắt chuyển tiếp), `ai-oracle-turn`, `ai-tarot-reading` (diễn giải + ghi chú), `ai-daily-insight`, `ai-astrology-insight`, `ai-numerology-message`, `ai-numerology-report`, `ai-council`, `admin-ai-eval-run`. Ngoại lệ: gợi ý người đọc Tarot gọi API quyết định qua `invokeDecision` (`providers/decisions.ts`); `admin-ai-provider-probe` gọi thẳng nhà cung cấp vài token để kiểm khóa. Không gọi model: `ai-daily-zodiac-pulse`, `tarot-guest-draw`, `generate-today-pulse`, `group-chat-orchestrator`.

## 2. Giả định (ghi rõ để Owner bác nếu sai)

1. **Một trần toàn cục** cho mọi tính năng và mọi nhà cung cấp (OpenRouter, Anthropic, Gemini, OpenAI, DeepSeek). Không chia trần theo tính năng ở giai đoạn này.
2. Đơn vị **USD** (micro-USD trong máy: 1 USD = 1 000 000), theo giá nhà cung cấp báo hoặc bảng giá tham khảo trong `provider-registry.ts`. Không quy đổi VND.
3. Ngày tính theo **giờ Việt Nam (Asia/Ho_Chi_Minh = UTC+7, không đổi giờ mùa hè)**: ngày mới bắt đầu 00:00 giờ Việt Nam = 17:00 UTC.
4. Chạy thử eval của Admin **được tính và bị chặn** như mọi lần gọi (tiền thật); ngân sách eval hằng tháng vẫn giữ riêng.
5. Lần kiểm khóa nhà cung cấp (`admin-ai-provider-probe`, chỉ Owner, vài token) **không** đi qua két ở giai đoạn này: chi phí không đáng kể, không qua bộ định tuyến.
6. Trần là **chốt chặn chi phí**, không phải hạn mức công bằng giữa người dùng: một người dùng nhiều có thể làm két đầy sớm cho người khác; số lượt mỗi người mỗi ngày vẫn là lớp chống lạm dụng.

## 3. Mô hình dữ liệu (tệp `supabase/migrations/20261218100000_ai_daily_cost_ceiling.sql`, chưa chạy)

| Bảng | Nội dung | Ai đọc/ghi |
|---|---|---|
| `public.ai_cost_ceiling_versions` | Mỗi phiên bản cấu hình: `version`, `status` (`draft`/`active`/`archived`, tối đa một `active` và một `draft`), `daily_cap_micro`, `note` (lý do phát hành), `previous_cap_micro` (trần đang áp ngay trước khi phát hành), người tạo/phát hành, thời điểm | RLS bật, không chính sách; chỉ qua RPC Admin; `service_role` chỉ đọc |
| `nilaza_private.ai_cost_days` | Một dòng mỗi ngày VN: `used_micro` (đã chốt), `reserved_micro` (đang giữ chỗ), `overrun_micro` (phần chi phí thật vượt ước tính), `last_cap_micro`, số lần giữ chỗ, số lần bị chặn, thời điểm đầu tiên chạm 50/80/100 % | Chỉ `service_role` |
| `nilaza_private.ai_cost_reservations` | Một dòng mỗi lần gọi model: `feature`, `estimate_micro`, `charged_micro`, `reported_micro`, `status` (`held`/`settled`/`expired`), thời điểm | Chỉ `service_role` |

Không có cột tài khoản người dùng, câu hỏi, câu trả lời hay dữ liệu sinh trong cả ba bảng.

Các hàm giới hạn (sửa bằng một dòng `create or replace`, giống `ai_eval_budget_cap_micro`): `ai_cost_ceiling_default_micro()` = 5 000 000, `ai_cost_ceiling_min_micro()` = 1 000 000, `ai_cost_ceiling_max_micro()` = 100 000 000 (**đề xuất, chờ Owner**). Trần phải là số xu tròn (bội của 10 000 micro-USD).

**RPC máy** (chỉ `service_role`, hàm Edge gọi qua REST bằng khóa dịch vụ, như `nilaza_claim_daily_attempt`):

- `nilaza_ai_cost_ceiling_check(p_need_micro default 20000)` → `open` / `reached`: chỉ đọc, dùng trước khi trừ lượt của người dùng.
- `nilaza_ai_cost_ceiling_reserve(p_id, p_feature, p_estimate_micro)` → `reserved` / `replay` / `blocked (ceiling_reached | invalid_request | request_conflict)`.
- `nilaza_ai_cost_ceiling_settle(p_id, p_cost_micro)` → `ok` + số đã tính; `p_cost_micro = null` nghĩa là chưa rõ giá ⇒ tính bằng số ước tính.

**RPC Admin** (security definer, tự kiểm quyền, ghi `admin_audit_logs`):

- `get_ai_cost_ceiling_status()` — `ai.read`: hôm nay (trần, nguồn trần `active`/`default`, đã tiêu, đang giữ, vượt ước tính, %, mức `ok`/`warn50`/`warn80`/`reached`, số lần chặn, thời điểm chạm từng mức, giờ mở lại), theo tính năng hôm nay, 14 ngày gần nhất, bản nháp, mọi phiên bản.
- `save_ai_cost_ceiling_draft(cap_micro_input, note_input)` — `ai.manage`: tạo/ghi đè bản nháp duy nhất; mã lỗi `cap_required`, `cap_below_min`, `cap_above_max`, `cap_not_whole_cents`, `note_too_long`.
- `publish_ai_cost_ceiling(version_input, reason_input)` — `ai.manage`: lý do 10–500 ký tự; trong một giao dịch: bản đang chạy → `archived`, bản nháp → `active`; nhật ký `ai.cost_ceiling.publish` ghi `previousCapMicro`, `previousCapSource`, `newCapMicro`, `reason`, số đã tiêu/đang giữ lúc phát hành.

## 4. Giữ chỗ → gọi model → quyết toán (vì chi phí chỉ biết sau khi gọi)

**Ước tính giữ chỗ** (mã `ceilingEstimateMicro` trong `_shared/ai-cost-ceiling.ts`): đúng công thức trần mỗi lượt sẵn có — khoảng 3 ký tự đầu vào = 1 token, cộng **toàn bộ** số token trả lời tối đa của bước, nhân bảng giá tham khảo. Model chưa có giá: 0,02 USD (bằng trần mỗi lượt). Kẹp trong 1 micro-USD … 2 USD. Ví dụ Oracle trên DeepSeek V4.1 Flash, 6 000 ký tự vào, tối đa 2 000 token ra: ≈ 0,0005 USD giữ chỗ; chi phí thật thường ≈ 0,00015 USD.

**Nguyên tử khi nhiều yêu cầu cùng lúc.** `reserve` khóa dòng của ngày hôm nay (`SELECT … FOR UPDATE`) rồi mới so «đã tiêu + đang giữ + lần này ≤ trần» và cộng vào, tất cả trong một giao dịch. Yêu cầu thứ hai phải chờ yêu cầu thứ nhất xong, nên không bao giờ hai lượt cùng lấy phần tiền cuối. `settle` khóa theo cùng thứ tự (dòng ngày → dòng giữ chỗ) nên không có khóa vòng. Giữ chỗ không giữ giao dịch mở trong lúc chờ model.

**Quyết toán** (mã `settlementCostMicro`):

| Kết quả lần gọi | Số tính vào ngày |
|---|---|
| Có hóa đơn (OpenRouter báo `cost`) | số trên hóa đơn |
| Không hóa đơn nhưng có số token | token × bảng giá |
| Nhà cung cấp từ chối trước khi sinh chữ (thiếu khóa, 401/403, 402, 404, 429, quá dài) | 0 |
| Hết giờ, lỗi mạng, 5xx, lỗi khác không rõ đã tính tiền chưa | **toàn bộ số ước tính** |
| Chi phí thật lớn hơn ước tính | tính đủ số thật, phần dư ghi vào `overrun_micro` |
| Hàm Edge sập giữa chừng (không gửi được `settle`) | sau 15 phút, lần `reserve` kế tiếp tính bằng số ước tính (`expired`); nếu `settle` đến muộn thì sửa lại thành số thật |

Mỗi lần gọi `reserve` dùng một mã mới; gửi lại cùng mã thì trả `replay`, không giữ chỗ hai lần.

**Vị trí trong bộ định tuyến.** `generateWithModelRoute` có tham số tùy chọn `costCeiling` (đã viết trong lô này): khi có, **mỗi** lần gọi nhà cung cấp (bước chính, bước dự phòng, từng bước của chuỗi) giữ chỗ riêng ngay trước khi gọi và quyết toán ngay sau. Bị từ chối ⇒ dừng cả lượt (không thử bước dự phòng, vì trần là chung), trả chữ dự phòng với `costCeiling: "ceiling_reached" | "ceiling_unavailable"`, vết ghi `cost_ceiling`. Không truyền tham số ⇒ hành vi y như cũ (đã kiểm bằng test). Kiểm an toàn câu hỏi của bộ định tuyến chạy **trước** mọi giữ chỗ.

## 5. Điểm cưỡng chế trong từng hàm AI (cho lô nối 2.2b — CHƯA sửa trong lô này)

Mỗi hàm cần hai thay đổi nhỏ:

- **(A) Kiểm trước:** `checkCostCeiling()` đặt **sau** màn lọc khủng hoảng/an toàn và công tắc tạm dừng, **trước** khi trừ lượt trong ngày; không mở ⇒ trả `503` với `costCeilingPausedBody()` (`{"error":"feature_paused","reason":"cost_ceiling",…}`), app hiện câu «đang tạm nghỉ, lượt vẫn còn» sẵn có.
- **(B) Cổng cứng:** truyền `costCeiling: costCeilingGate("<feature>")` vào `generateWithModelRoute`.

| Hàm | (A) đặt ở đâu | (B) | Ghi chú |
|---|---|---|---|
| `ai-persona-chat/index.ts` | sau màn khủng hoảng (`safetyRedirectFor`) và `featurePaused`, trước `claimDailyAttempt` của tin chính; trước claim của tóm tắt chuyển tiếp và của gợi ý người dẫn | 3 lời gọi | Đang mở SSE mà bị từ chối (hiếm): kết thúc bằng `done` mang chữ dự phòng như khi model hỏng (hợp đồng `docs/contracts/persona-chat-streaming.md` không có mã lỗi mới) |
| `ai-oracle-turn/handler.ts` (`modelTurn`) | sau `deps.paused`, trước `deps.claimAttempt` (thêm dep `costCeilingOpen`) | `index.ts` | Câu khủng hoảng trả tĩnh trước đó |
| `ai-tarot-reading/handler.ts` | `interpret`/ghi chú: sau `featurePaused`, trước `interpretClaim`/claim ghi chú | `index.ts` | Gợi ý người đọc (`invokeDecision`) không qua bộ định tuyến: bọc trực tiếp `reserveCostCeiling`/`settleCostCeiling` (giá chưa có trong bảng ⇒ giữ 0,02 USD, quyết toán theo `usage.cost` của phản hồi) |
| `ai-daily-insight/index.ts` | sau `featurePaused`, trước `claimDailyAttempt` | 1 lời gọi | |
| `ai-astrology-insight/handler.ts` | sau công tắc và kiểm chủ đề khủng hoảng, trước claim | `deps.generateWithModelRoute` | |
| `ai-numerology-message/handler.ts`, `ai-numerology-report/handler.ts` | sau `featureEnabled`, trước claim | `index.ts` | |
| `ai-council/index.ts` | sau `safetyRedirectFor` và `featurePaused`, trước giữ hạn mức | lời gọi mỗi người dẫn | **Không sửa trong lô này** (lô 2.1 đang sửa tệp này); nối sau khi 2.1 vào `main` |
| `admin-ai-eval-run/index.ts` | trước `start_ai_eval_run` (trả mã lỗi riêng cho Admin) | `generate` của runner | Tính và chặn (giả định 4) |

Lý do chưa nối trong lô này: một hàm đã nối mà được deploy (kể cả do lô khác) **trước** khi SQL được áp sẽ tạm dừng AI của hàm đó (cố ý đóng khi không đọc được két). Nối và deploy phải đi sau bước áp SQL.

## 6. Hành vi khi chạm trần

- **Người dùng:** câu thân thiện sẵn có cho `feature_paused`, không trừ lượt, không hiện chữ kỹ thuật, không nói «hết tiền». Nội dung tĩnh vẫn dùng được. Không có màn mới trong app ở giai đoạn này (một câu riêng cho trần, nếu muốn, phải qua cổng thiết kế và rà nội dung).
- **Trường hợp hiếm:** kiểm trước báo còn chỗ nhưng ngay sau đó két đầy ⇒ lượt đó đã bị trừ và người dùng thấy chữ dự phòng có nhãn (như khi model hỏng). Hàm đang trả 503 khi model hỏng (Oracle, Tarot, Thần số học) thì trả 503 `feature_paused`.
- **An toàn:** câu khủng hoảng, thẻ 115, câu từ chối chủ đề nhạy cảm chạy trước két và không gọi model: không bao giờ bị chặn. Test `model-router-ceiling_test.ts` có ca «tôi muốn tự tử» với két đóng: vẫn trả lời an toàn, không chạm két.
- **Owner:** Admin hiện «Đã chạm trần lúc …», số lượt bị chặn, giờ mở lại (00:00 VN), nút đi tới chỉnh trần.

## 7. Ngưỡng cảnh báo 50 / 80 / 100 %

Tính trên «đã tiêu + đang giữ» so với trần hiện hành. `ai_cost_days` ghi thời điểm **đầu tiên** chạm 50 %, 80 % và 100 % (100 % cũng ghi khi có lần đầu bị chặn). Trạng thái Admin: `ok` (< 50 %), `warn50`, `warn80`, `reached` (không còn đủ chỗ cho một lần gọi thường, 0,02 USD). Ba mức cố định trong lô này (câu hỏi 5). Thông báo chủ động (email/đẩy cho Owner) cần máy gửi chưa có — để sau.

## 8. Ngày theo giờ Việt Nam

`nilaza_private.ai_cost_vn_day(t) = (t at time zone 'Asia/Ho_Chi_Minh')::date`, đã kiểm: 16:59:59 UTC ngày 18/12 → 18/12; 17:00 UTC → 19/12. Lần gọi bắt đầu 23:59:58 và quyết toán sau nửa đêm vẫn tính vào **ngày đã giữ chỗ**. Cùng múi giờ với số lượt mỗi ngày và báo cáo chi phí sẵn có.

## 9. Quyền, Nháp → Phát hành, lịch sử, giới hạn, đổi giữa ngày

- Xem: `ai.read`. Lưu nháp và phát hành: `ai.manage` (chỉ Owner). Khác với các cấu hình AI khác (biên tập viên được lưu nháp): trần tiền là quyết định tài chính, đề xuất chỉ Owner cả hai bước (câu hỏi 2).
- Lịch sử: bảng phiên bản (giữ mọi phiên bản cũ ở `archived`, kèm `previous_cap_micro`) + `admin_audit_logs` (`ai.cost_ceiling.draft`, `ai.cost_ceiling.publish`: ai, lúc nào, cũ → mới, lý do). Trang «Lịch sử thao tác» sẵn có đọc được nhật ký này.
- Giới hạn: tối thiểu 1 USD, tối đa 100 USD (đề xuất), xu tròn. Một dòng phiên bản bị sửa tay vượt giới hạn vẫn bị kẹp vào [min, max], không bao giờ thành «vô hạn» (đã kiểm).
- Đổi giữa ngày: không có bộ đệm ở hàm Edge; `reserve` đọc trần đang áp mỗi lần ⇒ có tác dụng ở lần gọi kế tiếp. Lượt đang giữ chỗ vẫn quyết toán bình thường. Hạ dưới số đã tiêu ⇒ tạm dừng ngay; nâng ⇒ mở ngay (đã kiểm trong PGlite).

## 10. Thiếu cấu hình và lỗi (an toàn trước)

| Tình huống | Kết quả |
|---|---|
| Chưa phát hành phiên bản nào / mọi phiên bản đã lưu trữ | Trần **5 USD** (`capSource: "default"`) |
| Phiên bản đang chạy có giá trị ngoài giới hạn | Kẹp vào [1 USD, tối đa] |
| RPC lỗi, hết 2,5 giây, HTTP ≠ 200, trả lời lạ, thiếu biến môi trường | **Đóng**: kiểm trước trả «tạm nghỉ»; cổng cứng trả `ceiling_unavailable`, không gọi model |
| Hàm đã nối nhưng SQL chưa áp | Đóng (như trên). Vì vậy thứ tự triển khai: SQL trước, hàm sau |
| `settle` không tới được | Lượt giữ chỗ tự tính bằng số ước tính sau 15 phút |

## 11. Hiệu năng và chi phí vận hành

Mỗi lần gọi model thêm hai lượt RPC nhỏ (giữ chỗ + quyết toán, vài chục ms) và mỗi lượt người dùng thêm một lượt kiểm trước. Dòng ngày là điểm nóng duy nhất (mọi `reserve` xếp hàng trên nó): ở quy mô hiện tại (vài nghìn lần gọi/ngày) không đáng kể; khi lên hàng chục lần gọi mỗi giây cần đo lại (có thể chia dòng theo nhóm). `ai_cost_reservations` thêm một dòng mỗi lần gọi; đề xuất lô sau thêm việc dọn dòng cũ hơn 35 ngày.

## 12. Quyền riêng tư và an toàn

Không lưu tài khoản, nội dung hay dữ liệu sinh; Admin chỉ thấy số tổng và theo tính năng. Bảng sổ ở `nilaza_private`, khách và người dùng đăng nhập không đọc được (đã kiểm). Không thêm bí mật mới: dùng `SUPABASE_URL` và `SUPABASE_SERVICE_ROLE_KEY` sẵn có của hàm Edge. Không đổi gì phía app.

## 13. Rủi ro và cách giảm

| Rủi ro | Cách giảm |
|---|---|
| Bảng giá tham khảo sai/cũ ⇒ chi phí thật vượt ước tính, tổng ngày nhích quá trần một ít | Ghi `overrun_micro`, hiện trên Admin; giá OpenRouter có hóa đơn thật; định kỳ cập nhật bảng giá |
| Tính dư khi nhà cung cấp chập chờn (hết giờ tính bằng ước tính) ⇒ két đầy sớm | Ước tính nhỏ (thường < 0,001 USD); lỗi từ chối trước khi sinh tính 0; Owner thấy số lượt chặn và nâng trần |
| Giữ chỗ dư ⇒ gần trần có thể từ chối dù tiền thật còn | Quyết toán ngay sau mỗi lần gọi (vài giây); chấp nhận dừng sớm hơn một chút |
| Cơ sở dữ liệu chậm/lỗi ⇒ AI tạm nghỉ | Đúng yêu cầu «không mở toang»; thời hạn 2,5 giây; Owner thấy trong vết |
| Một người dùng nhiều làm két đầy cho người khác | Số lượt mỗi người vẫn áp; cân nhắc trần theo tính năng ở giai đoạn sau |
| Deploy hàm đã nối trước khi áp SQL ⇒ AI tạm nghỉ | Lô này chưa nối; lô 2.2b ghi rõ thứ tự; kiểm RPC trên staging trước |
| PGlite không thử được tranh chấp thật | Thử trên staging với hai lệnh song song trước khi deploy hàm |

## 14. Phương án đã loại

1. **Dùng lại `nilaza_ai_usage_*` / `runMeteredOperation`.** Thiết kế cho đợt QA 14 ngày: `CHECK daily_cap_micro ≤ 5 000 000` (không nâng trần được nếu không sửa bảng), chiến dịch phải `active` trong cửa sổ ≤ 14 ngày, chỉ 3 tính năng, tối đa 2 lần gọi một thao tác, gắn chặt hạn mức theo người (trùng với `nilaza_claim_daily_attempt`) và kiểm quyền sở hữu kết quả đã lưu ở từng tính năng (rất xâm lấn với chat có streaming, Hội đồng nhiều người dẫn). Ý tưởng tốt được giữ lại: khóa dòng ngày, ngày theo giờ VN, chi phí chưa rõ thì tính dư, ghi phần vượt. Bảng cũ để nguyên, việc dọn là quyết định riêng.
2. **Đếm sau, chặn sau** (cộng tổng từ vết rồi bật công tắc khi vượt): không nguyên tử, nhiều lượt song song vượt trần trước khi công tắc kịp bật; phụ thuộc việc ghi vết thành công.
3. **Đặt trần ở trang của nhà cung cấp** (OpenRouter credit limit, Vercel AI Gateway budget…): không phủ mọi nhà cung cấp, không theo ngày giờ VN, không cho câu khủng hoảng ưu tiên, Owner phải chỉnh nhiều nơi. Vẫn nên đặt một giới hạn khẩn cấp ở nhà cung cấp làm lưới thứ hai (việc Owner, không thuộc lô này).
4. **Giữ chỗ một lần cho cả lượt** (tổng mọi bước): giữ dư nhiều khi bước dự phòng ít dùng; bộ định tuyến hiện không trả chi phí lượt cho hàm gọi.
5. **Bộ đệm cấu hình 60 giây ở hàm Edge** như các cấu hình khác: đổi trần giữa ngày sẽ trễ tới một phút; đọc trực tiếp trong `reserve` không tốn thêm lượt gọi.
6. **Mở toang khi lỗi** (như công tắc tạm dừng cũ): Owner yêu cầu không fail-open.

## 15. Kế hoạch triển khai (mỗi bước Owner duyệt riêng)

1. Owner duyệt thiết kế này và trả lời mục 17.
2. Owner duyệt **chạy SQL** `20261218100000_ai_daily_cost_ceiling.sql` (sha256 sau khi đổi CRLF→LF, 18/12: `9b70f3ce246c81e0f8fc41b91499805babd4702c3a957c82577487be44b5bab8`; mã băm đổi ⇒ phải duyệt lại). Sau bước này chưa có gì thay đổi với người dùng: chưa hàm nào gọi két.
3. Kiểm trên staging: một lượt `check`/`reserve`/`settle` bằng khóa dịch vụ, và hai `reserve` song song sát trần.
4. Lô 2.2b (mã): nối (A)+(B) vào các hàm ở mục 5 (Hội đồng sau khi lô 2.1 vào `main`), thêm test từng hàm; PR, Owner duyệt gộp.
5. Owner duyệt **deploy từng hàm**, đề xuất bật dần: `ai-daily-insight` → `ai-oracle-turn` → `ai-tarot-reading` → hai hàm Thần số học → `ai-astrology-insight` → `ai-persona-chat` → `ai-council` → `admin-ai-eval-run`.
6. Cổng thiết kế Admin: prototype → bảng khách hàng → Owner duyệt → code màn Admin → Owner duyệt gộp.

**Lùi:** nâng trần (vài giây); deploy lại bản hàm không truyền `costCeiling`; xóa các hàm/bảng mới theo danh sách ở đầu tệp SQL (không đụng dữ liệu cũ).

## 16. Kiểm chứng

**Đã kiểm (cục bộ, 18/12):**
- `scripts/ai-cost-ceiling-sql.test.mjs` trên PGlite 0.6.3 (biến `NILAZA_PGLITE_MODULE`): mặc định 5 USD, giữ chỗ tới trần thì chặn, chạy lại cùng mã, quyết toán thấp/không rõ/vượt, giữ chỗ quá hạn, quyền (anon/người dùng không gọi được, chỉ Owner lưu và phát hành, `ai.read` xem), lịch sử cũ → mới + lý do, hạ/nâng giữa ngày, kẹp giới hạn, mất cấu hình về 5 USD, ranh giới ngày UTC+7, chạy lại tệp SQL.
- Test Deno `ai-cost-ceiling_test.ts` (8) và `model-router-ceiling_test.ts` (10), cùng 189 test sẵn có của bộ định tuyến và các hàm AI vẫn qua. Chạy bằng Deno 2 với **bản thay thế cục bộ** của thư viện `deno.land/std` vì mạng chặn `deno.land`.

**Chưa kiểm:** SQL trên Postgres thật/Supabase; tranh chấp đồng thời thật; nối vào hàm AI; deploy; màn Admin; hành vi app khi nhận `reason: "cost_ceiling"` (app hiện bỏ qua trường này, dựa trên mã `feature_paused` sẵn có — đã thấy trong mã app, chưa thử trên máy).

## 17. Câu hỏi cho Owner

1. **Mức trần tối đa cho phép** trên Admin: đề xuất 100 USD/ngày. Cao hơn? (Đổi sau chỉ cần một dòng SQL, nhưng vẫn là một lần chạy SQL cần duyệt.)
2. Chỉ Owner được **lưu nháp** trần, hay cho vai Admin/Biên tập lưu nháp (Owner vẫn là người duy nhất phát hành)?
3. Chạy thử eval trên Admin có bị **chặn** khi két đầy không (đề xuất: có, vì là tiền thật)?
4. Khi **nâng trần lên hơn 2 lần** mức đang chạy, có cần hộp xác nhận thứ hai không?
5. Ngưỡng cảnh báo **50/80/100 % cố định** hay cho chỉnh? Có muốn email báo khi chạm 80 %/100 % khi có máy gửi email?
6. Có muốn đặt thêm **giới hạn khẩn cấp ở trang nhà cung cấp** (ví dụ giới hạn credit OpenRouter) làm lưới thứ hai? (Việc Owner làm trong tài khoản nhà cung cấp.)
