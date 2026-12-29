# Customer review: push-notifications-2026-12-29 - Báo khi kết quả sẵn sàng (thông báo đẩy)

- Phase: pre-design
- Date: 2026-12-29
- Orchestrator: Claude Code (phiên quản lý dự án)
- Feature plan: docs/feature-plans/push-notifications-plan-2026-12-26.json
- Material: Artifact canvas `e2915f92-e25f-4501-a6d9-12b45777eaea`, trang `push-notify-2026-12-29` (https://claude.ai/artifact/UyhXpoqEUT3RMFJzgPUJ8y#page-push-notify-2026-12-29); registry entry `push-notify-2026-12-29` (draft, ghi sau khi Owner duyệt hướng)
- Evidence channel: prototype (ảnh tĩnh xem trước cục bộ; chưa chạm trên máy; chưa xem trong khung xem thật của canvas)
- Personas run (id, model, effort): gen_z_discovery_customer_qa_agent, emotional_reflection_customer_qa_agent, wisdom_mentor_customer_qa_agent (Sonnet 5.5, effort high)
- Personas skipped and why: social_sharer_customer_qa_agent (tính năng không có khoảnh khắc chia sẻ; thông báo cố ý chung chung); premium_buyer_customer_qa_agent (không có luồng tiền, không có Premium/credit)
- Status of all findings: synthetic hypothesis, not validated with real users

## Scenarios
S1 (chờ báo cáo dài): "Mình vừa bấm đọc bản đồ sao / Tarot AI và thấy phải chờ lâu. Mình muốn thoát ra làm việc khác mà vẫn biết khi nào xong." Bắt đầu ở màn chờ báo cáo; xong khi người dùng hiểu app sẽ báo thế nào và quyết định bật hay để sau mà không thấy bị ép.
S2 (người dẫn trả lời chậm): "Mình nhắn cho Người dẫn rồi đặt máy xuống. Mình muốn biết khi nào có câu trả lời." Bắt đầu ở phòng chat; xong khi người dùng biết câu trả lời sẽ ở đâu và có được báo hay không (kể cả ban đêm).
S3 (từ chối rồi đổi ý / tự khám phá): "Mình đã bấm Để sau hoặc Không cho phép. Sau này mình muốn bật thì tìm ở đâu?" Xong khi người dùng tự tìm được công tắc hoặc nút mở Cài đặt máy.

## Persona summaries
### gen_z_discovery_customer_qa_agent
- First 5 seconds: tấm trượt «Báo cho bạn khi xong nhé?» dễ hiểu, hai nút rõ; chip trong chat không phải pop-up nên ổn; sẽ bấm «Báo cho tôi» khoảng 6/10.
- Where I would drop off: hộp hệ thống Android ngay sau tấm trượt (hai lớp xin quyền); sau «Để sau» không biết bật lại ở đâu.
- Never discovered: công tắc trong Tôi → Thông báo; nút «Mở Cài đặt»; giờ yên lặng và trần 3 báo/ngày (chỉ ở dòng nhỏ).
- Would share (what, why): không có gì để chia sẻ; thông báo trung tính là chủ ý nên thấy tôn trọng.
- Would pay or refuse (why): không chạm tới (không có luồng tiền).
- Tone issues: giọng dịu tốt; «→» và «thông báo đầy», «chạy ở nền» nghe kỹ thuật; B2 hơi lạnh.
- Top 3 changes: dòng «Đổi ý? Bật trong Tôi → Thông báo» sau mọi lần từ chối; một lời hứa thống nhất về thoát app; rút gọn giải thích giờ yên lặng.

### emotional_reflection_customer_qa_agent
- First 5 seconds: nhẹ, không bị hỏi dồn; dòng «không kèm nội dung riêng của bạn» làm yên tâm; chip trong chat không phải cửa sổ bật lên.
- Where I would drop off: 23:30 vừa kể điều đau, chip hứa báo nhưng giờ yên lặng không đẩy → chờ không bao giờ đến, cảm giác bị bỏ rơi; vuốt tắt app (chỉ báo khi app còn ở nền); không biết tìm câu trả lời ở đâu khi không có thông báo.
- Never discovered: giờ yên lặng ở dòng nhỏ; hàng «Thông báo khác»; cách xóa lịch sử thông báo.
- Would share (what, why): không chia sẻ; tên app trên màn khóa là đủ để người ngồi cạnh biết.
- Would pay or refuse (why): không chạm tới.
- Tone issues: «Không sao. Kết quả vẫn ở đây khi bạn quay lại.» rất tốt; «Phản hồi … sẵn sàng» có thể nghe như điểm số; «Bạn không cần ngồi chờ» dịu hơn «thoát ra làm việc khác».
- Top 3 changes: nói thật về giờ yên lặng ở chip/tấm trượt; có ca khủng hoảng thật (khung an toàn + 115) trên bản vẽ; nói rõ đóng app thì không có thông báo, bỏ số «1» trên chuông lúc chờ, sửa chữ thông báo báo cáo.

### wisdom_mentor_customer_qa_agent
- First 5 seconds: êm, không gấp; «không kèm nội dung riêng» yên tâm; nhưng chưa thấy dòng nào nói rõ điều gì rời khỏi máy.
- Where I would drop off: bấm «Báo cho tôi» rồi thoát lúc 23:30 hoặc khi đã đủ 3 báo/ngày; không biết app «còn chạy ở nền» hay đã bị tắt.
- Never discovered: dữ liệu nào rời máy (mã thiết bị, Google FCM, gắn tài khoản); cách đổi giờ yên lặng; đăng xuất/xóa tài khoản có ngừng báo không.
- Would share (what, why): không chia sẻ; sẽ nhắc riêng một hai người đáng tin nếu lời hứa «không lộ nội dung lên màn khóa» đúng.
- Would pay or refuse (why): không chạm tới.
- Tone issues: hợp với app tĩnh; «tôi/bạn» đổi ngôi; «chạy ở nền» lạnh.
- Top 3 changes: nói đủ và đối xứng ngay trong lời mời (giờ yên lặng, trần, đóng app); thêm «Tìm hiểu thêm» về dữ liệu rời máy; giữ thông báo hệ thống chung chung nhưng phân biệt loại ở danh sách trong app.

## Merged findings
| ID | Severity | Status | Raised by | Screen or state | Finding | Change requested |
|---|---|---|---|---|---|---|
| F1 | P1 | hypothesis | emotional (P1), wisdom (P2), gen_z (P3) | Chip chat, tấm trượt, States A2-A4 (giờ yên lặng 22:00–07:00, trần 3/ngày) | Lời hứa «sẽ báo» không nói giờ yên lặng/trần; lúc khuya người dùng chờ tiếng báo không đến, nhất là sau khi vừa kể điều đau | Nêu giờ yên lặng và trần ngay trong lời mời; trong khung 22:00–07:00 chip nói thật «Đã khuya rồi nên Nilaza sẽ không làm phiền…» thay vì hứa báo; nói rõ 07:00 không báo bù |
| F2 | P1 | observed_on_prototype | emotional | push-Wait-Chat / chat nhạy cảm B3 | Chỉ có ô nét đứt ghi chú, không có khung an toàn thật và 115 trên bản vẽ để Owner duyệt | Trích nguyên văn câu trả lời an toàn đã có trong app (không viết mới); câu trả lời an toàn trả lời ngay, không có lời mời báo; thông báo màn khóa luôn chung chung |
| F3 | P2 | observed_on_prototype | gen_z, emotional, wisdom | Wait-Report C1, Wait-Chat A4, Settings A4 | Lời hứa về thoát app không thống nhất giữa các màn và dùng chữ «chạy ở nền»; người dùng không biết vuốt tắt có mất báo không | Một câu đối xứng bằng hành động cho cả báo cáo, chat, cài đặt (bản cục bộ N2: «đừng vuốt tắt hẳn app»; bản có FCM N3: «đóng app cũng được») |
| F4 | P2 | observed_on_prototype | gen_z, emotional, wisdom | Thông báo màn khóa cho báo cáo | «Mở lại đúng cuộc trò chuyện» lệch với báo cáo (bản vẽ tự ghi lỗi) | Báo cáo dùng «Mở Nilaza để đọc phản hồi.»; chat giữ câu cũ; tiêu đề chung |
| F5 | P2 | observed_on_prototype | gen_z | Sau «Để sau»/từ chối/chip bị ẩn | Giao diện không chỉ đường quay lại; người dùng không tự vào tab Tôi | Dòng bấm được «Đổi ý? Bật trong Tôi → Thông báo»; nút «Mở Cài đặt máy để bật» khi bị chặn hẳn |
| F6 | P2 | hypothesis | gen_z, emotional | Tấm trượt rồi hộp hệ thống | Hai lớp xin quyền; dễ bấm «Không cho phép» theo phản xạ | Giữ tấm trượt chỉ khi đang chờ thật; thêm câu trấn an «Android sẽ hỏi thêm một lần» |
| F7 | P2 | observed_on_prototype | gen_z, wisdom, emotional | Tôi → Thông báo (Settings A4 và dòng giải thích) | Khối chữ dài, từ «đầy», «thông báo đẩy», câu đổ lỗi cho máy, hàng «Thông báo khác» không rõ đích | Hai dòng ngắn «Yên lặng từ 22:00 đến 07:00. Tối đa 3 báo mỗi ngày.»; bỏ chữ kỹ thuật; làm rõ «Thông báo khác» |
| F8 | P2 | hypothesis | emotional, wisdom | Chỉ đường tới nơi đọc kết quả | Bản vẽ dùng «Hộp thư» nhưng app không có nhãn đó (chuông «Thông báo, N chưa đọc») | Dùng đúng từ «chuông Thông báo»; bỏ «Hộp thư» (Q-N2) |
| F9 | P2 | observed_on_prototype | emotional | Chuông Trang chủ khi báo cáo đang chạy | Số «1» trước khi có kết quả gây áp lực «có việc chưa xem» | Không hiện số/chấm khi đang chờ; chỉ hiện khi có kết quả thật |
| F10 | P2 | hypothesis | emotional | «Ines đang soạn trả lời…» kéo dài | Nghe như có người ngồi gõ hàng giờ | Sau ngưỡng chờ lâu đổi thành «Người dẫn cần thêm thời gian. Bạn đặt máy xuống cũng được.» |
| F11 | P2 | hypothesis | wisdom, emotional | Toàn bộ | Không nói dữ liệu nào rời máy (mã thiết bị, qua ai, lưu bao lâu) và không có «Tìm hiểu thêm» | Trang ngắn «Tìm hiểu thêm» trong Tôi → Thông báo (chữ nháp, chờ content-review) |
| F12 | P2 | hypothesis | wisdom | Đích thông báo không còn mở được; đăng xuất/đổi/xóa tài khoản | Không có cam kết ngừng báo khi đăng xuất hoặc xóa tài khoản | Yêu cầu cho N3: đăng xuất và xóa tài khoản gỡ mã thiết bị ngay |
| F13 | P2 | observed_on_prototype | wisdom | Danh sách thông báo trong app | Bốn dòng giống hệt nhau, không biết dòng nào là báo cáo nào | Trong app (sau đăng nhập) được ghi loại; màn khóa vẫn chung chung |
| F14 | P3 | observed_on_prototype | emotional | Tên app trên màn khóa | Người ngồi cạnh thấy tên «Nilaza» | Một dòng nhắc chỉnh ẩn nội dung màn khóa trong Cài đặt máy (tùy chọn) |
| F15 | P3 | observed_on_prototype | emotional | Tấm trượt | Nút chính sáng hơn nhiều so với «Để sau» | Giữ nút chính nổi hơn; chỉ cân lại nếu chắc |
| F16 | P3 | observed_on_prototype | wisdom | Nút «Báo cho tôi» vs «Báo cho bạn» | Đổi ngôi | Thống nhất «bạn» trong chữ giao diện; ghi lựa chọn nút vào Notes |
| F17 | P3 (giữ nguyên) | observed_on_prototype | gen_z, wisdom, emotional | Số lần hỏi, Back = «Để sau», nút «Mở Cài đặt», «Không sao. Kết quả vẫn ở đây…» | Điểm tốt khiến người dùng tin; không tăng số lần hỏi | Giữ nguyên; kiểm lại trên máy thật |

Severity: P0 harm / privacy / trust break; P1 core task fails or user leaves without value; P2 recoverable friction; P3 polish.
Status: observed_on_prototype | observed_on_build | hypothesis.

Đồng thuận giữa các chân dung: F1 (3/3), F3 (3/3), F4 (3/3), F7 (3/3 ở các phần khác nhau). Không có P0.

## Debate
Điều phối quyết D1–D13 từ các phát hiện; designer (Sonnet 5.5, effort high) áp vào canvas phiên bản `1798515526-a21a`; chân dung cảm xúc (người nêu hai P1) trả lời một lần trên ảnh xem trước mới (ảnh tĩnh, nên vẫn là giả thuyết). Hai chân dung còn lại không nêu P0/P1 nên không chạy lại.

| ID | Designer answer (accept/reject + reason) | Persona reply (satisfied / still_blocking / compromise) | Decision | Prototype change |
|---|---|---|---|---|
| F1 | Accept: câu thật «Đã khuya rồi nên Nilaza sẽ không làm phiền…» ở tấm trượt giờ khuya, chip chat và bong bóng; nút phụ «Bật cho lần sau»; không nhắn bù lúc 07:00 | satisfied (kèm P2 mới: câu «không nhắn bù» nghe lạnh, nên đưa phần ấm lên đầu) | D1 giữ; câu chữ chuyển thành lựa chọn chữ cho Owner (xem dưới) | Mọi lời mời nêu giờ yên lặng 22:00–07:00 và trần 3/ngày; chuông không số khi chờ |
| F2 | Accept có điều chỉnh: chỉ trích nguyên văn `oracleSafetyReply` (hai tín hiệu), không viết chữ khủng hoảng mới; luồng an toàn không có lời mời báo; màn khóa vẫn chung chung | satisfied (kèm P2 mới: sau câu an toàn, nếu còn chờ lời thường thì cần nói rõ quy tắc ngày/đêm áp dụng bình thường) | D2 giữ; thêm yêu cầu cho N2: ghi rõ quy tắc sau luồng an toàn | Board Wait-Chat có ca an toàn; nguồn `packages/ai-contracts/oracle-safety.mjs` |
| N-a (P2 mới) | Chưa trả lời (phát sinh sau vòng sửa) | n/a | Chuyển Owner chọn chữ: «Đã khuya rồi nên Nilaza sẽ không làm phiền bạn. Câu trả lời sẽ chờ ở chuông Thông báo khi bạn mở app. Nilaza không nhắn thêm vào buổi sáng.» thay câu hiện tại | Chưa sửa bản vẽ (chữ nháp) |
| N-b (P2 mới) | Chưa trả lời | n/a | Ghi thành yêu cầu cho N2 và thử máy thật | Chưa sửa bản vẽ |
| N-c (P3) | Nút phụ «Bật cho lần sau» nằm ở tấm trượt giờ khuya, không ở chip chat; chưa rõ ràng trên ảnh | n/a | Giữ; hỏi Owner có cần nút này không (Q-N6) | Không |

## Decisions for the Owner
- Changes made after the panel (screens affected): đã sửa 8 board (push-Notes, push-Wait-Report, push-Wait-Chat, push-Notification, push-Settings, push-States, push-Intro, push-iOS) và thêm push-Privacy; canvas `1798515526-a21a`
- Rejected P0/P1 with rationale: không bác P0/P1 nào; F2 được chấp nhận có điều chỉnh (chỉ trích câu an toàn có sẵn vì luật thiết kế cấm viết mới chữ 115). Chưa còn P0/P1 mở sau vòng phản hồi của chân dung nêu P1.
- Still hypotheses to test with real users: toàn bộ phát hiện; đặc biệt F1 (người dùng khuya có hiểu «đã khuya nên không làm phiền»), F3 (cách nói về vuốt tắt app), F10 (ngưỡng chờ lâu)

## Feature plan fields
customerReview: {personas: ["gen_z_discovery_customer_qa_agent", "emotional_reflection_customer_qa_agent", "wisdom_mentor_customer_qa_agent"], recordPath: "docs/customer-reviews/push-notifications-2026-12-29.md", purchasePsychology: "Không có luồng tiền; tính năng không chặn nội dung sau tường trả phí và không dùng đếm ngược hay giảm giá giả.", shareMotivation: "Không có khoảnh khắc chia sẻ; thông báo cố ý chung chung để riêng tư."}
