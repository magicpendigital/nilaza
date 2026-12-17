# Thẻ linh hoạt — Bước 0: chữ mẫu, câu riêng tư, điểm còn mở (bản 3, 17/12/2026)

Bản này đã qua **một vòng rà nội dung** bởi năm người rà độc lập (Ngôn ngữ, An toàn, Nguồn và quyền, Hệ biểu tượng, Tâm lý). Bản nháp vòng 1 và từng nhận xét nằm trong `docs/content-reviews/flex-card-step0-2026-12-17.json`. Chưa có mã giao diện nào. Chưa có người rà là chuyên gia thật; Owner chưa duyệt chữ.

Owner trả lời 17/12: ngưỡng 1.2 / 0.85 / 90 ký tự và peek 28 dp được duyệt; ô cung hoàng đạo dùng thẻ linh hoạt, hình dọc thì ra thẻ «Ngang»; nhờ phân tích câu riêng tư; cho mở bước 0.

## 00. Owner trả lời 17/12 (lần 2) — quyết định và việc phải sửa theo

| # | Quyết định của Owner | Hệ quả cho bản vẽ và chữ |
|---|---|---|
| 1 | Thẻ Ngang khi chữ lớn: theo phương án B (ảnh 96×144); xem thêm việc chỉnh cỡ chữ nhỏ hơn nếu không phá hệ thống thiết kế | Bản vẽ giữ B. Việc thu cỡ chữ chỉ làm nếu nằm trong thang chữ của Design System; nếu không thì giữ B |
| 2 | Đồng ý thứ tự hàng thẻ đề xuất; có thể cân nhắc thứ tự động theo thói quen người dùng | Thứ tự cố định ở bước 2–3. Thứ tự động là ý tưởng lô sau, cần quyết định riêng về dữ liệu hành vi (riêng tư, Admin) |
| 3 | Đồng ý câu riêng tư theo hướng P3 | Hướng P3 được duyệt. **Chữ cụ thể phải viết lại** vì mục 7 dưới đây đổi sự thật về AI và xóa dữ liệu; chưa duyệt chữ |
| 4 | Đồng ý quy tắc nhớ «Để sau» | Cần thiết kế cụ thể (nhớ bao lâu, hiện lại khi nào) trong lô thẻ mời |
| 5 | Nút chỉ cần chữ «Xem» vì tiêu đề đã có tên cung và «hôm nay» | Đổi nút thẻ cung thành «Xem →». Đã cập nhật trên canvas 17/12 (bản `1797517103-68a9`) |
| 6 | Làm luôn lô này; đồng ý không kèm ngày sinh | Không có nút chia sẻ trên thẻ cung ở lô thẻ linh hoạt; chia sẻ cung (nếu có) là lô riêng và không mang ngày sinh |
| 7 | Câu cung dài: kết hợp ghim thẻ Ngang và rút ngắn hoặc chỉnh cỡ chữ, có tính hệ thống thiết kế | Đề xuất cho lô code: ghim Ngang cho ô Chiêm tinh, kẹp 4 dòng, rút ngắn mẫu câu ở lô riêng (cần sửa hàm máy chủ, cần Owner duyệt deploy). Cỡ chữ không đổi riêng cho thẻ này, chỉ dùng bậc chữ có sẵn |
| 8 | Đồng ý bỏ «Nhắc nhẹ» khỏi thẻ | Bản vẽ cần bỏ |
| 9 | Đồng ý «cung Mặt Trời» thay «ước cung» và dòng ngày giáp ranh | Giữ chữ hiện có |

**Cung Mặt Trăng (Owner hỏi):** có. Biểu đồ trong app (màn Chiêm tinh) tính cả cung Mặt Trăng và cung Mọc (`moonSign`, `risingSign` trong báo cáo biểu đồ; `sky.ts` có `moonSignAt` cho bầu trời hôm nay). Thẻ ở Trang chủ hiện chỉ dùng cung Mặt Trời tra theo ngày sinh. Mặt Trăng đổi cung khoảng mỗi 2,5 ngày nên chỉ ngày sinh thì dễ sai ở ngày chuyển cung; cần giờ và nơi sinh để chắc. Đề xuất: thẻ Trang chủ giữ cung Mặt Trời (không cần giờ sinh); cung Mặt Trăng là nội dung của màn Chiêm tinh, hoặc một thẻ riêng sau khi người dùng có giờ sinh. Chưa vẽ.

**Ba phát hiện về dữ liệu ngày sinh — Owner chỉ đạo (việc của lô sau, chưa làm gì ở lô này):**
1. Xóa ngày sinh trên máy phải đồng bộ xóa bản trên tài khoản (hiện chỉ xóa bản trên máy). Cần thiết kế cơ chế, có thể động vào hàm máy chủ hoặc SQL, cần Owner duyệt từng bước.
2. Owner muốn ngày sinh được gửi lên máy chủ và cho mô hình AI phân tích; người dùng đồng ý điều khoản dùng dữ liệu khi dùng chiêm tinh, thần số học. Hiện tại hợp đồng AI **cấm** gửi ngày sinh gốc cho mô hình, nên đây là đổi hợp đồng AI (`nilaza-ai-runtime`), cần cập nhật điều khoản và chính sách riêng tư, có thể cần xem pháp lý, và phải có màn đồng ý rõ ràng. **Cho tới khi làm xong, câu riêng tư không được nói «AI không nhận ngày sinh» hay ngược lại; phải viết theo đúng hành vi thật tại thời điểm phát hành.**
3. Rà soát và đồng bộ lại luồng xử lý của từng tính năng chiêm tinh và thần số học để mỗi tính năng chạy đúng và ra dữ liệu đúng. Đề xuất: một lô kiểm kê luồng (ngày sinh vào từ đâu, lưu ở đâu, tính ra gì, ai nhận) trước khi sửa.

## 0. BẢN 3 (sau bảng khách hàng và vòng rà nội dung thứ hai): chữ đang vẽ trên canvas

Bảng khách hàng (bốn chân dung giả định) bắt lỗi: chữ thẻ cung cắt giữa câu, mọi cung cùng một câu, «ước cung» khó hiểu, câu riêng tư dài trên thẻ. Nhà thiết kế viết lại (bản v2 trên canvas); năm người rà nội dung rà vòng 2 (9 mục cần sửa, 0 chặn) và chữ đã được sửa theo đó. **Chữ dưới đây chưa qua vòng rà thứ ba, chưa có bản tiếng Anh, Owner chưa duyệt.** Chi tiết từng nhận xét: `docs/content-reviews/flex-card-step0-2026-12-17.json` (mục `round 2`).

| Chỗ | Chữ hiện vẽ |
|---|---|
| Nhãn nhỏ thẻ cung | «Từ ngày sinh bạn đã nhập, một góc nhìn» (giữ) |
| Tiêu đề thẻ cung | «Ma Kết hôm nay» (giữ) |
| Câu thẻ cung, Ma Kết | «Thường gắn với sự kiên trì. Hôm nay, bạn muốn giữ đều đặn việc gì?» |
| Câu thẻ cung, Thiên Bình | «Thường gắn với sự cân bằng. Hôm nay, điều gì giúp bạn thấy cân bằng?» |
| Câu thẻ cung, Bọ Cạp | «Thường gắn với chiều sâu. Hôm nay, bạn muốn nhìn kỹ điều gì?» |
| Nút thẻ cung | «Xem →» (Owner chọn 17/12) |
| Thẻ mời: nhãn nhỏ, tiêu đề | «Cung hoàng đạo» / «Một câu hỏi nhẹ nhàng theo cung của bạn» |
| Thẻ mời: thân | «Nhập ngày sinh để Nilaza tính cung Mặt Trời của bạn. Ví dụ: «Hôm nay, bạn muốn giữ đều đặn việc gì?»» (chữ từ 130%: chỉ còn phần ví dụ) |
| Thẻ mời: nút | «Thêm ngày sinh» (nút chính) / «Để sau» (chữ nhẹ, vùng chạm 48 dp) |
| Màn nhập: tiêu đề, nhãn, nút | «Thêm ngày sinh của bạn» / «Ngày sinh» / «Lưu ngày sinh» / «Để sau» |
| Màn nhập: dòng ngắn trên ô nhập | «Dùng để tính cung và bản đồ chiêm tinh của bạn. Xem cách lưu và sửa ở «Tìm hiểu thêm».» (bản MỤC TIÊU, chưa rà lại) |
| Màn nhập: «Tìm hiểu thêm» | «Ngày sinh được lưu trên máy bạn và, nếu bạn đăng nhập, trong tài khoản. Nilaza gửi ngày sinh tới máy chủ và mô hình AI để tính cung và viết phần chiêm tinh, thần số học cho bạn, theo điều khoản sử dụng dữ liệu bạn đã đồng ý. Bạn sửa được 2 lần trong 7 ngày đầu; sau đó cần liên hệ hỗ trợ. Xóa ngày sinh sẽ xóa cả bản trong tài khoản.» — **bản MỤC TIÊU theo chỉ đạo Owner 17/12; chưa đúng với app hôm nay** (AI chưa nhận ngày sinh, xóa chỉ xóa trên máy); chưa rà nội dung lại; không đưa vào app trước khi lô dữ liệu ngày sinh, điều khoản và màn đồng ý xong |
| Màn nhập: dòng ngày giáp ranh | «Ngày sinh sát ngày chuyển cung có thể ra cung khác; bản đồ sao đầy đủ (có giờ và nơi sinh) sẽ chính xác hơn.» |
| Màn nhập: ví dụ, lời hứa sau lưu | «Bạn sẽ nhận một câu hỏi nhẹ như: «Hôm nay, bạn muốn giữ đều đặn việc gì?»» / «Lưu xong, Trang chủ sẽ hiện cung của bạn và câu hỏi đầu tiên.» |

Phương án P2′ (dòng riêng tư dài ngay trên thẻ) đã bỏ khỏi bảng vì cả bốn khách hàng giả định phản đối; phương án P3 (thẻ không có dòng riêng tư, câu nằm ở màn nhập) là hướng đang vẽ. Hai điều phải xác nhận trước khi chữ riêng tư vào app: (1) người dùng thật sự sửa ngày sinh ở màn nào (mã chỉ cho thấy khóa sửa ở màn Chiêm tinh); (2) chính sách riêng tư (`docs/legal/PRIVACY_DRAFT_2026-12.en.md`) chưa nhắc luồng Trang chủ gửi ngày sinh lên hàm `ai-daily-zodiac-pulse`, việc đồng bộ `birth_profiles` và quy tắc «AI không nhận ngày sinh», nên các câu này chưa có nguồn ở đó. Các mục 1 đến 4 bên dưới là bản 2, giữ để so sánh.

## 1. Chữ mẫu sau vòng 1

### 1a. Ô «Chiêm tinh hôm nay» (có ngày sinh) — thẻ Ngang

| Thành phần | Chữ mẫu (Ma Kết) | Thay đổi so với vòng 1 |
|---|---|---|
| Nhãn nhỏ | `Từ ngày sinh bạn đã nhập, một góc nhìn` | giữ (cả năm người PASS) |
| Tiêu đề | `Ma Kết hôm nay` | giữ |
| Nội dung | `Ma Kết gợi hình ảnh khởi đầu. Hôm nay, bạn có thể thử giữ một nhịp đều cho việc mình quan tâm.` (khoảng 96 ký tự) | **Viết lại**: bỏ «hãy… bằng cách…» (giống chỉ thị), bỏ «điểm bắt đầu biểu tượng» (gượng); đây là **khuôn mới**, không phải chữ đang có trong mã |
| Nhắc nhẹ | `Xem đây như một câu hỏi để soi chiếu, không phải kết luận về tương lai.` | **Viết lại** «Giữ đây như…» thành tiếng Việt tự nhiên |
| Hành động | `Xem bầu trời của bạn` | giữ (Hệ biểu tượng, Ngôn ngữ, Nguồn: PASS; Tâm lý đề nghị «Xem góc nhìn hôm nay» vì sợ hứa lá số; ý kiến khác biệt được ghi lại, chọn giữ vì khớp tên màn đích) |

### 1b. Thẻ mời «thêm ngày sinh» — thẻ Mời

| Thành phần | Chữ mẫu | Thay đổi |
|---|---|---|
| Nhãn nhỏ | `Cung hoàng đạo của bạn` | đổi từ «Bầu trời của bạn» (dễ tưởng sẽ có Trăng, Mọc) |
| Tiêu đề | `Một câu hỏi nhẹ, mang tên cung của bạn` | bỏ «mỗi ngày» (khỏi tạo kỳ vọng hằng ngày) và bỏ «một góc nhìn theo cung» (hứa nội dung riêng theo cung, trong khi chỉ tên cung đổi) |
| Nội dung | `Thêm ngày sinh để Nilaza ước cung của bạn và gợi một câu hỏi nhẹ để tự soi chiếu. Không dự đoán; bạn có thể để sau.` (khoảng 115 ký tự) | «ước» vì mã tra bảng ngày cố định; thêm quyền để sau |
| Nút chính | `Thêm ngày sinh` | giữ |
| Nút phụ | `Để sau` | **mới**: Tâm lý và An toàn đòi một lối thoát ngang hàng; chưa có trong mã, cần thiết kế cách nhớ lựa chọn và không hiện dồn dập |
| Câu riêng tư | xem mục 2 | |

## 2. Câu riêng tư — chỉ nói điều đúng

Năm người rà đã **tự đối chiếu mã**. Kết quả (chỉ đọc mã, chưa kiểm bản đã deploy hay máy thật):

| Điều có thể nói | Kết quả |
|---|---|
| «Ngày sinh chỉ nằm trên máy bạn» / «không gửi đi đâu» | **Sai.** Đăng nhập thì ngày sinh được ghi vào bảng `birth_profiles`; Trang chủ gửi ngày sinh tới hàm cung hoàng đạo khi có kết nối, kể cả khi chưa đăng nhập |
| «Ngày sinh **chỉ để tìm cung**» | **Sai** (phương án P1 vòng 1 bị bỏ): cùng ô ngày sinh còn nuôi Lá số và Bản đồ số |
| «Không đưa ngày sinh cho AI» | **Đúng** với ngày sinh nguyên văn (hợp đồng AI Chiêm tinh, gói chuyển sang chat, Bản đồ số, hàm cung hoàng đạo không gọi mô hình). Chưa nói được: dữ kiện suy ra (cung, số chủ đạo) vẫn có thể tới AI, nên chỉ được nói «ngày sinh» |
| «Bạn sửa được bất cứ lúc nào» | **Đúng ở Hồ sơ**, nhưng màn Chiêm tinh khóa hồ sơ sinh sau tối đa 2 lần sửa trong 7 ngày; nên viết «sửa được», không viết «bất cứ lúc nào» |
| «Bạn xóa được» | **Không được viết.** Nút «Xóa thông tin ngày sinh» chỉ xóa bản **trên máy**; bản trong tài khoản còn tới khi xóa tài khoản |

### Phương án còn lại (Owner chọn)

- **P2′ — nói thẳng nơi lưu:** `Ngày sinh được giữ trên máy bạn và, khi bạn đăng nhập, trong tài khoản. Nilaza dùng nó để tính cung; AI không nhận ngày sinh của bạn.` Đúng từng vế nhưng dài (khoảng 130 ký tự) và dễ gợi lo ngại ở thẻ mời.
- **P3 — thẻ không có câu riêng tư; câu P2′ đặt ở màn nhập ngày sinh, ngay trước khi gõ:** thẻ gọn, không hứa gì, mà người dùng vẫn được nói đúng sự thật trước khi đưa dữ liệu.

**Khuyến nghị: P3.** Cả Nguồn và quyền lẫn An toàn đều khuyên P2 hoặc P3; P3 tránh nhồi câu dài vào thẻ.

## 3. Điều phát hiện trong lúc rà — cần Owner biết (chưa sửa gì)

1. **Độ dài chữ và luật 90 ký tự.** Luật đã duyệt: nội dung trên 90 ký tự thì thẻ thành «Mở rộng». Câu cung đang chạy trong app dài khoảng 130–170 ký tự, nên **hôm nay nó sẽ ra thẻ Mở rộng, không ra thẻ Ngang** như Owner chọn. Có hai cách: (a) ô cung **ghim cứng** dạng Ngang, chữ cắt ở 4 dòng, đọc đủ ở màn đích; (b) rút câu cung xuống khoảng 96 ký tự như mẫu mục 1a (cần sửa mã cả hai nơi, và máy chủ nên cần deploy riêng, nên là một lô khác). Đề xuất: (a) trước, (b) sau.
2. **Xóa ngày sinh chỉ xóa trên máy.** Bản trong tài khoản vẫn còn. Lời nhắn trên màn hình hiện nói «trên máy», nên trung thực, nhưng chính sách riêng tư và thẻ không được hứa xóa.
3. **Trang chủ gửi dữ liệu tới hàm cung hoàng đạo:** ngày/giờ/nơi sinh, biệt danh, mục tiêu, tông và **tiêu đề, tâm trạng của 5 mục nhật ký gần nhất**. Hàm chỉ lưu cung, ngày, mức hồ sơ và số mục nhật ký; không lưu tiêu đề. Bản nháp chính sách riêng tư 12/2026 chưa nhắc luồng này. Nên xem lại có cần gửi tiêu đề nhật ký cho một ô gợi ý cung hay không.
4. **Cung ở Trang chủ tra bảng ngày cố định, còn lá số tính theo thiên văn**: người sinh sát ranh giới có thể thấy hai cung khác nhau. Vì vậy chữ dùng «ước».
5. Khuôn câu cung chỉ có 4 gợi ý chung; chỉ tên cung đổi. Hai tổ hợp cần người đọc khi lên mã: «hành trình chữa lành» + «cơ thể thấy an toàn hơn» (đừng nghe như trị liệu) và «tình yêu» + «nói chậm lại trước khi trả lời một tin nhắn quan trọng» (đừng ngụ ý hành vi của người kia).
6. Chưa có bản tiếng Anh; mọi chữ cần bản en tương đương và rà lại trước khi vào app.

## 4. Điểm còn mở của bảng cũ: thẻ Gọn có vào hàng thẻ ngang không?

Bảng cũ có hai luật mâu thuẫn: hàng cao tối thiểu 208 dp, thẻ Gọn chỉ cao 48 dp. Thẻ Gọn đứng một mình trong hàng trông như chưa hoàn thiện (F9).

Đề xuất: **hai thẻ Gọn xếp chồng trong một ô của hàng** (rộng 200 dp, mỗi thẻ khoảng 100 dp cao); thẻ Gọn lẻ chuyển sang thẻ Dữ liệu. Bảng thiết kế vẽ phương án này để Owner xem.
