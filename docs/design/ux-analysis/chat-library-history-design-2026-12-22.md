# Phân tích UX: Thư viện Hội đồng và Lịch sử trò chuyện Oracle (bản nháp 3, đã áp 11 quyết định của Owner)

Trạng thái: **Owner đã duyệt bản vẽ và hai văn bản ví dụ kết quả (24/12/2026, xem mục 0c)**; chưa có mã. Hội đồng khách hàng ảo chạy 2 vòng ở bản nháp 2 (xem `docs/customer-reviews/chat-library-history-design-2026-12-22.md`), **chưa chạy lại** trên bản nháp 3. Không có mã app nào được viết. Prototype: https://claude.ai/artifact/8pUpKbPNqUEGcv4DSb6Fzh (Artifact riêng tư, slug `3f5111e8-3e5f-4155-8290-8786c7234212`). Phong cách bám bản 4 đã duyệt (Artifact `4092d519-59a6-458e-a281-95e178b79b83`).

## 0b. Bản nháp 3: 11 quyết định đã áp (24/12/2026)

Các mục 5, 6, 8, 9 và 10 bên dưới là chữ của bản nháp 2; **chỗ nào mâu thuẫn với bảng này thì bảng này đúng**.

| # | Quyết định của Owner | Thay đổi trong bản vẽ |
|---|---|---|
| 1 | «Oracle mới» chuyển từ xóa sang CẤT vào Lịch sử | Hộp xác nhận mới («Cuộc trò chuyện này sẽ được giữ trong Lịch sử»), dòng nhỏ trong menu ⋮, thông báo «Cuộc trước được giữ trong Lịch sử · Xem» |
| 2 | Tối đa 20 cuộc, không tự hết hạn, cảnh báo khi còn 2 chỗ, không gắn gói | Bộ đếm «Đang giữ n/20 · Không tự hết hạn», khối cảnh báo «Còn 2 chỗ trống», hộp «Oracle mới» khi đủ 20 |
| 3 | Mở lại cuộc cũ để nhắn tiếp; cuộc dở được cất | Trạng thái «Đã mở lại» |
| 4 | BỎ «Hoàn tác 5 giây»; giữ hộp xác nhận | Ba hộp xóa nói rõ «không thể khôi phục»; thông báo sau xóa không có nút Hoàn tác |
| 5 | Hồ sơ «Xóa chat» xóa cả Lịch sử Oracle | Hộp «Xóa lịch sử trò chuyện?» ba ý: tin lưu trên máy, tin đã đồng bộ có thể tải lại, Oracle chỉ có trên máy |
| 6 | «Ẩn tiêu đề» mặc định Tắt, nhắc ở lần đầu mở Lịch sử, không khóa riêng | Trạng thái «Lần đầu mở» với nút «Bật ẩn tiêu đề» / «Để sau» |
| 7 | Lịch sử chỉ ở ⋮ của Oracle; thêm «Hội đồng mẫu» vào ⋮ của phòng Hội đồng | Vẽ chi tiết menu ⋮ Hội đồng (mục thứ ba, chấm MỚI, dòng «Xem miễn phí · không tính lượt»), nút ← quay lại đúng phòng Hội đồng |
| 8 | Ẩn hai mẫu «đang soạn» | Công tắc «Đang soạn» bị bỏ, danh sách chỉ còn 2 thẻ |
| 9 | Không nhãn Miễn phí/Premium, khóa hay lời mời gói | Bỏ nhãn, nút «Xem gói Premium», dòng nhắc Premium khi hết lượt; «Premium cho gì» và thẻ chia sẻ: hoãn |
| 10 | 2 ví dụ kết quả qua content-review; chưa duyệt thì ẩn khối và đặt tên «Cách Hội đồng làm việc» | Hai ví dụ thật (`love_confusion`, `career_fog`; vi+en), nút bật/tắt «Ví dụ kết quả» để xem cả hai phương án |
| 11 | Câu riêng tư của Owner; không dùng «chỉ nằm trên máy bạn» | Câu của Owner ở đầu danh sách và đầu bảng «Lịch sử này lưu ở đâu?» |

**Content-review** (`docs/content-reviews/chat-library-history-sample-results-2026-12-24.json`): 6 người rà độc lập (ngôn ngữ, an toàn, nguồn, giữ đúng giọng nhân vật, kinh điển Đông Á, triết học phương Tây), 5 vòng sửa; bản cuối PASS cả 4 mục (2 ví dụ, nhãn vai, chữ riêng tư/xóa). Chữ riêng tư/xóa PASS ở mức NHÁP: phải qua các kiểm tra kỹ thuật chưa làm (mục «Chưa kiểm chứng») trước khi phát hành. Trạng thái Owner: **chờ duyệt**.

**Phát hiện mới khi áp quyết định (đã ghi vào bản vẽ):**
- Khi đủ 20 cuộc, Owner chưa nói chặn hay xóa cuộc cũ nhất; bản vẽ giả định xóa cuộc cũ nhất và nói rõ trong hộp. **Cần Owner xác nhận.**
- Người rà an toàn chỉ ra hộp Hồ sơ không có lối xóa tin đã đồng bộ; chưa kiểm chứng trong mã có xóa được từ trong app không.
- Câu «Hội đồng không tự đọc Lịch sử Oracle» dựa trên thông tin do phiên cha cung cấp; chưa tự kiểm lại câu tóm tắt điền sẵn do ai tạo.

## 0c. Owner duyệt bản vẽ (24/12/2026)

Lời Owner: «Duyệt bản vẽ, hai văn bản ví dụ kết quả, màn premium cho gì và thẻ chia sẻ vẫn hoãn. Khi đủ 20 cuộc: Đưa các cuộc trò chuyện cũ nhất vào archived, sau đó các cuộc hội thoại trong archived sẽ lên lịch xóa theo quy tắc đã có.» Đã ghi registry: `chat-library-history-2026-12-24` = `owner-approved`. Chỗ nào ở các mục khác nói «xóa cuộc cũ nhất» hay «chờ duyệt» thì mục này đúng.

**Quy tắc khi quá 20 cuộc** (vẽ thêm sau lời duyệt trên; Owner xem và trả lời «Đồng ý» ngày 24/12/2026, gồm cả hai đề xuất ghi bên dưới và thông báo sau khi xóa):

- Cuộc có tin cuối cũ nhất chuyển vào «Đã lưu trữ»; không xóa ngay.
- Đến hạn xóa = tin cuối + 90 ngày, hoặc 90 ngày sau khi bấm «Giữ thêm 90 ngày» (theo quy tắc 30/90 ngày và bản vẽ C1 đã duyệt 14/12, `customer-privacy-plan-2026-12-14`). Mốc 30 ngày tự chuyển lưu trữ KHÔNG áp cho Lịch sử Oracle: quyết định 2 giữ 20 cuộc không tự hết hạn; chỉ cuộc bị đẩy vào lưu trữ mới có hạn.
- Nhắc trong Lịch sử trước hạn (ngày 60 và 85 của quy tắc cũ); chưa có thông báo đẩy vì dữ liệu chỉ ở trên máy.
- Nhắn tiếp thì cuộc trở lại Lịch sử và tính lại từ đầu; chỉ đọc không kéo dài.
- **Owner đã đồng ý:** cuộc nào vào lưu trữ cũng còn ít nhất 14 ngày trước khi bị xóa (mức 14 ngày theo ân hạn đã vẽ ở C1); sau khi xóa hiện một thông báo (có số cuộc nếu hơn một).
- Nút ghi «Giữ 90 ngày từ hôm nay» thay «Giữ thêm 90 ngày» của bản vẽ C1, vì người rà chỉ ra nhãn cũ dễ hiểu là cộng thêm 90 ngày. Bản C1 nên đổi theo khi làm mã.
- Không có «Tải về» (chưa có chức năng xuất cho Oracle trên máy).
- **Kỹ sư cần xác nhận:** việc xóa đến hạn chỉ chạy khi mở app; kho lưu trên máy không giới hạn số cuộc lưu trữ ngoài hạn 90 ngày.

## 0. Header

- Task id: `chat-library-history-design-2026-12-22`. Phiên con của phiên «sửa UI chat/Hội đồng theo Bản 4».
- Màn trong phạm vi: **Thư viện Hội đồng** (đích của thẻ cửa Oracle «Xem các Hội đồng mẫu») và **Lịch sử trò chuyện** Oracle (mục trong menu ⋮ của Oracle).
- Registry đã tra: `council-v3-2026-12-10` (**owner-approved 11/12/2026**) đã có bảng `council-v3-Library` (mẫu, ví dụ kết quả mẫu, «Khác gì chat với một người dẫn?», Premium không bộ đếm). Màn Thư viện ở đây **mở rộng và nối vào bản đã duyệt đó**, không vẽ lại từ đầu; bản v3 chưa chạy lại hội đồng khách hàng ảo và câu chữ mẫu chưa qua `nilaza-content-review`. `chat-room-v5-2026-12-15` và `chat-s30-info-sheet-2026-12-21` cũng owner-approved (nền của bảng ⓘ). Màn Lịch sử Oracle: **không có** mục nào trong registry.
- Rà tác động hệ thống (đã đối chiếu mã, chưa chạy trên máy):
  - `oracleDoors.ts`: tối đa 3 cửa (`MAX_ORACLE_DOORS = 3`) nên liên kết «Xem các Hội đồng mẫu» đặt trong thẻ cửa Hội đồng, không thêm cửa thứ tư.
  - `OracleRoom.tsx`: menu ⋮ chỉ có 3 mục (Oracle mới, Lưu vào Nhật ký, Báo cáo nội dung), chưa có Lịch sử; `ChatRoomHeader` (`a2ui/chat.tsx`) đã có bảng lịch sử tối đa 8 phiên, **không có nút xóa**.
  - `App.tsx`: Oracle là **một chuỗi liên tục** (40 lượt gần nhất) lưu trên máy ở khóa `nilaza.oracleTurns`; «Oracle mới» (`onNew`) hỏi xác nhận rồi **xóa hẳn** chuỗi (`setOracleTurns([])`). Không có nhiều cuộc Oracle nào được lưu hôm nay.
  - Hồ sơ «Xóa chat» (`clearChatHistory`) chỉ xóa chat với người dẫn, **không** xóa Oracle. «Xóa dữ liệu trên thiết bị» (`clearAllLocalAccountData`) xóa cả vùng lưu của tài khoản (có `storage.clear()`).
  - Nhật ký → «Mở nguồn» (`reopenJournalSource`, `canOpenSource`) cần cuộc Oracle còn trên máy; không còn thì báo «Nguồn gốc chưa mở lại được trên thiết bị này».
  - `ai-council.json`: 4 mẫu thật; 2 mẫu sẵn sàng (`love_confusion`, `career_fog`: `ready_for_beta`), 2 mẫu `draft_review` (`overthinking`, `big_decision`).
  - Giới hạn: Hội đồng 1 lượt/ngày; Chat và Oracle dùng chung 5 lượt/ngày; xem hai màn này **không tốn lượt**.

## 1. Mục tiêu người dùng

- Ai: `emotional_relationship_reflection` (đang rối, cần chốn riêng tư), `gen_z_discovery` (khám phá nhanh), `premium_considering_buyer` (cân nhắc trả tiền).
- Thư viện: «Khi tôi đang rối một chuyện và nghe nói có Hội đồng, tôi muốn xem nó là gì và hợp với chuyện của tôi không trước khi gửi, để tôi không tốn lượt duy nhất trong ngày vào chỗ sai.»
- Lịch sử: «Khi tôi nhớ lại cuộc trò chuyện hôm qua, tôi muốn đọc lại hoặc xóa nó, để tôi vừa không mất điều đáng giữ vừa yên tâm về chuyện riêng của mình.»
- Thành công theo lời người dùng: «Mình biết Hội đồng làm gì và chọn được cái hợp»; «Mình tìm lại được và xóa được, không sợ ai thấy».
- Rời đi nếu: Thư viện trông như bảng giá; Lịch sử không cho xóa hoặc không nói chuyện riêng lưu ở đâu.

## 2. Bối cảnh và cảm xúc

- Vào từ: dòng «Xem các Hội đồng mẫu» trong thẻ cửa Hội đồng của Oracle (điểm vào 1, thật sự có trong bản vẽ); mục «Hội đồng mẫu» trong ⋮ của phòng Hội đồng (điểm vào 2, **đề xuất**, chưa vẽ chi tiết). Lịch sử: menu ⋮ của Oracle.
- Thời điểm: đêm khuya, một tay, đang rối hoặc vừa hơi buồn; có thể mạng yếu.
- Họ đã có: một cuộc trò chuyện đang dở, vài lượt còn lại trong ngày.
- Hệ quả giọng văn: câu đầu phải làm nhẹ lòng («Xem thoải mái»), không thúc, không dạy dỗ, không bán hàng; không hứa điều sẽ xảy ra; nếu có dấu hiệu khủng hoảng thì chỉ 115 (luồng an toàn có sẵn của phòng chat, hai màn này không xử lý).

## 3. Mô hình hành vi

- Đường đọc: Thư viện hai thẻ lớn, mỗi thẻ có đủ ý quyết định (chủ đề, một dòng mô tả, ba người dẫn) nên đọc nhanh được; xem trước mới có phần dài (3 bước, khác gì chat một người dẫn, câu thử hỏi). Chiều dài chấp nhận được vì người dùng chủ động bấm vào.
- Rủi ro thoát: thoát ở danh sách thì chưa mất gì; thoát ở xem trước thì không mất lượt. Họ có thể chưa thấy phần «Khác gì trò chuyện với một người dẫn?» nếu không cuộn: đã đặt trước ô ví dụ kết quả và trước nút mở phòng.
- Vùng ngón cái: nút chính ghim cố định ở đáy màn xem trước; mọi nút ≥48 px (bản 4 dùng 44 px, ở đây theo design system là 48).
- Quét nhanh: tiêu đề + dòng đầu mỗi thẻ đủ hiểu.
- Gián đoạn: không có thao tác dở dang nào trong hai màn (xóa là một bước xác nhận).

## 4. Khả năng khám phá nội dung

| Khối | Ở đâu | Người dùng tìm thấy thế nào | Rủi ro bỏ sót |
|---|---|---|---|
| Thư viện Hội đồng | Thẻ cửa Hội đồng của Oracle | Dòng liên kết có chữ phụ «Xem miễn phí · không tính lượt» | Thấp nếu cửa Hội đồng hiện; trung bình nếu Oracle không đề xuất cửa đó (khi đó chỉ vào được từ phòng Hội đồng) |
| Xem trước từng mẫu | Thẻ trong danh sách | Cả thẻ bấm được; một nút «Mở phòng» (hoặc «Xem gói Premium») | Thấp |
| «Khác gì chat với một người dẫn?» | Màn xem trước, ngoài ⓘ | Cuộn; đứng trước nút mở phòng | Trung bình ở chữ 150% (nút ghim chiếm chỗ) |
| Mẫu Hội đồng đang soạn | Chỉ hiện nếu Owner bật | Nhóm «Đang soạn», không có nút | Không (mặc định ẩn) |
| Lịch sử trò chuyện | Menu ⋮ của Oracle (chấm vàng thay chữ «MỚI»); toast «Cuộc trước được cất trong Lịch sử · Xem» sau «Oracle mới» | Chấm trong menu; toast | **Trung bình-cao**: vẫn nằm sau ⋮; nút ngoài ⋮ để Owner quyết |
| Xóa một cuộc / các cuộc cũ | Thùng rác mỗi dòng (cả cuộc đang mở); «Xóa các cuộc cũ» tách xa cuối trang | Luôn hiện | Thấp |
| Giải thích riêng tư | Hai dòng đầu danh sách («lưu trên máy bạn… nội dung đi qua máy chủ tới AI») + liên kết «Lịch sử này lưu ở đâu?» | Hiện sẵn | Thấp |
| Khối «Ví dụ kết quả» | Màn xem trước | Cuộn | Chặn phát hành: không có văn bản đã duyệt thì khối **ẩn** và màn đổi tên «Cách Hội đồng làm việc» |

Quy tắc đã giữ: mỗi trạng thái có lối đi tiếp (không cụt đường); không có mục nào chọn sẵn như một «kết luận» về người dùng (mẫu đầu tiên chỉ là ví dụ, nút «Mở phòng» không tự chọn thay họ); cuối trang Lịch sử có «Xóa tất cả» và ghi rõ trần 20 cuộc.

## 5. Phản hồi cho thao tác bất đồng bộ hoặc đổi trạng thái

| Hành động | Phản hồi tức thì | Tiến trình | Kết quả ở đâu | Focus | Lỗi + thử lại |
|---|---|---|---|---|---|
| Mở Thư viện | Chuyển màn | Khung xám 2 thẻ (nếu lấy từ máy chủ; chưa kiểm chứng) | Danh sách | Về đầu danh sách | «Chưa tải được danh sách Hội đồng…» + Thử lại + lối «Trò chuyện với một người dẫn» |
| Xem trước | Chuyển màn | Không cần | Màn xem trước | Đầu màn | Không áp dụng |
| Mở phòng Hội đồng | Chuyển màn, ô soạn điền sẵn | Không | Phòng Hội đồng | Ô soạn | Theo phòng Hội đồng hiện có; **không trừ lượt** cho đến khi bấm gửi |
| Mở Lịch sử | Chuyển màn | Khung xám 4 dòng (đọc từ máy, rất ngắn) | Danh sách | Đầu danh sách | «Chưa đọc được lịch sử trên máy này…» + Thử lại |
| Mở lại một cuộc | Về phòng Oracle | Không | Phòng Oracle với tin cũ + dải «Oracle nhớ những gì bạn đã kể trong cuộc này; cuộc trước được cất trong Lịch sử» | Cuối cuộc | Nếu cuộc hỏng: báo và giữ nguyên danh sách |
| Xóa một cuộc / các cuộc cũ | Hộp xác nhận («khỏi máy bạn») | Không | Danh sách cập nhật + thông báo «Đã xóa khỏi máy này.» (KHÔNG có Hoàn tác, quyết định 4); hoặc trạng thái rỗng | Về dòng kế tiếp / nút | Nếu xóa lỗi: báo «chưa xóa được», cuộc vẫn còn |
| «Oracle mới» (đề xuất đổi hành vi) | Hộp xác nhận «cuộc này sẽ được giữ trong Lịch sử» | Không | Phòng Oracle trống + toast «Cuộc trước được cất trong Lịch sử · Xem» | Ô soạn | Nếu cất lỗi: báo và không xóa cuộc hiện tại |

## 6. Tâm lý mua

> **Đã thay bởi quyết định 9:** hai màn này KHÔNG có nhãn Miễn phí/Premium, khóa, nút «Xem gói Premium» hay dòng nhắc gói (mã hiện là `all_premium`, `premiumOnSale=false`, không có khóa mẫu theo gói). Các gạch đầu dòng dưới đây là chữ bản nháp 2, giữ để đối chiếu.

- Premium xuất hiện ở đâu: trên thẻ mẫu công việc (nhãn «Premium», nút «Xem gói Premium», dòng «Có trong Premium») và đúng một dòng chữ thường ở trạng thái hết lượt (không nút nổi). Không nêu giá hay số lượt vì Owner chưa chốt; giá, chu kỳ và cách hủy qua Google Play nằm ở màn gói. Thẻ gợi ý Hội đồng trong Oracle chỉ gợi ý mẫu mở được cho gói của người dùng. Giá trị đã nhận trước đó: xem trước đầy đủ cách Hội đồng làm việc, người dẫn nào, ví dụ kết quả mẫu.
- Một điều cá nhân mà Premium mang lại và web miễn phí không có: các Hội đồng nhớ chuyện của chính bạn theo tài khoản (theo quyết định Hội đồng bản 3), không phải bài viết chung.
- Miễn phí: xem trước mọi mẫu; một mẫu tình cảm mở được cho gói Miễn phí (quyết định 10–11/12, **chưa kiểm chứng đã có trong mã**). Bị khóa: mở phòng với mẫu công việc. Cổng được nói trước khi chạm: nhãn «Premium» hiện sẵn trên thẻ.
- Đã kiểm tra KHÔNG có: bộ đếm ngược, khan hiếm giả, giảm giá giả, câu gây tội lỗi, giá ẩn, nâng cấp chọn sẵn, «mở khóa vận mệnh». Khi hết lượt: nói mở lại lúc nào, không tường cứng.
- Giá và hủy: không có trong hai màn này (có màn gói riêng).
- Lịch sử: **không có paywall**. Rủi ro đáng nói: trần 20 cuộc có thể bị hiểu là «muốn nhiều hơn thì trả tiền»; bản vẽ không gắn nó với gói, và đây là câu hỏi cho Owner.

## 7. Khoảnh khắc chia sẻ

- Hai màn này **cố ý không có nút chia sẻ**: nội dung là chuyện riêng. Có thể chia sẻ sau này một tên Hội đồng hoặc thẻ «Hội đồng mẫu» (không kèm nội dung chat); không thiết kế ở lượt này.
- Quyền riêng tư: Thư viện không chứa dữ liệu người dùng; Lịch sử chỉ hiện trên máy, không có người thứ hai.
- Chế độ khách, ngoại tuyến: Thư viện cần mạng nếu danh sách lấy từ máy chủ (chưa kiểm chứng); Lịch sử xem được khi ngoại tuyến; chế độ khách chưa kiểm chứng.

## 8. Bảng trạng thái

| Trạng thái | Thiết kế / chữ |
|---|---|
| Rỗng | Thư viện: «Chưa có Hội đồng mẫu nào…» + nút mở phòng trống. Lịch sử: «Chưa có cuộc trò chuyện cũ ở đây.» (chữ có sẵn) + câu giải thích + nút về phòng Oracle. Phòng Oracle trống sau «Oracle mới» hoặc sau khi xóa cuộc đang mở |
| Đang tải (ngắn / >5 giây) | Khung xám; nếu quá lâu thì rơi vào trạng thái lỗi có «Thử lại» (cần định ngưỡng khi làm thật) |
| Lỗi | Thư viện: «Chưa kết nối được. Kiểm tra mạng rồi thử lại nhé.» + Thử lại + Quay lại (không mời chat vì chat cũng cần mạng). Lịch sử: lỗi đọc máy, cuộc hiện tại không bị ảnh hưởng |
| Khách / chưa đăng nhập | **Chưa kiểm chứng** hành vi. Câu hỏi cho Owner |
| Miễn phí | Nhãn Miễn phí / Premium trên thẻ, hộp giới hạn khi hết lượt |
| Premium | Ẩn mọi nhãn Miễn phí/Premium (quyết định 10–11/12), thẻ nào cũng «Mở phòng» |
| Ngoại tuyến | Thư viện: như lỗi. Lịch sử: dòng nhắc nhẹ, vẫn đọc được |
| Chữ dài | Tiêu đề lịch sử cắt 2 dòng (đề xuất cắt 40 ký tự khi lưu); kiểm tra bằng nút «Tên dài»; công tắc «Ẩn tiêu đề» đổi mọi tiêu đề thành «Cuộc trò chuyện» |
| Chữ 150% | Mô phỏng bằng nút «Chữ 150%» trong prototype; đã xem trên trình duyệt thật (danh sách và xem trước vẫn đọc được, danh sách cuộn). **Chữ 200% và cỡ chữ hệ điều hành thật: chưa thử** |
| Giảm chuyển động | Khung xám dừng chuyển động khi bật «giảm chuyển động» (đã đặt trong CSS, chưa thử trên máy) |
| Nhập nhạy cảm | Hai màn không nhận chữ nhập; luồng khủng hoảng (chỉ 115) là của phòng chat |
| Dùng lại | Thư viện luôn mở từ đầu danh sách; xem trước không lưu trạng thái |

## 9. Câu hỏi cho Owner

> **Đóng ở bản nháp 3** (Owner trả lời ngày 24/12): câu 1–4 (quyết định 1–4 và 5), 6 (ví dụ qua content-review, quyết định 10), 7 (ẩn, quyết định 8), 8 (bỏ, quyết định 9), 9 (quyết định 7), 11 (quyết định 6), 14 (hoãn). **Còn mở:** câu 5 (kiểm tra phía máy chủ: tracing, sự kiện an toàn, thời gian nhà cung cấp AI giữ dữ liệu, sao lưu Android, khách/đăng xuất), câu 12 (câu tóm tắt điền sẵn do ai tạo), 13 (Owner duyệt hai ví dụ, nhãn vai; «Premium cho gì» hoãn), và câu MỚI: khi đủ 20 cuộc thì **xóa cuộc cũ nhất** (đang vẽ) hay **chặn** cuộc mới?

1. **Hành vi «Oracle mới» (chặn)**: hôm nay «Oracle mới» **xóa hẳn** cuộc hiện tại. Màn Lịch sử chỉ có nghĩa nếu đổi thành **cất vào lịch sử** (kèm kho lưu mới trên máy, trần số cuộc). Đây là đề xuất đổi hành vi, cần Owner duyệt; chữ hộp xác nhận đề xuất: «Bắt đầu Oracle mới? Cuộc trò chuyện này sẽ được giữ trong Lịch sử.»
2. **Trần số cuộc (không chặn)**: bản vẽ dùng 20 cuộc gần nhất (bộ đếm «5/20», cảnh báo khi còn ≤2 chỗ), mỗi cuộc giữ 40 lượt như hôm nay; có hết hạn tự động (Hội đồng dùng 30/90 ngày) hay chỉ theo trần?
3. **Mở lại cuộc cũ**: tiếp tục được (bản vẽ chọn thế, cuộc dở được cất) hay chỉ đọc?
4. **«Xóa các cuộc cũ»** (đổi tên từ «Xóa tất cả») không xóa cuộc đang mở; cuộc đang mở có thùng rác riêng. Hồ sơ «Xóa chat» có nên xóa cả lịch sử Oracle không (hiện không xóa Oracle)? **Hoàn tác 5 giây**: có hay không (an toàn riêng tư hơn nếu xóa ngay; dễ xóa nhầm hơn)?
5. **Riêng tư (chặn trước khi làm thật)**: máy chủ có lưu nội dung Oracle không; đăng xuất và chế độ khách ảnh hưởng thế nào đến lịch sử; câu «lưu trên máy này» chỉ được dùng khi đã kiểm chứng. Cần một lượt kiểm tra riêng ở phía máy chủ.
6. **Thư viện và bản đã duyệt `council-v3`**: dùng đúng khung bảng `council-v3-Library` đã duyệt và chỉ bổ sung điểm vào; ví dụ kết quả mẫu thật cần văn bản đã qua content-review (bản vẽ chỉ để ô giữ chỗ).
7. **Mẫu `draft_review`** (overthinking, quyết định lớn): mặc định ẩn; Owner muốn hiện «Đang soạn» hay không.
8. **Mẫu nào miễn phí**: bản vẽ theo v3 (một mẫu tình cảm miễn phí, mẫu công việc Premium); mã hiện tại chưa kiểm chứng cổng này.
9. Điểm vào thứ hai (⋮ của phòng Hội đồng) và điểm nhắc Lịch sử ngoài menu ⋮: có làm không.
11. **Mặc định «Ẩn tiêu đề trong danh sách»**: Tắt (bản vẽ) hay Bật; có cần khóa vân tay/mã riêng cho Lịch sử (hoãn, ảnh hưởng toàn app).
12. **Hội đồng có đọc phần đã kể với Oracle** hay chỉ câu bạn gửi (chưa kiểm chứng): quyết định chữ trên màn xem trước và dải «Oracle nhớ…».
13. **Văn bản ví dụ kết quả mẫu** (chặn phát hành), nhãn vai «Góc nhìn thẳng thắn / thực tế» (content-review) và **Premium cho gì** (giá, số lượt).
14. Thẻ chia sẻ «Hội đồng của mình» chung chung: hoãn, tính năng riêng.
10. Từ «biên bản» (P3 của hội đồng ảo bản v3): không dùng trong hai màn này.

## 10. Giả thuyết để hội đồng khách hàng ảo tấn công

> Giả thuyết 3 và 5 là của bản nháp 2 (nhãn Premium; câu «chỉ nằm trên máy này») và đã bị thay bởi quyết định 9 và 11. Hội đồng ảo chưa chạy lại trên bản nháp 3.

1. Người dùng hiểu Hội đồng là gì chỉ từ thẻ danh sách, không cần mở ⓘ.
2. «Xem trước» đủ làm họ yên tâm rằng chưa mất lượt.
3. Thấy nhãn «Premium» trên thẻ mẫu công việc không làm họ thấy bị bán hàng lúc đang yếu lòng.
4. Người dùng tìm ra «Lịch sử trò chuyện» ở menu ⋮ mà không cần nhắc.
5. Câu «chỉ nằm trên máy này» đủ tạo cảm giác an toàn mà không hứa quá điều chưa kiểm chứng.
