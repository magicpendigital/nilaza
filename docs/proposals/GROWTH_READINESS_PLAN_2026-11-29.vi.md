# Nilaza: marketing tự động, mở rộng "Người trong đời tôi", website và sẵn sàng cho 10.000 người dùng đầu tiên

Ngày: 29/11/2026. Trạng thái: **bản phân tích và phương án, chờ Owner chốt các quyết định ở mục 7.** Chưa có dòng mã, cài đặt hay dữ liệu nào bị thay đổi.

Hồ sơ preflight: [`docs/feature-plans/growth-readiness-plan-2026-11-29.json`](../feature-plans/growth-readiness-plan-2026-11-29.json).

Cách đọc: mục 0 là tóm tắt; mục 7 là những việc cần Owner quyết; mục 8 nói rõ cái gì đã kiểm chứng và cái gì chưa.

---

## 0. Tóm tắt

**Mục tiêu Owner đặt ra:** Nilaza chạy thật, ổn định cho 10.000 người dùng đầu tiên, trong đó 1.000 người dùng mỗi ngày.

| Vấn đề | Kết luận ngắn |
|---|---|
| 1. Marketing tự động trên Admin | Làm được và nên **tự xây trên nền đang có** (Supabase, kênh thông báo đẩy, bảng đồng ý nhận tin đã có sẵn). Hiện Admin chỉ có khu "Tăng trưởng" để đọc số tổng; **chưa có danh sách người dùng, chưa có chân dung khách hàng, chưa có máy gửi tự động**. Hai lỗ hổng nền phải lấp trước: app chưa hỏi người dùng có đồng ý nhận tin marketing không, và hành vi sử dụng app chưa được gửi về máy chủ. |
| 2. Mở rộng quan hệ (vợ chồng, gia đình, bạn bè, đồng nghiệp, đối tác) | **Có cơ hội thật, và một nửa đã nằm sẵn trong app.** "So với một người" của Bản đồ sao đã có 6 loại quan hệ và lưu được 20 người, nhưng phần chữ giống hệt nhau cho mọi loại, nên người dùng cảm nhận như chỉ dành cho người yêu. "Hợp số" của Bản đồ số thì chưa có loại quan hệ và không lưu ai. Đề xuất gom thành một khu "Người trong đời tôi". Lưu ý: chưa có số liệu công khai nào chứng minh tính năng này tăng giữ chân, nên phải đo. |
| 3. Website | Form báo "chưa sẵn sàng nhận email" vì **ba thứ chưa được bật** (khóa chống robot, hai biến lúc đóng gói web, và dịch vụ nhận đăng ký chưa được triển khai trên máy chủ Singapore). Sửa được ngay khi Owner duyệt. Thiết kế web đang lệch app ở nút bấm, màu nút chính, màu chữ và cỡ chữ. Web chưa có đường dẫn Google Play và chưa đo được ai cài app từ đâu. |
| Sẵn sàng 10.000 / 1.000 | **Chưa sẵn sàng.** Rủi ro lớn nhất không nằm ở tính năng mà ở vận hành: máy chủ còn ở gói miễn phí (không sao lưu, có thể tự tạm dừng), chưa có "cầu dao" chặn tổng chi phí AI, chưa có công cụ báo lỗi và chưa thử tải. |

**Một điều cần nói thẳng về con số 1.000:** 1.000 người dùng mỗi ngày trên 10.000 người đăng ký là 10% số đăng ký quay lại mỗi ngày. Số liệu ngành cho nhóm ứng dụng phong cách sống: sau 30 ngày chỉ còn khoảng 4,8% người dùng quay lại (mức giữa), và tỉ lệ dùng hằng ngày trên dùng hằng tháng ở mức giữa là 15%, nhóm 10% tốt nhất là 30%. Nghĩa là 1.000 người mỗi ngày chỉ đạt được khi Nilaza giữ chân ở **mức nhóm dẫn đầu**, hoặc khi số đăng ký lên khoảng 20.000 đến 30.000. Phương án này vì thế làm hai việc: (a) chuẩn bị máy chủ chịu được 1.000 người mỗi ngày ngay từ đầu, và (b) coi 1.000 là đích vươn tới, có mốc đo trung gian (mục 5.3).

**Thứ tự đề xuất:** nền vận hành thật → nhìn thấy khách hàng → gửi tự động cơ bản → thông minh hơn → bán hàng tự động. Chi tiết ở mục 6.

---

## 1. Hiện trạng (đọc từ mã và tài liệu trong repo ngày 29/11/2026)

### 1.1 Đã có

| Khu vực | Đang có gì |
|---|---|
| Admin | Khu "Tăng trưởng" (chỉ đọc) gồm 8 màn: 5 màn lấy từ bản chụp tĩnh trong repo, 3 màn đọc số tổng của danh sách chờ (không có thông tin cá nhân). Có sẵn quyền `notifications.dispatch` ("Gửi thông báo tới người dùng") nhưng chưa màn nào dùng. |
| Dữ liệu đồng ý nhận tin | Bảng danh sách chờ, nhật ký đồng ý, danh sách chặn gửi, bảng mã xác nhận email, bảng theo dõi lượt gửi: **đã có khung, chưa có gì ghi vào** ngoài phần danh sách chờ. |
| Thông báo đẩy | App có nút bật thông báo, đăng ký thiết bị với máy chủ (đang chạy). Dịch vụ gửi và dịch vụ nhận biên nhận đã viết xong nhưng **đang giữ, chưa triển khai**, và chỉ gửi được khi có người bấm tay, mỗi lần tối đa 100. |
| Email | Chỉ có email đăng nhập/xác thực (qua Resend). Không có email marketing nào. |
| Dữ liệu khách hàng trên máy chủ | Hồ sơ, gói thuê bao (RevenueCat), sổ Nil, lượt tạo nội dung AI và chi phí, sự kiện chia sẻ, phản hồi về AI, cài đặt thông báo, nhật ký. |
| Bộ khung "phòng marketing AI" | 5 gói mã, 12 gói nội dung nháp song ngữ, đã qua kiểm khung; Owner mới duyệt mức **chỉ soạn nháp**. |
| Website | 5 trang tính năng, 3 trang theo nhu cầu, trang so sánh cung Mặt Trời, 5 kiểu trang chia sẻ, link rút gọn, trung tâm trợ giúp, trang pháp lý. |
| So sánh hai người | Bản đồ sao: 6 loại quan hệ, lưu 20 người trên máy. Bản đồ số: so đường đời, không lưu. |

### 1.2 Chưa có

| Thiếu | Hệ quả |
|---|---|
| Danh sách người dùng trên Admin | Owner không xem được ai đang dùng, ai trả tiền, ai sắp rời đi. |
| Đồng ý nhận tin marketing cho tài khoản app | **Không được phép gửi tin quảng cáo cho người dùng app** dù có địa chỉ email. Chính sách quyền riêng tư hiện ghi rõ "không tự đăng ký marketing từ tài khoản ứng dụng". |
| Sự kiện sử dụng app gửi về máy chủ | Lượt mở app, màn đã xem, số ngày quay lại chỉ nằm trên điện thoại (80 sự kiện gần nhất). Số người dùng mỗi ngày hiện chỉ suy đoán được từ lượt gọi AI. Không tính được giữ chân ngày 1, 7, 30. |
| Bộ hẹn giờ và hàng đợi gửi | Không có gì chạy tự động: không lời chào, không nhắc quay lại, không nhắc gia hạn. |
| Xác nhận email hai bước, hủy nhận tin | Bắt buộc theo luật và theo quy định của Gmail trước khi gửi email hàng loạt. |
| Nguồn cài đặt | Web ghi mã nguồn vào link Play nhưng app chưa đọc; không biết chiến dịch nào mang về người dùng. |
| Công cụ báo lỗi, cảnh báo, thử tải | Sự cố chỉ biết khi người dùng phàn nàn. |

---

## 2. Vấn đề 1: bộ tính năng marketing tự động trên Admin

### 2.1 Năm nguyên tắc

1. **Dữ liệu khách hàng ở lại Supabase.** Nilaza giữ dữ liệu nhạy cảm (ngày giờ sinh, nhật ký, trò chuyện). Không đẩy hồ sơ sang một nền tảng marketing bên ngoài; chỉ dùng dịch vụ ngoài làm "người đưa thư" (Resend cho email, Expo cho thông báo đẩy).
2. **Đồng ý trước, gửi sau.** Mỗi kênh, mỗi mục đích một lần đồng ý riêng, không tick sẵn, hủy được bằng một lần chạm. Mọi lần đồng ý và hủy đều được ghi lại để chứng minh.
3. **Admin xem hành vi, không xem tâm sự.** Chân dung khách hàng chỉ có số đếm và mốc thời gian. Không bao giờ hiện nội dung nhật ký, trò chuyện, câu hỏi Tarot, ngày giờ sinh. Tin gửi đi cũng không chứa những thứ đó (quy tắc sẵn có của dự án).
4. **AI soạn, người duyệt.** Nội dung do AI nháp phải qua bước duyệt trước khi lên sóng; có công tắc dừng toàn bộ.
5. **Không bán hàng trên lúc yếu lòng.** Người vừa chạm tín hiệu an toàn (khủng hoảng) bị loại khỏi mọi chiến dịch bán hàng trong một khoảng thời gian. Không đếm ngược giả, không giảm giá giả, không dọa mất chuỗi ngày.

### 2.2 Mười hai phần của hệ thống

Owner nêu 7 phần bắt buộc; tôi đề xuất thêm 5 phần (đánh dấu **mới**) vì thiếu chúng thì 7 phần kia không chạy được hoặc không hợp pháp.

| # | Phần | Làm được gì trên Admin | Dựa trên cái đã có | Cần xây thêm |
|---|---|---|---|---|
| 1 | **Người dùng** | Danh sách toàn bộ tài khoản; tìm, lọc theo gói, ngôn ngữ, ngày đăng ký, lần hoạt động cuối, đã bật thông báo, đã đồng ý nhận tin, giai đoạn vòng đời. Email che một phần; mở đầy đủ cần quyền riêng và được ghi nhật ký. | Hồ sơ, tài khoản, gói thuê bao. | Quyền `users.read`, hàm đọc có phân trang, màn danh sách. |
| 2 | **Chân dung 360 độ** | Một trang cho mỗi người: nguồn đến (web, link chia sẻ, giới thiệu), giai đoạn vòng đời, gói và lịch sử thanh toán, số Nil, tính năng đã dùng theo dòng thời gian, chi phí AI để phục vụ, tin đã nhận và phản ứng, trạng thái đồng ý từng kênh, điểm số, phân khúc đang thuộc về, yêu cầu xóa dữ liệu. | Sổ Nil, lượt AI, chi phí, sự kiện chia sẻ, RevenueCat. | Bảng "đặc điểm khách hàng" tổng hợp mỗi đêm; màn chân dung. |
| 3 | **Sự kiện hành vi** *(mới)* | Từ điển sự kiện; xem luồng sự kiện đã ẩn danh; kiểm chất lượng dữ liệu. | Bản nháp từ điển sự kiện (20/09), bảng sự kiện máy chủ. | App gửi sự kiện theo lô về máy chủ (mở app, xem màn, hoàn tất một phiên, xem màn Premium…), không kèm nội dung. |
| 4 | **Phân khúc** | Tạo nhóm bằng điều kiện ("đăng ký 7 ngày, chưa rút lá nào", "hết Nil 2 lần trong tháng", "Premium sắp hết hạn"); xem trước số người; lưu lại dùng cho chiến dịch. | — | Bộ điều kiện, bảng thành viên nhóm làm mới mỗi đêm. |
| 5 | **Phân tích và chấm điểm** | Bốn điểm cho mỗi người (mục 2.3); phễu từ ghé web đến trả tiền; giữ chân theo đợt đăng ký; doanh thu và chi phí AI theo nhóm. | Tổng quan chi phí AI, tổng quan Owner. | Công thức điểm, bảng phễu, bảng giữ chân. |
| 6 | **Chiến dịch** | Tạo đợt gửi một lần hoặc hành trình nhiều bước; chọn nhóm, kênh, nội dung, giờ gửi; thử hai phiên bản; giữ lại nhóm đối chứng để biết hiệu quả thật; duyệt trước khi chạy; tạm dừng. | Màn "bản đồ chiến dịch" đang đọc mẫu. | Bảng chiến dịch, hành trình, lượt chạy. |
| 7 | **Kênh truyền thông** | Bật/tắt và theo dõi sức khỏe từng kênh: thông báo đẩy, hộp thư trong app, email; về sau Zalo. Giới hạn tần suất chung, giờ yên lặng, danh sách chặn. | Kênh đẩy và hộp thư trong app đã viết; Resend đã nối cho email xác thực. | Triển khai các dịch vụ đang giữ; tên miền gửi email marketing riêng; nhận phản hồi (mở, lỗi, khiếu nại). |
| 8 | **Nội dung** | Thư viện mẫu tin theo kênh, song ngữ; biến chỉ lấy từ danh sách an toàn (tên gọi, tên tính năng); AI soạn nháp; trạng thái nháp → đã rà → đã duyệt → đang chạy; lịch sử phiên bản; máy kiểm chữ cấm và nhãn quảng cáo. | 12 gói nội dung nháp, bộ khung phòng marketing AI, skill rà nội dung. | Bảng mẫu tin, màn soạn và duyệt, nối bộ kiểm chữ. |
| 9 | **Trigger tự động** | Quy tắc "khi xảy ra X, chờ Y, nếu Z thì gửi W" (mục 2.4). | — | Bộ hẹn giờ trong cơ sở dữ liệu, hàng đợi, dịch vụ gửi theo lô. |
| 10 | **Đồng ý và tuân thủ** *(mới)* | Sổ đồng ý theo người và kênh; danh sách hủy nhận; yêu cầu của người dùng (xem, sửa, xóa dữ liệu) kèm hạn xử lý; nhật ký ai trong đội đã xem hồ sơ nào. | Nhật ký đồng ý, danh sách chặn, xóa tài khoản. | Màn hỏi đồng ý trong app, trang hủy nhận tin, màn quản lý. |
| 11 | **Nguồn khách và giới thiệu** *(mới)* | Biết mỗi người đến từ đâu (chiến dịch, link chia sẻ, người giới thiệu); hiệu quả từng nguồn đến tận lúc trả tiền. | Mã UTM trên web, link rút gọn, quy tắc thưởng giới thiệu đã chốt 28/11. | App đọc mã nguồn cài đặt từ Google Play; nối vào chân dung. |
| 12 | **Bán hàng tự động** *(mới)* | Hành trình mời Premium sau khi người dùng đã nhận giá trị; cứu thanh toán lỗi; mời quay lại; thử nghiệm màn Premium; quà Nil hoặc ngày dùng thử thay cho giảm giá. | RevenueCat, chiến lược giá Nil. | Nối sự kiện RevenueCat vào trigger; màn thử nghiệm. |

### 2.3 Chấm điểm khách hàng

Giai đoạn đầu dùng **công thức đơn giản, giải thích được** (chưa cần máy học khi mới có vài nghìn người). Mỗi điểm 0 đến 100, tính lại mỗi đêm, Admin bấm vào xem được vì sao.

| Điểm | Trả lời câu hỏi | Tín hiệu |
|---|---|---|
| Gắn bó | Người này có đang dùng thật không? | Số ngày hoạt động trong 7 và 28 ngày, số tính năng khác nhau đã dùng, số "phiên có giá trị" mỗi tuần (thước đo chính mà kế hoạch marketing tháng 9 đã chọn: 2 phiên có giá trị mỗi tuần). |
| Sẵn sàng mua | Có nên mời Premium lúc này không? | Hết Nil, thử tính năng dành cho Premium, mở màn Premium, đọc hết một báo cáo dài. |
| Nguy cơ rời đi | Có đang nguội dần không? | Tần suất giảm so với chính họ tuần trước, tắt thông báo, phản hồi xấu về AI, hủy gia hạn. |
| Lan tỏa | Có hay giới thiệu không? | Lượt chia sẻ hoàn tất, người được mời đã cài, số người đã lưu trong "Người trong đời tôi". |

Giai đoạn vòng đời suy ra từ điểm: mới đăng ký → đã kích hoạt → dùng đều → người dùng mạnh → nguội dần → ngủ đông → đã rời. Với người trả tiền thêm: dùng thử → đang trả → sắp hết hạn → thanh toán lỗi → đã hủy.

Không dùng làm tín hiệu: nội dung trò chuyện, nhật ký, câu hỏi Tarot, tín hiệu khủng hoảng, và mọi suy đoán về sức khỏe, niềm tin hay hoàn cảnh riêng.

### 2.4 Mười hành trình tự động đầu tiên

| # | Khi nào chạy | Làm gì | Kênh |
|---|---|---|---|
| J1 | Đăng ký trên web | Email xác nhận; sau khi xác nhận gửi lời chào kèm link cài app | Email |
| J2 | Tạo tài khoản, sau 24 giờ chưa xong phần làm quen | Nhắc hoàn tất, nêu một việc cụ thể làm được trong 1 phút | Đẩy, email |
| J3 | 3 ngày chưa có phiên có giá trị nào | Gợi ý một tính năng theo mục tiêu họ đã chọn lúc làm quen | Đẩy, hộp thư |
| J4 | Người dùng tự bật nhịp hằng ngày | Lời nhắc buổi sáng với nội dung chung, không có gì riêng tư | Đẩy |
| J5 | Hết Nil lần thứ hai trong tháng | Giải thích Premium bằng thứ họ vừa dùng | Hộp thư, email |
| J6 | Mở màn Premium nhưng không mua, sau 48 giờ | Một lần nhắc, có lợi ích cụ thể; không lặp lại | Hộp thư |
| J7 | Thanh toán lỗi hoặc còn 3 ngày hết hạn (RevenueCat báo) | Nhắc cập nhật thanh toán; đây là tin giao dịch, không phải quảng cáo | Email, đẩy |
| J8 | Im lặng 7, 14, 30 ngày | Mời quay lại bằng thứ mới có trong app; sau 30 ngày thì dừng | Đẩy, email |
| J9 | Vừa chia sẻ xong | Mời rủ bạn, thưởng theo quy tắc 28/11 | Hộp thư |
| J10 | Ngày đặc biệt: sinh nhật, trăng mới, trăng tròn, đầu tháng số cá nhân | Nội dung theo dịp | Đẩy, hộp thư |

Giới hạn chung đề xuất: tối đa 1 thông báo đẩy marketing mỗi ngày và 2 email marketing mỗi tuần cho một người; không gửi từ 21:00 đến 8:00; tin gửi rải đều trong 30 đến 60 phút để không dồn tải (mục 5.2).

### 2.5 Kênh và chi phí

| Kênh | Tình trạng | Giới hạn và chi phí (nguồn công khai, đọc 29/11) | Ghi chú |
|---|---|---|---|
| Thông báo đẩy (Expo) | Đã viết, đang giữ | Miễn phí; 600 tin/giây; tỉ lệ người dùng Android cho phép thông báo đang giảm, khoảng 53% đến 67% tùy nguồn | Một nửa người dùng sẽ không nhận được, nên luôn cần kênh thứ hai. |
| Hộp thư trong app | Đang chạy | Không tốn phí | Kênh an toàn nhất: không cần quyền hệ điều hành, không bị coi là thư rác. |
| Email (Resend) | Chỉ có email xác thực | Gói miễn phí 3.000 thư/tháng và **100 thư/ngày**; gói 20 USD/tháng được 50.000 thư | 100 thư/ngày sẽ làm **hỏng luôn việc đăng ký** vào ngày có hơn 100 người tạo tài khoản bằng email. Phải nâng gói trước khi mở rộng. |
| Zalo | Chưa có | Cần tài khoản chính thức đã xác minh và mẫu tin được duyệt trước; tính phí theo tin (mức giá chưa xác minh) | Đề xuất để sau, khi ba kênh trên đã chạy ổn. |

### 2.6 Luật phải tuân thủ (không phải tư vấn pháp lý)

| Quy định | Yêu cầu chính | Hệ thống phải làm gì |
|---|---|---|
| Nghị định 91/2020 (chống tin rác) | Phải có đồng ý trước; tối đa 3 email quảng cáo cho một địa chỉ trong 24 giờ; tiêu đề bắt đầu bằng `[QC]` hoặc `[AD]`; cuối thư có thông tin người gửi và cách từ chối; dừng ngay khi bị từ chối; lưu bằng chứng ít nhất 1 năm | Máy kiểm tiêu đề, chân thư tự chèn, giới hạn tần suất cứng, sổ đồng ý. |
| Luật Bảo vệ dữ liệu cá nhân 2025 và Nghị định 356/2025 (hiệu lực 01/01/2026) | Quảng cáo cần đồng ý có nêu rõ nội dung, cách thức, tần suất; không tick sẵn, không gộp chung; doanh nghiệp phải chứng minh được; yêu cầu rút đồng ý và xóa dữ liệu có hạn xử lý; phạt tới 3 tỉ đồng | Màn hỏi đồng ý riêng trong app và trên web; sổ yêu cầu của người dùng kèm hạn; cập nhật chính sách quyền riêng tư. |
| Gmail và Yahoo | Xác thực tên miền gửi (SPF, DKIM, DMARC); hủy nhận bằng một lần bấm; tỉ lệ bị báo thư rác dưới 0,3% | Tên miền gửi riêng cho marketing, tách khỏi email đăng nhập, để sự cố marketing không làm hỏng email đăng nhập. |
| Google Play | Nội dung do AI tạo phải có cách báo cáo trong app; không được gây hiểu lầm về khả năng (gắn nhãn "giải trí" không miễn trừ) | Giữ định vị "soi chiếu, không tiên đoán" trong mọi mẫu tin; cập nhật mục An toàn dữ liệu khi bắt đầu thu sự kiện. |

Hai điểm cần luật sư xác nhận trước khi chạy thật: (a) dữ liệu trò chuyện và nhật ký mang tính soi chiếu có bị xếp vào nhóm "dữ liệu nhạy cảm" không; (b) nghĩa vụ hồ sơ khi dữ liệu nằm ở máy chủ nước ngoài (Singapore, Mỹ).

### 2.7 Tự xây hay mua

| Phương án | Chi phí ở mức 10.000 người | Ưu | Nhược |
|---|---|---|---|
| **Tự xây trên Supabase + Resend + Expo (đề xuất)** | Khoảng 45 USD/tháng (Supabase Pro 25, Resend 20, phần còn lại miễn phí) | Dữ liệu nhạy cảm không rời hệ thống; khớp với bảng và quyền đã có; Owner dùng một trang Admin duy nhất | Phải tự xây bộ điều kiện và màn hình; ít tính năng hơn lúc đầu |
| Mua Customer.io | Từ 145 USD/tháng | Có sẵn hành trình, thử A/B, báo cáo | Phải đẩy hồ sơ người dùng ra ngoài; vẫn phải xây đồng bộ và màn đồng ý; Owner dùng hai nơi |
| OneSignal (chỉ kênh đẩy) | Miễn phí đến 1.000 người dùng tháng, sau đó 19 USD + 0,012 USD/người | Nhanh | Chỉ giải quyết một kênh; thêm bộ thư viện vào app |

Đề xuất: tự xây. Cân nhắc lại khi vượt 50.000 người hoặc khi cần hành trình rất phức tạp.

### 2.8 Các lô của phần marketing

| Lô | Nội dung | Điều kiện để bắt đầu |
|---|---|---|
| M0 Nền | Màn hỏi đồng ý nhận tin trong app; app gửi sự kiện về máy chủ; bảng đặc điểm khách hàng; cập nhật chính sách quyền riêng tư và mục An toàn dữ liệu | Owner chốt Q3, Q4; duyệt SQL và thiết kế màn đồng ý |
| M1 Nhìn thấy khách hàng | Danh sách người dùng, chân dung 360, phễu và giữ chân | M0; Owner chốt Q2; prototype màn Admin được duyệt |
| M2 Gửi tự động cơ bản | Bộ hẹn giờ và hàng đợi; ba kênh; mẫu tin; xác nhận email hai bước; trang hủy nhận; trung tâm đồng ý; J1, J2, J3, J7, J8 | M1; Owner duyệt triển khai các dịch vụ đang giữ, tên miền gửi, gói Resend |
| M3 Thông minh hơn | Bộ tạo phân khúc; bốn điểm; chiến dịch có thử A/B và nhóm đối chứng; xưởng nội dung có AI nháp và duyệt | M2 chạy ổn ít nhất 2 tuần |
| M4 Bán hàng tự động | J5, J6, J9, J10; thử nghiệm màn Premium; nguồn khách và giới thiệu | M3; phần giá Nil P2 trở đi được Owner duyệt |
| M5 Mở rộng | Zalo; gợi ý nội dung theo từng người; dự đoán rời đi bằng mô hình | Có đủ dữ liệu vài nghìn người |

---

## 3. Vấn đề 2: mở rộng sang vợ chồng, gia đình, bạn bè, đồng nghiệp, đối tác

### 3.1 Thực tế trong app khác với cảm nhận

| Nơi | Thực tế |
|---|---|
| Bản đồ sao, "So với một người" | Đã có 6 loại: người yêu/bạn đời, người mình đang thích, bạn bè, người nhà, đồng nghiệp/đối tác, khác. Lưu được 20 người (chỉ trên điện thoại, sau khi đọc thẻ xin phép). **Nhưng chữ giống nhau cho mọi loại**; loại quan hệ chỉ là một nhãn để sắp xếp. |
| Bản đồ số, "Hợp số" | Không có loại quan hệ; tiêu đề là "Bạn và người ấy"; không lưu ai; so đường đời. |
| Web, trang so sánh | Chỉ so cung Mặt Trời. |
| Tarot | Có trải bài tình yêu; không có trải bài cho gia đình, bạn bè, công việc với một người cụ thể. |
| AI | Chưa tính năng AI nào nhận thông tin của người thứ hai. |

Vậy nhận định "chỉ tập trung vào người yêu" đúng về **cảm nhận** (vì chữ và tiêu đề), chưa đúng về **cấu trúc**. Điều này có lợi: phần lớn việc cần làm là nội dung và cách trình bày, không phải xây lại.

### 3.2 Có cơ hội không? Có, với ba điều kiện

**Lý do nên làm**

- **Đối thủ quốc tế đều đã mở rộng và kiếm tiền từ đúng chỗ này.** The Pattern có mục quan hệ cho bạn bè, người yêu, gia đình, đồng nghiệp và bán thêm chỗ lưu người (3, 10, 20 người). Co-Star cho thêm người không dùng app với giá 2,99 USD. CHANI cho lưu 100 bản đồ. Cổng trả tiền phổ biến nhất chính là "thêm một người bằng ngày sinh".
- **Hợp văn hóa Việt.** Xem tuổi làm ăn, xem tuổi vợ chồng, xem tuổi con cái là thói quen lâu đời; báo chí ghi nhận người trẻ dùng thần số và Tarot cho chuyện nghề nghiệp, doanh nghiệp tham khảo khi tuyển người và chọn ngày. Chưa thấy app Việt nào làm tốt phần đồng nghiệp và đối tác (chưa xác minh kỹ).
- **Nhiều người hơn thì nhiều lý do quay lại hơn.** Một người yêu là một câu chuyện; mẹ, sếp, bạn thân, đối tác là bốn câu chuyện khác, mỗi câu chuyện có ngày riêng của nó.
- **Chỗ trống để khác biệt:** các app lớn có "hôm nay của bạn với người ấy" cho cặp đôi và bạn bè; chưa thấy ai làm cho bố mẹ, anh chị em, đồng nghiệp, đối tác.

**Ba điều kiện**

1. **Phải đo, vì chưa có bằng chứng.** Không tìm thấy số liệu công khai nào cho biết tính năng quan hệ tăng giữ chân bao nhiêu. Co-Star có 30 triệu người đăng ký nhưng chỉ khoảng 450.000 người dùng thường xuyên ở Mỹ. Tính năng này là giả thuyết tốt, không phải bảo chứng.
2. **Không biến thành "hỏi Nilaza mọi quyết định".** Mong muốn "người dùng hỏi ý kiến Nilaza hằng ngày về mọi thứ" đi ngược định vị soi chiếu, dễ chạm chính sách chống gây hiểu lầm của Google Play, và các nghiên cứu năm 2025 cho thấy dùng trợ lý AI dày đặc đi kèm cảm giác cô đơn và lệ thuộc cao hơn. Nên đặt lời hứa là: **"mỗi ngày một góc nhìn để cư xử tốt hơn với người quan trọng của bạn"**. Vẫn là thói quen hằng ngày, nhưng bền và an toàn.
3. **Dữ liệu của người thứ ba là vùng nhạy cảm.** Người được so không hề đồng ý. Quy tắc Owner đã chốt: ngày sinh người khác chỉ nằm trên điện thoại, không lưu máy chủ, không gửi cho AI. Một vụ rò rỉ dữ liệu ngày sinh của 6 triệu người ở một app chiêm tinh khác cho thấy rủi ro là thật. Các giai đoạn B1 đến B3 dưới đây **giữ nguyên quy tắc đó**; chỉ B4 mới cần Owner quyết lại.

**Rủi ro riêng theo loại quan hệ**

| Loại | Rủi ro | Cách viết |
|---|---|---|
| Vợ chồng | Chạm chuyện hôn nhân, ly hôn, con cái (đang là từ cấm với AI Bản đồ số) | Nói về nhịp sống chung, cách nói chuyện, cách nghỉ ngơi; không phán về tương lai cuộc hôn nhân. |
| Bố mẹ, anh chị em | Dễ thành đổ lỗi hoặc khơi lại tổn thương | Nói về khác biệt thế hệ và cách mình mở lời; có lối dẫn sang hỗ trợ khi nội dung nặng. |
| Đồng nghiệp, sếp, đối tác | Dễ bị dùng để phán xét người khác, quyết định tuyển dụng, làm ăn | Chỉ nói "mình nên phối hợp thế nào", không kết luận người kia là người thế nào, không khuyên ký hay không ký. |
| Mọi loại | Chấm điểm, "hợp/khắc" | Giữ quy tắc hiện có: không điểm, không phần trăm, chỉ "điểm chung" và "chỗ còn căng". |

### 3.3 Đề xuất: khu "Người trong đời tôi"

Một nơi duy nhất để thêm người quan trọng, dùng chung cho Bản đồ sao và Bản đồ số, rồi mở dần sang Tarot.

| Giai đoạn | Nội dung | Dữ liệu người thứ ba | Gắn với lô đã có |
|---|---|---|---|
| **B1 Chữ riêng cho từng loại quan hệ** | Viết lại phần đọc của "So với một người" thành 6 giọng theo 6 loại; thêm chọn loại quan hệ cho "Hợp số"; đổi tiêu đề "Bạn và người ấy" theo loại | Trên máy | L4, L8 |
| **B2 Sổ người thân dùng chung** | Một danh sách người cho cả hai hệ; mỗi người một trang: so sao, so số, ghi chú riêng, ngày sinh nhật; nhắc sinh nhật bằng thông báo trên máy | Trên máy | L8 |
| **B3 "Hôm nay với…"** | Mỗi sáng một gợi ý ngắn cho một người đã lưu, tính ngay trên điện thoại từ bầu trời hôm nay và ngày số cá nhân; nội dung lấy từ thư viện viết sẵn, không gọi AI | Trên máy | Mới |
| **B4 Đọc sâu bằng AI** | Nilaza AI viết một bài đọc cho một mối quan hệ, chỉ nhận các vị trí đã tính, không nhận tên và ngày sinh | **Cần Owner quyết lại quy tắc 10** và cập nhật An toàn dữ liệu | Mới |
| **B5 Mời người ấy cùng xem** | Gửi link để người kia tự nhập và tự đồng ý; hai bên cùng xem. Đây cũng là vòng lan tỏa kéo người dùng mới | Người kia tự cấp | Chia sẻ, giới thiệu |
| **B6 Tarot cho các mối quan hệ** | Trải bài cho gia đình, bạn bè, công việc với một người; giữ quy tắc "không nói thay người kia nghĩ gì" | Không cần | Lô Tarot |

**Kiếm tiền:** theo chiến lược Nil đã có, bản miễn phí lưu khoảng 2 người, Premium khoảng 10 người; bài đọc sâu bằng AI (B4) tính Nil. Đây là cổng trả tiền tự nhiên nhất mà đối thủ đã chứng minh.

**Cách đo (cần lô M0 trước):** tỉ lệ người dùng lưu ít nhất 1 người; số người lưu trung bình; so giữ chân ngày 7 và ngày 30 giữa nhóm có từ 2 người trở lên và nhóm không có; tỉ lệ mở "Hôm nay với…"; số người được mời cài app. Nếu sau 4 tuần nhóm có lưu người không giữ chân tốt hơn rõ rệt thì dừng ở B3, không đầu tư B4.

Mọi giai đoạn có giao diện phải qua cổng thiết kế (prototype, hội đồng 5 chân dung khách hàng, Owner duyệt) và rà nội dung trước khi viết mã.

---

## 4. Vấn đề 3: website

### 4.1 Vì sao form báo "chưa sẵn sàng nhận email"

Form tự khóa khi thiếu một trong hai giá trị lúc đóng gói web, và phía máy chủ cũng chưa mở:

1. Chưa có khóa chống robot (Cloudflare Turnstile) dành cho tên miền thật.
2. Hai giá trị cấu hình không được đưa vào lúc đóng gói web (web được tải lên trực tiếp nên cài đặt trên bảng điều khiển Cloudflare không có tác dụng).
3. Dịch vụ nhận đăng ký chưa được triển khai trên máy chủ Singapore và chưa có hai bí mật đi kèm.

Đây là ba việc cần Owner duyệt và tự tay nhập khóa; phần mã đã sẵn. Sau đó còn thiếu email xác nhận và trang hủy nhận tin (lô M2) mới đủ điều kiện gửi email cho người đăng ký.

### 4.2 "Form đăng ký tài khoản" nên là gì

Hiện web chỉ có form **nhận tin**, không tạo tài khoản. Hai cách hiểu, và đề xuất làm theo hai chặng:

| Chặng | Khi nào | Form trên web | Đồng bộ với Admin |
|---|---|---|---|
| 1 | Từ bây giờ đến khi app công khai trên Google Play | Đăng ký nhận lời mời: email, mối quan tâm, đồng ý nhận tin (không tick sẵn), xác nhận qua email | Vào danh sách chờ, hiện trong phần Người dùng với nhãn "chưa có tài khoản", chạy hành trình J1 |
| 2 | Khi app công khai | **Tạo tài khoản thật** bằng Google hoặc email ngay trên web (cùng tài khoản với app), ô đồng ý nhận tin tách riêng; xong thì dẫn sang Google Play kèm mã nguồn | Tạo hồ sơ khách hàng ngay; tự nối với dòng danh sách chờ nếu trùng email; ghi nguồn đến |

Lợi ích của chặng 2: người dùng mở app là đã có tài khoản, và Nilaza biết họ đến từ chiến dịch nào. Chặng 2 phụ thuộc đăng nhập Google mà Owner đã chọn làm ngay (29/11).

### 4.3 Hệ thống nút kêu gọi hành động

"Thông minh" ở đây nghĩa là đúng người, đúng lúc, đúng thiết bị, không dùng mẹo ép buộc.

| Nguyên tắc | Cụ thể |
|---|---|
| Mỗi trang một hành động chính | Trước ra mắt: "Nhận lời mời dùng thử". Sau ra mắt: "Tải trên Google Play". Mọi nút khác là phụ. |
| Cho giá trị trước khi xin | Trang chủ có một trải nghiệm thử ngay (rút một lá, so hai cung) rồi mới mời cài app để xem đầy đủ. |
| Theo thiết bị | Android: mở Google Play. iPhone: "Báo tôi khi có bản iOS" (thu email kèm nhãn iOS). Máy tính: mã QR và "gửi link vào email của tôi". |
| Theo ngữ cảnh | Trang Tarot mời "Rút lá đầu tiên trong app" và mở thẳng tính năng Tarot sau khi cài; trang chia sẻ giữ đúng nội dung người kia vừa xem. |
| Thanh cố định trên điện thoại | Một nút chính luôn trong tầm ngón tay cái, ẩn khi đang ở form. |
| Niềm tin đặt cạnh nút | 18+, soi chiếu chứ không tiên đoán, xóa dữ liệu được, không bán dữ liệu. |
| Không mẹo | Không đếm ngược, không "chỉ còn 3 suất", không tick sẵn. |
| Đo được | Mỗi nút có tên sự kiện; mã chiến dịch đi theo người dùng từ web sang Google Play vào app và hiện trong chân dung 360. |

### 4.4 Đồng bộ thiết kế với app

| Lệch | Web hiện tại | App và bộ nhận diện |
|---|---|---|
| Nút và ô nhập | Bo góc 8px | Bo tròn hoàn toàn (Owner chốt 30/10) |
| Nút chính | Màu vàng | Màu xanh cổ vịt |
| Màu chữ | `#151416` | `#2A2525` |
| Khoảng cách chữ | Âm | Quy tắc thiết kế cấm khoảng cách chữ âm |
| Cỡ chữ | Co giãn kiểu tạp chí | Thang cố định |
| Hình ảnh | Ít ảnh chụp app thật | — |

Cách sửa gốc: web và app dùng chung một bộ giá trị thiết kế lấy từ Hệ thống thiết kế Nilaza (lô L1 đang làm), thay vì mỗi bên giữ một bản. Sổ thiết kế hiện ghi hệ thống thiết kế là "chưa có" và chưa có bản thiết kế web nào được duyệt, nên **phải có prototype web được Owner duyệt trước khi viết mã** (quy tắc 29/11).

### 4.5 Những việc để web "chạy thật"

| Việc | Tình trạng |
|---|---|
| Link Google Play | Đang để trống, điền khi app được duyệt |
| Dữ liệu cấu trúc ghi "iOS, Android" | Sai (chưa có iOS), cần sửa |
| Sơ đồ trang | Thiếu trang so sánh, các trang chia sẻ, trang xóa tài khoản |
| Đo lường | Chỉ đếm lượt xem; các sự kiện bấm nút đang rơi mất vì công cụ chưa được bật |
| Mở app từ link | Chưa có tệp xác minh liên kết ứng dụng; link web chưa mở thẳng app |
| Nguồn cài đặt | Web đã ghi, app chưa đọc |
| Trang pháp lý | Cần cập nhật khi thêm đồng ý nhận tin và thu sự kiện |
| Giới hạn chống lạm dụng form | Chưa giới hạn theo địa chỉ mạng |
| Tên miền | Đang là `nilaza.magicpendigital.com` trên dự án có chữ "staging"; cần Owner chốt tên miền chính thức |

### 4.6 Các lô của phần web

| Lô | Nội dung |
|---|---|
| W0 | Bật form (ba việc ở 4.1), sửa dữ liệu cấu trúc và sơ đồ trang, bật đo sự kiện |
| W1 | Prototype thiết kế lại (trang chủ, một trang tính năng, form, thanh nút trên điện thoại), hội đồng khách hàng, Owner duyệt |
| W2 | Viết mã theo prototype với bộ giá trị thiết kế dùng chung; hệ thống nút theo 4.3 |
| W3 | Khi app công khai: tài khoản thật trên web, link Play, nguồn cài đặt, mở app từ link |

---

## 5. Sẵn sàng cho 10.000 người dùng, 1.000 người mỗi ngày

### 5.1 Ước lượng tải (ước tính từ việc đọc mã, chưa đo)

| Hạng mục | Ở 1.000 người mỗi ngày | So với giới hạn |
|---|---|---|
| Lượt gọi dịch vụ máy chủ | 15 đến 25 lượt mỗi người mỗi ngày, tức 450.000 đến 750.000 lượt mỗi tháng | Gói miễn phí: 500.000. Gói Pro: 2.000.000. **Gói miễn phí không đủ.** |
| Dung lượng cơ sở dữ liệu | Bảng sự kiện và vết AI lớn dần không giới hạn | Gói miễn phí: 500 MB. Gói Pro: 8 GB. Cần quy tắc dọn dữ liệu cũ. |
| Chi phí AI | Trần mỗi lượt là 0,02 USD. Nếu mỗi người 3 lượt AI mỗi ngày thì tệ nhất 60 USD/ngày | Thực tế thấp hơn nhiều nhưng **chưa có trần tổng**; một lỗi lặp hoặc một đợt lạm dụng có thể đốt tiền không ai hay. |
| Email đăng nhập | 10.000 tài khoản, mỗi tài khoản đăng ký bằng email cần ít nhất một thư | Gói miễn phí 100 thư/ngày. |
| Thông báo đẩy | 1.000 tin mỗi sáng | Thừa sức, nhưng 1.000 người cùng mở app trong vài phút là đỉnh tải; cần gửi rải. |

### 5.2 Việc phải làm, xếp theo mức độ

**Bắt buộc trước khi mời người dùng thật**

| # | Việc | Vì sao |
|---|---|---|
| D1 | Nâng Supabase lên gói Pro (khoảng 25 USD/tháng) | Có sao lưu hằng ngày, không tự tạm dừng, đủ lượt gọi và dung lượng. Việc này đã nằm trong danh sách chờ Owner từ trước. |
| D2 | Cầu dao tổng chi phí AI theo ngày và theo tháng, kèm cảnh báo | Phần mã đặt chỗ ngân sách đã viết nhưng chưa tính năng nào dùng; hiện chỉ có trần theo người và theo lượt. |
| D3 | Đếm hạn mức chính xác khi nhiều yêu cầu đến cùng lúc | Mã hiện ghi rõ hai yêu cầu đồng thời có thể cùng lọt qua. Ở quy mô nhỏ vô hại, ở 1.000 người là thất thoát Nil và tiền AI. |
| D4 | Công cụ báo lỗi cho app và máy chủ, kiểm tra hệ thống còn sống, bản tin sức khỏe hằng ngày cho Owner | Hiện không có gì báo khi hệ thống hỏng. |
| D5 | Nâng gói email | Tránh hỏng đăng ký (mục 2.5). |
| D6 | Quy trình sự cố và hỗ trợ: hộp thư hỗ trợ, ai làm gì khi hệ thống ngừng, cách tắt nhanh một tính năng, hạn xử lý yêu cầu xóa dữ liệu | "Chạy thật" nghĩa là có người chịu trách nhiệm khi có chuyện. |

**Nên làm trước khi vượt vài trăm người mỗi ngày**

| # | Việc | Vì sao |
|---|---|---|
| D7 | Nội dung hằng ngày dùng chung: nhịp cung hoàng đạo tạo 12 bản mỗi ngày cho 12 cung, không tạo riêng cho từng người | Giảm mạnh lượt gọi AI, nhanh hơn, rẻ hơn. |
| D8 | Giảm đọc lặp ở mỗi lượt AI (công tắc tính năng, bảng định tuyến mô hình) | Mỗi lượt AI đang đọc lại cấu hình từ cơ sở dữ liệu. |
| D9 | Chỉ mục còn thiếu, quy tắc dọn sự kiện và vết AI cũ, tách sổ hạn mức khỏi dữ liệu phân tích | Giữ cơ sở dữ liệu nhanh và nhỏ. |
| D10 | Thử tải ở mức gấp đôi mục tiêu trên một môi trường riêng, và diễn tập khôi phục từ bản sao lưu | Chỉ thử tải mới biết điểm nghẽn thật. Không thử trên máy chủ đang phục vụ người dùng. |
| D11 | Gửi thông báo theo lô có hẹn giờ và rải đều | Dịch vụ gửi hiện chỉ xử lý 100 tin mỗi lần và phải bấm tay. |

**Điều kiện từ Google Play:** thử nghiệm kín với ít nhất 12 người trong 14 ngày là yêu cầu của Google trước khi lên công khai; không bỏ qua được. "Không còn thử nghiệm" vì vậy có nghĩa: hoàn tất thử nghiệm kín, lên kênh công khai, và phía Nilaza gỡ mọi thứ còn mang tính tạm (dịch vụ đang giữ, gói miễn phí, nhãn thử).

### 5.3 Mốc đo trên đường tới 1.000 người mỗi ngày

| Mốc | Người đăng ký | Người dùng mỗi ngày | Điều kiện đi tiếp |
|---|---|---|---|
| 1 | 500 | 50 | Không sự cố nghiêm trọng trong 2 tuần; giữ chân ngày 7 từ 10% trở lên; chi phí AI trên doanh thu trong ngưỡng chiến lược Nil |
| 2 | 2.000 | 200 đến 300 | Phễu đo được từ web đến trả tiền; ba hành trình tự động đầu chạy ổn |
| 3 | 10.000 | 600 đến 1.000 | Giữ chân ngày 30 từ 8% trở lên; tỉ lệ dùng hằng ngày trên hằng tháng từ 25% trở lên |

Nếu ở mốc 2 tỉ lệ quay lại hằng ngày dưới 10% số đăng ký thì ưu tiên sửa sản phẩm (thói quen hằng ngày, "Người trong đời tôi") trước khi chi thêm tiền kéo người dùng mới.

### 5.4 Chi phí vận hành hằng tháng dự kiến (chưa gồm AI)

| Khoản | USD/tháng |
|---|---|
| Supabase Pro | 25 |
| Resend (email đăng nhập và marketing gửi qua hàng đợi riêng) | 20 |
| Cloudflare Pages, Expo push | 0 |
| Công cụ báo lỗi | 0 ở gói miễn phí; gói trả phí tùy công cụ (chưa tra giá) |
| **Cộng** | **từ khoảng 45** |

Chi phí AI là khoản lớn nhất và phụ thuộc cách dùng; sẽ có số thật sau mốc 1.

---

## 6. Lộ trình gộp

| Sóng | Mục tiêu | Marketing | Quan hệ | Web | Vận hành |
|---|---|---|---|---|---|
| **0 Nền vận hành thật** | Dám mời người lạ dùng | M0 | — | W0 | D1 đến D6 |
| **1 Nhìn thấy khách hàng** | Owner mở Admin là biết ai đang dùng, ai sắp rời | M1 | B1 | W1 | D7, D8 |
| **2 Gửi tự động cơ bản** | Lời chào, nhắc quay lại, cứu thanh toán tự chạy | M2 | B2 | W2 | D9, D11 |
| **3 Thông minh hơn** | Đúng người, đúng lúc; biết chiến dịch nào hiệu quả thật | M3 | B3 | W3 | D10 |
| **4 Bán hàng tự động và mở rộng** | Doanh thu tăng mà không cần thao tác tay | M4, M5 | B4, B5, B6 (nếu số liệu B1 đến B3 tốt) | — | Rà lại theo số thật |

Sóng 0 gần như toàn việc cần Owner duyệt từng cái (gói dịch vụ, SQL, triển khai, khóa). Mỗi lô có giao diện đều phải qua cổng thiết kế trước khi viết mã. Mỗi lô vào `main` bằng một PR nhỏ và một lần Owner duyệt.

**Không làm trong phương án này:** gửi SMS; mua danh sách email; quảng cáo trả tiền; máy học dự đoán khi chưa đủ dữ liệu; đưa dữ liệu người thứ ba lên máy chủ; mọi hình thức chấm điểm "hợp/khắc".

---

## 7. Những việc cần Owner quyết (mỗi mục một quyết định)

**Owner đã trả lời cả 13 mục ngày 29/11/2026.** Cột cuối ghi nguyên ý Owner. Ba mục có dấu ◆ khác với đề xuất ban đầu và được phân tích trong [bản bổ sung](GROWTH_READINESS_SUPPLEMENT_2026-11-29.vi.md): Q5 làm thay đổi Sóng 0 và mục 5; Q2 còn một điểm cần Owner nói rõ phạm vi; Q3 chưa thực hiện đúng như câu trả lời vì vướng luật, chờ luật sư theo Q13.

**Cần sớm để bắt đầu Sóng 0**

| # | Câu hỏi | Đề xuất ban đầu | Owner trả lời 29/11 |
|---|---|---|---|
| Q1 | Marketing tự động: tự xây trên Supabase hay mua nền tảng ngoài? | Tự xây (mục 2.7) | **Tự xây** |
| Q2 ◆ | Admin được xem người dùng tới mức nào? | Danh sách và chân dung không có nội dung riêng tư; email che một phần; mở đầy đủ cần quyền riêng và ghi nhật ký | **Xem đầy đủ nội dung.** Còn chờ Owner nói rõ có gồm chữ trong Nhật ký, trò chuyện, câu hỏi Tarot hay không (bản bổ sung, mục H2) |
| Q3 ◆ | Thêm màn hỏi đồng ý nhận tin marketing trong app và sửa chính sách quyền riêng tư? | Có; không tick sẵn; hỏi sau khi người dùng đã có trải nghiệm đầu tiên | **Có; tick sẵn, hoặc ghi chú rằng đăng ký tài khoản là đồng ý nhận tin, hủy được trong cài đặt.** Chưa làm đúng như vậy: vướng quy định về đồng ý; phương án thay thế và việc hỏi luật sư ở bản bổ sung, mục H3 |
| Q4 | Cho app gửi sự kiện sử dụng (không kèm nội dung) về máy chủ, và khai báo trong mục An toàn dữ liệu của Google Play? | Có; đây là điều kiện để đo giữ chân và chạy trigger | **Đồng ý theo đề xuất** |
| Q5 ◆ | Nâng Supabase lên gói Pro? | Có, trước khi mời người dùng thật | **Chưa. Dùng gói miễn phí tới khi có 100 người dùng đầu tiên.** Điều kiện bù trừ và mốc nâng gói ở bản bổ sung, phần E |
| Q6 | Bật form trên web ngay (tạo khóa chống robot, triển khai dịch vụ nhận đăng ký)? | Có; là việc nhỏ nhất mang lại kết quả thấy ngay | **Có** |
| Q7 | Dùng một công cụ báo lỗi của bên thứ ba cho app và máy chủ? | Có; chọn công cụ ở bước lập kế hoạch D4 | **Đồng ý theo đề xuất** |

**Có thể quyết sau khi đọc kỹ**

| # | Câu hỏi | Đề xuất ban đầu | Owner trả lời 29/11 |
|---|---|---|---|
| Q8 | Form web: nhận tin trước, tài khoản thật khi app công khai; hay tài khoản thật ngay? | Hai chặng (mục 4.2) | **Theo đề xuất** |
| Q9 | Đồng ý hướng "Người trong đời tôi" với B1 đến B3 giữ dữ liệu trên máy? | Có; B4 (AI) quyết sau khi có số liệu | **Theo đề xuất** |
| Q10 | Coi 1.000 người mỗi ngày là đích vươn tới, đo theo ba mốc ở 5.3? | Có | **Có** |
| Q11 | Tên miền chính thức của web và tên miền gửi email marketing? | Owner chọn; nên tách tên miền gửi marketing khỏi tên miền email đăng nhập | **`nilaza.magicpendigital.com` là tên miền chính thức; dùng tên miền này cho email marketing** |
| Q12 | Kênh Zalo? | Để sau Sóng 3 | **Đồng ý. Tầm nhìn là toàn cầu; Việt Nam chỉ là thị trường đầu tiên** |
| Q13 | Nhờ luật sư xác nhận hai điểm ở mục 2.6 trước khi gửi email marketing thật? | Có | **Đồng ý** |

Các quyết định này **không** thay cho duyệt riêng từng lần về SQL, triển khai dịch vụ, bí mật, cài đặt nền tảng và phát hành.

---

## 8. Đã kiểm chứng và chưa kiểm chứng

**Đã kiểm chứng bằng cách đọc mã và tài liệu trong repo (29/11/2026)**

- Nguyên nhân form web bị khóa: điều kiện bật form trong `apps/web/src/lib/waitlistConfig.ts`.
- Bản đồ sao đã có 6 loại quan hệ (`packages/content/data/astrology-synastry.json`) và phần chữ không đổi theo loại.
- App có gọi đăng ký thiết bị nhận thông báo khi người dùng bật (`apps/mobile/App.tsx`, hàm `enablePushNotifications`).
- Đếm hạn mức theo ngày không chặn được hai yêu cầu đồng thời (ghi chú trong `supabase/functions/_shared/daily-attempts.ts`).
- Phần mã đặt chỗ ngân sách AI chỉ được một tệp dùng chung gọi tới, không thấy tính năng nào dùng.
- Chính sách quyền riêng tư ghi "không tự đăng ký marketing từ tài khoản ứng dụng".
- Hồ sơ preflight hợp lệ và ba bộ kiểm quy trình đi kèm đều qua. Riêng bước so bộ skill cài trên máy báo lệch: bản `nilaza-ux-design-gate` trên máy mới hơn bản trong `main` (đến từ nhánh L1 đang chờ duyệt), tôi không ghi đè.

**Chưa kiểm chứng**

- Chưa xem bảng điều khiển thật của Supabase, Cloudflare, Resend, Google Play: gói đang dùng, số người dùng thật, mức dùng thật đều lấy từ tài liệu trong repo.
- Chưa chạy thử tải; mọi con số ở mục 5.1 là ước tính.
- Phần lớn mô tả về Admin, dữ liệu, web và tính năng quan hệ đến từ báo cáo khảo sát của các agent phụ; tôi đã soát lại các kết luận quan trọng nhất và sửa hai chỗ sai, nhưng chưa soát từng dòng.
- Số liệu thị trường và đối thủ là nguồn công khai, có cái đã cũ (khảo sát YouGov là năm 2017). Không tìm thấy số liệu về hiệu quả giữ chân của tính năng quan hệ.
- Nội dung pháp lý đọc từ bản dịch và bài tóm tắt, không phải tư vấn pháp lý. Dự thảo thay thế Nghị định 91/2020 chưa rõ tình trạng. Giá tin Zalo chưa xác minh.
- Chưa có prototype, chưa chạy hội đồng khách hàng cho bất kỳ màn hình nào trong phương án này.

---

## 9. Nguồn bên ngoài (đọc ngày 29/11/2026)

**Nền tảng và giá**

- Supabase, bảng giá và giới hạn: https://supabase.com/pricing.md
- Supabase, hẹn giờ gọi dịch vụ: https://supabase.com/docs/guides/functions/schedule-functions
- Supabase, xử lý việc lớn bằng hàng đợi: https://supabase.com/blog/processing-large-jobs-with-edge-functions
- Supabase, giới hạn email xác thực: https://supabase.com/docs/guides/auth/rate-limits
- Expo, gửi thông báo đẩy: https://docs.expo.dev/push-notifications/sending-notifications/ và https://docs.expo.dev/push-notifications/faq/
- Resend, bảng giá: https://resend.com/pricing.md
- Cloudflare Pages, giới hạn: https://developers.cloudflare.com/pages/platform/limits/
- OpenRouter, giới hạn: https://openrouter.ai/docs/api-reference/limits
- Customer.io: https://customer.io/pricing.md · OneSignal: https://onesignal.com/pricing · Loops: https://loops.so/pricing · PostHog: https://posthog.com/workflows/pricing
- Zalo, mẫu tin: https://www.infobip.com/docs/zalo/message-templates

**Quy định**

- Nghị định 91/2020/NĐ-CP: https://english.luatvietnam.vn/decree-no-91-2020-nd-cp-dated-august-14-2020-of-the-government-on-fighting-against-spam-text-messages-spam-emails-and-spam-calls-189003-doc1.html
- Nghị định 356/2025/NĐ-CP (tóm tắt của EY): https://www.ey.com/vi_vn/technical/tax/tax-and-law-updates/nghi-dinh-so-356-2025-nd-cp-quy-dinh-chi-tiet-mot-so-dieu-va-bien-phap-thi-hanh-luat-bao-ve-du-lieu-ca-nhan
- Dữ liệu cá nhân trong quảng cáo: https://luatvietnam.vn/linh-vuc-khac/su-dung-du-lieu-ca-nhan-trong-kinh-doanh-dich-vu-quang-cao-883-103715-article.html
- Phân loại dữ liệu cá nhân (nguồn thứ cấp): https://ketoananpha.vn/du-lieu-ca-nhan-la-gi.html
- Gmail, yêu cầu với người gửi: https://support.google.com/a/answer/81126 và https://support.google.com/a/answer/14229414
- Yahoo, yêu cầu với người gửi: https://senders.yahooinc.com/best-practices/
- Google Play, nội dung do AI tạo: https://support.google.com/googleplay/android-developer/answer/13985936
- Google Play, hành vi gây hiểu lầm: https://support.google.com/googleplay/android-developer/answer/9888077

**Thị trường, đối thủ, giữ chân**

- Chỉ số giữ chân và tỉ lệ dùng hằng ngày: https://mwm.ai/guides/how-to-improve-app-retention và https://mwm.ai/glossary/dau-mau
- Xu hướng app thuê bao 2026 (RevenueCat): https://www.revenuecat.com/blog/growth/subscription-app-trends-benchmarks-2026
- Tỉ lệ cho phép thông báo đẩy (Airship): https://www.airship.com/mobile-app-push-notification-benchmarks-for-2026/
- Co-Star, số người đăng ký: https://www.statista.com/statistics/1451873/costar-registered-users/
- Co-Star Eros: https://www.bustle.com/life/how-to-use-eros-co-star-astrological-compatibility
- Co-Star và Google Play năm 2020: https://www.dazeddigital.com/science-tech/article/47832/1/negging-astrology-app-co-star-accuses-google-of-anti-astrology-prejudice
- Hint: https://www.hellomagazine.com/news/440072/astrology-app-hint-compatibility-test
- Trang cửa hàng của Co-Star, The Pattern, CHANI, Nebula: https://apps.apple.com/us/app/id1264782561 · https://apps.apple.com/us/app/id1071085727 · https://apps.apple.com/us/app/-/id1532791252 · https://apps.apple.com/app/id1459969523
- Quyền riêng tư của app chiêm tinh: https://surfshark.com/research/chart/astrology-apps-privacy
- Nghiên cứu về dùng trợ lý AI và cô đơn: https://www.media.mit.edu/articles/openai-study-finds-links-between-chatgpt-use-and-loneliness/
- Việt Nam: https://yougov.com/articles/19426-horoscope-and-behaviour-change · https://news.tuoitre.vn/in-vietnam-young-people-turn-to-fortune-telling-for-career-decisions-10380758.htm · https://www.aljazeera.com/economy/2022/1/19/for-vietnams-businesses-a-good-fortune-teller-is-an-investment · https://www.sggp.org.vn/boi-toan-va-gen-z-post786053.html · https://fptshop.com.vn/tin-tuc/for-gamers/app-xem-tu-vi-206364
