# Customer review: numerology-post-device-fixes-2026-12-24 - Sửa Bản đồ số sau khi thử máy

- Phase: pre-design
- Date: 2026-12-24
- Orchestrator: orchestrator_claude_session (đồng thời là người vẽ; chân dung chạy riêng)
- Feature plan: docs/feature-plans/numerology-post-device-fixes-design-2026-12-24.json
- Material: canvas thiết kế chính, trang `num-fix-2026-12-24` (registry `num-fix-2026-12-24`, nháp). Chân dung chỉ xem một ảnh ghép 6 màn «sau khi sửa», không nhãn, không ghi chú thiết kế.
- Evidence channel: prototype. web_export, native_device: unverified.
- Personas run: `emotional_reflection_customer_qa_agent`, `gen_z_discovery_customer_qa_agent` (Sonnet, effort high, chạy lần lượt).
- Personas skipped and why: wisdom_mentor (lô này không đổi nội dung báo cáo), social_sharer (không đổi thẻ chia sẻ), premium_buyer (không đổi lời mời trả phí). Ít và tuần tự theo yêu cầu tiết kiệm hạn mức của Owner.
- Status of all findings: synthetic hypothesis, not validated with real users

## Scenarios

S1 (cảm xúc, 22:30): đọc lại phần 1 và 3, viết theo một câu hỏi, lưu, đọc tiếp mà không mất chỗ.
S2 (gen Z, trên xe buýt): lướt, nhảy phần, tìm con số khác và thứ để gửi, viết một câu ngắn.

## Persona summaries

### emotional_reflection_customer_qa_agent
Đọc và viết được, quay về đúng phần 7. Lo mất chữ đang viết; không thích cảm xúc bị chọn sẵn; muốn biết câu nào đã viết. Không muốn chia sẻ. Không thấy lời mời trả tiền.

### gen_z_discovery_customer_qa_agent
Đọc và viết mượt. Bỏ cuộc khi tìm số khác và thứ để gửi: hàng con số nằm dưới nút Xóa, gập lại. Hai hàng nút trùng chữ «Bạn», «Biểu đồ». «Đường trống» và «mã khối nội dung» khó hiểu.

## Merged findings

| ID | Severity | Status | Raised by | Screen or state | Finding | Change requested |
|---|---|---|---|---|---|---|
| F1 | P1 | hypothesis | emotional | Ô viết | Không thấy chữ đang viết có được giữ | Cho thấy việc giữ nháp |
| F2 | P1 | observed_on_prototype | gen_z | Cuối trang | Con số khác bị gập, nằm dưới hàng Xóa | Đưa lên đầu, số to |
| F3 | P2 | observed_on_prototype | gen_z | Phần 1, 3 | Không có bước tiếp | «Tiếp theo» |
| F4 | P2 | observed_on_prototype | cả hai | Sau khi lưu | Câu vừa viết không có dấu | «Đã viết» |
| F5 | P2 | observed_on_prototype | cả hai | Ô viết | «Suy ngẫm» chọn sẵn; thiếu Buồn/Mệt | Không chọn sẵn, thêm hai cảm xúc |
| F6 | P2 | observed_on_prototype | emotional | Ô viết | Không nói nhật ký lưu ở đâu | Một câu về nơi lưu và cách xóa |
| F7 | P2 | observed_on_prototype | gen_z | Đầu trang | Hai hàng nút trùng chữ | Đổi tên chip |
| F8 | P2 | observed_on_prototype | cả hai | Cuối trang | «Xóa» sát «Tạo lại» | Tách xa, hỏi lại |
| F9 | P2 | observed_on_prototype | gen_z | Báo cáo | Không hỏi được trò chuyện về đoạn đang đọc | «Hỏi về phần này» |
| F10 | P2 | observed_on_prototype | gen_z | Chia sẻ | Không biết sẽ gửi gì | Thẻ xem trước |
| F11 | P2 | observed_on_prototype | gen_z, emotional | Phần 3, Lời nhắn riêng | «Đường trống», «mã khối nội dung» khó hiểu | Chữ thường |
| F12 | P3 | observed_on_prototype | emotional | Ô viết, thông báo | Nền kem chói ban đêm | Dịu màu |

## Debate

| ID | Designer answer | Persona reply | Decision | Prototype change |
|---|---|---|---|---|
| F1 | Nhận: app đã giữ nháp, bản vẽ thiếu dòng nói điều đó | satisfied (bàn phím có thể che dòng: giả thuyết) | Đóng trên bản mẫu | Thêm dòng «Bản nháp được giữ trên máy…» |
| F2 | Nhận một phần: số to, đặt trên hàng Tạo lại/Xóa. Không đưa lên đầu: báo cáo là nội dung chính | compromise: đóng P1, còn P2 (muốn «Xem các số khác ↓» đầu trang) | Không thêm lối tắt ở đầu; ghi ý kiến còn lại | Hàng có số to, đổi thứ tự |

F3: nhận (app đang có nút này, bản vẽ thiếu). F4: nhận, dấu chỉ giữ trong lần mở. F8: app đã hỏi lại trước khi xóa; đổi thứ tự nên hàng Xóa nằm cuối. F11: nhận cho «đường trống»; «mã khối nội dung» là chữ có sẵn, để lô nội dung. F5, F6: ô viết Nhật ký dùng chung, ngoài lô này, chờ Owner. F7, F9, F10: ngoài lô này (đổi chữ cần rà nội dung; hỏi trò chuyện về báo cáo là tính năng mới, gửi thêm dữ liệu). F12: bác, theo bộ thiết kế chung.

## Decisions for the Owner

- Changes made after the panel: «Tiếp theo» ở cuối phần; chú thích lưới bằng chữ thường; con số khác hiện to, trên hàng Tạo lại/Xóa; dấu «Bạn vừa viết câu này»; dòng giữ nháp.
- Rejected P0/P1 with rationale: không có P0; F2 nhận một phần (xem trên).
- Still hypotheses to test with real users: người đọc có tìm thấy «Các con số khác»; bàn phím có che dòng giữ nháp; ẩn nút Oracle có làm ai thiếu lối vào không.
- Cách chạy: lời giao việc ghi «bảy màn» trong khi ảnh có sáu; một chân dung đã nêu. Không đổi kết quả.

## Feature plan fields

customerReview: {personas: ["emotional_reflection_customer_qa_agent", "gen_z_discovery_customer_qa_agent"], recordPath: "docs/customer-reviews/numerology-post-device-fixes-2026-12-24.md"}

## Post-coding run (25/12)

- Build, channel, viewport: bản web chạy thử của mã trên nhánh làm việc, dữ liệu mẫu, 390×844, không có máy chủ (nên không có Lời nhắn riêng và Tạo lại trên màn). Kênh: web_export. native_device: unverified.
- Chạy: emotional_reflection_customer_qa_agent (một chân dung, tiếp nối phiên trước). gen_z_discovery không chạy lại.
- F4 (dấu đã viết): fixed. «Đường trống»: fixed. F1 (giữ nháp): chưa xác nhận trên ảnh (dòng có sẵn trong JournalComposer, chỉ hiện khi đã gõ, nằm dưới vùng chụp). F5, F6: still_open, ngoài lô này.
- P1 nghi vấn «mất Lời nhắn riêng và Tạo lại»: do bản chạy thử không có máy chủ; bài kiểm tra mã xác nhận cả hai còn khi có tài khoản. Chưa xem trên app thật.
- Mới (P3): ô Tiêu đề lấy cả câu hỏi làm chữ gợi ý nên bị cắt; hành vi có từ trước lô này.
- Trạng thái: synthetic hypothesis, not validated with real users.

## Kiểm trên máy thật (25/12)

Người điều phối kiểm (không phải khách hàng giả định), bản QA 90004 dựng từ mã của nhánh làm việc, máy Android của Owner, bản tối, cỡ chữ 0,92.

- Đúng: nút Oracle ẩn khi có báo cáo; đoạn chữ ngắn; chip mục lục sáng và tự trượt theo cuộn tới phần 7; lưới số 3×3 kèm chú thích; cuối trang còn Các con số khác, Lời nhắn riêng, Tạo lại, Xóa; Back của Android và «Về báo cáo» đưa về phần 7; lưu xong có «Đã lưu vào Nhật ký · Xem» và dấu đã viết; «Xem» mở Nhật ký; Back từ trang báo cáo về Khám phá.
- Ghi nhận: thông báo đã lưu che câu hỏi số 3 trong vài giây; dấu «✓ Bạn vừa viết câu này» chỉ nhớ lần viết vừa rồi.
- Chưa kiểm: chữ 150%, TalkBack, bản sáng, máy 360 dp, lối vào từ Tarot, Hôm nay, Tôi, tiếng Anh.

## Sau khi ghép với main mới (26/12)

main đã đổi cách quay lui (một danh sách «đường đã đi»); phần «viết xong về đúng báo cáo» được nối vào cơ chế đó. Lần thử máy Android ở trên là mã TRƯỚC khi ghép. Sau khi ghép: chạy cả app trên trình duyệt (tài khoản cục bộ, dữ liệu giả) — «Về báo cáo», lưu rồi về, «Xem», mũi tên quay lại ra Khám phá đều đúng. Nút Back của Android sau khi ghép: chưa thử lại trên máy.
