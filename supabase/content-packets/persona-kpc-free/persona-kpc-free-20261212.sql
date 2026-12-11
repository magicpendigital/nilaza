-- Kinh Pháp Cú (slug dhammapada) trở thành người dẫn miễn phí (Owner quyết 10/12/2026, bản vẽ Người dẫn v4).
-- Một dòng, một cột. Chỉ đổi khi dòng còn ở hạng cũ premium-preview; chạy lại lần hai không đổi gì.
-- Hoàn tác: update public.personas set access_tier = 'premium-preview' where slug = 'dhammapada' and access_tier = 'free';
update public.personas
set access_tier = 'free', updated_at = now()
where slug = 'dhammapada' and access_tier = 'premium-preview';

-- Kiểm sau khi chạy (mong đợi đúng 1 dòng: dhammapada | free | active):
-- select slug, access_tier, status from public.personas where slug = 'dhammapada';
