# Bật xóa tài khoản trong app — việc Owner phải làm trước khi gộp và phát hành (lô 1.1, 18/12/2026)

Nhánh: `claude/account-delete-live-2026-12-18` · hồ sơ: [`docs/feature-plans/account-delete-live-2026-12-18.json`](../../feature-plans/account-delete-live-2026-12-18.json).

Nhánh này bật mục **Tôi › nhóm Tài khoản › Xóa tài khoản** (chỉ hiện khi đã đăng nhập). Google Play bắt buộc có mục này. Mỗi việc dưới đây Owner làm hoặc duyệt riêng; agent không làm thay việc nào.

## 1. Những gì đã đổi trên nhánh

| Phần | Thay đổi |
|---|---|
| App | Cờ `accountDeleteLive = true` chuyển sang `apps/mobile/src/features/profile/accountDeletion.ts`. Hàng «Xóa tài khoản» chỉ hiện khi đã đăng nhập. Chữ và bố cục của màn xóa **không đổi**. |
| Hàm `account-delete` | Khi máy chủ **chưa có** `REVENUECAT_API_KEY` mà tài khoản đã có hồ sơ mua gói RevenueCat (dòng `provider = 'revenuecat'` trong `public.subscriptions`), hàm **dừng trước khi xóa bất cứ thứ gì** và ghi mã `billing_not_configured`. Nếu bước tra cứu lỗi thì ghi `billing_lookup_failed`. Trước đây hàm bỏ qua bước RevenueCat và vẫn xóa tài khoản, nên hồ sơ mua ở RevenueCat còn lại (xóa dở dang). App chỉ nhận lỗi chung `deletion_incomplete`, không thấy lý do nội bộ. |
| Trang web xóa tài khoản (vi, en) | Mô tả đúng đường đi trong app: thẻ Tôi › nhóm Tài khoản › Xóa tài khoản (dòng cuối), gõ XÓA/DELETE rồi bấm «Xóa vĩnh viễn», cách quay lại, và việc cần làm khi app báo chưa xóa được. Địa chỉ email hỗ trợ giữ nguyên như trang cũ. |

## 2. Việc Owner phải làm TRƯỚC khi gộp vào `main`

1. **Sửa câu ở trang «Ai đọc được chuyện bạn kể» (lô riêng).** Câu `c4.delete.server.body` / `c4.delete.server.noEmail` trong `apps/mobile/src/features/privacy/whoReadsCopy.ts` đang nói «Hiện ứng dụng chưa có nút xóa … tài khoản trên máy chủ». Khi cờ bật, câu này **sai**. Hồ sơ rà chữ đã ghi câu này chỉ đúng khi `!accountDeleteLive`. Cần một lô nhỏ: viết câu thay thế (chỉ tới Tôi › Tài khoản › Xóa tài khoản), qua `nilaza-content-review`, rồi Owner duyệt chữ. Lô 1.1 không sửa tệp này vì nằm ngoài phạm vi ghi.
2. **Quyết định về khóa RevenueCat phía máy chủ** (`REVENUECAT_API_KEY`, bí mật của hàm trên Supabase Singapore):
   - Nếu đã có dự án RevenueCat, hoặc bản dựng nào đã đặt `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY`: **đặt khóa máy chủ trước**. Khi SDK được cấu hình, RevenueCat tạo hồ sơ khách cho mọi người đã đăng nhập, kể cả người chưa mua. Máy chủ không biết những người này nếu thiếu khóa, nên hồ sơ của họ ở RevenueCat sẽ còn lại sau khi xóa.
   - Nếu chưa có RevenueCat (phương án Q1-a: closed test chạy `all_premium`): có thể chưa đặt. Khi đó chưa ai có dòng mua RevenueCat, nên việc xóa vẫn chạy trọn. Quy tắc cứng: **không đặt khóa SDK cho bản dựng khi chưa có khóa máy chủ.**
   - Cách kiểm sau khi đặt (không đọc giá trị khóa): Supabase Dashboard › Edge Functions › Secrets có tên `REVENUECAT_API_KEY`. Agent không đặt và không đọc khóa.
3. **Deploy lại hàm `account-delete`** (cần duyệt riêng). Tệp thay đổi so với bản đang chạy từ 09/11:

   | Tệp | sha256 (LF) |
   |---|---|
   | `supabase/functions/account-delete/index.ts` | `7776bf290240c6c00e09369b922da882f18cca65dc1c282ea5047438e8ef399e` |
   | `supabase/functions/account-delete/handler.ts` | `df07a19c90f47c057d5fe0fff6e88922eaf20249ee310ced4cd294dcde8af4c3` |
   | `supabase/functions/account-delete/billing.ts` (không đổi) | `475968ece123a6cbe405b89851e9a5cc3cc088cd63112729cf05ef2b5d180468` |

   Giữ `verify_jwt = true` (đã có trong `supabase/config.toml`). Không cần SQL mới: hàm chỉ đọc thêm bảng `public.subscriptions` bằng service role. Quyền đọc bảng này đã cấp ở migration `20261116090000_revenuecat_entitlements.sql`. Nếu migration đó **chưa** áp trên Singapore thì cần kiểm quyền trước: tra cứu lỗi sẽ làm **mọi** yêu cầu xóa dừng với mã `billing_lookup_failed` (dừng an toàn nhưng chặn xóa).
   Nếu hàm mới phải đợi, bản đang chạy vẫn xóa được tài khoản, chỉ thiếu bước dừng an toàn ở trên.
4. **Play Console › Chính sách ứng dụng › An toàn dữ liệu › Xóa dữ liệu:** kiểm URL đã khai trỏ đúng trang `/vi/account-deletion` (hoặc `/en/…`) đang chạy. Tài liệu `docs/release/PLAY_DATA_SAFETY_BILLING_2026-11-16.vi.md` ghi agent thấy đường dẫn đã khai ngày 29/11; điều này **chưa kiểm lại**. Không cần sửa bản khai nếu URL không đổi.
5. **Deploy lại website** sau khi gộp, để trang xóa tài khoản mới (vi, en) lên mạng. Việc này cần duyệt riêng.

## 3. Thử bằng tài khoản thử (sau khi làm mục 2, trước khi phát hành)

Dùng một tài khoản **thử** (không phải tài khoản Owner hay nhân viên: tài khoản có quyền quản trị bị chặn có chủ đích và sẽ báo lỗi).

1. Dựng bản thử từ nhánh đã gộp, đăng nhập bằng tài khoản thử, tạo một ít dữ liệu (một mục Nhật ký, một lượt chat).
2. Khi chưa đăng nhập (chế độ khách): thẻ Tôi **không** có hàng «Xóa tài khoản».
3. Khi đã đăng nhập: Tôi › kéo xuống nhóm Tài khoản › «Xóa tài khoản». Đọc chữ và thông báo gói Google Play, bấm «Mở gói đăng ký trên Google Play» thì phải mở được Google Play. Nút «Xóa vĩnh viễn» mờ khi chưa gõ XÓA. Bấm nút quay lại ở đầu màn hình thì về Tôi, không có gì bị xóa.
4. Gõ XÓA › «Xóa vĩnh viễn» → app dọn dữ liệu trên máy và đăng xuất (màn hiện ra sau đó chưa được kiểm trên máy thật). Đăng nhập lại bằng email của tài khoản thử: phải là tài khoản mới, không còn Nhật ký hay chat cũ.
5. (Tùy chọn, cần duyệt SQL chỉ-đọc) Trong `nilaza_private.account_deletion_requests`, yêu cầu mới nhất có `status = 'completed'`. Nếu là `failed` thì đọc `last_error_code`: `billing_not_configured` / `billing_lookup_failed` / `billing_delete_failed` liên quan mục 2.2–2.3, `purge_failed` / `auth_delete_failed` là lỗi máy chủ.
6. Thử phím Back của Android, TalkBack và chữ lớn trên màn xóa.

## 4. Đã kiểm chứng / chưa kiểm chứng (18/12/2026)

**Đã kiểm chứng (trong sandbox, trên nhánh):** `npm run mobile:check` (tsc) đạt; jest app 167 suite / 1.592 test đạt; test Deno `supabase/functions/account-delete/` 28 test đạt (gồm 5 test mới cho dừng an toàn); `web:check`, `validate:backend`, `validate:governance`, `feature:preflight` đạt (xem báo cáo lô).

**Chưa kiểm chứng:** chưa chạy trên điện thoại thật (Back, TalkBack, chữ lớn, mở Google Play); chưa gọi hàm thật trên Singapore; `deno check` của `index.ts` chưa chạy được vì mạng sandbox chặn `deno.land`/`esm.sh`; chưa biết `REVENUECAT_API_KEY` đã đặt hay chưa; chưa biết bản dựng nào đã có khóa SDK RevenueCat; URL xóa dữ liệu trong Play Console chưa kiểm lại; migration `20261116090000` đã áp trên Singapore hay chưa chưa đối chiếu.

## 5. Điểm còn hở (không chặn gộp, ghi để biết)

- Màn xóa tài khoản không có bản vẽ đăng ký trong `docs/design/ARTIFACT_REGISTRY.json`: màn này làm trước khi có cổng thiết kế (lô billing 3). Lô 1.1 chỉ bật cờ, không đổi giao diện.
- Màn xóa chưa nói dữ liệu nào **được giữ lại**; trang web đã ghi đủ. Nếu muốn thêm liên kết tới trang web trên màn xóa thì cần bản vẽ và rà chữ.
- Lời gọi xóa từ app không có giới hạn thời gian chờ; nếu máy chủ treo, nút ở trạng thái «Đang xóa…» tới khi kết nối đóng.
- Phím Back của Android trên màn xóa về Hôm nay (như mọi mục khác của Tôi), không về Tôi.
- `revenuecat_webhook_events` vẫn giữ `app_user_id` tới 90 ngày sau khi xóa (đã ghi trên trang web; xử lý ở lô 2.5).
