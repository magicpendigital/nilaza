# Nilaza: bản bổ sung cho phương án tăng trưởng

**Ngày:** 29/11/2026 · **Trạng thái:** tài liệu phân tích, chưa đổi mã, chưa đổi cài đặt nào · **Đi kèm:** [phương án chính](GROWTH_READINESS_PLAN_2026-11-29.vi.md)

Bản này trả lời bốn việc Owner nêu sau khi đọc phương án chính:

- **Phần E.** So Supabase với Cloudflare; gói miễn phí có chở được 100 người dùng đầu tiên không; các nâng cấp mới có buộc phải nâng gói không.
- **Phần F.** Giúp người dùng hỏi đúng nơi và đọc đúng tầm nhìn thời gian của từng công cụ (ví dụ giai đoạn đỉnh cao trong Bản đồ số).
- **Phần G.** Dùng tri thức cổ để hiểu những lần "lòng mình đổi chiều"; có thuyết nào và có dữ liệu nào không.
- **Phần H.** Ghi nhận 13 câu trả lời của Owner, hai điểm còn phải nói rõ, và lộ trình sau điều chỉnh.

Mỗi phần ghi rõ cái gì **đã kiểm chứng** và cái gì **chưa**. Nội dung pháp lý không phải tư vấn pháp lý.

---

## 0. Tóm tắt

1. **Supabase và Cloudflare không phải hai lựa chọn thay nhau; mỗi bên mạnh một vùng.** Supabase là phần lõi: tài khoản, cơ sở dữ liệu, quyền truy cập từng dòng dữ liệu. Cloudflare là lớp ngoài: phân phối trang web toàn cầu, chống robot, chạy mã nhẹ ở gần người dùng, lưu tệp. Nilaza đang dùng đúng kiểu phối hợp này và nên giữ.
2. **Chuyển Nilaza từ Supabase sang Cloudflare là viết lại phần máy chủ**, không phải đổi nhà cung cấp: 64 tệp thay đổi cơ sở dữ liệu, 96 quy tắc quyền truy cập, 35 dịch vụ máy chủ, toàn bộ phần đăng nhập. Không có lợi ích nào ở quy mô này đủ bù.
3. **Gói miễn phí của Supabase chở được 100 người dùng đầu tiên, và không lô nâng cấp nào trong phương án buộc phải nâng gói.** Ba thành phần cần cho marketing tự động (hẹn giờ, gọi dịch vụ, hàng đợi) đều có sẵn trên dự án Nilaza, chỉ chưa bật.
4. **Cái giá của gói miễn phí không nằm ở sức chứa mà ở độ an toàn:** không có sao lưu tự động, dự án bị tạm dừng nếu ít hoạt động trong 7 ngày, không có hỗ trợ. Tôi đề nghị một điều kiện bắt buộc để ở lại gói miễn phí: **Nilaza tự sao lưu định kỳ ra nơi khác trước khi mời người dùng thật.**
5. **Nâng gói khi chạm mốc nào đến trước:** 100 tài khoản; giao dịch trả tiền thật đầu tiên; cơ sở dữ liệu hoặc lượt gọi chạm 70% hạn mức; cần tính năng chạy lâu hơn 150 giây.
6. **Một phát hiện đáng cân nhắc:** tổ chức MagicpenDigital trên Supabase đang ở gói Pro với một dự án khác. Nếu chuyển dự án Nilaza vào tổ chức đó, Nilaza có sao lưu hằng ngày và không bị tạm dừng với khoảng 10 USD/tháng thay vì 25. Đây là việc của Owner trên bảng điều khiển; tôi chưa đụng tới.
7. **Về "hiểu mình": nhận định của Owner đúng hướng, cần chỉnh một điểm.** Tầm nhìn thời gian thuộc về từng *lớp nội dung* chứ không thuộc cả trường phái: Thần số học vừa có số ngày (hôm nay) vừa có giai đoạn đỉnh cao (nhiều năm). Vì vậy đề xuất gắn nhãn tầng thời gian cho từng khối nội dung, rồi xây bốn thứ trên nền đó: **bản đồ tầng thời gian, "hỏi đúng nơi", chú thích ngay trên kết quả, và "hẹn nhìn lại".** Phần "hỏi đúng nơi" không cần xây cửa mới: app đã có "Hỏi Nilaza", chỉ thiếu đích tới Bản đồ số và chưa xét tầm thời gian của câu hỏi.
8. **Không nên bảo người dùng "hãy kiên nhẫn, rồi sẽ đúng".** Câu đó biến một lời soi chiếu thành một lời tiên đoán không thể sai, trái với nguyên tắc "soi chiếu, không tiên đoán" của Nilaza. Cách trung thực hơn và giữ chân tốt hơn: nói rõ đây là chủ đề nền của một chặng nhiều năm, mời người dùng ghi lại điều họ thấy lúc này, và hẹn ngày nhìn lại.
9. **Ví dụ của Owner (năm trước buông bỏ, năm sau ham muốn mãnh liệt) có rất nhiều thuyết gọi tên,** từ chu kỳ 9 năm của Thần số học, năm triền cái của Phật giáo, "vật cực tất phản" của Kinh Dịch, tới khái niệm đối nghịch của Jung và nghiên cứu về việc đè nén ý nghĩ. Đề xuất một **"Thư viện chặng đời"** xếp theo trải nghiệm, mỗi mục đặt các truyền thống cạnh tâm lý học hiện đại và luôn có phần "khi nào nên tìm người hỗ trợ".
10. **Cần sửa một tiền đề:** không đúng là chưa có nghiên cứu nào nói các hệ này sai. Những khẳng định *dự đoán* của chiêm tinh đã được đem ra thử nghiệm có đối chứng đều không vượt mức ngẫu nhiên; Thần số học ít được thử hơn và các lần thử cũng không cho kết quả. Điều này không làm Nilaza yếu đi nếu định vị đúng: **ngôn ngữ biểu tượng và bộ câu hỏi để tự soi, không phải công cụ dự báo.** Định vị này cũng an toàn hơn khi ra toàn cầu.
11. **Dữ liệu thật về "bước sang giai đoạn mới" là dữ liệu của chính người dùng:** nhật ký, lá bài, câu hỏi họ đặt qua nhiều tháng. Nilaza có thể chỉ ra bước chuyển đó ngay trên máy của họ. Đây là thứ đối thủ khó sao chép.
12. **Hai câu trả lời cần thêm một bước trước khi làm:** Q2 (Admin xem đầy đủ) cần Owner nói rõ có gồm chữ trong Nhật ký và trò chuyện hay không; Q3 (tick sẵn hoặc coi đăng ký là đồng ý nhận tin) vướng quy định về đồng ý ở Việt Nam và châu Âu, nên bản này đưa ra cách đạt cùng mục tiêu mà không vướng luật (hộp thư trong app bật sẵn cho mọi người; email quảng cáo hỏi bằng một câu bắt buộc chọn Có hoặc Không khi đăng ký) và chuyển câu chữ cuối cùng cho luật sư theo Q13.
13. **Một điểm pháp lý mới phát hiện, liên quan Q4:** danh mục dữ liệu nhạy cảm của Việt Nam có vẻ gồm cả dữ liệu theo dõi hành vi sử dụng dịch vụ trên mạng. Nếu đúng, dòng sự kiện sử dụng mà marketing tự động cần sẽ phải được xử lý như dữ liệu nhạy cảm. Tôi chưa đọc được nguyên văn mục này, nên đưa vào danh sách hỏi luật sư trước khi làm lô M0.

---

## E. Supabase, Cloudflare và gói miễn phí tới 100 người dùng

### E1. Hai bên làm gì

| Việc Nilaza cần | Supabase | Cloudflare | Nilaza đang dùng |
|---|---|---|---|
| Đăng ký, đăng nhập, quên mật khẩu cho người dùng app | Có sẵn | **Không có sản phẩm tương đương cho người dùng cuối**; phải tự viết hoặc mua dịch vụ thứ ba | Supabase |
| Cơ sở dữ liệu chính | Postgres đầy đủ, có quy tắc "ai được đọc dòng nào" ngay trong cơ sở dữ liệu | D1 (dựa trên SQLite): nhẹ, rẻ, nhưng không có quy tắc quyền theo dòng; mọi kiểm tra quyền phải viết trong mã | Supabase |
| Tìm kiếm theo nghĩa cho sách tri thức | Có (phần mở rộng `vector`, Nilaza đang bật) | Có sản phẩm riêng (Vectorize) | Supabase |
| Mã chạy trên máy chủ (gọi AI, tính hạn mức) | Edge Functions | Workers: khởi động nhanh, chạy ở hàng trăm điểm trên thế giới | Supabase |
| Hẹn giờ, hàng đợi | Có trong cơ sở dữ liệu (`pg_cron`, `pgmq`) | Có (Cron Triggers, Queues) | Chưa bật |
| Lưu tệp | Storage | R2, không tính phí lưu lượng tải ra | Chưa đáng kể |
| Trang web tĩnh, tên miền, chứng chỉ | Không làm | **Thế mạnh chính** (Pages, DNS, CDN) | Cloudflare |
| Chống robot cho form, tường lửa, chống tấn công | Chỉ có giới hạn tần suất cơ bản | **Thế mạnh chính** (Turnstile, WAF) | Cloudflare (form web) |
| Tự tạm dừng khi ít dùng | Có, ở gói miễn phí | Không | — |

**Kết luận:** hai bên chồng nhau ở phần "chạy mã, hẹn giờ, hàng đợi, lưu tệp", nhưng trọng tâm khác nhau. Supabase bán một *bộ lõi dựng sẵn* quanh một cơ sở dữ liệu mạnh. Cloudflare bán *mạng lưới toàn cầu* và các khối rời để tự lắp.

### E2. Cloudflare có thay được Supabase không

Về kỹ thuật: có thể dựng một app mới hoàn toàn trên Cloudflare, nếu chấp nhận tự viết phần tài khoản và tự kiểm quyền trong mã.

Với Nilaza hôm nay: **không nên.** Lý do, theo thứ tự nặng nhẹ:

1. **Khối lượng viết lại.** Repo đang có 64 tệp thay đổi cơ sở dữ liệu, 96 quy tắc quyền truy cập, 35 dịch vụ máy chủ (đếm ngày 29/11). Tất cả phải viết lại và kiểm thử lại.
2. **Rủi ro bảo mật.** Quy tắc quyền hiện nằm trong cơ sở dữ liệu, nên dù mã có sai thì người này vẫn không đọc được dữ liệu người kia. Sang D1, lớp bảo vệ đó biến mất; một lỗi trong mã là lộ dữ liệu.
3. **Phần tài khoản.** Đăng nhập, xác nhận email, quên mật khẩu, xóa tài khoản đều đang chạy; làm lại không tạo ra giá trị mới cho người dùng.
4. **Lợi ích không tương xứng.** Thứ Cloudflare hơn rõ (không tạm dừng, mạng toàn cầu) giải quyết được bằng cách rẻ hơn nhiều: một bản sao lưu tự làm, và sau này là 10 đến 25 USD/tháng.

**Nên dùng Cloudflare thêm ở đâu** (không gấp, theo thứ tự hữu ích):

- Giữ nguyên: trang web và khóa chống robot của form đăng ký. Trang web đang ở Cloudflare Pages; Cloudflare nay khuyên trang mới bắt đầu bằng Workers nhưng không tuyên bố ngừng Pages, nên không cần chuyển.
- Thống kê lượt xem trang web: Cloudflare có công cụ miễn phí, không dùng cookie.
- Khi ra ngoài Việt Nam: đặt một lớp nhớ đệm của Cloudflare trước các nội dung dùng chung (ví dụ nhịp ngày của 12 cung, mục D7), để người dùng ở xa không phải chờ máy chủ ở Singapore.
- Khi ảnh và tệp tải ra nhiều: chuyển tệp tĩnh sang R2 để không tốn lưu lượng của Supabase.

**Không nên trông vào Cloudflare ở đâu:**

- Email: dịch vụ gửi email của Cloudflare còn ở giai đoạn thử nghiệm, và ở gói miễn phí chỉ gửi được tới địa chỉ đã xác minh trong chính tài khoản của mình. Chưa thay được Resend.
- Khóa chống robot Turnstile trong app điện thoại chỉ chạy được bên trong một khung web nhúng, nên nó hợp với form trên web hơn là màn đăng ký trong app.
- Nối thẳng Cloudflare vào cơ sở dữ liệu Supabase (qua Hyperdrive) ở gói miễn phí có thể vướng kiểu địa chỉ mạng, và kết nối kiểu này bỏ qua quy tắc quyền theo dòng nếu không thiết kế riêng. Chưa kiểm chứng; không đề xuất làm.

**Hạn mức miễn phí của Cloudflare, để Owner so sánh** (đọc trên tài liệu chính thức 29/11):

| Sản phẩm | Gói miễn phí | Gói trả phí (từ 5 USD/tháng) |
|---|---|---|
| Workers (chạy mã) | 100.000 lượt mỗi ngày; 10 mili giây xử lý cho mỗi lượt; không giới hạn thời gian chờ khi người gọi còn kết nối; 5 lịch hẹn giờ | Xử lý mặc định 30 giây, tối đa 5 phút; 1.000 lịch hẹn giờ |
| D1 (cơ sở dữ liệu) | 500 MB mỗi cơ sở dữ liệu, 10 cơ sở dữ liệu, 5 GB tổng; 5 triệu dòng đọc và 100.000 dòng ghi mỗi ngày | 10 GB mỗi cơ sở dữ liệu |
| R2 (lưu tệp) | 10 GB, không tính phí tải ra | Tính theo dung lượng |
| Queues (hàng đợi) | 10.000 thao tác mỗi ngày | 1 triệu thao tác mỗi tháng |
| Turnstile | Miễn phí, không giới hạn lượt | — |

Nhìn bảng này sẽ thấy gói miễn phí của Cloudflare rộng rãi hơn về số lượt gọi, nhưng 10 mili giây xử lý cho mỗi lượt là rất chật cho việc kiểm tra đăng nhập cộng xử lý dữ liệu (chưa thử thực tế). Phần hai dòng R2 và Queues là số do nhóm khảo sát đọc, tôi chưa tự mở lại trang.

### E3. Gói miễn phí có chở được 100 người dùng đầu tiên không

**Có.** Ước lượng với giả định nặng tay là cả 100 người đều mở app mỗi ngày:

| Hạng mục | Nhu cầu ở 100 người | Hạn mức gói miễn phí | Mức dùng |
|---|---|---|---|
| Tài khoản hoạt động trong tháng | 100 | 50.000 | dưới 1% |
| Lượt gọi dịch vụ máy chủ | 25 lượt mỗi người mỗi ngày, khoảng 75.000 mỗi tháng | 500.000 | khoảng 15% |
| Dung lượng cơ sở dữ liệu | Nhỏ; phần lớn dần là bảng sự kiện và vết AI. Riêng sự kiện ở quy mô này ước khoảng 20 đến 30 MB mỗi tháng | 500 MB | chưa đo dung lượng hiện tại |
| Thời gian chạy một dịch vụ | Mã đã tự giới hạn 135 giây | 150 giây | vừa đủ |
| Số dịch vụ máy chủ | 35, thêm vài cái cho marketing | 100 | khoảng 40% |
| Email đăng nhập (qua Resend) | Vài chục thư mỗi ngày lúc cao điểm | 100 thư mỗi ngày | đủ, nhưng xem ghi chú |

Ghi chú về email, là chỗ chật nhất ở quy mô này:

- Hạn 100 thư mỗi ngày là của Resend, dùng chung cho thư đăng nhập và thư marketing. Một lần gửi tin cho cả 100 người trong cùng ngày sẽ làm thư đăng nhập hôm đó bị từ chối. Trước mốc 100 người, thư marketing phải gửi rải và luôn nhường chỗ cho thư đăng nhập.
- Supabase còn có giới hạn riêng cho thư đăng nhập: khi dùng máy chủ gửi thư riêng, mặc định là 30 thư mỗi giờ và chỉnh được trong cài đặt. Tôi chưa xem mức đang đặt trên dự án Nilaza. Nếu một đợt mời làm hơn 30 người đăng ký trong một giờ, người thứ 31 sẽ không nhận được thư xác nhận.

Hai điều cần giữ khi thiết kế để ở lại trong hạn mức:

- Lịch hẹn giờ gọi một dịch vụ máy chủ mỗi phút tự nó đã tốn khoảng 43.000 lượt gọi mỗi tháng. Bộ máy hành trình ở lô M2 nên chạy 5 phút một lần (khoảng 8.600 lượt) hoặc xử lý ngay trong cơ sở dữ liệu.
- App gửi sự kiện theo gói, không gửi từng sự kiện một.

### E4. Các nâng cấp mới có buộc nâng gói không

**Không lô nào buộc phải nâng gói.**

| Lô trong phương án | Cần gì ở Supabase | Gói miễn phí |
|---|---|---|
| W0, bật form trên web | Một dịch vụ nhận đăng ký, bảng lưu | Đủ |
| M0 đến M2, sự kiện, phân nhóm, hành trình tự động | Hẹn giờ (`pg_cron`), gọi dịch vụ (`pg_net`), hàng đợi (`pgmq`) | Đủ. Cả ba **có sẵn trên dự án Nilaza nhưng chưa bật** (đã kiểm chứng 29/11 bằng cách xem danh sách phần mở rộng, không đổi gì). Bật là chạy SQL, cần Owner duyệt |
| B1 đến B3, "Người trong đời tôi" | Dữ liệu ở trên máy người dùng | Không dùng máy chủ |
| Các lô mới ở phần F và G | Chủ yếu nội dung và dữ liệu trên máy | Không dùng máy chủ, trừ phần AI |
| Báo cáo AI dài hơn 150 giây | Thời gian chạy 400 giây | **Không có ở gói miễn phí.** Đã biết từ trước (PLAN.md mục 7) |
| Sao lưu hằng ngày, khôi phục về một thời điểm | — | **Không có ở gói miễn phí** |
| D10, thử tải trên môi trường riêng | Một dự án thứ hai | Được, trong giới hạn 2 dự án miễn phí cho mỗi tài khoản |

### E5. Ở lại gói miễn phí thì mất gì, và bù thế nào

| Thiếu ở gói miễn phí | Hệ quả thật | Cách bù trong lúc chờ mốc 100 |
|---|---|---|
| **Không có sao lưu tự động.** Tài liệu Supabase khuyên dự án miễn phí tự xuất dữ liệu định kỳ và giữ ở nơi khác | Một lệnh SQL sai, một lần xóa nhầm là mất tài khoản và dữ liệu người dùng, không lấy lại được | **Tự sao lưu định kỳ ra nơi khác** (hằng tuần lúc thử nghiệm, hằng ngày khi có người dùng thật) và diễn tập khôi phục một lần. Cần Owner đặt thông tin kết nối làm bí mật; tôi không đọc và không nhập thay. **Tôi đề nghị coi đây là điều kiện bắt buộc.** |
| **Tạm dừng khi ít hoạt động trong 7 ngày.** Có thư cảnh báo trước; khôi phục bằng một nút trong 90 ngày | App báo lỗi với mọi người cho tới khi Owner bấm khôi phục | Khi có người dùng hằng ngày thì không còn là vấn đề. Trước đó: phần kiểm tra "hệ thống còn sống" ở D4 vừa cảnh báo vừa tạo hoạt động |
| **Vượt hạn mức thì bị hạn chế dịch vụ** sau một thời gian ân hạn mà Supabase không nêu rõ dài bao lâu (dừng dự án, chuyển sang chỉ đọc, hoặc từ chối yêu cầu) | App ngừng giữa chừng | Đưa mức dùng (dung lượng, lượt gọi) vào bản tin sức khỏe hằng ngày ở D4; cảnh báo ở 70% |
| **Không có hỗ trợ** từ Supabase | Có sự cố thì tự xử lý | Quy trình sự cố ở D6 |
| **Nhật ký hệ thống chỉ giữ 1 ngày** (số do nhóm khảo sát đọc) | Lỗi xảy ra hôm kia thì không còn dấu vết để tra | Công cụ báo lỗi ở D4 giữ lại phần cần thiết |
| **Ổ đĩa cố định 2 GB**; hạn mức 500 MB nằm trên ổ này, gần đầy ổ thì cơ sở dữ liệu chuyển sang chỉ đọc (số do nhóm khảo sát đọc) | Người dùng không lưu được gì mới | Cùng cảnh báo 70% ở trên; dọn vết AI và sự kiện cũ theo lịch |
| **Giới hạn 150 giây** | Báo cáo AI dài phải cắt ngắn | Giữ như hiện tại |

Điều gói miễn phí **không** thiếu: bảo mật, quy tắc quyền truy cập, đăng nhập, và mọi tính năng mà các lô trong phương án cần.

### E6. Mốc nâng gói

Nâng gói khi **một trong bốn điều sau xảy ra, cái nào đến trước thì tính**:

1. Có 100 tài khoản đăng ký (quyết định của Owner).
2. Có giao dịch trả tiền thật đầu tiên. Từ lúc nhận tiền, mất dữ liệu nghĩa là mất thứ khách đã trả tiền để có; đây là đề xuất của tôi, Owner quyết.
3. Cơ sở dữ liệu chạm 350 MB hoặc lượt gọi chạm 350.000 mỗi tháng (70% hạn mức).
4. Cần một tính năng chạy lâu hơn 150 giây, hoặc đã xảy ra một lần tạm dừng hay mất dữ liệu.

Hệ quả với phương án chính: việc D1 (nâng gói) rời khỏi nhóm "bắt buộc trước khi mời người dùng thật" và được thay bằng **D1a: tự sao lưu định kỳ, theo dõi mức dùng, và bốn mốc nâng gói ở trên**. D5 (nâng gói email) cũng lùi lại, với mốc là 60 thư mỗi ngày hoặc lần gửi email marketing đầu tiên.

### E7. Tổ chức MagicpenDigital đang ở gói Pro

Qua kết nối Supabase của phiên làm việc này (chỉ đọc), tôi thấy:

- Tổ chức **MagicpenDigital** đang ở gói **Pro** và hiện có một dự án khác, không phải Nilaza.
- Dự án Nilaza không nằm trong tổ chức đó. Tôi **chưa xem được** Nilaza đang thuộc tổ chức nào và gói gì; tài liệu trong repo ghi là gói miễn phí.

Theo tài liệu Supabase: gói tính theo tổ chức, mọi dự án trong tổ chức Pro đều được sao lưu hằng ngày và không bị tạm dừng; mỗi tổ chức trả phí có 10 USD tín dụng máy chủ mỗi tháng, đủ cho một dự án; mỗi dự án thêm vào tốn khoảng 10 USD mỗi tháng; chuyển dự án giữa các tổ chức là thao tác có sẵn trên bảng điều khiển.

Vậy khi tới lúc nâng gói, có hai đường:

| Cách | Chi phí thêm mỗi tháng | Lưu ý |
|---|---|---|
| Nâng tổ chức đang chứa Nilaza lên Pro | khoảng 25 USD | Nilaza tách riêng hoàn toàn |
| Chuyển dự án Nilaza vào tổ chức MagicpenDigital | khoảng 10 USD | Chung hóa đơn, chung trần chi tiêu và chung danh sách thành viên với dự án kia. Điều kiện: Owner là chủ tổ chức nguồn, dự án không đang nối với GitHub và không có cấu hình xuất nhật ký |

Nếu Owner vẫn đang trả gói Pro cho tổ chức đó thì cách thứ hai cũng là cách rẻ nhất để Nilaza **có sao lưu ngay bây giờ**, không cần chờ mốc 100. Đây là thay đổi cài đặt Supabase nên chỉ Owner làm, sau khi tự kiểm lại trên bảng điều khiển.

### E8. Tầm nhìn toàn cầu ảnh hưởng gì tới hạ tầng

- Máy chủ Nilaza ở Singapore. Người dùng ở châu Âu, châu Mỹ sẽ chậm hơn vài phần mười giây mỗi lượt; với các lượt gọi AI vốn mất vài giây thì khó nhận ra, với nội dung dùng chung thì lớp nhớ đệm của Cloudflare xử lý được.
- Dữ liệu người dùng châu Âu lưu ở Singapore cần cơ sở pháp lý cho việc chuyển dữ liệu ra ngoài châu Âu. Đây là việc cho luật sư khi mở thị trường đó, chưa phải bây giờ.
- Trang web trên Cloudflare đã là toàn cầu sẵn.
- Không có lý do hạ tầng nào để đổi nền tảng vì tầm nhìn toàn cầu.

---

## F. Hiểu mình theo tầng thời gian

### F1. Nhận định của Owner và một điều chỉnh

Owner nhận xét: mỗi trường phái nhìn một tầm thời gian khác nhau; người dùng hay hỏi sai chỗ nên thấy kết quả không đúng; và cần thêm chú thích, nội dung phụ trợ, luồng hướng dẫn.

Nhận xét này đúng, và nó chỉ ra một lỗ hổng thật: **app hiện chưa nói một cách nhất quán cho người dùng biết mỗi kết quả nhìn xa tới đâu.** Khảo sát mã ngày 29/11 cho thấy:

| Đã có | Chưa có |
|---|---|
| Năm, tháng, ngày cá nhân có câu khung khá tốt ("mô tả một năm có thể nghiêng về điều gì, chứ không dự đoán chuyện xảy ra"; ngày là "một cái chạm nhẹ, ít trọng lượng") | Giai đoạn đỉnh cao chỉ có một câu ("Khoảng tuổi chỉ gần đúng…") và nhãn "Giai đoạn hiện tại"; không nói đây là chủ đề của nhiều năm, không cho biết đang ở năm thứ mấy của chặng |
| "Hỏi Nilaza" ở Trang chủ và Oracle biết dẫn câu hỏi tới Tarot, Bản đồ sao, Hội đồng, nhân vật trò chuyện, Nhật ký | Oracle chưa biết dẫn tới Bản đồ số, "Hai hệ cùng nhìn bạn", "Lời người xưa"; và chưa xét câu hỏi thuộc tầm thời gian nào |
| Tarot gợi ý người đọc bài theo câu hỏi và nhắc khi chọn lệch | Tarot không có quy ước nào về khoảng thời gian một trải bài nói tới (chỉ có câu ví dụ "trong tuần này") |
| Sau lời nhắn Tarot miễn phí có câu "Có nói đúng điều bạn đang nghĩ?" với hai nút Đúng, Chưa | Nội dung cố định của Bản đồ số và Bản đồ sao không có chỗ nào để người dùng nói "khớp" hay "chưa khớp" |
| Bảng giải nghĩa cho Bản đồ sao, phần học lá bài Tarot, "Cách tính" của Bản đồ số | Giới thiệu khi mới vào app, bảng từ dùng chung cho các hệ, bài trợ giúp trên web cho Bản đồ số |
| Bốn thử thách được tính | Bốn thử thách hiện ra không kèm khoảng tuổi |
| Thư viện tính vị trí thiên thể, đã đối chiếu tới năm 2099 | Mọi chu kỳ nhiều năm của chiêm tinh; cơ chế hẹn quay lại; dòng thời gian ghép các hệ |

Điều cần chỉnh: tầm nhìn thời gian thuộc về **từng lớp nội dung**, không thuộc cả trường phái.

- Thần số học có số ngày cá nhân (hôm nay), năm cá nhân (một năm), giai đoạn đỉnh cao (nhiều năm) và số chủ đạo (cả đời).
- Chiêm tinh có nhịp ngày, các chu kỳ nhiều năm, và bản đồ gốc (cả đời).
- Tarot thường hợp với tình huống gần, nhưng một trải bài về "năm tới" vẫn là cách dùng phổ biến.

Nếu gắn nhãn theo trường phái ("Tarot = ngắn hạn") thì chính app sẽ nói sai. Gắn theo lớp nội dung thì đúng, và còn dùng được cho các hệ sắp thêm (Big Five, Enneagram, Rune, Bói Kiều).

### F2. Bản đồ tầng thời gian

Năm tầng, dùng chung cho mọi công cụ:

| Tầng | Câu hỏi hợp | Công cụ trong Nilaza |
|---|---|---|
| **Hôm nay** | "Hôm nay tôi nên để ý điều gì?" | Lời người xưa, lá bài hôm nay, số ngày cá nhân, Bầu trời hôm nay, nhịp ngày của cung; về sau Bói Kiều, Rune |
| **Một tình huống** (vài tuần tới vài tháng) | "Chuyện này tôi nên nhìn thế nào?" | Tarot nhiều lá, Hội đồng, trò chuyện với nhân vật (gồm các nhân vật sách như Kinh Dịch, Suy tưởng), số tháng cá nhân |
| **Một năm** | "Năm nay của tôi mang chủ đề gì?" | Năm cá nhân; phần "Năm nay và tháng này" trong báo cáo Bản đồ số |
| **Một chặng nhiều năm** | "Tôi đang ở đoạn nào của đời mình?" | Bốn giai đoạn đỉnh cao, bốn thử thách, phần "Chặng đang đi" trong báo cáo; về sau thêm các chu kỳ dài của chiêm tinh |
| **Cả đời** | "Tôi là người thế nào?" | Số chủ đạo, bản đồ sao gốc, "Tôi là ai", "Hai hệ cùng nhìn bạn"; về sau Big Five, Enneagram |

Một ngoại lệ cần ghi rõ: **Vận 9** (phần giải thích trong nhân vật Kinh Dịch) nói về bối cảnh chung của một thời kỳ 20 năm, không phải chặng riêng của từng người. Nó không thuộc bảng trên và không nên được dùng để giải thích một thay đổi trong lòng một cá nhân.

Bản đồ này có ba chỗ dùng:

1. **Là dữ liệu:** mỗi khối nội dung mang một nhãn tầng thời gian ở một nguồn duy nhất, có kiểm tra tự động để không khối nào thiếu nhãn.
2. **Là giao diện:** một màn "Bản đồ Nilaza" cho thấy tất cả công cụ xếp theo tầng, để người mới biết có gì và dùng lúc nào.
3. **Là quy tắc cho AI:** nhân vật trò chuyện biết câu hỏi thuộc tầng nào và nói rõ mình đang trả lời ở tầng nào.

### F3. "Hỏi đúng nơi"

Ba cơ chế, từ nhẹ tới sâu:

Câu chữ trong các ví dụ dưới đây chỉ để minh họa; bản thật phải qua rà soát nội dung và bộ kiểm tra từ cấm của dự án.

**a) Mỗi công cụ tự giới thiệu trong một dòng.** Ngay ở cửa vào: "Dành cho lúc bạn muốn nhìn một tình huống đang diễn ra. Muốn nhìn cả chặng đường dài, mời bạn mở Nhịp thời gian trong Bản đồ số."

**b) Nhắc khi câu hỏi lệch tầng.** Người dùng gõ vào Tarot: "Năm năm tới sự nghiệp của tôi ra sao?" App không từ chối, mà đưa hai lựa chọn:

- "Câu này nhìn rất xa. Bạn có muốn xem chặng nhiều năm của mình trong Bản đồ số không?"
- "Hoặc hỏi Tarot một câu gần hơn: *Trong vài tuần tới, tôi nên chú ý điều gì trong công việc?*"

App đã có sẵn một cơ chế cùng kiểu: khi câu hỏi không khớp với người đọc bài đang chọn, app hiện bảng "Một góc nhìn khác có thể hợp hơn" với hai nút đổi hoặc giữ, chỉ nhắc một lần mỗi trải bài, không chặn lựa chọn, và có đo số lần gợi ý cùng số lần người dùng đổi theo. Phần mới dùng lại đúng mẫu đó, thêm chiều thời gian.

**c) Mở rộng "Hỏi Nilaza", không xây cửa mới.** App đã có một cửa hỏi chung: ô "Hỏi Nilaza" ở Trang chủ dẫn vào Oracle, nơi AI chọn mở Tarot, Bản đồ sao, Hội đồng, một nhân vật trò chuyện hoặc Nhật ký. Việc cần làm là:

- thêm ba đích còn thiếu: Bản đồ số (nhất là Nhịp thời gian), "Hai hệ cùng nhìn bạn", "Lời người xưa";
- cho Oracle xét thêm tầm thời gian của câu hỏi và nói rõ lý do chọn ("Câu này nói về cả một chặng đường, nên tôi mở Nhịp thời gian");
- khi câu hỏi mơ hồ, hỏi lại một câu chạm ("Chuyện này của hôm nay, của một việc đang diễn ra, hay của cả chặng đường?") thay vì đoán.

Vì đây là thay đổi ở phần AI của Oracle, nó phải đi qua quy trình AI của dự án và cần Owner duyệt triển khai riêng. Phần gợi ý trên máy khi không có mạng (đang có) cũng cần thêm các đích mới.

Một việc đi kèm cả ba: **giúp sửa câu hỏi.** Câu hỏi kiểu "có hay không", "bao giờ thì" là câu hỏi tiên đoán; app gợi ý một cách hỏi mở để nhận được câu trả lời có ích hơn. Đây cũng chính là phần "đào tạo người dùng" hiệu quả nhất, vì nó diễn ra đúng lúc người dùng cần.

**So với các app cùng loại.** Xem trang giới thiệu trên cửa hàng của sáu app chiêm tinh và thần số phổ biến (Co-Star, The Pattern, CHANI, TimePassages, Sanctuary, vài app thần số), tôi không thấy app nào nêu việc gắn nhãn tầm thời gian cho nội dung, dẫn câu hỏi tới đúng công cụ, hay hỏi lại người dùng "điều này có khớp không". Vài app có mục chu kỳ dài và khoảng ngày của từng chu kỳ. Nhận định này chỉ dựa trên trang cửa hàng, chưa dùng thử từng app.

### F4. Chú thích ngay trên kết quả

Mỗi kết quả mang một **nhãn tầm nhìn** và một phần **"Đọc thế nào"** mở ra khi chạm.

Ví dụ cho giai đoạn đỉnh cao (câu chữ minh họa, chưa qua rà soát nội dung):

> **Tầm nhìn: một chặng nhiều năm** · khoảng tuổi 33 đến 41 · bạn đang ở năm thứ 2
>
> **Đọc thế nào**
> - Đây là chủ đề nền của cả chặng, không phải mô tả về tuần này hay tháng này.
> - Chủ đề của một chặng thường hiện ra qua nhiều việc cộng lại. Ở đầu chặng, thấy "chưa giống mình" là chuyện thường gặp.
> - Cũng có thể phần này không khớp với bạn. Điều đó được phép. Thần số học là một cách đặt câu hỏi, không phải một bản án.
>
> **Lúc này bạn thấy thế nào?** Khớp · Một phần · Chưa thấy khớp
>
> **Hẹn nhìn lại** sau 3 tháng · 6 tháng · 1 năm

Phần này không mở lô mới cho nội dung: PLAN.md mục 11 đã có lô L5 "viết lại Đỉnh cao, Thử thách". Nhãn tầm nhìn và "Đọc thế nào" nên được viết ngay trong lô đó. Ba lựa chọn "khớp hay không" dùng lại mẫu câu hỏi "Có nói đúng điều bạn đang nghĩ?" đang có sau lời nhắn Tarot.

**Vì sao không viết "hãy kiên nhẫn, rồi sẽ đúng":**

- Một nhận định mà sai bây giờ thì "chưa tới lúc", đúng sau này thì "thấy chưa" là nhận định không thể sai. Người dùng tinh ý sẽ nhận ra và mất lòng tin vào cả app.
- Nó trái nguyên tắc sản phẩm "soi chiếu, không tiên đoán" và dễ bị xem là lời khẳng định gây hiểu lầm khi cửa hàng ứng dụng rà soát.
- Cách trung thực lại giữ chân tốt hơn: nút "Hẹn nhìn lại" cho người dùng một lý do thật để quay lại sau ba tháng, còn câu "hãy kiên nhẫn" thì không.

Ba lựa chọn "Khớp, Một phần, Chưa thấy khớp" còn cho Nilaza biết khối nội dung nào đang được thấy là xa lạ, để sửa nội dung theo số thật.

### F5. "Hẹn nhìn lại"

Sau khi đọc một nội dung tầng dài, người dùng có thể:

1. Viết một dòng "lúc này tôi thấy…" (không bắt buộc).
2. Chọn ngày nhìn lại.
3. Tới ngày, nhận một thông báo chung chung, không lộ nội dung: "Bạn có một lời hẹn nhìn lại hôm nay."
4. Mở ra thấy lại đúng đoạn đã đọc và dòng mình đã viết, rồi trả lời "Bây giờ thì sao?".

Qua thời gian, các lời hẹn tạo thành một **"Sổ nhìn lại"**: bằng chứng của riêng người dùng về điều gì đã khớp, điều gì không. Giá trị:

- **Với người dùng:** đây là phần "hiểu mình" thật, vì nó dựa trên điều họ tự ghi, không dựa trên lời app nói.
- **Với giữ chân:** một lý do quay lại sau 1, 3, 6, 12 tháng, đúng khoảng thời gian mà các app cùng loại mất người dùng. Gắn thẳng vào hệ hành trình tự động ở phương án chính như hành trình thứ 11.
- **Với "Tôi là ai":** nối vào khối "Nilaza đã ghi lại" đang có.

Dữ liệu ở trên máy người dùng, giống B1 đến B3. Lời hẹn dùng lại phần nhắc việc trên máy đang có, không cần máy chủ.

Có một cơ sở nghiên cứu khiêm tốn cho hướng này: việc hình dung mình sẽ nhìn một chuyện ra sao sau một thời gian làm giảm căng thẳng ở hiện tại, và việc viết ra trải nghiệm có ích ở mức nhỏ nhưng đo được (nguồn ở phần J). Không nên nói với người dùng nhiều hơn thế.

### F6. Hướng dẫn người dùng mà không biến thành khóa học

Người dùng không mở app để học. Vì vậy hướng dẫn đi theo việc họ đang làm:

| Lúc nào | Hướng dẫn gì | Hình thức |
|---|---|---|
| Lần đầu vào một khu | Cái này là gì, nhìn xa tới đâu, hỏi gì thì hợp | Ba thẻ, đọc trong nửa phút, bỏ qua được |
| Gặp một từ lạ ("đỉnh cao", "năm cá nhân", "cung mọc") | Nghĩa của từ đó trong hai câu | Chạm vào từ |
| Đọc một kết quả | Nhãn tầm nhìn và "Đọc thế nào" (mục F4) | Ngay trên kết quả |
| Đặt câu hỏi lệch tầng | Gợi ý đổi nơi hỏi hoặc sửa câu hỏi (mục F3) | Ngay lúc hỏi |
| Tuần đầu sau khi đăng ký | Bảy "bài một phút": cách đặt câu hỏi tốt, cách đọc một lá bài, vì sao có năm tầng thời gian… | Hộp thư trong app, và email nếu người dùng đã chọn nhận |
| Bất cứ lúc nào | "Bản đồ Nilaza" (mục F2) | Một màn hình trong "Tôi là ai" |

Bảy bài một phút là nội dung phục vụ việc dùng app, không phải quảng cáo, nên hiện trong hộp thư trong app cho mọi người mà không cần đồng ý nhận tin marketing (xem H3).

Phần đã có và nên nối vào thay vì làm lại: bảng giải nghĩa của Bản đồ sao, phần học lá bài của Tarot, "Cách tính" của Bản đồ số. Phần còn thiếu trên web: bài trợ giúp cho Bản đồ số, "Hai hệ cùng nhìn bạn" và "Lời người xưa".

### F7. "Chặng đời của tôi"

Một dòng thời gian duy nhất, ghép các lớp nhiều năm của các hệ với dấu mốc của chính người dùng:

- Từ Thần số học: bốn giai đoạn đỉnh cao, bốn thử thách, chuỗi năm cá nhân. App đã tính sẵn các số này.
- Từ chiêm tinh: các chu kỳ dài (về sau). App chưa tính chu kỳ nào, nhưng thư viện tính vị trí thiên thể đang dùng đã đủ để tính; phần còn lại là nội dung và rà soát.
- Từ người dùng: mục nhật ký họ đánh dấu, các lời hẹn nhìn lại và câu trả lời.

Người dùng thấy "bạn đang ở đây", các chặng đã qua kèm chính ghi chép của mình, và chặng sắp tới. Đây là phần mở rộng theo chiều thời gian của "Hai hệ cùng nhìn bạn" (PLAN.md mục 9), không phải một tính năng tách riêng.

### F8. Đo thế nào

| Chỉ số | Ý nghĩa |
|---|---|
| Tỉ lệ gợi ý đổi nơi hỏi được chấp nhận | "Hỏi đúng nơi" có giúp không |
| Tỉ lệ chạm "Đọc thế nào" | Chú thích có được đọc không |
| Tỉ lệ "Chưa thấy khớp" theo từng khối nội dung | Khối nào cần viết lại |
| Tỉ lệ đặt lời hẹn và tỉ lệ quay lại đúng hẹn | Giá trị giữ chân của "Hẹn nhìn lại" |
| Giữ chân ngày 30 và ngày 90 của người có lời hẹn so với người không có | Có đáng mở rộng không |

Mọi chỉ số chỉ gồm sự kiện, không gồm chữ người dùng viết, theo quyết định Q4.

---

## G. Khi lòng mình đổi chiều: tri thức cổ nói gì, khoa học nói gì

### G1. Trả lời câu hỏi của Owner

Tình huống: một người năm trước thấy mình rất gần chân lý, chuyển sang ăn chay, gần như hết dục niệm; năm sau lại bị cuốn vào ham muốn tình dục mãnh liệt và không dứt được các ý nghĩ đó, dù không làm gì mới.

**Có thuyết nào giải thích không?** Có, và nhiều. Điểm đáng chú ý là các truyền thống rất khác nhau lại mô tả cùng một kiểu chuyển động: đi tới một cực rồi bật sang cực kia.

| Góc nhìn | Gọi tên hiện tượng này thế nào |
|---|---|
| **Thần số học** | Chu kỳ 9 năm cá nhân. Năm 7 thường được mô tả là năm lui về, suy ngẫm, học và nghỉ; năm 8 ngay sau đó là năm hướng ra ngoài: quyền lực, thành tựu, vật chất. Đọc bước chuyển 7 sang 8 thành "buông bỏ rồi khao khát" là một cách diễn giải khớp với ví dụ, không phải nguyên văn của truyền thống. Cũng có bước chuyển 9 sang 1: khép lại rồi bắt đầu. Nilaza đã tính năm cá nhân nên có thể cho người dùng xem năm ngoái và năm nay của họ là số nào. |
| **Chiêm tinh phương Tây** | Kỹ thuật "năm theo nhà": mỗi tuổi ứng với một trong mười hai lĩnh vực đời sống, lặp lại sau 12 năm. Ví dụ tuổi 23, 35, 47 rơi vào lĩnh vực lui về, ẩn mình; tuổi 28, 40, 52 rơi vào lĩnh vực vui thú, yêu đương. Ngoài ra có các chu kỳ dài như sao Thổ trở về quanh tuổi 27 đến 31. Nilaza chưa tính các chu kỳ này. |
| **Chiêm tinh Ấn Độ** | Hệ "đại vận": chặng 7 năm của Ketu (buông bỏ, xa đời) luôn được nối tiếp bằng chặng 20 năm của Kim tinh (ham muốn, hưởng thụ, quan hệ). Nilaza chưa có hệ này; chỉ nêu để thấy mẫu hình lặp lại. |
| **Phật giáo** | Năm triền cái, trong đó đứng đầu là tham dục. Kinh Niệm xứ dạy người tu chỉ cần nhận biết dục đang có, đang sinh, đang diệt; theo kinh điển, dục chỉ dứt hẳn ở những tầng tu chứng rất cao, nên việc nó quay lại không phải dấu hiệu tu sai. Mười bức tranh chăn trâu của Thiền tông kết thúc bằng cảnh trở về chợ đời, không phải ở lại trên núi. |
| **Kinh Dịch và Đạo Đức Kinh** (đã có trong app) | "Vật cực tất phản": cái gì tới cùng cực thì quay ngược. Đạo Đức Kinh, chương 40: sự quay trở lại là cách Đạo vận động. Quẻ Phục đứng ngay sau quẻ Bác. |
| **Ấn Độ giáo** | Bốn mục tiêu của đời người gồm cả đạo đức, của cải, khoái lạc và giải thoát; khoái lạc là một mục tiêu chính đáng, không phải kẻ thù của giải thoát. |
| **Đạo giáo** | Tinh, khí, thần: năng lượng tính dục là nguyên liệu để chuyển hóa, không phải thứ để dập tắt. |
| **Kitô giáo** | "Đêm tối của linh hồn" của Gioan Thánh Giá; các ẩn sĩ sa mạc thuật lại những cơn cám dỗ xác thịt dữ dội nhất đúng lúc họ lui vào cô tịch. Linh thao của I-nhã có một quy tắc thực tế: đang trong giai đoạn khô khan, xao động thì không đổi những quyết định lớn đã có. |
| **Yoga và Mật tông** | Kundalini: năng lượng được mô tả là trỗi dậy cùng lúc ở mặt tâm linh và mặt tính dục; các tài liệu hiện đại cũng ghi nhận những trường hợp trỗi dậy gây rối loạn cần hỗ trợ. |
| **Triết học khắc kỷ** (Suy tưởng, đã có trong app) | Ý nghĩ tự đến, không do mình chọn; điều thuộc về mình là có đi theo nó hay không. |
| **Carl Jung** | "Đối nghịch chuyển hóa": khi ý thức nghiêng hẳn về một phía, phía bị gạt đi sẽ lớn dần trong vô thức rồi bùng lên. Trưởng thành là gom được cả hai, không phải thắng một bên. |
| **Tâm lý học hiện đại** | (1) Cố không nghĩ tới một điều thường làm nó quay lại nhiều hơn. Hiệu ứng này đã được lặp lại nhiều lần trong phòng thí nghiệm, nhưng ở quy mô vài phút; kéo nó ra để giải thích một năm đổi chiều là suy đoán. (2) "Né tránh bằng tâm linh": dùng tu tập để tránh những nhu cầu chưa giải quyết thì các nhu cầu đó quay lại; đây là quan sát lâm sàng, chưa phải kết quả đo. (3) Có thang đo đã được kiểm định về "giằng co tâm linh", trong đó có nhóm giằng co giữa điều mình tin và điều mình muốn; nghĩa là trải nghiệm này đủ phổ biến để được nghiên cứu. (4) Thay đổi về ăn uống, cân nặng, giấc ngủ, nội tiết, thuốc men và căng thẳng đều tác động tới ham muốn. |
| **Y khoa** | Các dấu hiệu của một giai đoạn hưng cảm theo tài liệu y khoa gồm: cần ngủ rất ít, ham muốn tình dục tăng vọt, cảm giác mình có sứ mệnh hoặc năng lực đặc biệt; sùng đạo đột ngột cũng được ghi nhận. Ý nghĩ tình dục xâm nhập, không muốn mà không dứt được, là một dạng thường gặp của rối loạn ám ảnh và có cách điều trị riêng. Một số thuốc cũng làm ham muốn tăng mạnh. Các khả năng này cần người có chuyên môn, không phải một bài đọc. |

**Đó có phải là thử thách phải vượt qua để trưởng thành và tiến hóa về tâm linh không?** Nhiều truyền thống nhìn đúng như vậy. Nhưng gần như tất cả cùng nói thêm một điều: cách "vượt qua" không phải là đè xuống mạnh hơn, mà là nhìn rõ, hiểu và gom nó vào đời mình. Nilaza không nên chọn hộ người dùng một cách hiểu; Nilaza đặt các cách hiểu cạnh nhau và hỏi "cách nào nói đúng điều bạn đang trải qua?".

### G2. Có dữ liệu nào cho thấy họ bước sang một giai đoạn mới không

Trả lời thẳng, theo ba mức:

- **Không có dữ liệu khoa học** cho thấy ngày sinh (qua Thần số học hay chiêm tinh) xác định được thời điểm một người chuyển giai đoạn. Những khẳng định của chiêm tinh đã được đem ra thử nghiệm có đối chứng thì không đạt (thử nghiệm mù đôi đăng trên Nature năm 1985; tổng hợp hơn 40 nghiên cứu năm 2003), và chưa biết cơ chế nào khiến nó có thể đúng. Thần số học ít được thử hơn nhiều; các lần thử cũng không cho kết quả. Nói chính xác là "những gì đã thử thì không đạt", không phải "đã bị bác bỏ ở mọi dạng".
- **Một hiệu ứng cần biết:** người ta thường thấy một đoạn mô tả tính cách chung chung là "rất đúng với mình" (hiệu ứng Barnum, thí nghiệm của Forer năm 1949). Đây là lý do "thấy đúng" chưa phải bằng chứng, và cũng là lý do ba lựa chọn "khớp, một phần, chưa khớp" ở F4 có giá trị: nó cho người dùng quyền nói "không".
- **Có dữ liệu** cho những điều gần đó: tính cách và mối quan tâm của người trưởng thành thay đổi theo từng chặng đời; đè nén ý nghĩ làm nó quay lại; viết ra trải nghiệm của mình có ích ở mức nhỏ nhưng có thật (tổng hợp 146 nghiên cứu); người kể được đời mình thành một câu chuyện có nghĩa thường ổn hơn.
- **Dữ liệu tốt nhất là của chính người đó:** họ đã viết gì, hỏi gì, rút lá nào trong mười hai tháng qua. Xem mục G5.

### G3. Định vị: sửa một tiền đề

Owner viết rằng các tri thức cổ "tuy chưa được chứng minh nhưng cũng không có tài liệu hay cơ sở khoa học nào nói rằng nó sai". Với khả năng **dự đoán**, điều này không chính xác: những khẳng định đã được đem ra thử nghiệm thì không đạt (xem G2). Nếu Nilaza nói câu trên ở nơi công khai, một người dùng hiểu biết hoặc một nhà báo sẽ bác được ngay.

Điều đúng, và mạnh hơn, là:

> Đây là những bộ biểu tượng và câu hỏi con người đã dùng hàng nghìn năm để nghĩ về đời mình. Giá trị của chúng nằm ở câu hỏi chúng gợi ra, không nằm ở việc đoán trước tương lai. Nilaza dùng chúng để bạn tự soi, và đặt chúng cạnh những gì tâm lý học ngày nay biết.

Định vị này khớp với nguyên tắc sẵn có của Nilaza, không thể bị bác, an toàn với chính sách cửa hàng và luật bảo vệ người tiêu dùng ở các thị trường khó tính, và khác hẳn phần lớn app cùng loại.

Hệ quả cho nội dung: mỗi nhận định trong thư viện ở G4 mang một trong ba nhãn **"Truyền thống nói"**, **"Nghiên cứu cho thấy"**, **"Chưa có bằng chứng"**.

### G4. Sản phẩm: "Thư viện chặng đời"

Một thư viện xếp theo **trải nghiệm**, không theo trường phái. Người dùng tìm theo điều họ đang sống, không theo tên một học thuyết.

Ví dụ các mục đầu tiên:

- Từ buông bỏ sang ham muốn (ví dụ của Owner)
- Mất hứng với điều mình từng theo đuổi
- Quanh tuổi 29 đến 30
- Trống rỗng sau khi đạt được mục tiêu
- Hết tin vào điều mình từng tin
- Muốn rời bỏ tất cả
- Sau một mất mát

Mỗi mục có cùng sáu phần:

1. **Bạn không phải người đầu tiên.** Một đoạn ngắn, bình thường hóa trải nghiệm.
2. **Các truyền thống gọi tên điều này thế nào.** Ba tới năm góc nhìn, có trích dẫn; ưu tiên năm cuốn sách đã có trong app.
3. **Tâm lý học hiện đại nói gì.** Kèm nhãn mức độ bằng chứng.
4. **Trong bản đồ của riêng bạn.** Phần cá nhân hóa tính bằng công thức cố định: năm cá nhân năm ngoái và năm nay, chặng đang ở.
5. **Câu hỏi để tự soi.** Một gợi ý viết nhật ký và nút "Hẹn nhìn lại".
6. **Khi nào nên tìm người hỗ trợ.** Luôn có ở các mục về biến động mạnh.

Cửa vào: từ nhật ký, từ trò chuyện với nhân vật (nhân vật được phép dẫn về thư viện), từ "Tôi là ai", và từ "Hỏi Nilaza" (mục F3).

Mọi mục phải qua quy trình rà soát nội dung nhiều chuyên gia của Nilaza (chuyên gia từng truyền thống, ngôn ngữ, an toàn, nguồn trích) trước khi vào app, và viết song ngữ Việt, Anh ngay từ đầu.

### G5. "Nhận ra bước chuyển" từ dữ liệu của chính người dùng

Khi người dùng đã viết đủ nhiều, app có thể so ba tháng gần đây với giai đoạn trước và nói những điều như: "Gần đây bạn viết về công việc ít hẳn, và về một mối quan hệ nhiều hơn", hoặc "Ba tháng nay các câu hỏi của bạn chuyển từ *nên làm gì* sang *tôi là ai*". Từ đó gợi ý một mục thư viện phù hợp.

Đây là câu trả lời thật cho "có dữ liệu nào cho thấy tôi đang sang giai đoạn mới": có, và đó là dữ liệu của bạn.

Điều kiện:

- Bản đầu chỉ đếm và so sánh ngay trên máy (chủ đề người dùng tự gắn, tâm trạng, công cụ đã dùng), không gửi chữ nhật ký đi đâu.
- Dùng AI để tóm tắt chữ nhật ký là một bước riêng, cần người dùng đồng ý rõ ràng và phải qua quy trình AI của dự án.
- Mở rộng trực tiếp khối "Nilaza đã ghi lại" trong "Tôi là ai", vốn đã chờ đủ 5 mục ghi.

### G6. An toàn

Phần này là bắt buộc, không phải phần phụ.

- **Không chẩn đoán, không khuyên bỏ điều trị, không khuyên "cứ chịu đựng vì đây là thử thách tâm linh".**
- Các mục về biến động mạnh luôn có đoạn: nếu đi kèm ngủ rất ít mà không mệt, ý nghĩ dồn dập, tiêu tiền hoặc hành động bốc đồng, hoặc ý nghĩ lặp lại gây khổ sở và cản trở sinh hoạt, hãy gặp bác sĩ hoặc chuyên gia tâm lý.
- Tình huống khẩn cấp dùng số 115 theo quy tắc sẵn có của dự án; khi ra nước ngoài cần bảng số theo từng nước.
- **Bộ quy tắc an toàn của app hiện chưa có hướng dẫn nào về nội dung tình dục.** Phải viết và duyệt phần này trước khi đưa mục "từ buông bỏ sang ham muốn" hay bất kỳ mục tương tự nào vào app, kể cả cho các nhân vật trò chuyện. Nội dung viết ở mức trưởng thành, không mô tả chi tiết.
- App đã yêu cầu người dùng tự xác nhận đủ 18 tuổi khi đăng ký. Vẫn cần xem lại phần khai báo phân loại độ tuổi trên Google Play khi thêm chủ đề này.
- Bảng ghi sự cố an toàn hiện chưa có loại riêng cho Bản đồ số; cần thêm khi các tính năng mới ở phần F và G có ô nhập chữ.
- Không xếp hạng tôn giáo, không nói thay một tôn giáo, trích đúng nguồn. Quy trình rà soát nội dung của dự án đã có sẵn vai chuyên gia cho từng mảng (kinh điển Á Đông, kinh Phật, triết học phương Tây, hệ biểu tượng, tâm lý học, an toàn, nguồn trích) và đã coi lời tiên đoán là lỗi chặn.

### G7. Rủi ro của hướng này

| Rủi ro | Cách giảm |
|---|---|
| Nội dung sai hoặc hời hợt về một truyền thống | Quy trình rà soát nhiều chuyên gia; mỗi mục có nguồn trích |
| Người dùng coi mục thư viện là lời khuyên y khoa | Phần 6 của mỗi mục; câu chữ "có thể hiểu như…" thay cho "đây là…" |
| Lượng nội dung lớn, làm chậm việc khác | Bắt đầu với 5 đến 7 mục; đo trước khi viết thêm |
| Chủ đề nhạy cảm ảnh hưởng xếp loại độ tuổi | Kiểm tra khai báo trước khi phát hành mục liên quan |
| Trùng với các lô nội dung đã có | Gắn vào lộ trình nội dung ở PLAN.md mục 11, không mở dòng việc song song |

---

## H. Ghi nhận 13 quyết định và lộ trình sau điều chỉnh

### H1. Mười ba câu trả lời và việc kéo theo

| # | Owner trả lời | Việc kéo theo |
|---|---|---|
| Q1 | Tự xây | Giữ nguyên các lô M0 đến M5 |
| Q2 | Xem đầy đủ nội dung | Cần nói rõ phạm vi, xem H2 |
| Q3 | Tick sẵn, hoặc coi đăng ký là đồng ý | Chưa làm đúng như vậy, xem H3 |
| Q4 | Đồng ý | App gửi sự kiện không kèm nội dung; cập nhật khai báo An toàn dữ liệu trên Google Play (việc của Owner); hỏi luật sư xem dữ liệu hành vi có thuộc nhóm nhạy cảm không (cuối mục H2) |
| Q5 | Chưa nâng; gói miễn phí tới 100 người dùng | D1 đổi thành D1a (phần E5, E6) |
| Q6 | Có | Lập gói việc W0. Mỗi bước sau vẫn cần Owner duyệt riêng: tạo khóa chống robot trên Cloudflare, đặt khóa khi dựng web, triển khai dịch vụ nhận đăng ký, chạy SQL nếu thiếu bảng |
| Q7 | Đồng ý | Chọn công cụ báo lỗi khi lập kế hoạch D4 |
| Q8 | Theo đề xuất | Form hai chặng |
| Q9 | Theo đề xuất | B1 đến B3 giữ dữ liệu trên máy; B4 quyết sau |
| Q10 | Có | Đo theo ba mốc ở mục 5.3 của phương án chính |
| Q11 | `nilaza.magicpendigital.com`, dùng cho cả email marketing | Xem H4 |
| Q12 | Đồng ý; tầm nhìn toàn cầu | Xem H4 |
| Q13 | Đồng ý | Thêm câu hỏi ở H3 vào danh sách gửi luật sư |

### H2. Q2 cần nói rõ một điểm

"Xem đầy đủ nội dung" có thể hiểu theo hai cách, và hai cách kéo theo việc rất khác nhau.

**Cách hiểu A: đầy đủ về tài khoản và hành vi.** Email không che, lịch sử đăng nhập, tính năng đã dùng, số Nil, giao dịch, nhóm khách hàng, điểm chấm, thư đã gửi. Làm được ngay trong lô M1, với quyền riêng cho vai trò Owner và nhật ký ghi lại ai xem gì.

**Cách hiểu B: gồm cả nội dung riêng tư.** Chữ trong Nhật ký, nội dung trò chuyện với nhân vật, câu hỏi Tarot, ngày giờ nơi sinh của người dùng và của người thân họ nhập vào. Việc kéo theo:

- Chính sách quyền riêng tư hiện tại chưa nói nhân sự Nilaza có thể đọc các nội dung này; phải sửa và công bố trước.
- Phải khai báo trong mục An toàn dữ liệu của Google Play.
- Một phần nội dung này thuộc nhóm dữ liệu nhạy cảm theo luật Việt Nam và châu Âu. Nghị định 356/2025, Điều 4 liệt kê trong dữ liệu cá nhân nhạy cảm: quan điểm về tôn giáo, tín ngưỡng; tình trạng sức khỏe; dữ liệu tiết lộ đời sống tình dục (đã đọc nguyên văn ba mục này). Cả ba đều có thể xuất hiện trong nhật ký và trò chuyện. Cùng điều đó yêu cầu bên xử lý dữ liệu nhạy cảm phải có quy định phân quyền giới hạn truy cập, quy trình xử lý và biện pháp bảo mật.
- Một số dữ liệu đang nằm trên máy người dùng theo thiết kế (báo cáo Bản đồ số, và theo Q9 là hồ sơ người thân). Admin không xem được nếu không đổi thiết kế.
- Với một app về tự soi, "chủ app đọc được nhật ký của tôi" là rủi ro thương hiệu lớn hơn mọi lợi ích marketing.

**Đề xuất:** làm theo cách hiểu A cho mọi dữ liệu tài khoản, hành vi và mua hàng. Với nội dung riêng tư, không hiện trong các màn hình thường ngày; chỉ mở từng trường hợp khi có lý do cụ thể (người dùng yêu cầu hỗ trợ, nghi lạm dụng, yêu cầu pháp lý), mỗi lần mở phải ghi lý do và được lưu vết, và chính sách quyền riêng tư nói rõ điều này. Marketing tự động không cần đọc chữ của người dùng: các hành trình chạy bằng sự kiện ("đã viết nhật ký 3 ngày liền"), không bằng nội dung.

Owner cần chọn A, hoặc B kèm các việc ở trên.

**Một câu hỏi thêm cho luật sư, liên quan Q4.** Theo bản tóm tắt của trang đăng văn bản, danh mục dữ liệu nhạy cảm ở Điều 4 còn gồm dữ liệu theo dõi hành vi, hoạt động sử dụng dịch vụ trên mạng. Tôi chưa đọc được nguyên văn mục này. Nếu đúng, dòng sự kiện sử dụng ở lô M0 (dù không chứa chữ người dùng viết) có thể phải được xử lý như dữ liệu nhạy cảm: có đồng ý rõ, có phân quyền truy cập, có quy trình. Cần hỏi luật sư trước khi làm M0.

### H3. Q3: vì sao chưa làm đúng như câu trả lời, và cách đạt cùng mục tiêu

Mục tiêu của Owner rõ và hợp lý: **càng nhiều người dùng nhận tin càng tốt, ai không muốn thì tự tắt.**

Vướng mắc: theo các nguồn đã đọc (chi tiết ở phần J; không phải tư vấn pháp lý), cả Việt Nam lẫn châu Âu đều yêu cầu sự đồng ý nhận quảng cáo phải là một hành động chủ động và tách riêng cho từng mục đích. Ô đã tick sẵn, hoặc điều khoản "đăng ký tài khoản là đồng ý nhận tin", không được coi là đồng ý hợp lệ.

| Nơi | Quy định liên quan | Mức chắc chắn của tôi |
|---|---|---|
| Việt Nam | Luật Bảo vệ dữ liệu cá nhân 2025 (hiệu lực 01/01/2026), Điều 9: đồng ý phải tự nguyện, biết rõ, theo từng mục đích; im lặng hoặc không phản hồi không phải là đồng ý. Quảng cáo dựa trên dữ liệu cá nhân cần người đó đồng ý sau khi biết nội dung, phương thức, hình thức, tần suất | Đọc qua các trang tóm tắt luật, chưa đọc văn bản gốc |
| Việt Nam | Nghị định 356/2025, Điều 6: không được thiết lập phương thức mặc định đồng ý; bên xử lý dữ liệu phải lưu được bằng chứng đồng ý. Yêu cầu rút lại đồng ý phải được xử lý trong 2 ngày làm việc | Bản tóm tắt của trang đăng văn bản ghi "cấm cơ chế mặc định đồng ý"; tôi chưa lấy được nguyên văn khoản này |
| Việt Nam | Nghị định về xử phạt (2026): mặc định đồng ý bị phạt 30 đến 50 triệu đồng; coi im lặng là đồng ý 50 đến 70 triệu đồng | Theo một bài báo, chưa đọc văn bản |
| Việt Nam | Nghị định 91/2020 về chống thư rác: email quảng cáo chỉ gửi khi người nhận đã đồng ý trước; có nhãn [QC], có cách từ chối, không quá 3 thư quảng cáo tới một địa chỉ trong 24 giờ | Đọc bản dịch tiếng Anh; con số 3 thư do nhóm khảo sát đọc, tôi chưa tự mở lại điều khoản |
| Châu Âu | GDPR: im lặng, ô tick sẵn hoặc không hành động không phải là đồng ý; Tòa án châu Âu đã xử đúng tình huống ô tick sẵn (vụ Planet49, 2019) | Nguồn chính thức |
| Mỹ | Cho phép gửi rồi để người nhận từ chối | Là ngoại lệ, không phải chuẩn chung |
| Cửa hàng ứng dụng | Apple yêu cầu người dùng chủ động chọn mới được gửi thông báo đẩy quảng cáo; Android 13 trở lên tắt thông báo theo mặc định, app phải xin quyền | Nguồn chính thức |

Với tầm nhìn toàn cầu (Q12) thì chuẩn châu Âu sớm muộn cũng áp dụng. Ngoài luật còn một hệ quả vận hành: thư marketing gửi cho người không chủ động chọn dễ bị báo spam, và vì thư marketing dùng cùng tên miền gốc với thư đăng nhập (Q11), điểm uy tín xấu sẽ kéo cả thư đăng nhập vào hộp spam.

Nhưng phần lớn mục tiêu của Owner **đạt được mà không cần ô tick sẵn**, vì "nhận tin từ Nilaza" gồm bốn loại khác nhau:

| Loại tin | Cần đồng ý marketing không | Mặc định đề xuất |
|---|---|---|
| **Hộp thư trong app**: chào mừng, bảy bài một phút, hướng dẫn tính năng, lời hẹn nhìn lại | Không; đây là một phần của dịch vụ | **Bật cho mọi người**, tắt được trong cài đặt. Đúng như Owner muốn |
| **Email dịch vụ**: xác nhận tài khoản, bảo mật, biên nhận, thay đổi điều khoản | Không | Luôn gửi |
| **Thông báo đẩy** | Hệ điều hành tự hỏi quyền; không thể bật sẵn | Hỏi vào lúc người dùng vừa nhận được một giá trị (ví dụ sau khi đặt lời hẹn nhìn lại) |
| **Email marketing**: ưu đãi, tin sản phẩm, nội dung định kỳ | **Có** | Một **câu hỏi bắt buộc trả lời, hai nút Có và Không**, ngay ở màn đăng ký, viết theo giá trị ("Bạn có muốn nhận bài học một phút và nhịp tuần qua email không?"). Chọn Không vẫn tạo được tài khoản. Hỏi lại một lần ở thời điểm có giá trị; hủy bằng một chạm |

Như vậy mọi người dùng mới đều nhận hướng dẫn và nội dung nuôi dưỡng trong app ngay từ ngày đầu, đúng tinh thần câu trả lời của Owner; chỉ riêng email quảng cáo là cần một cú chạm chủ động.

**Vì sao là câu hỏi Có/Không chứ không phải một ô để trống.** Một ô chưa tick rất dễ bị bỏ qua. Buộc người dùng chọn một trong hai câu trả lời là cách hợp lệ cho tỉ lệ đồng ý cao nhất mà tôi tìm được: trong một nghiên cứu hay được dẫn, câu hỏi bắt buộc chọn cho 88,5% đồng ý, so với 48,2% ở ô để trống. Cần dè dặt: một nghiên cứu lặp lại sau đó không tái hiện được toàn bộ kết quả, và con số của Nilaza sẽ khác. Đây là thứ nên đo ngay từ ngày đầu.

**Bốn việc đi kèm, làm ở lô M0:**

- Lưu lại cho mỗi lần đồng ý: câu chữ người dùng đã thấy (theo phiên bản), thời điểm, kênh. Đây là bằng chứng mà luật Việt Nam yêu cầu bên gửi phải có.
- Rút lại đồng ý bằng một chạm, có hiệu lực ngay.
- Email quảng cáo tới người dùng ở Việt Nam có nhãn [QC] và tuân giới hạn số thư mỗi ngày.
- Thông báo đẩy mang tính quảng cáo dùng công tắc riêng, tách khỏi thông báo nhắc việc người dùng tự đặt.

**Gửi luật sư theo Q13**, thêm một câu vào hai câu đã có: "Với người dùng tại Việt Nam, Nilaza có được mặc định gửi email quảng cáo cho người đã có tài khoản, kèm cách từ chối rõ ràng, hay bắt buộc phải có đồng ý chủ động trước?" Nếu luật sư xác nhận được phép, đổi mặc định cho thị trường đó là một thay đổi cấu hình nhỏ. Cho tới lúc đó, thiết kế theo bảng trên.

Dù theo hướng nào, chính sách quyền riêng tư hiện ghi "không tự đăng ký marketing từ tài khoản ứng dụng" và sẽ phải sửa trước khi gửi bất kỳ email marketing nào tới người dùng app.

### H4. Q11 và Q12: tên miền và tầm nhìn toàn cầu

**Tên miền gửi email.** Dùng `nilaza.magicpendigital.com` như Owner quyết. Thư đăng nhập đang gửi từ nhánh `auth.` của tên miền này; đề xuất thư marketing gửi từ một nhánh riêng khác (ví dụ `news.`), để một đợt bị báo spam không kéo tụt thư đăng nhập. Hai nhánh vẫn chung tên miền gốc nên chỉ tách được một phần; nếu về sau khối lượng email lớn thì nên xem lại. Việc tạo bản ghi tên miền là việc của Owner.

**Sáu quy tắc "sẵn sàng toàn cầu"** áp cho mọi lô từ nay, không mở thêm sóng riêng:

1. Mọi nội dung mới viết song ngữ Việt, Anh ngay từ đầu (đã là quy tắc của dự án); không dựa vào thành ngữ chỉ người Việt hiểu.
2. Lấy chuẩn nghiêm nhất về đồng ý và dữ liệu cá nhân làm mặc định, thay vì làm riêng cho Việt Nam rồi sửa sau.
3. Mọi tin tự động gửi theo giờ địa phương của người nhận.
4. Số khẩn cấp và nguồn hỗ trợ theo từng nước, không chỉ 115.
5. Nội dung về tôn giáo và truyền thống viết sao cho người trong truyền thống đó đọc thấy được tôn trọng.
6. Thư viện chặng đời (G4) lấy tri thức từ nhiều nền văn hóa, nên tự nó là tài sản cho thị trường ngoài Việt Nam.

### H5. Các lô mới và chỗ đặt trong lộ trình

Dùng tiền tố **TG** (tầng thời gian) để không trùng các lô đang có.

| Lô | Nội dung | Loại việc | Sóng |
|---|---|---|---|
| TG0 | Gắn nhãn tầng thời gian cho mọi khối nội dung; kiểm tra tự động | Dữ liệu, không có giao diện | 1 |
| TG1 | Nhãn tầm nhìn, "Đọc thế nào", ba lựa chọn "khớp hay không" trên kết quả; làm trước ở Nhịp thời gian của Bản đồ số, thêm số năm đã đi trong chặng và khoảng tuổi cho bốn thử thách. Phần câu chữ viết chung với lô L5 đang có ở PLAN.md mục 11 | Giao diện và nội dung | 1 |
| TG2 | "Hỏi đúng nơi": dòng giới thiệu ở cửa mỗi công cụ, nhắc khi lệch tầng, gợi ý sửa câu hỏi; sau đó mở rộng "Hỏi Nilaza" (thêm đích Bản đồ số, Hai hệ, Lời người xưa; xét tầm thời gian) và màn "Bản đồ Nilaza" | Giao diện; phần Oracle là thay đổi AI, cần duyệt triển khai riêng | 2 |
| TG3 | "Hẹn nhìn lại" và "Sổ nhìn lại"; bảy bài một phút trong hộp thư | Giao diện; nối với M2 | 2 |
| TG4 | "Chặng đời của tôi" | Giao diện; nối với "Hai hệ cùng nhìn bạn" | 3 |
| TG5 | "Thư viện chặng đời", 5 đến 7 mục đầu | Nội dung là chính | 3 |
| TG6 | "Nhận ra bước chuyển" trên máy; bản dùng AI quyết sau | Giao diện và dữ liệu trên máy | 4 |

Mọi lô có giao diện phải qua cổng thiết kế (prototype, hội đồng khách hàng giả định, Owner duyệt) trước khi viết mã. Mọi nội dung phải qua rà soát nội dung. TG1 nên đi sớm vì nó sửa một vấn đề lòng tin đang có và gần như chỉ là nội dung.

Về thu phí (sơ bộ, phải đối chiếu chiến lược Nil): nhãn tầm nhìn, chú thích, "hỏi đúng nơi" và "Bản đồ Nilaza" miễn phí vì chúng là phần dẫn đường và tạo lòng tin; phần cá nhân hóa sâu của "Chặng đời của tôi" và thư viện có thể tính Nil.

### H6. Sóng 0 sau điều chỉnh

| Việc | Trước | Sau câu trả lời của Owner |
|---|---|---|
| D1 nâng gói Supabase | Bắt buộc trước khi mời người dùng thật | Thay bằng **D1a**: tự sao lưu định kỳ, theo dõi mức dùng, bốn mốc nâng gói |
| D5 nâng gói email | Bắt buộc | Lùi tới mốc 60 thư mỗi ngày hoặc lần gửi marketing đầu tiên |
| D2, D3, D4, D6 | Bắt buộc | Giữ nguyên |
| W0 bật form web | Chờ Q6 | Owner đã đồng ý; lập gói việc và xin duyệt từng bước |
| M0 nền đồng ý và sự kiện | Chờ Q3, Q4 | Q4 xong; phần đồng ý làm theo bảng ở H3 |

Chi phí cố định hằng tháng trước mốc 100 người dùng: **khoảng 0 USD**, chưa gồm AI (trước là từ khoảng 45 USD). Nếu chọn chuyển dự án vào tổ chức đang ở gói Pro (E7) thì khoảng 10 USD.

### H7. Owner đã chốt (29/11/2026, sau khi đọc bản này)

1. **Q2:** theo cách hiểu A như đề xuất ở H2.
2. **Q3:** làm theo bảng ở H3 (hộp thư trong app bật sẵn; email quảng cáo hỏi bằng câu Có/Không bắt buộc chọn); câu chữ cuối vẫn qua luật sư.
3. **Mốc nâng gói:** đồng ý mốc "giao dịch trả tiền thật đầu tiên" và điều kiện bắt buộc "tự sao lưu trước khi mời người dùng thật".
4. **E7:** không chuyển; giữ dự án Supabase như hiện tại.
5. **Hướng TG0 đến TG6:** đồng ý. Việc kế tiếp là prototype TG1 trên Artifact của Nilaza, qua hội đồng khách hàng giả định, rồi Owner duyệt thiết kế trước khi viết mã.
6. **Đưa hai tài liệu và `PLAN.md` vào `main`:** đã duyệt.

Các đồng ý trên là quyết định sản phẩm. Chạy SQL, triển khai dịch vụ máy chủ, bí mật, cài đặt nền tảng và phát hành vẫn xin duyệt từng lần.

---

## I. Đã kiểm chứng và chưa kiểm chứng

**Đã kiểm chứng ngày 29/11/2026**

- Trên chính dự án Supabase của Nilaza (xem danh sách phần mở rộng, chỉ đọc): `pg_cron`, `pg_net`, `pgmq` có sẵn và chưa bật; `vector` đang bật.
- Tổ chức MagicpenDigital trên Supabase ở gói Pro và không chứa dự án Nilaza (đọc qua kết nối của phiên làm việc).
- Tài liệu chính thức của Supabase, đọc trực tiếp: tạm dừng dự án miễn phí sau 7 ngày ít hoạt động và khôi phục trong 90 ngày; gói miễn phí không có sao lưu tự động và được khuyên tự xuất dữ liệu; giới hạn 150 giây (miễn phí) và 400 giây (trả phí), 100 dịch vụ mỗi dự án ở gói miễn phí; gói tính theo tổ chức, 10 USD tín dụng máy chủ, mỗi dự án thêm khoảng 10 USD; điều kiện chuyển dự án giữa các tổ chức; hạn chế dịch vụ khi vượt hạn mức.
- Thời hạn khôi phục dự án bị tạm dừng là **90 ngày**: đọc lại lần hai trên hai trang tài liệu Supabase, vì một nhóm khảo sát báo con số khác (1 năm) mà tài liệu không xác nhận.
- Tài liệu chính thức của Cloudflare, tôi tự mở lại: Workers miễn phí 100.000 lượt mỗi ngày, 10 mili giây xử lý mỗi lượt, 5 lịch hẹn giờ; D1 miễn phí 500 MB mỗi cơ sở dữ liệu, 5 triệu dòng đọc và 100.000 dòng ghi mỗi ngày.
- Nghị định 356/2025, Điều 4: ba mục dữ liệu nhạy cảm (tôn giáo, tín ngưỡng; sức khỏe; đời sống tình dục) và yêu cầu phân quyền giới hạn truy cập, đọc nguyên văn trên trang đăng văn bản.
- Trong repo, tôi tự đếm và tự đọc: 64 tệp thay đổi cơ sở dữ liệu, 96 quy tắc quyền, 35 dịch vụ máy chủ; câu khung hiện tại của giai đoạn đỉnh cao; chính sách quyền riêng tư ghi "không tự đăng ký marketing từ tài khoản ứng dụng" và không có đoạn nào nói về việc nhân sự đọc nội dung riêng tư; quy tắc từ cấm cho nội dung mới; lô L5 ở PLAN.md mục 11.
- Trong repo, do một nhóm khảo sát chỉ đọc mã trên `main` báo lại, kèm tên tệp và số dòng (tôi đối chiếu một số điểm, không phải tất cả): sáu đích hiện có của Oracle; cơ chế gợi ý và nhắc đổi người đọc bài cùng các sự kiện đo; cách tính và cách hiển thị giai đoạn đỉnh cao, thử thách; câu hỏi "Có nói đúng điều bạn đang nghĩ?"; các phần hướng dẫn đang có; việc bộ quy tắc an toàn chưa có hướng dẫn về nội dung tình dục; xác nhận 18 tuổi khi đăng ký.

**Chưa kiểm chứng**

- Dự án Nilaza đang thuộc tổ chức nào, gói gì, dung lượng cơ sở dữ liệu, mức dùng thật và mức giới hạn thư đăng nhập đang đặt: chưa xem.
- Mọi con số ở E3 là phép tính ước lượng, chưa đo. Mười mili giây của Cloudflare Workers có đủ cho việc của Nilaza hay không: chưa thử.
- Các con số Supabase và Cloudflare ghi "do nhóm khảo sát đọc" (30 thư mỗi giờ, nhật ký 1 ngày, ổ 2 GB, R2, Queues, email và Hyperdrive của Cloudflare): tôi chưa tự mở lại trang.
- Pháp lý: nguyên văn Điều 6 Nghị định 356/2025 (cấm mặc định đồng ý) tôi chưa lấy được, chỉ có bản tóm tắt của trang đăng văn bản; mục "dữ liệu theo dõi hành vi" ở Điều 4 cũng chỉ thấy trong bản tóm tắt; trang đó ghi nghị định đã được sửa bởi một nghị định năm 2026 mà tôi chưa đọc; Luật Bảo vệ dữ liệu cá nhân 2025 đọc qua trang tóm tắt; mức phạt đọc qua một bài báo. Tất cả không phải tư vấn pháp lý và cần luật sư xác nhận (Q13).
- Phần tri thức cổ ở G1 là tóm lược để định hướng sản phẩm, nhiều chỗ dựa trên hiểu biết chung chứ chưa đối chiếu văn bản gốc; mỗi dòng phải qua rà soát của chuyên gia từng truyền thống trước khi thành nội dung trong app.
- Phần nghiên cứu ở G1, G2, F5 và H3: tôi đọc tóm tắt của các bài nêu ở phần J, không đọc toàn văn; riêng nghiên cứu về kể chuyện đời mình và con số 88,5% so với 48,2% do nhóm khảo sát dẫn lại.
- So sánh với app cùng loại chỉ dựa trên trang giới thiệu ở cửa hàng ứng dụng.
- Chưa có prototype và chưa chạy hội đồng khách hàng cho bất kỳ màn hình nào ở phần F và G. Câu chữ mẫu ở F3, F4 chỉ để minh họa, chưa qua bộ kiểm tra từ cấm.

---

## J. Nguồn bên ngoài (đọc ngày 29/11/2026)

**Supabase** (tài liệu chính thức, `supabase.com/docs/guides/…`)

- `platform/free-project-pausing`, `platform/upgrading`: tạm dừng sau 7 ngày, khôi phục trong 90 ngày.
- `platform/backups`: gói miễn phí không có sao lưu tự động.
- `functions/limits`: 150 và 400 giây, số dịch vụ mỗi dự án.
- `platform/billing-faq`, `platform/manage-your-usage/compute`: gói theo tổ chức, tín dụng máy chủ.
- `platform/project-transfer`: điều kiện chuyển dự án giữa các tổ chức.
- `deployment/going-into-prod`: giới hạn thư đăng nhập, khuyến nghị trước khi chạy thật.
- `supabase.com/pricing`: hạn mức gói miễn phí và Pro.

**Cloudflare** (tài liệu chính thức, `developers.cloudflare.com/…`)

- `workers/platform/limits`, `workers/platform/pricing`
- `d1/platform/limits`, `d1/platform/pricing`
- `r2/pricing`, `queues/platform/pricing`, `turnstile`, `hyperdrive`, `email-service` (ba mục cuối do nhóm khảo sát đọc)

**Pháp lý** (không phải tư vấn pháp lý)

- Nghị định 356/2025/NĐ-CP, trang `luatvietnam.vn` (Điều 4 nguyên văn; Điều 5, 6 qua tóm tắt).
- Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15: các trang tóm tắt của hãng luật và kiểm toán (đã nêu ở phương án chính).
- Nghị định 91/2020/NĐ-CP về chống tin nhắn rác, thư rác: bản dịch tiếng Anh trên `english.luatvietnam.vn`.
- Mức phạt năm 2026: bài của VOV (nguồn thứ cấp).
- GDPR Điều 4(11), Điều 7, đoạn dẫn 32; Hướng dẫn 05/2020 của EDPB về sự đồng ý.
- Tòa án Công lý Liên minh châu Âu, vụ C-673/17 (Planet49), thông cáo báo chí năm 2019.
- Apple App Review Guidelines, mục 4.5.4; tài liệu Android về quyền thông báo từ Android 13.
- Johnson, Bellman và Lohse (2002), "Defaults, Framing and Privacy", *Marketing Letters*.

**Nghiên cứu**

- Carlson (1985), "A double-blind test of astrology", *Nature* 318.
- Dean và Kelly (2003), "Is astrology relevant to consciousness and psi?", *Journal of Consciousness Studies*.
- Forer (1949), về việc chấp nhận các mô tả tính cách chung chung.
- Wegner và cộng sự (1987) về việc đè nén ý nghĩ; phân tích tổng hợp của Abramowitz, Tolin và Street (2001), PubMed 11434226.
- Frattaroli (2006), phân tích tổng hợp 146 nghiên cứu về viết bộc lộ, PubMed 17073523.
- Bruehlman-Senecal và Ayduk (2015) về việc nhìn từ tương lai để giảm căng thẳng hiện tại.
- Exline và cộng sự (2014), thang đo giằng co tôn giáo và tâm linh.
- Welwood (1984) về né tránh bằng tâm linh (quan sát lâm sàng).
- McAdams và McLean (2013) về bản sắc qua câu chuyện đời mình (dẫn lại, chưa mở bài).
- Viện Sức khỏe Tâm thần Quốc gia Mỹ (NIMH), trang về rối loạn lưỡng cực; Tổ chức OCD Quốc tế (IOCDF) về ý nghĩ ám ảnh tình dục.

**Trong repo**

- `apps/mobile/src/features/numerology/NumerologyTime.tsx`, `calc.ts`; `packages/content/data/numerology-blocks.json`
- `packages/agent-config/oracle-actions.json`; `apps/mobile/src/features/tarot/readerSuggest.ts`
- `apps/web/src/content/legal/vi/privacy.md`
- `docs/proposals/NEW_REFLECTION_MODALITIES_2026-11-27.vi.md` (quy tắc từ cấm)
- `skills/nilaza-content-review/SKILL.md` (các vai rà soát)
- `PLAN.md` mục 7, 9, 11
