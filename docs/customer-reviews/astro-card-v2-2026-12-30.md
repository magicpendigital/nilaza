# Customer review: astro-card-v2-2026-12-30 - Thẻ bản đồ sao, lô thiết kế bản 2

- Phase: pre-design (vòng 1; designer C trả lời và sửa; vòng kiểm lại bằng cả 5 persona ở chữ effort medium; designer D sửa lô nhỏ cuối, không kiểm lại)
- Date: 2026-12-30
- Orchestrator: phiên Claude chính (agent)
- Feature plan: docs/feature-plans/astro-card-design-v2-2026-12-30.json
- Material: trang `astro-card-v2-2026-12-30` của canvas Tarot & Chiêm tinh (https://claude.ai/artifact/UyhXpoqEUT3RMFJzgPUJ8y#page-astro-card-v2-2026-12-30), sáu board `ac2-Notes`, `ac2-Cards`, `ac2-NoTime`, `ac2-Invite`, `ac2-Price`, `ac2-Wallpaper`. Persona xem **ảnh chụp render** của các board (khác vòng 29/12 chỉ đọc chữ); số liệu thẻ mẫu lấy từ bộ tính thật (`docs/design/samples/astro-card-sample-chart-2026-12-30.json`, người hư cấu).
- Evidence channel: prototype (ảnh render bằng Chrome không đầu; không có bản dựng; `web_export` và `native_device` chưa chạy: unverified)
- Personas run (Sonnet 5.5, effort high): `gen_z_discovery_customer_qa_agent`, `emotional_reflection_customer_qa_agent`, `wisdom_mentor_customer_qa_agent`, `social_sharer_customer_qa_agent`, `premium_buyer_customer_qa_agent`
- Personas skipped and why: không bỏ persona nào. Lưu ý: `premium_buyer` không xem Wallpaper_00–03 và NoTime_02–03 (S4 chỉ đánh giá từ board Cards).
- Status of all findings: synthetic hypothesis, not validated with real users

## Scenarios
S1: «Mình chưa biết giờ sinh, mà thấy bạn bè khoe thẻ bản đồ sao. Mình muốn có một cái.» Start: lối vào khi chưa có giờ chính xác. Done when: có thẻ lưu được và hiểu mình không có gì, vì sao.
S2: «Mình vừa tạo xong thẻ, muốn gửi cho người thân để họ cũng làm» (cả phía người nhận). Start: «Tạo xong». Done when: đã gửi lời mời hoặc biết vì sao không; người nhận hiểu liên kết đòi gì.
S3: «Mình đang dùng Premium, muốn thẻ cho mình và cho người thân.» Start: màn mua. Done when: biết trả bao nhiêu cho mỗi thẻ và nhận gì.
S4: «Mình muốn đặt thẻ làm hình nền/màn hình khóa.» Start: bước đặt hình nền.
Riêng: S5 theo persona (khách trẻ: thử trong một phút; người cần dịu dàng: nhận lời mời lúc khuya; người tìm sự sâu sắc: chữ có đáng tin không; người hay chia sẻ: đăng thẻ có/không có công tắc chi tiết; người cân nhắc mua: Free chọn giữa 39.000 ₫, Premium, không làm gì).

## Persona summaries (giữ lời của persona, rút gọn)
### gen_z_discovery
- First 5 seconds: thẻ tối viền vàng trông «xịn», muốn khoe; nhưng thẻ chưa phải của mình, không biết làm thử mất bao lâu.
- Drop-off: màn người nhận chưa cài app (phải cài từ Google Play, iPhone không có); bị hỏi ngày, giờ, nơi sinh trước khi thấy gì; nút «Xem mẫu thẻ» trên Lá số.
- Never discovered: công tắc «Hiện chi tiết vị trí», công tắc tên, bước hình nền.
- Would share: thẻ rút gọn «Bình minh» lên story, nếu thấy tên cung và nhãn NILAZA đủ rõ.
- Pay: refuse (thử vui một phút thì chưa tới lúc trả); nếu có thẻ miễn phí trước mọi cổng thanh toán, có thể trả sau.
- Top 3: thẻ miễn phí từ liên kết chỉ cần ngày sinh, đổi nhãn «Xem mẫu thẻ»; nói trước giờ sinh là tùy chọn, «Chia sẻ» là nút chính; thẻ sạch, to, nhãn Nilaza đọc được.
### emotional_reflection
- First 5 seconds: màn người nhận êm, không đếm ngược, «Để sau» ngay dưới nút chính; thấy được mời chứ không bị dồn.
- Drop-off: nhập ngày giờ nơi sinh lúc mệt thấy như việc nặng; trang web chưa cài app đòi cài lúc nửa đêm; lời nhắn mẫu «Làm xong mẹ gửi con xem với» tạo nghĩa vụ trả kết quả.
- Never discovered: dữ liệu người nhận lưu ở đâu/xóa thế nào/có cần tài khoản (không hiển thị).
- Would share: gần như không đăng; có thể chụp một dòng gửi một người bạn thân, nếu thẻ không có tên và dữ liệu sinh.
- Pay: maybe; không rõ ai trả thẻ đầy đủ (người nhận hay người mời).
- Top 3: nói rõ ai trả và giá ở màn người nhận; thêm dòng riêng tư phía người nhận, bỏ câu «gửi con xem với»; làm dịu lời kêu gọi («khi bạn sẵn sàng»), trang web hiện thẻ mẫu trước nút cài, nói thật iPhone chưa có.
### wisdom_mentor
- First 5 seconds: thích cách nói thẳng cái thiếu, không giả vờ biết; thẻ rút gọn chỉ có Mặt Trời/Mặt Trăng và một câu rất ngắn.
- Drop-off: câu mô tả «ấm áp và chu đáo» ai cũng thấy đúng, không nêu cơ sở; thấy như chuyên mục cung hoàng đạo.
- Never discovered: nguồn, phương pháp tính (hệ nhà, múi giờ); dòng «chưa kiểm chứng độc lập» chỉ hiện khi bật bảng.
- Would share: chỉ lời mời, cho một hai người đáng tin; không đăng thẻ.
- Pay: maybe; trả 39.000 ₫ nếu coi là một tấm ảnh đẹp có số liệu thật, từ chối nếu mong độ sâu.
- Top 3: lời nói thật phải luôn hiện trên thẻ trả phí và câu «Để tự phản chiếu, không phải dự đoán» phải đọc được; mô tả cung cần cơ sở và rà nguồn trước khi lên thẻ trả phí; màn mua nói rõ khách mua một tấm ảnh từ số liệu chưa kiểm chứng độc lập, bỏ giọng quảng cáo.
### social_sharer
- First 5 seconds: thẻ sạch, ít chữ, dễ đăng; nút mời nằm dưới nhóm lưu/đặt nền/chia sẻ là đúng thứ tự.
- Drop-off: thẻ rút gọn chỉ hai tên cung «ai cũng có»; màn người nhận bắt cài app (iPhone không có); lời nhắn mẫu dài, trang trọng; bảng chi tiết 11 px không đọc được trên story.
- Never discovered: thẻ rút gọn có chia sẻ được không (màn c1 chỉ có «Lưu ảnh»), không có QR/nhãn app nên bạn bè không biết app nào.
- Would share: thẻ tắt bảng ở story; liên kết mời cho 1–2 bạn thân kèm tên mình; ẩn bảng, ngày sinh, nơi sinh, tên thật.
- Pay: maybe/would_pay; trả vì bánh xe và khổ story, đặt hình nền là phần dùng hằng ngày.
- Top 3: thẻ miễn phí đủ đáng đăng (bánh xe đơn giản hoặc story), nhất quán «Chia sẻ»; chia nhỏ công tắc ngày/giờ/nơi sinh, ẩn công tắc bảng ở story, dời dòng «chưa kiểm chứng» khỏi ảnh; người nhận xem trước trên web, tên người gửi mặc định bật hoặc biệt danh.
### premium_buyer
- First 5 seconds: giá thật, không đếm ngược, không gạch giá, nói rõ «một lần, không tự gia hạn», thuế và hoàn tiền hiện; «trung thực hơn nhiều app đã làm mình mất tiền».
- Drop-off: ô «Giá Premium 19.500 ₫» hiện cho người Free mà không có giá gói Premium (với giá nháp 99.000/799.000 thì mức giảm không bao giờ có lời, đọc như mồi); hàng quà tặng nằm ngay dưới nút «Mua ảnh đầy đủ» (hai lời đòi tiền xếp chồng); mua quà chưa có chính sách hết hạn/hoàn tiền.
- Never discovered: giá, chu kỳ, cách hủy gói Premium không nằm trên màn nào.
- Would share: giới thiệu app (không phải thẻ) nếu màn giá giữ được sự thẳng thắn.
- Pay: would_pay thẻ cho mình sau khi thấy bản xem trước có số thật; maybe cho thẻ quà; refuse Premium nếu chỉ dựa vào bằng chứng này.
- Top 3: sửa ô Premium trên màn Free (hiện giá gói hoặc bỏ); nêu hoàn tiền/hết hạn/điều kiện người nhận trước khi trả và có màn người nhận cho thẻ được tặng; bỏ hàng quà khỏi màn mua, thống nhất một từ cho thứ đang bán và giải thích «mẫu».

## Merged findings
Mức: P0 gây hại/riêng tư/mất tin; P1 việc chính hỏng hoặc khách bỏ đi không nhận được gì; P2 vướng, sửa được; P3 hoàn thiện. **Không có P0.** Trạng thái tất cả: `observed_on_prototype` trừ khi ghi `hypothesis`.

| ID | Mức | Raised by | Màn | Phát hiện | Thay đổi đề nghị |
|---|---|---|---|---|---|
| F1 | P1 | gen_z | NoTime a1 | Nút chính «Xem mẫu thẻ» và nhãn «(MẪU)» làm khách tưởng thẻ là của người khác, không biết mình lấy được thẻ miễn phí | Nút chính nói «thẻ của bạn, miễn phí»; «Xem mẫu» chỉ là liên kết phụ; «chỉ cần ngày sinh» đứng trước chuyện giờ sinh |
| F2 | P1 | gen_z, social_sharer, emotional | Invite c (người nhận chưa cài app) | Chỉ có nút cài từ Google Play; iPhone cụt đường; không thấy gì trước khi cài | Hiện thẻ mẫu và «Bạn làm / Bạn nhận» trước nút cài; nói thật «hiện chỉ có Android»; ô nhập trên web chuyển thành câu hỏi cho Owner |
| F3 | P1 | premium_buyer | Price b1/b2 (Free) | Giá Premium 19.500 ₫ hiện cho người Free mà không có giá gói Premium: giảm 50% không đánh giá được | Màn Free chỉ một giá + một dòng nhỏ; hai giá chỉ ở màn Premium |
| F4 | P1 | premium_buyer, emotional, gen_z | Price b (mua cho người thân), Invite c | Thu tiền trước khi có chính sách khi người kia không dùng/không có giờ chính xác/dưới 18; người nhận không biết ai trả | Dòng điều kiện trước khi trả (chính sách để trống chờ Owner); đánh dấu «chưa mở bán đến khi có chính sách»; màn người nhận cho thẻ được tặng; màn lời mời miễn phí nói ai trả gì |
| F5 | P1 | wisdom_mentor (đối lập social_sharer) | Cards mặc định | Mặc định không có dòng nói thật «chưa kiểm chứng độc lập» (người tìm sự sâu sắc muốn luôn có; người hay chia sẻ muốn KHÔNG có trên ảnh) | Dòng trên ảnh chỉ khi bật bảng; ở mặc định đưa vào mục «Bạn nhận được» của màn mua; **bất đồng được ghi lại, Owner chọn** |
| F6 | P2 | emotional, social_sharer, wisdom | Invite b2 | Lời nhắn mẫu «Làm xong mẹ gửi con xem với» tạo áp lực; mẫu dài, trang trọng, «xem vui lắm» lệch giọng | Bỏ câu đó, lời nhắn ngắn, thân mật, giọng bình tĩnh |
| F7 | P2 | emotional, wisdom | Invite c | Dòng «Người mời không thấy dữ liệu của bạn» nằm dưới các hộp; thiếu dòng về dữ liệu của người nhận (lưu ở đâu, xóa, tài khoản) | Đưa lên dưới tiêu đề; thêm placeholder chờ chính sách |
| F8 | P2 | emotional, premium_buyer | Invite c | «ngay trên máy bạn» như bài tập; «bản trả phí» là chữ tiền đầu tiên người nhận thấy | «Khi bạn sẵn sàng…»; bỏ «bản trả phí» khỏi màn đầu |
| F9 | P2 | social_sharer | Invite b1 | Tên người gửi tắt sẵn nên liên kết đến từ «một người bạn» như thư rác | Giữ tắt (tên là dữ liệu cá nhân), thêm ô biệt danh |
| F10 | P2 | premium_buyer | Price a1/a3/a4 | Hàng «Thẻ cho người thân» ngay dưới nút mua, trái quy tắc của board Invite | Bỏ hàng quà khỏi màn mua/xem trước |
| F11 | P2 | premium_buyer, social_sharer | Price | «mẫu/thẻ/ảnh» ba từ cho một thứ; «mẫu» không giải thích; Premium mua thêm cho mình trả đủ giá | Một từ; giải thích một lần; nói vì sao không giảm |
| F12 | P2 | wisdom_mentor, social_sharer | Cards mọi mẫu | Dòng «Để tự phản chiếu, không phải dự đoán» nhỏ, tương phản thấp, ở «Bình minh» bị nét bánh xe đè; hai câu cam kết khác lời | Nền sạch, to hơn một bậc, một câu duy nhất |
| F13 | P2 | wisdom_mentor | Cards, bảng | Chữ R chưa có chú giải; bảng 11 px khó đọc | Chú giải «R: đi lùi (nghịch hành)» (NHÁP) |
| F14 | P2 | social_sharer | Cards story/hình nền | Công tắc bảng không có tác dụng ở story, gây tưởng app hỏng | Ẩn công tắc hoặc ghi «Khổ story luôn không có bảng»; đề xuất chỉ bật bảng ở khổ in |
| F15 | P2 | social_sharer | NoTime c1 vs Invite a4 | Thẻ rút gọn lúc có «Chia sẻ», lúc không | Thống nhất Lưu ảnh, Đặt hình nền, Chia sẻ |
| F16 | P2 | emotional, social_sharer | NoTime a | «Cung mọc: cần giờ sinh chính xác» đọc như bài tập/thiếu sót | Mở bằng cái thẻ CÓ; thêm giờ sinh là lựa chọn |
| F17 | P2 | wisdom_mentor, gen_z | Cards, NoTime | Mô tả cung ai cũng thấy đúng; «kiên nhẫn» và vài mô tả chưa qua rà nội dung | Không đổi chữ ở lô này; ghi vào lô 36 mô tả và rà nội dung |
| F18 | P3 | wisdom_mentor | NoTime d1 | «Biến lá số này thành một tấm thẻ của riêng bạn» giọng quảng cáo | Câu mô tả thẳng |
| F19 | P2 | premium_buyer | Price | Chưa nói thẻ đầy đủ khác thẻ rút gọn ở đâu | Một dòng trung thực trong «Bạn nhận được» |
| F20 | P2 | premium_buyer | Price a1 | Premium không có giá/chu kỳ trên màn; «1 thẻ» không nói theo tháng hay năm | Dòng «Chi tiết gói ở mục Premium»; cơ chế 12 tháng chưa có |
| F21 | P2 | premium_buyer | Price 150% | Giá xuống dòng mất chữ «₫» ở chữ 150% | Sửa |
| F22 | P2 | premium_buyer, social_sharer | Price | «3 mẫu = 117.000 ₫?», đổi mẫu sau có mất tiền không | Giải thích; placeholder chính sách đổi mẫu; không giảm combo giả |
| F23 | P3 | premium_buyer / social_sharer (bất đồng) | Price | Thuế và hoàn tiền: một bên muốn giữ cỡ chữ ngang giá, bên kia muốn gấp lại | Giữ hiển thị (niềm tin khi trả tiền) |
| F24 | P2 | social_sharer | NoTime c1 | Thẻ rút gọn «chỉ hai tên cung, ai cũng có» | Không thêm bánh xe giả; vẽ thử story 9:16 cho thẻ rút gọn để Owner xem |
| F25 | P2 | social_sharer | Cards, Personal | Ngày/giờ/nơi sinh là một công tắc gộp; chưa có nhãn/QR dễ bật | Giữ một công tắc (đã duyệt); câu hỏi cho Owner |
| F26 | P3 | social_sharer, wisdom | Wallpaper, Cards | Giấy in: tiêu đề sát đồng hồ; Bình minh: chân thẻ đè bánh xe, nút camera/đèn pin | Ba phương án cho Owner; sửa chân thẻ Bình minh |

## Debate
Designer C (Sonnet 5.5, effort high) trả lời từng phát hiện; canvas đi từ `1798653467-da73` tới `1798654603-1a0e` (4 lô, không xóa board nào, trang cũ nguyên vẹn). Quyết định cuối do orchestrator.

| ID | Designer trả lời | Quyết | Thay đổi trên bản vẽ |
|---|---|---|---|
| F1 | accept | accept | NoTime a1–a4: nút chính «Tạo thẻ miễn phí của tôi», «Xem mẫu» chỉ là nút phụ nhỏ, bỏ nhãn «(mẫu)», «Chỉ cần ngày sinh là có thẻ miễn phí.» đứng trước dòng giờ sinh |
| F2 | accept (một phần) | accept, kèm câu hỏi cho Owner | Invite c2, d3: thẻ mẫu và khung «Bạn làm / Bạn nhận» hiện trước nút cài; «Hiện chỉ có trên Android»; không vẽ ô nhập ngày sinh trên web (là câu hỏi mở: cần chính sách dữ liệu web) |
| F3 | accept | accept | Price b: Free chỉ thấy MỘT giá 39.000 ₫ + một dòng xám nhỏ; hai giá chỉ ở màn Premium |
| F4 | accept | accept; thẻ cho người thân ghi «CHƯA BÁN» | dòng điều kiện trước khi trả (ô chính sách để trống, đánh dấu [CHỜ OWNER QUYẾT]); màn người nhận thẻ được tặng (không giá); màn lời mời miễn phí nói ai trả gì |
| F5 | accept một phần | accept đường giữa, GHI BẤT ĐỒNG | dòng «chưa kiểm chứng độc lập» luôn hiện trong màn ứng dụng (mục «Bạn nhận được» và màn «Nội dung trên thẻ»), in lên ảnh chỉ khi bật bảng |
| F6–F9 | accept | accept | ba lời nhắn mẫu ngắn bình tĩnh; dòng riêng tư lên trên nút; «Khi bạn sẵn sàng…»; ô «Biệt danh» khi bật tên (tên vẫn TẮT sẵn) |
| F10, F11, F19–F22 | accept | accept | bỏ hàng quà khỏi màn mua; một từ «ảnh đầy đủ»; giải thích «mẫu» một lần; giá thẻ thứ hai cho mình 39.000 ₫ kèm lý do; ba mẫu cạnh nhau, không giá gộp; «đổi mẫu» để [CHƯA CÓ CHÍNH SÁCH]; số tiền không xuống dòng ở 150% |
| F12, F13 | accept | accept | dòng cam kết 12–13 px, một câu duy nhất, không bị bánh xe đè; chú giải «R: đi lùi (nghịch hành).» |
| F14 | accept, đổi so với brief | accept đề xuất A, vẽ cả B | bảng chỉ ở khổ in 2:3; story và hình nền «luôn không có bảng»; phương án B (cả hình nền) vẫn vẽ để Owner chọn |
| F15, F16, F18 | accept | accept | thẻ rút gọn có Lưu ảnh / Đặt hình nền / Chia sẻ ở mọi màn; mở bằng điều thẻ ĐÃ có; câu mô tả thay lời quảng cáo |
| F17 | accept một phần | accept | KHÔNG đổi chữ trên thẻ; ghi lô 36 mô tả và danh sách từ chưa rà |
| F23 | reject (gấp dòng thuế/hoàn tiền) | accept lý do | niềm tin khi trả tiền cần thấy dòng đó |
| F24 | reject (thêm bánh xe) | accept lý do | bánh xe cần giờ chính xác; vẽ thử một story 9:16 cho thẻ rút gọn để Owner xem (NoTime e1) |
| F25 | reject (tách công tắc) | accept lý do | một công tắc đã được Owner duyệt ở bản 1; ghi câu hỏi tách năm/ngày/giờ/nơi sinh và nhãn nilaza/QR |
| F26 | một phần | accept | Bình minh hết đè bánh xe; Giấy in sát đồng hồ và nút đèn pin/camera: ba hướng cho Owner |

## Kiểm lại (cả 5 persona, effort medium, trên ảnh render của bản `1798654603-1a0e`)
Không persona nào còn «still_blocking»; cả 5 trả «compromise»; không phát hiện mới mức P0/P1.
| Persona | Kết quả các phát hiện cũ | Còn lại (mới) |
|---|---|---|
| gen_z_discovery | F1 fixed; F2 partly (iPhone vẫn cụt); «Tạo xong» và bảng partly | N-1 trang người nhận dài, nút xuống dưới; N-2 «Thẻ mẫu, không phải thẻ của người tặng» vô nghĩa ở thẻ được tặng; N-3 thẻ rút gọn trông trống; N-4 «kiểm chứng độc lập» nghe như câu pháp lý |
| emotional_reflection | ai trả (fixed), lời nhắn (fixed), «khi bạn sẵn sàng» (fixed); riêng tư người nhận partly (ô vẫn để trống); iPhone partly | N-1 ô [CHỜ …] hiện trên màn khách; N-2 giải thích «Mặt Trời đổi cung» hơi kỹ; N-3 dòng «Xem gói Premium» cho Free (nhẹ) |
| wisdom_mentor | cam kết đọc được (fixed), chú giải R (fixed), câu bán hàng (fixed); dòng thật partly; mô tả cung NOT fixed | N-1 khối «Bạn nhận được» thiếu ở màn Premium a1/a2 và khách; N-2 ảnh lưu mặc định không có dòng thật; N-3 «Chi tiết gói ở mục Premium» chưa có mục; N-4 thẻ chỉ có Mặt Trời vẫn in tính cách |
| social_sharer | lời nhắn mẫu (fixed), dòng thật nằm trong app (fixed); partly: iPhone, thẻ mỏng, bảng; not fixed: công tắc ngày/giờ/nơi gộp | N-1 thẻ rút gọn không có story 9:16; N-2 (persona thấy tên bật sẵn: bản vẽ để TẮT sẵn, ghi là hiểu sai một phần, vẫn mở câu hỏi mặc định); N-3 trang người nhận dài; N-4 màn thẻ tặng trông như đang bán |
| premium_buyer | ba lỗi gốc đã sửa (bỏ hàng quà, màn người nhận thẻ tặng, một giá cho Free); partly: giá Premium, hoàn tiền, «đổi mẫu», khác gì bản miễn phí trên web | N-1 giá, chu kỳ, hủy của Premium chưa vẽ; N-2 «đổi mẫu» để trống; N-3 trang người nhận khi iPhone; N-4 dòng thật thiếu ở a1/a2 |

Orchestrator quyết: sửa lô nhỏ cuối (designer D) cho những chỗ rõ ràng và rẻ: bỏ câu «Thẻ mẫu…» ở thẻ được tặng; nút lên cao ở trang người nhận; khối «Bạn nhận được» có dòng thật ở mọi trạng thái giá; dòng «mô tả chung của cung» trong app (không in lên thẻ); rút ngắn giải thích đổi cung; thêm câu hỏi cho Owner. Lô này **không kiểm lại bằng persona**; ghi rõ ở báo cáo Owner. Designer D đã làm xong (canvas `1798655102-9f81`): sáu việc, trong đó Price a1/a2 đặt khối «Bạn nhận được» TRƯỚC nút «Dùng thẻ Premium» (hệ quả: nút thấp hơn; dời xuống dưới nếu Owner thích). Chưa làm: dòng «mô tả chung của cung» ở các màn «Tạo xong» của Invite.

## Decisions for the Owner
- **Đã đổi sau hội đồng:** xem bảng Debate (các board Cards, NoTime, Invite, Price, Wallpaper, Notes đều được sửa).
- **Bất đồng giữa các persona, Owner chọn:** dòng «chưa kiểm chứng độc lập» có in lên ảnh không (người tìm sự sâu sắc muốn luôn có; người hay chia sẻ và người cần dịu dàng không muốn trên ảnh chia sẻ). Bản vẽ chọn đường giữa: luôn hiện trong app trước khi lưu/mua; in lên ảnh chỉ khi bật bảng chi tiết. Hầu hết 5 persona chấp nhận đường giữa, riêng người tìm sự sâu sắc còn muốn một dòng ngắn cả khi tắt bảng.
- **Bị từ chối (có lý do):** gấp dòng thuế/hoàn tiền; thêm bánh xe cho thẻ miễn phí; tách công tắc ngày/giờ/nơi sinh (để Owner quyết); nhập ngày sinh ngay trên web (cần chính sách dữ liệu); đổi cách mặc định của tên người gửi (bản vẽ TẮT sẵn).
- **Vẫn là giả thuyết cần thử với người thật:** thẻ rút gọn có đủ «đáng chia sẻ»; có người chịu trả 39.000 ₫; người nhận lời mời có làm thẻ; mức tin của «chưa kiểm chứng độc lập»; trang người nhận có đủ ngắn.
- **Chưa trả lời được vì phụ thuộc chính sách/việc khác:** dữ liệu người nhận (lưu ở đâu, xóa, cần tài khoản); hoàn tiền và hết hạn thẻ cho người thân (thẻ này CHƯA BÁN); đổi mẫu sau khi mua; mục Premium (giá, chu kỳ, hủy, 1 thẻ/12 tháng chưa có cơ chế); iPhone chưa có app; mô tả cung và các từ chưa rà (lô 36).
- **Giới hạn:** persona xem ảnh chụp bằng trình duyệt không đầu, không phải khung canvas thật; chưa kiểm tương phản bằng công cụ; giao diện sáng chưa xem kỹ; không có máy thật.

## Feature plan fields
customerReview: {personas: [gen_z_discovery_customer_qa_agent, emotional_reflection_customer_qa_agent, wisdom_mentor_customer_qa_agent, social_sharer_customer_qa_agent, premium_buyer_customer_qa_agent], recordPath: "docs/customer-reviews/astro-card-v2-2026-12-30.md", purchasePsychology: "Thẻ rút gọn miễn phí trước mọi cổng thanh toán; một giá 39.000 ₫, một lần; bản xem trước bằng dữ liệu của chính người dùng; không đếm ngược, không gạch giá; Free chỉ thấy một giá; thẻ cho người thân chưa bán tới khi có chính sách hoàn tiền và hết hạn.", shareMotivation: "Thẻ rút gọn có Lưu, Đặt hình nền, Chia sẻ; lời mời nhẹ dưới nút chia sẻ; người nhận thấy thẻ mẫu và lời hứa riêng tư trước khi cài; tên người gửi tắt sẵn, có biệt danh."}
