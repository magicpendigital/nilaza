# Phân tích UX: bốn màn phía khách của Dữ liệu & quyền riêng tư và Gói (14/12/2026)

Phạm vi: bốn màn mà Admin vòng 3 đã đòi nhưng chưa vẽ (xem `docs/design/admin/admin-v3-owner-decisions-2026-12-14.vi.md`, mục «Điều phải làm trước khi bật cho khách»). Đây là **màn trong app khách**, nên đi đủ cổng thiết kế và panel khách hàng với các chân dung liên quan. Chưa viết mã.

## 0. Bốn màn

| Mã | Màn | Đặt ở đâu trong app hiện tại |
|---|---|---|
| C1 | **Thông báo lưu trữ và xóa** (nhắc ngày 60 và 85, chi tiết, ba lựa chọn Giữ lại / Tải về / Xóa ngay, trạng thái «đã lưu trữ» trong danh sách «Lịch sử») | Mục «Lịch sử» của từng Người dẫn và của Hội đồng (nay chỉ có sheet «Tiếp tục cuộc trò chuyện»); hộp thư trong app (`notifications/InboxScreen`) |
| C2 | **Sổ ghi nhớ của tôi** (xem, sửa, xóa từng mục, xóa tất cả, tắt) | Tôi › Riêng tư & dữ liệu (nay chỉ có một hàng «Xuất hoặc xóa dữ liệu trên máy») |
| C3 | **Gói Free của bạn** và dùng thử hết hạn | Tôi › Gói của bạn (nay hiện «Premium» hoặc «Gói miễn phí»; chưa có báo dùng thử) |
| C4 | **Ai đọc được chuyện bạn kể** (trang quyền riêng tư dạng lời thường) | Tôi › Riêng tư & dữ liệu, liên kết từ C1 và C2 |

Không vẽ lại: Giá/Nil/Thu chi (entry `nil-pricing-2026-12-05`), màn Paywall; chỉ đặt lối vào tới chúng.

## 1. Rà tác động hệ thống

| Hạng mục | Tác động |
|---|---|
| Lối vào, lối ra | C1 xuất hiện khi người dùng **mở app hoặc mở Lịch sử**, không bao giờ chen vào giữa lúc đang trò chuyện. C2 và C4 từ Tôi › Riêng tư & dữ liệu. C3 từ Tôi › Gói của bạn. Back về đúng chỗ đã mở. |
| Dữ liệu đọc/ghi (hiện có) | Tin nhắn lưu **chữ thường** ở máy chủ (`chat_messages`), nhãn `chat_sessions.status` đã có `active/archived/deleted`; phía máy còn bản cục bộ. **Chưa có** hạn lưu trữ, mốc nhắc, Sổ ghi nhớ, xuất cuộc trò chuyện phía máy chủ. Mọi nút trong bốn màn nếu chưa có backend phải ghi «chưa có mã» trong ghi chú, và **bản phát hành không bật khi backend chưa có**. |
| Chia sẻ | Không có chia sẻ ngoài. Sổ ghi nhớ và trang quyền riêng tư không có nút chia sẻ. |
| Premium | Sổ ghi nhớ thuộc Premium (quyết định Owner). Người dùng Free thấy **mô tả** và dòng «có trong Premium», không đòi mua, không khóa mờ nội dung của chính họ. |
| Thông báo | Mặc định chỉ trong app (thẻ trong Lịch sử và hộp thư). Thông báo đẩy chỉ khi người dùng đã bật và chỉ nội dung chung chung, không có tên Người dẫn hay chữ trong cuộc trò chuyện. |
| Chế độ khách (chưa đăng nhập) | Cuộc trò chuyện chỉ ở máy, không có hạn 30/90 phía máy chủ: C1, C2 không áp dụng; C4 nói đúng điều này. |
| Khả năng tiếp cận | Phông 150-200%, TalkBack đọc đủ trạng thái («còn 25 ngày trước khi xóa»), hai nút có cùng trọng lượng, không chỉ dựa vào màu, tôn trọng giảm chuyển động, tương phản đạt cả hai giao diện Sáng/Tối. |
| Tính năng liên quan | Chat 1-1 (`PersonaChatRoom`), Hội đồng (`AiCouncilRoom`), Gợi ý Người dẫn (`GuideFit`, đã có sheet tóm tắt «cái Người dẫn mới đọc», dùng làm mẫu cho Sổ ghi nhớ), Xóa tài khoản (`DeleteAccountPanel`), Paywall. |
| An toàn | Thông báo xóa **không** kèm lời mời mua gói, không dùng giọng đe dọa mất mát. Nếu luồng khủng hoảng đang mở thì không hiện. Chỉ nhắc 115 khi cần, theo luật chung. |

Sự thật hiện tại phục vụ C4 (đã khảo sát mã, chưa xác nhận với Owner): tin nhắn được gửi cho nhà cung cấp mô hình AI để trả lời (nhà cung cấp đang bật trong bảng cấu hình là OpenRouter; mô hình thực dùng do Admin đặt); tin nhắn lưu chữ thường trên máy chủ; Admin không có màn đọc nội dung nhưng kỹ thuật viên có quyền cơ sở dữ liệu; bản nháp pháp lý (`docs/legal/PRIVACY_DRAFT_2026-12.vi.md`, mục 6) đang chờ luật sư. **Không được viết câu nào hứa điều chưa đúng.**

## 2. Người dùng và việc cần làm (JTBD)

- Người **kể chuyện riêng** vào ban đêm: «Mình muốn biết chuyện mình kể có an toàn không, và nếu một ngày muốn rút lại thì rút được ngay.»
- Người **quay lại sau vài tuần**: «Mình muốn biết cuộc trò chuyện cũ còn đó không, và nếu sắp mất thì được báo trước, có cách giữ.»
- Người **cân nhắc Premium**: «Mình muốn biết Free dùng được gì và Premium thêm gì cụ thể, trước khi nghĩ đến chuyện trả tiền.»

## 3. Bối cảnh và cảm xúc

Người dùng thường đang yếu lòng hoặc riêng tư. Màn nói về mất mát (xóa) phải **ấm, thẳng, không hành chính**, không dùng từ nội bộ («gập», «báo cáo chạy thử»), không đếm ngược, không đỏ choé. Màn pháp lý/riêng tư dùng lời thường, câu ngắn, ví dụ cụ thể.

## 4. Mô hình hành vi

Người dùng lướt nhanh, đọc câu đầu và nút. Câu đầu của mỗi màn phải trả lời đúng câu hỏi trong đầu họ: «chuyện mình có còn không», «ai đọc được», «mình được gì». Nút chính phải là hành động an toàn nhất (**Giữ lại**), nút xóa không nổi hơn.

## 5. Kế hoạch dễ tìm nội dung

- C1 nhắc xuất hiện ở Lịch sử và hộp thư; từ Lịch sử có «Xem các cuộc đã lưu trữ». Trang chi tiết có liên kết «Ai đọc được chuyện bạn kể» (C4).
- C2 có mục giải thích «Sổ ghi nhớ là gì» ngay đầu, liên kết C4 và «Tắt Sổ ghi nhớ».
- C3 liên kết «Premium thêm gì» sang màn Premium đã duyệt, không lặp lại giá.
- Mọi màn có «Tiếp theo» hoặc đường về.
- Không nội dung quan trọng nào nằm sau chỉ một biểu tượng ẩn.

## 6. Phản hồi cho mọi hành động bất đồng bộ

| Hành động | Phản hồi |
|---|---|
| Giữ lại | Thẻ chuyển sang «Đã giữ. Đồng hồ tính lại từ hôm nay», cuộn tới đúng cuộc trò chuyện |
| Tải về | Trạng thái «đang chuẩn bị», rồi «tệp sẵn sàng» với nơi lưu; lỗi có nút thử lại; chưa có backend thì **ẩn nút** thay vì để nút giả |
| Xóa ngay | Sheet xác nhận hai nút cùng trọng lượng; sau khi xóa hiện «Đã xóa», không có đường quay lại (nói rõ trước khi bấm); không có «Hoàn tác» vì dữ liệu mất thật |
| Xóa một mục / tất cả trong Sổ ghi nhớ | Xác nhận, rồi mục biến mất kèm toast; xóa tất cả có xác nhận gõ hoặc giữ nút (do nhà thiết kế chọn, không dùng giọng ép) |
| Tắt Sổ ghi nhớ | Công tắc đổi ngay; câu «Mục đã có sẽ giữ tới khi bạn xóa hoặc hết 90 ngày không dùng app» |
| Đổi chế độ dùng thử | Không có hành động của khách; chỉ thông báo một lần trước khi hết hạn và một thẻ trạng thái ổn định ở «Gói của bạn» |

## 7. Tâm lý mua (áp cho C3 và dòng «có trong Premium» ở C2)

- **Giá trị trước lời mời:** trả lời «Free gồm gì» trước, rồi «Premium thêm gì» bằng giá trị cá nhân (đọc kết hợp các con số, bộ nhớ qua các phiên, đọc sâu), không bằng «nhiều lượt hơn».
- Dùng thử 24 giờ: nói **ngay từ đầu** giờ hết hạn bằng giờ cụ thể («đến 21:30 ngày 15/12»), nhắc một lần trước khi hết, nói Free còn những gì, «không tự thu tiền». **Không** đồng hồ đếm ngược, không giảm giá giả, không khẩn cấp.
- Khi dùng thử hết: giọng bình thường, «Bạn đang ở gói Free», không «bạn đã mất…».
- Không đặt lời mời mua trong màn xóa hay màn quyền riêng tư.
- Hạn mức Free và Premium hiện giống nhau; **không vẽ khác biệt chưa có**. Cột Premium ghi quyền lợi khi đã được Owner chốt (câu hỏi 5); trước đó dùng nhãn «đang hoàn thiện».

## 8. Điểm chia sẻ

Không có. Màn riêng tư không bao giờ có nút chia sẻ; không hiện nội dung cuộc trò chuyện ở bất kỳ ảnh chụp nào.

## 9. Danh sách trạng thái phải vẽ

Với mỗi màn: bình thường, trống, đang tải, lỗi mạng, ngoại tuyến, chế độ khách, Free, Premium (hoặc «thử nghiệm»), tối và sáng, phông 150%, một văn bản dài.

Riêng C1: còn 45 ngày, nhắc ngày 60, nhắc ngày 85, đã lưu trữ chỉ xem, đã giữ lại, đã xóa, tải về đang chuẩn bị, tải về lỗi, tải về chưa có (nút ẩn), thời gian ân hạn khi bật xóa thật lần đầu, Hội đồng so với chat 1-1.
Riêng C2: chưa có mục nào, có mục, đã tắt, đang xóa, xóa tất cả, Free xem mô tả, hết 90 ngày không dùng app.
Riêng C3: ba chế độ (thử nghiệm kín, dùng thử 24 giờ, Free), trước/sau nhắc, đã hết dùng thử, đang mở sự kiện, «chưa bán» (không có nút mua).
Riêng C4: bản nháp có nhãn «chờ xác nhận», bản dành cho chế độ khách.

## 10. Ràng buộc cứng cho nhà thiết kế

1. Dùng Hệ thống thiết kế Nilaza đã duyệt, giao diện Tối là mặc định kèm bản Sáng, nền thẻ bán kính 8, thành phần có sẵn (`TopBar`, `StatusChip`, `PrimaryButton`/`SecondaryButton`, sheet hai nút cùng trọng lượng của GuideFit, mẫu sheet tóm tắt của GuideFit cho Sổ ghi nhớ, `InboxScreen` cho nhắc).
2. Thêm **trang mới** vào canvas hiện có; không sửa bảng cũ; tệp riêng `cust-priv-*`; CSS riêng nếu cần, chỉ dùng token có sẵn.
3. Chữ thật tiếng Việt (kèm bản tiếng Anh cho câu cố định), dữ liệu mẫu ghi «ví dụ». Không hiện nội dung cuộc trò chuyện thật; mục Sổ ghi nhớ mẫu dùng câu hư cấu, trung tính.
4. **Không câu nào hứa điều chưa đúng.** Câu về nhà cung cấp AI và nhân viên đọc là **bản nháp có nhãn «chờ Owner xác nhận»**; mọi chữ phải qua `nilaza-content-review` trước khi vào app.
5. Không đếm ngược, không đỏ cảnh báo cho thông báo xóa, không lời mời mua gắn vào xóa, không «confirm-shaming».
6. Nút nào cần backend chưa có phải được ghi trong bảng «cần backend gì» và có trạng thái «ẩn nếu chưa có».
7. Quy tắc nhiệm màu của sản phẩm: nội dung mang tinh thần nâng đỡ; khủng hoảng chỉ 115.

## 11. Câu hỏi cần Owner quyết (đề xuất mặc định)

1. **«Lưu trữ» nghĩa là gì với người dùng?** Đề xuất: cuộc trò chuyện vẫn **đọc lại được** trong «Đã lưu trữ»; nhắn tiếp thì mở lại và đếm lại từ đầu; chỉ khi tới ngày xóa mới mất.
2. **Nút «Tải về» cho cuộc trò chuyện lưu trên máy chủ.** Hiện chỉ xuất được dữ liệu trên máy. Đề xuất: giữ nút trong bản vẽ; **bản phát hành chỉ hiện khi có backend xuất**; nếu chưa có thì ẩn và xóa thật vẫn khóa.
3. **Kênh báo trước.** Đề xuất: trong app (thẻ ở Lịch sử + hộp thư); chưa dùng thông báo đẩy ở lô đầu.
4. **Sự thật cho trang «Ai đọc được»**: Owner (và luật sư theo bản nháp pháp lý) xác nhận nhà cung cấp AI, việc lưu chữ thường, ai trong đội có quyền, mốc lưu giữ thật. Đề xuất: bản vẽ dùng bản nháp có nhãn; câu chữ cuối chốt sau khi xác nhận. **Owner trả lời 14/12/2026: «Đồng ý các sự thật ở trang riêng tư»** = giữ mặc định: các câu về nhà cung cấp AI, lưu chữ thường, ai trong đội truy cập, mốc lưu giữ vẫn ghi «chưa xác nhận» cho tới khi Owner (và luật sư) xác nhận từng câu; Owner chưa đưa sự thật cụ thể nào. Chữ phải qua `nilaza-content-review` trước khi viết mã (Owner đồng ý 14/12).
5. **Premium thêm gì cụ thể** (từ câu 9 vòng 3): liệt kê ba thứ đầu tiên được quyền ghi trên màn C3. Đề xuất: đọc kết hợp số liệu, bộ nhớ qua các phiên, đọc sâu; chỉ ghi những gì app thật sự có khi bật bán.
6. **Người dùng Free và Sổ ghi nhớ.** Đề xuất: thấy mô tả và dòng «có trong Premium», không khóa mờ, không đòi mua.

7. **Hết dùng thử hoặc sự kiện thì Sổ ghi nhớ và các lần đọc Premium ra sao?** Đề xuất: Sổ được giữ (khi đã xóa được trên máy chủ thì người dùng xem và xóa được), Người dẫn chỉ dùng Sổ khi có Premium; các lần đọc Premium đã tạo vẫn nằm trong Nhật ký.
8. **Khôi phục sau «Xóa ngay» (mở, chưa vẽ).** Có cho cửa sổ 7 ngày không? Cần máy chủ giữ bản xóa mềm và mâu thuẫn câu «không lấy lại được». Đề xuất: không, ở lô đầu.
9. **Thông báo ngoài app (mở, chưa vẽ).** Email hoặc thông báo đẩy chung chung, người dùng tự bật, không nội dung chat, ở lô sau? Người không mở app 3 tháng có thể mất chuyện mà chưa đọc thông báo. Đề xuất: không ở lô đầu.
10. **Điều kiện bật xóa thật (thêm sau vòng panel 2).** Chỉ bật khi «Tải về» có thật, hoặc đã dùng biến thể thông báo ân hạn nói thật «Bạn chưa tải về hoặc xóa được ở bản này». Đề xuất: không bật xóa thật khi người dùng chưa có cách nào lấy bản sao mà thông báo không nói thật.
11. **Muốn xóa sớm ở bản đầu thì xin qua đâu? (mở, chưa vẽ)** Chưa có nút xóa và chưa có đường hỗ trợ: câu trả lời của Owner, không vẽ kênh bịa. **Owner trả lời 14/12/2026:** ở bản đầu, ai muốn xóa sớm liên hệ qua email hỗ trợ do Owner chỉ định (địa chỉ Owner đã đưa trong chat; không ghi vào repo). Trước khi địa chỉ hiện lên bất kỳ màn hình nào, Owner xác nhận đó là địa chỉ hỗ trợ công khai; khi đó mới vẽ dòng liên hệ (dạng chữ, không nút xóa) và đưa vào bảng rà nội dung.
12. **Đọc lại cuộc trò chuyện đã lưu trữ có tính là hoạt động không?** Bản vẽ ghi «Chỉ đọc lại không làm dài thời hạn; nhắn tiếp mới tính lại». Owner cho biết nếu muốn tính cả việc mở đọc.

**Hai câu chuyện trên một bản vẽ (thêm sau vòng panel 2).** Mỗi khung phone ghi nhãn: «Bản ra mắt đầu» (xóa thật tắt, máy chủ chưa xóa hay tải về được, Sổ chưa mở, chưa có tính năng Premium thật) hoặc «Khi … có thật» (khung tương lai). Khung tương lai không được hứa điều bản đầu chưa có, và ngược lại. Lý do: panel vòng 2 thấy các khung mâu thuẫn nhau khi trộn hai câu chuyện.

## 12. Bảng khách hàng

Chạy lại hai chân dung của vòng 3 (`emotional_reflection_customer_qa_agent`, `premium_buyer_customer_qa_agent`) vì đây là màn hướng khách trực tiếp, thêm `wisdom_mentor_customer_qa_agent` cho trang C4 (người cần giọng đáng tin cậy, kiểm chữ pháp lý). Bỏ gen_z_discovery và social_sharer vì không có khám phá hay chia sẻ. Persona không đọc mã; nhận bản vẽ và kịch bản. Mọi kết quả là giả định tổng hợp.
