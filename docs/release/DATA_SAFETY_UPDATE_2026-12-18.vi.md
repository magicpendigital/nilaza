# Cập nhật khai An toàn dữ liệu (Data safety): đối chiếu với mã, 18/12/2026

**Bản nháp cho Owner. Không phải tư vấn pháp lý; chưa có luật sư hay chuyên gia chính sách Google Play rà.** Agent không đăng nhập, không mở và không sửa Play Console. Chỉ Owner nhập và gửi.

Nguồn đối chiếu: bản khai gửi 27/11 ([biên nhận](PLAY_CONSOLE_SETUP_2026-11-27.vi.md), 9 loại dữ liệu, «không chia sẻ», không tạm thời), phần Premium ([PLAY_DATA_SAFETY_BILLING_2026-11-16](PLAY_DATA_SAFETY_BILLING_2026-11-16.vi.md)), mục Google đăng nhập ([GOOGLE_SIGN_IN_PRIVACY_REVIEW](GOOGLE_SIGN_IN_PRIVACY_REVIEW_2026-11-29.vi.md)), mã trên `origin/main` ngày 18/12/2026. Điều chưa thấy trên hệ thống thật nằm ở [PRIVACY_OPEN_FACTS](../legal/PRIVACY_OPEN_FACTS_2026-12-18.vi.md).

**Định nghĩa dùng ở đây** (chép từ tài liệu đã có trong repo, đối chiếu lần cuối 16/11 và 29/11; agent không mở lại trang hỗ trợ của Google ngày 18/12 nên **Owner nên đối chiếu lại** <https://support.google.com/googleplay/android-developer/answer/10787469>): «thu thập» là dữ liệu rời điện thoại tới máy chủ của Nilaza hoặc của bên thứ ba; «chia sẻ» là chuyển cho bên thứ ba, **trừ** nhà cung cấp dịch vụ xử lý thay mặt nhà phát triển theo chỉ dẫn của nhà phát triển.

## 1. Kết luận ngắn

- Không thấy loại dữ liệu nào **thiếu hẳn** trong 9 loại đã khai. Luồng dữ liệu thật trong mã nằm gọn trong các loại đó (xem bảng mục 2), với hai điểm cần Owner cân nhắc thêm (nhãn tâm trạng, mã thiết bị cho thông báo đẩy).
- **Điểm yếu nhất của bản khai 27/11 là chữ «không chia sẻ» áp cho cả nội dung gửi tới nhà cung cấp AI.** Lập luận «nhà cung cấp dịch vụ» chỉ đứng vững khi mỗi nhà cung cấp xử lý thay mặt Nilaza và không dùng dữ liệu cho mục đích riêng; Nilaza **chưa xác nhận** điều này cho nhà cung cấp nào (OF-02). Xem mục 4, điểm 1.
- Khai về xóa dữ liệu phải khớp thực tế: xóa tài khoản trong app đang bị ẩn (`accountDeleteLive=false`), lô 1.1 sẽ bật.
- Thứ tự an toàn: (1) lô 1.1 bật xóa và deploy; (2) Owner xem lại bản chính sách mới, nhờ luật sư rà, tự deploy trang web; (3) mới sửa An toàn dữ liệu cho khớp; (4) gửi Google xét duyệt. Chính sách và bản khai phải khớp nhau tại thời điểm gửi.

## 2. Bảng đối chiếu: khai 27/11 ↔ luồng dữ liệu thật

| Loại đã khai 27/11 (bắt buộc?) | Luồng thật trong mã (tệp) | Khớp? | Ghi chú / đề xuất |
|---|---|---|---|
| **Tên** (bắt buộc) | Tên nhập khi đăng ký email, tên Google (`supabaseAuth.ts`); tên gọi trong hồ sơ, đồng bộ qua `profile-upsert`; tên gọi còn được đưa vào khối dữ liệu gửi AI cho Trò chuyện, Oracle, thông điệp hôm nay (không gửi cho Hội đồng) | Khớp | Nếu chọn khai «chia sẻ» ở mục 4, đây là loại đi cùng. |
| **Email** (bắt buộc) | Supabase Auth; Resend gửi thư xác nhận/đặt lại mật khẩu (SMTP của Supabase) | Khớp | Không có email quảng cáo nào đang gửi. Khi bắt đầu gửi (sau luật sư), thêm mục đích **Tiếp thị/quảng cáo** và đổi khai. |
| **Mã người dùng** (bắt buộc) | UUID Supabase; mã Google `sub`; gửi RevenueCat làm `app_user_id` | Khớp | Không đổi. |
| **Thông tin khác: ngày giờ nơi sinh** (không bắt buộc) | Hồ sơ sinh lên `birth_profiles` qua `profile-upsert` (ngày, giờ, nơi, múi giờ, mã đồng ý); gửi tới hàm `ai-daily-zodiac-pulse` của Nilaza (không tới AI) cùng tên gọi, mục tiêu, giọng và tiêu đề Nhật ký; tới AI chỉ có vị trí sao/con số **đã tính** | Khớp, nhưng ghi chú đầy đủ hơn | Mục đích «Chức năng, cá nhân hóa» đúng. Khuyến nghị ghi trong phần ghi chú nội bộ của Owner: ngày giờ nơi sinh **không** tới AI nguyên văn, nhưng vị trí đã tính thì có (xem 4.1). |
| **Lịch sử mua hàng** (không bắt buộc) | RevenueCat + `subscriptions`; bản ghi webhook giữ 90 ngày | Khớp | Chỉ có ý nghĩa khi bán Premium (hiện `all_premium`, chưa bán). Giữ. |
| **Tin nhắn khác trong app** (không bắt buộc) | Chat Người dẫn/Hội đồng lưu `chat_messages` trên máy chủ (văn bản thường); Oracle chỉ trên máy nhưng nội dung gửi AI; mô tả `safety_events` có thể trích lời | Khớp | Đây là loại đi tới nhà cung cấp AI. |
| **Tương tác trong app** (bắt buộc) | `usage_events` trên máy chủ: tên tính năng, thời điểm, model, số lần thử, mục tiêu và giọng của thông điệp hôm nay, sự kiện chia sẻ (`share-events`), phản hồi câu trả lời AI (`ai-feedback`) | Khớp | Sự kiện sử dụng phía ứng dụng (analytics) **chưa gửi** (bị chặn chờ luật sư); `recordEvent` trong `App.tsx` chỉ giữ 80 sự kiện cục bộ. Khi bật, khai lại. |
| **Nội dung khác do người dùng tạo** (không bắt buộc) | Nhật ký đồng bộ (`journal-entries`); câu hỏi Tarot lưu `tarot_readings`; bài đọc Chiêm tinh `astrology_reports`; câu hỏi Chiêm tinh chỉ dùng một lần | Khớp | Gửi AI: câu hỏi Tarot, câu hỏi Chiêm tinh. Nội dung Nhật ký **không** gửi AI; nhãn tâm trạng thì có (xem 4.2). |
| **Mã thiết bị** (không bắt buộc, chức năng) | Mã đẩy Expo lưu `device_push_tokens` cùng múi giờ/ngôn ngữ/nền tảng; `deviceId` trong mã là chuỗi cố định `nilaza-android` (không phải mã thiết bị thật) | Khớp (nếu bản khai 27/11 chủ ý dành cho mã đẩy) | Xem 4.3. Mục đích có thể thêm «Quản lý tài khoản» hay không là do Owner chọn; mã đẩy chỉ dùng cho thông báo (chức năng). |

**Không cần khai thêm** (đã đọc mã): vị trí thiết bị (không xin quyền; `app.json` chỉ có INTERNET, POST_NOTIFICATIONS, VIBRATE, BILLING; nơi sinh là chữ nhập tay, tọa độ tính trên máy từ `places.json`), ảnh/ảnh đại diện (chỉ giữ đường dẫn Google, không tải về, app không hiển thị), danh bạ, tệp, âm thanh, máy ảnh, mã quảng cáo, nhật ký sự cố (không có Sentry/Crashlytics), thanh toán (Google Play giữ). Cờ xác nhận 18 tuổi (`adult_confirmed_at`) chỉ là thời điểm, không phải ngày sinh.

## 3. Danh sách thay đổi Owner nhập vào Play Console

Chia theo mức chắc. Mức A: sửa khi điều kiện nêu thành sự thật. Mức B: **quyết định của Owner**, agent chỉ đưa lập luận ở mục 4.

| # | Mục trên Play Console | Thay đổi | Mức | Điều kiện / ghi chú |
|---|---|---|---|---|
| 1 | Bảo mật dữ liệu → «Người dùng có thể yêu cầu xóa dữ liệu» | Giữ **Có**. Đường dẫn xóa trong app: **Tôi › Tài khoản › Xóa tài khoản**. Đường dẫn ngoài app: trang `/vi/account-deletion` (đúng tên miền đã khai ở mục «Xóa tài khoản» của Play Console) | A | Chỉ nhập khi lô 1.1 đã bật `accountDeleteLive` trong bản AAB được phát hành; Play kiểm cả hai đường. Nếu chưa bật, **không** khai đường trong app. |
| 2 | Bảo mật dữ liệu → mã hóa khi truyền | Giữ **Có** (HTTPS) | A | OF-18: xác nhận biến backend dùng `https://` trong bản dựng thật. |
| 3 | Từng loại: Tin nhắn khác, Nội dung khác do người dùng tạo, Thông tin khác (ngày giờ nơi sinh), Tên | **Chia sẻ: chuyển từ «Không» sang «Có»** với mục đích «Chức năng ứng dụng» (và «Cá nhân hóa» với Tên), ghi «nhà cung cấp AI» | B | Điểm mở số 1 (mục 4.1). **Khuyến nghị tạm thời: khai «Có» cho tới khi OF-02 được xác nhận.** |
| 4 | Dữ liệu «có thu thập tạm thời không» | Giữ «Không tạm thời» cho mọi loại | A | Chat, Tarot, Chiêm tinh và Nhật ký được lưu trên máy chủ nên không áp dụng miễn trừ tạm thời. |
| 5 | Thông tin sức khỏe (nếu chọn) | Thêm «Thông tin sức khỏe và thể chất» cho nhãn tâm trạng của Nhật ký | B | Điểm mở số 2 (mục 4.2). Chưa khuyến nghị thêm; xin ý kiến luật sư/Play. |
| 6 | Mã thiết bị hoặc mã khác | Giữ; ghi mục đích «Chức năng ứng dụng». Nếu chọn «chia sẻ» ở dòng Expo thì chọn «Có» | B | Điểm mở số 3 (mục 4.3). |
| 7 | Email → mục đích | Chưa đổi. **Khi bắt đầu gửi email quảng cáo**, thêm «Tiếp thị» | A, sau này | Phụ thuộc luật sư (gói câu hỏi, câu (a)). |
| 8 | Tương tác trong app → mục đích | Chưa đổi. **Khi bật sự kiện sử dụng phía ứng dụng**, khai lại (mã cài đặt ngẫu nhiên là «Mã thiết bị hoặc mã khác») | A, sau này | Luật sư (b). |
| 9 | Chính sách quyền riêng tư (URL) | Giữ URL; **bảo đảm bản mới đã deploy trước khi gửi** | A | Chính sách phải nói cùng điều với bản khai. |
| 10 | Khai Premium (16/11) | Không đổi; vẫn chờ xác nhận RevenueCat chưa bật tích hợp bên thứ ba | A | PLAY_DATA_SAFETY_BILLING mục 2.2. |

## 4. Ba điểm còn mở và hai điểm mới (phân tích, không phải tư vấn pháp lý)

### 4.1 OpenRouter (và các nhà cung cấp AI) có tính là «chia sẻ» không?

**Dữ kiện (đã thấy trong mã):**
- Nội dung đi từ máy chủ Nilaza (không từ điện thoại) tới nhà cung cấp AI qua năm bộ nối: OpenRouter, Anthropic, Google (Gemini), OpenAI, DeepSeek; không có mã người dùng hay email trong yêu cầu; có thể có tên gọi, mục tiêu, giọng, câu hỏi, tin nhắn, lá bài, vị trí sao đã tính, con số đã tính.
- Với OpenRouter, mã gửi `zdr: true, data_collection: "deny"`. Không có cờ tương đương cho kết nối trực tiếp, và một bước Tarot (`decisions`) không có cờ. Không có tài liệu nào xác nhận nhà cung cấp giữ hay dùng dữ liệu thế nào (OF-02, OF-03).
- Bản khai 27/11 coi nhà cung cấp là «bên xử lý thay mặt, không chia sẻ».

**Lập luận cho «không chia sẻ»:** Nilaza gọi API thương mại theo chỉ dẫn của mình, dữ liệu dùng để tạo câu trả lời cho chính người dùng, đây là cách phổ biến, và Google loại nhà cung cấp dịch vụ khỏi «chia sẻ». Cờ không lưu của OpenRouter hỗ trợ cách hiểu này, nhưng **chỉ** cho đường qua OpenRouter.

**Lập luận chống:** lập luận «nhà cung cấp dịch vụ» đòi hỏi bên kia không dùng dữ liệu cho mục đích riêng. Nilaza chưa đọc điều khoản của năm nhà (và `jev`), nên chưa chứng minh được. Google coi nhà phát triển chịu trách nhiệm về độ chính xác của bản khai; khai thiếu có thể bị từ chối bản phát hành hoặc gỡ ứng dụng. Nội dung ở đây có thể rất riêng (câu hỏi Tarot, tin nhắn chuyện riêng).

**Đề xuất của agent:** *tạm khai «Có, chia sẻ» (mục đích Chức năng ứng dụng, không bắt buộc) cho các loại đi tới AI cho tới khi Owner đọc điều khoản và xác nhận từng nhà*, rồi nới về «không chia sẻ» nếu tất cả đều là bên xử lý thuần túy. Cái giá: trang cửa hàng hiển thị «chia sẻ với bên thứ ba», có thể làm một số người dùng ngại. Cái được: bản khai không bị coi là sai. **Quyết định của Owner; hỏi luật sư (xem gói câu hỏi, mục AI).**

### 4.2 «Hít thở» trong nghi thức Tarot và nhãn tâm trạng: có thành tính năng sức khỏe không?

**Dữ kiện:** câu «hít thở» là một dòng hướng dẫn trong nghi thức Tarot, không đo gì, không ghi gì, không có bài tập, bộ đếm hay tuyên bố sức khỏe. Ứng dụng khai «không có tính năng sức khỏe» (27/11). **Điểm mới (agent thấy khi đọc mã):** Nhật ký có «nhãn tâm trạng» (người dùng chọn) được đồng bộ lên máy chủ, và nhãn của mục mới nhất trong 24 giờ được gửi cho AI ở Thông điệp hôm nay. Ngoài ra Nilaza có bộ lọc nhận ra dấu hiệu khủng hoảng và ghi sự kiện an toàn.

**Lập luận:** tự nó, một dòng hướng dẫn thư giãn trong nghi thức không biến ứng dụng thành ứng dụng sức khỏe. Khó hơn là nhãn tâm trạng: tùy cách Google phân loại «thông tin sức khỏe», nhãn tâm trạng tự chọn có thể bị coi là dữ liệu sức khỏe tinh thần; ngược lại Nilaza không chẩn đoán, không theo dõi triệu chứng, không có tuyên bố y tế.

**Đề xuất:** giữ «không có tính năng sức khỏe» và không bấm thêm «thông tin sức khỏe» *nếu* Owner chấp nhận rủi ro; nếu muốn thận trọng, thêm «Thông tin sức khỏe và thể chất» cho nhãn tâm trạng. **Hỏi luật sư/hỗ trợ Play.** Trong mọi trường hợp, không viết quảng cáo hay trang cửa hàng theo hướng «chữa lành/giảm lo âu».

### 4.3 Thông báo đẩy Expo

**Dữ kiện:** ứng dụng xin quyền `POST_NOTIFICATIONS`; nếu được cấp, `getExpoPushTokenAsync` lấy mã đẩy từ Expo (và qua đó từ hạ tầng đẩy của hệ điều hành); mã được gửi cho `notification-register-device`, lưu cùng ngôn ngữ, múi giờ, nền tảng. Gửi đẩy dùng `https://exp.host/--/api/v2/push/send` (Expo). Theo kế hoạch hoàn thiện, chưa có FCM và chưa có nguồn gửi từ máy chủ, nên trên Android hiện có thể chưa lấy được mã; chưa kiểm trên máy thật.

**Lập luận:** Expo là nhà cung cấp dịch vụ giao thông báo thay mặt Nilaza; khai Mã thiết bị (đã có) với mục đích «Chức năng ứng dụng» và «không chia sẻ» là hợp lý, giống Resend và RevenueCat. Mã đẩy là dữ liệu do SDK của bên thứ ba lấy ra ngay trên máy, nên là trách nhiệm của Nilaza khai. Nilaza chưa đọc điều khoản Expo (OF-06).

**Đề xuất:** giữ «Mã thiết bị» đã khai; không khai thêm «chia sẻ» cho Expo trừ khi đọc điều khoản thấy Expo dùng cho mục đích riêng. Nếu Owner chưa định bật đẩy trong closed test, vẫn khai (mã có trong bản dựng).

### 4.4 (Mới) Hàm thông điệp cung hoàng đạo nhận nhiều dữ liệu hơn cần

Ứng dụng gửi cho `ai-daily-zodiac-pulse` ngày giờ nơi sinh, múi giờ, tên gọi, mục tiêu, giọng và tiêu đề 5 mục Nhật ký, dù hàm chỉ cần ngày sinh. Hàm không gọi AI và chỉ ghi ngày/cung/mức đủ/số mục. Không đổi cách khai (đã nằm trong các loại hiện có) nhưng đề xuất một lô giảm dữ liệu; nếu làm, chính sách phải sửa theo.

### 4.5 (Mới) Chưa đăng nhập

Hàm trên và `tarot-guest-draw` nhận yêu cầu không có phiên đăng nhập. Chưa kiểm chúng nhận dữ liệu gì khi chưa đăng nhập hay nhật ký nền tảng ghi gì (địa chỉ mạng). Chưa kết luận; đưa vào gói câu hỏi luật sư.

## 5. Chưa kiểm chứng

- Không mở Play Console; không biết bản khai hiện hiển thị đúng như biên nhận 27/11.
- Định nghĩa «thu thập/chia sẻ/tạm thời» và cách Google phân loại «sức khỏe» lấy từ tài liệu trong repo, chưa đối chiếu lại ngày 18/12.
- Điều khoản dữ liệu của mọi nhà cung cấp AI, Expo, Resend; cấu hình đang chạy trên Supabase; hành vi trên máy thật.
- Chưa luật sư hay chuyên gia chính sách Play nào rà.
