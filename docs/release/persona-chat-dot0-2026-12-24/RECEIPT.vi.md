# Biên nhận deploy `ai-persona-chat` v31 (24/12/2026)

- **Duyệt:** Owner tự chạy lệnh deploy ngày 24/12/2026 sau khi được báo rằng bản này mang theo cả model mặc định Sonnet 5.5.
- **Lệnh (Owner chạy):** `npx supabase@2.108.0 functions deploy ai-persona-chat --project-ref etfajmrwyywokgafzxsb --use-api`, từ worktree tách của `4ab1aeb` (PR #264).
- **Phiên bản:** v30 → v31, ACTIVE, `verify_jwt` bật; `ezbr_sha256` `72c2108fc3c71fe22d6fb57839b19da6f7ce5dfb77baf55919d1cb40db8af313`.

## Nội dung so với v30

- Đợt 0: AI không trả lời thì trả 503, không lưu tin nhắn, hoàn lượt tối đa 2 lần mỗi ngày.
- Model mặc định Sonnet 5.5 (effort thấp), dự phòng DeepSeek v4.1 Flash; gợi ý người dẫn ghim DeepSeek; bỏ Xiaomi (Owner quyết 22/12).

## Đã kiểm chứng (đọc lại qua connector, không ghi gì)

- 50/50 tệp đang chạy khớp commit `4ab1aeb`.
- `OPTIONS` trả 200; `POST` không đăng nhập trả 401.

## Chưa kiểm chứng

- Chưa gửi tin nhắn thật bằng tài khoản đăng nhập.
- Chưa biết model nào đang trả lời (phụ thuộc mức dữ liệu Anthropic và route đã phát hành trong Admin).
- Chưa thử đường lỗi AI và hoàn lượt trên máy chủ thật.

## Quay lại bản cũ

v30 khớp 49/49 tệp của commit `c97785b` (đối chiếu trước khi deploy). Deploy lại từ commit đó bằng cùng lệnh; không có SQL hay dữ liệu cần hoàn tác (các dòng `persona_message_released` chỉ được hàm v31 đọc).
