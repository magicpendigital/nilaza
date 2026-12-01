# Bộ câu hỏi gửi luật sư: email quảng cáo, sự kiện sử dụng, câu hỏi đồng ý

**Ngày soạn:** 01/12/2026 · **Trạng thái:** bản nháp để Owner xem và gửi · **Mã hồ sơ:** Q13 (xem [hồ sơ kế hoạch](../feature-plans/q13-lawyer-consent-design-2026-12-01.json))

> **Lưu ý cho người đọc.** Phần "Dữ kiện" dưới đây do nhóm Nilaza tự tổng hợp từ tài liệu và mã của dự án. Đó **không phải tư vấn pháp lý** và nhóm không phải đơn vị tư vấn pháp lý. Các trích dẫn điều luật trong tài liệu này do nhóm đọc qua trang đăng văn bản hoặc bản tóm tắt, chưa phải kết luận; mục 3 ghi rõ chỗ nào đã đọc nguyên văn, chỗ nào chưa. Xin luật sư xác nhận hoặc sửa.

## 1. Dữ kiện nhóm cung cấp

### 1.1 Nilaza là gì

- Ứng dụng di động tự soi bản thân bằng tiếng Việt và tiếng Anh: Tarot, chiêm tinh, thần số học, nhật ký, trò chuyện với nhân vật do AI viết, hỏi đáp ("Oracle"), và nội dung đọc như trích sách. Nội dung mang tính phản chiếu, không phải tư vấn y tế, tài chính hay pháp lý.
- Mục tiêu hiện tại: bản Android trên Google Play (iOS làm sau). Người dùng tự xác nhận từ 18 tuổi khi đăng ký.
- Có gói trả phí (Premium) mua qua Google Play; bên quản lý đăng ký là RevenueCat.
- Có một trang web công khai với danh sách chờ (biểu mẫu email, đăng ký hai bước: người dùng bấm xác nhận trong email). Danh sách chờ đã có cơ chế đồng ý, hủy nhận tin và ghi lại lịch sử đồng ý.
- Hiện **chưa gửi email quảng cáo nào** tới người có tài khoản trong ứng dụng. Chính sách quyền riêng tư hiện hành ghi rằng tài khoản ứng dụng không tự được đăng ký nhận marketing.
- Tên pháp nhân vận hành: [Owner điền trước khi gửi].

### 1.2 Nilaza lưu dữ liệu gì

| Nhóm | Ví dụ | Nơi lưu |
|---|---|---|
| Tài khoản | Email đăng nhập, mã người dùng ngẫu nhiên, trạng thái gói | Máy chủ Nilaza |
| Nội dung người dùng tự nhập, khi tính năng đồng bộ được bật | Hồ sơ cá nhân, hồ sơ ngày sinh, nhật ký, cuộc trò chuyện với nhân vật, trải bài Tarot, bài đọc chiêm tinh đã lưu | Máy chủ Nilaza (một số mục chỉ lưu trên điện thoại, ví dụ báo cáo tổng hợp Bản đồ số) |
| Nhật ký kỹ thuật của lần gọi AI | Thời điểm, ngôn ngữ, mô hình đã dùng, số lần thử trong ngày; với các tính năng đã nêu ở chính sách thì không lưu chữ của lời nhắn hay báo cáo | Máy chủ Nilaza |
| Kết quả bộ lọc an toàn | Loại sự cố, trạng thái xử lý; phần mô tả có thể trích lời người dùng bị xóa khi xóa tài khoản | Máy chủ Nilaza |
| Bằng chứng đồng ý của danh sách chờ | Thời điểm, phiên bản câu chữ đã hiển thị, nguồn, trạng thái hủy/bounce/complaint; không lưu email thô trong sự kiện | Máy chủ Nilaza |
| Giao dịch | Trạng thái gói (còn hạn hay không, mã sản phẩm); không có số thẻ, không có giá | Máy chủ Nilaza, RevenueCat, Google Play |

### 1.3 Máy chủ đặt ở đâu và ai xử lý thay Nilaza

- Cơ sở dữ liệu và đăng nhập: Supabase, vùng Singapore (theo tài liệu bàn giao của dự án).
- Mô hình AI: nhà cung cấp Anthropic và OpenRouter xử lý thay Nilaza; mã tài khoản không được gửi cho họ.
- Quản lý đăng ký: RevenueCat, Inc.; thanh toán do Google Play xử lý.
- Trang quản trị (Admin) là một trang web riêng của Nilaza.
- Người dùng ở nước ngoài, kể cả châu Âu, chưa phải thị trường mục tiêu của đợt này; nhóm có tầm nhìn toàn cầu về sau và sẽ hỏi riêng khi mở thị trường đó.

### 1.4 Ai xem được gì

- Nhân viên có vai trò trong Admin: `owner`, `admin`, `editor`, `safety_reviewer`. Theo các quy tắc quyền của bản thiết kế đầu tiên, các vai trò này quản lý nội dung do Nilaza soạn, gói, nhật ký quản trị và duyệt sự cố an toàn; nhóm **chưa rà** hết các bản thay đổi sau đó để khẳng định không còn đường đọc nhật ký hay trò chuyện của người dùng.
- Owner đã chọn hướng sau (29/11/2026), gọi là "cách A": Admin xem đầy đủ về tài khoản, hành vi sử dụng và mua hàng, có nhật ký ai xem gì. **Nội dung riêng tư** (chữ trong Nhật ký, trò chuyện, câu hỏi Tarot, ngày giờ nơi sinh) không hiện ở màn thường ngày; chỉ mở từng trường hợp có lý do cụ thể (người dùng yêu cầu hỗ trợ, nghi lạm dụng, yêu cầu pháp lý), mỗi lần mở ghi lý do và được lưu vết, và chính sách quyền riêng tư sẽ nói rõ.
- Các hành trình email tự động dự kiến chạy bằng **sự kiện** (ví dụ "đã viết nhật ký 3 ngày liền"), không đọc chữ của người dùng.

### 1.5 Việc dự định làm (đang ở dạng thiết kế trên giấy)

1. **Hộp thư trong app** bật sẵn cho mọi người: chào mừng, các bài ngắn, hướng dẫn tính năng. Nilaza coi đây là một phần của dịch vụ; người dùng tắt được trong cài đặt.
2. **Email quảng cáo** hỏi bằng một câu bắt buộc trả lời Có hoặc Không ngay ở màn đăng ký. Chọn Không vẫn tạo được tài khoản. Hỏi lại tối đa một lần ở thời điểm người dùng vừa nhận được giá trị. Hủy bằng một chạm, có hiệu lực ngay.
3. **Sự kiện sử dụng:** app gửi tên sự kiện và các giá trị rút gọn (mã tính năng, mã màn hình, ngôn ngữ, phiên bản app), kèm một mã cài đặt ẩn danh. Mã tài khoản không nằm trong thân sự kiện; máy chủ gắn khi người dùng đã đăng nhập. Danh sách tên sự kiện nằm ở `docs/contracts/analytics-events.json`.
   - **Không bao giờ** có trong sự kiện: chữ người dùng gõ (câu hỏi, nhật ký, trò chuyện, từ tìm kiếm), ngày giờ nơi sinh, họ tên, email, số điện thoại, dữ liệu của người thứ hai, lá bài rút được, số đã tính, kết quả do AI viết, vị trí chính xác, mã quảng cáo.
4. **Lưu bằng chứng đồng ý** cho mỗi câu trả lời: phiên bản câu chữ đã hiển thị, thời điểm, kênh, nguồn; rút lại đồng ý được ghi như một sự kiện mới (không sửa bản ghi cũ).
5. Thư quảng cáo tới người dùng ở Việt Nam dự kiến có nhãn [QC], có cách từ chối, có giới hạn số thư mỗi ngày (xem mục 3 về điều nhóm đã đọc).

## 2. Ba câu hỏi

### Câu hỏi (a): email quảng cáo cho người có tài khoản

> **Với người dùng tại Việt Nam, Nilaza có được mặc định gửi email quảng cáo cho người đã có tài khoản, kèm cách từ chối rõ ràng, hay bắt buộc phải có đồng ý chủ động trước? Nếu phải có đồng ý chủ động, cần ghi nhận bằng chứng đồng ý như thế nào (nội dung lưu, thời hạn lưu, có phải giữ bằng chứng sau khi người dùng xóa tài khoản hay không)?**

Bối cảnh để luật sư cân nhắc:
- Owner muốn càng nhiều người nhận tin càng tốt, ai không muốn thì tự tắt. Nhóm đọc các nguồn và hiểu rằng ô tick sẵn hoặc điều khoản "đăng ký là đồng ý" có thể không được coi là đồng ý hợp lệ, nên thiết kế mặc định theo hướng hỏi Có/Không (câu hỏi (c)). Nếu luật sư xác nhận được phép mặc định kèm từ chối, đổi mặc định cho thị trường Việt Nam là một thay đổi cấu hình nhỏ.
- Hộp thư trong app và email dịch vụ (xác nhận tài khoản, bảo mật, biên nhận, thay đổi điều khoản) nhóm xếp ngoài "email quảng cáo". Xin luật sư cho biết cách phân loại này có đúng không, và nội dung "bài học một phút" gửi qua email thuộc loại nào.
- Về ghi nhận: dự kiến lưu phiên bản câu chữ, thời điểm, kênh, nguồn, câu trả lời; rút lại đồng ý xử lý ngay (nhóm đọc yêu cầu xử lý trong 2 ngày làm việc). Xin luật sư cho biết còn thiếu gì, và có phải lưu lâu hơn thời gian tài khoản tồn tại.

### Câu hỏi (b): sự kiện sử dụng có phải dữ liệu nhạy cảm

> **Theo Nghị định 356/2025, Điều 4, các sự kiện sử dụng của app (chỉ gồm tên sự kiện và giá trị rút gọn, không có nội dung người dùng viết, nhưng gắn với một mã cài đặt ẩn danh và, sau khi đăng nhập, với tài khoản) có bị coi là "dữ liệu cá nhân nhạy cảm" (theo bản tóm tắt nhóm đọc: dữ liệu theo dõi hành vi, hoạt động sử dụng dịch vụ trên mạng) hay không? Nếu có: cần đồng ý riêng, phân quyền truy cập, quy trình và biện pháp bảo mật nào; và nếu chỉ gắn với mã cài đặt ẩn danh khi người dùng chưa đăng nhập thì có khác không?**

Bối cảnh:
- Ba mục nhạy cảm nhóm đã đọc nguyên văn ở Điều 4: quan điểm tôn giáo, tín ngưỡng; tình trạng sức khỏe; dữ liệu tiết lộ đời sống tình dục. Mục "dữ liệu theo dõi hành vi, hoạt động sử dụng dịch vụ trên mạng" nhóm **chỉ thấy trong bản tóm tắt**, chưa đọc nguyên văn.
- Một số tính năng có tính chất tâm linh hoặc đời sống riêng, nên tên của một sự kiện (ví dụ "đã mở tính năng Tarot") có thể bị coi là suy ra được tín ngưỡng hay sức khỏe tinh thần. Nhóm muốn biết điều này có làm đổi kết luận không. Tên sự kiện app dự kiến: `app_open`, `onboarding_complete`, `feature_open`, `reading_complete`, `journal_entry_saved`, `paywall_view`, `notification_open`, `consent_answered`; thuộc tính cho phép: mã tính năng (tarot, astrology, numerology, oracle, council, journal, book_quote, explore), mã màn hình, ngôn ngữ, phiên bản app, câu trả lời Có/Không và phiên bản câu chữ đồng ý.
- Trang đăng văn bản ghi Nghị định 356/2025 đã được sửa bởi một nghị định năm 2026 mà nhóm chưa đọc. Xin luật sư áp dụng bản đang có hiệu lực.
- Việc gửi sự kiện từ app bị **chặn** cho tới khi có câu trả lời này.

### Câu hỏi (c): câu hỏi Có/Không có phải đồng ý hợp lệ

> **Câu hỏi Có/Không dưới đây, hiện ở màn đăng ký và bắt buộc chọn một trong hai nút, có tạo ra đồng ý hợp lệ cho email quảng cáo theo luật Việt Nam không? Xin luật sư sửa câu chữ nếu cần (độ rõ về mục đích, tần suất, nhãn [QC], cách rút lại, việc chọn Không không ảnh hưởng quyền dùng app).**

**Câu chữ đề xuất (bản nháp, chưa qua rà soát nội dung; chỗ trong ngoặc vuông là Owner sẽ điền):**

> **Nhận bài học một phút và nhịp tuần qua email?**
> Nilaza có thể gửi email bài học một phút, nhịp tuần và tin sản phẩm tới địa chỉ email của bạn, tối đa [số] email mỗi tuần. Email quảng cáo có nhãn [QC] và nút hủy một chạm; bạn đổi ý lúc nào cũng được trong Cài đặt.
> Chọn "Không" vẫn dùng đầy đủ Nilaza. Email về tài khoản và bảo mật vẫn được gửi.
>
> [ **Có, gửi cho tôi** ]  [ **Không, cảm ơn** ]

Chi tiết thiết kế của màn hỏi:
- Không có nút nào chọn sẵn; không đi tiếp được khi chưa chọn; hai nút có kích thước và độ nổi như nhau.
- Câu hỏi nằm riêng, không gộp với việc chấp nhận điều khoản dịch vụ.
- Mỗi câu trả lời lưu kèm phiên bản câu chữ (`copy_version`) và thời điểm; dữ liệu này dùng làm bằng chứng.
- Hỏi lại tối đa một lần ở thời điểm có giá trị, bằng cùng câu hỏi; người chọn Không có thể đổi sang Có trong Cài đặt.

## 3. Điều nhóm đã đọc và chưa đọc

| Nội dung | Đã đọc | Chưa đọc hoặc chưa chắc |
|---|---|---|
| Nghị định 356/2025, Điều 4 (dữ liệu cá nhân nhạy cảm) | Nguyên văn ba mục: tôn giáo, tín ngưỡng; sức khỏe; đời sống tình dục; và yêu cầu phân quyền giới hạn truy cập | Mục dữ liệu theo dõi hành vi, hoạt động sử dụng dịch vụ trên mạng: chỉ có bản tóm tắt |
| Nghị định 356/2025, Điều 6 | Bản tóm tắt của trang đăng văn bản: không được thiết lập phương thức mặc định đồng ý; phải lưu bằng chứng đồng ý; rút lại đồng ý xử lý trong 2 ngày làm việc | Nguyên văn |
| Luật Bảo vệ dữ liệu cá nhân 2025, Điều 9 | Qua các trang tóm tắt: đồng ý phải tự nguyện, biết rõ, theo từng mục đích; im lặng không phải đồng ý | Văn bản gốc |
| Nghị định 91/2020 (thư rác) | Bản dịch tiếng Anh: chỉ gửi email quảng cáo khi người nhận đã đồng ý trước; có nhãn [QC], có cách từ chối; giới hạn số thư mỗi ngày | Điều khoản gốc và con số giới hạn chính xác |
| Mức xử phạt | Một bài báo | Văn bản gốc |
| Nghị định sửa đổi năm 2026 | Chỉ biết có tồn tại | Nội dung |

## 4. Định dạng câu trả lời giúp nhóm làm việc nhanh

Với mỗi câu (a), (b), (c), xin luật sư trả lời theo khung:

1. **Kết luận một dòng:** Được / Không được / Được có điều kiện.
2. **Căn cứ:** số điều, khoản của văn bản đang có hiệu lực (nêu cả văn bản sửa đổi nếu có).
3. **Điều kiện kèm theo:** liệt kê từng điều kiện (ví dụ: phải có nhãn nào, lưu những gì, trong bao lâu).
4. **Câu chữ cần sửa:** với câu (c), đưa bản sửa hoàn chỉnh để nhóm dán vào app.
5. **Mức chắc chắn:** chắc / còn tranh luận / cần hỏi cơ quan có thẩm quyền.
6. **Việc phải làm trước khi bật tính năng** (ví dụ: nghĩa vụ hồ sơ, thông báo, đánh giá tác động).
7. **Có thay đổi gì khi mở thị trường ngoài Việt Nam hay không** (chỉ cần ghi chú ngắn; chưa hỏi sâu lần này).

Nhóm cũng cần biết: luật sư có muốn đọc **bản nháp chính sách quyền riêng tư** đi kèm ([PRIVACY_DRAFT_2026-12.vi.md](PRIVACY_DRAFT_2026-12.vi.md)) và **thiết kế dữ liệu** ([CONSENT_EVENTS_DATA_DESIGN.vi.md](CONSENT_EVENTS_DATA_DESIGN.vi.md)) không. Cả hai chưa được công bố hay triển khai.

## 5. Tài liệu đính kèm

- `docs/legal/PRIVACY_DRAFT_2026-12.vi.md` và `.en.md`: các thay đổi đề xuất so với chính sách hiện hành.
- `docs/legal/CONSENT_EVENTS_DATA_DESIGN.vi.md`: bảng, thời hạn lưu, quyền truy cập, xóa dữ liệu.
- `docs/contracts/analytics-events.json`: danh sách tên sự kiện và thuộc tính cho phép.
