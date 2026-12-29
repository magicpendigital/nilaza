# Kế hoạch thông báo đẩy «báo khi kết quả AI sẵn sàng» (26/12/2026)

> Trạng thái: **Owner đã trả lời 6 câu (29/12, mục 5b); chưa có mã nào được viết.** Việc kế tiếp là N1 (bản mẫu), chưa được viết mã giao diện khi Owner chưa duyệt bản mẫu. Nguồn: Owner báo lỗi E3 khi thử bản 13 (21/12) và chọn «làm trọn thông báo đẩy» (26/12).

## 1. Điều Owner muốn
1. Xin quyền thông báo đúng lúc, không để người dùng bấm «bật» rồi nhận lỗi.
2. Khi người dùng bấm tính năng phân tích cần AI chạy lâu (bản đồ sao, Tarot AI, Bản đồ số...) và **chưa** đồng ý thông báo, hỏi «Báo cho bạn khi kết quả sẵn sàng?». Người dùng có thể thoát hoặc xem việc khác, thông báo gọi họ quay lại.
3. Owner cũng đề nghị xin quyền ngay sau khi đăng ký xong. Đề xuất của mình ở mục 4.

## 2. Hiện trạng (đọc từ mã trên `main`, chưa thử trên máy)
| Phần | Có sẵn | Thiếu |
|---|---|---|
| App | Xin quyền và lấy mã thiết bị (`apps/mobile/src/notifications.ts`); đăng ký thiết bị lên máy chủ; nhắc cục bộ «Nhắc lá bài hôm nay» chạy tốt; `beginGenerationActivity` đã theo dõi việc AI đang chạy | Không có tệp cấu hình FCM (`googleServicesFile` trống trong `app.json`) nên Android không lấy được mã đẩy; câu báo lỗi gộp chung «bị từ chối quyền» và «hệ thống chưa sẵn sàng»; không có màn xin quyền đúng lúc |
| Máy chủ | Bảng `device_push_tokens`, `notification_events`, `notification_deliveries`; hàm `notification-register-device`, `notification-dispatch` (gửi qua Expo Push) | `notification-dispatch` chỉ chạy khi **quản trị viên** gọi; không có chỗ nào tạo sự kiện khi AI xong; không có lịch chạy tự động |
| Cấu hình | Dự án EAS có `projectId` | Dự án Firebase, khóa FCM nạp vào EAS |

Nguyên nhân E3 (suy luận từ mã, **chưa đọc nhật ký lỗi trên máy thật**): app xin được quyền nhưng `getExpoPushTokenAsync()` thất bại vì thiếu FCM, nên luôn báo «Chưa bật được thông báo».

## 3. Các đợt làm (làm theo thứ tự; mỗi đợt một PR nhỏ, Owner duyệt từng lần)
| Đợt | Việc | Ai làm | Cổng duyệt |
|---|---|---|---|
| **N0** | Việc nền do Owner làm: tạo dự án Firebase cho gói `com.nilaza...` (tên gói lấy từ `app.json`), tải `google-services.json`, nạp vào EAS (biến tệp), tải khóa dịch vụ FCM V1 lên EAS (Credentials) | **Owner** (mình soạn hướng dẫn từng bước) | Owner tự làm, mình không đọc khóa |
| **N1** | Màn thiết kế: lời mời «Báo cho bạn khi kết quả sẵn sàng?» ở màn chờ AI; câu báo lỗi trung thực (từ chối quyền / máy chưa hỗ trợ); đường vào cài đặt hệ thống khi quyền bị từ chối hẳn. Bản mẫu trên Artifact + hội đồng khách hàng giả định | Sonnet (thiết kế, chữ) | **Owner duyệt bản mẫu trước khi viết mã** (CLAUDE.md, cổng thiết kế) |
| **N2** | App: xin quyền đúng lúc; giữ việc AI đang chạy khi người dùng rời màn và hiện kết quả lúc quay lại; **thông báo cục bộ khi xong** (chạy được ngay cả khi chưa có FCM, nhưng không tin cậy nếu Android tắt app) | Opus viết mã, Sonnet viết kiểm tra | Owner duyệt gộp |
| **N3** | Máy chủ: khi bài AI hoàn tất, ghi `notification_events` (`ai_result_ready`, nội dung **chung chung**, đích là màn kết quả); worker gửi tự động (không cần quản trị viên gọi), tôn trọng tùy chọn người dùng, giờ yên lặng, giới hạn tần suất; xóa mã thiết bị khi người dùng thu hồi hoặc xóa tài khoản | Opus (bảo mật + SQL) | **Owner duyệt SQL và deploy hàm từng lần** |
| **N4** | Dựng AAB mới, thử trên máy thật (Android 16): xin quyền, bật, thoát app rồi nhận thông báo, chạm vào mở đúng màn, tắt trong cài đặt thì dừng | Owner thử, Sonnet viết kịch bản | Owner xác nhận |

## 4. Khuyến nghị của mình (Owner quyết)
- **Không xin quyền ngay sau khi đăng ký.** Android chỉ hiện hộp xin quyền được vài lần; bị từ chối hai lần thì phải vào cài đặt hệ thống. Người dùng mới chưa biết thông báo mang lại gì nên tỉ lệ từ chối cao. Nên xin **đúng lúc họ thấy lợi ích** (đang chờ kết quả AI), kèm lời giải thích một câu. Sau khi đăng ký chỉ cần một dòng giới thiệu nhẹ, không bật hộp hệ thống.
- **Thông báo đẩy chỉ nói chung chung** («Kết quả của bạn đã sẵn sàng»), **không** chép nội dung bài đọc, vì thông báo hiện trên màn khóa và có thể đi qua máy chủ của Google/Expo.
- **Chỉ báo cho các báo cáo dài và chỉ một lần mỗi kết quả**, không báo cho từng tin nhắn chat. Giờ yên lặng mặc định 22:00–07:00 theo múi giờ máy; tối đa 3 thông báo đẩy mỗi ngày.
- **Làm N2 song song với N0**: bản cục bộ có giá trị ngay và không cần chờ Firebase.

## 5. Sáu câu cần Owner trả lời
1. **Thời điểm xin quyền:** (a) ngay sau đăng ký, (b) đúng lúc chờ AI — *mình khuyên* — hay (c) cả hai (sau đăng ký chỉ giới thiệu, không bật hộp hệ thống)?
2. **Nội dung thông báo đẩy** chung chung như trên — duyệt?
3. **Phạm vi:** chỉ báo cáo dài (bản đồ sao, Tarot AI, Bản đồ số, Chiêm tinh) hay thêm cả phòng chat khi Người dẫn trả lời chậm? *Mình khuyên chỉ báo cáo dài.*
4. **Tài khoản Firebase:** dùng tài khoản Google nào để tạo dự án (cần bạn là chủ sở hữu)?
5. **Giờ yên lặng và trần 3 thông báo/ngày** như trên — duyệt, hay đổi con số?
6. **Làm N2 (bản cục bộ) trước khi Firebase xong** — đồng ý?

## 5b. Owner trả lời (29/12/2026)
1. **Thời điểm xin quyền:** theo đề xuất của mình (đúng lúc chờ AI; sau đăng ký chỉ giới thiệu nhẹ, không bật hộp hệ thống).
2. **Nội dung thông báo đẩy chung chung:** duyệt.
3. **Phạm vi:** báo cáo dài **và cả phòng chat khi người dùng đã thoát ra trước lúc Người dẫn trả lời xong**. Phần chat cần kiểm xem máy chủ có viết xong câu trả lời khi app đã đóng kết nối hay không (xem mục 5c).
4. **Tài khoản Firebase:** Owner tự thiết lập rồi gửi lại thông tin cần thiết (không gửi khóa qua chat).
5. **Giờ yên lặng 22:00–07:00 và trần 3 thông báo đẩy mỗi ngày:** duyệt.
6. **Làm N2 (bản cục bộ) trước khi Firebase xong:** đồng ý.

Các câu trả lời là quyết định hướng đi. Chúng **không** thay cho các duyệt riêng ở mục 6 (khóa FCM/EAS, SQL, deploy, bản dựng).

## 5c. Điều cần kiểm khi vào N2/N3 (chưa kiểm chứng)
- Với phòng chat: khi người dùng thoát màn lúc Người dẫn đang trả lời, hàm `ai-persona-chat` có lưu xong câu trả lời và app có nhận lại được khi quay lại không; nếu chưa thì phải sửa trước khi thông báo đẩy có ý nghĩa.
- Tách «thông báo cục bộ khi xong» (N2) và «thông báo đẩy từ máy chủ» (N3) để người dùng không nhận hai thông báo cho một kết quả.
- Bản mẫu N1 phải phủ cả hai điểm vào: màn chờ báo cáo dài và phòng chat khi Người dẫn trả lời chậm.

## 6. Việc cần Owner duyệt riêng theo CLAUDE.md
Đặt hoặc nạp khóa FCM/EAS (N0), chạy SQL và deploy hàm (N3), đổi cài đặt EAS hay Play, dựng và phát hành bản mới (N4). Duyệt kế hoạch này **không** thay cho các việc đó.

## 7. Chưa kiểm chứng
- Nguyên nhân E3 trên máy thật (chưa có nhật ký lỗi).
- Độ tin cậy của thông báo cục bộ khi Android tắt app nền (Android 16 có thể hạn chế).
- Hành vi hộp xin quyền Android 13+ trên máy của Owner.
- Chi phí và giới hạn của Expo Push/FCM ở quy mô thử nghiệm.
- Phần máy chủ chưa kiểm tra: tên bảng, chính sách RLS và hàm đã deploy trên Singapore có khớp với mã trong repo hay không (cần đọc khi vào N3, theo sổ migration).
