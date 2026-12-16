# Rà nội dung vòng 2 và 3: chữ bốn màn phía khách (15/12/2026)

Hồ sơ máy đọc: `customer-privacy-plan-screens-2026-12-15-r2.json`. Chữ sửa xong, sẵn cho mã: `docs/design/ux-analysis/customer-privacy-plan-screens-2026-12-15.copy.json` (vi và en, từng khung, kèm cờ `dependsOn`, chỗ trống `{...}`, biến thể và câu hỏi mở). Không có mã app, SQL hay deploy trong lô này.

## Kết quả

Vòng 1 (hôm nay sớm) cho 10 đạt, 40 cần sửa, 18 bị chặn. Sau mười câu trả lời của Owner, bốn sub-agent viết lại chữ, rồi ba loại người rà độc lập (ngôn ngữ, an toàn, đối chiếu mã) rà lại 66 khung; vòng 2 còn 25 khung cần sửa, đã sửa và rà lại ở vòng 3 (hai khung thêm một lượt kiểm nhỏ).

| Kết quả cuối | Số khung |
|---|---|
| Đạt | 64 |
| Chưa chắc, chờ Owner quyết | 2 (trang «Ai đọc được chuyện bạn kể» bản đủ; Sổ ghi nhớ chế độ chỉ xem) |
| Bị chặn | 0 |
| Bỏ khung | 2 (Sta-S17-52 là ghi chú nhà thiết kế; Pla-P1b-25 trùng Pla-P5-30) |

**«Đạt» ở đây có nghĩa hẹp:** câu đúng với tính năng *như đã mô tả ở cờ `dependsOn`* của khung. Phần lớn tính năng (tự động lưu trữ, «Giữ thêm», xóa thật, tải về, Sổ ghi nhớ, nhắc dùng thử và sự kiện, thông báo đẩy chung) chưa có mã. Chữ chỉ vào app cùng lúc với tính năng của nó, và chưa khung nào là `owner-approved`.

## Lỗi chính đã sửa (mỗi loại một ví dụ)

- **Hứa quá tay:** bỏ «Người dẫn sẽ không còn nhớ những điều này» (lịch sử trò chuyện vẫn được gửi cho AI), bỏ «Nhật ký là chữ bạn tự viết» (Nhật ký còn chứa bài đọc đã lưu), bỏ «Chưa có cuộc trò chuyện nào được xóa» thành «chưa tự động xóa» (vì đã có đường xóa sớm qua email).
- **Sai so với mã:** «mỗi tin được trả lời tính là một» thành «Tối đa 5 tin nhắn mỗi ngày» (máy chủ đếm trước khi gọi AI); khung khách chỉ còn nói đúng những gì khách làm được; tên sự kiện `{eventName}` bỏ vì máy chủ không trả tên.
- **Thiếu trên trang riêng tư:** thêm Tarot, Chiêm tinh, Hồ sơ (kể cả ngày, giờ, nơi sinh đồng bộ lên máy chủ khi đăng nhập), Hội đồng và Oracle; sửa «gửi 3 tin» thành «tối đa 3 tin».
- **Lời hứa bị bỏ theo quyết định 9:** câu «Nilaza sẽ báo trong ứng dụng khi gói đổi» bị xóa ở năm khung.
- **Tiếng Việt, tiếng Anh:** «Chuyện bạn kể nằm ở đâu?», «Hội đồng» thay «buổi», nhãn trợ năng «dùng được sau khi bạn gõ XÓA», «Today's insight» khớp tên trong app.

## Cần Owner quyết (theo thứ tự quan trọng)

1. **Câu «không dùng để huấn luyện AI» và danh sách nhà cung cấp.** Mã đang chạy chat Người dẫn qua OpenRouter tới DeepSeek, dự phòng Xiaomi MiMo; danh sách bạn nêu là Anthropic, OpenAI, Google, DeepSeek. Điều khoản chính thức của DeepSeek (tìm trên mạng 15/12) không cam kết không huấn luyện, dữ liệu xử lý ở Trung Quốc. Trang hiện giữ hai biến thể: A là câu của bạn («Không, tin nhắn của bạn không được dùng để huấn luyện AI»), B là câu chỉ nói điều Nilaza làm được (yêu cầu nơi chạy mô hình không thu thập dữ liệu, còn thực tế do điều khoản của họ). Đề xuất: dùng B cho tới khi bạn đổi tuyến sang nhà cung cấp có cam kết bằng văn bản.
2. **Sổ ghi nhớ chế độ chỉ xem ở bản đầu?** Quyết định Admin vòng 3 nói Sổ không mở trước khi người dùng sửa và xóa được từng dòng, còn quyết định 6 nói bản đầu chỉ hiện «Sắp ra mắt». Đề xuất: bỏ khung chỉ xem (Mem-M14-24).
3. **Khung sự kiện (P6-31, P6-32, S27) và danh sách ba mục Premium ở màn Free** chỉ đúng khi Premium đã mở bán; mã có quy tắc K4 cấm quảng bá Premium khi chưa bán. Đề xuất: không đưa vào bản đầu.
4. **«Giữ thêm 90 ngày»:** cộng vào ngày đến hạn hiện tại, hay tính 90 ngày từ hôm bấm?
5. **Quy tắc đồng hồ lưu trữ** (nhắn tin mới thì mở lại và tính lại, chỉ đọc thì không kéo dài; Hội đồng tính từ câu hỏi cuối): chữ đang nói đúng thế, bạn xác nhận hoặc chỉnh.
6. **Sổ ghi nhớ:** công tắc mặc định TẮT? có báo trước khi hết 90 ngày không? xóa cuộc trò chuyện có xóa dòng Sổ liên quan không?
7. **Sau dùng thử Premium, Sổ và Nhật ký (kể cả bài đọc Premium đã lưu) ra sao** (giữ, ẩn, hết hạn)? Chữ chưa nói gì tới khi bạn quyết.
8. **Màn thông báo trong app hiện tên «Thông báo», chữ đang gọi là «Hộp thư».** Đổi tên màn hay đổi chữ?
9. **Còn mở nhưng không chặn:** thêm kênh báo trước khi xóa cho người tắt thông báo đẩy; khách có tab Lịch sử không (khung S16); trang riêng tư đóng gói trong app hay tải từ web; đội và sao lưu (giữ «Nilaza chưa xác nhận»).

## Chưa kiểm chứng

- Không có chuyên gia con người; reviewer là AI đọc chữ và mã, không thấy điểm ảnh.
- Trang riêng tư là chữ rủi ro cao nhưng chưa chạy engine thứ hai (mca second_opinion).
- Khung trang riêng tư (Pri-V1-34) vừa được thêm hàng Oracle và đổi hai câu theo lời reviewer; phần này chưa qua lượt rà riêng.
- Sự thật về nhà cung cấp AI, giữ tin, truy cập của đội, sao lưu chưa được Owner hay luật sư xác nhận bằng giấy tờ.
- Các mốc 30/60/85/90 ngày và ân hạn 14 ngày được Owner đồng ý nhưng chưa có mã chạy.


## Owner trả lời tám điểm (16/12/2026), cùng lúc duyệt gộp lô này

Lô này chỉ ghi tài liệu; các câu trả lời dưới đây **chưa được áp vào tệp chữ** và vì vậy chưa qua rà. Chữ đổi theo chúng sẽ đi vào một lô sau (rà lại các khung bị đổi), vì đổi chữ sau khi rà làm mất kết quả đạt của khung đó.

1. **Bỏ phần dữ liệu dùng để huấn luyện AI** khỏi trang riêng tư (Owner: các model đã chọn đều công bố không dùng dữ liệu để huấn luyện). Hệ quả cho chữ: bỏ mục «Nhà cung cấp AI có dùng tin nhắn để huấn luyện không?» và hai biến thể A/B. Ghi chú của agent: chưa có bằng chứng bằng văn bản cho DeepSeek (điều khoản chính thức, tra 15/12) nên không được viết câu khẳng định thay thế; danh sách `{providerList}` vẫn phải lấy từ cấu hình đang chạy, kể cả Xiaomi nếu còn trong tuyến.
2. **Sổ ghi nhớ chế độ chỉ xem:** đồng ý đề xuất, tức bỏ khung Mem-M14-24 ở bản đầu.
3. **Khung sự kiện (P6-31, P6-32, S27) và ba mục Premium ở màn Free:** đưa vào để triển khai test trước khi bán chính thức. Cần mở `premiumOnSale`/`premiumEvent` ở môi trường test; quy tắc K4 trong mã (không quảng bá Premium khi chưa bán) phải được điều chỉnh bằng một lô mã riêng.
4. **«Giữ thêm 90 ngày»:** tính 90 ngày từ hôm bấm.
5. **Quy tắc đồng hồ lưu trữ** (nhắn tin mới thì mở lại và tính lại; chỉ đọc không kéo dài; Hội đồng tính từ câu hỏi cuối): xác nhận.
6. **Sổ ghi nhớ:** công tắc mặc định BẬT (ghi chú agent: chữ phải nói rõ điều này lúc bật lần đầu, vì AI sẽ tóm tắt về người dùng); xóa cuộc trò chuyện không xóa dòng Sổ liên quan (chữ phải nói đúng điều đó, và Sổ có đường xóa riêng); có báo trước khi hết 90 ngày.
7. **Sau dùng thử Premium:** giữ Sổ và Nhật ký (kể cả bài đọc Premium đã lưu).
8. **Tên màn thông báo trong app giữ «Thông báo»:** chữ trong khung đổi «Hộp thư» thành «Thông báo».
