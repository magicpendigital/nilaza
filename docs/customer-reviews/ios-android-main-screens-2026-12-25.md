# Customer review: ios-android-main-screens-2026-12-25 - bản iOS và Android của 5 màn chính

- Phase: pre-design
- Date: 2026-12-25
- Orchestrator: phiên Claude chính (vai thiết kế UI/UX)
- Feature plan: docs/feature-plans/ios-android-main-screens-2026-12-25.json
- Material: canvas `https://claude.ai/artifact/UyhXpoqEUT3RMFJzgPUJ8y#page-ios-android-2026-12-25` (ảnh từng khung dựng cục bộ; vòng 1 dùng bản trước khi sửa)
- Evidence channel: prototype; code_audit (dữ liệu gửi cho AI, đọc mã máy chủ); web_export và native_device: unverified
- Personas run (id, model, effort): gen_z_discovery_customer_qa_agent, emotional_reflection_customer_qa_agent, wisdom_mentor_customer_qa_agent (Sonnet, high)
- Personas skipped and why: premium_buyer (đợt này không có màn trả tiền); social_sharer (luồng chia sẻ không đổi)
- Status of all findings: synthetic hypothesis, not validated with real users

## Scenarios

S1: mở app lần đầu, rút thử, tạo tài khoản. S2: tối muộn mở trang Hôm nay để nói điều đang nghĩ. S3: xem kết quả trải bài 3 lá về công việc. S4: trò chuyện lần đầu với người dẫn. S5: tìm chỗ xóa tài khoản.

## Persona summaries

### gen_z_discovery_customer_qa_agent
- First 5 seconds: đẹp, tối, bấm «Rút thử một lá» trước.
- Where I would drop off: hộp đồng ý còn ngoặc vuông; lời nhắn riêng bị thanh nút che; tab Trò chuyện mở đầu bằng Hội đồng.
- Never discovered: các mục dưới thanh nút; ô Oracle trên Android.
- Would share (what, why): lá hôm nay kèm một câu, thẻ cung và số đường đời; không chia sẻ nếu dính câu hỏi riêng.
- Would pay or refuse (why): chưa tới bước trả tiền.
- Tone issues: phần «Cách tạo bài đọc» đọc như tài liệu.
- Top 3 changes: điền tên nhà cung cấp; giải phóng màn kết quả; một lối hỏi chính.
- Trang Hôm nay: chọn B (lá bài trước).

### emotional_reflection_customer_qa_agent
- First 5 seconds: yên tĩnh, rút được lá trước khi đưa email.
- Where I would drop off: hộp đồng ý; trang Hôm nay chỉ thấy lá bài khi đang muốn nói; Hội đồng đầu tab.
- Never discovered: chỗ xóa tài khoản; phần dưới bài đọc.
- Would share (what, why): một câu ghi nhận, chỉ khi xem trước được thẻ.
- Would pay or refuse (why): chưa tới bước trả tiền; sẽ trả cho sự lắng nghe có chiều sâu, không trả để «mở khóa».
- Tone issues: «chốt một bước», «mang theo cả ngày» lệch buổi tối.
- Top 3 changes: nêu nhà cung cấp; nói lưu đi đâu và xem trước khi chia sẻ; buổi tối đưa ô viết lên trước.
- Trang Hôm nay: chọn A (ô hỏi trước).

### wisdom_mentor_customer_qa_agent
- First 5 seconds: điềm tĩnh, nhưng màn chào không cho thấy chiều sâu đến từ đâu.
- Where I would drop off: hộp đồng ý; phần «Tóm lại» ai đọc cũng đúng.
- Never discovered: ô Oracle trên Android; nguồn sách và trích dẫn.
- Would share (what, why): chưa có gì đáng chia sẻ từ kết quả hiện tại.
- Would pay or refuse (why): trả nếu bài đọc gắn ba lá, vị trí và câu hỏi, có nguồn; không trả cho bản tóm tắt dài hơn.
- Tone issues: «Nilaza Oracle» nghe như thầy bói; chuỗi ngày giống trò chơi.
- Top 3 changes: nêu nhà cung cấp trước mọi lượt AI; bài đọc cụ thể và có nguồn; một chỗ hỏi rõ ràng.
- Trang Hôm nay: chọn A.

## Merged findings

| ID | Severity | Status | Raised by | Screen or state | Finding | Change requested |
|---|---|---|---|---|---|---|
| F1 | P0 (nếu phát hành như vậy) | observed_on_prototype | cả ba | Hộp đồng ý AI | Tên nhà cung cấp còn để trống trong ngoặc | Điền tên thật; nói rõ giữ bao lâu, có huấn luyện không |
| F2 | P1 | observed_on_prototype | emotional (gen_z, wisdom nêu cùng ý) | Hộp đồng ý | Link quyền riêng tư không giống link; «phần cần thiết» mơ hồ | Link bấm được; liệt kê cái gửi và không gửi |
| F3 | P1 | hypothesis | emotional (gen_z P2) | Kết quả trải bài | Không biết chia sẻ có kèm câu hỏi, lưu đi đâu | Xem trước khi chia sẻ; nói nơi lưu |
| F4 | P1 | observed_on_prototype | wisdom | Kết quả trải bài | «Tóm lại» không gắn ba lá, vị trí với câu hỏi | Viết phần đọc cụ thể, ghi nguồn |
| F5 | P1 | hypothesis | emotional (vòng 2), wisdom (P2) | Trải bài, Oracle | Câu hỏi gửi cho AI mà chưa hỏi đồng ý | Hỏi trước lần gửi AI đầu tiên từ mọi lối |
| F6 | P2 | observed_on_prototype | cả ba | Kết quả trải bài, chữ 150% hoặc máy thấp | Thanh ba nút che chữ; câu hỏi dài chiếm màn | Chỉ nổi một nút; thu câu hỏi |
| F7 | P2 | observed_on_prototype | cả ba | Trang Hôm nay, ô Oracle | Không có nhãn AI; ba bốn lối hỏi chồng nhau | Nhãn AI; một lối chính |
| F8 | P2 | observed_on_prototype | cả ba | Tab Trò chuyện | Hội đồng chiếm đầu trang | Đưa người dẫn lên trên |
| F9 | P2 | observed_on_prototype | gen_z, emotional | Trang Hôm nay | Lá bài đẩy ô viết hoặc nút xuống dưới, nhất là chữ 150% | Thu lá; đưa ô viết lên |
| F10 | P2 | observed_on_prototype | emotional, wisdom | Trang Hôm nay buổi tối | Câu chữ buổi sáng lệch lời chào tối | Câu chữ theo giờ |
| F11 | P2 | observed_on_prototype | wisdom, emotional, gen_z | Xóa tài khoản | Nhắc Premium khi chưa có gói; thiếu dòng lưu giữ và xuất dữ liệu; «XOÁ» | Ẩn hộp gói; nhận cả «XOÁ» |
| F12 | P2 | observed_on_prototype | wisdom | Kết quả, bảng «Cách tạo bài đọc» | Không ghi nguồn ý nghĩa lá | Thêm dòng nguồn |
| F13 | P2 | observed_on_prototype | gen_z | Màn chào, tạo tài khoản Android | Thiếu dòng «không cần tài khoản»; chưa thấy link điều khoản | Hiện cả hai |
| F14 | P3 | observed_on_prototype | wisdom, gen_z | Chọn ngày sinh | Ngày chọn sẵn; Android không hiện cung | Không chọn sẵn; hiện cung |

## Debate

| ID | Designer answer (accept/reject + reason) | Persona reply | Decision | Prototype change |
|---|---|---|---|---|
| F1 | Nhận. Tên thật là dữ kiện Owner phải xác nhận; câu về thời gian giữ và huấn luyện chưa xác nhận nên không viết | compromise (cả ba): chỉ chấp nhận với điều kiện điền tên thật trước khi làm mã hay phát hành | Điều kiện chặn mã và phát hành | Giữ ngoặc vuông, ghi rõ trong bảng quyết định |
| F2 | Nhận | satisfied (emotional), compromise (gen_z, wisdom) | Sửa | Link gạch chân; danh sách gửi và không gửi; câu «Không gửi trong trò chuyện: …» |
| F3 | Nhận một phần: tờ xem trước thẻ chia sẻ đã có trong app | compromise: kiểm lại trên bản chạy; «Lưu trải bài» lưu đâu vẫn mở | Kiểm khi làm mã | Chữ lớn: ghi chú «Chia sẻ» và «Hỏi tiếp» nằm cuối bài |
| F4 | Hoãn: là nội dung, không phải khác biệt nền tảng | wisdom: compromise, P1 còn mở, phải làm trước khi phát hành rộng hoặc thu tiền | Không sửa đợt này; chuyển Owner | Ghi trong bảng quyết định |
| F5 | Nhận | chưa hỏi lại (sửa sau vòng 2) | Sửa | Thêm hộp đồng ý trước lượt Oracle và trước khi AI đọc bài; từ chối vẫn xem nghĩa lá |
| F6 | Nhận | compromise | Sửa | Một nút nổi; câu hỏi 2 dòng; thêm khung cả trang |
| F7 | Nhận phần nhãn; bố cục lối hỏi đã duyệt 24/12 | — | Sửa nhãn | Nhãn «AI» |
| F8 | Không đổi: Owner đã duyệt bố cục 24/12 | — | Ghi cho Owner | Không |
| F9 | Nhận phần chữ 150%; thứ tự trên iPhone là quyết định của Owner | gen_z: Android 150% trước khi thu lá vẫn thiếu nút | Sửa | Thu lá ở chữ 150%, «Lật lá hôm nay» đã hiện; hai phương án thứ tự |
| F10 | Hoãn sang đợt nội dung | — | Ghi cho Owner | Không |
| F11 | Nhận phần hộp gói; «XOÁ» là lỗi mã; câu lưu giữ chưa có dữ kiện | — | Sửa hộp gói | Hộp gói chỉ hiện khi có gói |
| F12 | Hoãn cùng F4 | — | Ghi cho Owner | Không |
| F13 | Không đổi: màn chào Android đã duyệt 24/12, dòng này nằm dưới khi màn thấp | — | Kiểm khi làm mã | Không |
| F14 | Nhận phần không chọn sẵn; Android không thêm dòng cung trong lịch hệ thống | — | Sửa | Không chọn sẵn, nút xác nhận mờ |

## Decisions for the Owner

- Changes made after the panel (screens affected): hộp đồng ý (trò chuyện, Oracle, trải bài), nhãn AI ở trang Hôm nay, một nút nổi ở kết quả trải bài chữ lớn, ngày sinh không chọn sẵn, hộp gói ở màn xóa, thu lá bài ở chữ 150%.
- Rejected P0/P1 with rationale: F4 chưa làm trong đợt này (nội dung, không phải nền tảng); wisdom coi là còn mở.
- Chưa hỏi lại persona: hộp đồng ý Oracle và trải bài, thu lá ở chữ 150%.
- Still hypotheses to test with real users: thứ tự trang Hôm nay trên iPhone (2 chọn A, 1 chọn B); Hội đồng ở đầu tab; câu chữ buổi tối.

## Owner approval (2026-12-25)

Owner: «Duyệt mẫu và merge 279», trả lời câu hỏi duyệt mẫu theo bốn đề xuất. Lúc duyệt đã được báo: F4 còn mở (wisdom P1, việc nội dung); hộp đồng ý cho Oracle và trải bài chưa được persona xem lại; tên nhà cung cấp AI còn trống (F1, chặn mã hộp đồng ý và phát hành).

## Feature plan fields

customerReview: {personas: ["gen_z_discovery_customer_qa_agent", "emotional_reflection_customer_qa_agent", "wisdom_mentor_customer_qa_agent"], recordPath: "docs/customer-reviews/ios-android-main-screens-2026-12-25.md", purchasePsychology: "Đợt này không bán gói; giá trị (rút thử, trải bài) thấy trước khi tạo tài khoản.", shareMotivation: "Chia sẻ một câu hoặc lá bài, chỉ khi xem trước được và không kèm câu hỏi riêng."}
