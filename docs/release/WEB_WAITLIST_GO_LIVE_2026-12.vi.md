# Bật form đăng ký trước ra mắt trên website (W0) — các bước của Owner

Cập nhật: 01/12/2026 · Hồ sơ: `docs/feature-plans/w0-web-form-on-2026-12-01.json`

## Tóm tắt

Phần mã của W0 đã xong trong repo: website chỉ ghi “Android”, sơ đồ trang có đủ trang xóa tài khoản và trang so sánh,
các nút “Đăng ký trước ra mắt” gửi sự kiện `waitlist_cta_click` sang Cloudflare Zaraz, và chức năng nhận đăng ký
(`marketing-waitlist`) từ chối khi một địa chỉ mạng gửi quá **10 lần trong 1 giờ**.

**Owner quyết 02/12/2026:** cho Google lập chỉ mục các trang chia sẻ (đã có trong sơ đồ trang, không trang nào `noindex`); đồng ý giới hạn 10 lần mỗi giờ cho mỗi địa chỉ mạng. Trang quyền riêng tư (vi, en) đã ghi thêm việc dùng mã băm địa chỉ mạng và cách rút email khỏi danh sách chờ.

Form trên website **vẫn tắt** cho tới khi Owner làm đủ 6 bước dưới đây. Form chỉ tự bật khi có cả hai biến lúc đóng gói
đúng (địa chỉ máy chủ Singapore và khóa Turnstile thật); thiếu một trong hai thì website vẫn hiện thông báo “chưa mở”.

Agent **không** làm các bước này và **không** xem giá trị khóa. Ở đây chỉ ghi **tên** khóa, không bao giờ ghi giá trị.

## Làm theo thứ tự

### Bước 1 — Tạo khóa Turnstile cho tên miền thật

- **Làm gì:** Cloudflare → Turnstile → thêm widget mới, tên miền `nilaza.magicpendigital.com`. Cloudflare cho hai khóa:
  *Site key* (khóa công khai, nằm trong trang web) và *Secret key* (khóa bí mật, chỉ máy chủ giữ).
- **Để làm gì:** chặn máy tự động gửi form. Không dùng lại widget của bản thử (`nilaza-web-staging.pages.dev`).
- **Hoàn tác:** xóa widget trong Cloudflare. Form sẽ báo “xác minh chưa hợp lệ”, không ai đăng ký được, dữ liệu cũ giữ nguyên.

### Bước 2 — Đặt hai biến lúc đóng gói website

- **Làm gì:** ở nơi đóng gói website (dự án Cloudflare Pages của website chính thức), đặt:
  - `PUBLIC_WAITLIST_ENDPOINT` = địa chỉ chức năng nhận đăng ký ở Singapore
    (`https://etfajmrwyywokgafzxsb.supabase.co/functions/v1/marketing-waitlist`; đây là địa chỉ công khai, không phải bí mật).
  - `PUBLIC_TURNSTILE_SITE_KEY` = *Site key* ở Bước 1.
- **Để làm gì:** hai biến này được đóng vào website lúc build; đủ và đúng thì form hiện ra.
- **Hoàn tác:** xóa `PUBLIC_WAITLIST_ENDPOINT` rồi build lại. Form tự tắt và hiện thông báo “chưa mở”; các trang khác vẫn chạy.

### Bước 3 — Duyệt chạy SQL tạo bảng đếm giới hạn

- **Làm gì:** duyệt cho chạy tệp `supabase/migrations/20261201120000_marketing_waitlist_ip_limit.sql` trên Supabase.
- **Để làm gì:** tạo một bảng nhỏ đếm số lần gửi form theo từng địa chỉ mạng trong mỗi giờ. Bảng chỉ lưu **mã băm** của
  địa chỉ (đã trộn với một chuỗi bí mật), không lưu địa chỉ thật, không lưu email; tự xóa dòng cũ hơn 1 ngày.
  Không app hay người dùng nào đọc được bảng này, chỉ chức năng nhận đăng ký.
- **Lưu ý:** sổ migration đang ở trạng thái “chờ đối chiếu”, nên lần chạy này cần Owner duyệt riêng như mọi SQL khác.
- **Hoàn tác:** chạy hai lệnh xóa ghi ở đầu tệp SQL (xóa hàm và bảng đếm). Chức năng nhận đăng ký vẫn chạy, chỉ là
  không còn giới hạn theo địa chỉ mạng (Turnstile vẫn chặn máy).

### Bước 4 — Đặt khóa bí mật và triển khai chức năng `marketing-waitlist`

- **Làm gì:** trong Supabase → Edge Functions → Secrets, đặt ba khóa (chỉ Owner nhập giá trị):
  - `TURNSTILE_SECRET_KEY` = *Secret key* ở Bước 1.
  - `WAITLIST_ALLOWED_ORIGINS` = danh sách địa chỉ website được phép gửi form, cách nhau bằng dấu phẩy
    (ít nhất `https://nilaza.magicpendigital.com`).
  - `WAITLIST_IP_HASH_SALT` = một chuỗi ngẫu nhiên dài (ví dụ 32 ký tự trở lên) do Owner tự tạo và giữ kín.
  Sau đó duyệt triển khai lại chức năng `marketing-waitlist` (bản mới có giới hạn 10 lần/giờ cho mỗi địa chỉ mạng).
- **Để làm gì:** máy chủ kiểm Turnstile, chỉ nhận form từ đúng website, và đếm giới hạn mà không biết địa chỉ thật.
- **Lưu ý:** nên làm Bước 3 trước Bước 4. Nếu chưa có `WAITLIST_IP_HASH_SALT`, giới hạn tự **tắt** (form vẫn nhận
  đăng ký) và nhật ký ghi một dòng chung `marketing_waitlist_ip_limit_disabled`. Nếu có khóa nhưng chưa chạy SQL, mỗi lần
  gửi ghi `marketing_waitlist_ip_limit_unavailable` và form vẫn nhận đăng ký.
- **Hoàn tác:** triển khai lại bản chức năng trước đó; hoặc chỉ xóa `WAITLIST_IP_HASH_SALT` để tắt giới hạn.
  Đổi `WAITLIST_IP_HASH_SALT` làm mọi bộ đếm bắt đầu lại từ 0 (vô hại).

### Bước 5 — Đưa bản website mới lên

- **Làm gì:** build website (`npm run web:build`, thư mục kết quả `apps/web/dist`) với hai biến ở Bước 2 rồi đưa lên
  Cloudflare Pages của website chính thức.
- **Kiểm sau khi lên:** mở trang chủ, điền một email thử, bấm gửi, thấy lời cảm ơn; mở `/sitemap.xml` thấy
  `/vi/account-deletion`, `/en/account-deletion`, `/vi/compare`, `/en/compare`.
- **Hoàn tác:** trong Cloudflare Pages, chọn bản triển khai trước đó và “Rollback”.

### Bước 6 — Bật Cloudflare Zaraz để nhận sự kiện bấm nút

- **Làm gì:** Cloudflare → tên miền → Zaraz → bật cho `nilaza.magicpendigital.com`. Không thêm công cụ quảng cáo hay
  pixel bên thứ ba (chưa có thiết kế đồng ý cho việc đó).
- **Để làm gì:** website đã sẵn gọi Zaraz khi có. Sự kiện chỉ gồm tên (ví dụ `waitlist_cta_click`, `waitlist_success`),
  ngôn ngữ trang, trang nào (`surface`) và nút nào (`target`); không có email hay thứ người dùng gõ.
- **Kiểm:** bấm nút “Đăng ký trước ra mắt” ở trang chủ, xem Zaraz có sự kiện `waitlist_cta_click`.
- **Hoàn tác:** tắt Zaraz. Website không lỗi gì, chỉ ngừng gửi sự kiện.

## Đã kiểm chứng / chưa kiểm chứng (01/12/2026)

- **Đã kiểm trên máy:** website build được; sơ đồ trang có đủ trang mới; dữ liệu cấu trúc ghi “Android”; bộ kiểm tự động
  của chức năng nhận đăng ký (giới hạn 10 lần/giờ, trả mã 429 khi vượt, không lưu địa chỉ thật, thiếu khóa thì tắt giới hạn).
- **Chưa kiểm:** sự kiện thật về tới Zaraz (cần Bước 6); Turnstile thật trên tên miền chính thức (cần Bước 1–5);
  bảng đếm trên Supabase thật (cần Bước 3).
