# Customer review: astro-card-2026-12-29 - Thẻ bản đồ sao cá nhân trả phí

- Phase: pre-design
- Date: 2026-12-29
- Orchestrator: phiên Claude chính (agent)
- Feature plan: docs/feature-plans/astro-card-design-2026-12-29.json
- Material: trang `astro-card-2026-12-29` của canvas Tarot & Chiêm tinh (https://claude.ai/artifact/UyhXpoqEUT3RMFJzgPUJ8y#page-astro-card-2026-12-29); registry entry `astro-card-2026-12-29` (draft)
- Evidence channel: prototype (không có bản dựng; kênh `web_export` và `native_device` chưa chạy: unverified)
- Personas run (Sonnet 5.5, effort high): `gen_z_discovery_customer_qa_agent`, `social_sharer_customer_qa_agent`, `premium_buyer_customer_qa_agent`
- Personas skipped and why: `emotional_reflection` (thẻ không phải tính năng cảm xúc ban đêm; lối mời không đặt ở luồng an toàn/phòng chat); `wisdom_mentor` (thẻ không có luận giải mới; sẽ chạy nếu Owner muốn thêm nội dung luận giải lên thẻ)
- Status of all findings: synthetic hypothesis, not validated with real users
- **Giới hạn quan trọng:** cả ba persona đọc bản vẽ qua chữ và mô tả SVG, **không xem ảnh render**. Độ đẹp thị giác của ba mẫu, tương phản và độ đọc được ở cỡ thật **chưa được ai đánh giá**: cần Owner nhìn tận mắt và, sau khi có mã, thử trên máy.

## Scenarios
S1: «Mình vừa xem bản đồ sao của mình, thấy đẹp, muốn có một tấm hình riêng làm hình nền (và có thể in).» Start: màn kết quả Chiêm tinh có lời mời. Done when: tin rằng mình có tấm thẻ đẹp, biết đã trả gì/nhận gì, biết ai thấy tên/dữ liệu sinh trên thẻ.
S-genz: so sánh 3 mẫu, thẻ chia sẻ miễn phí khác thẻ trả phí chỗ nào.
S-share: đăng thẻ lên story/gửi bạn; thẻ tiết lộ gì; có tặng bạn được không.
S-buy: màn mua ở Free và Premium; giá, «một lần», thẻ tặng, thanh toán lỗi, tải lại, hoàn tiền/thuế.

## Persona summaries
### gen_z_discovery
- First 5 seconds: lời mời nhẹ nhàng, «xem mẫu không mất gì» làm yên tâm; bấm xem mẫu.
- Drop-off: bị đòi tài khoản đúng lúc bấm mua; mỗi lần mua chỉ một mẫu; bảng riêng tư nhiều chữ.
- Never discovered: màn gợi ý khi in, mục «Thẻ bản đồ sao» ở tab Tôi nếu bấm «Để sau».
- Would share: Đêm sao hoặc Bình minh làm màn khóa; Giấy in trông «như bài tập».
- Pay: maybe; 49.000 ₫ cho một hình nền, sinh viên cân nhắc, có thể chụp màn hình bản xem trước.
- Tone: «bản nét», «dấu chìm» quá kỹ thuật; cảnh báo riêng tư lặp lại 3 lần; dòng tích cực hơi chung chung.
- Top 3: nói rõ khác biệt thẻ miễn phí/trả phí và đổi từ khó; cho đổi mẫu một lần, đăng nhập một chạm; ưu tiên Đêm sao + Bình minh, gọn Giấy in ở khổ điện thoại.
### social_sharer
- First 5 seconds: hiểu ngay thẻ để làm hình nền/in; lời mời không ép.
- Drop-off: chỉ có khổ hình nền và in, không có khổ story; chưa trả tiền thì chỉ có ảnh dấu chìm; không tặng được bạn.
- Never discovered: khổ 1:1/9:16, chia sẻ khi chưa mua, liên kết cho người chưa dùng app.
- Would share: Đêm sao hoặc Bình minh với tên và ngày sinh tắt; thấy an toàn vì mặc định tắt.
- Pay: maybe; sẽ trả cho hình nền của mình, trả «yes» nếu có tặng bạn hoặc khổ story.
- Tone: «thẻ tặng» mơ hồ; «Ai nhìn thẻ cũng thấy» lặp nhiều.
- Top 3: khổ story 9:16/1:1 và mục tiêu chia sẻ; luồng tặng thẻ không cần dữ liệu sinh của bạn (hoặc giải thích vì sao chưa có), đổi tên «thẻ tặng»; tóm tắt «đang in: tên – tắt, ngày sinh – tắt» ở màn chia sẻ, tùy chọn QR.
### premium_buyer
- First 5 seconds: lời mời nhỏ dưới bài đọc, không popup, không huy hiệu; yên tâm vì thấy mẫu trước giá.
- Drop-off: 49.000 ₫ cho một ảnh (đã có thẻ chia sẻ miễn phí và chụp màn hình); biết cần tài khoản chỉ sau khi bấm mua; mua mẫu khác phải trả lại.
- Never discovered: gợi ý in, trang tải lại, bảng riêng tư.
- Would share: ít khi, gửi bạn hình nền nếu được hỏi.
- Pay: maybe; tin vì một giá, «một lần, không tự gia hạn», «chưa bị trừ tiền cho đến khi xác nhận ở Google Play», không đếm ngược; sẽ trả 20.000–39.000 ₫, 49.000 ₫ là mức cao nhất chịu được (giả thuyết).
- Tone: bình tĩnh, trung thực; nhãn «giá là đề xuất cho đợt thử kín» sẽ lạ nếu ra bản thật.
- Top 3: thêm dòng hoàn tiền, thuế, biên nhận; nói rõ chu kỳ thẻ Premium tặng và «giá cho một mẫu»; thử dải 29–39k.

## Merged findings
| ID | Severity | Status | Raised by | Screen or state | Finding | Change requested |
|---|---|---|---|---|---|---|
| F1 | P1 | observed_on_prototype | social_sharer (gen_z P3) | Xem trước P1, Xong M3 | Không có khổ story/đăng (9:16, 1:1); chưa mua thì chỉ có ảnh dấu chìm (đăng trông rẻ); chia sẻ sau mua chỉ là danh sách app chung | Thêm khổ story 9:16 (và 1:1); nói thẻ miễn phí có QR là thứ chia sẻ trước khi mua |
| F2 | P1 | observed_on_prototype | social_sharer | Riêng tư, Premium | Không tặng được thẻ cho bạn; nhãn «thẻ tặng» gây hiểu là quà cho người khác | Đổi tên; giải thích vì sao chưa có thẻ cho người khác; đề xuất luồng bạn tự tạo qua liên kết |
| F3 | P2 | observed_on_prototype | gen_z (sharer, buyer cùng ý) | E1→P1→M1 | Khác biệt thẻ miễn phí và trả phí chỉ nằm ở ghi chú của người vẽ, không có trong luồng | 1–2 dòng trong luồng |
| F4 | P2 | observed_on_prototype | gen_z | P1, M1, M4 | «bản nét», «dấu chìm» khó hiểu | Dùng tiếng thường |
| F5 | P2 | observed_on_prototype | gen_z, premium_buyer, sharer | M1, D11 | Mỗi lần mua một mẫu, đổi mẫu phải trả lại; không nói trước | Nói trước nút mua; Owner chọn: đổi một lần hoặc gói ba mẫu |
| F6 | P2 | observed_on_prototype | premium_buyer | M1, D2, F | Thiếu dòng hoàn tiền, thuế, biên nhận; xóa tài khoản mất quyền tải lại | Dòng nháp chờ chính sách; cảnh báo ở màn xóa tài khoản |
| F7 | P2 | observed_on_prototype | premium_buyer | M1 Free vs Premium | Chu kỳ thẻ Premium tặng chưa nói; Free không biết Premium có kèm thẻ | Chốt chu kỳ; một dòng trung tính cho Free |
| F8 | P2 | observed_on_prototype | sharer | Chia sẻ sau mua | Không nói thẻ đang in tên/ngày sinh hay không | Tóm tắt «đang in: tên – tắt, ngày sinh – tắt» + Sửa |
| F9 | P2 | hypothesis | gen_z, sharer | Giấy in, khổ phone | Bảng chữ nhỏ khó đọc, như bài tập; khó đăng | Giấy in hợp để in; ở khổ phone gọn lại |
| F10 | P2 | observed_on_prototype | sharer, gen_z | Thẻ trả phí | Không QR/không liên kết nên bài đăng không đưa bạn về app; dấu và dòng chân thẻ không rõ cỡ/có tắt được không | Công tắc «thêm mã QR mời bạn bè» tắt mặc định; dòng chân thẻ đọc được hoặc cho tắt |
| F11 | P2 | hypothesis | premium_buyer, gen_z | Giá 49.000 ₫ | Cao hơn giá trị cảm nhận của một hình nền | Thử dải 29.000–39.000 ₫ |
| F12 | P3 | observed_on_prototype | premium_buyer | D1 khách | Chỉ biết cần tài khoản sau khi bấm mua | Gợi ý nhỏ + đăng nhập một chạm |
| F13 | P3 | hypothesis | premium_buyer | Xem trước | Dấu chìm có che bánh xe không; xem trước có đặt hình nền được không | Dấu nhẹ, nói rõ xem trước không lưu |
| F14 | P3 | observed_on_prototype | sharer | E1, E3 | Lời mời nhẹ, không ép; có chỗ cố định ở Tôi | Giữ nguyên (điểm tốt) |
| F15 | P3 | observed_on_prototype | cả ba | Mua | Không đếm ngược, không giá gạch, «một lần, không tự gia hạn», «chưa bị trừ tiền» tạo tin cậy | Giữ nguyên (điểm tốt) |

Đồng thuận: F3 (ba persona), F5 (ba persona), F10 (hai), F9 (hai), F11 (hai). Bất đồng: người chia sẻ coi mặc định tắt tên/ngày sinh là an toàn và đúng; Gen Z thấy cảnh báo hơi dài, không ai đòi bỏ.

## Debate
Nhà thiết kế (Sonnet 5.5, high) trả lời vòng 1 và sửa bản vẽ lên canvas phiên bản `1798538706-ea2f`; người chia sẻ (người nêu cả hai P1) trả lời một lần.

| ID | Designer answer (accept/reject + reason) | Persona reply (satisfied / still_blocking / compromise) | Decision | Prototype change |
|---|---|---|---|---|
| F1 (P1-a) | accept: người định đăng trước khi mua chỉ có ảnh dấu chìm, trông rẻ; khổ 1:1 chưa vẽ vì thẻ miễn phí đã có 4:5 và 9:16 (hỏi nhu cầu, Q9) | compromise: ổn cho bản đầu, nhưng khổ vuông hoặc 4:5 nên có trước khi bán; chia sẻ một chạm tới Instagram/Zalo/Threads chưa có (chấp nhận bản đầu, ghi rõ hạn chế) | Giữ 9:16 + 2:3 + 9:19,5; thêm 1:1/4:5 là điều kiện trước phát hành, Owner quyết (Q9); không chặn duyệt thiết kế | Story 9:16 cho 3 mẫu ở xem trước, tạo xong, bảng kích thước; lối «Muốn gửi bạn trước? Dùng thẻ chia sẻ miễn phí (có mã QR)»; bảng chia sẻ chọn nơi gửi |
| F2 (P1-b) | accept: «thẻ tặng» gây hiểu nhầm; thẻ cho người khác cần ngày sinh của họ, luật Owner cấm | satisfied: hết nhầm; lối «Mời bạn tự tạo thẻ của họ» nhẹ nhàng, dùng được | Đổi thành «thẻ Premium»; không làm thẻ cho người khác; giữ lời mời gửi thẻ miễn phí có QR | Đổi nhãn, giải thích «Vì sao không có thẻ cho người khác?», «Mời bạn tự tạo thẻ của họ» |
| F3–F13 (P2/P3) | designer áp dụng a→l (xem canvas): dòng khác biệt thẻ miễn phí/trả phí; «ảnh gốc» và «chữ NILAZA mờ» (2 phương án chữ); «mỗi lần mua một mẫu, gồm cả ba khổ»; khách: «cần tài khoản để tải lại» + đăng nhập một chạm; dòng thuế/biên nhận/hoàn tiền (nháp, chờ chính sách); chu kỳ «1 thẻ mỗi 12 tháng Premium còn hiệu lực» (phương án khác: một lần); tóm tắt «đang in: tên – tắt, ngày sinh – tắt» + Sửa; Giấy in khổ phone bỏ bảng chữ nhỏ; chân thẻ 10,5–11 và có công tắc tắt, QR tắt sẵn; chữ NILAZA nhạt hơn (0,26→0,15); giá thử hạ 49.000→39.000 ₫ | không hỏi lại (P2/P3) | Chấp nhận toàn bộ; giá 39.000 ₫ là đề xuất của nhà thiết kế (hội đồng giả định coi 49.000 là trần), Owner quyết | Các board ac-Preview, ac-Buy, ac-Done, ac-Personal, ac-States, ac-Price, ac-Notes |

Phát hiện mới sau vòng trả lời (người chia sẻ), **chưa sửa, để vòng sau hoặc quyết định của Owner**:
- N1 (P2): lời mời chỉ có mã QR trong ảnh; bạn nhận ảnh trên cùng một điện thoại không quét được. Cần liên kết ngắn bấm được kèm câu mời, mở được trên web không cần cài app, và vẽ màn người bạn thấy. (Cần Owner quyết có làm trang web nhận lời mời hay không.)
- N2 (P2): thẻ chia sẻ miễn phí (lối thoát chính của P1-a) không được vẽ cạnh thẻ trả phí; không đánh giá được nó có đáng đăng không. Cần bảng so sánh cạnh nhau cùng khổ story.
- N3 (P3): đoạn «Vì sao không có thẻ cho người khác?» dài trong bảng chia sẻ; nên thu gọn một dòng + «xem thêm».
- Không thấy trong bản vẽ: màn người nhận mở liên kết khi chưa có Nilaza; khổ 1:1/4:5 cho thẻ trả phí; chia sẻ một chạm tới Instagram/Zalo/Threads/TikTok; chế độ khách dùng thẻ miễn phí.

Còn mở: không còn P0; P1-a ở mức `compromise` (khổ vuông/4:5 trước phát hành), P1-b `satisfied`. Chữ và ảnh render chưa được persona xem tận mắt.

## Decisions for the Owner
- **Owner trả lời 29/12/2026:** «Duyệt, giá 39.000». Duyệt thiết kế như đã vẽ và giá thử 39.000 ₫; các mặc định của bản vẽ (1 thẻ Premium mỗi 12 tháng, một lần mua một mẫu, QR tắt sẵn) giữ nguyên cho tới khi Owner đổi. Chữ chưa duyệt; chưa duyệt tạo sản phẩm Play, viết mã, gộp, phát hành. Các câu còn mở dưới đây vẫn cần Owner trả lời khi tới lô tương ứng.
- Thay đổi sau bảng khách: story 9:16, đổi tên «thẻ Premium», dòng khác biệt thẻ miễn phí/trả phí, chữ dễ hiểu hơn, một lần mua = một mẫu (nói trước), thuế/hoàn tiền (nháp), chu kỳ thẻ Premium, tóm tắt «đang in», chân thẻ đọc được, QR tắt sẵn.
- Việc Owner quyết: giá thử (39.000 hay 49.000 ₫ hay theo nhóm); chu kỳ thẻ Premium (12 tháng hay một lần); một lần đổi mẫu hay gói ba mẫu; cỡ chân thẻ và cho tắt; QR; «ảnh gốc» hay «ảnh đầy đủ»; khổ 1:1/4:5; mất quyền tải lại khi xóa tài khoản; dải màu Bình minh (Design System ghi không dùng dải chuyển màu); cách đo (mua thật bằng tài khoản thử license-tester, hay màn «chưa mở bán» báo trước ngay trên xem trước).
- Rejected P0/P1: không có.
- Còn là giả thuyết: mọi con số giá và tỷ lệ mua; độ đẹp thị giác (chưa ai xem ảnh render ngoài nhà thiết kế); xuất ảnh khổ in; phí cửa hàng, thuế, hoàn tiền; thẻ vẽ hoàn toàn trên máy (chưa kiểm).

## Feature plan fields
customerReview: {personas: [gen_z_discovery_customer_qa_agent, social_sharer_customer_qa_agent, premium_buyer_customer_qa_agent], recordPath: "docs/customer-reviews/astro-card-2026-12-29.md", purchasePsychology: "xem trước bằng chính bản đồ của người dùng trước khi hỏi giá; một giá, một lần, không tự gia hạn; không đếm ngược, giá gạch hay khan hiếm; nói rõ chưa trừ tiền đến khi xác nhận ở Google Play; Premium kèm 1 thẻ không ép", shareMotivation: "thẻ để giữ và khoe hình nền cá nhân; tên/ngày sinh tắt mặc định; QR là tùy chọn của người dùng; thẻ miễn phí có QR vẫn là công cụ lan truyền"}
