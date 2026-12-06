# Customer review: nil-pricing-admin-2026-12-05 - Màn Premium và «Muốn nhìn sâu hơn?»

- Phase: pre-design (prototype Artifact). Chưa có bản dựng.
- Date: 2026-12-05
- Orchestrator: Claude Sonnet 5.5 (phiên Nil model pricing)
- Feature plan: docs/feature-plans/nil-model-pricing-2026-12-05.json
- Material: canvas Nilaza Tarot & Chiêm tinh, trang `nil-pricing-2026-12-05`, bảng `nilp-Premium` và `nilp-Deep` (canvas version 1796441902-8611, link trong `docs/design/ARTIFACT_REGISTRY.json`, mục `nil-pricing-2026-12-05`, status draft). Persona xem ảnh chụp từng hàng của hai bảng (không xem code).
- Evidence channel: prototype (các kênh code_audit, web_export, native_device: chưa chạy, chưa kiểm chứng)
- Personas run (id, model, effort): `gen_z_discovery_customer_qa_agent`, `emotional_reflection_customer_qa_agent`, `wisdom_mentor_customer_qa_agent`, `premium_buyer_customer_qa_agent` (Sonnet 5.5, effort high)
- Personas skipped and why: `social_sharer_customer_qa_agent`: màn mua gói và «nhìn sâu» không có thẻ chia sẻ trong lô này; việc chia sẻ kết quả sâu ghi thành việc sau (F19).
- Admin: hai màn Admin («Giá và Nil», «Thu chi») chỉ rà nhẹ bằng đặc tả `docs/NIL_ADMIN_PRICING_FINANCE_2026-12-05.vi.md` và phân tích `docs/design/ux-analysis/nil-pricing-admin-2026-12-05.md`; không có persona khách vì khách không thấy màn Admin.
- Status of all findings: synthetic hypothesis, not validated with real users

## Scenarios
S1: «Mình đang cân nhắc có nên trả tiền cho Premium không» / mở màn Premium từ Cài đặt hoặc khi hết năng lượng / xong khi persona nói được: được gì, trả bao nhiêu, hủy ở đâu, phần miễn phí còn lại gì, và trả hay không.
S2: «Mình hỏi Người dẫn một chuyện cá nhân, nhận câu trả lời, muốn đào sâu hơn» / sau câu trả lời của Minh Tâm / xong khi persona hiểu nút «Muốn nhìn sâu hơn?» tốn gì, nhận được gì khác câu đầu, và có bị ép hay không.

## Persona summaries
### gen_z_discovery_customer_qa_agent
- First 5 seconds: thấy hai thẻ giá to (99.000đ, 999.000đ) trước, tiêu đề «Đi sâu hơn cùng Nilaza» mơ hồ; «năng lượng» và «lá làm rõ» không hiểu; không bị dọa vì không có đồng hồ đếm ngược. Ở S2 nút «Muốn nhìn sâu hơn?» là câu hỏi nên không thấy bị ép.
- Where I would drop off: sau khi thấy 99.000đ mà chưa thấy Premium cho gì hơn Free; ở thẻ năm 999.000đ; khi bị đòi đăng nhập trước khi biết giá; ở tờ xác nhận khi không hiểu chip «Nil · sâu ●●●».
- Never discovered: «hủy bất cứ lúc nào trong Google Play» và «phần miễn phí vẫn giữ nguyên» (chữ xám nhỏ cuối trang); Free hết lượt thì sao; mẫu «nhìn sâu» trước khi bị mời mua.
- Would share (what, why): màn mua không; đoạn «ba lớp» của kết quả sâu thì có (dễ kể, ngắn) nhưng chưa có thẻ chia sẻ gọn.
- Would pay or refuse (why): S1 refuse (99k/tháng vượt ngân sách sinh viên, chưa thấy Premium cụ thể hơn Free); S2 maybe.
- Tone issues: chữ nội bộ «cấu hình Admin», «hạng sâu», «không phải sửa lỗi» lọt vào màn; «Nilaza Thấu» nghe như AI khác.
- Top 3 changes: nói cụ thể Premium cho gì hơn Free và giải nghĩa năng lượng; đưa «hủy bất cứ lúc nào» và «phần miễn phí giữ nguyên» sát nút mua; bỏ chữ nội bộ, dùng cùng tên Người dẫn, nói chi phí bằng lời.

### emotional_reflection_customer_qa_agent
- First 5 seconds: yên, tối, dịu; nhưng tìm câu «mình có bị bỏ rơi không» thì chưa thấy, mắt rơi vào hai thẻ giá. Ở S2: câu trả lời đầu làm thở ra, nút «Muốn nhìn sâu hơn?» là câu hỏi nên thấy được hỏi chứ không bị bảo.
- Where I would drop off: màn Premium của người Free (lời trấn an quan trọng nhất nằm cuối trang chữ nhỏ); tờ hết năng lượng khi nút sáng nhất là «Thêm năng lượng» và không nói Người dẫn vẫn trò chuyện; khi «Nilaza Thấu» chen vào giữa lúc đang kể với Minh Tâm.
- Never discovered: chỗ nói «trò chuyện với người dẫn luôn miễn phí»; cách xóa dữ liệu «câu chuyện»; khung an toàn và 115 (không vẽ trong lô này).
- Would share (what, why): chụp riêng câu «Bạn không cần trả lời cả ba hôm nay…»; sợ ảnh chụp lộ câu hỏi riêng.
- Would pay or refuse (why): maybe cả hai; đêm nay chưa trả vì chưa biết phần miễn phí còn gì.
- Tone issues: «Hôm nay còn vài tin» gợi sắp bị cắt giữa chừng; kết quả sâu khẳng định nỗi sợ của mình không hedge; bullet «nhớ câu chuyện» ngầm nói Free thì không nhớ; ba thẻ giá ngay sau «Đã hết» làm lạnh.
- Top 3 changes: lời trấn an lên trên; một giọng người dẫn duy nhất, kết quả sâu dùng lời gợi mở; tờ hết năng lượng nói Người dẫn vẫn ở đó; bỏ chữ nội bộ; đảm bảo nút nhìn sâu và chữ về gói không hiện khi có tín hiệu khủng hoảng.

### wisdom_mentor_customer_qa_agent
- First 5 seconds: «ít nhất nó không la hét», rồi «phân tích sâu là sâu thế nào? chưa thấy ví dụ». Ở S2: nút phụ dạng câu hỏi, đúng giọng người dẫn; muốn đào vì câu trả lời đầu ngắn.
- Where I would drop off: ở màn Free sau ba dòng tick trước khi thấy mẫu nào về «sâu»; khi gói thêm chỉ nói «nửa phần năng lượng»; ở kết quả sâu vì giống «ai cũng đúng».
- Never discovered: Free đã gồm gì; Premium có dùng nguồn (chương, câu) không; kết quả sâu có dùng bản đồ/nhật ký của mình không.
- Would share (what, why): không chia sẻ màn mua; có thể nói miệng «hết năng lượng vẫn trả lời được».
- Would pay or refuse (why): maybe; chỉ thử gói tháng một lần; nếu bản sâu thật chỉ dài hơn thì refuse.
- Tone issues: «phân tích sâu» là chữ quảng cáo; kết quả sâu nói về đời sống bên trong bằng giọng chắc chắn (Barnum), gần thầy bói hơn người dẫn; «Nilaza Thấu» hơi to tát; danh sách bước chờ như diễn.
- Top 3 changes: cho thấy một mẫu sâu thật sự khác về loại, gắn với bản đồ/nhật ký/nguồn; nói chi phí bằng lời thường; nới lời về đời sống bên trong và cho «Nilaza Thấu» một câu giải thích.

### premium_buyer_customer_qa_agent
- First 5 seconds: thấy ba lợi ích rồi mới tới giá, không đếm ngược, không gạch giá cũ: tốt; nhưng lợi ích chung chung, nghĩ ngay «khác gì trên web miễn phí?». Ở S2: câu trả lời hiện đủ trước, lời mời sau: giá trị đến trước.
- Where I would drop off: ở gói thêm vì «nửa/gần một/gần hai phần» không quy ra việc làm được và gói vừa 99.000đ bằng giá gói tháng; ở tờ xác nhận khi không biết tốn bao nhiêu.
- Never discovered: Free đang cho gì; «Nil là gì?»; dùng thử hay hoàn tiền; ngày bị trừ tiền lần tới trước khi mua.
- Would share (what, why): giới thiệu miệng «màn mua không ép, hủy được ở Google Play»; đoạn «ba lớp» nếu gắn việc riêng.
- Would pay or refuse (why): maybe; thử gói tháng, không bao giờ gói năm lần đầu; trả nếu bản sâu thật cũng sâu như mẫu.
- Tone issues: không đếm ngược, không dọa: tốt; «Hôm nay còn vài tin» như khan hiếm; «theo nhịp của bạn» hơi thơ nhưng chưa nói mua gì.
- Top 3 changes: nói cụ thể Premium so với Free; ghi thẳng cạnh nút mua: tự gia hạn, hủy ở đâu, dùng tới hết kỳ, giá đã gồm VAT hay chưa (bỏ «nếu có»); đừng để Premium Plus cạnh nút mua và bỏ «vài tin».

## Merged findings
Tất cả là giả thuyết tổng hợp, chưa kiểm chứng với người dùng thật. Mức: P1 nếu từ ≥ 2 persona.

| ID | Phát hiện | Nêu bởi | Mức | Trạng thái sau sửa |
|---|---|---|---|---|
| F1 | Màn Premium chưa nói cụ thể Premium hơn Free; «năng lượng», «lá làm rõ» khó hiểu | gen_z, wisdom, premium_buyer | P1 | Đã sửa: lợi ích cụ thể, đơn vị «khoảng N lần nhìn sâu» |
| F2 | Lời trấn an «phần miễn phí giữ nguyên» và «hủy ở Google Play» nằm cuối trang, chữ nhỏ | gen_z, emotional, premium_buyer | P1 | Đã sửa: ngay dưới dòng dẫn và ba dòng sát nút mua |
| F3 | Chữ nội bộ lọt vào màn («cấu hình Admin», «hạng sâu»); «Nilaza Thấu» nghe như AI khác | gen_z, emotional, wisdom | P1 | Đã sửa: «Minh Tâm đọc kỹ hơn», một giọng Người dẫn |
| F4 | Kết quả sâu khẳng định đời sống bên trong, gần thầy bói | emotional, wisdom | P1 | Đã sửa: lời gợi mở có nới, ô viết ra, lưu Nhật ký |
| F5 | Tờ hết năng lượng làm lạnh, không nói Người dẫn vẫn ở đó | emotional | P2 | Đã sửa: câu trấn an đầu, gói thu gọn |
| F6 | Gói thêm «nửa/gần một phần» không quy ra việc làm được | wisdom, premium_buyer | P2 | Đã sửa: «khoảng 4 / 9 lần nhìn sâu» |
| F7 | Premium Plus cạnh nút mua gây nhiễu; «Hôm nay còn vài tin» như khan hiếm | premium_buyer, emotional | P2 | Đã sửa: một dòng chữ dưới vùng mua; bỏ «vài tin» |
| F8 | Giá 99.000đ vượt ngân sách sinh viên | gen_z | P2 | Giữ nguyên (giá do Owner quyết); ghi là ý kiến phản đối |
| F9 | Nút nhìn sâu và chữ về gói không được hiện khi có tín hiệu khủng hoảng | emotional | P1 | Đã vẽ khung: chỉ 115, không nút, không chữ gói |
| F10 | Chưa biết Free có trò chuyện được không, Free hết lượt thì sao | gen_z, emotional | P2 | Còn mở: câu hỏi Owner; khung «chưa vẽ» |
| F11 | Chưa rõ giá đã gồm VAT chưa | premium_buyer | P2 | Còn mở: ghi «giá và thuế do Google Play hiển thị»; chưa kiểm chứng |
| F12 | Không có dùng thử/hoàn tiền | premium_buyer | P2 | Còn mở: chưa có quyết định |
| F19 | Chia sẻ kết quả sâu có thể lộ câu hỏi riêng | gen_z, emotional | P3 | Hoãn: cần quyết định riêng tư |

## Debate và trả lời của persona (một lần)
| Persona | Verdict | Điểm còn lại |
|---|---|---|
| gen_z | compromise | Giá 99.000đ vẫn chặn (P2); muốn bài mẫu cho người Free xem trước, hoặc dùng thử, hoặc gói sinh viên; tạm chấp nhận nếu Owner ghi lý do giữ giá. Nhãn «Thấu» chấp nhận (P3). |
| emotional | compromise (gần satisfied) | F2, F4, F5, F9 đã giải quyết (khung 115 chỉ lời an toàn, không chữ gói). Còn: Free hết lượt chưa vẽ (P2, chờ Owner); câu trấn an chưa nói riêng việc trò chuyện với Người dẫn (P3); «Tiết kiệm 189.000đ» hơi thúc (P3); lời về riêng tư và cách nói chuyện tiếp sau khung 115 chưa thấy trong ảnh (giả thuyết). |
| wisdom_mentor | compromise | Ba lớp vẫn là cấu trúc chứ chưa là chiều sâu cá nhân (P2); không hứa hơn «ba lớp và một câu để viết» khi chưa có dữ liệu riêng; thiếu trích nguồn chấp nhận được nếu Người dẫn không trích sách. Trả thử gói tháng, chưa gói năm. |
| premium_buyer | compromise (nghiêng satisfied) | Muốn thấy Free có mấy lần nhìn sâu (P2); VAT chưa rõ (P2); không có dùng thử gây bất tiện (P2). Sẽ trả gói tháng, không gói năm. |

Ghi chú: gen_z, wisdom và premium_buyer chỉ thấy đường dẫn «Xem một bài nhìn sâu mẫu» trong ảnh, không thấy bài mẫu (nằm ở bảng nilp-Deep); coi là giả thuyết, cần nối rõ đường dẫn tới bài mẫu khi dựng.

## Decisions for the Owner
- Đã đổi theo panel: F1–F7, F9 (xem bảng).
- Giữ nguyên, ghi bất đồng: F8 (giá cho sinh viên).
- Còn mở (Owner quyết): F10–F12, bài mẫu cho người Free xem trước, có hứa «dùng bản đồ/nhật ký» hay không.
- Không có P0; không có P1 còn mở nơi persona nói «still_blocking».

---

# Vòng 2 (05/12/2026, sau quyết định Owner vòng hai)

Prototype: canvas Nilaza, trang `nil-pricing-2026-12-05`, bảng nilp-Premium và nilp-Deep (Admin chỉ lướt). Bốn persona cũ (gen_z, emotional, wisdom_mentor, premium_buyer) được hỏi lại về các luồng đã đổi, độc lập, không thấy bài của nhau. **Tất cả là giả thuyết tổng hợp, không phải nghiên cứu người dùng thật.** Bản dựng sau chỉnh: canvas `1796464456-3b07`.

Luồng đã đổi so với vòng 1: Free trò chuyện được với Người dẫn Free (mỗi lượt trừ năng lượng); Người dẫn Premium bị khóa với Free; không còn tên ba hạng ở giao diện thường; thẻ «nhìn sâu hơn» chỉ hiện có điều kiện (agent chấm); hết hạn mức thì tự vào chế độ Nhẹ có nhãn và biểu tượng giải thích; gói thêm dùng được sau khi hủy Premium; không bài mẫu; không nút dùng thử và hoàn tiền.

## Phát hiện gộp vòng 2
| ID | Phát hiện | Nêu bởi | Mức | Quyết định |
|---|---|---|---|---|
| G1 | Thẻ nhìn sâu ở tài khoản Free không nói là phần Premium: chạm xong mới gặp tờ khóa, cảm giác bị dẫn dụ; câu «Câu hỏi này có nhiều lớp» đọc như «câu trả lời chưa đủ» | gen_z, emotional, premium_buyer (wisdom nghi lời mời là chiêu bán) | P2 (3 persona) | **Nhận**: đổi thành câu hỏi mở «Muốn nhìn câu hỏi này theo ba lớp không?», thêm nhãn «Premium» trên thẻ khi là tài khoản Free |
| G2 | Màn Người dẫn Premium bị khóa là ngõ cụt: không đường về Người dẫn Free, không thấy giọng hay nguồn | gen_z, emotional, wisdom | P2 (3) | **Nhận**: nút «Trò chuyện với Minh Tâm», lời chào mẫu, câu nói Người dẫn ghi nguồn khi dẫn văn bản cổ (chữ mẫu, chờ rà nội dung) |
| G3 | «Trò chuyện không giới hạn chủ đề» đọc thành Free bị giới hạn chủ đề hoặc không giới hạn lượt | cả 4 | P2 | **Nhận**: bỏ, thay «trò chuyện chậm và sâu, theo nhịp của bạn» |
| G4 | «Nhiều buổi trò chuyện hơn mỗi tháng» và gói thêm «một ít, kha khá, nhiều nhất» không so được | gen_z, wisdom, premium_buyer | P2 | **Nhận một phần**: câu so với phần miễn phí bằng lời («dài hơn và nhiều buổi hơn so với phần miễn phí»). **Không nhận** quy ra số lần hay «so với một tháng Premium» vì Owner chọn không ước lượng số lần; đưa lại thành câu hỏi Owner |
| G5 | Tin Free hết lượt: «Minh Tâm nghỉ… ngày mai bạn quay lại» như bị cắt giữa lúc tâm sự | emotional (P1), gen_z, premium_buyer | P1 (emotional) / P2 | **Nhận chữ**: «lượt trò chuyện Nhẹ đã hết, Minh Tâm vẫn ở đây, mai mình tiếp tục». **Không nhận** bỏ giới hạn: phương án F1/F2/F3 và số tin Nhẹ mỗi ngày vẫn chờ Owner |
| G6 | Nhắc «số 115 luôn mở» trong tin hết năng lượng thường nghe như bị coi là khủng hoảng | gen_z, emotional | P2 | **Nhận**: bỏ khỏi tin hạn mức; 115 chỉ ở luồng khủng hoảng thật |
| G7 | Tờ xác nhận Premium không nói mức tốn; còn có chữ nội bộ «do Admin cấu hình» ở chú thích | emotional, premium_buyer | P2 | **Nhận**: «một lần nhìn sâu dùng nhiều năng lượng hơn một lượt trò chuyện thường», không số |
| G8 | Dòng giá «Giá và thuế do Google Play hiển thị» không nói rõ giá hiển thị đã gồm thuế hay chưa | premium_buyer | P1 (1 persona) | **Nhận chữ**: «giá niêm yết của Nilaza; Google Play hiển thị số cuối cùng, kể cả thuế nếu có, trước khi bạn xác nhận». Việc Play hiển thị VAT thế nào **CHƯA BIẾT** (câu hỏi Owner) |
| G9 | Không dòng nào nói hoàn tiền | premium_buyer | P2 (giả thuyết) | **Thêm một dòng chữ** «Hoàn tiền (nếu có) theo chính sách của Google Play», không nút (khớp quyết định Owner không làm nút hoàn tiền). Hỏi Owner giữ hay bỏ |
| G10 | Không bài mẫu và không dùng thử: không kiểm chứng được chiều sâu trước khi trả; không dám mua gói năm 999.000đ (gói tháng thì chấp nhận) | gen_z (P1), wisdom (P1), premium_buyer | P1 (2 persona) | **Không nhận, ghi bất đồng**: Owner đã chốt không bài mẫu, không dùng thử. Đưa cho Owner chọn: giữ nguyên, hoặc để gói tháng làm gói chính và gói năm thấp xuống |
| G11 | Nhãn «Nhẹ» cố định cạnh tên Người dẫn như bị gắn mác «hết»; «nhẹ» cạnh chuyện nặng bị đọc là chuyện mình nhẹ; «như thường» nghe như không mất gì | emotional, wisdom, gen_z (P3) | P2 / P3 | **Nhận chữ** trong tờ giải thích («với câu trả lời ngắn hơn», «từ ngày … trả lời đầy đủ hơn»). **Không nhận** đổi tên nhãn: Owner chọn nhãn «Nhẹ» kèm biểu tượng |
| G12 | Lời mời do agent chấm có thể rơi đúng lúc người dùng đang yếu; lời mời gắn từ cụ thể hơn | emotional (P2, giả thuyết), wisdom (P2, giả thuyết) | P2 | **Nhận làm quy tắc** cho agent chấm (tài liệu giá Nil mục 12.2): không hiện khi câu hỏi mang tín hiệu cảm xúc nặng; lời mời nhắc từ cụ thể trong câu hỏi là việc của prompt, chưa làm |
| G13 | Premium Plus «Sắp ra mắt» vẫn hiện cho người đang trả Premium, như gói mình trả là hạng dưới | premium_buyer | P3 (giả thuyết) | Hoãn: chưa quyết, ghi vào câu hỏi Owner |
| G14 | Mẫu kết quả ba lớp: lớp ngoài lặp lời khách, lớp trong chung chung | wisdom | P2 | Chuyển sang rà nội dung (`nilaza-content-review`) và prompt máy chủ; không sửa bằng chữ trên màn |
| G15 | Free còn ít năng lượng hiện ngay dưới lời tâm sự | emotional | P2 | **Không đổi**: dòng đó đã nằm sau câu trả lời; nếu thật sự thấy sát lời tâm sự thì kiểm trên bản dựng |
| G16 | «Năng lượng», «Nil là gì?» chỉ có ở màn Premium | gen_z | P3 | Còn mở: kiểm khi dựng |

## Tranh luận và quyết định (orchestrator, thay cho designer vì chỉ chỉnh chữ)
- Điểm nhiều persona trùng (G1, G2, G3, G4) đều là chữ và liên kết, không đụng quyết định của Owner: đã sửa trong prototype.
- Điểm đụng quyết định Owner (G5, G10, G11): giữ nguyên quyết định, chỉ sửa câu chữ, ghi bất đồng; không đổi phạm vi.
- Không persona nào nêu P0. P1 còn lại: G10 (không bài mẫu/dùng thử với gói năm) là bất đồng có chủ ý với Owner; G8 (thuế) chờ xác nhận từ Play Console. Hai điểm này chặn việc chốt chữ cuối cùng, không chặn việc duyệt hướng thiết kế.

## Bất đồng còn lại (không làm trung bình)
- gen_z, wisdom, premium_buyer: sẽ từ chối hoặc chỉ mua gói tháng khi chưa thấy chiều sâu thật. Owner đã chọn bỏ bài mẫu và dùng thử; rủi ro chuyển đổi là giả thuyết, đo bằng bảng Thu chi sau khi ra mắt.
- emotional: muốn Free không bị dừng giữa lúc tâm sự; phương án cuối chờ Owner chọn F1/F2/F3.

## Chưa kiểm chứng
Mọi điều trên là ý kiến nhóm giả định đọc chữ và cấu trúc trên prototype, chưa chạm thử, chưa trên máy thật; chưa có người dùng thật; chưa rà nội dung theo `nilaza-content-review`; thuế hiển thị trên Google Play chưa kiểm chứng.

## Vòng 3 (06/12/2026): Admin «Sự kiện mở quyền» (board `nilp-Admin-Event`)

- Phase: pre-design (prototype Artifact), trang `nil-pricing-2026-12-05`, board `nilp-Admin-Event` (bản nháp đã qua một lần chỉnh theo trả lời của Owner; canvas duyệt: `1796524166-af4c`).
- Personas run: `emotional_reflection_customer_qa_agent` (Hà, 29), `wisdom_mentor_customer_qa_agent` (Minh, 36), `premium_buyer_customer_qa_agent` (Quân, 32); Sonnet 5.5, effort high. Bỏ qua `gen_z_discovery` và `social_sharer`: sự kiện không có thẻ chia sẻ và không đổi khám phá nội dung trong lô này.
- Vật liệu persona nhận: quy tắc bằng chữ và ảnh Admin. **Màn phía khách (trong app) chưa vẽ**, nên mọi phát hiện về trải nghiệm khách là `hypothesis`. Đây là nhóm khách giả định, không phải người thật.
- Panel chạy **trước** khi Owner trả lời sáu câu; sau đó thiết kế đổi nhỏ (xem bảng) và panel **chưa chạy lại**.

### Phát hiện gộp và quyết định

| # | Phát hiện | Persona | Mức | Quyết định (orchestrator + Owner 06/12) |
|---|---|---|---|---|
| E1 | Hết giờ mà ô nhập khóa đột ngột giữa lúc tâm sự, không lời nào: tưởng app hỏng, thấy bị bỏ rơi | emotional, wisdom, premium_buyer | P0 | **Nhận một phần.** Giữ ý Owner «lượt đang trả lời xong, từ lượt sau không gửi được». Bù bằng lời khép lại **bắt buộc đặt trong khung trò chuyện** (không popup) |
| E2 | Khi khóa lại hiện ngay nút Premium: thúc ép đúng lúc yếu lòng | emotional, premium_buyer, wisdom | P0 | **Nhận.** Không mời mua tự bật sau sự kiện; Premium chỉ do khách tự bấm; đo «mua gói trong 7 ngày sau» chỉ để báo cáo, không gắn lời mời tự động. Khung an toàn và 115 luôn hoạt động |
| E3 | Đề xuất cho người đang trò chuyện được xong phiên (khoảng 30 phút sau giờ) | emotional | P0 | **Từ chối** theo trả lời Owner: «dừng ở lượt sau»; đã bỏ lựa chọn nới thêm 30 phút. Bất đồng ghi nhận, bù bằng E1, E4, E5 |
| E4 | Không có dòng báo trước ngày kết thúc: bị chặn bất ngờ | wisdom, premium_buyer, emotional | P1 | **Nhận.** Dòng «Người dẫn này đang mở cho mọi người đến [ngày]» luôn hiện khi sự kiện chạy, tĩnh, không đếm ngược; không còn ô «chưa chắc hiện» |
| E5 | Bản nháp đang gõ dở có mất không | wisdom | P1 | **Nhận.** Giữ bản nháp, vẫn dùng được «Lưu vào Nhật ký» sau khi khóa |
| E6 | Không rõ chi phí: sự kiện có trừ Nil của khách không | premium_buyer, wisdom | P1 | **Nhận phần ý, từ chối phần cách nói.** Persona muốn «mỗi tin dùng X Nil»; quy tắc Nil v2 cấm khách thấy số Nil. Dùng dòng không số: «Trong sự kiện, trò chuyện vẫn dùng năng lượng Miễn phí của bạn như thường», hiện trước tin đầu tiên. Owner chốt: tài khoản Free trừ thẳng ví Nil Miễn phí; Nil này dùng được cả nội dung Premium trong phạm vi |
| E7 | «Nilaza gánh có trần» cạn trần giữa chừng thì cắt khó hiểu | wisdom | P2 | **Đã loại bỏ cả mô hình** theo trả lời Owner (không còn trần chi phí). Nilaza vẫn trả chi phí AI thật; Admin Thu chi hiện «Chi phí AI thật của sự kiện» |
| E8 | Nil đã dùng trong sự kiện vẫn bị cắt: «mình đã trả bằng năng lượng của mình» | wisdom | P2 | **Nhận.** Lượt đang trả lời trọn vẹn; không trừ cho lượt bị chặn (quy tắc cho bước dựng, chưa dựng) |
| E9 | Muốn xem «Premium thêm gì» sau sự kiện | premium_buyer | P3 | **Hoãn** (không chặn): ghi nhận cho đợt sau; nếu làm thì khách tự bấm, không chen vào lúc bị khóa |
| E10 | Giọng khung hệ thống khô khốc, nên giữ giọng Người dẫn, không phán | wisdom | P3 | **Nhận** làm yêu cầu cho nội dung lời khép lại; chữ cuối phải qua `nilaza-content-review` trước khi dựng |

### Bất đồng và chưa kiểm chứng
- Bất đồng còn lại: emotional muốn cho xong phiên sau giờ (E3); Owner chọn dừng ở lượt sau. Đây là rủi ro trải nghiệm đã biết, giảm bằng lời khép lại, giữ bản nháp và Nhật ký; theo dõi sau khi dựng.
- Chưa kiểm chứng: phản ứng của người thật; màn trong app phía khách (dòng ngày kết thúc, lời khép lại, dòng chi phí) chưa vẽ nên cần bản vẽ và panel riêng trước khi dựng; chữ trong bản vẽ chưa qua `nilaza-content-review`; mọi con số (30 Nil thưởng mẫu, tối đa 100, chi phí) là số mẫu; panel chưa chạy lại sau các chỉnh nhỏ theo trả lời Owner.
