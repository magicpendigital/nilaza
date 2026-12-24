# Admin vòng 5: chọn model từ danh sách nhà cung cấp (phân tích UX và rà tác động, 22/12/2026)

Trạng thái: **Owner duyệt thiết kế 24/12/2026** («Duyệt thiết kế»), kèm điều kiện: lô này không đổi giá hay hạn mức của khách; đổi sau này cần thiết kế riêng và báo trước, không đếm ngược. Đã qua bảng khách hàng ([ghi chép](../../customer-reviews/admin-model-picker-2026-12-22.md)), bản vẽ có thêm S16, dòng nhắc dự phòng và ghi chú giá. Mã giao diện và hai hàm Edge đã viết nhưng chưa deploy, chưa chạy với nhà cung cấp thật. Mọi con số và tên model trên bản vẽ là số mẫu; chưa thử chữ 150–200%, TalkBack hay thiết bị thật.

Quy trình: `nilaza-ux-design-gate`. Yêu cầu gốc của Owner (22/12/2026): «Phần configure trong admin nên load mã model từ nhà cung cấp về cho người dùng chọn thay vì bắt họ nhập mã để hạn chế việc sai sót khiến sau khi lưu hệ thống không hoạt động. Ngoài ra, tôi đã từng sửa thay deepseek bằng sonnet và thay xiaomi bằng deepseek nhưng hôm nay tôi kiểm tra lại thì không thấy cấu hình đó được lưu.»

## 0. Phạm vi

Màn **AI Studio → Model Router → «Nhà cung cấp và model»** (`apps/admin/app.js`, hàm `renderModelRouteEditor`) và trang **Nhà cung cấp** (`apps/admin/model-providers.js`, bảng chuỗi bước). Hôm nay model chính và model dự phòng là ô gõ tự do (`<input type="search" list=…>` với danh sách gợi ý cố định trong mã). Máy chủ (`admin-model-router-config`) chỉ kiểm mã là chuỗi không có khoảng trắng, nên gõ sai vẫn lưu và phát hành được; sai mã chỉ lộ ra lúc người dùng gọi AI (rơi sang dự phòng hoặc lỗi).

Ba phần, Owner có thể bỏ phần 3 và 4 nếu thấy rộng:

1. **Chọn thay vì gõ:** mỗi ô model là bộ chọn có tìm kiếm, nạp từ danh sách thật của nhà cung cấp.
2. **Máy chủ lấy danh sách** (khóa không bao giờ tới trình duyệt) và **kiểm lại lúc phát hành**: mã không có trong danh sách của nhà cung cấp thì không phát hành được.
3. **Nói rõ cái gì đang chạy thật:** thẻ trạng thái «Đang chạy / Nháp chưa phát hành» cho từng tính năng. Đây là điều đã làm Owner tưởng «không lưu» (xem mục 2).
4. **Cảnh báo bị chặn:** khi một bước bị bỏ qua vì mức dữ liệu của nhà cung cấp thấp hơn mức tính năng cần (ví dụ Anthropic «personal» với chat «sensitive»), Admin nói thẳng «người dùng thực nhận: DeepSeek, vì …».

Tra sổ đăng ký (`docs/design/ARTIFACT_REGISTRY.json`): `admin-v1`…`admin-v4` (Owner duyệt) phủ khung Admin, Người dẫn, Giữ cuộc trò chuyện, Bộ chọn hạng; **không** có bảng nào phủ trình chỉnh route model và bộ chọn model. Cần trang mới `admin-v5-2026-12-22` trên canvas Thiết kế lại (cùng canvas `admin-v1…v4`), thêm vào chứ không sửa bảng cũ.

## 1. Rà tác động hệ thống

| Hạng mục | Tác động |
|---|---|
| Lối vào và lối ra | AI Studio → chọn tính năng → «Model Router». Trang Nhà cung cấp → chuỗi bước. Không có lối vào từ app của khách. |
| Dữ liệu đọc | Danh sách model công khai của từng nhà cung cấp (id, tên hiển thị, cửa sổ ngữ cảnh, giá nếu nhà cung cấp trả). Trạng thái khóa (đã có/chưa, không giá trị). Hàng route hiện có (`model_route_versions`), mức dữ liệu của nhà cung cấp (`ai_providers`). |
| Dữ liệu ghi | Không thêm bảng. Danh sách giữ tạm trong bộ nhớ hàm (khoảng 10 phút) và trong trình duyệt (kèm giờ lấy). Lưu nháp và phát hành giữ nguyên hợp đồng `model_route_publish_v2`. |
| Hàm Edge | Mới: `admin-ai-provider-models` (liệt kê model; khóa chỉ ở máy chủ). Sửa: `admin-model-router-config` (kiểm mã lúc phát hành). **Mỗi hàm cần Owner duyệt deploy riêng.** |
| Quyền | Đọc danh sách: `ai.read` (chỉ là danh mục công khai, có đệm 10 phút nên không đốt hạn mức). Lưu nháp và phát hành: như hiện nay (`ai.manage`; ghi chú 10–500 ký tự). Vai chỉ xem thấy danh sách nhưng không có nút lưu. |
| Quyền riêng tư và bí mật | Khóa không bao giờ ra khỏi hàm; phản hồi không chứa khóa, thông báo lỗi nhà cung cấp, hay tên dự án. Không gửi dữ liệu người dùng cho nhà cung cấp (chỉ gọi danh mục). |
| Chia sẻ, Premium, thông báo | Không có. Người dùng cuối không thấy thay đổi nào, trừ việc AI chạy đúng model đã chọn. |
| Trợ năng | Bộ chọn là `combobox` có nhãn thật, danh sách `listbox`, mũi tên và Enter; trạng thái đọc được bằng chữ (không chỉ bằng màu). Chữ 150–200% xuống dòng trong khung. Chưa thử TalkBack. |
| Liên quan | Hạng model người dẫn (`persona-model-tiers.js`, cùng cần bộ chọn), Chuỗi bước (`model-providers.js`), Nhật ký AI, ghim băm `workflow-catalog.js`, `AGENTS` và hồ sơ preflight. |

## 2. Người dùng và việc cần làm

- **Người dùng màn:** Owner (không rành kỹ thuật) và biên tập viên có quyền AI. Không phải khách.
- **Việc cần làm:** «Khi tôi đổi model cho một tính năng, tôi muốn chọn từ những cái có thật và biết ngay nó đang chạy hay mới chỉ là nháp, để tôi không phải sợ gõ sai làm app hỏng.»
- **Thành công theo lời Owner:** chọn xong, bấm phát hành, và lần sau mở lại thấy đúng điều mình đã chọn, cùng một dòng nói app đang dùng gì thật sự.
- **Điều khiến bỏ đi:** danh sách dài vài trăm mục không tìm được; lưu xong mà không biết đã chạy chưa; lỗi bằng chữ kỹ thuật.
- **Vì sao Owner thấy «không lưu» (đối chiếu dữ liệu thật 22/12, chỉ đọc):** (a) Oracle, chat người dẫn, Chiêm tinh chỉ mới «Lưu nháp», chưa «Phát hành», nên người dùng vẫn nhận bản cũ; (b) nháp ở màn hiện nay vừa nằm trên trình duyệt vừa nằm trong DB, đổi trình duyệt là không thấy; (c) cả sau khi phát hành, Anthropic ở mức dữ liệu «personal» bị bỏ qua ở tính năng «sensitive» và hệ thống lặng lẽ rơi về DeepSeek. Bản vẽ phải làm ba điều này nhìn thấy được.

## 3. Quyết định thiết kế

1. **Bộ chọn, không ô gõ.** Một ô bấm mở danh sách có ô tìm kiếm; mỗi dòng: tên dễ đọc, mã (chữ nhỏ), cửa sổ ngữ cảnh, giá mỗi triệu token nếu biết, nhãn «Đang dùng» / «Mới» / «Sắp ngừng» khi nhà cung cấp cho biết. Không có chỗ gõ mã tự do. Mã hiện tại không còn trong danh sách vẫn hiện, gắn nhãn đỏ «Không còn trong danh sách của nhà cung cấp» và chặn phát hành cho tới khi chọn lại.
2. **Nhóm và lọc:** chỉ hiện model sinh văn bản (loại bỏ nhúng, ảnh, âm thanh, kiểm duyệt); tab «Gợi ý của Nilaza» ở đầu (danh sách ngắn do mã giữ: Sonnet 5.5, DeepSeek v4.1 Flash, và các model đang dùng) rồi «Tất cả».
3. **Danh sách có hạn tươi:** «Lấy lúc 14:02 · Làm mới». Nhà cung cấp lỗi thì hiện bản đã lưu kèm chip «Cũ» chứ không để trống; chưa có bản nào thì nói rõ nguyên nhân (chưa có khóa, sai khóa, hết tiền, không gọi được) bằng lời thường.
4. **Kiểm hai lớp:** trình duyệt chặn chọn mã ngoài danh sách; máy chủ kiểm lại lúc phát hành (mã đổi so với bản đang chạy phải có trong danh sách; mã không đổi thì qua, để lúc nhà cung cấp trục trặc vẫn phát hành được các thay đổi khác).
5. **Thẻ trạng thái rõ nghĩa trên đầu trình chỉnh:** «Đang chạy thật: Anthropic Sonnet 5.5 → dự phòng DeepSeek v4.1 Flash (phát hành 30/11)» và, nếu có nháp, «Bạn có bản nháp chưa phát hành: …» kèm nút «Phát hành» và «Bỏ nháp». Hai dòng luôn đứng cạnh nhau để không nhầm nháp với bản đang chạy (cùng nguyên tắc admin-v4).
6. **Cảnh báo bị chặn tại chỗ:** dưới bước chính, nếu mức dữ liệu của nhà cung cấp thấp hơn mức tính năng, hiện thẻ vàng «Bước này sẽ bị bỏ qua: Anthropic đang ở mức dữ liệu “personal”, tính năng này cần “sensitive”. Người dùng thực nhận: DeepSeek.» Có liên kết tới trang Nhà cung cấp, nơi Owner tự đổi mức (agent không đổi hộ).
7. **Không làm lại phần nhập khác:** nhiệt độ, token tối đa, suy luận giữ nguyên bố cục hiện tại; chỉ đổi hai ô model và thêm hai thẻ trạng thái.
8. **Cùng một bộ chọn ở mọi nơi có ô model:** trình chỉnh route, bảng chuỗi bước (bước 1–4), Hạng model người dẫn.

## 4. Khả năng khám phá nội dung

Mỗi lần mở bộ chọn, mục đầu là «Gợi ý của Nilaza» để người không rành thấy ngay lựa chọn an toàn. Từ thẻ cảnh báo bị chặn có liên kết sang Nhà cung cấp; từ chip «Cũ» có nút «Làm mới». Từ trang trạng thái, mỗi tính năng dẫn thẳng vào trình chỉnh của nó.

## 5. Phản hồi cho thao tác

- Mở bộ chọn: khung tải có bộ xương dòng; sau 8 giây không có phản hồi thì hiện «Chưa tải được, đang dùng danh sách đã lưu» hoặc nút «Thử lại».
- Chọn model: dòng xanh «Đã chọn Sonnet 5.5, chưa phát hành»; thẻ «bản nháp» cập nhật tức thì.
- Phát hành: hộp thoại ghi chú (có sẵn); thành công hiện «Đã phát hành, có hiệu lực trong khoảng 1 phút» và thẻ «Đang chạy thật» đổi theo; thất bại do mã nói bằng lời: «Mã “claude-sonet-5-5” không có trong danh sách của Anthropic» (không dùng chữ lỗi kỹ thuật).
- Cuộn tới thẻ kết quả sau khi lưu hoặc phát hành.

## 6. Tâm lý mua và chia sẻ

Không bán hàng, không giá bán, không đếm ngược. Giá hiện trong danh sách là giá nhà cung cấp trả về, để Owner thấy chi phí khi chọn; có dòng «Giá tham khảo, kiểm lại ở nhà cung cấp». Không có điểm chia sẻ. Hệ quả hướng khách: chọn đúng model giữ chất lượng câu trả lời và chi phí; cần bảng khách hàng soi hậu quả khi model sai (người đang tâm sự nhận câu trả lời lỗi) và khi chi phí tăng ngoài ý muốn.

## 7. Danh sách trạng thái cần vẽ

S1 Danh sách đã tải · S2 Đang tải · S3 Tìm không thấy · S4 Chưa có khóa · S5 Sai khóa · S6 Hết tiền · S7 Không gọi được, hiện danh sách cũ · S8 Không có danh sách nào · S9 Mã hiện tại không còn trong danh sách · S10 Model sắp ngừng · S11 Có nháp chưa phát hành · S12 Bị chặn bởi mức dữ liệu · S13 Hộp phát hành, lỗi mã từ máy chủ · S14 Vai chỉ xem · S15 Chữ dài và chữ 150% · P Điện thoại 390px.

## 8. Câu hỏi mở cho Owner

1. Có giữ lối thoát «nhập mã khác (nâng cao)» cho trường hợp khẩn cấp không? **Đề xuất: không**; danh sách lấy trực tiếp từ nhà cung cấp, model mới luôn có trong đó.
2. Phần 3 và 4 (thẻ trạng thái, cảnh báo bị chặn) làm chung lô này hay tách lô sau? **Đề xuất: chung**, vì đây là nguyên nhân thật của «không thấy được lưu».
3. Có cần danh sách «Gợi ý của Nilaza» do mã giữ không? **Đề xuất: có**, bốn đến sáu mục.

## 9. Chưa kiểm chứng

Chưa có mã; chưa gọi API danh sách của năm nhà cung cấp (hình dạng phản hồi dựa trên cuộc gọi danh sách đã dùng trong `admin-ai-provider-probe` và tài liệu nhà cung cấp, cần kiểm lại khi viết mã); chưa biết Anthropic hay OpenAI trả về có kèm giá hay cửa sổ ngữ cảnh không (nếu không, cột đó dùng bảng giá trong repo hoặc để trống); chưa thử vai chỉ xem, chữ lớn hay TalkBack; mọi số trên bản vẽ là số mẫu.
