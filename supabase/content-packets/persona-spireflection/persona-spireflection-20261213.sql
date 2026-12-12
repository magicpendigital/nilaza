-- Sửa chuỗi hỏng «spireflection practice» thành «spiritual» (nguyên nhân: một lần thay chữ «ritual» hàng loạt đã biến «spiritual» thành «spi» + «reflection practice»).
-- Đã sửa trong mã nguồn ở PR #179; gói này đưa cơ sở dữ liệu thật về khớp. Đọc chỉ-đọc ngày 13/12/2026: chuỗi hỏng chỉ có ở 3 cột của 2 bảng, tổng cộng 7 chỗ:
--   public.personas.tone (laozi, harmony-guide), public.personas.themes (harmony-guide), public.prompt_versions.prompt_text (4 dòng: laozi và harmony-guide, vi và en).
-- Chỉ sửa tại chỗ: không thêm, không xóa dòng, không đổi con trỏ active_prompt_version_id, không đổi version/status; phần còn lại của mỗi dòng (kể cả ký tự xuống dòng) giữ nguyên.
-- Chạy lại lần hai không đổi gì (mọi lệnh có điều kiện «còn chuỗi hỏng»).

update public.personas
set tone = array_replace(tone, 'spireflection practice', 'spiritual'),
    themes = array_replace(themes, 'spireflection practice', 'spiritual'),
    updated_at = now()
where slug in ('laozi', 'harmony-guide')
  and ('spireflection practice' = any (tone) or 'spireflection practice' = any (themes));

update public.prompt_versions
set prompt_text = replace(prompt_text, 'spireflection practice', 'spiritual'),
    updated_at = now()
where feature = 'persona_chat'
  and owner_type = 'persona'
  and version = '2026-06-28-persona-skill-v1'
  and owner_id in (select id from public.personas where slug in ('laozi', 'harmony-guide'))
  and prompt_text like '%spireflection practice%';

-- Kiểm sau khi chạy (mong đợi: 0 dòng còn chuỗi hỏng ở cả hai truy vấn):
-- select slug from public.personas where tone::text like '%spireflection%' or themes::text like '%spireflection%';
-- select owner_id from public.prompt_versions where prompt_text like '%spireflection%';
-- Mong đợi thêm: laozi tone = {quiet,poetic,spiritual}; harmony-guide tone = {poetic,quiet,spiritual}, themes = {simplicity,flow,letting_go,spiritual}.
-- Hoàn tác (nếu thật sự cần): đổi ngược đúng các dòng «Giọng điệu»/«Voice»/«Chủ đề mạnh»/«Strong themes» và 3 mảng trên của hai người dẫn này, không dùng replace toàn bảng.
