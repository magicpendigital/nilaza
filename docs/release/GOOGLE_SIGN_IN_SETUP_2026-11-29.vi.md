# Bật đăng nhập Google cho Nilaza Android: các bước Owner tự làm (29/11/2026)

Tài liệu này dành cho **Owner tự thao tác**. Agent không đăng nhập Google Cloud, Supabase, EAS hay Play Console, không nhập, không đọc và không ghi khóa bí mật.

Code app (nhánh `claude/google-sign-in-53e1f9`) đã có sẵn chỗ để đăng nhập Google. Nút **"Tiếp tục với Google"** chỉ hiện khi đủ cả ba điều kiện sau:

1. app chạy trên Android;
2. bản build có mã Web client ID (biến `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`);
3. bản build có thư viện đăng nhập Google, tức là bản build EAS **mới**. Expo Go không có thư viện này.

Thiếu một trong ba điều kiện thì nút bị ẩn. Đăng nhập bằng email vẫn chạy như cũ.

Nguồn đã đối chiếu ngày 29/11/2026. Giao diện các trang này có thể đổi tên menu; nếu thấy khác, cứ tìm theo **tên mục** ghi dưới đây.

- React Native Google Sign-In, cài đặt Android và cấu hình Google Cloud: <https://react-native-google-signin.github.io/docs/setting-up/get-config-file>, <https://react-native-google-signin.github.io/docs/setting-up/expo>
- Supabase, đăng nhập với Google (phần React Native và mã ID): <https://supabase.com/docs/guides/auth/social-login/auth-google>
- Supabase, gộp danh tính (cùng email thì cùng tài khoản): <https://supabase.com/docs/guides/auth/auth-identity-linking>
- Google, hướng dẫn thương hiệu nút đăng nhập: <https://developers.google.com/identity/branding-guidelines>

## Tóm tắt thứ tự

| # | Việc | Nơi làm | Có bí mật? | Cần Owner duyệt riêng? |
|---|---|---|---|---|
| 1 | Màn xin đồng ý (OAuth consent screen / Branding) | Google Cloud | Không | Có (cài đặt dịch vụ) |
| 2 | Tạo **Web client**: lấy Client ID và Client secret | Google Cloud | **Có**: Client secret | Có |
| 3 | Tạo **Android client** cho từng mã SHA-1 | Google Cloud | Không | Có |
| 4 | Bật Google trong Supabase Singapore, dán Client ID và Client secret | Supabase | **Có** | Có |
| 5 | Đặt `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` trên EAS | EAS | Không (mã công khai) | Có |
| 6 | Build EAS mới, cài lên máy thử | EAS / Play Console | Không | Có |

Bước 1 đến 4 làm được **trước** khi code được gộp vào `main`. Bước 6 chỉ làm sau khi code đã gộp (hoặc build từ nhánh nếu Owner muốn thử sớm).

## Bước 1. Màn xin đồng ý của Google

Google Cloud Console → chọn đúng dự án của Nilaza (hoặc tạo dự án mới tên "Nilaza") → **Google Auth Platform** (tên cũ: APIs & Services → OAuth consent screen).

- **Branding**: tên ứng dụng `Nilaza`, email hỗ trợ của Owner, logo Nilaza (không bắt buộc), trang chủ, đường dẫn Chính sách riêng tư và Điều khoản (đúng URL đang khai trên Play Console).
- **Audience**: chọn **External**. Khi còn "Testing", chỉ những Gmail có trong danh sách người thử mới đăng nhập được. Muốn mọi người dùng được thì bấm **Publish app** (chuyển sang "In production").
- **Data access** (phạm vi): chỉ cần `openid`, `email`, `profile`. Đây là ba phạm vi cơ bản. Theo tài liệu Google, chúng không cần Google thẩm định riêng; Google có thể vẫn kiểm tra thương hiệu (tên, logo) trước khi màn xin đồng ý hiện tên Nilaza.

## Bước 2. Web client (dùng cho Supabase)

**Clients** (tên cũ: Credentials) → **Create client** → loại **Web application** → tên gợi ý `Nilaza Supabase`.

- **Authorized redirect URIs**: thêm `https://<mã dự án Supabase Singapore>.supabase.co/auth/v1/callback`. Cách app đăng nhập lần này không đi qua địa chỉ đó, nhưng Supabase khuyên thêm vào. Có nó thì sau này bật đăng nhập Google trên web cũng không phải sửa lại.
- Bấm **Create**. Google hiện **Client ID** (đuôi `.apps.googleusercontent.com`) và **Client secret**.
  - **Client ID**: là mã công khai. Dùng ở bước 4 và bước 5.
  - **Client secret**: là **bí mật**. Chỉ dán vào Supabase ở bước 4. Không gửi qua chat, không dán vào repo hay tài liệu.

## Bước 3. Android client (một cái cho mỗi mã SHA-1)

Google chỉ cho app Android đăng nhập khi **tên gói** và **dấu vân tay SHA-1** của chứng chỉ ký khớp với một Android client. Nilaza cần hai cái, có thể thêm cái thứ ba:

| Android client | Tên gói | SHA-1 lấy ở đâu | Dùng cho |
|---|---|---|---|
| `Nilaza Android (Play)` | `app.nilaza.mobile` | Play Console → ứng dụng Nilaza → **Test and release → App integrity → App signing** → mục **App signing key certificate** → dòng **SHA-1** | Bản tải từ Google Play, kể cả kênh thử nội bộ (internal testing) |
| `Nilaza Android (EAS upload)` | `app.nilaza.mobile` | Trong thư mục `apps/mobile`, chạy `eas credentials` → Android → hồ sơ build (ví dụ `production`) → dòng **SHA1 Fingerprint** của keystore. Hoặc trên Play Console cùng trang trên, mục **Upload key certificate** | Bản APK/AAB cài thẳng từ EAS, không qua Play |
| (không bắt buộc) `Nilaza Android (dev)` | `app.nilaza.mobile` | Keystore debug của bản dev build | Chỉ khi chạy bản dev build trên máy |

Cách tạo: **Clients → Create client → Android** → nhập tên gói `app.nilaza.mobile` và SHA-1 → **Create**. Android client **không có** Client secret. Không cần dán mã của nó vào app hay Supabase.

Thường gặp: nếu bấm "Tiếp tục với Google" mà app báo lỗi cấu hình (mã `DEVELOPER_ERROR`), nghĩa là SHA-1 của bản đang cài chưa có Android client tương ứng. Kiểm lại bản đó được ký bằng khóa nào.

### Đã kiểm chứng 02/12/2026: SHA-1 trên trang App signing có thể không phải khóa Play dùng thật

Bản 0.1.3 (versionCode 12) tải từ kênh thử nội bộ trên điện thoại Android 13 báo "Chưa đăng nhập được bằng Google". Nguyên nhân: Play ký bản giao cho máy bằng khóa có SHA-1 `26:26:1D:D0:71:A1:DD:39:EA:E7:B2:81:50:93:FB:1A:63:F5:58:D5`, **khác** khóa `46:45:43:5E…E3:8B` đã lấy từ trang App signing. Sau khi thêm Android client thứ ba cho khóa 26:26 thì đăng nhập chạy được.

Các Android client hiện có trong dự án Google Cloud `nilaza1993`:

| Android client | SHA-1 | Ghi chú |
|---|---|---|
| `Nilaza Android (Play)` | `46:45:43:5E…E3:8B` | Lấy từ App signing key certificate (khóa cổ điển) |
| `Nilaza Android (EAS upload)` | `FC:07:4F:C4…F1:CE` | Khóa upload của EAS |
| `Nilaza Android (Play 26:26 SDK<=36)` | `26:26:1D:D0:71:A1:DD:39:EA:E7:B2:81:50:93:FB:1A:63:F5:58:D5` | Khóa Play thật sự dùng cho Android 7–16 (SDK 24–36); **bắt buộc** |

Cách đọc SHA-1 thật của bản đang cài (không cần mật khẩu hay khóa):

1. Cắm điện thoại, bật gỡ lỗi USB. Chạy `adb shell pm path app.nilaza.mobile` để lấy đường dẫn `base.apk`, rồi `adb pull <đường dẫn> base.apk`.
2. Chạy `apksigner verify --print-certs --min-sdk-version 24 --max-sdk-version 36 base.apk` (trong `Android/Sdk/build-tools/<phiên bản>`). Đọc dòng `V3.0 Signer: certificate SHA-1 digest`.
3. Phải giới hạn `--max-sdk-version 36`. Bản Play còn có chữ ký lai hậu lượng tử (post-quantum, v3.2) cho Android 17+ (SDK 37+); apksigner hiện chưa đọc được loại này nên báo `DOES NOT VERIFY` nếu không giới hạn.

**Chưa kiểm chứng:** máy Android 17 trở lên (dùng chữ ký hậu lượng tử) có cần thêm Android client riêng hay không.

## Bước 4. Bật Google trong Supabase (dự án Singapore)

Supabase Dashboard → dự án Singapore → **Authentication → Sign In / Providers → Google** → bật **Enable Sign in with Google**.

- **Client IDs**: dán **Web client ID** ở bước 2. Nếu ô cho nhập nhiều mã (cách nhau bằng dấu phẩy), **Web client ID phải đứng đầu**.
- **Client Secret (for OAuth)**: dán **Client secret** ở bước 2.
- **Skip nonce checks**: để **tắt**. App không gửi nonce nên Supabase không kiểm nonce; không cần bật.
- **Allow users without an email**: để **tắt**.
- Bấm **Save**.

Cũng trong **Authentication**, nên kiểm (chỉ xem, không cần đổi):

- **Gộp tài khoản theo email** (Supabase tự làm): khi một người đã có tài khoản Nilaza bằng email `a@gmail.com` (đã xác nhận email) rồi bấm "Tiếp tục với Google" bằng đúng Gmail `a@gmail.com`, Supabase đưa họ vào **cùng tài khoản cũ**. Nhật ký, lá số, Premium vẫn còn. Nếu Gmail khác email cũ thì Supabase tạo **tài khoản mới, trống**.
- Tài khoản tạo bằng Google **không có mật khẩu**. Muốn đăng nhập bằng email trên máy không có Google, người dùng bấm "Quên mật khẩu?" để đặt mật khẩu qua email. Việc này **chưa được thử thật** trên Supabase Singapore; nên thử một lần ở bước 6.

## Bước 5. Đặt mã Web client cho bản build (EAS)

expo.dev → dự án Nilaza → **Environment variables** → thêm biến:

- Tên: `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`
- Giá trị: **Web client ID** ở bước 2 (không phải Client secret, không phải mã Android client)
- Môi trường: các môi trường dùng để build bản thử và bản phát hành (ví dụ `preview` và `production`)
- Mức hiển thị: **Plain text** là được, vì mã này nằm trong app và ai cũng đọc được; nó không phải bí mật.

## Bước 6. Build mới và thử trên điện thoại

Chỉ làm khi code đã nằm trên `main` (hoặc Owner duyệt build thử từ nhánh). Build EAS mới, phát hành lên kênh thử nội bộ của Play hoặc cài APK trực tiếp, rồi thử theo danh sách dưới. Đến nay **chưa ca nào được thử trên điện thoại thật**.

1. Màn Đăng nhập có nút "Tiếp tục với Google" dưới form email, đúng khung trên canvas.
2. Bấm nút → hộp chọn tài khoản Google hiện ra → chọn Gmail → vào app, đã đăng nhập.
3. Bấm nút rồi đóng hộp chọn (bấm ra ngoài hoặc nút Back) → quay lại màn đăng nhập, không báo lỗi đỏ.
4. Bật chế độ máy bay rồi bấm nút → dòng báo lỗi mạng hiện ngay dưới nút Google, chữ đã gõ trong ô email vẫn còn.
5. Tài khoản email cũ, đăng nhập Google bằng **cùng** Gmail → thấy lại Nhật ký và dữ liệu cũ.
6. Gmail **khác** → tài khoản mới, trống. Đăng xuất, đăng nhập lại bằng email cũ → dữ liệu cũ vẫn còn.
7. Khách đã rút lá Tarot hôm nay rồi đăng nhập bằng Google → thẻ "lá bài hôm nay" vẫn hiện trên Trang chủ và lưu được.
8. Tài khoản tạo bằng Google → đăng xuất → "Quên mật khẩu?" bằng Gmail đó → nhận email đặt mật khẩu → đăng nhập bằng email và mật khẩu mới.
9. Tôi → Tài khoản → Xóa tài khoản với tài khoản Google → xóa xong; đăng nhập Google lại thì là tài khoản mới, trống.
10. Khi đang mở Google: nút hiện vòng xoay và "Đang mở Google…", form email mờ đi và không bấm được.
11. Màn Tạo tài khoản: chưa tick ô 18+ mà bấm Google → dòng nhắc 18+ hiện dưới nút Google, hộp chọn Google không mở.
12. Cỡ chữ hệ thống lớn nhất: màn vẫn cuộn được, không chữ nào bị cắt.

Ghi chú kỹ thuật (chưa kiểm chứng trên bản build): app **không** thêm "config plugin" của thư viện vào `app.json`, vì trên Android thư viện tự nối vào bản build (autolinking) và không cần tệp `google-services.json`. Nếu bản build EAS mới không hiện nút Google dù đã đủ bước 1–5, báo agent kiểm lại điểm này.

## Hoàn tác

- Tắt Google trong Supabase (bước 4) → mọi lần bấm nút đều báo lỗi đăng nhập. Tài khoản đã tạo bằng Google vẫn còn và vẫn đặt mật khẩu qua email được.
- Muốn ẩn hẳn nút: xóa biến `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` trên EAS rồi build lại.
- Xóa Web client trên Google Cloud thì mọi lần đăng nhập Google đều hỏng ngay. Chỉ làm khi thật sự bỏ tính năng.
