---
title: "Quyền riêng tư"
description: "Chúng tôi chỉ hứa những kiểm soát dữ liệu đã được kiểm chứng trong phiên bản bạn đang dùng."
locale: vi
slug: privacy
updatedAt: 2026-12-09
---

## Thông tin bạn chủ động cung cấp

Tùy tính năng, dữ liệu có thể gồm hồ sơ cá nhân, hồ sơ ngày sinh, câu hỏi, cuộc trò chuyện, trải bài, insight đã lưu và Nhật ký. Trạng thái lưu cục bộ hoặc đồng bộ phụ thuộc vào phiên bản và sẽ được hiển thị trong ứng dụng.

## Dữ liệu nhạy cảm

Không nhập thông tin mà bạn không muốn xử lý. Nilaza không yêu cầu khóa API của nhà cung cấp AI trong ứng dụng di động.

## Danh sách chờ

Khi biểu mẫu sẵn sàng và bạn chủ động đồng ý, Nilaza lưu email, ngôn ngữ, điều bạn quan tâm, thông tin chiến dịch trong các tham số UTM và thời điểm/phiên bản consent để ghi nhận yêu cầu đăng ký trước ra mắt. Dữ liệu được xử lý qua backend Supabase; trình duyệt không có quyền đọc danh sách email. Chỉ trạng thái ghi nhận thành công xác nhận yêu cầu đã lưu; thông báo kết nối chưa sẵn sàng không thu email.

Email dùng cho thông tin ra mắt và cơ hội trải nghiệm sớm theo consent của bạn. Việc gửi xác nhận/cập nhật là bước riêng; không tự đăng ký marketing từ tài khoản ứng dụng. Khi chiến dịch hoạt động, email cập nhật sẽ có cách hủy nhận tin và các trạng thái hủy/bounce/complaint được giữ. Raw email và nội dung biểu mẫu không được đưa vào sự kiện analytics.

Để chặn gửi tự động hàng loạt, máy chủ đếm số lần gửi biểu mẫu từ mỗi địa chỉ mạng (tối đa 10 lần mỗi giờ). Nilaza không lưu địa chỉ mạng gốc, chỉ lưu một mã băm không đảo ngược được cùng số lần gửi; các bản ghi cũ hơn một ngày được xóa trong lần đếm kế tiếp.

Muốn rút email khỏi danh sách chờ, hãy gửi email tới [magicpendigital@gmail.com](mailto:magicpendigital@gmail.com) từ đúng địa chỉ đã đăng ký, tiêu đề "Rút khỏi danh sách chờ Nilaza".

## Lời nhắn riêng Thần số học (khi tính năng được bật)

Mục này chỉ áp dụng khi Nilaza bật tính năng "Lời nhắn riêng" cho tài khoản Premium. Trước khi bật, ứng dụng không gửi gì cho tính năng này.

- **Bạn chủ động gửi:** ứng dụng chỉ gửi sau khi bạn bấm "Gửi" trong hộp giải thích.
- **Dữ liệu được gửi:** các con số Thần số học đã tính trên điện thoại (ví dụ số chủ đạo, năm và tháng cá nhân), mã các khối nội dung và ngôn ngữ. **Không** gửi họ tên, ngày sinh, năm sinh hay tuổi của bạn.
- **Xử lý:** máy chủ Nilaza ghép chữ của các khối nội dung đã soạn sẵn rồi nhờ một mô hình AI (qua nhà cung cấp OpenRouter) viết thành một lời nhắn ngắn. Mã tài khoản của bạn không được gửi cho nhà cung cấp mô hình.
- **Lưu trữ:** Nilaza **không lưu** lời nhắn, các con số hay mã khối. Máy chủ chỉ ghi số lần thử trong ngày và thông tin kỹ thuật (thời điểm, ngôn ngữ, số khối, model đã dùng) để giới hạn một lời nhắn mỗi ngày và theo dõi chất lượng dịch vụ.

## Báo cáo tổng hợp Bản đồ số (khi tính năng được bật)

Mục này chỉ áp dụng khi Nilaza bật tính năng "Báo cáo tổng hợp" cho tài khoản Premium. Trước khi bật, ứng dụng không gửi gì cho tính năng này. Phần 1 của báo cáo được ghép ngay trên điện thoại và không gửi đi đâu.

- **Bạn chủ động gửi:** ứng dụng chỉ gửi sau khi bạn bấm "Gửi" trong hộp giải thích.
- **Dữ liệu được gửi:** các con số Thần số học đã tính trên điện thoại, những chữ số có mặt trong biểu đồ ngày sinh (không gửi số lần lặp lại), các đường đầy hoặc trống, mã các khối nội dung và ngôn ngữ. **Không** gửi họ tên, ngày sinh, năm sinh hay tuổi của bạn.
- **Xử lý:** máy chủ Nilaza ghép chữ của các khối nội dung đã soạn sẵn rồi nhờ một mô hình AI viết thành báo cáo: trước tiên là mô hình Claude của nhà cung cấp Anthropic; nếu không được thì một mô hình DeepSeek qua nhà cung cấp OpenRouter. Các nhà cung cấp này xử lý dữ liệu thay cho Nilaza. Mã tài khoản của bạn không được gửi cho nhà cung cấp mô hình.
- **Lưu trữ:** báo cáo được **lưu trên điện thoại của bạn**, có trong "Xuất dữ liệu" và xóa được ở mục "Báo cáo đã lưu". Nilaza **không lưu** chữ của báo cáo, các con số hay mã khối trên máy chủ; máy chủ chỉ ghi số lần thử trong ngày và thông tin kỹ thuật (thời điểm, ngôn ngữ, số phần, số khối, model đã dùng) để giới hạn số báo cáo mỗi ngày và theo dõi chất lượng dịch vụ.

## Gợi ý Người dẫn trong trò chuyện (từ phiên bản có tính năng này)

Mục này chỉ áp dụng cho phiên bản ứng dụng có dòng «Gợi ý của Nilaza» trong trò chuyện với Người dẫn. Ứng dụng bản cũ không gửi gì cho tính năng này. Gợi ý Hội đồng hiện chưa được bật; trước khi bật, mục này sẽ được cập nhật.

- **Bạn kiểm soát:** lần đầu, ứng dụng hiện một thông báo giải thích và chờ bạn trả lời trước khi đọc tin nhắn cho việc này. Công tắc nằm ở **Tôi → Gợi ý người dẫn và hội đồng** (mặc định bật). Khi bạn tắt, ứng dụng không gửi yêu cầu gợi ý nào và Nilaza không đọc tin nhắn của bạn cho việc này.
- **Dữ liệu được đọc:** tin nhắn mới nhất của bạn và tối đa hai tin nhắn trước đó của bạn (tối đa 3 tin, mỗi tin cắt ở 1.200 ký tự), cùng danh sách mã các Người dẫn bạn có thể mở lúc đó.
- **Xử lý:** máy chủ Nilaza nhờ một mô hình AI (nhà cung cấp xử lý dữ liệu thay cho Nilaza, theo nhà cung cấp và mô hình mặc định của trò chuyện với Người dẫn) chấm mức hợp giữa câu chuyện và từng Người dẫn. Mô hình chỉ trả về số điểm và một mã chủ đề trong danh sách cố định; mọi chữ bạn đọc trong gợi ý do ứng dụng viết sẵn. AI cũng được dùng để nhận biết khi điều bạn kể có vẻ nặng nề hoặc riêng tư; lúc đó Nilaza không gợi ý và giữ im lặng 24 giờ. Đây không phải là đánh giá hay chẩn đoán sức khỏe tâm lý. Tin nhắn có dấu hiệu khủng hoảng vẫn được trả lời bằng thẻ hỗ trợ 115 như thường lệ và không bao giờ bị thay bằng một gợi ý.
- **Lưu trên máy chủ:** Nilaza **không lưu** chữ của các tin nhắn đã đọc cho việc này hay bản tóm tắt. (Tin nhắn trò chuyện của bạn vẫn được lưu như mọi cuộc trò chuyện khác, ngoài tính năng này.) Máy chủ ghi một sự kiện kỹ thuật gắn với tài khoản gồm: có gợi ý hay không và lý do (kể cả lý do «nội dung có vẻ nặng nề hoặc riêng tư»), mã chủ đề, cờ chủ đề riêng tư, mã Người dẫn được gợi ý, thời gian xử lý, model đã dùng và độ tin cậy. Mã chủ đề được ghi kể cả khi Nilaza quyết định không hiện gợi ý (ví dụ chủ đề sức khỏe, mất mát, bị kiểm soát). Với bản tóm tắt mang theo, máy chủ chỉ ghi lý do, thời gian xử lý và độ dài bản tóm tắt, không ghi chữ; ngoài ra có bộ đếm số lần thử trong ngày. Nhật ký kỹ thuật của mỗi lần gọi AI (thời điểm, mô hình, độ dài chữ; không có chữ của bạn) được giữ khoảng 30 ngày. Tất cả được xóa khi bạn xóa tài khoản.
- **Mang theo khi mở cuộc trò chuyện mới:** khi bạn chạm «Mở cuộc trò chuyện mới», ô «Mang theo tin nhắn vừa rồi và bản tóm tắt cuộc trò chuyện trước» được chọn sẵn. Ngay khi phòng mới mở (nếu bạn đã gửi ít nhất 2 tin trong cuộc trò chuyện cũ), Nilaza nhờ AI đọc tối đa 8 lượt gần nhất của cuộc trò chuyện hiện tại (cả lượt của bạn và của Người dẫn, mỗi lượt cắt ở 600 ký tự) để viết một bản tóm tắt tối đa 600 ký tự. Yêu cầu này chạy ngay cả khi sau đó bạn bỏ chọn ô; khi bỏ chọn, kết quả bị bỏ và không có gì được gửi cho Người dẫn mới. Nếu bản tóm tắt chưa tạo được hoặc không dùng được, ứng dụng gửi thay bằng tối đa 3 tin nhắn gần nhất của cuộc trò chuyện (ghi rõ ai nói; các dòng có dấu hiệu khủng hoảng bị bỏ). Nội dung này được gửi kèm các tin nhắn bạn gửi cho Người dẫn mới trong cuộc trò chuyện đó (cho đến khi bạn bắt đầu cuộc trò chuyện khác) và bạn có thể chạm «Xem» để đọc đúng nội dung đó. Nilaza không lưu bản tóm tắt thành mục riêng; tin nhắn bạn gửi đi được lưu như mọi tin nhắn khác.
- **Trên điện thoại của bạn:** ứng dụng chỉ nhớ các mã và thời điểm: công tắc, việc bạn đã xem thông báo, lần gần nhất có gợi ý, các lần bạn chọn «Ở lại đây» (kèm mã Người dẫn và mã chủ đề) và thời gian nghỉ giữa các gợi ý, cùng nhật ký sự kiện trên máy ghi mã kết quả (ví dụ đã hiện gợi ý hay chưa, lý do dạng mã; không gửi lên máy chủ). Không lưu chữ tin nhắn hay nhãn nào về bạn. Dữ liệu này mất khi bạn gỡ ứng dụng hoặc xóa dữ liệu ứng dụng.

## Mua gói Premium

- **Thanh toán:** do Google Play xử lý. Nilaza không nhận và không lưu số thẻ hay thông tin thanh toán của bạn.
- **Nhà cung cấp quản lý đăng ký:** Nilaza dùng **RevenueCat** (RevenueCat, Inc.) để xác nhận giao dịch với Google Play và theo dõi trạng thái gói. Khi bạn mua hoặc khôi phục, ứng dụng gửi cho RevenueCat mã người dùng Nilaza (một mã ngẫu nhiên, không phải email hay tên). RevenueCat nhận từ Google Play và lưu lịch sử mua của mã đó: gói đã mua, thời điểm mua, kỳ hạn, trạng thái gia hạn hoặc hủy, kèm thông tin kỹ thuật cần để giao dịch hoạt động. RevenueCat xử lý dữ liệu này thay cho Nilaza.
- **Trên máy chủ Nilaza:** chúng tôi lưu trạng thái gói của tài khoản (có Premium hay không, trạng thái, ngày hết kỳ, mã sản phẩm, môi trường thử nghiệm hay thật) để mở các tính năng Premium. Chúng tôi không lưu giá, email hay thông tin thanh toán trong bản ghi này.
- **Mã hóa khi truyền:** dữ liệu giữa ứng dụng, Google Play, RevenueCat và máy chủ Nilaza đi qua kết nối HTTPS.

## Xóa tài khoản

Khi bạn xóa tài khoản, Nilaza xóa trạng thái gói trên máy chủ và yêu cầu RevenueCat xóa hồ sơ khách hàng cùng lịch sử mua gắn với mã người dùng của bạn. Google Play vẫn giữ hồ sơ giao dịch theo chính sách của Google, và **gói đăng ký không tự hủy**: hãy hủy trong Google Play.

Cách xóa tài khoản và dữ liệu nào bị xóa: xem [Xóa tài khoản và dữ liệu](/vi/account-deletion).
