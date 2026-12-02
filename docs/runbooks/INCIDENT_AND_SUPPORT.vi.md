# Sự cố và hỗ trợ: ai làm gì khi có chuyện

> Lô D6 (01/12/2026; Owner chốt thời gian phản ứng, hộp thư hỗ trợ và hai đường tắt ngày 02/12/2026). Tài liệu cho Owner, viết bằng ngôn ngữ thường. Chưa có phần nào được diễn tập trên hệ thống thật: mục 11 ghi rõ cái gì đã kiểm chứng và cái gì chưa.
> Chỗ ghi **[Owner điền: …]** là thông tin chỉ Owner biết. Tài liệu này không tự bịa ra.
> Không ghi khóa, mật khẩu hay dữ liệu cá nhân của người dùng vào đây hoặc vào bản ghi sự cố.

## 1. Ba mức nghiêm trọng

Thời gian phản ứng dưới đây **Owner đã chốt ngày 02/12/2026**.

| Mức | Nghĩa là gì | Ví dụ ở Nilaza | Phản ứng (Owner chốt) |
|---|---|---|---|
| **S1: Nghiêm trọng** | Có thể gây hại cho người dùng, mất tiền hoặc lộ dữ liệu. Hoặc cả app không dùng được. | AI trả lời sai nguy hiểm với người đang khủng hoảng. Chi phí AI tăng vọt trong vài giờ. Nghi ngờ lộ dữ liệu người dùng. Ai cũng không đăng nhập được. | Bắt đầu xử lý trong **24 giờ** kể từ lúc biết, kể cả cuối tuần. Làm ngay mục 2; nếu có hại cho người dùng hoặc mất tiền thì tắt tính năng ngay khi biết, không chờ hết 24 giờ. |
| **S2: Nặng** | Một tính năng chính hỏng hoặc chậm, nhiều người bị ảnh hưởng, nhưng không có hại hay mất tiền. | Tarot không ra kết quả. Oracle báo lỗi liên tục. Nhà cung cấp AI ngừng. Thông báo đẩy không gửi được. | Bắt đầu trong **48 giờ**. Tắt tính năng nếu chưa sửa được ngay. |
| **S3: Nhẹ** | Lỗi nhỏ hoặc một vài người gặp, có cách khác để dùng. | Một câu chữ sai chính tả. Một người báo không xóa được nhật ký. Trang web hiện lệch trên một điện thoại. | Trong **7 ngày làm việc**. Ghi vào danh sách việc, không cần tắt gì. |

Không chắc là mức nào thì chọn mức **cao hơn**, rồi hạ xuống sau.

## 2. 15 phút đầu

Mục tiêu 15 phút đầu: **dừng thiệt hại, rồi mới tìm nguyên nhân.** Chưa cần biết lỗi do đâu.

1. **Ghi giờ biết sự cố** và ai báo (chỉ ghi "người dùng", "Owner", "bảng theo dõi", không ghi tên hay email người dùng).
2. **Chọn mức** S1, S2 hay S3 (mục 1).
3. **Có hại cho người dùng, hoặc mất tiền?** Nếu có, **tắt ngay tính năng liên quan** ở Admin (mục 3). Tắt trước, điều tra sau. Tắt không làm mất dữ liệu và người dùng không bị trừ lượt.
4. **Xem Admin có báo gì không.** Mở AI Studio, xem "Nhật ký AI" và "Phản hồi người dùng" để thấy lỗi có tập trung ở một tính năng hay không.
5. **Kiểm tra máy chủ có còn sống không** (mục 5). Lỗi "Database is possibly not accessible" thường là dự án Supabase bị tạm dừng.
6. **Kiểm tra nhà cung cấp AI** (mục 6) nếu chỉ phần AI lỗi.
7. **Nếu nghi lộ dữ liệu hoặc khóa:** dừng mọi việc khác. Không tự đổi khóa hay xóa gì. Chuyển ngay sang mục 8, ghi lại những gì đã thấy, và báo người có quyền xử lý. Việc đổi khóa luôn cần Owner duyệt và Owner tự nhập.
8. **Đặt một dòng thông báo ngắn** cho người dùng nếu sự cố kéo dài hơn 1 giờ (mục 7).
9. **Ghi từng việc đã làm kèm giờ** vào bản ghi sự cố (mẫu ở mục 8). Đừng dựa vào trí nhớ.
10. **Sau 15 phút**, tự hỏi: thiệt hại đã dừng chưa? Nếu chưa, tắt rộng hơn (tắt cả nhóm tính năng AI) rồi mới điều tra tiếp.

Việc nào đụng tới cài đặt Supabase, Vercel, Play, bí mật, chạy SQL hay triển khai hàm đều **cần Owner duyệt từng lần**. Chỉ công tắc trong Admin (mục 3) là việc Owner làm nhanh tại chỗ.

## 3. Tắt một tính năng nhanh trong Admin

Đây là cách nhanh nhất và an toàn nhất. Công tắc nằm trong cơ sở dữ liệu, nên **không cần phát hành lại app** và có hiệu lực ngay khi người dùng gọi tính năng lần tiếp theo.

### Đường vào

1. Mở trang Admin (địa chỉ Owner giữ; bản staging hiện ở project Vercel `nilaza-admin-staging`).
2. Đăng nhập bằng tài khoản có quyền **`ai.manage`** (quyền chỉ xem `ai.read` thì thấy công tắc nhưng không bật hay tắt được).
3. Vào **AI Studio**, ở cột trái mục **Studio** bấm **Công tắc AI**.
4. Bấm **Tải trạng thái** để thấy danh sách.

### Tắt

1. Tìm tính năng trong bảng dưới. Bấm **Tắt tính năng này**.
2. Ghi **lý do** (bắt buộc, 3 đến 200 ký tự, ví dụ "chi phí tăng bất thường 01/12"). Không ghi tên hay email người dùng.
3. Bấm **Xác nhận tắt**. Màu trạng thái đổi thành "Đang tắt" và dòng trên cùng ghi số tính năng đang tắt.
4. Việc tắt được ghi vào lịch sử thao tác của Admin (mục "Lịch sử thao tác").

### Bật lại

Cùng chỗ đó: bấm **Bật lại**, ghi lý do (ví dụ "đã sửa, đã thử lại"), bấm **Xác nhận bật**. Chỉ bật lại khi đã biết nguyên nhân hoặc đã thử xong.

### Các công tắc hiện có

Danh sách khớp với `supabase/functions/_shared/feature-switch.ts` và `apps/admin/feature-switches.js` (11 công tắc):

| Tên trong Admin | Mã | Ghi chú |
|---|---|---|
| Hội đồng | `ai_council` | |
| Trò chuyện với người dẫn | `persona_chat` | |
| Oracle | `oracle_router` | |
| Đọc sâu Chiêm tinh | `astrology_insight` | |
| Giải bài Tarot | `tarot_reading` | |
| Thông điệp hằng ngày | `daily_insight` | |
| Astrology report | `astrology_report` | Đang gỡ, chỉ theo dõi. |
| Ghi chú riêng Tarot | `tarot_note` | |
| Gợi ý người đọc (tầng AI) | `reader_router` | |
| Lời nhắn riêng Thần số học | `numerology_private_message` | **Mặc định TẮT**, chỉ chạy khi có dòng công tắc và đang bật. |
| Báo cáo tổng hợp Thần số học | `numerology_report` | **Mặc định TẮT**, như trên. |

### Điều cần biết

- **Người dùng thấy gì:** thông báo kiểu "tính năng đang tạm nghỉ" (mã lỗi máy chủ `feature_paused`), không mất lượt. Lời khuyên an toàn khi có dấu hiệu khủng hoảng vẫn hoạt động theo mô tả trong Admin.
- **Nếu bảng công tắc chưa có trên máy chủ**, Admin ghi "Chưa có bảng công tắc… các tính năng đang chạy bình thường" và **không tắt được từ Admin**. Khi đó cần Owner duyệt việc khác (ví dụ thu khóa AI, mục 6). Chưa kiểm chứng trên Singapore (mục 11).
- Công tắc **chỉ có cho AI**. Danh sách chờ trên web, thông báo đẩy, xóa tài khoản và mua gói **không** có công tắc ở đây. Xem mục 4 và mục 9.
- **Khác với "Bật/tắt và hạn mức"** ở mục **Tính năng AI** (hạn mức mỗi ngày). Dừng khẩn cấp thì dùng **Công tắc AI**.
- Kiểm tra lại sau khi tắt: mở tính năng đó trong app thử. Nếu app thật chưa kết nối được, ghi "chưa thử" thay vì "đã tắt".

## 4. Tạm dừng form danh sách chờ trên web

Form nằm ở website (`apps/web`) và gửi về hàm `marketing-waitlist` trên Supabase. **Không có công tắc trong Admin**, nên có hai cách, mỗi cách cần Owner duyệt. Owner đồng ý ghi hai cách này làm đường tắt chính thức (02/12/2026).

| Cách | Làm gì | Người dùng thấy gì | Khi nào dùng |
|---|---|---|---|
| **A. Tắt ở máy chủ (nhanh)** | Owner xóa hoặc đổi bí mật `TURNSTILE_SECRET_KEY` của hàm trong Supabase. Hàm sẽ trả `waitlist_unavailable` (503) và **không thu email**. | Form báo lỗi, không lưu gì. Trang web vẫn mở. | Có spam, có người lạm dụng, hoặc nghi lộ dữ liệu. |
| **B. Gỡ form khỏi website** | Owner bỏ biến `PUBLIC_WAITLIST_ENDPOINT` (hoặc khóa Turnstile công khai) khi đóng gói web rồi tải bản web mới lên. Form được thay bằng thông báo "Kết nối đăng ký đang được hoàn thiện." | Thông báo "Biểu mẫu hiện chưa sẵn sàng nhận email; bạn vui lòng quay lại sau." | Cần dừng lâu hơn, hoặc sửa nội dung form. |

Sau khi dừng, kiểm tra bằng cách mở trang web ở cửa sổ ẩn danh và thử gửi (dùng email thử của Owner). Muốn mở lại thì làm ngược lại. Mã nguồn: `supabase/functions/marketing-waitlist/handler.ts` và `apps/web/src/lib/waitlistConfig.ts`. **Chưa thử các bước này** (mục 11). Từ lô W0, hàm còn giới hạn **10 lần gửi mỗi giờ cho mỗi địa chỉ mạng** (Owner duyệt 02/12/2026; người vượt giới hạn nhận lỗi `rate_limited`, 429). Giới hạn này chặn bớt spam nhưng không thay hai cách dừng ở trên: cách A vẫn dừng hẳn việc thu email.

## 5. Supabase tạm dừng dự án (gói miễn phí)

**Chuyện gì xảy ra.** Theo bản bổ sung 29/11 ([GROWTH_READINESS_SUPPLEMENT_2026-11-29.vi.md](../proposals/GROWTH_READINESS_SUPPLEMENT_2026-11-29.vi.md), mục rủi ro gói miễn phí): dự án gói miễn phí **tự tạm dừng nếu ít hoạt động trong 7 ngày**; có thư cảnh báo trước; khôi phục bằng một nút trong 90 ngày. Con số này lấy từ tài liệu đó, chưa kiểm lại trên bảng điều khiển hôm nay.

**Người dùng thấy gì.** Mọi tính năng cần máy chủ (đăng nhập, AI, đồng bộ, mua gói) đều lỗi. Phần nội dung tĩnh và dữ liệu lưu trên điện thoại vẫn dùng được. Hộp thoại lỗi có thể nói về cơ sở dữ liệu không truy cập được.

**Cách khôi phục (việc của Owner).**

1. Đăng nhập Supabase, mở tổ chức Nilaza Free, mở dự án Singapore (mã dự án có trong `docs/HANDOFF_CURRENT_STATE.vi.md`).
2. Nếu thấy dự án đang "Paused", bấm **Restore** (khôi phục). Chờ đến khi trạng thái là hoạt động.
3. Mở app, thử đăng nhập và một tính năng AI. Đọc Admin xem công tắc nào vẫn đang bật hay tắt đúng ý.
4. Ghi vào bản ghi sự cố: dự án tạm dừng từ lúc nào, khôi phục lúc nào, có mất dữ liệu không.

**Phòng ngừa.** Bản bổ sung đề xuất phần kiểm tra "hệ thống còn sống" ở lô D4 và chuyển sang gói có sao lưu và không tạm dừng khi có người dùng thật. Hai việc này chưa làm; cho đến khi làm, Owner nên tự mở app một lần mỗi vài ngày.

**Không có hỗ trợ từ Supabase ở gói miễn phí** (cùng tài liệu), nên quy trình này là cách tự xử lý.

## 6. Nhà cung cấp AI ngừng hoặc lỗi

**Cách Nilaza chạy.** Mỗi tính năng có một chuỗi model: model chính rồi model dự phòng (OpenRouter, một phần dùng Anthropic). Chuỗi chỉnh ở Admin: **AI Studio › Model chính và dự phòng** và **Nhà cung cấp và chuỗi model** (Owner đã quyết model do Owner cấu hình ở Admin).

**Người dùng thấy gì (đã đọc mã, chưa thử thật).**

- Model chính lỗi nhưng dự phòng chạy được: người dùng không thấy khác biệt.
- Cả chuỗi lỗi: tùy tính năng. Trò chuyện với người dẫn có câu trả lời dự phòng an toàn ("đang tạm phản hồi theo hướng an toàn trong khi kết nối AI được khôi phục…") trong `supabase/functions/ai-persona-chat/index.ts`. Các tính năng khác có thể báo lỗi tạm thời (mã `ai_unavailable`, 503). **Chưa kiểm từng tính năng.**
- Đã tắt công tắc (mục 3): người dùng thấy "đang tạm nghỉ", không mất lượt.

**Việc cần làm.**

1. Xem trang tình trạng của nhà cung cấp (OpenRouter, Anthropic) để biết lỗi từ phía họ hay phía mình.
2. Nếu lỗi từ nhà cung cấp và chưa có dự phòng chạy được: tắt các công tắc AI liên quan (mục 3), ghi thông báo (mục 7).
3. Có thể đổi model dự phòng ở Admin (Model chính và dự phòng), có lưu lịch sử thao tác.
4. Nếu nghi khóa AI bị lộ hoặc chi phí tăng bất thường: tắt tất cả công tắc AI trước (mức S1), rồi Owner tự xử lý khóa (đổi khóa, đặt hạn mức chi tiêu ở nhà cung cấp). Agent không đọc hay đặt khóa.
5. Khi nhà cung cấp trở lại: bật lại từng công tắc, thử từng tính năng, rồi mới thông báo đã ổn.

## 7. Liên hệ người dùng khi có sự cố

Nguyên tắc: **nói ngắn, nói thật, không đổ lỗi, không hứa giờ xong nếu chưa chắc.** Không nhắc tới nguyên nhân kỹ thuật chi tiết và không nhắc ai bị ảnh hưởng theo tên.

**Kênh có thể dùng:** hộp thư hỗ trợ **magicpendigital@gmail.com** (Owner xác nhận 02/12/2026). Các kênh khác (dòng thông báo trong app, trang web, mạng xã hội) chưa được xác nhận: [Owner điền khi có]. Thông báo đẩy và email quảng cáo **không** dùng để báo sự cố cho đến khi luồng C xong phần đồng ý (xem mục 9). Email dịch vụ (ví dụ báo lỗi bảo mật) mới được gửi theo bản bổ sung 29/11.

**Mẫu thông báo ngắn (sự cố đang diễn ra):**

> Nilaza đang gặp sự cố ở [tên tính năng]. Chúng tôi đã tạm dừng tính năng này để bảo vệ bạn. Dữ liệu và lượt dùng của bạn không bị mất. Chúng tôi sẽ cập nhật khi có tin mới. Nếu cần hỗ trợ, hãy liên hệ magicpendigital@gmail.com.

**Mẫu khi đã xong:**

> [Tên tính năng] đã dùng lại bình thường từ [giờ ngày]. Xin lỗi vì sự bất tiện. Nếu bạn vẫn gặp lỗi, hãy cho chúng tôi biết qua magicpendigital@gmail.com.

**Nếu có khả năng lộ dữ liệu cá nhân:** dừng soạn thông báo chung. Ghi lại sự việc theo mục 8, rồi **hỏi luật sư của Owner** [Owner điền: luật sư hoặc người tư vấn] trước khi gửi thông báo cho người dùng hoặc cơ quan quản lý. Đây là việc Owner quyết, không phải việc agent tự làm.

## 8. Ghi bản sự cố sau khi xong

Viết trong 2 ngày làm việc sau S1 hoặc S2, ngắn một trang, lưu ở nơi Owner chọn [Owner điền: nơi lưu bản ghi sự cố]. **Không dán email, tên người dùng, nội dung nhật ký hay trò chuyện, và không dán khóa.** Chỉ dùng số lượng ("khoảng 30 người") và mô tả.

```
SỰ CỐ: [tên ngắn]            Mức: S1 / S2 / S3
Ngày giờ biết:               Ngày giờ dừng thiệt hại:      Ngày giờ xong hẳn:
Người xử lý:

1. Chuyện gì đã xảy ra (2 đến 4 câu, ngôn ngữ thường)

2. Người dùng bị ảnh hưởng thế nào (tính năng nào, khoảng bao nhiêu người,
   có mất tiền / mất dữ liệu / có nguy cơ hại không)

3. Dòng thời gian (mỗi dòng: giờ, việc đã làm)

4. Nguyên nhân (nếu chưa biết thì ghi "chưa biết")

5. Cách dừng thiệt hại và cách sửa

6. Đã thông báo cho người dùng chưa? Bằng kênh nào, lúc nào?

7. Điều đã làm tốt / điều chưa tốt (không đổ lỗi cho người)

8. Việc cần làm để không lặp lại (mỗi việc: ai, hạn)

9. Có cần cập nhật tài liệu này, PLAN.md hay hồ sơ nào không?
```

## 9. Hỗ trợ: hộp thư và thời gian trả lời

Owner xác nhận hộp thư hỗ trợ ngày 02/12/2026. Các ô còn lại chưa xác nhận nên để trống.

| Mục | Nội dung |
|---|---|
| Hộp thư hỗ trợ chính thức | **magicpendigital@gmail.com** (Owner xác nhận 02/12/2026). Trùng với địa chỉ các trang công khai đang ghi. Nếu sau này đổi sang địa chỉ khác (ví dụ Cloudflare Email Routing, xem `docs/HANDOFF_CURRENT_STATE.vi.md`) thì phải sửa cả các trang công khai. |
| Ai đọc hộp thư | [Owner điền: tên vai trò, không cần tên người] |
| Giờ làm việc hỗ trợ | [Owner điền: ngày giờ] |
| Trả lời lần đầu trong | [Owner điền: thời gian cam kết] |
| Giải quyết xong trong | [Owner điền: thời gian cam kết] |
| Câu trả lời mẫu | [Owner điền hoặc duyệt: lời chào, lời xin lỗi, lời hướng dẫn] |
| Ai thay khi vắng | [Owner điền] |

**Cách xếp loại thư.**

- Thư báo hại, khủng hoảng, nghi lộ dữ liệu: coi như **S1**, xử lý ngay (mục 2). Lưu ý: Nilaza **không** phải dịch vụ cấp cứu. Với người đang gặp nguy hiểm, câu trả lời mẫu cần chỉ tới số khẩn cấp của nước họ [Owner điền: số khẩn cấp và nguồn hỗ trợ được duyệt; bản bổ sung 29/11 lưu ý cần theo từng nước, không chỉ 115].
- Báo lỗi tính năng: S2 hoặc S3.
- Yêu cầu xóa dữ liệu hoặc rút lại đồng ý: mục 10.
- Hủy gói Premium: người dùng tự hủy trong Google Play (trang xóa tài khoản đã ghi rõ). Hoàn tiền theo chính sách Google Play.

**Ghi chép khi hỗ trợ:** không chép nội dung riêng tư của người dùng (nhật ký, trò chuyện, trải bài) vào thư trả lời hay bản ghi. Bản bổ sung 29/11 đề nghị chỉ mở nội dung riêng từng trường hợp khi có lý do cụ thể và lưu vết; quy trình đó chưa có (luồng C).

## 10. Yêu cầu xóa dữ liệu và rút lại đồng ý

> **Đây không phải tư vấn pháp lý.** Mục này chỉ ghi lại những gì Nilaza đã công bố và những gì tài liệu nội bộ đã đọc. Luật sư xác nhận ở câu hỏi Q13.

### 10.1. Nilaza đã hứa công khai điều gì

Nguồn: [account-deletion.md](../../apps/web/src/content/legal/vi/account-deletion.md) (cập nhật 16/11/2026) và [privacy.md](../../apps/web/src/content/legal/vi/privacy.md) (cập nhật 28/11/2026).

**Xóa trong app:** Tôi › Tài khoản › Xóa tài khoản, xác nhận hai lần. Việc xóa không hoàn tác được. (Trang ghi nếu chưa thấy mục này thì dùng email. Ghi chú: PLAN.md hiện ghi giao diện này đang tắt bằng cờ `accountDeleteLive=false`.)

**Xóa khi không mở được app:** người dùng gửi email tiêu đề "Xóa tài khoản Nilaza" **từ đúng email đăng nhập**. Nilaza chỉ xử lý yêu cầu đến từ đúng email của tài khoản.

**Dữ liệu bị xóa:** tài khoản, hồ sơ và hồ sơ ngày sinh, nhật ký, trò chuyện, trải Tarot, bài đọc Chiêm tinh đã lưu trên máy chủ, nhật ký kỹ thuật AI gắn tài khoản, sự kiện sử dụng, yêu cầu đang chờ, đăng ký danh sách chờ cùng email, trạng thái Premium trên máy chủ Nilaza, và hồ sơ khách hàng cùng lịch sử mua tại RevenueCat.

**Dữ liệu được giữ:** kết quả can thiệp của bộ lọc an toàn (đã xóa phần có thể trích lời người dùng, không còn gắn tài khoản); bản ghi yêu cầu xóa chỉ chứa mã băm, **tự xóa 90 ngày sau khi hoàn tất**; nhật ký kỹ thuật thông báo thanh toán (thời hạn lưu chưa chốt, xem 10.3); hồ sơ giao dịch do Google Play giữ.

**Gói Premium:** xóa tài khoản không tự hủy gói trên Google Play. Người dùng phải hủy trước.

### 10.2. Hạn xử lý

| Việc | Hạn ghi trên trang công khai | Hạn ghi ở bản bổ sung 29/11 |
|---|---|---|
| Xử lý yêu cầu xóa qua email | **Không có.** Trang không ghi số ngày. | Không có |
| Xử lý yêu cầu xóa trong app | Không có số ngày ở trang. | Không có |
| Rút lại đồng ý nhận tin | **Không có.** Privacy chỉ nói email cập nhật "sẽ có cách hủy nhận tin". | Nghị định 356/2025, Điều 6: yêu cầu rút lại đồng ý phải xử lý trong **2 ngày làm việc**. Ghi chú của chính bản bổ sung: chỉ có bản tóm tắt của trang đăng văn bản, chưa lấy được nguyên văn; luật sư cần xác nhận. |
| Xóa bản ghi yêu cầu xóa (chỉ mã băm) | **90 ngày** sau khi hoàn tất | Không có |

Vì trang công khai **không ghi hạn xử lý**, tài liệu này không đặt một hạn tự nghĩ ra cho yêu cầu xóa. Việc này vào mục "Cần luồng C xử lý" bên dưới. Cho đến khi có quyết định, Owner nên chọn một hạn nội bộ: [Owner điền: hạn xử lý yêu cầu xóa, và hạn xử lý yêu cầu rút lại đồng ý]. Gợi ý cẩn trọng: đặt hạn rút lại đồng ý **không dài hơn 2 ngày làm việc**, vì đó là con số duy nhất tìm được trong tài liệu nội bộ (không phải tư vấn pháp lý).

### 10.3. Các bước khi nhận yêu cầu xóa qua email

1. **Ghi nhận** ngày nhận. Không sao chép email người dùng vào nơi khác ngoài hộp thư.
2. **Kiểm tra người gửi** có đúng là email đăng nhập của tài khoản không (cùng cam kết với trang công khai). Nếu không khớp, trả lời nhẹ nhàng, yêu cầu gửi lại từ đúng email, **không xóa**.
3. **Nhắc hủy gói Premium** trong Google Play nếu người đó đang có gói.
4. **Thực hiện xóa.** Hàm `account-delete` chạy khi người dùng tự bấm trong app. Cách xóa thủ công khi người dùng chỉ gửi email **chưa có quy trình đã kiểm chứng** trong repo: [Owner điền hoặc giao việc: cách thực hiện, ai được làm]. Mọi thao tác trực tiếp trên Supabase cần Owner duyệt từng lần, và không xóa thẳng từng bảng bằng tay.
5. **Trả lời xác nhận** khi xong. Không ghi tên hay email trong bản ghi nội bộ, chỉ ghi "một yêu cầu xóa, nhận ngày X, xong ngày Y".

### 10.4. Rút lại đồng ý

- Hiện Nilaza **chưa gửi email marketing** và chưa có màn đồng ý. Phần đồng ý do luồng C làm (Q2, Q3, Q4).
- Thiết kế đề xuất ở bản bổ sung: rút lại bằng một chạm, có hiệu lực ngay. Trước khi có, **yêu cầu dừng nhận tin từ người dùng** (qua hộp thư hỗ trợ) phải được ghi nhận và xử lý theo hạn nội bộ ở 10.2.
- Người đăng ký danh sách chờ và muốn rút email: xem mục "Cần luồng C xử lý" (hiện không có đường rõ ràng trên trang công khai).

### 10.5. Cần luồng C xử lý

Luồng C là chủ của các trang công khai (`apps/web/src/content/legal/`). Phiên viết tài liệu này **không sửa** các trang. Những chỗ lệch hoặc thiếu:

1. **Không có hạn xử lý ở trang công khai.** Trang xóa tài khoản và trang quyền riêng tư không ghi hạn cho yêu cầu xóa hay rút lại đồng ý, trong khi bản bổ sung 29/11 nêu 2 ngày làm việc cho rút lại đồng ý (chưa có nguyên văn, chưa luật sư xác nhận). Cần quyết định và ghi số ngày nếu muốn công bố.
2. ~~**Thời hạn lưu nhật ký thanh toán chưa chốt.**~~ Đã xong 02/12/2026: Owner chốt **90 ngày**, khớp lệnh tự xóa đã có trong `20261116090000_revenuecat_entitlements.sql`; trang xóa tài khoản (vi, en) đã ghi.
3. **Người chỉ đăng ký danh sách chờ (chưa có tài khoản)** không có cách rút email: trang xóa tài khoản chỉ nói đăng ký danh sách chờ bị xóa **khi xóa tài khoản**. Trang riêng về danh sách chờ trên website cần ghi cách hủy.
4. **Chính sách quyền riêng tư ghi "không tự đăng ký marketing từ tài khoản ứng dụng".** Bản bổ sung nói câu này sẽ phải sửa trước khi gửi bất kỳ email marketing nào tới người dùng app (và nay cần phản ánh mô hình Có/Không đã duyệt).
5. **Cách xóa khi chỉ có email.** Trang hứa xử lý yêu cầu từ đúng email; chưa có quy trình nội bộ kiểm chứng để làm việc đó (10.3, bước 4).
6. ~~**Hộp thư hỗ trợ.**~~ Đã xong 02/12/2026: Owner xác nhận magicpendigital@gmail.com, trùng địa chỉ trên trang công khai.
7. **Trạng thái "Xóa trong app".** Trang mô tả đường xóa trong app như đang dùng được, nhưng PLAN.md ghi giao diện đang tắt bằng cờ. Trang đã có câu "nếu chưa thấy mục này…", nên chỉ cần kiểm lúc bật cờ.

### 10.6. Nhãn chờ Owner đang hiện trên trang công khai (rà 02/12/2026) — **đã xử lý 02/12/2026**

Owner quyết 02/12/2026: thời hạn lưu nhật ký thông báo thanh toán **90 ngày** (sau đó tự xóa); người bán hiển thị trên Google Play: **Magicpen Digital**. Cả hai nhãn dưới đây đã được thay trên trang vi và en; bảng giữ lại để đối chiếu. Tên người bán phải khớp đúng tên nhà phát triển trên Play Console.

Rà bằng tìm chữ trong `apps/web/src/content/legal/` (vi và en). Hai nhãn dưới đây đang hiện ra cho người đọc website:

| Trang | Dòng | Nhãn đang hiện | Owner cần quyết |
|---|---|---|---|
| Xóa tài khoản và dữ liệu (`vi/account-deletion.md` và `en/account-deletion.md`, dòng 38) | Nhật ký kỹ thuật thông báo thanh toán | [CẦN OWNER QUYẾT: thời hạn lưu] / [OWNER TO DECIDE: retention period] | Giữ nhật ký này bao lâu (ví dụ 90 ngày, 1 năm). |
| Điều khoản (`vi/terms.md` và `en/terms.md`, dòng 29) | Người bán hiển thị trên Google Play | [CẦN OWNER ĐIỀN: tên nhà phát triển hoặc pháp nhân bán gói] / [OWNER TO FILL IN: …] | Tên người bán đúng như trên Google Play Console. |

Không còn nhãn "chờ duyệt" nào khác trong các trang công khai. Hộp thư trên các trang đã khớp hộp thư hỗ trợ Owner xác nhận. Mục 10.5 điểm 4 (câu "không tự đăng ký marketing") **chưa sửa** vì đang đúng với hiện trạng và chờ luật sư trả lời Q13; lô W0 bổ sung vào trang quyền riêng tư phần mã băm địa chỉ mạng và cách rút email khỏi danh sách chờ.

## 11. Đã kiểm chứng và chưa kiểm chứng

**Đã kiểm chứng (01/12/2026, bằng đọc mã và tài liệu):**

- Danh sách 11 công tắc và việc "tắt chỉ khi có dòng enabled=false; hai công tắc Thần số học mặc định tắt": `feature-switch.ts`, `apps/admin/feature-switches.js`.
- Đường vào Admin: AI Studio › Studio › Công tắc AI; cần `ai.manage` để đổi, `ai.read` để xem; phải ghi lý do 3 đến 200 ký tự; có lịch sử thao tác.
- Hàm `marketing-waitlist` trả 503 `waitlist_unavailable` khi thiếu bí mật Turnstile; web hiện thông báo thay form khi cấu hình không hợp lệ (`apps/web/src/lib/waitlistConfig.ts`, `WaitlistForm.astro`).
- Hạn và nội dung trang công khai: đọc nguyên văn hai tệp markdown.
- Số liệu về tạm dừng 7 ngày, khôi phục 90 ngày và Nghị định 356/2025 chỉ **trích lại từ bản bổ sung 29/11**, không kiểm nguồn gốc.

**Chưa kiểm chứng:**

- Bảng công tắc có trên Singapore và Admin production đọc/ghi được chưa; chưa tắt thử rồi bật lại.
- Cách tắt form danh sách chờ (mục 4) chưa thử, kể cả hành vi sau khi luồng A đổi giới hạn theo địa chỉ mạng.
- Cách khôi phục dự án Supabase (mục 5) chưa diễn tập; giao diện nút Restore có thể khác.
- Hành vi từng tính năng AI khi cả chuỗi model lỗi (chỉ đọc mã trò chuyện).
- Cách xóa thủ công theo yêu cầu qua email.
- Thời gian phản ứng ở mục 1 (24 giờ / 48 giờ / 7 ngày làm việc) Owner đã chốt 02/12/2026 nhưng chưa diễn tập.
- Các ô **[Owner điền: …]** còn lại ở mục 7, 8, 9, 10.

**Việc tiếp theo cho Owner:** điền các ô trống, rồi cho một phiên thử "15 phút đầu" trên Admin: tắt một công tắc ít quan trọng, đọc lại trạng thái, bật lại, và ghi thời gian thật.
