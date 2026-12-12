# Gói «sửa chuỗi hỏng spireflection»: một tệp SQL · 13/12/2026

Trạng thái: **ĐÃ ÁP ngày 13/12/2026** theo Owner duyệt «Duyệt áp SQL» đúng mã băm bên dưới (Supabase CLI `db query --linked`, thoát 0; đọc lại: 0 chỗ còn chuỗi hỏng, 4 prompt và 3 ô tone/themes đúng như mô phỏng). Chưa deploy gì. Biên nhận: `docs/release/persona-spireflection-rollout-2026-12-13/rollout-2026-12-13.json`.

## 1. Việc làm

| Phần | Tệp | Việc làm |
|---|---|---|
| SQL | `supabase/content-packets/persona-spireflection/persona-spireflection-20261213.sql` | Đổi «spireflection practice» thành «spiritual» tại chỗ ở 7 chỗ: `personas.tone` của `laozi` và `harmony-guide`, `personas.themes` của `harmony-guide`, và `prompt_versions.prompt_text` của 4 dòng prompt (laozi và harmony-guide, vi và en). Không thêm, không xóa dòng; không đổi `version`, `status` hay con trỏ `active_prompt_version_id` (nên không đụng khóa ngoại đã chặn lần áp gói sáu người dẫn). Chạy lại lần hai không đổi gì. |

SHA-256 tệp SQL (LF): `fe3c1dfd10ce4a5405a9305b2af934a32906ac837b21e6aeafb2a90a04ae3dfe`. Tệp đổi dù một ký tự thì lời duyệt hết hiệu lực.

Mã nguồn đã sửa từ [PR #179]; gói này chỉ đưa cơ sở dữ liệu thật về khớp.

## 2. Đã kiểm chứng và chưa kiểm chứng

Đã kiểm chứng (chỉ đọc, 13/12/2026):
- Quét mọi cột chữ, JSON và mảng của schema `public`: chuỗi hỏng chỉ có ở `prompt_versions.prompt_text` (4 dòng), `personas.tone` (2 dòng), `personas.themes` (1 dòng). Không có chỗ nào ngoài phạm vi gói (đếm ngoài phạm vi = 0).
- Mô phỏng bằng SELECT: sau khi sửa, `laozi` tone = `{quiet,poetic,spiritual}`; `harmony-guide` tone = `{poetic,quiet,spiritual}`, themes = `{simplicity,flow,letting_go,spiritual}`; cả 4 prompt không còn chuỗi hỏng.
- Bảng `personas` và `prompt_versions` không có trigger.
- Văn bản prompt trên máy chủ dùng ký tự xuống dòng kiểu CRLF còn seed trong repo dùng LF, nên chúng khác nhau 9–10 ký tự mỗi dòng. Gói chỉ thay đúng cụm hỏng nên giữ nguyên CRLF; không đổi gì khác.

Chưa kiểm chứng:
- (Trước khi áp) Chưa gọi thử người dẫn thật sau khi sửa; sau khi áp vẫn chưa gọi thử.
- Prompt gửi cho model chỉ đổi đúng một chữ trong dòng giọng điệu/chủ đề; chưa đo chất lượng trả lời trước và sau.

## 3. Việc KHÔNG nằm trong gói này

- **Không deploy `ai-persona-chat`.** Gói chỉ sửa dữ liệu. Bản đang chạy (v23) đóng sẵn bản JSON cũ làm dự phòng khi không đọc được cơ sở dữ liệu; chuỗi hỏng ở dự phòng đó chỉ lộ khi cơ sở dữ liệu không đọc được. Deploy lại sẽ đưa lên máy chủ luôn cả mã đã gộp từ PR #174 và #176 (thứ tự prompt B2 đang tắt, và năm hồ sơ tri thức đã bỏ số từ), nên cần Owner quyết riêng, kèm kiểm tra riêng.
- Hai chỗ nghi cùng kiểu lỗi «reflection practice» trong dữ liệu thẻ Tarot và chi tiết người dẫn (xem hồ sơ rà soát nội dung); chưa sửa, và chưa quét xem máy chủ có mang cụm đó không (phần quét hôm nay chỉ tìm «spireflection»).

## 4. Hoàn tác

Không cần hoàn tác về chuỗi hỏng. Nếu vì lý do khác muốn trả lại, đổi ngược đúng các dòng «Giọng điệu»/«Voice»/«Chủ đề mạnh»/«Strong themes» và ba mảng trên của hai người dẫn này, theo từng dòng; không dùng replace toàn bảng vì «spiritual» có thể hợp lệ ở chỗ khác.
