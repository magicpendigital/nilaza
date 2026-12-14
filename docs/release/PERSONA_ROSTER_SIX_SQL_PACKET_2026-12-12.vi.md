# Gói «sáu Người dẫn mới»: một tệp SQL, ĐÃ ÁP 12/12/2026 · 12/12/2026

Trạng thái: **ĐÃ ÁP 12/12/2026** (lần 2, mã `f2c57368425c694ba44912d9e550eab765a1b7212c988f707705b1782d778f51`, thoát mã 0, đã đọc lại: sáu tên mới, 19/19 người dẫn có prompt) và **đã deploy** `ai-persona-chat` v23, `ai-oracle-turn` v18. Lần áp đầu (mã `06e034f8…efed`) bị khóa ngoại `personas_active_prompt_version_fk` chặn ở câu `delete` và tự hủy toàn bộ (một giao dịch, không đổi gì); bản sau thêm «Bước 0» gỡ con trỏ prompt đang dùng. Biên nhận: `docs/release/persona-roster-six-rollout-2026-12-12/rollout-2026-12-12.json`. Chữ trong gói đã được Owner duyệt nội dung ngày 12/12/2026.

## 1. Việc làm

| Phần | Tệp | Việc làm |
|---|---|---|
| Dữ liệu trong repo | `packages/content/data/personas-archetypes.json`, `persona-short-names.json`, `persona-detail-content.json`, `oracle-guide-reasons.json`, `persona-roster-v4.json` (mới) | Sáu người dẫn mang tên mới Ines (`archetype-the-love-oracle`), Runa (`archetype-the-mystic`), Noa (`archetype-inner-child-healer`), Rowan (`archetype-the-clear-strategist`), Zoe (`archetype-the-star-weaver`), Astrid (`archetype-the-astrologer`). Id và slug giữ nguyên để lịch sử trò chuyện vẫn mở được; hạng vẫn `free`. |
| Hạt giống sinh tự động | `supabase/seed.generated.sql`, `apps/admin/generated/content-seed.json`, `supabase/functions/_shared/oracle-guides.generated.ts` | Sinh lại từ dữ liệu trên bằng các bộ sinh của repo. |
| Hash prompt chuẩn | `supabase/functions/_shared/persona-prompt-golden.json`, `persona-prompt-golden-b2.json` | Đổi đúng 24 trường hợp ở mỗi tệp, chỉ của sáu id trên (đã kiểm). Tính lại bằng bản Node của bài kiểm Deno vì máy này không có Deno. |
| SQL (49 câu lệnh) | `supabase/content-packets/persona-roster-six/persona-roster-six-20261212.sql` | Bước 0: một câu `update` gỡ con trỏ prompt đang dùng của 6 người dẫn. Với mỗi người dẫn: 1 câu `insert … on conflict (slug) do update` cho bảng `personas` (tên, mô tả ngắn, ghi chú minh bạch, chủ đề, giọng); rồi với mỗi ngôn ngữ vi/en: xóa bản `prompt_versions` cùng phiên bản, lưu trữ bản đang dùng, thêm bản mới; cuối cùng gắn `active_prompt_version_id`. Bọc trong `begin; … commit;`. Không đụng 13 người dẫn khác. |

SHA-256 tệp SQL (LF): `f2c57368425c694ba44912d9e550eab765a1b7212c988f707705b1782d778f51` (48 câu lệnh cũ + 1 câu «Bước 0» = 49; mã cũ `06e034f8…efed` đã bị thay). Tệp đổi dù một ký tự thì lời duyệt hết hiệu lực.

Hai điều Owner cần biết trước khi duyệt:
- **Áp gói này đổi tên thật và nội dung prompt của sáu người dẫn trên máy chủ ngay lập tức** (tên Ines, Runa, Noa, Rowan, Zoe, Astrid hiện ở mọi nơi đọc từ bảng `personas`). Tên Việt cũ và «Healer» của Noa bị thay.
- Các Edge Function `ai-persona-chat`, `ai-oracle-turn`, `ai-tarot-reading` đóng gói sẵn dữ liệu người dẫn làm dự phòng và để gợi ý người dẫn. Muốn dự phòng khớp thì cần deploy lại; đây là quyết định riêng của Owner, không nằm trong gói SQL.

## 2. Đã kiểm chứng và chưa kiểm chứng

Đã kiểm chứng:
- `validate-data`, kiểm tra sinh tệp (`generate-oracle-guides --check`, `build-knowledge-briefs --check`, `build-prompt-consumers --check`), `validate:backend`, `supabase:check`, `validate:governance`, kiểm hợp đồng thiết kế, `tsc` và toàn bộ bài kiểm mobile (kèm bài mới `personaRosterV4.test.ts`) đạt.
- Bản rà nội dung độc lập (6 người rà, Sonnet 5.5, nhiều vòng): xem `docs/content-reviews/persona-roster-six-guides-2026-12-12.json`. Không mục nào bị BLOCK.
- Hash prompt chuẩn: chỉ sáu id người dẫn đổi.
- Tệp SQL chỉ chứa 6 slug (mỗi slug 8 câu lệnh, thêm 1 câu Bước 0). Lần chạy đầu (bản không có Bước 0) bị khóa ngoại chặn và tự hủy; bản có Bước 0 chưa chạy lần nào.

Chưa kiểm chứng:
- Chưa chạy SQL, chưa deploy, chưa đọc cơ sở dữ liệu thật hôm nay. Chưa thử chạy trên bản sao.
- Chưa có chuyên gia người nào đọc chữ; các dòng trong bảng thông tin về quyền riêng tư và nút «Báo cáo» chưa đối chiếu với mã; quyền dùng ảnh đại diện và giấy phép thư viện thiên văn của Astrid chưa kiểm; nhãn hiệu mới tra công khai sơ bộ.
- Bản nháp hành vi (phương pháp, quy tắc) chưa nối vào prompt máy chủ; prompt thật vẫn do Admin/AI Studio quản.
- Sáu người dẫn cũ (shadow-mirror, calm-living-mentor, communication-mentor, harmony-guide, stoic-journal, strategic-thinker) còn `active`, nên Oracle vẫn có thể gợi ý chúng cho tới lô giao diện PR2c.

## 3. Hoàn tác

Đã sao lưu chỉ-đọc 6 dòng `personas` và 12 bản `prompt_versions` trước khi áp: [backup-before-2026-12-12.json](persona-roster-six-rollout-2026-12-12/backup-before-2026-12-12.json). Hoàn tác = khôi phục 6 dòng `personas` (tên, mô tả, ghi chú, chủ đề, giọng, con trỏ prompt) và 12 bản prompt từ tệp đó, trong một giao dịch, rồi deploy lại bản Edge Function trước đó nếu đã deploy. Việc này cần Owner duyệt riêng.
