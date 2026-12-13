-- Hội đồng (AI Council) theo Người dẫn v4: đổi «communication-mentor» thành «the-love-oracle» (Ines) trong cấu hình đã lưu trên máy chủ thật.
-- Mã nguồn đã đổi ở PR #184 (ai-council.json) và hàm ai-council đã deploy tự đổi tên cũ→mới khi đọc; gói này đưa cơ sở dữ liệu về khớp.
-- Phạm vi: public.ai_council_template_versions.roster (4 mẫu: love_confusion, career_fog, overthinking, big_decision; chỉ đổi personaSlug, giữ thứ tự và vai trò)
--          public.ai_council_config_versions.runtime_config (defaultPersonaSlugs, fallbackPersonaSlugs) của phiên bản 2026-06-26-council-builder-v1.
-- Không thêm, không xóa dòng; không đổi version/status; không đụng bảng khác. Chạy lại lần hai không đổi gì (mọi lệnh có điều kiện «còn communication-mentor»).

update public.ai_council_template_versions t
set roster = (
      select jsonb_agg(
               case when m ->> 'personaSlug' = 'communication-mentor' then jsonb_set(m, '{personaSlug}', '"the-love-oracle"') else m end
               order by ord)
      from jsonb_array_elements(t.roster) with ordinality as e(m, ord)
    ),
    updated_at = now()
where t.config_version_id in (select id from public.ai_council_config_versions where version = '2026-06-26-council-builder-v1')
  and t.roster @> '[{"personaSlug": "communication-mentor"}]'::jsonb;

update public.ai_council_config_versions c
set runtime_config = jsonb_set(
      jsonb_set(
        c.runtime_config,
        '{defaultPersonaSlugs}',
        (select jsonb_agg(case when s = 'communication-mentor' then 'the-love-oracle' else s end order by ord)
         from jsonb_array_elements_text(c.runtime_config -> 'defaultPersonaSlugs') with ordinality as e(s, ord))
      ),
      '{fallbackPersonaSlugs}',
      (select jsonb_agg(case when s = 'communication-mentor' then 'the-love-oracle' else s end order by ord)
       from jsonb_array_elements_text(c.runtime_config -> 'fallbackPersonaSlugs') with ordinality as e(s, ord))
    ),
    updated_at = now()
where c.version = '2026-06-26-council-builder-v1'
  and (c.runtime_config -> 'defaultPersonaSlugs' ? 'communication-mentor' or c.runtime_config -> 'fallbackPersonaSlugs' ? 'communication-mentor');

-- Kiểm sau khi chạy (mong đợi: 0 dòng ở truy vấn 1; truy vấn 2 trả defaultPersonaSlugs = [the-mystic, inner-child-healer, the-love-oracle] và fallbackPersonaSlugs = [the-mystic, the-astrologer, inner-child-healer, the-love-oracle, laozi, aristotle]):
-- select template_key from public.ai_council_template_versions where roster::text like '%communication-mentor%';
-- select runtime_config -> 'defaultPersonaSlugs', runtime_config -> 'fallbackPersonaSlugs' from public.ai_council_config_versions where version = '2026-06-26-council-builder-v1';
-- Hoàn tác (nếu thật sự cần): đổi ngược đúng các personaSlug «the-love-oracle» ở bốn mẫu và hai mảng trên (vị trí đã nêu trong tài liệu gói); không dùng replace toàn bảng.
