# Nâng ứng dụng Nilaza lên Expo 58, rồi đổi sang điều hướng gốc

Ngày khảo sát: 25/12/2026, trên `main` tại `c3a9068` (sau đó `main` nhận thêm #279–#281, chưa khảo sát lại). Khảo sát chỉ đọc kho mã; mọi thử nghiệm làm ở bản sao tạm. Đây là đề xuất, chưa có thay đổi nào trong dự án.

## 1. Tóm tắt cho Owner

**Kết luận: nên nâng, và nâng được.** Expo 58 là bản ổn định mới nhất (trên npm: 58.0.0 ngày 29/09/2026, 58.1.5 ngày 22/12/2026; trang công bố ghi 15/10/2026 theo tóm tắt tìm kiếm). Trên bản sao tạm, sau một số sửa nhỏ, phần mã JavaScript chạy qua toàn bộ 1.962 kiểm tra tự động, gồm các kiểm tra nút Back. Phần chưa thử được là dựng ứng dụng thật cho Android và iOS; rủi ro còn lại nằm ở đó.

**Được gì**
- Giữ đường lên App Store: theo Apple, từ tháng 4/2027 ứng dụng nộp lên phải dựng bằng bộ công cụ iOS 27. Expo 58 đã hỗ trợ; ở lại Expo 54 lâu sẽ bị chặn.
- Lỗi nút Back trên Android 16 mà Nilaza đang phải tự vá đã được sửa trong React Native 0.88.
- Có nền còn được cập nhật để đổi điều hướng trước khi làm lại giao diện ở Đợt 2.
- Người dùng sẽ không thấy tính năng mới từ riêng việc nâng cấp này.

**Rủi ro với bản Android đang thử kín**
- Gộp mã vào `main` không đổi bản người thử đang cài. Bản đó chỉ đổi khi Owner duyệt phát hành bản dựng mới.
- Thư mục Android của Nilaza có chỉnh sửa riêng nên phải ghép tay. Dựng lại tự động sẽ làm mất các chỉnh sửa đó (mục 5).
- Cần xem kỹ trên máy thật: nút Back, mép trên và dưới màn hình, bàn phím, thông báo, đăng nhập Google, mua Premium, chia sẻ ảnh, xuất dữ liệu cá nhân.
- iPhone phải chạy iOS 16.4 trở lên (hiện là 15.1).

**Mất bao lâu** (ước tính, chưa có số đo cho phần dựng thật)

| Phần | Agent làm | Chờ bên ngoài |
|---|---|---|
| Nâng Expo (PR 0 đến 3) | khoảng 2–4 giờ, nếu bản dựng Android không phát sinh lỗi lớn | CI mỗi PR (giới hạn hiện tại 25 phút), Owner duyệt gộp |
| Bản dựng nội bộ và thử máy | khoảng 30 phút chuẩn bị, cộng sửa lỗi nếu có | EAS dựng, Owner thử máy; nên dùng thử vài ngày trước khi đưa vào closed test |
| Điều hướng (N1 đến N5) | khoảng 4–8 giờ | mỗi bước một lần duyệt; thử máy sau N2 và N5 |

**Chỉ Owner làm được**
1. Duyệt gộp từng PR. Mỗi lần gộp vào `main` cũng tự triển khai lại Admin staging.
2. Duyệt mỗi lần dựng bằng EAS và mỗi lần phát hành lên Play hoặc TestFlight.
3. Thử bản nội bộ trên điện thoại Android 16, và trên iPhone khi tài khoản Apple được duyệt.
4. Chọn thời điểm đưa bản Expo 58 vào closed test. Đề xuất: không thay bản đang thử cho đến khi bản nội bộ đạt hết mục 7.
5. Tùy chọn: mở `dl.google.com` trong cài đặt mạng của môi trường làm việc, để agent tự dựng thử Android trước khi tốn lượt EAS.

**Đề xuất thứ tự:** thử TestFlight trên Expo 54 → nâng Expo 58 → bản nội bộ đạt → điều hướng → Đợt 2.

## 2. Đã kiểm chứng và chưa kiểm chứng

| Đã kiểm chứng trên bản sao tạm | Kết quả |
|---|---|
| Mốc hiện tại (Expo 54) | kiểu dữ liệu 0 lỗi; 195/195 bộ, 1.962/1.962 kiểm tra đạt |
| Cài Expo 58 với khóa phụ thuộc tạo mới | cài sạch bằng `npm ci` được; React, React Native và Expo mỗi thứ còn một bản |
| Kiểm tra tự động trên Expo 58, sau sửa ở mục 6 (PR 2) | 195/195 bộ, 1.962/1.962 đạt; gồm `appShell`, `backTargets`, `tarotHandoff` |
| Kiểu dữ liệu | 0 lỗi ở chế độ tương thích; 56 lỗi ở chế độ chặt mới |
| Đóng gói JavaScript | Android và web của ứng dụng đều đạt |
| Trang web giới thiệu (`apps/web`) với khóa mới | `web:check` 0 lỗi, `web:build` và 11 kiểm tra đạt, sau khi ghim `@astrojs/language-server` 2.16.16 |
| `validate-mobile-release-config`, `validate:data`, `validate:visual-assets` | đạt |

**Chưa kiểm chứng**
- Chưa dựng Android: phiên này bị chặn `dl.google.com` và `www.jitpack.io` nên không có Android SDK. Chưa dựng iOS: cần máy Mac hoặc EAS.
- Chưa chạy trên thiết bị nào. Kiểm tra tự động dùng mô-đun giả, không chứng minh nút Back của Android thật.
- `expo.dev` và `docs.expo.dev` bị chặn; dữ kiện Expo lấy từ GitHub, npm và tóm tắt tìm kiếm.
- Chưa thử cài React Navigation vào Nilaza. Chưa chạy hết các bộ kiểm tra của gói dùng chung và Admin với khóa phụ thuộc mới (mới chạy `astrology:core:test`: đạt).
- Phiên bản Xcode tối thiểu (26.4) chỉ thấy ở nguồn bên thứ ba. Yêu cầu Play về API 37 và về Billing Library trong 2027 chưa xác minh.

## 3. Phiên bản và các thay đổi thật sự chạm Nilaza

| Expo | React Native / React | Thay đổi chạm Nilaza |
|---|---|---|
| 54 (đang dùng) | 0.81.5 / 19.1.0 | mốc |
| 55 | 0.83 / 19.2 | Bắt buộc New Architecture: đã bật sẵn, chỉ bỏ trường `newArchEnabled` trong `app.json`. Gradle 9 |
| 56 | 0.85 / 19.2 | iOS tối thiểu 16.4; Hermes V1; bỏ `StyleSheet.absoluteFillObject`; bộ Jest tách sang `@react-native/jest-preset` |
| 57 | 0.86 / 19.2 | `expo prebuild` mặc định **xóa và tạo lại** `android/` |
| 58 | 0.88.2 / 19.3.0 | AGP 9; kiểu dữ liệu chặt; bỏ `backgroundColor` của `StatusBar`; `File.write()` thành bất đồng bộ; vòng đời scene trên iOS |

Expo 59 đang là beta, dự kiến ổn định đầu tháng 1/2027. Không chờ và không nhảy thẳng: bản này mới, và React Native 0.89 đổi mức Android mục tiêu lên 37.

**Vị trí phải sửa** (trong `apps/mobile/`)
- `absoluteFillObject` → `absoluteFill`: `App.tsx:11435`, `src/auth/AuthFlow.tsx:1022,1028`, `src/features/astrology/AstrologyChartStory.tsx:1393`.
- `src/themeContext.tsx:204`: bỏ `backgroundColor` của `StatusBar`.
- **`src/features/privacy/deliverExport.ts:29`: `file.write(json)` phải thành `await file.write(json)`.** Nếu bỏ sót, ứng dụng có thể chia sẻ tệp dữ liệu cá nhân rỗng hoặc dở dang. Công cụ kiểu dữ liệu không báo lỗi này.
- Jest: `jest.config.js` (đường dẫn cố định tới `node_modules`), `jest.bridge-setup.js` (số phiên bản cố định), `jest.setup.js`, và ba tệp kiểm tra giả lập `react-native` thiếu `Platform`.
- `setAccessibilityFocus` chỉ mới bị khuyến cáo bỏ: `BookQuoteScreen.tsx`, `NumerologyTime.tsx`. Chưa bắt buộc.

**Nền tảng**
- Android: tối thiểu 24, mục tiêu 36 (không đổi), biên dịch 37. Play yêu cầu mục tiêu 36 từ 31/8/2026: đã đạt.
- Hiển thị tràn mép: đã bắt buộc trên Android 15/16 với mục tiêu 36. Mẫu mới bật cho cả Android cũ hơn, nên cần xem lại lề.
- Back dự đoán (predictive back): React Navigation 7 chưa hỗ trợ và yêu cầu tắt. Đặt `android:enableOnBackInvokedCallback="false"` ở N1, rồi thử lại Back trên Android 16.
- iOS: EAS có ảnh dựng riêng cho Expo 58 với Xcode 27.1; ảnh mặc định là `auto`, `eas.json` không ghim bản nào.

## 4. Thư viện và plugin

Không thấy thư viện nào chặn việc nâng cấp ở mức cài đặt và JavaScript. Mức dựng gốc chưa kiểm chứng.

| Thư viện | Hiện tại → Expo 58 | Ghi chú |
|---|---|---|
| expo | 54 → ^58.1.5 | |
| expo-asset / font / clipboard / haptics | → ~58.0.21 / 58.0.12 / 58.0.4 / 58.0.8 | |
| expo-localization / sharing / splash-screen | → ~58.0.5 / 58.0.25 / 58.0.16 | |
| expo-notifications / dev-client / file-system | → ~58.1.12 / 58.0.23 / 58.0.18 | thông báo không chạy trong Expo Go |
| @expo/metro-runtime, babel-preset-expo, jest-expo | → ~58.0.19 / 58.0.32 / 58.0.18 | thêm `@react-native/jest-preset` 0.88.2 |
| react, react-dom, react-test-renderer / react-native | → 19.3.0 / 0.88.2 | |
| reanimated / worklets | 4.1 / 0.5 → 4.7.1 / 0.13.3 | dùng đúng bản Expo chọn, không lấy bản mới nhất |
| datetimepicker | 8.4.4 → 9.2.1 | tăng bản lớn; thử ô ngày và giờ sinh |
| view-shot | 4.0.3 → 6.1.1 | tăng hai bản lớn; thử ảnh chia sẻ |
| safe-area-context / svg / react-native-web | → ~5.11.1 / 15.16.0 / ~0.21.4 | |
| async-storage 2.2.0, @expo/vector-icons 15 | giữ | đúng bản Expo 58 chọn |
| google-signin 16.2.0 | giữ | khai báo hỗ trợ Expo từ 52 |
| react-native-share 12.3.1 | giữ, là bản mới nhất | cấu hình Gradle kiểu cũ: **điểm nghi ngờ số một với AGP 9** |
| react-native-purchases 10.16.0 | giữ | đã có xử lý AGP 9. Chưa lên 12.x vì bỏ CocoaPods |
| @testing-library/react-native 13.3.3, TypeScript 5.9 | giữ | |
| supabase-js, qrcode, phông Google | giữ | không phụ thuộc React Native |

Plugin trong `app.json` (expo-font, expo-asset, expo-notifications, expo-splash-screen, datetimepicker, expo-localization) đều có bản cho Expo 58.

**Khóa phụ thuộc:** `package-lock.json` đang giữ React Native 0.74.5 và React 18.2.0 thừa ở gốc. Giữ khóa cũ làm 10 bộ kiểm tra không tải được. Cách đã chạy đạt là tạo khóa mới và ghim react, react-dom, react-native bằng `overrides` ở gốc. Việc này đổi phiên bản của 487 trong 1.144 gói chung giữa hai khóa. Lần thử đầu làm hỏng `web:check` của trang web; thêm `@astrojs/language-server` 2.16.16 vào `overrides` thì đạt. Cách chỉ thay các gói mobile (đổi 85 gói) đã thử và không dùng được: các gói bị cài lồng nhau, Jest không tải được.

## 5. Thư mục `apps/mobile/android/`: ghép tay, không tạo lại

**Không chạy `expo prebuild` trong kho.** Các chỉnh sửa sẽ mất nếu tạo lại:
1. `MainActivity.kt`: nhánh xử lý Back cho Android 16 (`edb2660`, #264).
2. `AndroidManifest.xml`: gỡ quyền bộ nhớ và `SYSTEM_ALERT_WINDOW`, quyền BILLING, biểu tượng thông báo, tắt cập nhật từ xa, khóa màn hình dev, hướng màn hình, hai scheme `nilaza` và `app.nilaza.mobile`.
3. `app/build.gradle`: `root = file(projectRoot)`, định dạng `versionCode`/`versionName` mà `scripts/validate-mobile-release-config.mjs` đọc.
4. `styles.xml`, màu sáng/tối, biểu tượng đơn sắc, quy tắc proguard.

Một phần các mục này có thể được `app.json` và plugin tạo lại; chưa đối chiếu từng mục bằng một lần tạo thử.

**Phải đổi, đối chiếu mẫu Expo 58**

| Tệp | Thay đổi |
|---|---|
| `gradle/wrapper/*`, `gradlew*` | Gradle 8.14.3 → 9.4.1 |
| `build.gradle` | bỏ khối `ext` và kho Maven cũ; thêm `expo-root-project` |
| `settings.gradle` | dùng `expo-autolinking-settings`; bỏ `react-settings-plugin/` |
| `gradle.properties` | bỏ Jetifier; thêm `android.builtInKotlin=false`, `android.newDsl=false`, `edgeToEdgeEnabled=true`; **giữ thu gọn mã R8 tắt** |
| `app/build.gradle` | đường dẫn `hermes-compiler`; `proguard-android-optimize.txt`; bỏ hàm đọc phiên bản React Native |
| `MainApplication.kt` | viết lại theo `ExpoReactHostFactory` |
| `AndroidManifest.xml` | thêm `smallestScreenSize`, `assetsPaths` vào `configChanges` |
| `MainActivity.kt` | **giữ nguyên bản vá Back**; chỉ xét gỡ ở PR riêng sau khi thử Android 16 |

Kiểm lại `scripts/android-release-environment.ps1:51`: tên tác vụ CMake có thể đổi với Gradle 9.

## 6. Các PR nâng cấp

Áp dụng cho mọi PR: nhánh ngắn từ `origin/main` mới nhất; hồ sơ `docs/feature-plans/<tên>.json` và `npm run feature:preflight` trước khi sửa; cập nhật `PLAN.md`; CI xanh; Owner duyệt gộp. "Kiểm tra chuẩn" là `mobile:check`, toàn bộ Jest, các bước xác thực và hai bước đóng gói trong `mobile-quality.yml`.

### PR 0 — Dọn trước, vẫn ở Expo 54
- **Phạm vi:** bốn chỗ `absoluteFillObject` (viết thẳng bốn cạnh, vì kiểu dữ liệu của Expo 54 không cho trải `absoluteFill`); `await file.write(json)`; `Platform` trong ba tệp kiểm tra giả lập (`a2ui/__tests__/index`, `JournalComposer`, `TarotArtworkButton`); `jest.config.js` tìm thư viện bằng `require.resolve`.
- **Kiểm tra:** kiểm tra chuẩn; số kiểm tra không giảm. Thêm một kiểm tra chứng minh việc chia sẻ chờ ghi tệp xong.
- **Hoàn tác:** revert PR.

### PR 1 — CI biên dịch Android thật, vẫn ở Expo 54
- **Vì sao:** CI hiện chỉ đóng gói JavaScript, chưa bao giờ biên dịch Android. Không có bước này thì lỗi Gradle chỉ lộ ra ở EAS.
- **Phạm vi:** `.github/workflows/mobile-quality.yml` hoặc tệp workflow riêng: JDK 17, `assembleDebug` cho một kiến trúc, không ký, không dùng bí mật.
- **Kiểm tra:** tác vụ xanh trên Expo 54 để có mốc so sánh. Nếu thiếu `google-services.json` làm hỏng bản dựng, dùng tệp giả trong CI, không đưa tệp thật vào kho.
- **Hoàn tác:** gỡ tác vụ. Không ảnh hưởng ứng dụng.

### PR 2 — Nâng lên Expo 58
- **Cách nâng:** Expo khuyên nâng từng bản một để dễ tìm lỗi. Đề xuất đi thẳng 54 → 58 trong một PR vì bản thử JavaScript đã đạt. Nếu biên dịch Android lỗi mà không rõ nguyên nhân, đi lần lượt 55 → 56 → 57 → 58 trên chính nhánh đó; không gộp bản trung gian vào `main`.
- **Phạm vi:** `package.json` gốc (`overrides` cho react, react-dom, react-native, `@astrojs/language-server`), `package-lock.json`, `apps/mobile/package.json`, `app.json` (bỏ `newArchEnabled`), `tsconfig.json` (chế độ tương thích `react-native-legacy-deep-imports`), `themeContext.tsx`, `apps/mobile/android/**` theo mục 5, và bốn điểm Jest:
  - `jest.bridge-setup.js`: phiên bản 0.88.2;
  - thêm `@react-native/jest-preset`;
  - `resolver` của `react-native-worklets`;
  - giả lập `useReducedMotion` của `react-native-reanimated`.
- **Kiểm tra:** kiểm tra chuẩn; `npx expo install --check`; `npx expo-doctor`; tác vụ Android của PR 1; `web:check`, `web:build`, kiểm tra Admin và mọi gói dùng chung; so manifest đã gộp trước và sau (quyền, scheme, mức mục tiêu).
- **Dừng lại nếu:** `react-native-share` hoặc `react-native-purchases` không biên dịch với AGP 9. Khi đó báo Owner phương án thay, không tự nâng `purchases` lên 12.x.
- **Hoàn tác:** revert một PR, khôi phục cả khóa phụ thuộc lẫn `android/`.

### PR 3 — Kiểu dữ liệu chặt
- **Phạm vi:** 56 lỗi, phần lớn là kiểu `useRef`; sau đó bỏ chế độ tương thích. Không đổi hành vi.
- **Kiểm tra:** kiểm tra chuẩn. **Hoàn tác:** revert. Có thể làm sau bản nội bộ vì không chặn phát hành.

### Để sau, mỗi việc một PR riêng
Bật R8 (cần thử máy lại toàn bộ); gỡ bản vá `MainActivity`; chuyển `purchases` 12.x sang Swift Package Manager; thay `setAccessibilityFocus`.

## 7. Bản dựng nội bộ và điều kiện đưa vào closed test

Thực hiện sau PR 2, cần Owner duyệt riêng: EAS `preview` (APK) → Play nội bộ → closed test.

Danh sách thử trên Android 16, và nếu có thêm một máy Android 13 trở xuống:
- [ ] Cài đè lên bản cũ: vẫn đăng nhập, còn nhật ký và cài đặt.
- [ ] Back từ từng màn về đúng nơi; ở Trang chủ thì ra khỏi ứng dụng; mở lại rồi Back tiếp vẫn đúng.
- [ ] Nội dung không bị thanh trạng thái, thanh điều hướng hay bàn phím che; cả giao diện sáng và tối.
- [ ] Đăng nhập email và Google; liên kết từ email mở đúng ứng dụng.
- [ ] Nhận thông báo và chạm mở đúng màn.
- [ ] Ô ngày và giờ sinh; ảnh chia sẻ; xuất dữ liệu cá nhân ra tệp **có nội dung**.
- [ ] Màn Premium và khôi phục giao dịch (tài khoản thử).

**Nếu bản đã phát hành có lỗi:** Play không cho hạ phiên bản. Phải dựng lại từ commit trước PR 2 với `versionCode` cao hơn rồi phát hành. Ghi lại commit đó trước khi gộp PR 2.

iOS: dựng TestFlight bằng ảnh `sdk-58` khi tài khoản Apple sẵn sàng; kho chưa có `ios/`, EAS sẽ tự tạo.

## 8. Điều hướng: đề xuất React Navigation 7

**Chọn React Navigation 7.x bản ổn định** (`native` 7.5.5, `native-stack` 7.22.0, `bottom-tabs` 7.24.0; `react-native-screens` ~4.31.0). Đây chỉ là đề xuất.

| Tiêu chí | React Navigation 7 | Expo Router 58 |
|---|---|---|
| Hợp với `App.tsx` 12.573 dòng | bọc ứng dụng hiện tại rồi tách dần | phải chuyển sang màn hình theo tệp |
| Quy tắc Back riêng | `BackHandler` trong `useFocusEffect`, gần cách đang dùng | làm được nhưng phải tái cấu trúc trước |
| Kiểm tra hiện có | giữ được bộ thư viện kiểm tra | cần `@testing-library/react-native` 14 trở lên |
| Ổn định | bản 8 còn alpha, chưa dùng | có thay đổi phá vỡ ở cả bước 56 và 58 |

Điểm yếu: chưa có hiệu ứng Back dự đoán của Android. Xem lại khi bản 8 ổn định.

**Nguyên tắc giữ Back:** `src/navigation/backTargets.ts` vẫn là nơi duy nhất quyết định đích đến. `appShell.test.tsx`, `backTargets.test.ts`, `tarotHandoff.test.ts` không được nới lỏng. Tại mỗi thời điểm chỉ một bên xử lý Back: màn đã chuyển thì thư viện xử lý, màn chưa chuyển thì `backRef` cũ (`App.tsx`, khoảng dòng 3887).

| PR | Phạm vi | Kiểm tra thêm | Hoàn tác |
|---|---|---|---|
| N1 | Cài thư viện; bọc ứng dụng hiện tại thành **một** màn; tắt Back dự đoán trong manifest và `app.json` | kiểm tra Back không đổi; biên dịch Android; đóng gói web | revert; cần bản dựng mới |
| N2 | Chuyển màn lá: hộp thư, trích sách, Bản đồ số | Back từ từng lối vào; chạm thông báo; **thử máy Android 16** | revert từng màn |
| N3 | Thanh tab chính | giữ vị trí cuộn và trạng thái khi đổi tab | revert |
| N4 | Hồ sơ, Nhật ký, chiêm tinh | bản nháp chưa lưu; hộp thoại đóng trước rồi mới lùi màn | revert |
| N5 | Trò chuyện, Tarot, chuyển tiếp Tarot → trò chuyện; gỡ `useState<Screen>` và `backRef` | toàn bộ kiểm tra Back; vuốt lùi trên iOS; thử máy đầy đủ | revert |

- Mỗi PR chỉ tách phần thân màn hình cần chuyển, giữ nguyên hình ảnh.
- Hiệu ứng chuyển màn, kiểu tab hoặc tiêu đề mới là thay đổi giao diện: cần qua `nilaza-ux-design-gate` và Owner duyệt trước.
- `EmailConfirmationBoundary`, `PasswordRecoveryBoundary`, `GuestPreview` có bộ xử lý Back riêng; để ngoài `NavigationContainer` đến sau N5.

## 9. Nguồn (truy cập 25/12/2026)

- Phiên bản gói: `npm view` trên registry.npmjs.org, và nội dung gói tải về.
- Expo 58 và 59 beta, ngày phát hành: https://expo.dev/changelog/sdk-58, https://expo.dev/changelog/sdk-59-beta (*chỉ đọc qua tóm tắt tìm kiếm*).
- Thay đổi Expo: https://raw.githubusercontent.com/expo/expo/main/CHANGELOG.md
- Thay đổi React Native: https://raw.githubusercontent.com/facebook/react-native/main/CHANGELOG.md
- Mức Android và AGP: https://raw.githubusercontent.com/facebook/react-native/v0.88.2/packages/react-native/gradle/libs.versions.toml
- Ảnh dựng EAS: https://raw.githubusercontent.com/expo/expo/main/docs/pages/build-reference/infrastructure.mdx
- React Navigation: https://reactnavigation.org/docs/getting-started/
- RevenueCat: https://raw.githubusercontent.com/RevenueCat/react-native-purchases/main/CHANGELOG.md
- Play, mức API: https://support.google.com/googleplay/android-developer/answer/11926878 (*tóm tắt tìm kiếm*)
- Apple, yêu cầu SDK: https://developer.apple.com/app-store/submissions/ (*tóm tắt tìm kiếm*)
