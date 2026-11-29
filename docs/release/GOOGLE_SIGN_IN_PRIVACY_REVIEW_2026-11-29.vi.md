# Đăng nhập Google: rà Chính sách riêng tư và mẫu An toàn dữ liệu (29/11/2026)

Đây là bản **đề xuất** để Owner xét. Agent chưa sửa trang Chính sách riêng tư trên web và không mở Play Console. Agent không phải luật sư; trước khi phát hành, nên nhờ người có chuyên môn pháp lý đọc lại.

## 1. Khi đăng nhập Google, Nilaza nhận được gì (đã kiểm trong code và tài liệu, chưa thử trên máy thật)

- App xin Google đúng ba phạm vi cơ bản: `openid`, `email`, `profile`. Không xin quyền Drive, Gmail, danh bạ hay lịch.
- Google trả cho app một **mã ID** (ID token). App gửi mã này cho Supabase (máy chủ đăng nhập của Nilaza). Supabase kiểm mã rồi lưu vào hồ sơ đăng nhập:
  - mã người dùng Google (một dãy số, gọi là `sub`);
  - email và việc email đó đã được Google xác nhận;
  - tên hiển thị;
  - đường dẫn ảnh đại diện Google (chỉ là **đường dẫn**; Nilaza không tải ảnh về, app hiện cũng không hiển thị ảnh này).
- Nilaza **không đăng gì lên Google** và không đọc gì khác từ tài khoản Google. Mã ID chỉ dùng một lần để đăng nhập; app không lưu nó.
- Cùng email đã xác nhận thì Supabase gộp vào tài khoản Nilaza đã có (xem hướng dẫn cài đặt, bước 4).

## 2. Chính sách riêng tư: cần thêm một mục

Trang `apps/web/src/content/legal/vi/privacy.md` (và bản `en`) **hiện chưa có mục nào về đăng nhập và tài khoản**, kể cả đăng nhập bằng email. Đề xuất thêm mục sau, ngay trước mục "Dữ liệu nhạy cảm". Sửa trang web là thay đổi nội dung công khai, nên cần Owner duyệt câu chữ trước.

> **Tài khoản và đăng nhập**
>
> Bạn có thể tạo tài khoản bằng email và mật khẩu, hoặc (trên Android) bằng tài khoản Google. Việc đăng nhập do Supabase xử lý thay cho Nilaza.
>
> - **Đăng nhập bằng email:** chúng tôi lưu email, tên bạn nhập và thời điểm bạn xác nhận mình từ 18 tuổi. Mật khẩu được Supabase lưu ở dạng đã mã hóa một chiều; Nilaza không đọc được mật khẩu.
> - **Đăng nhập bằng Google:** Google chỉ chia sẻ với Nilaza tên, email và đường dẫn ảnh đại diện của tài khoản Google bạn chọn, cùng một mã định danh của tài khoản đó. Nilaza không đăng gì lên Google và không truy cập Gmail, Drive, danh bạ hay dữ liệu Google khác. Nếu email Google trùng với email của một tài khoản Nilaza đã xác nhận, hai cách đăng nhập dùng chung một tài khoản.
> - Tài khoản tạo bằng Google không có mật khẩu Nilaza. Bạn có thể đặt mật khẩu qua "Quên mật khẩu?" để đăng nhập bằng email.
> - Bạn có thể gỡ quyền của Nilaza trong phần cài đặt tài khoản Google bất cứ lúc nào. Việc này không xóa tài khoản Nilaza; muốn xóa, xem [Xóa tài khoản và dữ liệu](/vi/account-deletion).

Bản tiếng Anh tương ứng:

> **Account and sign-in**
>
> You can create an account with an email and password or, on Android, with your Google account. Sign-in is handled by Supabase on Nilaza's behalf.
>
> - **Email sign-in:** we store your email, the name you enter and when you confirmed you are 18 or older. Supabase stores your password one-way hashed; Nilaza cannot read it.
> - **Google sign-in:** Google shares with Nilaza only the name, email and profile picture link of the Google account you pick, plus an identifier for that account. Nilaza does not post to Google and does not access your Gmail, Drive, contacts or other Google data. If your Google email matches a confirmed Nilaza account, both sign-in methods use the same account.
> - An account created with Google has no Nilaza password. You can set one through "Forgot password?" to sign in with email.
> - You can remove Nilaza's access in your Google account settings at any time. This does not delete your Nilaza account; to delete it, see [Account and data deletion](/en/account-deletion).

Hai điểm cần Owner xác nhận trước khi dùng câu chữ trên:

1. Câu "mật khẩu được lưu ở dạng mã hóa một chiều" đúng với cách Supabase làm theo tài liệu của họ. Agent **chưa kiểm** cấu hình riêng của dự án Singapore.
2. Câu "thời điểm bạn xác nhận mình từ 18 tuổi": code lưu mốc này cho tài khoản email (`adult_confirmed_at`). Kế hoạch là lưu thêm cho tài khoản Google khi đăng nhập lần đầu, vì dòng chữ cuối màn Đăng nhập đã ghi "Tiếp tục nghĩa là bạn từ 18 tuổi".

Trang **Xóa tài khoản** không cần sửa: cách gửi email "từ chính địa chỉ email bạn dùng để đăng nhập Nilaza" vẫn đúng với Gmail.

## 3. Mẫu An toàn dữ liệu trên Play Console

So với bản đang khai (ghi trong `PLAY_DATA_SAFETY_BILLING_2026-11-16.vi.md`), đăng nhập Google **có thể không cần sửa gì**. Owner kiểm ba dòng sau trên Play Console:

| Loại dữ liệu | Cần có | Ghi chú |
|---|---|---|
| Thông tin cá nhân → **Địa chỉ email** | Thu thập; bắt buộc khi có tài khoản; mục đích Quản lý tài khoản, Chức năng ứng dụng | Tài khoản email đã cần dòng này. Nếu đã khai thì giữ nguyên. |
| Thông tin cá nhân → **Tên** | Thu thập; mục đích Quản lý tài khoản | Nếu chưa khai: tài khoản email đã có ô tên, Google cũng gửi tên. Nên khai. |
| Thông tin cá nhân → **Mã người dùng** (User IDs) | Thu thập; bắt buộc khi có tài khoản | Mã người dùng Google lưu trong hồ sơ đăng nhập thuộc loại này. Bản khai Premium đã có dòng này. |

- **Ảnh đại diện:** Nilaza chỉ giữ **đường dẫn** do Google gửi kèm, không nhận hay lưu ảnh, và app không hiển thị. Theo cách hiểu của agent, dòng "Ảnh" (Photos) không cần khai. **Đây là cách hiểu, chưa phải kết luận pháp lý: Owner quyết.**
- **Chia sẻ:** Supabase xử lý đăng nhập thay Nilaza, tức là **nhà cung cấp dịch vụ**. Theo định nghĩa của Google, việc này không tính là chia sẻ. Google là nơi người dùng tự chọn để đăng nhập, Nilaza không gửi dữ liệu cho Google. Câu "Không chia sẻ dữ liệu với bên thứ ba" vẫn đúng.
- Nguồn Google, mẫu An toàn dữ liệu: <https://support.google.com/googleplay/android-developer/answer/10787469> (đối chiếu 29/11/2026).

## 4. Việc Owner cần làm

1. Duyệt (hoặc sửa) câu chữ mục "Tài khoản và đăng nhập" ở phần 2. Sau khi Owner duyệt, agent mới sửa trang web, trong một PR riêng hoặc gộp vào PR đăng nhập Google, tùy Owner chọn.
2. Mở Play Console → An toàn dữ liệu, kiểm ba dòng ở phần 3. Chỉ bấm Lưu hoặc Gửi khi thật sự cần sửa.
3. Ở bước 1 của hướng dẫn cài đặt, dán đúng đường dẫn Chính sách riêng tư vào màn xin đồng ý của Google.
