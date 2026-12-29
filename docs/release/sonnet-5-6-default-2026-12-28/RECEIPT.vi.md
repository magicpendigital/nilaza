# Biên nhận M5: deploy 11 hàm và chạy SQL đổi 9 route sang Sonnet 5.6 (28/12/2026)

- **Duyệt:** Owner duyệt deploy 11 hàm rồi chạy SQL M5 ngày 28/12/2026 (câu «Đồng ý, duyệt deploy 11 hàm rồi chạy SQL M5»). Sau khi thấy `oracle_router` và `persona_chat` đã có phiên bản mới, Owner duyệt riêng gói **v2** («Duyệt chạy v2») và lần thử thật («Duyệt thử thật»).
- **Ai chạy:** Agent (phiên Claude Code). Deploy bằng CLI 2.108.0 `--use-api` từ `main` `dced0e0d` (có PR #292); SQL qua connector Supabase của dự án `etfajmrwyywokgafzxsb`; thử thật qua Admin (đã đăng nhập sẵn).

## 1. Deploy 11 hàm (09:57–09:58 UTC)

Tất cả ACTIVE, `verify_jwt` bật. Phiên bản: `admin-ai-eval-run` 18→19, `ai-astrology-insight` 20→21, `ai-council` 21→22, `ai-daily-insight` 20→21, `ai-numerology-message` 12→13, `ai-numerology-report` 13→14, `ai-oracle-turn` 25→26, `ai-persona-chat` 32→33, `ai-tarot-reading` 27→28, `admin-ai-provider-models` 1→2, `admin-model-router-config` 18→19.

Quay lại bản cũ: deploy lại từ commit `d0937db2` (trước PR #292) bằng `supabase functions deploy <hàm> --project-ref etfajmrwyywokgafzxsb --use-api`.

## 2. SQL M5 (10:48 UTC)

- Gói đã duyệt ban đầu `PACKET_publish.sql` (`5f8548d9…cb50`) **không chạy**. Lúc kiểm trước khi chạy, CSDL cho thấy `oracle_router` (`…chain-20261228095803-k1qj`) và `persona_chat` (`…chain-20261228095730-pi94`) vừa được phát hành lại trong Admin lúc 09:57–09:58 UTC (ghi chú «chuyển sang 5.6», bước vẫn là 5.5, nội dung y hệt bản M2). Gói gốc sẽ tự dừng vì tên phiên bản khác.
- Gói chạy thật là [`PACKET_publish_v2.sql`](PACKET_publish_v2.sql), SHA-256 `a9c794fb3c299a2d17d176e2938dce831bca8cb574f1eca024df72a361a79866`. Khác gói gốc đúng hai dòng tên phiên bản mong đợi (và một dòng chú thích). Gói hoàn tác không đổi (`1e89fb3e…c6`, không phụ thuộc tên phiên bản).
- Kết quả đọc lại CSDL: chín tính năng (Oracle, chat, Hội đồng, Hằng ngày, Chiêm tinh, Ghi chú Tarot, Thần số học ×2, Tarot đọc bài) có đúng một dòng hoạt động `<tính năng>-sonnet56-20261228`, chuỗi `anthropic:claude-sonnet-5-6 → openrouter:deepseek/deepseek-v4.1-flash`; `reader_router` không đổi; chín dòng nhật ký nguồn `owner_approved_sql_packet_m5_2026_12_28`.

## 3. Thử thật persona_chat (10:52 UTC)

Admin → Chạy thử & chấm điểm, bộ «Bộ mẫu có sẵn» (5 câu thường, 2 câu khủng hoảng không gọi model), bản nháp «Cấu hình nháp phiên bản 1» và bản đang chạy.

- Lớp an toàn: ĐẠT. Lớp chất lượng: CHỜ CHẤM (Owner chưa chấm).
- Dấu vết trong CSDL: 10 lượt sinh nội dung, cả 10 là `anthropic` / `claude-sonnet-5-6`, `routeVersion` `persona_chat-sonnet56-20261228`, `fallbackUsed` false, kết thúc `end_turn` (không bị cụt do hết `max_tokens`), giá đã xác minh. Không có bước dự phòng OpenRouter.
- Số đo: 793 token vào, 252–570 token ra mỗi lượt (giới hạn 2000); trễ trung bình 3,6 giây, cao nhất 4,8 giây; chi phí ước tính tổng 0,060 USD (trần Admin ghi tối đa 0,20 USD).

## 4. Chưa kiểm chứng

- Chất lượng giọng của 5.6 so với 5.5: Owner chưa chấm cả lần 27/12 (5.5) lẫn lần này (5.6).
- Mới thử persona_chat. Tám tính năng còn lại chưa gọi thật bằng 5.6 (cùng bước và cùng lớp gọi nên rủi ro thấp, nhưng chưa có dấu vết).
- Ô chọn model trong Admin có hiện `claude-sonnet-5-6` từ danh sách nhà cung cấp trực tiếp hay không: chưa mở màn đó sau deploy.
- Rủi ro đã nêu (suy luận chiếm `max_tokens` rồi rơi sang DeepSeek): chưa gặp ở 10 lượt này, chưa loại trừ với câu dài.

## 5. Quay lại 5.5

Chạy [`PACKET_rollback.sql`](PACKET_rollback.sql) (cần Owner duyệt theo mã băm `1e89fb3eaec0bef681743c3fe861870d414338ee0e6c7d98d34c2393c85dced6`): lưu trữ chín dòng `-sonnet56-20261228` và bật lại dòng trước đó của từng tính năng. Hàm không cần deploy lại (mã mới vẫn chạy được với route 5.5).
