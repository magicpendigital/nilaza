# Bộ câu hỏi gửi luật sư: email quảng cáo, sự kiện sử dụng, câu hỏi đồng ý

**Ngày soạn:** 01/12/2026 · **Trạng thái:** bản nháp để chủ dự án xem và gửi · **Mã hồ sơ:** Q13 (xem [hồ sơ kế hoạch](../feature-plans/q13-lawyer-consent-design-2026-12-01.json))

> **Lưu ý cho người đọc.** Phần "Dữ kiện" dưới đây do nhóm Nilaza tự tổng hợp từ tài liệu và mã của dự án. Đó **không phải tư vấn pháp lý** và nhóm không phải đơn vị tư vấn pháp lý. Các trích dẫn điều luật trong tài liệu này do nhóm đọc qua trang đăng văn bản hoặc bản tóm tắt, chưa phải kết luận; mục 3 ghi rõ chỗ nào đã đọc nguyên văn, chỗ nào chưa. Xin luật sư xác nhận hoặc sửa. Trong tài liệu này, "chủ dự án" là người quyết định của Nilaza (trong tài liệu nội bộ gọi là Owner).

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
| Nhật ký kỹ thuật của lần gọi AI | Thời điểm, ngôn ngữ, mô hình đã dùng, số lần thử trong ngày; với các tính năng đã nêu ở chính sách thì không lưu nội dung lời nhắn hay báo cáo | Máy chủ Nilaza |
| Kết quả bộ lọc an toàn | Loại sự cố, trạng thái xử lý; phần mô tả có thể trích lời người dùng bị xóa khi xóa tài khoản | Máy chủ Nilaza |
| Bằng chứng đồng ý của danh sách chờ | Thời điểm, phiên bản câu chữ đã hiển thị, nguồn, trạng thái hủy nhận, thư không gửi được, địa chỉ bị báo là thư rác; không lưu email thô trong sự kiện | Máy chủ Nilaza |
| Giao dịch | Trạng thái gói (còn hạn hay không, mã sản phẩm); không có số thẻ, không có giá | Máy chủ Nilaza, RevenueCat, Google Play |

### 1.3 Máy chủ đặt ở đâu và ai xử lý thay Nilaza

- Cơ sở dữ liệu và đăng nhập: Supabase, vùng Singapore (theo tài liệu bàn giao của dự án).
- Mô hình AI: chữ người dùng gõ trong Trò chuyện, Oracle và Tarot được gửi tới các nhà cung cấp mô hình (Anthropic, OpenRouter và các mô hình chạy qua OpenRouter) để tạo câu trả lời. Mã tài khoản không được gửi kèm (mới kiểm chứng bằng đọc mã: `openrouter.ts` và `anthropic.ts` không gửi trường người dùng; chưa kiểm chứng bằng chạy thật).
- Quản lý đăng ký: RevenueCat, Inc.; thanh toán do Google Play xử lý.
- Vercel lưu và phục vụ trang web công khai và trang quản trị (Admin).
- Nhà gửi email/SMTP: [Owner điền: nhà gửi email/SMTP].
- Người dùng ở nước ngoài, kể cả châu Âu, chưa phải thị trường mục tiêu của đợt này; nhóm có tầm nhìn toàn cầu về sau và sẽ hỏi riêng khi mở thị trường đó.

### 1.4 Ai xem được gì

- **Cách A là thiết kế đã chọn, chưa triển khai và chưa kiểm chứng; hiện chưa có cơ chế mở từng trường hợp hay nhật ký truy cập chạy thật.**
- Nhân viên có vai trò trong Admin: `owner`, `admin`, `editor`, `safety_reviewer`. Theo các quy tắc quyền của bản thiết kế đầu tiên, các vai trò này quản lý nội dung do Nilaza soạn, gói, nhật ký quản trị và duyệt sự cố an toàn; nhóm **chưa rà** hết các bản thay đổi sau đó để khẳng định không còn đường đọc nhật ký hay trò chuyện của người dùng. Điều đã biết: cả bốn vai trò hiện đều qua được `is_admin()`, đọc và cập nhật được bảng `safety_events`; phần mô tả của bảng này có thể trích lời người dùng (cho tới khi bị che lúc xóa tài khoản).
- Người có quyền kỹ thuật trực tiếp vào cơ sở dữ liệu: chủ dự án và kỹ sư qua khóa dịch vụ (service key), trang quản lý cơ sở dữ liệu của nhà cung cấp, và các bản sao lưu.
- Chủ dự án đã chọn hướng sau (29/11/2026), gọi là "cách A": Admin xem đầy đủ về tài khoản, hành vi sử dụng và mua hàng, có nhật ký ai xem gì. **Nội dung riêng tư** (chữ trong Nhật ký, trò chuyện, câu hỏi Tarot, ngày giờ nơi sinh) không hiện ở màn thường ngày; chỉ mở từng trường hợp có lý do cụ thể (người dùng yêu cầu hỗ trợ, nghi lạm dụng, yêu cầu pháp lý), mỗi lần mở ghi lý do và được lưu vết, và chính sách quyền riêng tư sẽ nói rõ.
- Các hành trình email tự động dự kiến chạy bằng **sự kiện** (ví dụ "đã viết nhật ký 3 ngày liền"), không đọc chữ của người dùng.

### 1.5 Việc dự định làm (đang ở dạng thiết kế trên giấy)

1. **Hộp thư trong ứng dụng** bật sẵn cho mọi người: chào mừng, các bài ngắn, hướng dẫn tính năng. Nilaza coi đây là một phần của dịch vụ; người dùng tắt được trong cài đặt.
2. **Email quảng cáo** hỏi bằng một câu bắt buộc trả lời Có hoặc Không ngay ở màn đăng ký. Chọn Không vẫn tạo được tài khoản. Hỏi lại tối đa một lần ở thời điểm người dùng vừa nhận được giá trị. Hủy bằng một chạm; thiết kế hướng tới hủy có hiệu lực ngay cho các email gửi sau đó (chỉ công bố con số thực sau khi đã chạy và kiểm chứng; xem câu hỏi (a)).
3. **Sự kiện sử dụng:** app gửi tên sự kiện và các giá trị rút gọn (mã tính năng, mã màn hình, ngôn ngữ, phiên bản app), kèm một mã cài đặt ngẫu nhiên (không phải tên hay email; khi người dùng đăng nhập, máy chủ gắn mã này với tài khoản). Mã tài khoản không nằm trong thân sự kiện; máy chủ gắn khi người dùng đã đăng nhập. Danh sách tên sự kiện nằm ở `docs/contracts/analytics-events.json`.
   - **Không bao giờ** có trong sự kiện: chữ người dùng gõ (câu hỏi, nhật ký, trò chuyện, từ tìm kiếm), ngày giờ nơi sinh, họ tên, email, số điện thoại, dữ liệu của người thứ hai, lá bài rút được, số đã tính, kết quả do AI viết, vị trí chính xác, mã quảng cáo.
4. **Lưu bằng chứng đồng ý** cho mỗi câu trả lời: phiên bản câu chữ đã hiển thị, thời điểm, kênh, nguồn; rút lại đồng ý được ghi như một sự kiện mới (không sửa bản ghi cũ).
5. Thư quảng cáo tới người dùng ở Việt Nam dự kiến có nhãn "[QC]", có cách từ chối, có giới hạn số thư mỗi ngày (xem mục 3 về điều nhóm đã đọc).

### 1.6 Bổ sung 18/12/2026: AI, ngày giờ nơi sinh, chuyển dữ liệu ra nước ngoài

Phần này do nhóm Nilaza đọc mã ngày 18/12/2026 để bổ sung cho 1.2–1.3 (mục 1.3 ghi nhà cung cấp AI chưa đủ). Chi tiết từng dòng và điều chưa xác nhận: [PRIVACY_OPEN_FACTS_2026-12-18](PRIVACY_OPEN_FACTS_2026-12-18.vi.md). Chính sách công khai đã được viết lại dạng nháp ở `apps/web/src/content/legal/{vi,en}/privacy.md`, chưa công bố.

- **Nhà cung cấp AI** (theo `packages/agent-config/ai-provider-disclosure.json`): DeepSeek, Xiaomi, Anthropic, Google (Gemini), OpenAI; một số yêu cầu đi qua OpenRouter. Nilaza chưa đọc điều khoản dữ liệu của từng nhà, chưa biết nhà nào dùng dữ liệu cho mục đích riêng, và chưa biết nơi họ xử lý. Yêu cầu tới nhà cung cấp do **máy chủ Nilaza** gửi (không phải điện thoại); không có mã người dùng hay email trong yêu cầu (đọc mã năm bộ nối).
- **Mỗi tính năng AI gửi gì:** Trò chuyện Người dẫn và Oracle: tin nhắn, vài lượt gần nhất, tên gọi, mục tiêu, giọng, giờ hiện tại. Hội đồng: câu hỏi, các lượt gần nhất, mục tiêu, giọng (không tên gọi). Tarot: câu hỏi và các lá bài. Chiêm tinh «Đọc sâu»: các vị trí sao/nhà/góc chiếu đã tính sẵn và câu hỏi tùy chọn. Thần số học: các con số đã tính sẵn. Thông điệp hôm nay: tên gọi, mục tiêu, giọng, nhãn tâm trạng (không có tiêu đề hay chữ Nhật ký).
- **Ngày giờ nơi sinh:** không tính năng AI nào nhận ngày, giờ, nơi sinh, tọa độ hay múi giờ nguyên văn; hợp đồng Chiêm tinh AI cấm các trường này và kiểm cả câu hỏi tự do. Nhưng vị trí sao và nhà (tính từ ngày giờ nơi sinh) **có** được gửi, nên có thể gợi ra phần nào thông tin sinh. Hồ sơ sinh (ngày, giờ, nơi, múi giờ, mã đồng ý) được lưu trên máy chủ Nilaza khi đăng nhập.
- **Hàm thông điệp cung hoàng đạo** (`ai-daily-zodiac-pulse`, không gọi AI): ứng dụng gửi ngày giờ nơi sinh, múi giờ, tên gọi, mục tiêu, giọng và tiêu đề tối đa 5 mục Nhật ký tới máy chủ Nilaza; hàm chỉ ghi ngày, cung, mức đủ hồ sơ và số mục. Hàm không đòi đăng nhập.
- **Chuyển ra nước ngoài:** cơ sở dữ liệu và đăng nhập ở Supabase vùng Singapore (theo tài liệu bàn giao, chưa đọc cấu hình thật); các nhà cung cấp AI nêu trên, RevenueCat (quản lý đăng ký), Resend (thư đăng nhập), Expo (thông báo đẩy), Google (đăng nhập) đều là bên ngoài Việt Nam.
- **Lưu và xóa:** chưa đặt thời hạn tự xóa cho hồ sơ, Nhật ký, trò chuyện, bài đọc, sự kiện kỹ thuật (chỉ có hạn cho nhật ký AI mặc định 30 ngày, nhật ký thông báo thanh toán 90 ngày, bộ đếm biểu mẫu 1 ngày); trò chuyện Người dẫn/Hội đồng lưu dạng văn bản thường. Xóa tài khoản trong ứng dụng đang bị ẩn trong bản dựng (sẽ bật ở lô 1.1); có đường xóa qua email.
- **Điều chính sách nháp ghi «chưa xác nhận»:** ai trong đội mở được nội dung, nhà cung cấp AI giữ gì, bản sao lưu, nơi nhà cung cấp xử lý, bên xử lý còn giữ gì sau khi xóa.

## 2. Ba câu hỏi chính và các câu hỏi thêm

### Câu hỏi (a): email quảng cáo cho người có tài khoản

> **Với người dùng tại Việt Nam, Nilaza có được mặc định gửi email quảng cáo cho người đã có tài khoản, kèm cách từ chối rõ ràng, hay bắt buộc phải có đồng ý chủ động trước? Nếu phải có đồng ý chủ động, cần ghi nhận bằng chứng đồng ý như thế nào (nội dung lưu, thời hạn lưu, có phải giữ bằng chứng sau khi người dùng xóa tài khoản hay không)?**

Bối cảnh để luật sư cân nhắc:
- Chủ dự án muốn càng nhiều người nhận tin càng tốt, ai không muốn thì tự tắt. Nhóm đọc các nguồn và hiểu rằng ô đã đánh dấu sẵn hoặc điều khoản kiểu "đăng ký là đồng ý" có thể không được coi là đồng ý hợp lệ, nên thiết kế mặc định theo hướng hỏi Có/Không (câu hỏi (c)). Nếu luật sư xác nhận được phép mặc định kèm từ chối, đổi mặc định cho thị trường Việt Nam là một thay đổi cấu hình nhỏ.
- Hộp thư trong ứng dụng và email dịch vụ (xác nhận tài khoản, bảo mật, thay đổi điều khoản) nhóm xếp ngoài "email quảng cáo". Nilaza không gửi biên nhận thanh toán: Google Play gửi. Xin luật sư cho biết cách phân loại này có đúng không, và nội dung "bài học một phút" gửi qua email thuộc loại nào.
- Về ghi nhận: dự kiến lưu phiên bản câu chữ, thời điểm, kênh, nguồn, câu trả lời. Về rút lại đồng ý: nhóm đọc (bản chép lại luatvietnam.vn, chưa đối chiếu Công báo) Điều 5 khoản 2 Nghị định 356/2025: phải phản hồi yêu cầu trong 02 ngày làm việc và thực hiện trong 15 ngày. Việc "hủy có hiệu lực ngay" là lựa chọn thiết kế của nhóm, chặt hơn quy định, và chỉ được công bố khi cơ chế đã chạy và được kiểm chứng. Xin luật sư cho biết còn thiếu gì, và có phải lưu bằng chứng lâu hơn thời gian tài khoản tồn tại (kể cả mã băm email để không gửi lại cho người đã từ chối).

### Câu hỏi (b): sự kiện sử dụng có phải dữ liệu nhạy cảm

> **Theo Nghị định 356/2025, Điều 4, các sự kiện sử dụng của ứng dụng có bị coi là "dữ liệu cá nhân nhạy cảm" hay không? Sự kiện chỉ gồm tên sự kiện và giá trị rút gọn, không có nội dung người dùng viết. Chúng gắn với một mã cài đặt ngẫu nhiên và, sau khi đăng nhập, với tài khoản. Nếu có, cần đồng ý riêng, phân quyền truy cập, quy trình và biện pháp bảo mật nào? Nếu sự kiện chỉ gắn với mã cài đặt khi người dùng chưa đăng nhập, kết luận có khác không?**

Bối cảnh:
- Ba mục nhạy cảm nhóm đã đọc nguyên văn ở Điều 4: quan điểm tôn giáo, tín ngưỡng (điểm b); tình trạng sức khỏe (điểm d); dữ liệu tiết lộ đời sống tình dục (điểm e). Nhóm cũng thấy trong bản chép lại luatvietnam.vn (chưa đối chiếu Công báo) điểm l khoản 1 Điều 4: dữ liệu theo dõi hành vi, hoạt động sử dụng dịch vụ viễn thông, mạng xã hội, dịch vụ truyền thông trực tuyến và các dịch vụ khác trên không gian mạng. Xin luật sư cho biết sự kiện sử dụng của ứng dụng có thuộc điểm này không.
- Một số tính năng có tính chất tâm linh hoặc đời sống riêng, nên tên của một sự kiện (ví dụ "đã mở tính năng Tarot") có thể bị coi là suy ra được tín ngưỡng hay sức khỏe tinh thần. Nhóm muốn biết điều này có làm đổi kết luận không.
- Tên sự kiện dự kiến (theo `docs/contracts/analytics-events.json`): `app_open`, `onboarding_complete`, `feature_open`, `reading_complete`, `journal_entry_saved`, `paywall_view`, `notification_open`, `consent_answered`. Mọi sự kiện mang: tính năng (tarot, astrology, numerology, oracle, council, journal, book_quote, explore), mã màn hình, ngôn ngữ, phiên bản ứng dụng; một số sự kiện mang thêm đích bấm (target), biến thể (variant), câu trả lời Có/Không (answer) và phiên bản câu chữ đồng ý (copy_version).
- Trang đăng văn bản ghi Nghị định 392/2026/NĐ-CP là văn bản sửa đổi Nghị định 356/2025; nhóm chưa đọc. Xin luật sư áp dụng bản đang có hiệu lực.
- Việc gửi sự kiện từ ứng dụng bị **chặn** cho tới khi có câu trả lời này.

Câu hỏi thêm cho (b):
- **(b1)** Nội dung Nhật ký và trò chuyện có thuộc điểm c khoản 1 Điều 4 (thông tin về đời sống riêng tư, bí mật cá nhân) không? Nếu có, điều đó có làm đổi yêu cầu khi nhân viên Admin mở từng trường hợp (mục 1.4) không?
- **(b2)** Có được thu sự kiện trước khi người dùng đăng nhập không, và theo chế độ nào (không thu cho tới khi có thông báo; hay chỉ gắn mã cài đặt, giữ ngắn, không liên kết ngược về tài khoản)?

### Câu hỏi (c): câu hỏi Có/Không có phải đồng ý hợp lệ

> **Câu hỏi Có/Không dưới đây, hiện ở màn hình đăng ký và bắt buộc chọn một trong hai nút, có tạo ra đồng ý hợp lệ cho email quảng cáo theo luật Việt Nam không? Xin luật sư sửa câu chữ nếu cần (độ rõ về mục đích, tần suất, nhãn "[QC]", cách rút lại, việc chọn "Không" không ảnh hưởng quyền dùng ứng dụng).**

**Câu chữ đề xuất (bản nháp, chưa qua rà soát nội dung; {số} là con số chủ dự án sẽ điền):**

Tiếng Việt:

> **Bạn có muốn nhận email quảng cáo từ Nilaza không?**
> Nếu chọn "Có", Nilaza sẽ gửi tới email của bạn bài học một phút, nhịp tuần và tin về sản phẩm, tối đa {số} email mỗi tuần. Mỗi email có nhãn "[QC]" và nút hủy nhận chỉ một chạm; bạn cũng đổi ý được bất cứ lúc nào trong Cài đặt.
> Nếu chọn "Không", bạn vẫn dùng đầy đủ Nilaza. Email về tài khoản, bảo mật và thay đổi điều khoản vẫn được gửi.
>
> [ **Có, gửi email cho tôi** ]  [ **Không, đừng gửi** ]

Tiếng Anh:

> **Would you like promotional email from Nilaza?**
> If you choose "Yes", Nilaza will email you one-minute lessons, the weekly rhythm and product news, at most {number} emails a week. Each email carries the label "[QC]" and a one-tap unsubscribe button; you can also change your mind at any time in Settings.
> If you choose "No", you still get the full Nilaza experience. Emails about your account, security and changes to the terms are still sent.
>
> [ **Yes, email me** ]  [ **No, don't email me** ]

Chi tiết thiết kế của màn hỏi:
- Không có nút nào chọn sẵn; không đi tiếp được khi chưa chọn; hai nút có kích thước và độ nổi như nhau.
- Câu hỏi nằm riêng, không gộp với việc chấp nhận điều khoản dịch vụ.
- Mỗi câu trả lời lưu kèm phiên bản câu chữ (`copy_version`) và thời điểm; dữ liệu này dùng làm bằng chứng.
- Hỏi lại tối đa một lần ở thời điểm có giá trị, bằng cùng câu hỏi; người chọn "Không" có thể đổi sang "Có" trong Cài đặt.

Ba câu hỏi thêm cho (c):
- **(c1)** Bài học một phút, nhịp tuần và tin về sản phẩm nên là hai lựa chọn tách riêng (bài học/nhịp tuần; tin sản phẩm) hay gộp một câu như trên được?
- **(c2)** Sau khi người dùng chọn "Không", hỏi lại đúng một lần ở thời điểm họ vừa dùng xong một tính năng hữu ích có chấp nhận được không? Nếu không, nhóm bỏ việc hỏi lại.
- **(c3)** Chặn không cho đi tiếp cho tới khi chọn một trong hai nút có chấp nhận được không (chọn "Không" vẫn tạo được tài khoản)?

### Câu hỏi thêm 18/12/2026 (d)–(i): AI, ngày giờ nơi sinh, chuyển dữ liệu ra nước ngoài

Các câu dưới đây **thêm** vào (a)–(c), không thay thế. Dữ kiện ở mục 1.6.

- **(d) Chuyển dữ liệu cá nhân ra nước ngoài.** Nilaza lưu dữ liệu ở Singapore và gửi nội dung người dùng tới nhà cung cấp AI ở nước ngoài (và Resend, Expo, RevenueCat, Google). Theo luật Việt Nam hiện hành (nêu văn bản đang có hiệu lực, kể cả văn bản sửa đổi), Nilaza có phải lập hồ sơ đánh giá tác động chuyển dữ liệu, thông báo cho cơ quan nào, khi nào, và có cần sự đồng ý riêng của người dùng trước lần đầu dùng tính năng AI không? Những nghĩa vụ này khác nhau thế nào giữa Supabase (nơi lưu) và nhà cung cấp AI (nơi xử lý thoáng qua)?
- **(e) Ngày giờ nơi sinh và dữ liệu suy ra.** Ngày giờ nơi sinh là dữ liệu cá nhân cơ bản hay nhạy cảm? Vị trí sao, nhà và góc chiếu được tính từ chúng, và bị gửi cho AI mà không kèm ngày giờ nơi sinh nguyên văn, có còn là dữ liệu cá nhân (có thể suy ngược một phần, ví dụ hành tinh chậm gợi khoảng năm sinh) không? Việc gửi các giá trị suy ra này có cần cùng mức đồng ý và bảo vệ như gửi dữ liệu gốc không?
- **(f) Vai trò của nhà cung cấp AI.** Nhà cung cấp AI là «bên xử lý dữ liệu» thay Nilaza hay «bên thứ ba»? Nilaza cần hợp đồng hay điều khoản xử lý dữ liệu gì với họ, và cần xác minh điều gì (không dùng dữ liệu để huấn luyện, thời hạn giữ, nơi xử lý) trước khi mời người dùng thật? Nếu một nhà cung cấp chỉ có điều khoản chuẩn không thương lượng được, Nilaza vẫn dùng được không?
- **(g) Người dùng chưa đăng nhập.** Một số hàm nhận yêu cầu khi chưa đăng nhập (thông điệp cung hoàng đạo gửi ngày giờ nơi sinh, rút bài thử). Có cần thông báo hay đồng ý trước khi gửi không, và địa chỉ mạng trong nhật ký của nhà cung cấp hạ tầng có phải dữ liệu cá nhân cần nêu trong chính sách không?
- **(h) Nội dung trò chuyện, Nhật ký, câu hỏi Tarot gửi AI.** Nội dung này có thể nói về sức khỏe, tình cảm, tín ngưỡng. Có cần đồng ý riêng cho mục đích gửi AI (ngoài thông báo hiện có ở một số tính năng) không? Câu «Nilaza không gửi nội dung Nhật ký cho AI, chỉ gửi nhãn tâm trạng» có đủ rõ không?
- **(i) Cách viết «chưa xác nhận» và thời hạn lưu.** Bản nháp công khai ghi thẳng «Nilaza chưa xác nhận…» cho quyền xem của nhân viên, việc nhà cung cấp AI giữ dữ liệu, bản sao lưu. Viết như vậy có thỏa yêu cầu thông tin cho người dùng không, hay phải cam kết cụ thể trước khi mời người dùng thật? Lưu dữ liệu «cho tới khi người dùng xóa tài khoản», không đặt thời hạn tự xóa, có chấp nhận được không, nếu không thì mức tối thiểu là gì?

## 3. Điều nhóm đã đọc và chưa đọc

| Nội dung | Đã đọc | Chưa đọc hoặc chưa chắc |
|---|---|---|
| Nghị định 356/2025, Điều 4 (dữ liệu cá nhân nhạy cảm) | Nguyên văn điểm b (tôn giáo, tín ngưỡng), điểm d (sức khỏe), điểm e (đời sống tình dục) và yêu cầu phân quyền giới hạn truy cập | Điểm c (đời sống riêng tư, bí mật cá nhân), điểm h và điểm l (dữ liệu theo dõi hành vi, hoạt động sử dụng dịch vụ trên không gian mạng) chỉ thấy trong bản chép lại luatvietnam.vn, chưa đối chiếu Công báo |
| Nghị định 356/2025, Điều 5 khoản 2 | Bản chép lại luatvietnam.vn: phản hồi yêu cầu rút lại đồng ý trong 02 ngày làm việc, thực hiện trong 15 ngày | Chưa đối chiếu Công báo. Đây là quy định về thời hạn phản hồi và thực hiện, không phải quy tắc của Điều 6 |
| Nghị định 356/2025, Điều 6 khoản 2 và 3 (lưu bằng chứng đồng ý; cấm mặc định đồng ý) | Bản chép lại luatvietnam.vn | Chưa đối chiếu Công báo; nguyên văn chưa đọc |
| Nghị định 392/2026/NĐ-CP | Trang văn bản ghi đây là văn bản sửa đổi Nghị định 356/2025 | Nhóm chưa đọc |
| Luật Bảo vệ dữ liệu cá nhân 2025, Điều 9 | Qua các trang tóm tắt: đồng ý phải tự nguyện, biết rõ, theo từng mục đích; im lặng không phải đồng ý | Văn bản gốc chưa đọc, chưa kiểm chứng |
| Nghị định 91/2020 (thư rác): nhãn "[QC]", giới hạn số thư | Bản dịch tiếng Anh: chỉ gửi email quảng cáo khi người nhận đã đồng ý trước; có nhãn "[QC]", có cách từ chối; giới hạn số thư mỗi ngày | Điều khoản gốc và con số giới hạn chính xác chưa đọc, chưa kiểm chứng |
| Mức xử phạt | Một bài báo | Văn bản gốc chưa đọc, chưa kiểm chứng |

**Việc theo dõi (ngoài phạm vi tài liệu này):** tệp `GROWTH_READINESS_SUPPLEMENT` ghi quy tắc "2 ngày làm việc" như thể thuộc Điều 6; cần sửa thành Điều 5 khoản 2 (và ghi rõ là hạn phản hồi, thực hiện trong 15 ngày). Nhóm chưa sửa tệp đó trong đợt này.

## 4. Định dạng câu trả lời giúp nhóm làm việc nhanh

Với mỗi câu (a), (b), (c), xin luật sư trả lời theo khung:

1. **Kết luận một dòng:** Được / Không được / Được có điều kiện.
2. **Căn cứ:** số điều, khoản của văn bản đang có hiệu lực (nêu cả văn bản sửa đổi nếu có).
3. **Điều kiện kèm theo:** liệt kê từng điều kiện (ví dụ: phải có nhãn nào, lưu những gì, trong bao lâu).
4. **Câu chữ cần sửa:** với câu (c), đưa bản sửa hoàn chỉnh để nhóm dán vào ứng dụng.
5. **Mức chắc chắn:** chắc / còn tranh luận / cần hỏi cơ quan có thẩm quyền.
6. **Việc phải làm trước khi bật tính năng** (ví dụ: nghĩa vụ hồ sơ, thông báo, đánh giá tác động).
7. **Có thay đổi gì khi mở thị trường ngoài Việt Nam hay không** (chỉ cần ghi chú ngắn; chưa hỏi sâu lần này).

Nhóm cũng cần biết: luật sư có muốn đọc **bản nháp chính sách quyền riêng tư** đi kèm ([PRIVACY_DRAFT_2026-12.vi.md](PRIVACY_DRAFT_2026-12.vi.md)) và **thiết kế dữ liệu** ([CONSENT_EVENTS_DATA_DESIGN.vi.md](CONSENT_EVENTS_DATA_DESIGN.vi.md)) không. Cả hai chưa được công bố hay triển khai.

## 5. Tài liệu đính kèm

- `docs/legal/PRIVACY_DRAFT_2026-12.vi.md` và `.en.md`: các thay đổi đề xuất so với chính sách hiện hành.
- `docs/legal/CONSENT_EVENTS_DATA_DESIGN.vi.md`: bảng, thời hạn lưu, quyền truy cập, xóa dữ liệu.
- `docs/contracts/analytics-events.json`: danh sách tên sự kiện và thuộc tính cho phép.
- `apps/web/src/content/legal/vi/privacy.md` và `en/privacy.md`: bản chính sách công khai viết lại 18/12/2026 (nháp, chưa công bố; chờ luật sư).
- `docs/legal/PRIVACY_OPEN_FACTS_2026-12-18.vi.md`: danh sách điều chưa xác nhận.
- `docs/release/DATA_SAFETY_UPDATE_2026-12-18.vi.md`: đối chiếu khai An toàn dữ liệu với luồng dữ liệu thật.
