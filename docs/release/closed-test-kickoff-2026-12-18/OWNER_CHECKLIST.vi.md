# Bắt đầu đồng hồ closed test: việc Owner làm (18/12/2026)

Tài liệu này dành cho **Owner tự thao tác** trên Play Console và EAS. Agent không đăng nhập, không chạy lệnh EAS/Play, không đọc giá trị khóa. Tên mục trong Play Console dưới đây lấy từ [biên nhận 27/11](../PLAY_CONSOLE_SETUP_2026-11-27.vi.md) và trí nhớ; giao diện Google hay đổi tên, nên chỗ nào ghi **(chưa chắc tên mục)** thì bạn tìm mục có nghĩa gần nhất.

## 0. Vì sao việc này gấp

- Tài khoản nhà phát triển cá nhân mới cần **ít nhất 12 người thử cùng tham gia (opt-in) liên tục 14 ngày** trên kênh thử nghiệm khép kín trước khi xin lên Production. Con số 12 và 14 ngày do Owner báo (Q6); **chưa kiểm chứng, Owner đối chiếu Play Console** (agent không mở được trang trợ giúp của Google từ môi trường làm việc).
- Theo Owner (Q6), **đồng hồ này chưa chạy**. Mỗi ngày chậm là Production chậm đúng một ngày: đây là đường găng số 1.
- Nếu bắt đầu ngày 18/12 và đủ 12 người giữ liên tục, mốc sớm nhất đủ 14 ngày là khoảng 01/01/2027 (ước tính, chưa kiểm chứng cách Play đếm ngày). Sau đó còn thời gian Google xét đơn Production (chưa biết bao lâu).

## 1. Danh sách việc theo thứ tự

Đánh dấu từng ô khi làm xong. Việc 1 đến 4 là kiểm tra, chưa thay đổi gì.

### Việc 1. Xem Google đã duyệt các thay đổi gửi ngày 27/11 chưa

- [ ] Vào Play Console, chọn app **Nilaza**, mở **Tổng quan về việc xuất bản** (Publishing overview, **chưa chắc tên mục**).
- [ ] Ghi lại: còn dòng "Các thay đổi đang được xem xét" không, hay đã "Đã xuất bản"/bị từ chối? Nếu có thư từ Google trong hộp thư của tài khoản nhà phát triển, ghi ngày và lý do.
- **Đã kiểm chứng (27/11):** Owner gửi 14 thay đổi (kênh khép kín, trang cửa hàng, phân loại nội dung, đối tượng 18+, chính sách riêng tư, quảng cáo, An toàn dữ liệu, ứng dụng sức khỏe, tư cách người bán, danh mục, thông tin đăng nhập, mã nhận dạng quảng cáo, ứng dụng chính phủ, tính năng tài chính). Google báo thường xong trong 7 ngày.
- **Chưa kiểm chứng:** kết quả xét duyệt. Không tài liệu nào trong repo ghi kết quả hay ngày bắt đầu đồng hồ.
- Nếu **bị từ chối hoặc cần sửa**: dừng ở đây, chụp thông báo gửi lại cho agent. Việc 2 trở đi chờ.
- Nếu **chưa xong**: vẫn làm tiếp việc 2 đến 6; tester không cài được cho đến khi Google duyệt kênh (đường liên kết tham gia chỉ hiện sau khi duyệt, theo biên nhận 27/11).

### Việc 2. Xem kênh Thử nghiệm khép kín hiện có

- [ ] Vào **Kiểm thử** (Testing) › **Thử nghiệm khép kín** (Closed testing), mở kênh **Alpha** (**chưa chắc tên menu**).
- [ ] Ghi: bản phát hành đang ở kênh là versionCode nào, trạng thái gì (bản nháp, đang xét, đã có sẵn cho người thử), quốc gia (đã chọn Việt Nam), và **có bao nhiêu email trong các danh sách người thử**.
- **Đã kiểm chứng (27/11):** kênh Alpha có bản "8 (0.1.3)", Việt Nam, 4 danh sách email (Chess 1, Clik 1, From FB 3, MCY-Phase1-Internal-test 6 = **11 email**). Ô "email hoặc URL để gửi ý kiến phản hồi" **để trống** (nên điền email hỗ trợ; xem việc 7).
- **Chưa kiểm chứng:** trạng thái hiện tại của kênh sau 27/11.

### Việc 3. Chọn bản AAB (đối chiếu versionCode)

Các nguồn trong repo **không khớp nhau**. Đây là những gì tài liệu ghi:

| Nguồn | versionCode | Ghi chú |
|---|---|---|
| `apps/mobile/app.json` (commit trong repo) | **4** | Số cũ. `eas.json` đặt `appVersionSource: "remote"` và `autoIncrement: true`, nên **số thật do EAS giữ**, không phải số trong `app.json`. |
| Kênh Khép kín Alpha (biên nhận 27/11) | **8** | EAS `53865123…`, 0.1.3, môi trường preview (backend Singapore). Chưa rõ còn là bản trên kênh hay không. |
| Build EAS 28/11 | 10 | `78f78b7e`, chưa rõ đã lên track nào. |
| Build EAS 29/11 | 11 | `06e09ba2…`, từ `main` `b1a8736`, 128,3 MB. PLAN ghi "Owner đưa lên Thử nghiệm nội bộ" (Owner tự làm). |
| Kênh Thử nghiệm nội bộ, thử Google Sign-In 02/12 | **12** | Bản mới nhất có bằng chứng đã cài từ Play lên điện thoại Owner. |
| Số 9 | không có tài liệu | Có thể là build trung gian; không rõ. |

Điều cần Owner xác nhận trong Play Console (mục **Kiểm thử** › từng kênh, hoặc **Phiên bản** › **Gói ứng dụng** / App bundle explorer, **chưa chắc tên mục**):

- [ ] Danh sách versionCode đã tải lên Play, bản nào ở kênh nào.
- [ ] **Bản nào sẽ đưa lên kênh khép kín.** Agent khuyên **bản cao nhất đã cài và đăng nhập được từ Play (versionCode 12)**, hoặc bản mới hơn nếu Owner dựng lại (xem mục 2 bên dưới về lựa chọn).
- Lưu ý: bản 12 dựng từ `main` khoảng cuối tháng 11. Từ đó đến nay `main` đã có thêm **33 lần sửa mã app** (ví dụ thẻ 115 khi bộ kiểm tra trên máy thấy dấu hiệu tự hại, màn "Ai đọc được chuyện bạn kể", danh sách Người dẫn mới, chữ Premium "Sắp có"). **Những thứ này không có trong bản 12.** Nguồn: PLAN 05/12 ghi thẻ 115 "chưa nằm trên điện thoại"; số 33 do agent đếm bằng `git log` hôm nay.
- Không bao giờ tải cùng một versionCode hai lần; Play từ chối.

### Việc 4. Xem env EAS (chỉ nhìn tên biến, không chép giá trị cho ai)

- [ ] Mở EAS (expo.dev) › dự án Nilaza › **Environment variables**. Xem hai môi trường **preview** và **production**.
- **Điểm lệch cần Owner biết:** hồ sơ dựng `play-internal` trong `apps/mobile/eas.json` dùng môi trường **`preview`**, còn hồ sơ `production` dùng `production`. PLAN và tài liệu cũ nói "gắn 3 biến vào EAS production (đã đồng ý 04/11)". Nên có thể biến nằm ở `production` mà bản `play-internal` lại đọc `preview`. Biên nhận 27/11 xác nhận bản versionCode 8 dùng `preview` và có backend Singapore, nên `preview` **đã từng** đủ biến; **chưa có bằng chứng** `production` đủ biến, và **chưa kiểm** `preview` hôm nay.
- Biến cần có để bản hosted chạy (bản phát hành **dừng báo lỗi cấu hình** nếu thiếu, theo `runtimeConfig.ts`):
  - [ ] `EXPO_PUBLIC_NILAZA_API_URL`
  - [ ] `EXPO_PUBLIC_SUPABASE_URL`
  - [ ] `EXPO_PUBLIC_SUPABASE_ANON_KEY` (khóa công khai/anon; tuyệt đối **không** đặt khóa service-role hay khóa nhà cung cấp AI vào biến `EXPO_PUBLIC_*`)
- Biến nên có:
  - [ ] `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`: thiếu thì **nút Google bị ẩn** (đăng nhập email vẫn chạy). Bản 12 đã đăng nhập Google được nên biến này đã từng có ở môi trường dùng khi đó.
  - [ ] `EXPO_PUBLIC_SUPPORT_EMAIL`: **chưa được đặt** (theo kế hoạch tổng 18/12). Dùng cho màn "Ai đọc được chuyện bạn kể" (mới từ 18/12, không có trong bản 12): thiếu thì màn đó hiện câu ngắn không có địa chỉ email để xin xóa sớm. Nên là một email thật Owner đọc hàng ngày. Biến công khai, hiện trong app.
  - [ ] `EXPO_PUBLIC_NILAZA_HELP_URL`: không bắt buộc, có mặc định theo tài liệu.
- Biến để **trống** cho closed test:
  - `EXPO_PUBLIC_AI_TRACE_QA_CAPTURE`: chỉ để QA, đừng bật cho tester.
  - `EXPO_PUBLIC_BILLING_TEST`: chỉ bật khi Owner muốn thử mua bằng tài khoản license tester; thanh toán **chưa kiểm đầu cuối** (theo biên nhận 27/11).
  - `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY`: để trống thì app chạy bình thường, không bán gì (chưa có sản phẩm Play; kế hoạch tổng ghi vậy). `EXPO_PUBLIC_REVENUECAT_IOS_KEY`: chưa dùng.
  - `EXPO_PUBLIC_NILAZA_ONLINE_REQUIRED`, `EXPO_PUBLIC_NILAZA_GUEST_ENTRY`, `EXPO_PUBLIC_NILAZA_RESPONSIVE_SHELL`, `EXPO_PUBLIC_NILAZA_ADMIN_URL`: không cần đặt (bản phát hành đã tự bắt buộc online).
- [ ] Nếu cần sửa biến: **chỉ Owner** làm trong EAS. Đổi `play-internal` sang `production` là sửa `eas.json`, cần Owner duyệt riêng một lô, **đừng làm trong lúc chạy đồng hồ**.
- **Chưa kiểm chứng:** toàn bộ nội dung env thật trên EAS (agent không có quyền và không được đọc).

### Việc 5. Quyết định build (xem mục 2) rồi đưa AAB lên kênh khép kín

- [ ] Chọn phương án A (bản có sẵn, bắt đầu ngay) hoặc B (dựng bản mới từ `main`, xem mục 2).
- [ ] Phương án A: vào kênh **Thử nghiệm khép kín** › **Tạo bản phát hành mới** (Create new release) › chọn AAB đã tải lên (từ thư viện, ví dụ versionCode 12) › điền ghi chú phát hành (tiếng Việt, ngắn: "Bản thử, có thể còn lỗi; xem thư mời") › **Lưu** › **Xem lại bản phát hành** › **Bắt đầu triển khai tới Thử nghiệm khép kín** (tên nút **chưa chắc**).
- [ ] Phương án B: dựng AAB mới bằng lệnh mà **chỉ Owner chạy** (lệnh đã ghi ở biên nhận 27/11, mục "Build EAS"; hồ sơ `play-internal`), chờ xong, tải AAB lên kênh như phương án A. Lệnh này **không nằm trong tài liệu này** để tránh agent hay ai chạy thay Owner.
- [ ] Sau khi lưu, ghi lại **số phiên bản đang ở kênh** và giờ bắt đầu vào `DAY_LOG_TEMPLATE.vi.md`.
- Theo trí nhớ (**chưa kiểm chứng**): Play tính tester đã opt-in, không tính từng bản phát hành, nên đưa bản mới lên kênh trong 14 ngày **không** làm đồng hồ chạy lại. Owner nên xác nhận bằng cách đọc mục điều kiện Production trong Console (xem việc 8) trước khi tin điều này.

### Việc 6. Danh sách người thử và mời

- **Hiện có:** 11 email trong 4 danh sách (Chess, Clik, From FB, MCY-Phase1-Internal-test). Cần **ít nhất 12 người thật sự opt-in**.
- **Khuyến nghị 15 đến 20 email**: có người không bấm nhận, dùng sai email, hoặc rời trong 14 ngày thì vẫn còn đủ 12. Mỗi người rời giữa chừng có thể làm mất đủ điều kiện (**chưa kiểm chứng** Play xử lý thế nào).
- Quy tắc chọn người (đề xuất của agent, Owner quyết): người lớn 18+ (app đặt 18+), có điện thoại Android thật, **dùng Gmail/tài khoản Google đã đăng nhập Play** (Play chỉ nhận email gắn với tài khoản Google), cam kết giữ app cài trong 14 ngày, không phải người trong nhóm chấm điểm thương mại.
- [ ] Thêm email vào **một danh sách mới** (ví dụ "Closed-Dec-2026") hoặc vào danh sách cũ, ở thẻ **Người thử** (Testers) của kênh khép kín. Bật danh sách đó cho kênh. **Không dán email người thử vào repo hay chat với agent.**
- [ ] Sao chép **đường liên kết tham gia (opt-in URL)** của kênh (hiện sau khi Google duyệt, **chưa chắc chỗ nằm**: thường ở thẻ Người thử, mục "Cách để người thử tham gia").
- [ ] Gửi từng người: thư mời trong `TESTER_BRIEF.vi.md` + đường liên kết. Người thử phải **bấm "Trở thành người thử" trên trang đó** rồi **cài app từ Google Play** bằng đúng tài khoản Google đã đăng ký. Chỉ có tên trong danh sách là **chưa đủ**: phải opt-in.
- [ ] Tạo nhóm chat (Zalo/Messenger) để nhắc nhở và nhận lỗi.
- [ ] Điền ô **email hoặc URL để gửi ý kiến phản hồi** ở kênh (hiện trống) bằng email hỗ trợ thật.

### Việc 7. Tài khoản thử cho người duyệt còn dùng được không

- [ ] Owner đã nhập tài khoản thử ở mục **Nội dung ứng dụng › Quyền truy cập ứng dụng** (App access) ngày 27/11. **Đăng nhập thử lại bằng chính tài khoản đó trên bản sẽ phát** (mật khẩu chỉ nhập trên điện thoại, không gửi agent). Tài khoản dùng backend Singapore; nếu đã đổi mật khẩu, cập nhật lại mục App access.
- [ ] Nếu app hiện yêu cầu đăng nhập: tài khoản thử phải qua được cổng 18+ và vào được các màn chính (Tarot, Chat Người dẫn).
- **Chưa kiểm chứng:** tài khoản còn hoạt động hôm nay.

### Việc 8. Xem Console tính điều kiện Production thế nào

- [ ] Tìm mục **Bảng điều khiển** (Dashboard) › "Nhận quyền truy cập Production" / "Đăng ký quyền truy cập vào Production" (**chưa chắc tên**). Chụp màn hình, nếu có bộ đếm số người thử và số ngày: ghi con số.
- [ ] Đối chiếu quy tắc (12 người, 14 ngày liên tục, có cần tham gia hoạt động gì không). Gửi lại cho agent nếu khác với tài liệu này.

### Việc 9. Chính sách riêng tư và Data safety

- Lô 1.2 (agent đang soạn) sẽ ra tệp dự kiến `docs/release/DATA_SAFETY_UPDATE_2026-12-18.vi.md` (**tệp có thể chưa tồn tại lúc bạn đọc**) và bản chính sách riêng tư công khai mới.
- [ ] Trước khi mời **người ngoài**: xem mục 2 (điều kiện). Chính sách công khai hiện thiếu nhiều điều thật sự xảy ra (đăng nhập Google, gửi nội dung cho AI, ngày giờ nơi sinh và tên gọi gửi AI, danh sách nhà cung cấp AI, chuyển dữ liệu ra nước ngoài, thời hạn lưu), theo kế hoạch tổng 18/12.
- [ ] Khi có bản chính sách và bản khai Data safety mới: Owner **tự công bố** và **tự khai lại** trên Play Console (mục **Nội dung ứng dụng › An toàn dữ liệu**). Agent chỉ soạn.
- Còn mở từ 27/11: có coi gửi nội dung cho OpenRouter là "chia sẻ" không; thông báo đẩy Expo; câu "hít thở" có bị coi là tính năng sức khỏe không.

### Việc 10. Mỗi ngày trong 14 ngày

- [ ] Điền `DAY_LOG_TEMPLATE.vi.md` (số người còn opt-in, lỗi, phản hồi).
- [ ] Nhắc người thử còn thiếu; thay ngay người rời bằng người mới.

## 2. Chiến lược "bắt đầu đồng hồ sớm"

**Câu hỏi:** có nên bật closed test **ngay** với AAB hiện có (versionCode 12 hoặc 8), rồi đưa bản mới lên trong 14 ngày?

**Căn cứ** (đã kiểm chứng trong repo trừ chỗ ghi khác):

- Đường găng là 14 ngày liên tục của ít nhất 12 người; việc này không phụ thuộc chất lượng bản build, chỉ cần người cài và giữ app. Mỗi ngày chờ bản hoàn hảo là mất một ngày.
- Nhưng người thử là **người thật dùng bản thật**: họ có thể nhập ngày giờ nơi sinh, tên, câu hỏi riêng, nội dung nhạy cảm; dữ liệu đó đi qua máy chủ và các nhà cung cấp AI.

**Điều kiện để bản có sẵn "đủ an toàn cho tester"** (đánh giá của agent, Owner quyết):

| # | Điều kiện | Tình trạng (đã kiểm chứng trong repo) | Ảnh hưởng |
|---|---|---|---|
| G1 | Có cách xóa dữ liệu khi tester yêu cầu | Nút Xóa tài khoản **bị ẩn trong mọi bản build** (`accountDeleteLive = false`, kể cả `main` hôm nay). Trang web xóa dữ liệu còn chỉ đường tới mục không tồn tại. Bản 12 chưa có màn "Ai đọc được chuyện bạn kể". | Chỉ còn đường xóa **thủ công qua email**. Owner phải cam kết làm tay và nói rõ trong thư mời. Play bắt buộc có xóa tài khoản trong app/trang web cho app tạo tài khoản (**theo trí nhớ, chưa kiểm chứng**); đây là chặn **Production**, nhưng closed test với người quen thì Owner chấp nhận hay không là quyết định của Owner. |
| G2 | Chính sách riêng tư công khai khớp thực tế | **Chưa khớp** (thiếu AI, Google, thời hạn lưu...). Lô 1.2 đang soạn. | Rủi ro pháp lý và rủi ro Play xét lại. Nên có ít nhất bản chính sách mới **trước hoặc ngay trong tuần đầu**; tester là người quen và được báo rõ trong thư mời. |
| G3 | An toàn khi người dùng đang khủng hoảng | Thẻ 115 chạy trên máy khi thấy dấu hiệu tự hại **chưa có trong bản 12**; chỉ có trong `main`. Phía máy chủ vẫn có lớp an toàn riêng (chưa kiểm hôm nay). | Nếu dùng bản 12: thư mời phải nói thẳng đây là bản thử, không thay chuyên gia, số **115**, và đừng dùng Chat để xử lý khủng hoảng. Nếu Owner không chấp nhận: dùng phương án B. |
| G4 | Backend sống và có trần chi phí | Chưa có trần chi phí AI toàn hệ thống (kế hoạch tổng 18/12, P0 mục 4). Hạn mức mỗi người mỗi ngày có. | 15 đến 20 tester × hạn mức ngày là chi phí nhỏ và chặn được; vẫn nên Owner xem mức dùng OpenRouter mỗi ngày. |
| G5 | Sao lưu CSDL | Chưa có bản sao lưu nào, chưa thử khôi phục (kế hoạch tổng, P0 mục 3). | Dữ liệu tester có thể mất nếu sự cố. Nói trong thư mời "dữ liệu thử có thể bị xóa". |
| G6 | Đăng nhập chạy được | Google Sign-In chạy trên Android 13 (02/12, Owner báo). Email đặt lại mật khẩu **chưa từng thử thật**. 11 ca còn lại chưa báo từng ca. | Dặn tester dùng đăng nhập Google hoặc email; báo ngay nếu lỗi. |

**Hai phương án:**

- **A. Bắt đầu ngay với bản có sẵn (versionCode 12, hoặc 8 nếu 12 chưa lên kênh khép kín).**
  - Ưu: đồng hồ chạy từ hôm nay. Không cần EAS.
  - Nhược: bản cũ thiếu thẻ 115 trên máy, thiếu màn quyền riêng tư mới, danh sách Người dẫn cũ; G1, G2, G5 hở. Tester báo lỗi đã sửa trên `main` rồi (nhiễu).
- **B. Dựng AAB mới từ `main` rồi bắt đầu.**
  - Ưu: có thẻ 115, màn quyền riêng tư, nhiều sửa lỗi; G3 tốt hơn.
  - Nhược: cần Owner kiểm env (việc 4), dựng trên EAS, tải lên Play: thường mất 1 đến vài ngày, mỗi ngày là một ngày chậm Production. **Vẫn không có xóa tài khoản** (chưa bật); `EXPO_PUBLIC_SUPPORT_EMAIL` phải được đặt trước khi dựng thì màn quyền riêng tư mới có email.

**Đề xuất của agent:**

1. **Chạy hai việc song song, không chờ nhau:** hôm nay Owner làm việc 1, 2, 3, 4 (kiểm tra, vài chục phút) và **mời tester ngay** để người ta kịp nhận email và opt-in (mất vài ngày để đủ 12).
2. **Bắt đầu đồng hồ bằng bản có sẵn (phương án A) nếu Owner chấp nhận đủ bốn điều:** (a) tester là người quen, 18+, được nói rõ đây là bản thử trong thư mời; (b) Owner cam kết xử lý yêu cầu xóa dữ liệu **thủ công qua email** trong 7 ngày; (c) thư mời ghi rõ không nhập thông tin nhạy cảm, số 115, không thay chuyên gia; (d) Owner xem mức dùng AI mỗi ngày.
3. **Đưa bản mới lên cùng kênh trong tuần 1 đến 2** (khi lô 1.1 xóa tài khoản và lô 1.2 chính sách riêng tư xong, hoặc ít nhất khi có thẻ 115). Tester tự cập nhật qua Play. Theo trí nhớ, việc này **không** làm đồng hồ chạy lại, **chưa kiểm chứng** (xem việc 5 và việc 8).
4. **Nếu Owner không chấp nhận (a) đến (d), hoặc nếu chưa dùng được bản 12/8:** phương án B, nhưng **đặt hạn 3 ngày** cho việc dựng, không để trôi.
5. **Cổng dừng:** nếu trong 3 ngày đầu có lỗi nghiêm trọng (mất dữ liệu, lộ dữ liệu người khác, AI trả lời nguy hiểm), **tạm ngừng triển khai kênh** và báo agent. Đây là lý do cần Owner đọc nhóm chat mỗi ngày.

**Rủi ro của phương án "bắt đầu sớm":**

- Tester gặp lỗi đã biết trong bản cũ rồi bỏ cuộc, người rời làm tụt dưới 12. Giảm bằng cách mời dư (15 đến 20).
- Dữ liệu cá nhân của tester đi qua hệ thống khi chính sách công khai chưa khớp. Giảm bằng thư mời rõ ràng và cập nhật chính sách sớm.
- Đồng hồ có thể không tính nếu Google thấy tester không "hoạt động" thật. **Quy tắc đó chưa kiểm chứng**; Owner đọc điều kiện trong Console (việc 8).
- Khi cập nhật bản mới giữa chừng, nếu Play tính lại theo bản (trái trí nhớ), phải làm lại 14 ngày. Rủi ro này là lý do việc 8 phải làm **trước** khi đưa bản mới lên.

## 3. Câu hỏi cần Owner trả lời ngay hôm nay

1. Google đã duyệt hay từ chối 14 thay đổi gửi ngày 27/11? (việc 1)
2. Kênh khép kín đang giữ versionCode nào, trạng thái gì? Bản 12 có trên kênh khép kín chưa hay mới ở nội bộ? (việc 2, 3)
3. Chọn phương án A hay B? Nếu A, đồng ý bốn điều (a) đến (d) ở mục 2?
4. Email hỗ trợ thật để đặt `EXPO_PUBLIC_SUPPORT_EMAIL` và điền ô phản hồi của kênh là gì?
5. Có thể có tối thiểu 15 email tester, ai là người quản nhóm chat hàng ngày?
6. Tài khoản thử cho người duyệt còn đăng nhập được không?

## 4. Tóm tắt đã/chưa kiểm chứng

- **Đã kiểm chứng (đọc repo, 18/12):** profile `play-internal` dùng env `preview`; tên các biến `EXPO_PUBLIC_*` và hành vi khi thiếu; `app.json` versionCode 4 vs Play 8, 10, 11, 12; 11 email trong 4 danh sách; 14 thay đổi gửi 27/11; `accountDeleteLive = false`; 33 lần sửa mã app từ 02/12.
- **Chưa kiểm chứng:** mọi trạng thái hiện tại trên Play Console và EAS; nội dung giá trị biến; quy tắc 12 người, 14 ngày, cách Play đếm, tester rời, đổi bản; yêu cầu xóa tài khoản của Play; tên mục trong Console; email đặt lại mật khẩu; tài khoản thử; chạy thử bản trên máy thật sau 02/12.
