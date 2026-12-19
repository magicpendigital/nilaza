# Gói xin duyệt — Lô 2.1: Hội đồng giữ chỗ lượt nguyên tử + giới hạn đầu vào (18/12/2026)

Hồ sơ: `docs/feature-plans/council-atomic-quota-2026-12-18.json`. Nhánh: `claude/council-atomic-quota-2026-12-18`.

## 1. Sửa gì (ngôn ngữ sản phẩm)
- **Trước:** Hội đồng đếm lượt trong ngày rồi mới gọi AI, và chỉ ghi lượt **sau khi** AI trả lời. Gửi nhiều câu cùng lúc thì mọi câu đều qua được bước đếm → vượt «1 Hội đồng/ngày + 4 câu hỏi tiếp» và tốn tiền AI. Máy chủ cũng đọc toàn bộ nội dung gửi lên mà không giới hạn kích thước.
- **Sau:** mỗi câu hỏi **giữ chỗ một lượt trước khi gọi AI**, qua hàm máy chủ `nilaza_claim_daily_attempt` (đang dùng cho Chat, Oracle, Tarot, Insight, Bản đồ số). Hai câu gửi cùng lúc khi chỉ còn một lượt: đúng một câu được trả lời, câu kia nhận thông báo «đã dùng lượt hôm nay» như cũ.
- **Hoàn lượt:** nếu AI lỗi (app hiện câu dự phòng) hoặc trả lời không đọc được, lượt được trả lại — tối đa **2 lần mỗi ngày** để lỗi không biến thành gọi AI vô hạn.
- **Câu khủng hoảng** (thẻ 115) vẫn được trả lời trước hạn mức và trước AI, **không tốn lượt** (như cũ).
- **Giới hạn đầu vào:** nội dung gửi lên tối đa 96 KB, đọc trong 5 giây; câu hỏi ≤ 2.000 ký tự; lịch sử ≤ 64 lượt, mỗi lượt ≤ 800 ký tự (khớp app, CO-03); ≤ 8 người dẫn. Vượt thì trả lỗi 4xx rõ mã (vd `user_message_too_long`, `request_too_large`). App hiện tại gửi dưới các mức này.
- Mã lỗi app đang hiểu **giữ nguyên**: 401 `sign_in_required`, 429 `daily_council_limit` / `daily_followup_limit`, 503 `usage_check_unavailable` / `feature_paused`. Không đổi giao diện, không đổi app.

## 2. SQL
**Không có SQL mới.** Hàm cần dùng `nilaza_claim_daily_attempt` (migration `20261201090000_daily_attempt_claim.sql`, sha256 LF `de02459e603b7b267e20fd361523d2a04b667565947c4d747d9f4ca1c003625c`) theo `PLAN.md` đã được Owner duyệt và chạy trên Nilaza `etfajmrwyywokgafzxsb` ngày 02/12. Agent **chưa** tự kiểm trên máy chủ rằng hàm đó còn tồn tại.

## 3. Cần Owner duyệt: deploy một hàm
| Thứ tự | Việc | Ghi chú |
|---|---|---|
| 0 | (Khuyên) xác nhận RPC `nilaza_claim_daily_attempt` có trên project đích | Nếu thiếu, Hội đồng sẽ trả 503 «chưa kiểm được lượt» (khóa an toàn, không gọi AI) |
| 1 | Deploy Edge Function **`ai-council`** | Chỉ hàm này. Không bí mật mới; hàm dùng `SUPABASE_SERVICE_ROLE_KEY` có sẵn trong môi trường Edge |

Sau deploy, thử theo `managerTestPath` trong hồ sơ: mở Hội đồng (được), hỏi tiếp 4 câu (được), mở hội đồng mới cùng ngày (báo đã dùng lượt); gõ câu khủng hoảng → thẻ 115, không mất lượt.

## 4. Dữ liệu ghi thêm (bảng `usage_events`, không đổi cấu trúc)
- `ai_council_opening_claimed`, `ai_council_turn_claimed`: do hàm máy chủ ghi khi giữ chỗ (chỉ số đếm).
- `ai_council_turn_released`: khi hoàn lượt (`scope` = opening/turn, `reason` = model_unavailable/turn_limit/usage_unavailable/error). Không chứa nội dung câu hỏi.
- `ai_council_turn_generated` giữ như cũ, thêm `quotaClaim: true`, `refunded`. Ngày deploy, các dòng cũ của bản trước vẫn được tính, nên người đã dùng Hội đồng sáng hôm đó không được thêm lượt.

## 5. Rủi ro còn lại
- Người dùng có quyền tự ghi `usage_events` của chính mình (RLS hiện có) nên có thể tự ghi dòng «hoàn lượt» giả; trần 2 lần/ngày giới hạn tối đa thêm 2 lượt AI/ngày.
- Nếu hàm bị nền tảng cắt giữa chừng (quá 150 giây) thì lượt đã giữ không được hoàn (an toàn về chi phí, bất lợi nhỏ cho người dùng).
- Tài khoản ẩn danh (nếu có) giờ bị từ chối 401 giống Chat; app hiện «Đăng nhập để dùng Hội đồng».

## 6. Hoàn tác
Deploy lại bản `ai-council` trước đó. Các dòng sự kiện mới không ảnh hưởng hàm khác; không cần hoàn tác dữ liệu.
