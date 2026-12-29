# Hướng dẫn N0: thiết lập Firebase cho thông báo đẩy (Owner làm)

> Soạn 29/12/2026 cho Owner. Mục đích: để điện thoại Android nhận được **mã thông báo đẩy**; thiếu bước này nút «bật thông báo» luôn báo lỗi (lỗi E3 trên AAB 13). Mình **không đọc và không cần** bất kỳ khóa nào: hai tệp bạn tải về chỉ gửi thẳng cho Firebase/EAS, không dán vào chat, không đưa vào repo.
> Tham khảo tài liệu chính thức của Expo: <https://docs.expo.dev/push-notifications/fcm-credentials/> (mình đã đối chiếu các bước dưới đây với trang này 29/12; giao diện Firebase có thể đổi tên nút, nếu lệch hãy chụp màn hình gửi mình).

**Thông tin cần dùng:** tên gói Android của app là `app.nilaza.mobile` (đúng từng ký tự). Dự án Expo/EAS đã có sẵn.

## Bước 1. Tạo dự án Firebase
1. Mở <https://console.firebase.google.com> bằng **tài khoản Google do bạn làm chủ** (không dùng tài khoản dùng chung hay của người khác).
2. Bấm **Add project / Tạo dự án** → đặt tên, ví dụ `Nilaza`.
3. Google Analytics: **tắt** (không cần cho thông báo đẩy, đỡ thêm dữ liệu phải khai báo).
4. Bấm **Create project** và chờ xong.

## Bước 2. Thêm ứng dụng Android vào dự án
1. Trong dự án, bấm biểu tượng Android (**Add app → Android**).
2. Ô **Android package name**: gõ `app.nilaza.mobile`.
3. Tên gọi (nickname) tùy ý, ví dụ `Nilaza Android`. Bỏ qua ô SHA-1 (không cần cho thông báo đẩy).
4. Bấm **Register app**, rồi bấm **Download google-services.json**. Lưu tệp ở nơi bạn nhớ (ví dụ thư mục Tải xuống). Các bước còn lại của Firebase («Add Firebase SDK…») **bỏ qua**, bấm Next/Continue đến hết.
5. Tệp này chỉ chứa mã định danh công khai của ứng dụng, nhưng vẫn **đừng gửi qua chat**.

## Bước 3. Tạo khóa dịch vụ FCM (có quyền gửi thông báo)
1. Trong Firebase: bánh răng ⚙ cạnh **Project Overview** → **Project settings**.
2. Tab **Service accounts** → bấm **Generate new private key** → xác nhận. Một tệp `.json` được tải về.
3. Tệp này là **bí mật** (ai có nó gửi thông báo thay Nilaza được). Chỉ đưa nó thẳng cho Expo ở Bước 4. **Không dán vào chat, không gửi mail, không đưa vào repo, không lưu ở thư mục đồng bộ công khai.** Xong việc thì xóa bản tải về trên máy.
4. Kiểm tra **Cloud Messaging API (V1)** đang bật: tab **Cloud Messaging** trong Project settings, mục «Firebase Cloud Messaging API (V1)» phải ở trạng thái **Enabled**. Nếu đang Disabled, bấm bật.

## Bước 4. Đưa hai tệp lên Expo (EAS)
**4a. Khóa dịch vụ FCM (tệp ở Bước 3)** — để máy chủ của Expo gửi được thông báo:
1. Mở <https://expo.dev> → dự án Nilaza → **Credentials** (Thông tin xác thực).
2. Mục **Android** → chọn (hoặc **Add application identifier** rồi nhập) `app.nilaza.mobile`.
3. Tìm **Service credentials → FCM V1 service account key** → **Add a service account key** → tải tệp ở Bước 3 lên → **Save**.

**4b. Tệp `google-services.json` (Bước 2)** — để bản dựng AAB biết dự án Firebase:
1. Trong dự án Expo → **Environment variables** (Biến môi trường) → **Create variable**.
2. Tên biến: `GOOGLE_SERVICES_JSON`. Loại: **File** (tệp). Mức hiển thị: **Secret** hoặc **Sensitive** (đừng chọn Plain text).
3. Môi trường: chọn **preview** (đúng môi trường mà hồ sơ dựng `play-internal` đang dùng) và, nếu sau này dựng bản `production`, thêm cả **production**.
4. Tải `google-services.json` lên → lưu.

> Mình sẽ sửa cấu hình app (đợt N2/N3) để đọc biến `GOOGLE_SERVICES_JSON` này khi dựng. **Chưa dựng gì cho đến khi mình báo** và bạn duyệt; riêng việc lưu hai tệp ở đây chưa làm app thay đổi.

## Bước 5. Báo lại mình
Chỉ cần nhắn: **«Đã xong N0»** kèm:
- Ảnh chụp trang Credentials (che hết mọi chuỗi dài nếu có) cho thấy hàng «FCM V1 service account key» đã có;
- Ảnh chụp danh sách biến môi trường cho thấy **tên** `GOOGLE_SERVICES_JSON` (không chụp giá trị);
- Tên dự án Firebase bạn đã đặt.

**Không gửi:** chính hai tệp `.json`, mật khẩu, hay ảnh có chuỗi khóa dài.

## Việc cần lưu ý sau khi có Firebase (mình lo, báo bạn duyệt)
- Mã thiết bị đẩy là «mã định danh thiết bị»: **chính sách riêng tư và Data safety trên Google Play phải khai báo** việc thu thập này (mình cập nhật bản nháp ở `docs/legal/PRIVACY_DRAFT_2026-12.vi.md` khi vào N3; bạn duyệt chữ).
- Dịch vụ: Firebase Cloud Messaging và Expo Push là hai bên thứ ba; mình sẽ ghi vào danh sách đơn vị xử lý dữ liệu.

## Chưa kiểm chứng
- Mình chưa nhìn giao diện Firebase/Expo thật (không có tài khoản của bạn); tên nút có thể khác chút.
- Chưa thử gửi thông báo đẩy thật; việc đó làm ở N4 trên máy Android 16 của bạn.
