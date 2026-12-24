# Customer review: admin-model-picker-2026-12-22 - Admin chọn model từ danh sách nhà cung cấp (Lô C)

- Phase: pre-design
- Date: 2026-12-22
- Orchestrator: phiên Claude Code (Sonnet 5.5) điều phối; designer agent Sonnet 5.5 effort high
- Feature plan: chưa có (lập sau khi Owner duyệt thiết kế, trước khi viết mã): `docs/feature-plans/admin-model-picker-2026-12-22.json`
- Material: bảng `admin-v5-Picker`, `admin-v5-States`, `admin-v5-Notes` trên canvas https://claude.ai/artifact/UyhXpoqEUT3RMFJzgPUJ8y (trang `admin-v5-2026-12-22`); mục sổ đăng ký `admin-v5-2026-12-22` (draft). Phân tích UX: `docs/design/ux-analysis/admin-model-picker-2026-12-22.md`
- Evidence channel: prototype (các kênh khác: unverified)
- Personas run (id, model, effort): `emotional_reflection_customer_qa_agent` (Sonnet 5.5, high), `premium_buyer_customer_qa_agent` (Sonnet 5.5, high)
- Personas skipped and why: `gen_z_discovery`, `wisdom_mentor`, `social_sharer`: màn là Admin, không có điểm chia sẻ, không có màn phía khách; làm theo tiền lệ `admin-v3-2026-12-13`
- Status of all findings: synthetic hypothesis, not validated with real users

Hai persona **không thấy màn Admin**. Họ nhận mô tả hậu quả cho người dùng cuối (model đổi, bản nháp quên phát hành, mức dữ liệu chặn, chi phí) và phản biện chuyện đó. Phản hồi về giao diện Admin thật (bộ chọn, bố cục) chưa có người xem: cần Owner xem trực tiếp.

## Scenarios
S1 (Hà): tâm sự chuyện buồn lúc đêm, model đổi giữa chừng. Xong khi biết mình sẽ làm gì.
S2 (Hà): một ngày câu trả lời dài dòng, lạnh, hoặc «AI đang bận» vì mã model sai.
S3 (Hà): có muốn biết model nào đang chạy, khi nào đổi, và ở đâu thì không phiền.
S1 (Quân): dùng thử gói trả phí, so chất lượng giữa các ngày.
S2 (Quân): chủ app tăng chi phí model, giá hoặc hạn mức đổi.
S3 (Quân): «đang dùng mô hình mạnh» như lời hứa giá trị hay phô trương.

## Persona summaries
### emotional_reflection_customer_qa_agent (Hà, 29)
- First 5 seconds: không thấy gì mới và thấy vậy là tốt; chữ «dự phòng rẻ hơn» nghe như bản xuống cấp thay vào đúng lúc yếu lòng.
- Where I would drop off: giọng người dẫn đổi giữa cuộc tâm sự; «AI đang bận» sau một đoạn dài; câu trả lời đột nhiên dài và khô.
- Never discovered: model nào đang chạy; tính năng tâm sự có thể đang chạy dự phòng rẻ vì mức dữ liệu chưa quyết.
- Would share: không.
- Would pay or refuse: maybe; từ chối nếu nghi gói trả phí vẫn chạy bản rẻ mà không nói.
- Tone issues: «lặng lẽ chuyển sang dự phòng rẻ hơn» nghe như cắt giảm đúng lúc cần; lỗi máy móc.
- Top 3 changes: không đổi model giữa cuộc tâm sự, dự phòng phải giữ giọng; quyết sớm mức dữ liệu và giữ lời cam kết riêng tư đúng; không thông báo bật lên, chỉ một dòng tĩnh trong ⓘ, giữ chữ đã gõ khi lỗi.

### premium_buyer_customer_qa_agent (Quân, 32)
- First 5 seconds: yên tâm vì chủ app chọn model mạnh, dè chừng vì đắt gấp 40-50 lần và chưa ai nói rõ mình đang dùng bản nào.
- Where I would drop off: chất lượng lúc tốt lúc kém không giải thích; giá hoặc hạn mức đổi không báo; biết app lùi sang bản rẻ mà gói ghi «chất lượng cao».
- Never discovered: model đang chạy; việc từng có giai đoạn mong muốn của chủ app không chạy thật.
- Would share: gần như không; chỉ nếu app minh bạch về chất lượng và giá.
- Would pay or refuse: maybe cho chất lượng đều; refuse nếu «mô hình mạnh» là lý do duy nhất để trả.
- Tone issues: «mô hình mạnh», «AI cao cấp» nghe phô trương; «do chi phí tăng» nghe đổ lỗi.
- Top 3 changes: model chạy khớp điều gói hứa; báo trước mọi thay đổi giá, hạn mức, không đếm ngược; khi chất lượng bị hạ vì lỗi nhà cung cấp thì khách được biết nhẹ nhàng.

## Merged findings
| ID | Severity | Status | Raised by | Screen or state | Finding | Change requested |
|---|---|---|---|---|---|---|
| M1 | P1 | hypothesis | Hà P-1; Quân P-7 | Khối dự phòng | Dự phòng rẻ làm đổi giọng giữa cuộc tâm sự; khách không biết khi lùi | Nhắc cố định ở khối dự phòng; nhắc ở thanh phát hành khi dự phòng rẻ hơn rõ rệt; ghi lượt dùng dự phòng vào Nhật ký AI |
| M2 | P1 | hypothesis | Hà P-2; Quân P-1, P-2 | Cảnh báo bị chặn, trạng thái S12 | Chạy dự phòng lặng lẽ vì mức dữ liệu, cảnh báo tồn đọng, khách trả tiền nhận bản không như chủ app chọn | Dải tóm tắt đầu AI Studio nêu số tính năng đang chạy dự phòng và nháp chưa phát hành (trạng thái mới S16) |
| M3 | P0 | hypothesis | Quân P-3, P-4 | Cách đọc các số, Notes | Đổi giá hoặc hạn mức do chi phí model không báo, hoặc báo kiểu ép mua | Ghi rõ giá trên màn là chi phí nhà vận hành, không đổi giá hay hạn mức của khách; mọi thay đổi giá sau này cần thiết kế riêng, báo trước, không đếm ngược |
| M4 | P1 | hypothesis | Quân P-6 | Notes | «Mô hình mạnh» dễ thành khẩu hiệu bán hàng | Ghi: bộ chọn model không phải nơi nói điều này với khách |
| M5 | P1 | hypothesis | Hà P-3 | App phía khách | Mã sai gây «AI đang bận», mất đoạn đã gõ | Phần chặn mã sai nằm trong lô này; phần giữ chữ đã gõ là việc app khách, kiểm riêng |
| M6 | P2 | hypothesis | Hà P-4, P-5, P-6; Quân P-5, P-8 | Ngoài màn | Độ chậm, dòng ⓘ, riêng tư khi model đổi, lý do tăng giá | Ngoài phạm vi, chuyển thành điều kiện hoặc việc theo dõi |

## Designer debate and decisions (22/12/2026)
Designer agent (Sonnet 5.5, high) nhận cả bốn đề xuất (không phản biện nguyên tắc) rồi sửa bản vẽ, canvas version 1797908371-b3f7; kết quả ghi trong bảng Notes của canvas (mục «Bảng khách hàng đã đổi điều gì» và «Ngoài phạm vi»). Ba điều chỉnh của designer: dòng «rẻ hơn khoảng 20 lần» tính từ giá mẫu, cách tính và ngưỡng chưa chốt; dòng «không trừ thêm lượt» không thêm vì chưa chắc đúng, chỉ giữ «được ghi vào Nhật ký AI»; dải dự phòng cần nguồn dữ liệu mới từ máy chủ, chưa biết có tính được không. S16 chưa vẽ trên khung điện thoại 390px và chưa có bản chữ 150%. Personas **không trả lời lại** (bỏ bước này): các thay đổi nhỏ, nằm trong màn Admin, và hầu hết phát hiện nằm ngoài màn; vì vậy các thay đổi dưới đây chưa được persona nhìn lại.

| ID | Quyết định | Lý do |
|---|---|---|
| M1 | Nhận một phần | Nhắc cố định rẻ, không đổi luồng; nói đúng điều Hà lo. Bỏ câu về đếm lượt vì chưa chắc đúng |
| M2 | Nhận | Chính là nguyên nhân Owner thấy «không lưu»; thêm S16 |
| M3 | Nhận như điều kiện và dòng chữ; không nhận chính sách giá | Lô này không đổi giá hay hạn mức; chính sách báo giá là việc riêng sau này |
| M4 | Nhận (một dòng trong Notes) | Giữ ranh giới giữa màn vận hành và lời hứa với khách |
| M5 | Chặn mã sai: nhận (cốt lõi lô C). Giữ chữ đã gõ: ngoài phạm vi | Là hành vi app khách, cần kiểm riêng |
| M6 | Ngoài phạm vi | Không thuộc màn này; ghi ở Notes «Ngoài phạm vi» |

Không nhận: lời thừa nhận với khách cũ về giai đoạn trước (Quân P-2): quyết định của Owner, không thuộc màn Admin.

## Open items
- Không còn P0 hoặc P1 chưa trả lời. M3 (P0) được xử lý bằng điều kiện: lô này không chạm giá hay hạn mức; Owner cần xác nhận điều kiện này khi duyệt.
- Mọi thay đổi trong bản vẽ chưa được persona nhìn lại; chưa có người thật dùng thử; chưa kiểm tra trên màn hình Admin thật, TalkBack hay chữ 150–200%.
- Hậu quả cho khách (giọng đổi khi lùi dự phòng, độ chậm khi dùng model mạnh) cần đo trên bản dựng và dữ liệu giả sau khi có mã, không kết luận từ bảng này.
