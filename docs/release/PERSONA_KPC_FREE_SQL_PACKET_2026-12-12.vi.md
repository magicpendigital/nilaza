# Gói «Kinh Pháp Cú miễn phí»: một lệnh SQL và một lần deploy · 12/12/2026

Trạng thái: **ĐÃ ÁP VÀ ĐÃ DEPLOY ngày 12/12/2026** theo Owner duyệt «Duyệt cả ba»: SQL chạy đúng mã `838b56f4…22a7` (đọc lại: `dhammapada` = free, các guide khác không đổi); `ai-persona-chat` v21 → v22. Biên nhận: `docs/release/singapore-edge-functions-2026-11-09/kpc-free-rollout-2026-12-12.json`. Chưa thử bằng tài khoản đăng nhập thật.

## 1. Việc làm

| Phần | Tệp | Việc làm |
|---|---|---|
| Dữ liệu trong repo | `packages/content/data/personas-books.json`, `apps/admin/generated/content-seed.json`, `supabase/seed.generated.sql` | `book-dhammapada` (slug `dhammapada`) từ `premium-preview` thành `free` (Owner quyết 10/12/2026). |
| SQL (1 dòng) | `supabase/content-packets/persona-kpc-free/persona-kpc-free-20261212.sql` | `update public.personas set access_tier='free' ... where slug='dhammapada' and access_tier='premium-preview'`. Chỉ một dòng, một cột (và `updated_at`); chạy lại lần hai không đổi gì. |
| Máy chủ | `supabase/functions/ai-persona-chat/index.ts` (bản đóng gói mới) | `ai-persona-chat` đóng gói sẵn `personas-books.json` làm dự phòng khi không đọc được cơ sở dữ liệu. Deploy lại để dự phòng khớp (`dhammapada` = free). |

SHA-256 tệp SQL (LF): `838b56f46bf7014f21c1bf09ec4de7e6c9d41c884fc9f41de09173bbc95a22a7`. Tệp đổi dù một ký tự thì lời duyệt hết hiệu lực.

## 2. Đã kiểm chứng và chưa kiểm chứng

Đã kiểm chứng:
- Đã đọc (chỉ đọc) Supabase hôm nay: dòng `dhammapada` đang là `premium-preview`, `status active`; `i-ching`, `marcus-aurelius` cũng `premium-preview`; `aristotle` là `free`. Bảng `personas` không có trigger.
- Bài kiểm Deno `persona-access_test.ts` đạt (7/7) với `dhammapada` là free; `validate:data`, `admin:check`, `validate:backend`, `supabase:check` đạt.

Chưa kiểm chứng:
- Chưa chạy SQL, chưa deploy. Chưa thử gọi thật với tài khoản thật.
- Hôm nay chưa ai thấy khác: Premium chưa mở bán (`premiumOnSale` tắt) và mọi tài khoản thử là Premium.

## 3. Hoàn tác

`update public.personas set access_tier='premium-preview' where slug='dhammapada' and access_tier='free';` rồi deploy lại bản `ai-persona-chat` trước đó.
