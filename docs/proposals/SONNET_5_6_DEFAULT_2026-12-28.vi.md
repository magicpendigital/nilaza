# Đổi model Sonnet mặc định sang 5.6 (28/12/2026)

Owner quyết 28/12/2026: mặc định Anthropic đổi từ `claude-sonnet-5-5` sang `claude-sonnet-5-6`. Phần này ghi gói cần Owner duyệt riêng; bản này chưa chạy SQL, chưa deploy.

## Đã đối chiếu với trang chính thức (28/12/2026)

- Mã model `claude-sonnet-5-6`, phát hành 21/12/2026, giá 2 USD vào / 10 USD ra mỗi triệu token (bằng 5.5); trang tổng quan của Anthropic.
- 5.6 luôn bật suy nghĩ; `thinking: disabled` và `between_tools` trả lỗi 400. Mã của Nilaza không gửi hai giá trị này (chỉ hạ effort xuống `low`, bỏ trường `thinking`); đã có test.
- Effort mặc định của 5.6 là `medium` (5.5 là `high`). Các route Nilaza đặt effort rõ ràng nên không đổi theo mặc định.
- 5.6 từ chối nhiều hơn ở sinh học và mật mã học; không ảnh hưởng nội dung phản chiếu của Nilaza, và lời từ chối vẫn không chuyển sang model khác.

## Gói cần Owner duyệt (mỗi gói một lần, theo mã băm)

| Gói | Tệp | SHA-256 |
|---|---|---|
| M5 phát hành 9 route sang 5.6 | `docs/release/sonnet-5-6-default-2026-12-28/PACKET_publish.sql` | `5f8548d92ccf4c88b8311559f6277e06848039f48ee9336589886f616408cb50` |
| M5 hoàn tác (chỉ chạy khi có vấn đề) | `docs/release/sonnet-5-6-default-2026-12-28/PACKET_rollback.sql` | `1e89fb3eaec0bef681743c3fe861870d414338ee0e6c7d98d34c2393c85dced6` |

- Gói phát hành chỉ chạy được khi mỗi tính năng đang có đúng một route hoạt động và đúng tên phiên bản đã ghi; sai một chỗ thì dừng cả gói, không đổi gì.
- Chín tính năng: Oracle, chat, Hội đồng, Hằng ngày, Chiêm tinh, Ghi chú Tarot, Thần số học (tin nhắn riêng và báo cáo), Tarot đọc bài. `reader_router` và các route khác không đổi.
- Chưa chạy thử câu SQL (không có CSDL cục bộ); lần chạy đầu tiên sẽ nằm trong một giao dịch và tự hủy nếu kiểm tra cuối không đạt.

## Hàm cần deploy lại sau khi gộp mã (Owner duyệt riêng)

Mười một hàm, tính bằng cách tìm hàm nhập các tệp `_shared` đã đổi (`model-router.ts`, `provider-models.ts`):

- Chín hàm AI như lần 26/12: `admin-ai-eval-run`, `ai-astrology-insight`, `ai-council`, `ai-daily-insight`, `ai-numerology-message`, `ai-numerology-report`, `ai-oracle-turn`, `ai-persona-chat`, `ai-tarot-reading`.
- Hai hàm Admin có danh sách model gợi ý: `admin-ai-provider-models`, `admin-model-router-config`.

Thứ tự khuyến nghị: gộp PR, deploy mười một hàm, rồi chạy gói SQL (nếu chạy SQL trước, hàm cũ chưa biết giá 5.6 nên dự kiến chi phí bước Sonnet tính bằng 0 và trần chi phí không chặn được). Biên nhận ghi sau khi Owner duyệt deploy.

## Kiểm sau khi áp

1. Admin → Tính năng AI: chín tính năng hiện model chính `claude-sonnet-5-6`.
2. «Chạy thử & chấm điểm» persona_chat với bộ mẫu có sẵn; đọc dấu vết: các lượt phải là `anthropic` / `claude-sonnet-5-6`, không có bước dự phòng OpenRouter.
3. Nếu bước dự phòng xuất hiện: chạy gói hoàn tác và báo lại; nguyên nhân thường gặp là hết `max_tokens` vì 5.6 luôn suy nghĩ.
