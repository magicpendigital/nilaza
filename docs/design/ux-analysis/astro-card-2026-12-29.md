# Phân tích UX: Thẻ bản đồ sao cá nhân, trả phí theo lượt (29/12/2026)

> Trạng thái: **nháp để thiết kế**, chưa có mã. Ý của Owner (13:56 hôm nay, qua phiên trò chuyện kia) và lời «Đồng ý vẽ mẫu» gõ trong phiên này chỉ cho phép **vẽ mẫu để duyệt**. Chưa cho phép viết mã, tạo sản phẩm Google Play, đổi dữ liệu hay gộp vào `main`.
> Đã kiểm chứng (đọc mã/tài liệu): mục 1 và các dòng ghi «đọc mã». **Chưa kiểm chứng:** mọi con số giá, tỷ lệ mua, chính sách cửa hàng, khả năng xuất ảnh in.

## 0. Tiêu đề và phạm vi

Một sản phẩm số mới, độc lập với trang bán tranh bản đồ sao: ảnh «thẻ bản đồ sao» đẹp, vẽ bằng mã từ số liệu bản đồ sao của chính người dùng. Xem trước miễn phí có dấu chìm; trả phí theo lượt để nhận bản nét (hình nền điện thoại hoặc khổ in); Premium được tặng 1 thẻ. Hàng vật lý là tương lai, **ngoài phạm vi**.

## 1. Hiện trạng liên quan (đọc mã/tài liệu)

- Thẻ chia sẻ miễn phí (`apps/mobile/src/features/share/`) cố ý **không in** câu hỏi, ghi chú, tâm trạng, ngày/giờ/nơi sinh và tên (xây bằng cách chỉ nhận các trường công khai). Thẻ trả phí phải đẹp hơn hẳn nhưng **không được làm yếu quy tắc riêng tư này một cách âm thầm**: mọi thứ in thêm là do người dùng tự bật, mặc định tắt.
- Màn Chiêm tinh đã có bánh xe và hình học vị trí (`ZodiacWheel.tsx`, `chartGeometry.ts`), nên số liệu để vẽ thẻ có sẵn trên máy. **Chưa kiểm:** xuất ảnh ở độ phân giải in (ví dụ 2000×3000 px) có chạy được trên máy yếu không; `captureShareCard.ts` hiện phục vụ thẻ chia sẻ cỡ nhỏ.
- Thanh toán: mã RevenueCat xong nhưng **chưa có sản phẩm Play, offering, khóa SDK**; `premiumOnSale:false`; closed test mọi tài khoản đăng nhập là Premium. Bán thẻ lẻ cần một sản phẩm dùng một lần trên Play (việc cấu hình Play do Owner duyệt riêng).
- Quy tắc Owner: không đếm ngược, không giảm giá giả, không khan hiếm giả; giá/chu kỳ/hủy phải rõ ở bước mua; giọng tích cực, không vận mệnh.

## 2. Mục tiêu người dùng (JTBD)

«Tôi muốn có một hình đẹp, của riêng tôi, để làm hình nền hoặc in treo, nhắc tôi về bản thân mình.» Không phải để đọc luận giải. Giá trị là cảm xúc sở hữu và thẩm mỹ.

## 3. Bối cảnh và cảm xúc

Người vừa xem xong bản đồ sao của mình, đang tò mò và hơi tự hào. Thời điểm mời hợp lý nhất: **ngay sau khi xem kết quả Chiêm tinh**, không phải lúc mở app, không chặn luồng đọc. Người đang buồn/khủng hoảng không được mời (không đặt lối vào ở luồng an toàn hay phòng chat).

## 4. Hành vi

Người dùng lướt, so mẫu bằng vuốt ngang, ngón cái ở dưới màn hình. Thẻ phải xem trọn trên một màn hình; đổi khổ phone/in một chạm. Hình nền cần vừa màn hình điện thoại (9:19,5); khổ in 2:3.

## 5. Khả năng tìm thấy

Lối vào 1: dưới kết quả Chiêm tinh («Tạo thẻ của bạn»). Lối vào 2: Hôm nay/Hồ sơ (một dòng, không chiếm chỗ nội dung chính). Premium thấy «Bạn có 1 thẻ tặng». Không giấu sau menu, không bật sẵn thứ gì làm tăng giá.

## 6. Phản hồi cho từng hành động

Tạo ảnh (đang vẽ, xong, lỗi, thử lại), thanh toán (đang chờ, thất bại/hủy, thành công), lưu vào thư viện, đặt hình nền: mỗi việc nói kết quả ở đâu và có nút tiếp theo. Mua xong phải tải được ngay và **tải lại miễn phí** lần sau.

## 7. Tâm lý mua

Giá trị trước lời mời: xem trước bằng **chính bản đồ của họ** (có dấu chìm) là động lực mạnh nhất. Một mức giá rõ, «một lần, không tự gia hạn», nói rõ nhận được gì (độ phân giải, hai khổ). Không đánh số khan hiếm, không đồng hồ, không giá gạch. Premium: tặng 1 thẻ là phần thưởng giá trị, không phải bẫy nâng cấp. Mức giá thử và tỷ lệ chuyển đổi trong closed test là **giả thuyết** cần đo, không phải số liệu thị trường.

## 8. Khoảnh khắc chia sẻ

Thẻ trả phí có thể bị chia sẻ/in công khai: nếu người dùng bật tên hoặc ngày sinh, ai nhìn thẻ cũng thấy. Công tắc phải nói thẳng điều đó. Thẻ chia sẻ miễn phí giữ nguyên, không bị thay.

## 9. Trạng thái cần có bản vẽ

Khách chưa đăng nhập · Free · Premium còn thẻ tặng · Premium hết thẻ · chưa có bản đồ (chưa nhập ngày sinh) · đang tạo ảnh · tạo lỗi · mất mạng · thanh toán đang chờ · thanh toán thất bại/hủy · đã mua trước đó (tải lại) · cỡ chữ 150% · tên dài nhiều dấu · theme sáng.

## 10. Câu hỏi cho Owner (sẽ gom sau bản vẽ)

Mức giá thử và cách đo (mua thật bằng tài khoản thử license-tester, hay màn «chưa mở bán» có nói rõ); tặng 1 thẻ cho Premium hay chỉ ưu đãi; có cho in tên mặc định hay luôn tắt; mẫu nào đi tiếp; khi nào cấu hình sản phẩm Play (việc Owner).

## 11. Giả thuyết cho hội đồng khách hàng tấn công

1. Xem trước có dấu chìm khiến người dùng thấy «bị chặn», không thấy giá trị. 2. Giá cao hơn giá trị cảm nhận của một hình ảnh. 3. Người dùng không hiểu khác biệt với thẻ chia sẻ miễn phí. 4. Lo ngại riêng tư khi thẻ in tên/ngày sinh. 5. Nghi ngờ «một lần» có thật không tự gia hạn không.
