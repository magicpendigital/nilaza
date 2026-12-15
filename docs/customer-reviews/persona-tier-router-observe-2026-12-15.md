# Customer review: persona-tier-router-observe-2026-12-15 - Admin vòng 4, tab «Bộ chọn hạng» (hậu quả hướng khách)

- Phase: pre-design
- Date: 2026-12-15
- Orchestrator: orchestrator_claude_session (phiên phụ của Owner)
- Feature plan: docs/feature-plans/persona-tier-router-observe-design-2026-12-16.json
- Material: trang canvas `admin-v4-2026-12-15` (entry nháp `admin-v4-2026-12-15`, ba bảng `admin-v4-Router`, `admin-v4-States`, `admin-v4-Notes`). Hai persona **không** xem giao diện Admin như người dùng thật: họ nhận chữ hiển thị trích từ ba bảng và đánh giá hậu quả hướng khách.
- Evidence channel: prototype (chữ trích từ bản vẽ; không phải build)
- Personas run (id, model, effort): `emotional_reflection_customer_qa_agent` (Sonnet 5.5, high), `premium_buyer_customer_qa_agent` (Sonnet 5.5, high)
- Personas skipped and why: gen_z_discovery, wisdom_mentor, social_sharer: màn Admin không có luồng khám phá hay chia sẻ; chỉ hai hậu quả chạm khách (riêng tư, công bằng giữa Free và Premium).
- Status of all findings: **synthetic hypothesis, not validated with real users.**

## Scenarios
- S1 (riêng tư): người dùng biết tính năng này tồn tại và hỏi «tin mình có bị ai đọc, chấm điểm hay gửi đi đâu không?».
- S2 (người mua): người đang cân nhắc Premium nghe «app tự chọn độ sâu theo câu hỏi» và hỏi «mình trả tiền có bị trả lời nông không?».

## Persona summaries
### emotional_reflection_customer_qa_agent
- First 5 seconds: khựng ở «gắn một nhãn cho tin nhắn», dịu lại ở «Không đổi câu trả lời nào».
- Drop-off: nếu gửi sang Google mà không được báo trước trong app thì gỡ app.
- Never discovered (not shown): câu nói thẳng với người dùng «không ai đọc, không gửi đi, câu trả lời không đổi»; cách từ chối.
- Would share: không.
- Pay or refuse: not_reached.
- Tone issues: «cần sâu», «gắn nhãn», «luật gợi sâu» nghe như chấm điểm cảm xúc; bảng theo người dẫn nghe như theo dõi chủ đề; «khủng hoảng» và «Gemini Decision» khô lạnh.
- Top 3 changes: một câu đời thường cho người dùng; bỏ cách nói chấm điểm; gửi sang Google phải được báo trước và có lựa chọn.

### premium_buyer_customer_qa_agent
- First 5 seconds: «Không đổi câu trả lời nào» yên tâm, nhưng «hạng» và «luật gợi sâu» làm hiểu ngay có hạng nông và hạng sâu.
- Drop-off: số «31% khác hạng» và «78% nhẹ hơn» đọc như người dẫn đắt tiền đang trả lời nhẹ hơn cần thiết; nếu lộ ra ngoài thì mất niềm tin.
- Never discovered (not shown): chỗ nào người dùng biết hạng của mình; Premium có đảm bảo hạng sâu không.
- Would share: không; chỉ trích câu «đo trước, không đổi gì, không lưu nội dung» nếu nó nằm phía người dùng.
- Pay or refuse: not_reached; điều kiện (hypothesis): thấy Premium «sâu hơn thật», biết app không âm thầm hạ hạng.
- Tone issues: không có đếm ngược hay dọa; «khóa trả phí» dễ bị hiểu là chỉ người trả tiền bị gửi dữ liệu.
- Top 3 changes: cam kết công bố «chỉ nâng, không hạ»; tách hai chiều «Khác hạng» và bỏ «nhẹ hơn», nhãn mẫu rõ; nếu bước nâng hạng đi tiếp thì có thiết kế riêng phía người dùng.

## Merged findings
| ID | Severity | Status | Raised by | Screen or state | Finding | Change requested |
|---|---|---|---|---|---|---|
| F1 | P1 | hypothesis | emotional_reflection, premium_buyer | V1, V2 | Không có câu nói thẳng với người dùng: không ai đọc, không gửi đi, không đổi câu trả lời. | Câu nháp cho chính sách riêng tư. |
| F2 | P1 | observed_on_prototype | emotional_reflection | V1, V2 | «Gắn nhãn tin», «cần sâu», «luật gợi sâu» nghe như chấm điểm cảm xúc. | Nói rõ đo theo hình thức câu hỏi; đổi tên. |
| F3 | P1 | observed_on_prototype | premium_buyer | V2 | «Khác hạng 31%» và «78% nhẹ hơn» trông như người trả phí bị đối xử nhẹ hơn; hai chiều lệch bị gộp. | Tách hai cột, bỏ «nhẹ hơn». |
| F4 | P1 (có điều kiện) | hypothesis | emotional_reflection | V3 | Gửi tin sang Google mà không báo trước trong app là phá vỡ niềm tin. | Thêm điều kiện mở khóa: báo trước và có lựa chọn. |
| F5 | P1 | hypothesis | premium_buyer | toàn bộ | Không có cam kết công bố «chỉ nâng, không hạ; Premium không nhận hạng thấp hơn Free». | Câu hỏi mở cho Owner. |
| F6 | P2 | observed_on_prototype | premium_buyer | V2 | Số mẫu trông như thật, dễ bị chụp làm bằng chứng. | Thêm «DỮ LIỆU MẪU» ở tiêu đề thẻ. |
| F7 | P2 | observed_on_prototype | premium_buyer | V3, S8 | «Khóa trả phí» dễ hiểu sai là chỉ người trả tiền bị gửi dữ liệu. | Nói rõ khóa dịch vụ có trả phí và vì sao (gói miễn phí để Google dùng dữ liệu). |
| F8 | P2 | observed_on_prototype | emotional_reflection | V2 | Bảng theo người dẫn gợi ý theo dõi chủ đề từng người. | Ghi «thống kê tổng hợp, không theo tài khoản». |
| F9 | P3 | observed_on_prototype | emotional_reflection | V1, V3 | «Khủng hoảng», «Gemini Decision» khô lạnh nếu lên bản người dùng. | Dùng từ gần gũi khi viết chính sách. |
| F10 | P3 | observed_on_prototype | premium_buyer (vòng 2) | khung điện thoại | Cột «Khác hạng 11%» ở bản điện thoại vẫn gộp hai chiều. | Sửa khi dựng (chưa vẽ lại). |

## Debate
| ID | Designer answer (accept/reject + reason) | Persona reply (vòng 2, effort medium) | Decision | Prototype change |
|---|---|---|---|---|
| F1 | Accept: Owner cần một câu sẵn để đưa vào chính sách; không thêm màn khách. | emotional_reflection: satisfied (câu còn là nháp, chưa thấy trong app) | Accept | V1 thêm thẻ «Câu cho chính sách riêng tư (nháp)» và ô «Đã đưa vào chính sách (cần rà nội dung)». |
| F2 | Accept: giai đoạn 1a chỉ dùng luật theo hình thức câu hỏi. | emotional_reflection: satisfied | Accept | Đổi «ghi nhãn» thành «đo»; thêm «Không đo cảm xúc»; «cần sâu» thành «cần kỹ hơn». |
| F3 | Accept. | premium_buyer: satisfied (bản điện thoại còn cột «Khác hạng 11%» gộp hai chiều: F10) | Accept | Hai cột riêng; bỏ «nhẹ hơn»; khung «Chưa kết luận gì» lên trước bảng. |
| F4 | Accept: là điều kiện thiết kế, chưa phải việc làm bây giờ. | emotional_reflection: compromise (chỉ đồng ý khi màn báo trước được vẽ và duyệt trước khi mở khóa) | Accept + ghi thành điều kiện | Điều kiện mới ở V3, S8; ghi chú: cần thiết kế riêng phía khách. |
| F5 | Defer: là quyết định của Owner, không phải của bản vẽ. | premium_buyer: deferred_to_owner (vẫn cho là điều kiện nên có trước khi bán Premium; không chặn bản admin này) | Defer cho Owner | Ghi chú «Câu hỏi mở cho Owner». |
| F6 | Accept. | premium_buyer: compromise (nhãn mẫu còn nhỏ; chỉ Owner xem nên rủi ro thấp) | Accept | «DỮ LIỆU MẪU» ở tiêu đề thẻ theo người dẫn. |
| F7 | Accept. | premium_buyer: satisfied | Accept | Nói rõ khóa dịch vụ có trả phí và vì sao. |
| F8 | Accept. | emotional_reflection: compromise (cột «cần kỹ hơn» vẫn nghe như đánh giá nội dung; chấp nhận nếu chỉ Owner thấy) | Accept | Ghi «thống kê tổng hợp, không theo tài khoản». |
| F9 | Accept một phần. | emotional_reflection: compromise (từ «khủng hoảng», «Gemini» chỉ cần đổi ở bản chính sách) | Defer tới lúc viết chính sách | Dòng Astrid nhóm dưới 10 hiện «Ẩn». |

Ghi chú về quy trình (nói thật): phần «Designer answer» do orchestrator viết, **không** chạy một agent thiết kế riêng. Vòng 2 là bản kiểm lại ngắn (effort medium, mỗi persona chỉ thấy lại chính ý kiến của mình), không phải vòng đầy đủ. Mọi kết luận vẫn là giả thuyết tổng hợp.

## Decisions for the Owner
- Changes made after the panel (screens affected): V1 (đổi chữ, thẻ câu chính sách), V2 (đổi chữ, hai cột, khung «Chưa kết luận gì» lên trước, «DỮ LIỆU MẪU»), V3 và S8 (điều kiện báo trước), S1–S9 và Ghi chú (đổi chữ).
- Rejected P0/P1 with rationale: không có; F5 được hoãn cho Owner.
- P1 còn mở: F4 (cần vẽ màn báo trước người dùng trước khi mở khóa 1b, chưa thuộc lô 1a) và F5 (quyết định của Owner). Không có P0.
- Still hypotheses to test with real users: cảm giác an toàn khi biết tính năng đo tồn tại; câu chính sách có đủ rõ không; nhu cầu công bố cam kết «chỉ nâng, không hạ».

## Feature plan fields
customerReview: {personas: [emotional_reflection_customer_qa_agent, premium_buyer_customer_qa_agent], recordPath: "docs/customer-reviews/persona-tier-router-observe-2026-12-15.md", purchasePsychology: "Admin không bán hàng; không giá, không đếm ngược. Hậu quả hướng khách: không đổi hạng nào của người dùng ở 1a; cam kết «chỉ nâng, không hạ» chờ Owner.", shareMotivation: "Không có màn chia sẻ ngoài; không màn nào hiện nội dung tin nhắn."}
