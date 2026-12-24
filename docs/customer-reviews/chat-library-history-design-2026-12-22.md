# Customer review: chat-library-history-design-2026-12-22 - Thư viện Hội đồng và Lịch sử trò chuyện Oracle

- Phase: pre-design (Owner duyệt bản vẽ 24/12/2026)
- Date: 2026-12-22
- Orchestrator: phiên con (Claude Sonnet 5.5) của phiên «sửa UI chat/Hội đồng theo Bản 4»
- Feature plan: **chưa tạo**. `npm run feature:preflight` đòi `designReview.status = owner-approved`; Owner chưa duyệt nên tệp `docs/feature-plans/chat-library-history-design-2026-12-22.json` sẽ do người làm mã tạo sau khi Owner duyệt (trường cần điền ở mục cuối).
- Material: Artifact riêng tư https://claude.ai/artifact/8pUpKbPNqUEGcv4DSb6Fzh (bản 4 của Artifact, nội dung «bản nháp 2 sau 2 vòng hội đồng»), chưa có mục trong `docs/design/ARTIFACT_REGISTRY.json`. Phong cách bám `chat-room-v5-2026-12-15` (Artifact `4092d519-59a6-458e-a281-95e178b79b83`); Thư viện nối vào `council-v3-2026-12-10` (owner-approved 11/12/2026).
- Evidence channel: prototype (chữ phiên bản chạy trên trình duyệt; chưa chạy trên máy thật). Các kênh khác: unverified.
- Personas run (id, model, effort): gen_z_discovery, emotional_reflection, wisdom_mentor, social_sharer, premium_buyer (đều `*_customer_qa_agent`), Sonnet 5.5, effort high. Nhà thiết kế ảo: Sonnet 5.5, effort high.
- Personas skipped and why: không bỏ nhân vật nào.
- Cách chạy: đầu vào là bản ghi chữ của mọi trạng thái (không ảnh chụp); sub-agent không nhận dữ liệu người dùng hay bí mật. Vòng 1 = phản biện bản nháp 1. Vòng 2 = mỗi nhân vật trả lời một lần (satisfied / compromise / still_blocking) về các quyết định sửa; vòng 2 chấm trên **bản mô tả quyết định bằng chữ**, không phải ảnh bản vẽ.
- Status of all findings: synthetic hypothesis, not validated with real users

## Scenarios
S1 (emotional): «Mình đang rối chuyện tình cảm, muốn biết Hội đồng là gì và có hợp không trước khi tốn lượt duy nhất trong ngày.» Bắt đầu từ cửa Hội đồng trong phòng Oracle. Xong khi: mở được xem trước và biết xem không tốn lượt.
S2 (gen_z): «Lướt xem nhanh có gì hay để gửi cho bạn.» Bắt đầu ở Thư viện. Xong khi: hiểu mỗi Hội đồng làm gì trong vài giây.
S3 (premium_buyer): «Hết lượt hôm nay, mình có nên trả tiền không?» Bắt đầu ở trạng thái hết lượt. Xong khi: biết khi nào mở lại và Premium cho gì.
S4 (emotional / wisdom): «Tìm lại, đọc lại và xóa cuộc trò chuyện hôm qua, yên tâm chuyện riêng.» Bắt đầu ở menu ⋮ của Oracle. Xong khi: xóa được và hiểu dữ liệu nằm đâu.
S5 (wisdom): «Mở lại cuộc cũ để hỏi tiếp.» Xong khi: biết cuộc nào đang mở và Oracle có nhớ không.

## Persona summaries
### gen_z_discovery
- First 5 seconds: Thư viện bản nháp 1 làm rối vì hai nút mỗi thẻ và dòng giá lặp lại; bản sửa (một nút, một dòng luật lượt) quét được trong 2 giây.
- Where I would drop off: khối ví dụ kết quả không có chữ thật thì không có gì để chụp gửi bạn.
- Never discovered: Lịch sử chỉ nằm sau ⋮ nên chỉ thấy khi vừa bấm «Oracle mới».
- Would share: không có gì chia sẻ được trên hai màn này.
- Would pay or refuse: không có giá thì không biết có đáng bấm; chấp nhận vì Owner chưa chốt.
- Tone issues: các vòng tròn chữ cái chưa thay được ảnh người dẫn.
- Top 3 changes: có ví dụ thật; nói rõ lượt chat thường vẫn dùng; giải thích «5/20» là app tự dọn cuộc cũ nhất.

### emotional_reflection
- First 5 seconds: câu hết lượt bản nháp 1 mở bằng lời từ chối; bản sửa «Hôm nay Hội đồng đã họp cho bạn» dịu hơn hẳn.
- Where I would drop off: câu «chỉ nằm trên máy bạn» làm cảm giác bị gạt vì tin vẫn đi qua máy chủ tới AI; bản sửa nói thẳng.
- Never discovered: không biết máy chủ có giữ bản nào sau khi xóa.
- Would share: không.
- Would pay or refuse: Premium chỉ chấp nhận như một dòng chữ thường dưới cùng, không nút nổi.
- Tone issues: «Góc nhìn thẳng thắn» vẫn gợi cảm giác sắp bị nói điều đau; muốn dòng mô tả nhẹ đi kèm.
- Top 3 changes: tiêu đề ẩn mặc định Bật (hoặc nhắc lần đầu); công tắc tắt lưu lịch sử; nói rõ hết 5 giây hoàn tác là mất hẳn.

### wisdom_mentor
- First 5 seconds: đọc thẻ thấy rõ mục đích nhưng chưa thấy nguồn tư tưởng của từng người dẫn.
- Where I would drop off: «Không thêm điều bạn chưa nói» ở bước 1 là lời hứa chưa chắc giữ nếu Hội đồng đọc cả phần đã kể với Oracle.
- Never discovered: sự khác nhau giữa Lịch sử và Nhật ký (đã thêm một dòng giải thích).
- Would share: không.
- Would pay or refuse: chưa có lý do trả tiền vì chưa nêu Premium khác Miễn phí chỗ nào ngoài mẫu.
- Tone issues: nhãn mềm chung chung hơn, mong gắn với tư tưởng gốc (Lão Tử, Aristotle).
- Top 3 changes: kiểm tra tự động chặn chữ giữ chỗ lọt lên bản thật; thẻ gợi ý trong Oracle và Thư viện dùng cùng một cách đặt tên; ghi nguồn khi trích.

### social_sharer
- First 5 seconds: một nút mỗi thẻ làm hết sợ bấm nhầm.
- Where I would drop off: không có thẻ Hội đồng chung chung để gửi bạn.
- Never discovered: toast «cất vào Lịch sử» chỉ hiện vài giây, dễ bỏ lỡ.
- Would share: chỉ một thẻ không chứa nội dung riêng (hoãn, xem F13).
- Would pay or refuse: không có giá thì không đánh giá được.
- Tone issues: dòng riêng tư ngay đầu màn Lịch sử có thể làm người mới lo; giữ giọng nhẹ.
- Top 3 changes: dấu chấm rõ trên ⋮; có thẻ chia sẻ an toàn sau này; nói rõ Hội đồng có đọc phần đã kể với Oracle hay không trước khi bấm gửi.

### premium_buyer
- First 5 seconds: «Xem cách mở» không nói gì; bản sửa «Xem gói Premium» + «Có trong Premium» rõ hơn.
- Where I would drop off: không biết trả thì được gì cụ thể (số lượt, chiều sâu, giá).
- Never discovered: Premium khác Miễn phí ở ba người dẫn hay chỉ tên chủ đề.
- Would share: không.
- Would pay or refuse: giữ ý kiến: giá, chu kỳ, cách hủy qua Google Play phải hiện đủ ở màn gói; nút phải dẫn thẳng tới đó, không đếm ngược.
- Tone issues: dòng hết lượt chấp nhận được vì nhẹ.
- Top 3 changes: nêu số «vài câu hỏi tiếp»; nói lượt có hoàn khi AI lỗi không; xác nhận thật việc máy chủ có lưu nội dung.

## Merged findings
Đếm theo số nhân vật nêu trong vòng 1 (5 nhân vật). Mức độ theo README: P0 hại / riêng tư / mất tin; P1 việc chính hỏng; P2 vướng nhưng gỡ được; P3 chau chuốt.

| ID | Severity | Status | Raised by | Screen or state | Finding | Change requested |
|---|---|---|---|---|---|---|
| F1 | P1 | observed_on_prototype | 5/5 | Xem trước, khối «Ví dụ kết quả mẫu» | Hộp hiện chữ nội bộ của người soạn («chưa có văn bản duyệt…»); không có mẫu nên không có giá trị trước lời mời | Bỏ chữ nội bộ; chỉ khung chờ; không có văn bản duyệt thì ẩn khối và đổi tên màn «Cách Hội đồng làm việc» |
| F2 | P1 | observed_on_prototype | 5/5 | Thư viện, thẻ | Hai nút «Xem trước/Mở phòng» và dòng giá lặp ở mỗi thẻ gây rối, giống hợp đồng | Cả thẻ bấm được, một nút mỗi thẻ, một dòng luật lượt ở đầu |
| F3 | P2 | observed_on_prototype | 4/5 | Thẻ Premium | «Xem cách mở» không nói gì | «Xem gói Premium» + «Có trong Premium»; không bịa giá/số lượt |
| F4 | P1 | observed_on_prototype | 5/5 | Hết lượt | Mở bằng lời từ chối; giờ mở lại gắn nhầm cả thẻ Premium; lời mời Premium ở đáy | Mở bằng «Hôm nay Hội đồng đã họp cho bạn»; chỉ thẻ mở được ghi giờ; một dòng chữ thường |
| F5 | P0 | observed_on_prototype | 5/5 | Lịch sử, riêng tư | «Chỉ nằm trên máy bạn» sai vì tin đi qua máy chủ tới AI; hộp xóa không nói điều đó; cuộc đang mở không xóa được dù chữ nói «bất cứ lúc nào» | Chữ chỉ dùng câu đúng dù phía máy chủ ra sao; xóa cả cuộc đang mở; cấm các câu tuyệt đối |
| F6 | P1 | observed_on_prototype | 4/5 | Lịch sử, cuộc đang mở / mở lại | Dòng «Đang mở» không khớp phòng Oracle; sau «Đã mở lại» không rõ nội dung và đọc hay tiếp tục | Dòng khớp phòng; mở lại vào thẳng phòng với tin cũ, dải «Oracle nhớ những gì bạn đã kể trong cuộc này» |
| F7 | P2 | observed_on_prototype | 4/5 | Xem trước, «Thử hỏi» | Câu mẫu thêm chi tiết người dùng chưa kể, trái bước «không thêm điều bạn chưa nói» | Ô trống mặc định; ví dụ chỉ điền khi chạm, không tự gửi, người dùng sửa được |
| F8 | P1 | observed_on_prototype | 3/5 | Lịch sử, danh sách | Tiêu đề chuyện riêng hiện thẳng trên màn hình | Công tắc «Ẩn tiêu đề trong danh sách» (mặc định Tắt, Owner chốt mặc định); khóa vân tay/mã hoãn |
| F9 | P2 | observed_on_prototype | 2/5 | Thư viện, lỗi mạng | Lời mời «vẫn trò chuyện với một người dẫn» mâu thuẫn màn Lịch sử ngoại tuyến | Bỏ lời mời; «Chưa kết nối được. Kiểm tra mạng rồi thử lại nhé.» |
| F10 | P1 | observed_on_prototype | 3/5 | Điểm vào Lịch sử | Chỉ nằm sau ⋮; chữ «MỚI» dính tên | Chấm thay chữ; toast «Cuộc trước được cất trong Lịch sử · Xem» sau «Oracle mới»; nút ngoài ⋮ để Owner quyết |
| F11 | P2 | observed_on_prototype | 3/5 | Lịch sử, trần 20 | Trần 20 và khác nhau giữa Nhật ký và Lịch sử chưa giải thích; đổi máy mất lịch sử | Bộ đếm «5/20», dòng giải thích Nhật ký-Lịch sử, ghi đổi máy |
| F12 | P2 | observed_on_prototype | 3/5 | Xóa | Không hoàn tác dễ xóa nhầm | Toast «Đã xóa… Hoàn tác trong 5 giây, sau đó không khôi phục được»; Owner chọn có hay không |
| F13 | P3 | hypothesis | 2/5 | Chia sẻ | Không có gì an toàn để gửi bạn | Không làm ở hai màn riêng tư; thẻ «Hội đồng của mình» chung chung là tính năng riêng, hoãn cho Owner |
| F14 | P2 | observed_on_prototype | 3/5 | Người dẫn | Nhãn vai «Nói thật…», «Cân nhắc thực tế» hơi nặng; chú thích AI đặt xa | «Góc nhìn thẳng thắn / thực tế»; chú thích «AI mô phỏng…» ngay dưới hàng người dẫn (nhãn cần content-review) |
| F15 | P3 | observed_on_prototype | 2/5 | Thanh trên | «lượt» mơ hồ giữa lượt Hội đồng và lượt chat | «Hội đồng: còn 1 lượt hôm nay» |
| F16 | P1 | hypothesis | 2/5 | Thẻ cửa Hội đồng trong Oracle | Gợi ý mẫu Premium cho người Miễn phí đúng lúc đang tâm sự | Chỉ gợi ý mẫu mở được cho gói; mẫu Premium có nhãn ngay trên thẻ |

## Debate
Vòng 1 (nhà thiết kế ảo) và vòng 2 (mỗi nhân vật trả lời một lần). Kết quả vòng 2: 0 «still_blocking»; 17 «satisfied», 23 «compromise» trên 40 câu trả lời (8 mục × 5 nhân vật). Cột «Raised by» là số nhân vật nêu ở vòng 1, ghi theo báo cáo của từng nhân vật; các mục đánh số của vòng 2 (P-1…P-8) là mục của vòng 2, không trùng F1…F16. Không có P0/P1 nào bị bác.

| ID | Designer answer (accept/reject + reason) | Persona reply (satisfied / still_blocking / compromise) | Decision | Prototype change |
|---|---|---|---|---|
| F1 | accept, kèm quy tắc chặn phát hành | compromise (5/5): chấp nhận ẩn khối nhưng muốn ví dụ thật; nhân vật khôn ngoan muốn kiểm tra tự động chặn chữ giữ chỗ | Giữ. Văn bản ví dụ thật là việc phải xong TRƯỚC phát hành, không để cuối; thêm kiểm tra tự động khi làm thật | Khung chờ + công tắc «Ví dụ mẫu: có khung / chưa có (ẩn)» |
| F2 | accept | satisfied (gen_z, social_sharer) | Giữ | Một nút, thẻ bấm được, một dòng luật |
| F3 | accept, không nêu giá (Owner chưa chốt) | compromise (4/5): thiếu giá | Giữ; giá, chu kỳ, hủy qua Google Play thuộc màn gói riêng | «Xem gói Premium», «Có trong Premium» |
| F4 | modify: giữ một dòng Premium chữ thường (một nhân vật muốn bỏ, hai muốn rõ hơn) | satisfied (3/5), compromise (2/5: muốn dòng nằm dưới cùng) | Giữ một dòng, đặt cuối hộp | Hộp hết lượt mới |
| F5 | accept; ép chữ chỉ dùng câu đúng dù sự thật máy chủ ra sao | satisfied (emotional, premium), compromise (3/5: vẫn muốn biết máy chủ có giữ hay không) | Giữ. Câu hỏi máy chủ là việc kiểm tra riêng, chặn trước khi làm thật | Dòng đầu, hộp xóa, bảng riêng tư mới; thùng rác trên cuộc đang mở |
| F6 | accept | satisfied (5/5) | Giữ | Phòng Oracle hiển thị tin cũ + dải; `openId` |
| F7 | accept; không động vào câu của cửa Hội đồng đã duyệt | compromise (wisdom, gen_z, premium): Hội đồng có đọc phần đã kể với Oracle chưa kiểm chứng; muốn thấy câu trong ô trước khi gửi | Giữ; Owner/kỹ thuật chốt chuyện đọc ngữ cảnh | Ô trống + chip «Ví dụ câu hỏi (bạn sửa được)» |
| F8 | modify: công tắc mặc định Tắt; khóa hoãn | compromise (emotional, social_sharer): muốn mặc định Bật hoặc nhắc lần đầu | **Chuyển Owner chốt mặc định** | Công tắc «Ẩn tiêu đề…» |
| F9 | accept | satisfied (emotional, wisdom) | Giữ | Lỗi mới |
| F10 | modify: chấm + toast; nút ngoài ⋮ để Owner | compromise (gen_z, social_sharer): toast ngắn, dễ lỡ | Giữ; Owner quyết nút ngoài ⋮ | Chấm, trạng thái `archived` |
| F11 | accept | compromise (4/5): muốn cảnh báo trước khi cuộc cũ nhất bị dọn, tìm kiếm | Giữ; thêm cảnh báo ≤2 chỗ trống khi làm thật | Bộ đếm, dòng giải thích |
| F12 | accept; ghi nhận mâu thuẫn «xóa hẳn» với «hoàn tác 5 giây» | satisfied (4/5); emotional muốn nói rõ hết 5 giây là mất hẳn | Giữ, thêm câu nói rõ; Owner quyết có hoàn tác hay không (nếu bỏ hoàn tác vẫn phải giữ hộp xác nhận) | Toast cập nhật |
| F13 | reject cho hai màn này | compromise (social_sharer) | Hoãn, chuyển Owner | Không |
| F14 | accept, cần content-review | compromise (wisdom, emotional): chung chung / vẫn nặng | Giữ nhãn mềm làm nháp; content-review sẽ chốt nhãn gắn với tư tưởng gốc | Nhãn vai mới |
| F15 | accept | satisfied | Giữ; Emotional nêu «đếm từng lần nói»: Owner có thể ẩn bộ đếm khi còn lượt | Thanh trên |
| F16 | accept (quy tắc cho thẻ cửa) | satisfied (premium) | Giữ; hai nơi phải dùng cùng một cách đặt tên | Chỉ ghi trong bảng tác động |

## Decisions for the Owner
- Changes made after the panel (screens affected): xem cột «Prototype change». Thư viện: danh sách, hết lượt, xem trước, lỗi, bảng ⓘ. Lịch sử: danh sách, xóa một cuộc, xóa cuộc đang mở, đã xóa/hoàn tác, xóa các cuộc cũ, mở lại, sau «Oracle mới», riêng tư. Phòng Oracle: dấu chấm thay chữ «MỚI».
- Rejected P0/P1: không có. F13 (P3) hoãn.
- **Chặn trước khi làm thật**: (1) đổi «Oracle mới» từ xóa thành cất vào lịch sử (đổi hành vi + kho lưu mới); (2) kiểm tra phía máy chủ xem nội dung Oracle có được lưu không, đăng xuất và chế độ khách ảnh hưởng thế nào; (3) văn bản ví dụ kết quả mẫu đã qua `nilaza-content-review`.
- Cần Owner chọn: trần 20 cuộc; mở lại để tiếp tục hay chỉ đọc; hoàn tác 5 giây có hay không; «Xóa chat» ở Hồ sơ có xóa cả lịch sử Oracle; mặc định của «Ẩn tiêu đề» và có khóa riêng không; có nút Lịch sử ngoài ⋮ và điểm vào thứ hai ở phòng Hội đồng không; hiện hay ẩn 2 mẫu «đang soạn»; mẫu nào miễn phí; Premium cho gì (giá, số lượt).
- Still hypotheses to test with real users: cả bảng này (nhân vật tổng hợp). Cụ thể H1–H5 trong `docs/design/ux-analysis/chat-library-history-design-2026-12-22.md`.
- Hạn chế: vòng 2 chấm trên mô tả chữ; chưa có ảnh chụp trong tay nhân vật; chưa thử trên máy thật, TalkBack, chữ 150% của hệ điều hành; giao diện sáng là ước lượng; ảnh người dẫn là ô chữ cái.

## Vòng 3 (24/12/2026): Owner chốt 11 quyết định, bản nháp 3

**Hội đồng khách hàng ảo CHƯA chạy lại trên bản nháp 3.** Lý do: Owner đã trả lời phần lớn các câu hỏi mà vòng 2 chuyển lên (đây là bằng chứng quyết định thật, không phải giả lập); phần chữ mới đã qua `nilaza-content-review` (6 người rà độc lập, hồ sơ `docs/content-reviews/chat-library-history-sample-results-2026-12-24.json`). Nếu Owner muốn kiểm khách hàng ảo lần nữa, chạy trên bản vẽ đã duyệt, trước khi viết mã.

| Mục vòng 2 | Quyết định của Owner (24/12) | Áp vào bản vẽ |
|---|---|---|
| F8 (công tắc mặc định) | Mặc định Tắt, nhắc lần đầu mở Lịch sử, không khóa riêng (6) | Trạng thái «Lần đầu mở» |
| F11 (cảnh báo trước khi dọn) | Tối đa 20 cuộc, cảnh báo khi còn 2 chỗ, không hết hạn (2) | Khối «Còn 2 chỗ», hộp «Oracle mới» khi đủ 20 (giả định xóa cuộc cũ nhất, chờ Owner xác nhận) |
| F12 (hoàn tác) | Bỏ «Hoàn tác 5 giây», giữ hộp xác nhận (4) | Ba hộp xóa nói «không thể khôi phục»; thông báo không có nút Hoàn tác |
| F7 (Hội đồng có đọc Oracle) | Hội đồng chỉ nhận câu tóm tắt điền sẵn, sửa được (thông tin mã từ phiên cha) (11) | Đoạn trong bảng ⓘ của Thư viện; **chưa tự kiểm lại câu tóm tắt do ai tạo** |
| Riêng tư | Câu của Owner; không dùng «chỉ nằm trên máy bạn» (11) | Đầu danh sách Lịch sử và bảng «Lịch sử này lưu ở đâu?» |
| F10 (nút ngoài ⋮) | Lịch sử chỉ ở ⋮ Oracle; thêm «Hội đồng mẫu» vào ⋮ phòng Hội đồng (7) | Menu ⋮ phòng Hội đồng vẽ chi tiết |
| F3/F14 (Premium, nhãn vai) | Không nhãn/khóa/lời mời gói (9); nhãn vai đã sửa qua content-review | Bỏ mọi nhãn gói; sáu nhãn vai mới |
| F13 (chia sẻ), «Premium cho gì» | Hoãn (9) | Không vẽ |

Các phản biện vòng 2 về Premium và về câu «chỉ nằm trên máy bạn» được giải quyết bằng cách **bỏ hẳn** khỏi hai màn (quyết định 9 và 11), không phải bằng chữ mềm hơn.

**Chưa kiểm chứng sau vòng 3:** hành vi ở trạng thái đủ 20 cuộc; Hồ sơ «Xóa chat» có xóa được tin đã đồng bộ từ trong app không; các kiểm tra phía máy chủ (tracing, sự kiện an toàn, thời gian nhà cung cấp AI giữ dữ liệu, sao lưu Android, khách/đăng xuất); văn bản hai ví dụ chờ Owner duyệt (không duyệt thì khối ẩn và màn tên «Cách Hội đồng làm việc»); chữ 150% của hệ điều hành, TalkBack, máy thật.

## Sau vòng 3: Owner duyệt (24/12/2026)

Owner duyệt bản vẽ và hai ví dụ kết quả; «Premium cho gì» và thẻ chia sẻ vẫn hoãn. Khi quá 20 cuộc: cuộc cũ nhất vào «Đã lưu trữ», đến hạn thì xóa (chi tiết ở mục 0c của phân tích UX). Phần này chưa qua hội đồng khách hàng ảo.

## Feature plan fields
Điền khi Owner duyệt (không tự đánh dấu «owner-approved» trong registry):

customerReview: {personas: ["gen_z_discovery_customer_qa_agent", "emotional_reflection_customer_qa_agent", "wisdom_mentor_customer_qa_agent", "social_sharer_customer_qa_agent", "premium_buyer_customer_qa_agent"], recordPath: "docs/customer-reviews/chat-library-history-design-2026-12-22.md", purchasePsychology: "Xem thử mọi Hội đồng, không tốn lượt, trước khi có lời mời nào; hết lượt thì nói khi nào mở lại và chỉ một dòng chữ thường về Premium, không nút nổi, không đếm ngược; giá và cách hủy nằm ở màn gói.", shareMotivation: "Không chia sẻ ở hai màn riêng tư; thẻ Hội đồng chung chung (không kèm nội dung chat) là tính năng riêng, hoãn cho Owner."}

## Sau khi viết mã — chạy lại trên bản dựng (24/12/2026)

- Phase: post-coding
- Người điều phối: Claude Code (phiên viết mã). Hồ sơ: `docs/feature-plans/chat-library-history-code-2026-12-24.json`
- Vật liệu: 14 ảnh chụp bản web (375×812) của nhánh `claude/oracle-history-council-library`, dữ liệu giả nạp vào trình duyệt, không đăng nhập tài khoản thật. Kênh: `web_export`. `native_device`: chưa chạy.
- Personas: cả năm, Sonnet 5.5, effort high, chạy song song, không thấy ý kiến của nhau. «Đã lưu trữ» lần này đã được xem (bản vẽ nháp 3 trước đó chưa qua hội đồng).
- Vòng tranh luận (designer trả lời, persona phản hồi): **chưa chạy**. Mọi góp ý P1 đều đổi bản vẽ Owner đã duyệt, nên chuyển thẳng Owner quyết.
- Tất cả là giả thuyết của nhân vật giả lập, chưa kiểm chứng với người thật. Không có P0.

### Tóm tắt từng nhân vật
- **Gen Z:** biết chat cũ ở đâu; quy tắc xóa hiểu một nửa; Hội đồng «chắc là đáng». Ba hộp thông báo đầu trang làm mất dạng danh sách; thẻ không có lối «Xem ví dụ».
- **Suy ngẫm cảm xúc:** phần Hội đồng yên, không bị hối; Lịch sử mở đầu bằng nhiều chữ «xóa»; không thấy cách giữ lâu một cuộc quan trọng.
- **Tìm người dẫn/tri thức:** xem mẫu yên tâm; chỉ gia hạn từng 90 ngày, không giữ vĩnh viễn được; muốn thấy phần gom kết luận sớm hơn.
- **Thích chia sẻ:** tiêu đề riêng tư hiện rõ, nút ẩn trôi khi cuộn; muốn gửi ví dụ Hội đồng nhưng không có nút chia sẻ (thẻ chia sẻ đang hoãn).
- **Cân nhắc trả phí:** tin app hơn, không thấy ép mua; thẻ chỉ có «Mở phòng»; «1 lượt» và «hỏi tiếp» chưa rõ.

### Góp ý gộp và quyết định
| ID | Mức | Ai nêu | Màn | Góp ý | Quyết định |
|---|---|---|---|---|---|
| B-1 | P1 | gen Z, cảm xúc (P2/P3: chia sẻ, trả phí, tri thức) | Lịch sử | Các khối nhắc đẩy danh sách khỏi màn đầu | Giữ đúng thứ tự bản vẽ; **chờ Owner** |
| B-2 | P1 | gen Z, trả phí, tri thức | Thư viện, danh sách | Nút ghi «Mở phòng» nhưng mở trang xem trước; không thấy «Xem ví dụ» | Đúng bản vẽ; đề xuất đổi nhãn thành «Xem trước», **chờ Owner** |
| B-3 | P1 | cảm xúc, tri thức | Lịch sử, Đã lưu trữ | Không có cách giữ lâu dài một cuộc | Trái quy tắc 20 cuộc / 90 ngày Owner đã chốt; **không làm**, ghi để Owner biết |
| B-4 | P1 | chia sẻ | Lịch sử | Nút ẩn tiêu đề trôi mất khi cuộn | Bản vẽ đặt nút trong thẻ; **chờ Owner** |
| B-5 | P2 | gen Z, cảm xúc, chia sẻ | Lưu trữ, riêng tư | Quy tắc 90/14 ngày khó nhớ | Giữ (chữ đã qua rà và Owner duyệt) |
| B-6 | P2 | gen Z, chia sẻ, tri thức | Xem trước | Ví dụ nằm sâu, dài | Giữ theo bản vẽ; ghi để làm lại nội dung sau |
| B-7 | P2 | gen Z, trả phí, tri thức | Thư viện và phòng | Phòng có hơn 2 chủ đề, thư viện chỉ có 2 | Theo quyết định ẩn mẫu nháp; phòng vẫn hiện thẻ nháp, **báo Owner** |
| B-8 | P2 | trả phí, tri thức | Thư viện, phòng | «1 lượt» và «hỏi tiếp» chưa rõ | Bảng ⓘ đã nói; không đổi |
| B-9 | P2 | gen Z, tri thức | Lịch sử | Không tìm kiếm, tiêu đề dễ trùng | Ngoài phạm vi (tiêu đề trùng một phần do dữ liệu giả) |
| B-10 | P2 | trả phí | Đã lưu trữ, xóa | Chưa nhắc lưu vào Nhật ký ngay lúc sắp xóa; «Xóa các cuộc cũ» chưa nói phạm vi trên nút | Hộp xác nhận đã nói phạm vi; lối lưu Nhật ký: ghi làm việc sau |

Đã kiểm lại trong mã vì ảnh không cho thấy: «Ẩn tiêu đề» áp dụng cả ở «Đã lưu trữ»; thư viện còn lối vào dưới thẻ Hội đồng trong phòng Oracle; cuộc lưu trữ chỉ có một tin là do dữ liệu giả; ví dụ có đủ «Một bước nhỏ» ở phía dưới.
