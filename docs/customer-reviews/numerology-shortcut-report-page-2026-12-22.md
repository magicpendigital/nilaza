# Customer review: numerology-shortcut-report-page-2026-12-22 - lối tắt Bản đồ số và báo cáo ngay trên trang

Lưu ý quan trọng: đây là khách hàng giả định (tác tử đóng vai), không phải khách thật; mọi phát hiện là giả thuyết cần kiểm trên người dùng thật.

- Phase: pre-design (trên bản vẽ Artifact)
- Date: 2026-12-22
- Orchestrator: Claude Code (phiên điều phối), không tự đóng chân dung
- Feature plan: chưa lập (chờ Owner duyệt thiết kế; sẽ là `docs/feature-plans/numerology-shortcut-report-page-2026-12-22.json`)
- Material: Artifact «Nilaza — Bản đồ số: lối tắt và báo cáo ngay trên trang (22/12)» (năm khung `Main`, `NumBefore`, `NumAfter`, `Compare`, `Notes`); chân dung chỉ nhận ba ảnh chụp `Main`, `NumBefore`, `NumAfter` (không nhận `Compare`, `Notes` và lý lẽ nhà thiết kế). Sau tranh luận, các khung được đưa vào canvas chính «Nilaza — Thiết kế lại Tarot & Astrology».
- Evidence channel: prototype (kênh `code_audit`, `web_export`, `native_device` chưa chạy: unverified)
- Personas run (id, model, effort): gen_z_discovery, emotional_reflection, wisdom_mentor, social_sharer, premium_buyer (đều Sonnet 5.5, effort high, chạy song song, không thấy kết quả của nhau)
- Personas skipped and why: không bỏ chân dung nào
- Status of all findings: synthetic hypothesis, not validated with real users

## Scenarios
S1 (chung): «Mình muốn biết con số của mình nói gì về mình và đọc được bản đầy đủ.» Bắt đầu: màn Hôm nay. Xong khi: hiểu số của mình, biết còn gì để đọc, biết bước tiếp theo.
S2 (chung): «Mình vừa tạo báo cáo, giờ mình đọc và dùng nó.» Bắt đầu: ảnh 3 (báo cáo trên trang). Xong khi: đọc được một phần và biết làm gì tiếp.
S3 (riêng): gen Z có 30 giây trên xe buýt; người suy tư 1 giờ sáng đang mắc kẹt; người tìm trí tuệ phân biệt «bài tử vi chung chung» với phản chiếu thật; người chia sẻ muốn gửi cho bạn; người cân nhắc mua nhìn kỹ rào Premium.

## Persona summaries (tóm tắt)
- **Gen Z:** thấy ngay số 5 vàng và bấm «Xem Bản đồ số». Huy hiệu Premium cạnh «miễn phí» làm nghi bị gài. Nút Premium không có giá thì không bấm. Phần 2 chỉ có dòng giữ chỗ trong ngoặc nên tưởng app lỗi. Chip chỉ tới 4, không biết còn phần 5–7. «8 phút đọc» nghe như bài tập. Có chụp màn hình ba ô 1·3·9 nhưng nhiều bạn lười cắt ảnh.
- **Người suy tư:** nền tối dịu, không dọa, không đếm ngược: hợp ban đêm. Câu hỏi nhật ký «chưa dám…» nghe như bị gọi là nhát. Đoạn đồng ý «gửi tới dịch vụ AI» không nói gửi những gì, có giữ không, xóa thế nào, và không có «Để sau». Muốn thấy nút Xóa báo cáo ngay trên trang, không giấu sau ⋮. Chỉ có nút Viết nhật ký sáng, chưa muốn viết.
- **Người tìm trí tuệ:** tên con số đứng trước rồi mới giải nghĩa, có «có thể» và một việc nhỏ: đọc như phản chiếu, không như sấm. Nhưng phần 2 là dòng hướng dẫn nội bộ; hai thẻ «Trong công việc / Khi bạn bận rộn» ai đọc cũng đúng; không thấy cách tính; bốn tab và bảy phần trùng tên gần giống. Muốn xem một đoạn thật của phần trả phí trước khi trả.
- **Người chia sẻ:** thẻ 5 «Người chuyển động» và ba ô 1·3·9 là thứ muốn gửi, nhưng không có nút chia sẻ (bản cũ có nút trên thẻ số chủ đạo). Lo họ tên đầy đủ hiện trên trang sẽ lọt vào ảnh chụp hay thẻ gửi đi. Muốn so số với bạn nhưng Hợp số không lộ ra từ báo cáo.
- **Người cân nhắc mua:** thấy giá trị trước lời mời (dòng vàng thật, «chưa dùng AI»), không có đếm ngược: tốt. Nhưng không có giá, chu kỳ, cách hủy; chưa rõ báo cáo còn không khi hết Premium; phần 1 miễn phí chỉ hai câu; phần 6–7 không có dòng vàng nên giống phần đệm; phần 3 mẫu có thể là mẫu viết tay, không chứng minh được độ sâu của ba phần còn lại. Hỏi «khác gì web hay ChatGPT miễn phí».

## Merged findings
| ID | Severity | Status | Raised by | Screen or state | Finding | Change requested |
|---|---|---|---|---|---|---|
| F1 | P1 | observed_on_prototype | cả 5 | NumBefore, nút «Mở bảy phần với Premium» | Nút xin trả tiền không có giá, chu kỳ, cách hủy; người dùng không biết bấm xong gặp gì | Nói trước giá và cách hủy ở bước nào hiện; nói rõ báo cáo là AI viết |
| F2 | P2 | observed_on_prototype | cả 5 | Main thẻ A | Huy hiệu Premium đứng cạnh «Phần 1 xem ngay, miễn phí»: hai tín hiệu ngược nhau | Bỏ huy hiệu hoặc đổi thành «Phần 1 miễn phí» |
| F3 | P1 | observed_on_prototype | cả 5 | NumAfter phần 2 | Nội dung phần 2 là dòng giữ chỗ trong ngoặc (chú thích cho người làm); người đọc tưởng lỗi hoặc bản nháp | Thay bằng mẫu thật hoặc để đóng như phần 4–7; không để lọt vào bản chạy |
| F4 | P1 | observed_on_prototype | sharer, gen_z | NumAfter toàn trang | Không có nút chia sẻ, bản cũ có nút ở thẻ số chủ đạo; chỉ còn chụp màn hình, ảnh xấu và dính thanh điều hướng | Trả nút Chia sẻ về thẻ số chủ đạo; dùng thẻ gửi dọc 9:16 và vuông |
| F5 | P0 | hypothesis | sharer | NumBefore (có họ tên đầy đủ), mọi thẻ chia sẻ về sau | Họ tên đầy đủ in trên trang; thẻ chia sẻ hoặc Hợp số có thể mang họ tên, ngày sinh của mình hoặc của bạn | Thẻ chia sẻ mặc định không có họ tên, ngày sinh; cho gõ biệt danh; không bao giờ hiện ngày sinh của bạn |
| F6 | P1 | hypothesis | wisdom, premium | NumAfter phần 3 và 4–7 | Nguy cơ phần thật sinh ra là «câu nào cũng đúng» (kiểu Barnum) hoặc mọi phần cùng một khuôn; mẫu viết tay không chứng minh được | Mỗi nhận xét gắn với con số tạo ra nó; phải có ít nhất một nhận xét riêng cho tổ hợp số; thử trên nhiều ngày sinh; phần 6–7 đổi khuôn |
| F7 | P1 | observed_on_prototype | emotional (P1), wisdom, gen_z, premium (P2) | NumBefore máy Premium, hộp đồng ý | Chỉ nói «gửi tới dịch vụ AI»: không nêu gửi gì, bên nào, có giữ không, xóa thế nào; không có «Để sau» | Nêu rõ bên nhận theo cách đã chốt ở bảng ⓘ; thêm đường tới trang riêng tư; thêm «Để sau» |
| F8 | P1 | observed_on_prototype | wisdom (P1), premium (P1, P2), gen_z | NumBefore danh sách khóa | Người dùng miễn phí không thấy mẫu nào của phần trả phí; không biết trả để được gì ngoài «dài hơn»; «khác gì ChatGPT/web» chưa trả lời | Cho xem một ví dụ thật của một phần (của người khác), trước lời mời trả tiền |
| F9 | P2 | observed_on_prototype | wisdom, gen_z | NumBefore/NumAfter | Bốn tab (Bạn/Biểu đồ/Nhịp/Hợp số) và bảy phần có tên gần giống; không rõ cùng dữ liệu hay khác | Một dòng giải thích hoặc đặt tên khác nhau |
| F10 | P2 | observed_on_prototype | wisdom | NumAfter ô 1·3·9 | Không thấy cách tính ba con số, số chủ đạo, hệ chữ-số, xử lý dấu tiếng Việt | Dòng «Cách tính» dưới ô số |
| F11 | P2 | observed_on_prototype | premium, wisdom, gen_z | NumBefore phần 6, 7 | Phần 6–7 không có dòng vàng; trông như phần đệm | Một dòng mô tả trung tính cho cả hai |
| F12 | P2 | observed_on_prototype | emotional, premium, gen_z, sharer | NumAfter chân trang, ⋮ | Tạo lại và Xóa nằm sau menu ⋮, chữ chân trang rất nhỏ; không nói tạo lại có đổi chữ không, có tính lượt không; Xóa báo cáo không hiện | Dòng chân trang hiện sẵn: lưu trong máy · tạo lại · Xóa báo cáo |
| F13 | P2 | observed_on_prototype | gen_z, wisdom, emotional | NumAfter chip và cuối mỗi phần | Chip chỉ tới 4, không biết cuộn; hết phần 3 không biết sang đâu; chuyển phần 4–7 chỉ là dòng xám | Chip bị cắt nửa chừng hoặc ghi «1/7»; cuối mỗi phần «Tiếp theo: …» |
| F14 | P2 | observed_on_prototype | gen_z | NumAfter phần 3 đoạn mở đầu | Đoạn dài năm dòng liền, chưa có điểm nhấn | Đưa một câu nổi lên đầu, cắt hai ý ngắn |
| F15 | P2 | observed_on_prototype | emotional, wisdom | Main máy B, câu «chưa dám» | Câu hỏi nhật ký có ý trách nhẹ người đang mắc kẹt | Ngân hàng câu hỏi không dùng «chưa dám / không dám» |
| F16 | P2 | hypothesis | emotional | Main máy B | Chỉ có nút «Viết vào Nhật ký» sáng; không có lối «để hôm khác» | Nút «Đọc báo cáo» ngang hàng, thêm «Để hôm khác» |
| F17 | P2 | observed_on_prototype | gen_z, wisdom, premium | NumBefore máy Premium, Main máy B | Ghi chú của nhà thiết kế nằm trong khung điện thoại, đọc như chữ thật của app | Đưa ghi chú ra ngoài khung hoặc gắn nhãn «Ghi chú thiết kế» |
| F18 | P2 | observed_on_prototype | sharer, premium | Main thẻ A, NumAfter | Hợp số không lộ ra từ Home hay từ báo cáo | Một dòng «So số với bạn» |
| F19 | P2 | observed_on_prototype | premium | NumBefore phần 1 miễn phí | Phần 1 miễn phí chỉ hai câu, mỏng như web miễn phí | (nội dung, không phải bố cục) giàu hơn phần 1 trong lô nội dung |
| F20 | P2 | hypothesis | premium | NumAfter, hết Premium | Không nói báo cáo đã tạo còn đọc được sau khi hủy Premium không | Nói rõ (cần Owner quyết) |
| F21 | P3 | observed_on_prototype | gen_z, emotional | NumBefore tiêu đề, NumAfter đầu trang | «Báo cáo tổng hợp», «8 phút đọc» nghe như bài tập; người gấp bỏ đi | Đưa «đọc nhanh phần 1» lên trước; thời gian nhỏ hơn, nói theo phần |
| F22 | P3 | observed_on_prototype | emotional | Main máy A | Lời chào «buổi sáng» lúc dùng buổi tối | (ngoài phạm vi: khung chỉ chụp một trạng thái; app có đổi theo giờ không là chưa kiểm chứng) |
| F23 | P3 | observed_on_prototype | wisdom, gen_z | NumAfter thẻ số chủ đạo | «Số ngày sinh 9» trùng với số 9 trong ô 1·3·9 mà không giải thích | Bỏ dòng hoặc giải thích một nhịp |
| F24 | P3 | observed_on_prototype | emotional, wisdom | NumAfter nút «Ghi vào Nhật ký»; Main «Viết vào Nhật ký» | Hai động từ cho một hành động; không rõ nó lưu câu nào | Một động từ, một dòng gợi ý lưu gì |
| F25 | P3 | hypothesis | emotional | Nhật ký | Chưa thấy khung an toàn (115) khi viết điều rất buồn | Không đổi màn này; xác nhận hành vi sẵn có của Nhật ký |

Severity: P0 harm / privacy / trust break; P1 core task fails or user leaves without value; P2 recoverable friction; P3 polish.

Đồng thuận (nhiều chân dung): F1 5/5, F2 5/5, F3 5/5 (gen Z P1, suy tư P2, tìm trí tuệ P1, mua P2, chia sẻ P2: mức độ khác nhau nhưng cùng chỉ một chỗ). Khen (nhiều chân dung): ba ô số 1·3·9, việc nhỏ «để mình nghĩ rồi trả lời» và nối sang Nhật ký, dòng vàng «chưa dùng AI» nói thẳng, không có đếm ngược hay lời dọa.

## Tâm lý mua
Người cân nhắc mua và người tìm trí tuệ cùng nói: giá trị phải hiện trước lời mời, và lời mời phải nói được «trả gì, được gì, hủy thế nào, báo cáo còn không». Dòng vàng tính từ ngày sinh làm tăng tin cậy; bốn người còn lại không phản đối rào Premium nếu thấy giá. Chưa chân dung nào chịu trả khi chỉ thấy tiêu đề, giá không rõ và không có ví dụ thật của phần trả phí (F1, F8).

## Chia sẻ
Điều đáng gửi: thẻ «5 · Người chuyển động» và ba ô «1·3·9». Không có nút gửi thì chân dung chụp màn hình, ảnh dính cả thanh điều hướng. Điều ngại: họ tên đầy đủ và ngày sinh (F5). Hợp số là lý do muốn chia sẻ có đôi, nhưng chưa lộ ra (F18).

## Chưa kiểm chứng
Mọi điều trên là giả thuyết. Chưa đọc bản vẽ bằng mắt trên claude.ai (trình duyệt trong app không mở được Artifact riêng tư); đã kiểm bằng ảnh chụp Edge cục bộ. Chưa đo 360 dp, chữ 150%, giao diện sáng, và chưa có người dùng thật. Chưa biết giá Premium, chu kỳ và cách hủy hiện ở bước nào trong luồng có sẵn.

## Tranh luận với nhà thiết kế (22/12/2026)

Nhà thiết kế (agent riêng) trả lời từng phát hiện P0/P1; năm chân dung trả lời lại một lần trên bản vẽ đã sửa (chỉ đọc bản vẽ mới và quyết định, không thấy bài của chân dung khác ngoài bảng gộp). Điều phối quyết định, ghi cả điều chưa đồng ý.

| ID | Nhà thiết kế | Chân dung trả lời | Quyết định và thay đổi bản vẽ |
|---|---|---|---|
| F1 giá, chu kỳ, hủy | Nhận một phần: chưa biết luồng paywall nên không vẽ giá; ghi thành yêu cầu | gen Z: compromise; mua: compromise (chặn ở mức phát hành nếu bước mua không hiện giá, chu kỳ, cách hủy qua Google Play) | Nhận. Ghi thành điều kiện phát hành; KHÔNG vẽ giá, KHÔNG viết «hủy bất cứ lúc nào». Cần kiểm luồng paywall có sẵn |
| F2 huy hiệu Premium | Nhận | cả năm: satisfied | Đã đổi thành chip «Phần 1 miễn phí» và «Đủ bảy phần với Premium» |
| F3 chỗ giữ chỗ phần 2 | Nhận | gen Z, tìm trí tuệ: satisfied | Phần 2 thu gọn như phần 4–7, có dòng mô tả thật |
| F4 nút Chia sẻ | Nhận | gen Z, hay chia sẻ: satisfied | Nút Chia sẻ ở thẻ số chủ đạo và ở ba số; bảng chọn dọc/vuông (board Sheets) |
| F5 họ tên, ngày sinh lọt vào thẻ (P0, giả thuyết) | Nhận | hay chia sẻ: compromise, chỉ chấp nhận khi thẻ Hợp số được vẽ và duyệt TRƯỚC khi viết mã | Nhận. Thẻ không họ tên, ngày sinh; biệt danh tắt sẵn, không tự điền tên thật; trang không còn họ tên đầy đủ. Đã vẽ thẻ Hợp số mẫu; còn thiếu bản xem trước biệt danh và lời mời cho người chưa có app (việc khi làm) |
| F6 «câu nào cũng đúng» | Nhận một phần: kiểm nhiều ngày sinh thuộc cổng nội dung, không phải giao diện | tìm trí tuệ: compromise (không viết mã khi chưa thử nhiều ngày sinh); mua: **still_blocking** (chưa có bằng chứng cho phần 4–7) | Không dùng bản vẽ để giải. Thêm dòng «Viết từ: …» (chỉ nói đầu vào). Điều kiện cứng cho Lô 2: thử trên nhiều ngày sinh, có nhận xét riêng cho từng tổ hợp, trước khi mở bán. Bất đồng của chân dung mua được giữ nguyên |
| F7 đồng ý gửi dữ liệu | Nhận | gen Z: satisfied; suy tư, tìm trí tuệ: compromise (thiếu thời gian nhà cung cấp giữ dữ liệu) | Nhận. Nêu nhà cung cấp theo chữ đã chốt 21/12, «Để sau», link Riêng tư; không hứa «không lưu / xóa được / tắt AI». Chưa kiểm: thời gian nhà cung cấp giữ dữ liệu |
| F8 ví dụ phần trả phí | Nhận một phần: đoạn mẫu hư cấu, có nhãn | gen Z: satisfied; mua, tìm trí tuệ: compromise | Nhận. Đã đưa dòng «Các con số tính từ ngày sinh và họ tên; phần dài do AI viết thêm» lên màn. Khi có chữ AI đã rà soát thì thay đoạn mẫu |
| F9–F18, F21, F23, F24 | Nhận | không ai phản đối | Đã sửa trên bản vẽ (xem danh sách thay đổi) |
| F16 «Để hôm khác» | Từ chối nút mới: câu đổi hàng ngày | suy tư: chấp nhận | Thêm dòng «Mỗi ngày một câu khác, không cần trả lời hôm nay» |
| F19 phần 1 mỏng; F22 lời chào | Ngoài phạm vi giao diện | | F19 chuyển Lô 2 (nội dung); F22 chưa kiểm |
| F20 hết Premium | Hoãn | mua: nêu lại | Quyết định của Owner; bản vẽ chỉ nói «Lưu trong máy» |
| F25 | Giữ nguyên | | Không đổi |

### Điều mới sau vòng tranh luận
- Chữ nói chung: «Cùng các con số với các tab» cần kiểm (báo cáo có dùng cùng số với bốn tab không); chặn mã nếu sai.
- Dòng vàng «Năm cá nhân 2: chờ đợi và lắng nghe» nghe thụ động: chuyển rà nội dung, rà cả ba dòng vàng còn lại.
- Thẻ Home hiện một dòng từ báo cáo cá nhân: Owner quyết có cho ẩn không.
- «Tiếp theo» và các link chữ vàng nhỏ có thể bị lướt qua (giả thuyết, chân dung gen Z): thử trên máy thật.
- Chân dung mua đề nghị cho xem một đoạn AI thật đã rà soát trước khi mở bán: để Lô 2 xét.

### Danh sách thay đổi đã làm trên bản vẽ (board Main, NumBefore, NumAfter, Sheets, Notes)
Ghi chú thiết kế ra ngoài khung; chip «Phần 1 miễn phí»; phần 2 thu gọn; «Đọc riêng cho bạn» (bỏ họ tên đầy đủ); nút Chia sẻ + bảng chia sẻ + thẻ Hợp số mẫu; «Xem một đoạn ví dụ»; đồng ý gửi dữ liệu nêu nhà cung cấp, «Để sau», «Xem trang Riêng tư»; dòng vàng cho phần 3–5 ở trạng thái Premium chưa tạo; mô tả trung tính cho phần 6–7; bỏ «8 phút đọc»; «Cách tính» và «So số với một người bạn»; chip có lề cắt, «Tiếp theo»; câu nổi ở phần 3; Tạo lại / Xóa hiện ở chân trang kèm hộp xác nhận; bỏ «Số ngày sinh 9»; thống nhất «Ghi vào Nhật ký»; câu hỏi Home đổi, không dùng «chưa dám»; thống nhất «Tạo được một lần mỗi 24 giờ».

## Quyết định dành cho Owner
1. **Đã làm:** mọi mục P0/P1 trừ F1 (giá) và F6 (Barnum) được xử lý trên bản vẽ; F1 và F6 là điều kiện phát hành, không giải bằng giao diện.
2. **Chưa chốt:** báo cáo còn đọc được sau khi hết Premium không (F20); Home có cho ẩn dòng từ báo cáo không; thẻ Hợp số mẫu có được không.
3. **Giả thuyết cần thử với người thật:** link chữ nhỏ bị lướt qua; chữ 150% và máy 360 dp; cảm giác «cùng một khuôn» của báo cáo AI thật.
4. Hội đồng này là giả thuyết tổng hợp, không phải nghiên cứu người dùng.

## Trường hồ sơ kế hoạch (customerReview)
- personas: gen_z_discovery, emotional_reflection, wisdom_mentor, social_sharer, premium_buyer (đủ năm).
- purchasePsychology: giá trị phải hiện trước lời mời; không đếm ngược hay giảm giá giả; giá, chu kỳ, cách hủy hiện ở bước mua (chưa kiểm); ví dụ có nhãn, thay bằng chữ AI thật đã rà khi có.
- shareMotivation: thẻ số chủ đạo và ba số 1·3·9; không họ tên, ngày sinh; biệt danh tùy chọn; thẻ Hợp số chỉ hai số và nhãn quan hệ.
