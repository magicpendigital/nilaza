# Nối RevenueCat với Nilaza: hiện trạng, kế hoạch và hướng dẫn cho Owner (05/12/2026)

Tài liệu này dành cho **Owner** (không cần biết lập trình). Agent không đăng nhập RevenueCat, Play Console, Google Cloud, Supabase hay EAS, không đọc khóa hoặc bí mật. Mọi bước ở phần 3 do Owner tự làm trên bảng điều khiển.

**Việc nên làm ngay hôm nay:** bước 3.2 (tài khoản dịch vụ Google). Google cần chờ **tối đa 36 giờ** để khóa mới có hiệu lực, nên làm sớm thì các bước sau khỏi phải đợi.

**Trạng thái của tài liệu:** viết từ tài liệu chính thức đọc ngày 05/12/2026 và từ mã trong repo. **Chưa có bước nào được chạy thử trên bảng điều khiển thật.** Chỗ nào tài liệu không nói rõ, tài liệu này ghi **"chưa xác nhận"**.

## 1. Hiện trạng: đã có / chưa có

Đã kiểm trong repo (đọc mã, 05/12/2026) hoặc theo ghi chép trong `PLAN.md` mục 4 (ghi rõ nguồn).

| Hạng mục | Trạng thái | Ghi chú |
|---|---|---|
| Hàm `revenuecat-webhook` trên Singapore | ✅ đã deploy (v1, 16/11, theo `PLAN.md`) | `verify_jwt=false`; đúng khóa chung thì trả 200, sai thì 401. Thử bằng sự kiện TEST đạt. **Chưa kiểm hôm nay** là hàm vẫn đang ở v1. |
| Cơ sở dữ liệu cho webhook | ✅ đã áp 16/11 (theo `PLAN.md`) | Bảng `nilaza_private.revenuecat_webhook_events`, hàm `nilaza_apply_revenuecat_event`; không ghi vào bảng lịch sử migration. |
| Bí mật dùng chung `REVENUECAT_WEBHOOK_AUTH` | ✅ đã đặt trên Supabase (16/11, theo `PLAN.md`) | Giá trị lưu ở tệp ngoài Git `D:\nilaza_clean_staging\revenuecat-webhook-secret.txt`; tệp vẫn còn (agent chỉ kiểm tệp tồn tại, **không mở**). Hàm coi bí mật ngắn hơn 32 ký tự là chưa cấu hình. |
| Mã mua/khôi phục trong app | ✅ đã có trên `main` | `apps/mobile/src/features/billing/`, `react-native-purchases` 10.16.0, quyền `com.android.vending.BILLING` trong `app.json`. Mua luôn `logIn` bằng mã người dùng Supabase trước khi mua. (Đoạn Lô 2 trong `PLAN.md` còn ghi "chưa merge": đã lỗi thời, mã có trên `main` từ commit `8bed260` 16/11.) |
| Khóa SDK Android | ❌ chưa có | App đọc biến `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY` (`runtimeConfig.ts`). Biến này nằm ở EAS nên agent không xem được; Owner vừa tạo tài khoản RevenueCat nên coi như **chưa đặt**. Không có khóa thì app chạy bình thường nhưng "không có chức năng mua". |
| Màn mua | 🟡 có mã, **đang ẩn** | Chỉ hiện khi `premiumOnSale=true` (hiện `false`) hoặc bản dựng có `EXPO_PUBLIC_BILLING_TEST=true`. Vị trí trong app: Tôi, "Gói Premium & lượt dùng". |
| Hồ sơ dựng `play-internal` | ✅ có | `eas.json`: `distribution=store`, `buildType=app-bundle`, `environment=preview`. Nghĩa là biến EAS phải đặt ở môi trường **preview**. |
| Bản dựng AAB có billing | ❌ chưa dựng | Chưa có bản nào được dựng, tải lên Play hay thử trên máy thật. |
| Xóa tài khoản gọi RevenueCat | 🟡 mã có, **chưa bật** | `account-delete` xóa hồ sơ khách ở RevenueCat nếu có bí mật `REVENUECAT_API_KEY`; chưa có khóa thì bỏ qua bước này (theo `PLAN.md`: Owner cần đặt khóa và deploy lại hàm). Xem bước 3.9. |
| Khai Data safety cho Premium | ✅ bản nháp có | [`PLAY_DATA_SAFETY_BILLING_2026-11-16.vi.md`](PLAY_DATA_SAFETY_BILLING_2026-11-16.vi.md). |
| Google Play | 🟡 Owner báo | App `app.nilaza.mobile`; gói `nilaza_premium` có base plan `monthly` (99.000 ₫) và `annual` (799.000 ₫), **trạng thái Draft** (agent chưa tự kiểm vì không vào Play Console). |
| PR 52 (`claude/revenuecat-paywall-polish`) | 🟡 chỉ đọc | Cũ 173 commit; chỉ có 2 commit riêng (16/11): đánh bóng màn mua (`PaywallPanel.tsx`) và thông báo "Dành cho Premium" (`PremiumLockNotice.tsx`). Đều là **giao diện**, nên thuộc lô UI sau, phải qua cổng thiết kế. Không gộp nhánh này; lúc làm lô UI thì lấy ý tưởng và cắt nhánh mới từ `main`. |
| iOS | ⬜ để sau | Không nằm trong tài liệu này. |

## 2. Kế hoạch các lô (nhỏ, theo thứ tự)

| Lô | Ai | Việc | Cần duyệt riêng? |
|---|---|---|---|
| **K1** | Agent (nhánh này) | Tài liệu này; hằng số id gom một chỗ (`billingCatalog.ts`); `mobile:release:config:check` báo rõ thiếu khóa RevenueCat; thêm test. Không đổi giao diện, không bật `premiumOnSale`, không đổi hợp đồng backend. | Duyệt gộp `main` (một lần) |
| **K2** | Owner | Phần 3, bước 3.1 đến 3.6: tạo project RevenueCat, thêm app Google Play, tài khoản dịch vụ, sản phẩm, quyền `premium`, offering `default`. | Tự làm, không cần agent |
| **K3** | Owner (agent hướng dẫn) | Bước 3.7 và 3.8: đặt khóa SDK vào EAS; cấu hình webhook RevenueCat về hàm Singapore; bấm "gửi sự kiện thử". | Đặt/đọc bí mật, cài đặt EAS: Owner tự làm |
| **K4** | Owner | Bước 3.9: tạo khóa bí mật REST cho xóa tài khoản, đặt `REVENUECAT_API_KEY`, deploy lại `account-delete`. | **Duyệt riêng**: đặt bí mật + deploy hàm |
| **K5** | Owner (agent chuẩn bị lệnh) | Dựng AAB `play-internal` có khóa; kiểm `--billing` trước khi dựng; tải lên kênh Thử nghiệm nội bộ. | **Duyệt riêng**: bản dựng EAS, phát hành |
| **K6** | Owner | Bước 3.10: kích hoạt base plan (xem phần 4), thêm license tester, thử mua/khôi phục/hoàn tiền. | Cài đặt Play Console: Owner tự làm |
| **K7** | Agent + Owner | Đối chiếu kết quả K6 với dòng `subscriptions` trên Supabase (cần một câu `SELECT`), ghi vào `PLAN.md` mục "đã kiểm / chưa kiểm". | **Duyệt riêng** từng lần chạy SQL |
| **K8** (sau) | Agent | Lô giao diện: màn mua, thông báo "Dành cho Premium", các chữ "Sắp ra mắt". Qua `nilaza-ux-design-gate` (prototype Artifact + hội đồng khách hàng + Owner duyệt) trước khi viết mã; có thể dùng lại ý của PR 52. | Duyệt thiết kế rồi duyệt gộp |
| **K9** (cuối) | Owner | Bật bán: đổi `premiumOnSale=true`, bỏ `EXPO_PUBLIC_BILLING_TEST`, webhook chỉ nhận môi trường production. | **Duyệt riêng**, kèm kiểm lại mọi mục ở phần 5 |

Mỗi lô đẩy lên `main` là một lần Owner duyệt; mỗi push lên `main` tự deploy Admin staging (vô hại, tốn một lần build).

## 3. Hướng dẫn từng bước cho Owner

Tên nút lấy theo tài liệu chính thức ngày 05/12/2026 (nguồn ở phần 6). Giao diện của RevenueCat và Google có thể đổi nhãn; nếu thấy khác, chụp màn hình gửi lại.

### 3.1. Tạo project RevenueCat và thêm app Google Play

1. Đăng nhập RevenueCat, vào project của Nilaza (hoặc tạo project mới nếu chưa có).
2. Trong phần **Apps** của project, thêm một cấu hình app (app config) cho **Google Play**. Nhập:
   - **App name:** `Nilaza` (tên gọi cho dễ nhận, không ảnh hưởng gì khác).
   - **Package Name:** `app.nilaza.mobile` (đúng từng ký tự).
   - **Service Credentials:** để trống lúc này, làm ở bước 3.2.
3. Nút thêm app có tên chính xác là gì: **chưa xác nhận** (tài liệu không nêu); tìm mục tương đương "+ New app" / "Play Store".

### 3.2. Tạo tài khoản dịch vụ Google (làm sớm vì phải chờ)

Cần: quyền quản lý người dùng trong Play Console và một tài khoản Google Cloud. Nếu app chưa hoàn tất thiết lập ban đầu trong Play Console, Google có thể chưa nhận ra tên gói.

1. **Google Cloud Console, APIs & Services, Library:** bật ba API:
   - Google Play Android Developer API (`androidpublisher.googleapis.com`)
   - Google Play Developer Reporting API (`playdeveloperreporting.googleapis.com`)
   - Cloud Pub/Sub API (`pubsub.googleapis.com`)
2. **IAM & Admin, Service Accounts, Create Service Account:** đặt tên (ví dụ `revenuecat`), bấm **Create and continue**, cấp **hai vai trò Google Cloud**: **Pub/Sub Editor** và **Monitoring Viewer**. Bỏ qua bước tùy chọn thứ ba, bấm **Done**. Nếu sau này gặp lỗi không tạo được topic với Pub/Sub Editor, đổi sang **Pub/Sub Admin**.
3. Mở tài khoản dịch vụ vừa tạo, **Actions (ba chấm), Manage Keys, Add Key, Create new key, JSON**: trình duyệt tải về một tệp `.json`. **Đây là khóa bí mật. Không gửi cho agent, không đưa vào Git, không dán vào chat.** Nếu Google Cloud từ chối tạo khóa, có thể do chính sách của tổ chức: **chưa xác nhận** từ tài liệu RevenueCat, hãy báo lại.
4. Mở tệp JSON bằng Notepad, copy đúng giá trị `client_email` (dạng `...@....iam.gserviceaccount.com`). Địa chỉ email này không phải bí mật, cần cho bước sau.
5. **Play Console, Users and permissions, Invite user:** dán `client_email` vừa copy.
   - **App permissions:** thêm app `app.nilaza.mobile`.
   - **Account permissions:** bật **bốn quyền tối thiểu** theo tài liệu RevenueCat hiện hành:
     1. "View app information and download bulk reports (read-only)"
     2. "View financial data, orders, and cancellation survey responses"
     3. "Manage orders and subscriptions"
     4. "Manage store presence" (nằm trong nhóm Store presence)
   - Bấm **Invite user**. Nếu tài khoản đã được mời trước đó mà thiếu quyền, mở lại, bật thêm quyền thiếu rồi lưu.
   - Đây là danh sách của RevenueCat, **không phải của Google**; trang Google chưa đọc nên "tối thiểu theo Google" là **chưa xác nhận**. Không bật thêm quyền ngoài bốn quyền này.
6. **Tự dán khóa vào RevenueCat:** trong RevenueCat, Apps, chọn app Play Store, mục **Service Account Credentials JSON**, tải tệp JSON lên và lưu. Sau đó **xóa tệp JSON trên máy** (khóa vẫn còn trong Google Cloud, RevenueCat đã giữ bản của nó).
7. **Chờ.** Khóa mới có thể mất **tới 36 giờ** mới hợp lệ; trong lúc đó RevenueCat có thể báo "Invalid Play Store credentials" (503 hoặc 521). Bấm nhãn trạng thái dưới tệp đã tải lên để mở **Credentials Validation Details**, rồi **Check credentials** để thử lại. Mẹo của RevenueCat (không đảm bảo): trong Play Console, Monetize with Play, Products, đổi mô tả một sản phẩm, lưu, rồi đổi lại.

### 3.3. Nhập sản phẩm (dùng đúng mã)

Cách nhận diện sản phẩm Google Play trong RevenueCat (tài liệu RevenueCat): **`<mã_gói_đăng_ký>:<mã_base_plan>`**. Nilaza dùng:

| Gói | Mã nhập vào RevenueCat | Giá (Owner) |
|---|---|---|
| Tháng | `nilaza_premium:monthly` | 99.000 ₫ |
| Năm | `nilaza_premium:annual` | 799.000 ₫ |

1. **Nên nhập sau khi base plan đã Kích hoạt** (RevenueCat khuyên kích hoạt base plan trong Play Console trước khi thiết lập ở RevenueCat; trang tài liệu không nói rõ sản phẩm Draft có import được không: **chưa xác nhận**). Xem phần 4, câu hỏi 1 về thời điểm kích hoạt.
2. Trong RevenueCat, **Product catalog, Products**: hoặc bấm **+ New, Import Products** (RevenueCat liệt kê sản phẩm từ Play, cách khuyên dùng khi đã kết nối xong), hoặc **+ New product** và nhập tay đúng từng ký tự, chọn cửa hàng Google Play.
3. Nếu nhập tay thì mã gói đăng ký là `nilaza_premium`, base plan là `monthly` rồi `annual`, đúng như trong Play Console.

### 3.4. Quyền (entitlement) `premium`

1. **Product catalog, tab Entitlements, + New entitlement.** Identifier: **`premium`** (đúng chữ thường, không dấu cách). Hàm webhook chỉ chấp nhận đúng tên này; sai tên thì mọi sự kiện bị bỏ qua với lý do `not_premium_entitlement`.
2. Mở entitlement `premium`, bấm **Attach**, gắn **cả hai** sản phẩm `nilaza_premium:monthly` và `nilaza_premium:annual`.

### 3.5. Offering `default` và hai package

1. Tab **Offerings, + New.** Identifier: **`default`**, mô tả tùy ý. **Identifier không sửa được sau khi lưu.** Lưu.
2. Mở offering vừa tạo, **+ Add package**, hai lần:
   - Package **`$rc_monthly`** (chọn trong danh sách thả xuống theo thời hạn "Monthly"), gắn sản phẩm `nilaza_premium:monthly`.
   - Package **`$rc_annual`** (chọn "Annual"), gắn sản phẩm `nilaza_premium:annual`.
   - Tài liệu RevenueCat không in tên `$rc_monthly` / `$rc_annual`; danh sách thả xuống theo thời hạn thì có. Nếu tên hiện ra khác, báo lại: app còn tìm theo loại gói (MONTHLY/ANNUAL) nên vẫn chạy được, nhưng cần xem lại.
3. Đánh dấu offering này là **Default Offering** (app đọc offering "current", tức Default). Nếu không đánh dấu, app báo "sản phẩm không có".

### 3.6. Nối thông báo thời gian thực của Google (RTDN, nên làm)

Không bắt buộc cho đăng ký mua qua app, nhưng RevenueCat **khuyên mạnh** để nhận hoàn tiền, đổi gói và gia hạn nhanh hơn.

1. Google Cloud Console: bật Pub/Sub trong **cùng project** với tài khoản dịch vụ ở bước 3.2.
2. RevenueCat, Project, **Google Play App Settings**: chọn topic có sẵn hoặc để RevenueCat tạo, bấm **Connect to Google**, copy mã topic.
3. Play Console, **Monetize with Play, Monetization setup**: dán mã topic vào ô **Topic name**; ở **Notification content** chọn "Subscriptions, voided purchases, and all one-time products"; lưu.
4. Bấm **Send test notification** trong Play Console. Về RevenueCat, nhãn **Last received** có giờ mới là đạt. Nếu không đạt: cấp cho `google-play-developer-notifications@system.gserviceaccount.com` vai trò **Pub/Sub Publisher** trên topic.
5. Tùy chọn "Track new purchases from server-to-server notifications": **để tắt** (app đã báo mọi lần mua qua SDK; RevenueCat nói bật lên có thể làm thiếu thuộc tính khách hàng).

### 3.7. Lấy khóa SDK công khai và đặt vào EAS (Owner tự nhập)

1. RevenueCat: **Project Settings, API keys, App specific keys** (hoặc Apps, chọn app, cài đặt): copy **Public SDK key** của app Google Play. Theo Owner, khóa này bắt đầu bằng `goog_`; tiền tố này **chưa được xác nhận** trong tài liệu RevenueCat (chỉ dùng tên giữ chỗ `public_google_api_key`).
2. Expo (EAS), trang **Environment variables** của dự án: tạo biến **`EXPO_PUBLIC_REVENUECAT_ANDROID_KEY`**, giá trị là khóa vừa copy, môi trường **`preview`** (vì hồ sơ `play-internal` trong `eas.json` dùng môi trường `preview`), mức hiển thị **Plain text** (khóa này vốn công khai, bị nhúng vào app). Không chọn Secret: Expo chỉ nói rõ rằng biến phía client ở Expo Hosting phải là plain text hoặc sensitive; với bản dựng EAS tài liệu không nêu rõ (**chưa xác nhận**), nên chọn Plain text cho chắc. Dùng trang web; lệnh CLI chính xác (`env:set` hay `env:create`) **chưa xác nhận**.
3. **Không** đặt khóa bí mật (bắt đầu bằng `sk_`), bí mật webhook hay khóa Supabase service-role vào bất kỳ biến `EXPO_PUBLIC_*` nào: chúng bị nhúng vào app. Kiểm tra cấu hình của repo (phần 3.11) sẽ báo nếu thấy.
4. Để thử với license tester, thêm biến **`EXPO_PUBLIC_BILLING_TEST`** = `true` ở cùng môi trường `preview`. Biến này chỉ để hiện màn mua trong bản thử; **bản production không được đặt**.
5. Biến EXPO_PUBLIC_* được ghép vào app **lúc dựng**: đổi biến thì phải dựng lại AAB.

### 3.8. Cấu hình webhook RevenueCat về Supabase Singapore

Thông tin của hàm (đọc từ mã, `supabase/functions/revenuecat-webhook/`):

- **URL:** `https://etfajmrwyywokgafzxsb.supabase.co/functions/v1/revenuecat-webhook` (mã dự án Singapore `etfajmrwyywokgafzxsb` ghi trong `docs/`; hàm không có JWT, tự kiểm khóa chung).
- **Tên bí mật trên Supabase:** `REVENUECAT_WEBHOOK_AUTH` (đã đặt 16/11). Giá trị phải **dài từ 32 ký tự**. Cần giữ đúng một giá trị ở hai nơi: Supabase và ô header của RevenueCat.
- Hàm so sánh **nguyên văn** giá trị header `Authorization` với bí mật. Vì vậy dán đúng chuỗi, **không thêm chữ `Bearer`**, không khoảng trắng hay xuống dòng ở đầu/cuối.

Các bước:

1. RevenueCat, menu **Integrations, Webhooks, Add new configuration.**
2. Đặt tên (ví dụ `Nilaza Supabase Singapore`). Dán **URL** ở trên.
3. Ô giá trị header Authorization (tên nhãn chính xác: **chưa xác nhận**; tài liệu chỉ nói "authorization header value"): **Owner tự dán** giá trị bí mật. Giá trị đang có là nội dung tệp `D:\nilaza_clean_staging\revenuecat-webhook-secret.txt` (một dòng). Mở tệp bằng Notepad, copy đúng chuỗi, dán, rồi **xóa tệp** sau khi xong (đúng như ghi chú 16/11 trong `PLAN.md`). Nếu muốn đổi sang giá trị mới, Owner tự đặt lại bí mật trên Supabase và dán giá trị mới vào RevenueCat; **việc đặt bí mật cần Owner tự làm hoặc duyệt riêng**.
4. **Environment:** lúc thử chọn **cả hai** (sandbox và production), vì license tester sinh sự kiện SANDBOX. **App filter:** chọn app Google Play của Nilaza. **Event filter:** để mặc định (tất cả).
5. **Webhook status: Active**, lưu.
6. Bấm gửi sự kiện thử từ trang webhook (tên nút: **chưa xác nhận**; tài liệu nói có thể gửi sự kiện thử từ bảng điều khiển). Kết quả đúng: trả **200**, hàm trả `ignored / test_event`, **không ghi gì** vào dữ liệu. Nếu thấy **401**: giá trị header khác bí mật. Nếu **503 `not_configured`**: bí mật trên Supabase thiếu hoặc ngắn hơn 32 ký tự.
7. RevenueCat gọi lại **tối đa 5 lần** (khoảng 2,5 / 5 / 10 / 20 / 40 phút) khi hàm trả khác 200, và bỏ nếu hàm không trả lời trong 60 giây. Từ trang webhook có nút **Retry** gửi lại từng sự kiện.
8. Hàm trả 200 cho các sự kiện nó bỏ qua có chủ đích: người dùng ẩn danh, quyền khác `premium`, loại sự kiện không dùng, `TRANSFER`, sự kiện cũ hơn.

### 3.9. Khóa bí mật REST cho "Xóa tài khoản" (Lô K4)

Hàm `account-delete` gọi `DELETE https://api.revenuecat.com/v1/subscribers/{mã người dùng}` bằng một **khóa bí mật** của RevenueCat để xóa hồ sơ khách khi họ xóa tài khoản Nilaza.

1. RevenueCat: **API keys, tạo secret API key** (nhãn nút và phiên bản V1/V2: **chưa xác nhận**; RevenueCat chỉ nói khóa bí mật làm được các việc nhạy cảm như xóa khách hàng, chỉ Admin của project tạo được, chỉ để trên máy chủ). Khóa này **không** được vào app hay `EXPO_PUBLIC_*`.
2. Đặt thành bí mật `REVENUECAT_API_KEY` trên Supabase Singapore và deploy lại `account-delete`. **Hai việc này cần Owner duyệt riêng/ tự làm; agent không đặt bí mật.**
3. Theo `PLAN.md`, việc này cần xong **trước khi** deploy trang web có chữ "đã xóa", nếu không trang nói "đã xóa" khi hồ sơ RevenueCat chưa xóa.
4. Xóa hồ sơ khách ở RevenueCat **không hủy gói Google Play** và không gỡ giao dịch khỏi tài khoản Google (RevenueCat nói giao dịch có thể quay lại ở lần khôi phục sau). Màn Xóa tài khoản đã ghi rõ điều này.

### 3.10. Thử bằng license tester và bản dựng thử

Điều kiện (theo tài liệu Google và RevenueCat): có một bản AAB **đã ký, tải lên Play** ở kênh thử nghiệm (Google khuyên **Internal testing**; RevenueCat dùng closed testing), người thử đã **nhận lời mời tham gia thử nghiệm** (mở liên kết opt-in bằng đúng tài khoản Google đó; không opt-in thì "sản phẩm không tải được"), và tài khoản đó nằm trong danh sách license tester.

1. Play Console, **Manage account, Play apps settings, Monetization settings, License testing**: thêm email Google của người thử (danh sách email tối đa 2.000 địa chỉ hoặc Google Group), **Save changes**. Tài khoản chủ Play Console luôn là license tester.
2. Dựng AAB có billing (lô K5), tải lên kênh thử nghiệm, thêm người thử vào danh sách người thử của kênh đó và gửi họ liên kết opt-in. Sau khi phát hành lên kênh thử nghiệm có thể mất **vài giờ** để người thử thấy bản.
3. Đảm bảo **base plan đã Active** ở Play Console (Draft thì **không bán** được; xem phần 4).
4. Trên máy thử: chỉ đăng nhập **một** tài khoản Google (tài khoản license tester), máy có khóa màn hình (không có PIN thì đăng ký có thể báo lỗi mơ hồ, theo RevenueCat), mở app Nilaza bản vừa cài từ Play, đăng nhập tài khoản Nilaza, vào Tôi, "Gói Premium & lượt dùng", bấm mua. Chọn phương thức thanh toán thử **"Test card, always approves"**; khung mua có thông báo "test purchase". Không bị tính tiền thật.
5. Đăng ký thử gia hạn rất nhanh: gói tháng gia hạn **5 phút**, gói năm **30 phút**, tối đa 6 lần; grace period 5 phút; account hold 10 phút (Google, 05/12/2026). Dùng để kiểm hết hạn, gia hạn, thanh toán hỏng.
6. Kiểm trên RevenueCat: bật **View Sandbox Data**, thấy khách `<mã người dùng Nilaza>`, quyền `premium` đang bật; trang webhook có sự kiện `INITIAL_PURCHASE` với trạng thái 200.
7. Kiểm trên Supabase: dòng `subscriptions` có quyền `premium`, `status=active`. **Đây là một câu SELECT; cần Owner duyệt từng lần chạy SQL** (agent chạy theo lệnh duyệt, hoặc Owner xem trong Table Editor).
8. Thử lại một lần mua: phải **hoàn tiền và thu hồi** đơn trong Play Console (Orders) trước (RevenueCat), RTDN giúp RevenueCat thấy việc thu hồi nhanh.
9. Một lần mua thử không thể thay cho kiểm bằng tài khoản **không** phải license tester; Google khuyên thử cả hai (không dựa vào thời hạn gia hạn rút ngắn).

### 3.11. Kiểm tra cấu hình trước khi dựng (lệnh cho máy dựng)

Từ thư mục gốc repo:

```text
npm run mobile:release:config:check
npm run mobile:release:config:check -- --billing
npm run mobile:release:config:check -- --billing --production
```

- Lệnh đầu chạy trong CI: kiểm `app.json` (quyền BILLING) và `eas.json` (hồ sơ `play-internal` dạng AAB, loại `store`).
- `--billing` dùng cho máy phải **dựng bản có billing**: đòi biến `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY` có mặt và bắt đầu bằng `goog_`. Có thể thay bằng `NILAZA_REQUIRE_BILLING_ENV=1`.
- `--production` thêm: báo lỗi nếu `EXPO_PUBLIC_BILLING_TEST=true`.
- Luôn báo lỗi nếu một biến `EXPO_PUBLIC_*` mang giá trị giống bí mật (`sk_`, `sb_secret_`) hoặc có tên giống bí mật (SECRET, SERVICE_ROLE, PRIVATE, WEBHOOK). **Chỉ in tên biến, không bao giờ in giá trị.**
- **Giới hạn:** với dựng trên đám mây EAS, biến nằm ở máy chủ Expo, lệnh này không nhìn thấy. Khi đó dùng bước 3.7 và đọc nhật ký bản dựng để chắc biến đã vào đúng môi trường; chưa có kiểm tự động cho trường hợp này.

## 4. Phụ thuộc và thứ tự bắt buộc

1. **Tài khoản dịch vụ Google hợp lệ (tới 36 giờ)** là điều kiện để RevenueCat đọc được sản phẩm và đơn hàng. Làm đầu tiên.
2. **Sản phẩm, quyền, offering** (3.3 đến 3.5) phải xong trước khi có khóa SDK dùng được: app đọc offering "current".
3. **Khóa SDK trong EAS (3.7)** phải có **trước khi dựng AAB**; đổi sau thì phải dựng lại.
4. **AAB có billing đã tải lên Play** là điều kiện để thử mua thật; Google chặn thư viện thanh toán với app chưa ký và chưa tải lên, trừ license tester sideload (Google, 05/12/2026). Ứng dụng ở trạng thái nháp hoặc chỉ ở kênh nội bộ bị **giới hạn chi tiêu** (số giao dịch/ngày, giá trị mỗi đơn, tổng/ngày); cần mức cao hơn thì phát hành lên kênh thử nghiệm kín/mở/production.
5. **Webhook** (3.8) nên xong và thử TEST trước khi thử mua, để sự kiện mua đầu tiên không bị mất (có Retry nhưng chỉ khi đã bật trước).
6. **Kích hoạt base plan trong Play Console:**
   - Yêu cầu của Owner: chỉ kích hoạt **sau** khi bản dựng đã kiểm.
   - Nhưng **Draft thì không bán được** (Google; RevenueCat khuyên kích hoạt trước khi thiết lập ở RevenueCat), nên không thể thử mua với base plan Draft. Hai điều này mâu thuẫn nếu hiểu "đã kiểm" là "đã thử mua".
   - **Đề xuất (cần Owner chốt, câu hỏi 1 ở phần 7):** kích hoạt ngay sau khi AAB billing đã lên kênh thử nghiệm và **trước** khi thử mua; ứng dụng chưa lên production nên chỉ người trong danh sách thử nghiệm mới tới được. Cách ly này mình suy ra từ cách kênh thử nghiệm hoạt động, **chưa xác nhận bằng tài liệu Google**. Nếu Owner muốn chắc hơn, kích hoạt chỉ khi bản dựng đã qua bước kiểm cấu hình (3.11) và webhook TEST đã đạt.
   - Hủy kích hoạt base plan sau khi đã có người đăng ký ảnh hưởng thế nào: **chưa xác nhận**.
7. **Hồ sơ Data safety** và trang Xóa tài khoản phải khớp với việc có bán gói trước khi lên production (tài liệu `PLAY_DATA_SAFETY_BILLING_2026-11-16.vi.md`).

## 5. Rủi ro và việc cần Owner duyệt riêng

### 5.1. Rủi ro

| Rủi ro | Giải thích | Cách giảm |
|---|---|---|
| **`premiumOnSale`** | Hiện `false`, và chế độ `all_premium` làm **mọi tài khoản đăng nhập là Premium** trong closed test. Mua thử vì vậy **không đổi gì trên màn hình**; chỉ thấy ở dòng `subscriptions` và RevenueCat. Bật `premiumOnSale=true` trước khi mọi thứ ở 3.1 đến 3.10 đạt sẽ hiện màn mua mà không bán được. | Không bật ở lô này. Bật ở K9 với duyệt riêng. Bản thử dùng `EXPO_PUBLIC_BILLING_TEST=true`. |
| **Sự kiện SANDBOX ghi vào dữ liệu thật** | License tester sinh sự kiện SANDBOX; hàm webhook **vẫn áp** chúng (trừ khi bí mật hàm `REVENUECAT_IGNORE_SANDBOX=true`, hiện chưa đặt) vì chỉ có một dự án Supabase Singapore. | Khi bật bán thật, chọn Environment "production" ở webhook (hoặc đặt `REVENUECAT_IGNORE_SANDBOX=true`, việc đặt bí mật cần duyệt) và dọn dòng thử. |
| **Hoàn tiền** | Handler xử lý `CANCELLATION` thành `canceled` và giữ quyền tới ngày hết kỳ nếu còn ở tương lai (`PLAN.md`: "hoặc hoàn tiền"). RevenueCat gửi hoàn tiền thế nào và `expiration_at_ms` lúc đó là gì: **chưa xác nhận** từ tài liệu đã đọc. Nếu hoàn tiền không đưa ngày hết hạn về quá khứ, khách được hoàn tiền vẫn giữ quyền tới hết kỳ. | Thử hoàn tiền thật trong K6 (Orders) và đọc dòng `subscriptions` + bảng sự kiện; nếu sai, mở lô sửa handler (đổi hợp đồng backend, cần duyệt riêng). RTDN bật để nhận việc thu hồi nhanh. |
| **Khôi phục giao dịch** | App có nút **Khôi phục giao dịch mua** và luôn `logIn` bằng mã Supabase trước khi mua/khôi phục. Webhook bỏ qua sự kiện `TRANSFER` ("chưa áp"). Nếu một tài khoản Google dùng cho hai tài khoản Nilaza, cài đặt "restore behavior" của RevenueCat quyết định quyền chuyển cho ai: tài liệu chưa đọc, **chưa xác nhận**. Mã lỗi `belongsToOtherUser` đã được app bắt thành "tài khoản khác". | Thử đủ ba ca ở K6: khôi phục cùng tài khoản; khôi phục trên máy mới; hai tài khoản Nilaza cùng một Google. Ghi kết quả, chưa chốt chính sách "chuyển hay không" khi chưa thấy. |
| **Gói bị nhận trễ vài giây** | Theo `PLAN.md`: app có thể hiện Premium vài giây trước khi server ghi nhận (AI vẫn do server kiểm). | Chấp nhận ở lô này; theo dõi ở K6. |
| **Chính sách xóa tài khoản** | Xóa tài khoản không hủy gói Google Play (đã ghi trên màn Xóa tài khoản và trang web). Nếu `REVENUECAT_API_KEY` chưa đặt, bước xóa hồ sơ RevenueCat bị bỏ qua. Nhật ký `revenuecat_webhook_events` giữ mã người dùng sau khi xóa; hạn 90 ngày Owner chốt 02/12 (`PLAY_DATA_SAFETY_BILLING`); việc máy chủ tự xóa sau 90 ngày cần chắc đã triển khai: **chưa kiểm hôm nay**. | Làm K4 trước khi bán; Play yêu cầu đường xóa đúng như đã khai. |
| **Khóa JSON Google lọt ra ngoài** | Đây là khóa bí mật; ai có nó đọc được dữ liệu đơn hàng. | Chỉ tải lên RevenueCat, xóa bản trên máy; nếu nghi lộ, vào Google Cloud xóa khóa và tạo khóa mới. |
| **Chờ 36 giờ** | Khóa Google mới có thể báo lỗi tới 36 giờ. | Làm 3.2 sớm; đừng vội kết luận "hỏng". |
| **Biến EAS sai môi trường** | `play-internal` đọc môi trường `preview`; đặt nhầm ở `production` thì AAB thử không có khóa. PLAN dòng 79 nhắc "EAS production" cho ba biến cũ: Owner kiểm các biến hiện có đang ở môi trường nào. | Đặt khóa RevenueCat ở môi trường dùng cho hồ sơ định dựng; `--billing` kiểm trên máy dựng cục bộ. |
| **Giá và gói** | Giá do Play Console quyết (99.000 ₫ / 799.000 ₫); app lấy chuỗi giá từ Google Play, không tự viết cứng. | Đổi giá chỉ ở Play Console. |

### 5.2. Việc cần Owner duyệt riêng từng lần (CLAUDE.md)

- Đặt hoặc đọc bí mật: `REVENUECAT_WEBHOOK_AUTH`, `REVENUECAT_API_KEY`, `REVENUECAT_IGNORE_SANDBOX`; tạo/lưu khóa JSON Google và khóa bí mật RevenueCat.
- Deploy Edge Function (`account-delete`, và `revenuecat-webhook` nếu sau này sửa); chạy SQL (kể cả `SELECT` đối chiếu).
- Đổi cài đặt RevenueCat, Play Console, Google Cloud, EAS, Supabase; tạo tài khoản/dịch vụ/khóa.
- Dựng AAB trên EAS và phát hành lên bất kỳ kênh nào; kích hoạt base plan.
- Bật `premiumOnSale`; gộp `main`.

## 6. Nguồn đã đọc (ngày truy cập 05/12/2026)

- RevenueCat, tạo thông tin xác thực dịch vụ Google Play (API cần bật, vai trò, bốn quyền Play Console, 36 giờ): <https://www.revenuecat.com/docs/service-credentials/creating-play-service-credentials>
- RevenueCat, sản phẩm Android (mã `<subscription_id>:<base-plan-id>`): <https://www.revenuecat.com/docs/getting-started/entitlements/android-products>
- RevenueCat, thêm sản phẩm (Import Products, + New product): <https://www.revenuecat.com/docs/offerings/products-overview>
- RevenueCat, quyền (Product catalog, Entitlements, Attach): <https://www.revenuecat.com/docs/getting-started/entitlements>
- RevenueCat, offering và package: <https://www.revenuecat.com/docs/offerings/overview>
- RevenueCat, thêm app vào project: <https://www.revenuecat.com/docs/projects/connect-a-store>
- RevenueCat, webhook (Integrations, Webhooks; thử lại 5 lần; 200): <https://www.revenuecat.com/docs/integrations/webhooks>
- RevenueCat, thông báo máy chủ Google (RTDN): <https://www.revenuecat.com/docs/platform-resources/server-notifications/google-server-notifications>
- RevenueCat, khóa API (khóa công khai và khóa bí mật): <https://www.revenuecat.com/docs/projects/authentication>
- RevenueCat, cấu hình SDK (Project Settings, API keys): <https://www.revenuecat.com/docs/getting-started/configuring-sdk>
- RevenueCat, thử trên Google Play (license tester, opt-in, thời gian gia hạn thử): <https://www.revenuecat.com/docs/test-and-launch/sandbox/google-play-store>
- Google, kiểm thử Play Billing (license tester, thẻ thử, thời gian gia hạn, giới hạn chi tiêu ứng dụng chưa phát hành): <https://developer.android.com/google/play/billing/test>
- Google, license tester trong Play Console: <https://support.google.com/googleplay/android-developer/answer/6062777>
- Google, tạo gói đăng ký và base plan: <https://support.google.com/googleplay/android-developer/answer/140504>
- Expo, biến môi trường EAS: <https://docs.expo.dev/eas/environment-variables/>

**Không xác nhận được** (tài liệu không nói hoặc trang không truy cập được): tên chính xác ô header và nút gửi thử trong webhook; tên nút thêm app Google Play; tiền tố `goog_` của khóa công khai; sản phẩm Draft có import được vào RevenueCat không; quyền "tối thiểu" theo riêng Google; cách RevenueCat gửi sự kiện hoàn tiền; cài đặt restore behavior; lệnh CLI `eas env`; quyền chính xác của khóa bí mật cho việc xóa khách hàng; tác động của việc hủy kích hoạt base plan khi đã có người đăng ký. Trang RevenueCat `.../google-play-store-notifications` trả lỗi 404; thay bằng trang thông báo máy chủ ở trên.

## 7. Câu hỏi cần Owner quyết

1. **Thời điểm kích hoạt base plan:** theo đề xuất (kích hoạt sau khi AAB lên kênh thử nghiệm và trước khi thử mua) hay giữ Draft tới khi "đã kiểm"? Draft thì không thử mua được.
2. **Kênh thử:** thử bằng Internal testing (Google khuyên, có giới hạn chi tiêu cho app chưa phát hành) hay Closed testing (RevenueCat dùng, không giới hạn như vậy, nhưng cần tuyển người thử)?
3. **Webhook môi trường:** đồng ý để "cả hai" lúc thử và chuyển sang "production" ở K9?
4. **Khôi phục khi một Google dùng hai tài khoản Nilaza:** muốn chuyển quyền hay giữ ở tài khoản đầu? (Quyết sau khi thấy kết quả thử.)
