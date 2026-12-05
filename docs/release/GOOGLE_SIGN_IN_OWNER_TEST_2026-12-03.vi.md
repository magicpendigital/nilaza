# Thử đăng nhập Google trên điện thoại: danh sách việc Owner làm (03/12/2026)

Tài liệu này dành cho **Owner tự thao tác trên điện thoại**. Agent không có điện thoại nào cắm vào máy tính lúc soạn tài liệu (03/12/2026), nên **chưa ca nào trong danh sách dưới đây được thử trên máy thật bởi agent**. Phần "Đã kiểm bằng đọc code" ở cuối nói rõ agent đã tự kiểm được gì.

> **Cập nhật 05/12/2026 — kết quả Owner đã báo:** Owner đã tự thử đăng nhập Google và các kịch bản đăng nhập trên điện thoại Android thật và nhận xét **"bước đầu thấy hoạt động tốt"**. Owner **chưa báo kết quả từng ca** (ĐẠT / KHÔNG ĐẠT theo mẫu dưới đây), nên tài liệu này **không ghi** ca nào đạt riêng lẻ. Agent vẫn chưa tự thử ca nào trên máy (lúc kiểm 05/12 không có điện thoại nào hiện trong `adb devices`). Muốn đóng từng ca: Owner trả lời theo mẫu "Cách báo kết quả". Bản cài trên máy là bản Play 0.1.3; `main` hiện đã có thêm thay đổi app (màu theo token, ba khối miễn phí kết quả Tarot, thẻ 115 khi bộ kiểm tra trên máy thấy dấu hiệu tự hại) **chưa nằm trên điện thoại**; bản dựng mới cần Owner duyệt EAS (`play-internal`) rồi tải lên Play.

Nguồn của 12 ca thử: bước 6 trong [GOOGLE_SIGN_IN_SETUP_2026-11-29.vi.md](GOOGLE_SIGN_IN_SETUP_2026-11-29.vi.md). Ca số 2 (đăng nhập thành công) Owner đã làm được ngày 02/12 trên Android 13, nên còn **11 ca**. (PLAN.md ghi "11 ca còn lại" mà không liệt kê; việc coi ca 2 là ca đã xong là suy luận của agent.)

## Trước khi bắt đầu

- Bản cài trên máy phải là bản **0.1.3, versionCode 12** (kênh Thử nghiệm nội bộ của Google Play, cài từ Play). **Đừng gỡ app và đừng cài đè bản APK khác**: bản từ Play và bản từ EAS ký bằng khóa khác nhau, cài đè có thể bị từ chối, còn gỡ app thì mất dữ liệu trên máy.
- Cần có: (1) một tài khoản Nilaza cũ tạo bằng email, mà email đó là Gmail (cho ca 5); (2) một Gmail **thứ hai**, chưa từng dùng với Nilaza (cho ca 6 và ca 8); (3) mạng ổn định; (4) chụp màn hình khi có gì lạ.
- Mật khẩu: **không gửi mật khẩu cho ai**, kể cả agent. Chỉ báo "đạt" hoặc "không đạt".

## Cách báo kết quả

Với mỗi ca, trả lời ngắn gọn theo mẫu:

- `Ca N: ĐẠT` nếu thấy đúng như cột "Phải thấy".
- `Ca N: KHÔNG ĐẠT` kèm **ảnh chụp màn hình** và một câu mô tả điều đã thấy (ví dụ: "hiện chữ đỏ 'Chưa đăng nhập được bằng Google'").
- `Ca N: BỎ QUA` nếu không làm được, kèm lý do (ví dụ: chưa có Gmail thứ hai).

Làm theo thứ tự dưới đây sẽ ít phải đăng xuất đăng nhập nhất.

## Danh sách việc (11 ca)

### Ca 1. Nút Google nằm đúng chỗ

- **Làm:** mở app, đăng xuất nếu đang đăng nhập (Tôi → Đăng xuất), bấm **Đăng nhập** ở màn chào.
- **Phải thấy:** từ trên xuống: ô Email, ô Mật khẩu, "Quên mật khẩu?", nút **Đăng nhập**, gạch chữ **hoặc**, rồi nút viền **Tiếp tục với Google** (có chữ G). Dưới cùng là "Chưa có tài khoản? Tạo tài khoản" và dòng "Xem trước nội dung, chưa cần đăng nhập".
- **Ghi chú:** bạn đã thấy nút này khi đăng nhập thành công 02/12; ca này chỉ cần nhìn lại bố cục so với bản thiết kế đã duyệt.

### Ca 3. Đóng hộp chọn tài khoản thì không báo lỗi

- **Làm:** ở màn Đăng nhập, bấm **Tiếp tục với Google**. Khi hộp chọn tài khoản Google hiện ra, **không chọn gì**: bấm ra ngoài hộp hoặc bấm nút Back của điện thoại.
- **Phải thấy:** quay lại màn Đăng nhập, **không có chữ đỏ** nào, nút Google bấm lại được ngay.

### Ca 10. Trạng thái "đang mở Google"

- **Làm:** bấm **Tiếp tục với Google** và nhìn nút ngay lúc bấm (rất nhanh, có thể lặp lại vài lần). Có thể bật lại ca 3 để quan sát.
- **Phải thấy:** nút đổi thành vòng xoay nhỏ và chữ **Đang mở Google…**; các ô Email, Mật khẩu mờ đi và không gõ được cho đến khi hộp chọn đóng.
- **Ghi chú:** nếu hộp chọn hiện quá nhanh nên không kịp nhìn, ghi "không kịp thấy", không cần coi là lỗi.

### Ca 11. Tạo tài khoản: chưa tích 18+ thì Google không mở

- **Làm:** ở màn Đăng nhập bấm **Tạo tài khoản**. **Không tích** ô "Tôi xác nhận mình từ 18 tuổi trở lên", bấm **Tiếp tục với Google**.
- **Phải thấy:** hộp chọn Google **không mở**; ngay dưới nút Google hiện dòng "Nilaza dành cho người từ 18 tuổi trở lên. Hãy xác nhận để tạo tài khoản." Sau khi tích ô 18+, dòng này biến mất và nút Google mở được hộp chọn (đóng hộp chọn bằng Back, đừng đăng nhập ở ca này).

### Ca 12. Chữ lớn nhất của hệ thống

- **Làm:** Cài đặt điện thoại → Hiển thị → Cỡ chữ (hoặc Kích thước phông chữ) → kéo lên **mức lớn nhất**. Mở lại app, vào màn Đăng nhập, rồi màn Tạo tài khoản.
- **Phải thấy:** màn vẫn **cuộn lên xuống được**, không chữ nào bị cắt cụt hoặc đè lên nhau, nút Google và nút Đăng nhập vẫn bấm được. Thử cả khi dòng lỗi (ca 11) đang hiện.
- **Xong thì:** trả cỡ chữ về mức cũ.

### Ca 4. Mất mạng khi bấm nút Google

- **Làm:** ở màn Đăng nhập, gõ vài chữ vào ô Email (ví dụ `thu@example.com`). Bật **chế độ máy bay**. Bấm **Tiếp tục với Google**. Nếu hộp chọn hiện ra thì chọn một tài khoản.
- **Phải thấy:** ngay dưới nút Google có dòng "Chưa kết nối được. Kiểm tra mạng rồi bấm lại nút Google nhé.", và chữ đã gõ ở ô Email **vẫn còn**.
- **Ghi chú:** Google có thể tự hiện một thông báo riêng của Google thay vì dòng của Nilaza. Nếu vậy, ghi lại bạn thấy chữ gì (chụp màn hình) và vẫn báo; đây là điều agent chưa biết trước. Tắt chế độ máy bay sau khi thử, rồi bấm lại nút Google: lần này phải mở được hộp chọn.

### Ca 5. Cùng Gmail với tài khoản email cũ: thấy lại dữ liệu cũ

- **Làm:** dùng tài khoản Nilaza cũ tạo bằng email, mà email đó là một Gmail (ví dụ `a@gmail.com`) **đã xác nhận email** và đã có Nhật ký hoặc dữ liệu. Đăng xuất. Đăng nhập bằng **Tiếp tục với Google**, chọn **đúng** `a@gmail.com`.
- **Phải thấy:** vào app, **Nhật ký, lá số, Premium (nếu có) vẫn còn** như trước, tức là cùng một tài khoản.
- **Nếu không đạt:** ghi lại là app báo lỗi hay vào một tài khoản trống. Đừng tạo thêm dữ liệu mới vào tài khoản trống đó.

### Ca 6. Gmail khác: tài khoản mới và trống; tài khoản cũ vẫn nguyên

- **Làm:** đăng xuất. Đăng nhập bằng **Tiếp tục với Google** với **Gmail thứ hai** (chưa từng dùng với Nilaza). Quan sát. Sau đó đăng xuất, đăng nhập lại bằng **email và mật khẩu** của tài khoản cũ ở ca 5.
- **Phải thấy:** với Gmail thứ hai: vào app như người mới, **không có dữ liệu cũ**. Với email cũ: dữ liệu cũ **vẫn còn đủ**.

### Ca 7. Lá Tarot khi chưa đăng nhập vẫn theo sang sau khi đăng nhập

- **Làm:** đăng xuất. Ở màn chào bấm **Xem trước nội dung, chưa cần đăng nhập**, rút **lá bài hôm nay** (Tarot) trong chế độ xem trước và ghi nhớ tên lá. Rồi quay lại, đăng nhập bằng **Tiếp tục với Google**. Làm **trong cùng một ngày** (giờ Việt Nam).
- **Phải thấy:** trên **Trang chủ** có thẻ **"LÁ ĐANG CHỜ BẠN"** / "Lá bạn đã rút khi chưa đăng nhập" ghi đúng tên lá đã rút. Bấm thẻ thì mở bài đọc đúng lá đó.
- **Ghi chú:** nếu lúc rút lá, màn hình báo lỗi mạng và hiện lá khác (lá tạm trên máy), thẻ sẽ không xuất hiện; khi đó thử lại khi mạng tốt hơn.

### Ca 8. Tài khoản tạo bằng Google: đặt mật khẩu qua "Quên mật khẩu?"

- **Làm:** đăng xuất. Ở màn Đăng nhập bấm **Quên mật khẩu?**, nhập **Gmail thứ hai** (tài khoản tạo bằng Google ở ca 6). Bấm gửi. Mở hộp thư Gmail đó, mở email từ Nilaza, bấm liên kết đặt mật khẩu và đặt một mật khẩu mới (mật khẩu này **chỉ nhập trên điện thoại**, không gửi cho ai). Sau đó đăng nhập bằng **email và mật khẩu mới**.
- **Phải thấy:** app báo "Hãy kiểm tra email để đặt lại mật khẩu"; email đến (kiểm cả mục Spam); liên kết mở lại app ở màn đặt mật khẩu; đặt xong thì đăng nhập bằng email chạy được.
- **Ghi chú:** đây là điều **chưa từng được thử thật** trên Supabase Singapore. Báo lại cả khi email đến chậm hoặc vào Spam.

### Ca 9. Xóa tài khoản Google: **chưa thử được, hãy bỏ qua**

Mục "Xóa tài khoản" trong Tôi → Tài khoản hiện **bị ẩn trong mọi bản app** (trong code có công tắc `accountDeleteLive = false`, ghi chú "bật sau khi Owner duyệt deploy account-delete và SQL"; PLAN.md cũng ghi `account-delete` cần đặt khóa RevenueCat và deploy lại trước). Vì vậy Owner không bấm được ca này trên bản hiện cài. **Đừng thử xóa tài khoản thật của bạn.** Khi nào Owner duyệt bật xóa tài khoản và có bản build mới, hãy thử bằng **Gmail thứ hai** (tài khoản thử, không phải tài khoản chính).

## Còn chưa kiểm (không nằm trong 12 ca)

- **Máy Android 17 trở lên:** bản Play có chữ ký hậu lượng tử dùng cho Android 17+; chưa biết có cần thêm Android client riêng trong Google Cloud hay không. Cần một máy Android 17+ để thử.
- Thử trên nhiều hãng máy, TalkBack (đọc màn hình) với nút Google.
- Chính sách riêng tư và An toàn dữ liệu cho đăng nhập Google: xem [GOOGLE_SIGN_IN_PRIVACY_REVIEW_2026-11-29.vi.md](GOOGLE_SIGN_IN_PRIVACY_REVIEW_2026-11-29.vi.md); chưa cập nhật trang web.

## Đã kiểm bằng đọc code và chạy kiểm thử tự động (03/12/2026, `main` fbb363b)

Chạy `npm --prefix apps/mobile test -- --silent src/auth`: **13 bộ kiểm, 101 kiểm thử, tất cả đạt**. Đây là kiểm thử trên máy tính với phần giả lập, **không phải** thử trên điện thoại hay trên máy chủ Supabase thật.

| Điều kiểm | Cách kiểm | Tệp |
|---|---|---|
| Nút Google chỉ hiện khi là Android, có Web client ID và có thư viện Google | Đọc code + kiểm thử | `apps/mobile/src/auth/googleSignIn.ts`, `googleSignInModule.native.ts`; `__tests__/googleSignIn.test.ts` |
| Thứ tự trên màn: form email, "hoặc", nút Google, ở cả Đăng nhập và Tạo tài khoản | Kiểm thử bố cục | `apps/mobile/src/auth/AuthFlow.tsx`; `__tests__/AuthFlow.test.tsx` |
| Đóng hộp chọn thì quay về lặng lẽ, không lỗi (phía code) | Đọc code + kiểm thử | `googleSignIn.ts` (cancelled); `AuthFlow.test.tsx`, `googleSignIn.test.ts` |
| Nhãn "Đang mở Google…", form bị khóa khi chờ | Kiểm thử | `AuthFlow.test.tsx` |
| Lỗi mạng, Google Play chưa sẵn sàng, lỗi cấu hình được đổi thành câu dễ hiểu dưới nút Google, bấm lại được | Kiểm thử | `AuthFlow.test.tsx`, `googleSignIn.test.ts`, `googleAuth.test.ts` |
| Tạo tài khoản: chưa tích 18+ thì không mở Google, hiện dòng nhắc | Kiểm thử | `AuthFlow.test.tsx` |
| Mã ID Google gửi cho Supabase, không lưu, không ghi log; ghi mốc "từ 18 tuổi" nếu chưa có | Đọc code + kiểm thử | `supabaseAuth.ts` (`signInWithSupabaseGoogle`); `__tests__/supabaseAuth.test.ts` |
| Lá Tarot khi chưa đăng nhập được lưu ở khóa riêng, đăng nhập không xóa; Trang chủ tải lại sau khi đăng nhập | Đọc code + kiểm thử một phần | `features/tarot/guestDraw.ts`, `App.tsx` (đoạn `loadGuestDraw`); `guestDraw.test.ts`, `guestCarryCard.test.tsx` |
| Chữ lớn: nút và dòng chữ dùng chiều cao tối thiểu (không cố định), app không tắt cỡ chữ hệ thống ở màn này | Chỉ đọc code (chưa thử trên máy) | `AuthFlow.tsx` (kiểu `siGoogle`, `siPrimary`) |
| Xóa tài khoản đang bị ẩn bởi công tắc tắt | Đọc code | `apps/mobile/App.tsx` dòng 222 và 9393 |

**Agent không kiểm được bằng code:** Supabase gộp tài khoản cùng email (ca 5 và 6), email đặt mật khẩu cho tài khoản Google (ca 8), hộp chọn tài khoản thật của Google, hành vi khi mất mạng (ca 4), bố cục thật trên máy và chữ lớn (ca 1, 10, 12).
