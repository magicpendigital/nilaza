# Chuẩn bị AAB mới — hướng dẫn cho Owner (lô 1.3, 20/12/2026)

Tài liệu này **chỉ chuẩn bị**. Agent không đăng nhập EAS hay Play Console, không đọc giá trị biến, không dựng AAB, không tải lên Play. Mọi việc ghi «Owner» dưới đây cần bạn tự làm hoặc duyệt từng lần (EAS, Play, đặt biến, phát hành).

## 1. Tóm tắt

- **Vì sao cần AAB mới:** bản đang ở kênh thử nội bộ Play là 0.1.3, versionCode 12 (02/12). Từ đó đến nay `main` có thêm hơn 40 commit trong app (nút Xóa tài khoản, trang «Ai đọc được chuyện bạn kể», phòng chat v5, 6 Người dẫn mới, giao diện sáng, thẻ linh hoạt, mã thiết bị thông báo riêng…). App chưa có cập nhật qua mạng (không dùng `expo-updates`), nên mọi thay đổi chỉ tới điện thoại qua AAB mới.
- **Đã kiểm chứng (20/12, trên `main` = `d5f754b`):** `tsc --noEmit` sạch; Jest 176 bộ, **1700 test đạt**; `validate-mobile-release-config` đạt; manifest Android chỉ còn 4 quyền cần (INTERNET, POST_NOTIFICATIONS, VIBRATE, BILLING) và gỡ 3 quyền thừa; Google đã sign-in thử thật trên bản 12 (02–05/12).
- **Chưa kiểm chứng:** mọi thứ trên máy thật với bản mới (mục 6); các biến đang có trên EAS (agent không xem được); số versionCode kế tiếp trên EAS; việc Play nhận AAB mới.
- **Việc Owner cần làm, theo thứ tự:** (1) xem biến EAS môi trường `preview` — mục 3; (2) quyết 2 điều ở mục 7; (3) cập nhật máy: `git pull` rồi dựng AAB — mục 5; (4) đưa AAB lên kênh thử nội bộ Play; (5) thử máy thật theo mục 6 và gửi kết quả cho agent.

## 2. Đối chiếu `eas.json` ↔ `app.json` ↔ Play

| Mục | Giá trị trong repo | Khớp / ghi chú |
|---|---|---|
| Tên gói Android | `app.nilaza.mobile` (`app.json`) | Khớp Play Console (ứng dụng đã tạo 27/11). |
| Phiên bản hiển thị | `0.1.3` (`app.json`) và `versionName "0.1.3"` (`android/app/build.gradle`) | Khớp nhau (script kiểm đạt). Có thể giữ 0.1.3 hoặc nâng 0.1.4 — xem mục 7. |
| versionCode | `app.json` ghi `4`, `build.gradle` ghi `4` | **Không dùng khi dựng EAS**: `eas.json` đặt `appVersionSource: remote` + `autoIncrement: true`, EAS tự lấy số kế tiếp trên máy chủ EAS. Bản đã dựng là 8–12, nên bản mới dự kiến **13**. Số thật chỉ biết sau khi dựng. |
| Hồ sơ build | `play-internal`: `distribution: store`, `buildType: app-bundle` | Dựng ra **AAB**, đúng thứ Play yêu cầu. `development` và `preview` dựng APK — không dùng cho Play. |
| Môi trường biến EAS | `play-internal` dùng `environment: preview` | Biến phải có ở môi trường **preview** (không phải production). `production` là hồ sơ khác, chưa dùng. |
| Ký | EAS giữ khóa upload; Play ký lại bằng khóa App signing | Đã chạy được với bản 8–12. Không cần đổi gì. SHA-1 cho Google đăng nhập đã xử lý 02/12 ([hướng dẫn](../GOOGLE_SIGN_IN_SETUP_2026-11-29.vi.md)). |
| Quyền Android | `app.json` và `AndroidManifest.xml` cùng 4 quyền + gỡ 3 quyền thừa; `allowBackup=false` | Khớp, đã kiểm thủ công trong tệp (chưa kiểm manifest sau khi gộp của bản dựng thật). |
| SDK | Expo 54, React Native 0.81; Play từng báo SDK mục tiêu 36, API tối thiểu 24 (bản 8, 27/11) | Cấu hình không đổi từ bản 8; chưa kiểm lại số Play sẽ đọc từ AAB mới. |
| Thư viện native | Không thêm/bớt từ 29/11 (lần cuối thêm Google Sign-In) | Bản 12 đã gồm. Thay đổi từ đó đều là mã JavaScript, tài nguyên, văn bản. |

## 3. Biến EAS cần có (chỉ tên, không giá trị)

Vào expo.dev → dự án Nilaza → **Environment variables**, chọn môi trường **preview**. Hoặc trong thư mục `apps/mobile` chạy `eas env:list preview` (liệt kê tên; biến «Plain text» sẽ hiện luôn giá trị trên màn hình **của bạn** — đừng dán giá trị vào chat, chỉ báo «có / chưa có» từng tên; không thêm cờ `--include-sensitive`).

| Tên biến | Cần cho AAB này? | Dùng để | Ghi chú |
|---|---|---|---|
| `EXPO_PUBLIC_NILAZA_API_URL` | **Bắt buộc** | Địa chỉ máy chủ Nilaza | Thiếu thì app dừng ở màn cấu hình ("không lùi về tài khoản trên máy"). Trỏ tới backend Singapore. |
| `EXPO_PUBLIC_SUPABASE_URL` | **Bắt buộc** | Đăng nhập và dữ liệu | Phải là địa chỉ `https` của dự án Singapore. |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | **Bắt buộc** | Khóa công khai để app gọi Supabase | Là khóa công khai (không phải khóa dịch vụ). Tuyệt đối không dùng `service_role`. |
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` | Nên đặt | Nút «Tiếp tục với Google» | Thiếu thì nút Google ẩn, đăng nhập bằng email vẫn chạy. Mã công khai. |
| `EXPO_PUBLIC_SUPPORT_EMAIL` | Nên đặt | Địa chỉ hỗ trợ ghi trên trang «Ai đọc được chuyện bạn kể» (xóa dữ liệu qua email) | Thiếu thì trang dùng câu rút gọn không có địa chỉ. **Cần Owner chọn địa chỉ** (xem mục 7). |
| `EXPO_PUBLIC_NILAZA_HELP_URL` | Không cần | Trung tâm trợ giúp | Mặc định `https://nilaza.magicpendigital.com/{vi\|en}/help` đã dùng được. |
| `EXPO_PUBLIC_NILAZA_ADMIN_URL` | Không cần | Liên kết tới Admin | Để trống. |
| `EXPO_PUBLIC_NILAZA_RESPONSIVE_SHELL`, `EXPO_PUBLIC_NILAZA_GUEST_ENTRY` | Không cần | Công tắc giao diện | Mặc định **bật**; chỉ đặt `false` khi muốn tắt. Đừng đặt. |
| `EXPO_PUBLIC_NILAZA_ONLINE_REQUIRED` | Không cần | Ép chế độ trực tuyến | Bản dựng thật đã luôn yêu cầu trực tuyến; đừng đặt. |
| `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY`, `EXPO_PUBLIC_REVENUECAT_IOS_KEY` | **Để trống** | Mua Premium | Chưa bán Premium, chưa thử thanh toán đầu cuối; hàm máy chủ `REVENUECAT_API_KEY` cũng đang trống. Để trống thì app chạy bình thường, không có mua. |
| `EXPO_PUBLIC_BILLING_TEST` | **Để trống** | Hiện màn mua Premium cho người thử | Chỉ bật khi đã có khóa RevenueCat và quyết thử thanh toán. |
| `EXPO_PUBLIC_AI_TRACE_QA_CAPTURE` | **Không được đặt** | Chụp vết QA | Chỉ để QA nội bộ. |

Quy tắc đọc kết quả: bắt buộc thiếu 1 tên → **đừng dựng**, đặt đủ rồi mới dựng. Biến không nằm trong bảng mà thấy trên EAS → báo agent trước khi dựng.

## 4. Việc agent đã kiểm trước khi bạn dựng

Chạy 20/12/2026 trên `main` (`d5f754b`), trong môi trường cloud của agent:

| Kiểm tra | Kết quả |
|---|---|
| `npx tsc --noEmit` (apps/mobile) | Đạt, không lỗi |
| `npx jest` (apps/mobile) | 176 bộ, 1700 test, tất cả đạt |
| `node scripts/validate-mobile-release-config.mjs` | Đạt: 0.1.3, Android 4, iOS 4 (số này không ảnh hưởng EAS remote) |
| Đối chiếu quyền `AndroidManifest.xml` ↔ `app.json` | Khớp |
| `accountDeleteLive` | `true` trong mã: AAB mới sẽ có hàng «Xóa tài khoản» ở tab «Tôi», mục «Tài khoản» (chỉ hiện khi đã đăng nhập) |

**Chưa chạy được ở đây:** dựng thật (cần EAS), manifest sau khi gộp của bản dựng, chạy trên máy/giả lập Android.

## 5. Lệnh dựng (Owner chạy)

1. Lấy bản mới nhất: `git checkout main` rồi `git pull`. Ghi lại mã commit bằng `git rev-parse --short HEAD` (dùng để đối chiếu sau này).
2. Vào thư mục `apps/mobile`.
3. Dựng (đã dùng thành công cho bản 8, xem [PLAY_CONSOLE_SETUP](../PLAY_CONSOLE_SETUP_2026-11-27.vi.md)):

   macOS / Linux / Git Bash:

   ```bash
   EAS_NO_VCS=1 EAS_PROJECT_ROOT=../.. eas build -p android --profile play-internal --non-interactive --no-wait
   ```

   Windows PowerShell:

   ```powershell
   $env:EAS_NO_VCS = "1"; $env:EAS_PROJECT_ROOT = "../.."; eas build -p android --profile play-internal --non-interactive --no-wait
   ```

   `EAS_NO_VCS=1` bỏ thư mục `.git` khỏi gói nén tải lên (nhẹ hơn, từng đứt kết nối khi gói lớn). Lệnh không in ra mật khẩu hay khóa.
4. Theo dõi trên expo.dev → Builds. Khi xong, ghi lại: **mã build, versionCode, phiên bản, kích thước, sha256 của AAB** (tải về rồi chạy `sha256sum`/`Get-FileHash`) và gửi agent để cập nhật hồ sơ.
5. Play Console → ứng dụng Nilaza → **Thử nghiệm nội bộ** → Tạo bản phát hành → tải AAB lên → ghi chú phát hành (bản tiếng Việt, ngắn: «Thêm nút Xóa tài khoản, phòng chat mới, giao diện sáng, 6 Người dẫn mới…»; agent soạn nếu bạn muốn). Không cần chạm vào kênh Khép kín khi chưa thử xong.
6. **Đừng gỡ app đang cài và đừng cài đè bằng APK khác** khi thử Google: bản từ Play và bản từ EAS ký bằng khóa khác nhau (xem [GOOGLE_SIGN_IN_OWNER_TEST](../GOOGLE_SIGN_IN_OWNER_TEST_2026-12-03.vi.md)). Cập nhật qua Play.

## 6. Kịch bản thử trên máy thật

Dùng 1 điện thoại Android thật (nên Android 13 trở lên để thử xin quyền thông báo), cài bản mới **từ Play**. Ghi kết quả vào cột cuối (✅ / ❌ + ghi chú ngắn, chụp màn hình khi lỗi).

### A. Khởi động và đăng nhập
| # | Việc làm | Kết quả đúng | KQ |
|---|---|---|---|
| A1 | Mở app lần đầu | Màn khởi động rồi vào app, không màn trắng, không báo thiếu cấu hình | ☐ |
| A2 | Đăng nhập bằng email (tài khoản thử) | Vào được, thấy Nhật ký/dữ liệu cũ | ☐ |
| A3 | «Tiếp tục với Google» | Hộp chọn tài khoản hiện, vào được (SHA-1 đã xử lý 02/12) | ☐ |
| A4 | Máy bay + bấm Google | Báo lỗi mạng dưới nút Google, không treo | ☐ |

### B. Nút Back của Android
| # | Việc làm | Kết quả đúng | KQ |
|---|---|---|---|
| B1 | Ở Trang chủ bấm Back | Thoát app hoặc hỏi thoát theo thiết kế, không đứng yên | ☐ |
| B2 | Vào tab «Tôi» → một mục con (Gói của bạn, Thông báo khác, Cài đặt khác…) → Back | Quay về từng cấp, không văng ra ngoài app | ☐ |
| B3 | Đang rút Tarot / mở kết quả → Back | Về màn trước, không mất kết quả đã lưu | ☐ |
| B4 | Mở Chiêm tinh / Thần số học, vào màn con → Back | Quay về đúng màn, không nhảy cóc | ☐ |
| B5 | Mở hộp chọn/tờ phủ (sheet) → Back | Đóng hộp, chưa thoát màn bên dưới | ☐ |
| B6 | Khách (chưa đăng nhập, «Xem thử Nilaza») → Back | Quay lại đúng, không kẹt | ☐ |

### C. Chữ lớn
Cài đặt Android → Màn hình → Cỡ chữ: kéo lên mức **lớn nhất**; thử cả «Kích thước hiển thị» lớn.
| # | Màn | Kết quả đúng | KQ |
|---|---|---|---|
| C1 | Trang chủ, tab «Tôi» | Cuộn được, không chữ bị cắt, nút còn bấm được | ☐ |
| C2 | Đăng nhập / Tạo tài khoản | Đủ ô, nút Google không đè chữ | ☐ |
| C3 | Tarot kết quả, Chat (người dẫn) | Đọc được hết, ô nhập không che mất | ☐ |
| C4 | Thanh tab dưới | Nhãn vẫn đọc được hoặc ghi lại cách hiện | ☐ |

### D. TalkBack (trình đọc màn hình)
Cài đặt → Hỗ trợ tiếp cận → TalkBack bật. Vuốt qua các nút chính.
| # | Việc làm | Kết quả đúng | KQ |
|---|---|---|---|
| D1 | Trang chủ: vuốt từng mục | Đọc tên có nghĩa (không «nút», «không có nhãn») | ☐ |
| D2 | Đăng nhập: nút Google, nút Đăng nhập | Đọc đúng tên, bấm đúp mở được | ☐ |
| D3 | Rút một lá Tarot | Làm được hết, kết quả được đọc | ☐ |

### E. Nhắc buổi sáng (thông báo cục bộ)
| # | Việc làm | Kết quả đúng | KQ |
|---|---|---|---|
| E1 | Tôi → mục «Thông báo» → «Nhắc lá bài hôm nay» → bật | Android 13+ hiện hộp xin quyền; cho phép | ☐ |
| E2 | Đặt giờ nhắc cách hiện tại vài phút, khóa màn hình | Đúng giờ nhận thông báo, biểu tượng đúng (vàng) | ☐ |
| E3 | Chạm vào thông báo | Mở app đúng chỗ | ☐ |
| E4 | Tắt nhắc, chờ qua giờ | Không nhận nữa | ☐ |
| E5 | Từ chối quyền thông báo (thử lại bằng cài đặt hệ thống) | App báo rõ cần quyền, không lỗi | ☐ |

### F. Chọn ngày, giờ của hệ thống Android
| # | Việc làm | Kết quả đúng | KQ |
|---|---|---|---|
| F1 | Chiêm tinh hoặc Thần số học: nhập Ngày sinh (dương lịch) | Hộp chọn ngày của Android mở, chọn xong ô hiện đúng ngày | ☐ |
| F2 | Nhập Giờ sinh | Hộp chọn giờ mở, ô hiện đúng; «Tôi không biết giờ sinh» vẫn dùng được | ☐ |
| F3 | Chọn ngày tương lai / năm lạ | App báo ngày không hợp lệ, không văng | ☐ |
| F4 | Đổi ngôn ngữ/định dạng giờ 12–24 của máy rồi thử lại | Giờ sinh hiện đúng | ☐ |

### G. Bàn phím
| # | Việc làm | Kết quả đúng | KQ |
|---|---|---|---|
| G1 | Chat với một Người dẫn → chạm ô nhập | Bàn phím mở, **ô nhập không bị che**, tin cuối vẫn thấy | ☐ |
| G2 | Hội đồng, Oracle: nhập câu hỏi | Như G1 | ☐ |
| G3 | Màn Đăng nhập: điền email và mật khẩu | Cuộn được tới nút, không bị bàn phím che | ☐ |

### H. Tính năng mới từ bản 12 (chưa từng thử máy thật)
| # | Việc làm | Kết quả đúng | KQ |
|---|---|---|---|
| H1 | Tôi → «Riêng tư & dữ liệu» → «Ai đọc được chuyện bạn kể» | Trang mở được; có địa chỉ hỗ trợ nếu đã đặt `EXPO_PUBLIC_SUPPORT_EMAIL`, nếu chưa thì câu rút gọn. Câu «chưa có nút xóa tài khoản» sẽ **cần sửa** (xem mục 7) | ☐ |
| H2 | Dùng **tài khoản thử riêng**: Tôi → «Tài khoản» → «Xóa tài khoản» → gõ XÓA → xác nhận | Tài khoản bị xóa, quay về màn đăng nhập; không còn đăng nhập được bằng tài khoản đó. **Chỉ làm với tài khoản chỉ để thử.** | ☐ |
| H3 | Khách: «Xem thử Nilaza» → biểu tượng mắt | Trang riêng tư dành cho khách mở được | ☐ |
| H4 | Trang chủ: hàng «Dành cho bạn» | Hiện thẻ, cuộn ngang được | ☐ |
| H5 | Chat Người dẫn, Hội đồng, Oracle (phòng chat v5) | Gửi nhận được; chip AI + lý do, dòng giá, «Thử hỏi» điền sẵn hiện đúng; **Chia sẻ** ở Oracle bị ẩn (quyết CV) | ☐ |
| H6 | Giao diện sáng/tối (Tôi → «Giao diện») | Đổi được, mọi màn đọc rõ | ☐ |
| H7 | Danh sách Người dẫn | Có 6 người mới (Ines, Runa, Noa, Rowan, Zoe, Astrid), nhãn Premium đúng | ☐ |
| H8 | Màn «Gói của bạn» | Hiện đúng gói; **không có nút mua** (chưa bán Premium) | ☐ |
| H9 | Tắt Wi-Fi/4G rồi mở app | Báo ngoại tuyến rõ ràng; mở lại khi có mạng thì vào được | ☐ |

Gửi agent bảng kết quả (chụp màn hình các dòng ❌ càng tốt). Agent ghi vào `PLAN.md`, mở lô sửa lỗi và chuyển bạn dựng lại nếu cần.

## 7. Cần Owner quyết

1. **Số phiên bản.** Giữ `0.1.3` (chỉ versionCode đổi, ví dụ 13) hay nâng `0.1.4` cho người thử dễ phân biệt? Nâng cần agent sửa đồng bộ `app.json`, `build.gradle`, `ios.buildNumber` và qua một PR nhỏ **trước** khi bạn dựng. *Đề xuất: nâng lên 0.1.4* (bản mới khác bản 12 rất nhiều, dễ ghi chú phát hành).
2. **Địa chỉ email hỗ trợ** cho `EXPO_PUBLIC_SUPPORT_EMAIL` (địa chỉ thật bạn đọc thường xuyên; agent không ghi nó vào repo). Chưa quyết thì AAB ra không có địa chỉ.
3. **Câu «chưa có nút xóa tài khoản»** trên trang «Ai đọc được chuyện bạn kể» và khóa `c4.delete.server.*`: từ AAB này đã có nút, câu cũ sẽ nói sai. Cần một lô nội dung (qua `nilaza-content-review`, bạn duyệt chữ). *Đề xuất: làm lô này **trước khi dựng AAB**, để bản mới không chứa câu sai.* Nếu muốn dựng ngay, bản này vẫn dùng được nhưng ghi nhận là còn câu cũ.

## 8. Chưa kiểm chứng và rủi ro

- Giá trị và đủ/thiếu của biến trên EAS `preview`: chưa ai xác nhận (PLAN ghi «chưa xác nhận đủ biến»). Thiếu ba biến bắt buộc thì app báo cấu hình, không chạy.
- Số versionCode kế tiếp và việc Play nhận AAB mới: chỉ biết sau khi dựng và tải lên.
- Mọi hạng mục mục 6: chưa thử trên máy thật.
- `account-delete` v10 chưa thử xóa thật; khóa `REVENUECAT_API_KEY` để trống: với người đã mua Premium qua Google, hàm dừng thay vì xóa. Hiện chưa ai mua nên chưa gặp.
- Thanh toán Premium: chưa thử đầu cuối; **không bật `premiumOnSale` trước 14:00 UTC 21/12/2026** (24 giờ chờ sau SQL khóa ghi).
- Kích thước AAB và thời gian dựng: chưa biết cho bản mới (bản 8 là 134 MB, cài mới 88,9 MB).

## 9. Hoàn tác

- AAB mới không làm hỏng bản cũ: ở kênh nội bộ Play có thể **dừng bản phát hành** hoặc phát hành lại AAB cũ (bản cũ giữ trong Play Console) — Play không nhận hai AAB cùng versionCode và máy chỉ cập nhật lên mã cao hơn, nên «lùi» nghĩa là dựng lại từ mã nguồn cũ ra AAB mới có versionCode lớn hơn.
- Sai biến EAS: sửa biến rồi dựng lại; biến công khai nên không có rủi ro lộ khóa.
- Mọi việc ở lô này chỉ thêm tài liệu; không đổi mã app, SQL, hàm máy chủ hay cài đặt dịch vụ.
