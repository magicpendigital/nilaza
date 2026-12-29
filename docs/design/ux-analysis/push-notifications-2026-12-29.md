# Phân tích UX: «Báo cho tôi khi kết quả sẵn sàng» (29/12/2026)

> Bước 1–3 của cổng thiết kế (`nilaza-ux-design-gate`). Chưa có mã giao diện. Quyết định hướng đi của Owner: [`docs/proposals/PUSH_NOTIFICATIONS_PLAN_2026-12-26.vi.md`](../../proposals/PUSH_NOTIFICATIONS_PLAN_2026-12-26.vi.md) mục 5b.

## 0. Tiêu đề
- **Mã việc:** `push-notifications-2026-12-29` (đợt N1 trong kế hoạch N0–N4).
- **Màn trong phạm vi:** (1) lời mời «Báo cho bạn khi xong?» ở lúc chờ báo cáo dài (Tarot AI, Chiêm tinh AI, Bản đồ số, Hội đồng); (2) cùng lời mời trong phòng chat khi Người dẫn trả lời chậm; (3) kết quả xin quyền (đồng ý / từ chối / bị chặn hẳn); (4) thông báo trên màn khóa và đích khi chạm; (5) mục cài đặt Tôi → Thông báo; (6) câu báo lỗi mới thay câu «Chưa bật được thông báo trên máy».
- **Bản vẽ đã có (tra `docs/design/ARTIFACT_REGISTRY.json`):** chưa có mục nào phủ lời mời xin quyền thông báo. Các mục liên quan để **tái dùng, không vẽ lại**: `chat-room-v5-2026-12-15` (phòng chat, trạng thái đang gõ), `ios-android-main-screens-2026-12-25` (khung iOS/Android), `dot1-main-2026-12-24` (thành phần: tấm trượt, chip, nút), `theme-switch-2026-12-05` (Tôi → Giao diện, mẫu hàng cài đặt), `nil-pricing-2026-12-05` (tờ xác nhận). Kết luận: **thiếu bản vẽ** → vẽ trang mới trên canvas hiện có.
- **Rà tác động hệ thống (bước 1):**
  - *Lối vào/thoát:* từ màn chờ AI đã có `GenerationActivityBubble` (bong bóng việc đang chạy) và thông báo trong app `ai_response_ready`; lối vào mới là thông báo hệ thống chạm vào mở đúng màn (`targetRoute`/`targetMode`/`personaId` đã có). Nút Back từ màn đích về đúng chỗ trước đó.
  - *Dữ liệu:* đọc/ghi tùy chọn thông báo (`notificationPreferences`), đăng ký thiết bị (`device_push_tokens`), sự kiện thông báo (`notification_events`, chỉ ở N3). Admin cần thấy số liệu tổng hợp (đã đăng ký, gửi, lỗi); không thấy nội dung riêng tư.
  - *Chia sẻ, thanh toán:* không đụng. Không gắn Premium hay Nil vào việc bật thông báo.
  - *Ngoại tuyến/khách:* khách không có tài khoản thì không có thông báo đẩy từ máy chủ; vẫn có thể nhận thông báo cục bộ nếu app còn sống.
  - *Trợ năng:* nhãn TalkBack cho nút và hộp xin quyền, thứ tự focus, chữ 150–200%, giảm chuyển động, tương phản cả hai giao diện.
  - *Tính năng liên quan:* Tarot, Chiêm tinh, Bản đồ số, Hội đồng, chat Người dẫn/Oracle, Tôi → Thông báo, Hộp thư trong app.

## 1. Mục tiêu người dùng
- **Nhóm khách hàng chính:** người dùng đang chờ một kết quả AI dài (cảm xúc – tự phản chiếu; sâu sắc – mentor) và người dùng chat với Người dẫn trả lời chậm.
- **«Khi tôi** đang chờ AI đọc bản đồ sao của mình, **tôi muốn** thoát ra làm việc khác mà vẫn biết khi nào xong, **để tôi** không phải canh màn hình».
- **Thành công theo lời họ:** «Mình thoát ra, lát sau có thông báo, bấm vào là đúng kết quả của mình».
- **Rời đi nếu:** bị hỏi quyền quá sớm hoặc quá nhiều lần; thông báo bấm vào mà không ra đúng nội dung; thông báo kêu giữa đêm.

## 2. Bối cảnh và cảm xúc
- Họ vừa bấm một việc AI cần thời gian (30 giây tới vài phút) → hơi sốt ruột, tò mò, chưa muốn bị làm phiền bằng hộp hệ thống.
- Họ đã **thấy lợi ích** (đang chờ) nên đây là lúc xin quyền dễ được đồng ý nhất.
- **Giọng điệu dòng đầu:** nhẹ, thân thiện, nói đúng việc: «Báo cho bạn khi xong nhé?», không ép, không hù («đừng bỏ lỡ»).

## 3. Mô hình hành vi
- Người dùng thường **không đọc hết một tấm trượt dài**: tối đa một câu giải thích, hai nút (đồng ý / để sau).
- Vùng ngón cái: hai nút ở đáy tấm trượt; nút chính ở bên phải/dưới.
- Gián đoạn: app xuống nền, khóa màn hình, cuộc gọi — chính là lúc thông báo cần chạy.
- **Giới hạn kỹ thuật phải nói thật:** thông báo cục bộ (N2) chỉ chạy khi hệ điều hành còn giữ app ở nền; chỉ thông báo đẩy (N3, có FCM) mới đến khi app đã bị tắt. Bản vẽ có hai biến thể lời hứa.

## 4. Khả năng tìm thấy nội dung
| Khối | Ở đâu | Người dùng tìm thế nào | Nguy cơ bỏ sót |
|---|---|---|---|
| Lời mời xin quyền | Tấm trượt đáy khi AI bắt đầu chạy; hoặc dòng nhỏ dưới «đang gõ» trong phòng chat | Tự hiện đúng lúc, một lần | Bị gạt đi vì tưởng quảng cáo → dòng giải thích một câu |
| Công tắc «Báo khi kết quả sẵn sàng» | Tôi → Thông báo | Hàng cài đặt có dòng trạng thái | Người dùng đã từ chối không biết bật lại → có nút «Mở Cài đặt» |
| Kết quả sau khi chạm thông báo | Màn kết quả/phòng chat đúng chỗ | Thông báo mở thẳng đích | Mở nhầm màn → kiểm trong N2 |

Mọi khối đều có bước kế tiếp rõ; không có trạng thái được chọn sẵn trông như kết luận (nút «Để sau» và «Báo cho tôi» ngang hàng về trọng lượng chữ, nút chính chỉ nổi hơn bằng màu).

## 5. Phản hồi cho mọi hành động
| Hành động | Phản hồi tức thì | Tiến trình | Kết quả hiện ở đâu | Cuộn/focus | Lỗi và thử lại |
|---|---|---|---|---|---|
| Chạm «Báo cho tôi» | Nút đổi sang «Đang xin quyền…» (dưới 100ms) | Hộp quyền hệ thống | Thanh trạng thái trong bong bóng: «Sẽ báo cho bạn khi xong» | Focus về nội dung chờ | Từ chối: dòng «Bạn vẫn thấy kết quả trong app» |
| Quyền bị chặn hẳn | Dòng giải thích | — | Nút «Mở Cài đặt» | — | Không hỏi lại trong app |
| Thông báo đến | Rung/âm mặc định kênh `nilaza-reflections` | — | Màn khóa | Chạm → đích | Đích không còn → mở Trang chủ + Hộp thư |
| Tắt công tắc | Công tắc đổi ngay | — | Dòng trạng thái «Đã tắt» | — | Lỗi mạng: giữ lựa chọn cục bộ, thử đồng bộ lại |

## 6. Tâm lý mua
Không gắn với Premium hay Nil. Đã kiểm tra **không có**: đếm ngược, khan hiếm giả, giảm giá giả, câu gây tội lỗi («đừng bỏ lỡ…»), nội dung đoán số phận trong thông báo.

## 7. Khoảnh khắc chia sẻ
Không có. Thông báo không chứa nội dung bài đọc nên không thể chụp màn hình lộ chuyện riêng.

## 8. Danh sách trạng thái (mỗi mục phải có bản vẽ)
| Trạng thái | Thiết kế / lời |
|---|---|
| Chưa hỏi lần nào (chưa xác định quyền) | Tấm trượt «Báo cho bạn khi xong?» |
| Đã đồng ý (đã cấp quyền) | Bong bóng «Sẽ báo cho bạn khi xong»; không hỏi lại |
| Vừa từ chối trong hộp hệ thống (còn hỏi lại được) | Dòng nhẹ: «Không sao, kết quả vẫn ở đây»; lần sau hỏi lại tối đa **một** lần |
| Bị chặn hẳn (từ chối hai lần) | Không hỏi trong app; Tôi → Thông báo có «Mở Cài đặt» |
| Thiết bị chưa dùng được thông báo đẩy (thiếu FCM, N2) | Biến thể hứa ít hơn: «báo khi app còn chạy nền»; câu lỗi trung thực thay câu cũ |
| Giờ yên lặng 22:00–07:00 | Không đẩy; kết quả vẫn ở Hộp thư; dòng giải thích trong cài đặt |
| Đã chạm trần 3 thông báo/ngày | Không đẩy thêm; kết quả vẫn ở trong app; không báo lỗi cho người dùng |
| Khách (chưa đăng nhập) | Chỉ biến thể cục bộ, kèm một dòng nói thật |
| Ngoại tuyến | Lời mời vẫn hiện; việc AI đang chạy phụ thuộc mạng, không hứa gì thêm |
| Chat nhạy cảm (an toàn) | Thông báo chung chung, không nêu tên Người dẫn hay chủ đề; **không bao giờ** đẩy nội dung khủng hoảng |
| Chữ 150% và 200%, máy 360 dp | Tấm trượt cuộn được, nút không bị cắt |
| Giao diện sáng và tối | Dùng vai màu ngữ nghĩa của Design System |
| Giảm chuyển động | Không hoạt ảnh lặp; hiện trạng thái cuối ngay |
| TalkBack | Nhãn nút «Báo cho tôi khi kết quả sẵn sàng», «Để sau»; thông báo hệ thống đọc được |

## 9. Câu hỏi cho Owner
1. *(không chặn)* Sau đăng ký có thêm **một dòng giới thiệu nhẹ** ở màn bắt đầu («Nilaza có thể báo khi kết quả sẵn sàng»), không bật hộp hệ thống? Mặc định trong bản vẽ: **có**, ở dạng tùy chọn để Owner bỏ nếu không thích.
2. *(chặn duyệt chữ)* Câu chữ trên tấm trượt, trên thông báo và câu lỗi mới: bản nháp trong bản vẽ; **chữ chỉ được áp dụng khi Owner duyệt**, qua `nilaza-content-review`.
3. *(không chặn)* Số lần hỏi lại sau khi từ chối: mặc định **tối đa 2 lần tổng cộng** trong app (một lần ở báo cáo dài, một lần ở chat), rồi thôi.

## 10. Giả thuyết cho hội đồng khách hàng tấn công
- H1: người dùng đồng ý nhiều hơn khi được hỏi lúc đang chờ AI so với lúc vừa đăng ký.
- H2: câu «Báo cho bạn khi xong?» đủ rõ để không cần giải thích thêm về quyền hệ thống.
- H3: người dùng hiểu biến thể «chỉ khi app còn chạy nền» mà không thất vọng.
- H4: thông báo chung chung vẫn đủ hấp dẫn để chạm vào.
- H5: một dòng giới thiệu sau đăng ký không bị coi là quảng cáo.
