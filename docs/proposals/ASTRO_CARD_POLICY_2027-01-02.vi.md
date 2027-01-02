# Thẻ bản đồ sao: hoàn tiền, dữ liệu người nhận, câu hỏi mở trên bản vẽ v2 (02/01/2027)

Trạng thái: **Owner trả lời ba mục ngày 02/01/2027, mỗi mục «Theo đề xuất» / «Theo phương án đề xuất»** (sau khi duyệt bản vẽ v2 ngày 31/12/2026, PR #302). Đây là duyệt **hướng**: chưa duyệt chữ cuối, mã, sản phẩm Google Play, chính sách đăng công khai hay phát hành. Mọi chữ dưới đây là nháp. Chưa tra chính sách Google Play, Play Billing, thuế, luật bảo vệ dữ liệu; các điểm đó ghi rõ «chưa kiểm chứng».

**Lưu ý trung thực:** ở mục 1 và 2, trước đó **chưa có** đề xuất cụ thể bằng văn bản (bản vẽ chỉ ghi «[CHỜ OWNER QUYẾT]» và «[CHỜ OWNER/CHÍNH SÁCH]»). Đề xuất dưới đây được viết **sau** câu trả lời của Owner để «theo đề xuất» có nội dung cụ thể. **Owner đã đọc và xác nhận hai mục này ngày 02/01/2027 («Xác nhận 2 đề xuất»).** Đây vẫn là xác nhận hướng: chưa duyệt chữ chính sách đăng công khai, mã, sản phẩm Play, bán thẻ cho người thân hay phát hành; phải tra tài liệu chính thức của Google Play và đối chiếu chính sách riêng tư trước.

## 1. Hoàn tiền và hết hạn cho thẻ mua cho người thân (đề xuất)

Nguyên tắc: **không bao giờ thu tiền trước rồi mới biết người nhận có làm được thẻ hay không.**

| Tình huống | Đề xuất |
|---|---|
| Người mời chưa trả tiền | Lời mời chỉ là một đường liên kết; chưa tính tiền ở bước này. |
| Người nhận mở lời mời, nhập ngày giờ nơi sinh trên máy mình | Ứng dụng kiểm tra ngay trên máy người nhận: có giờ sinh chính xác không, có đủ 18 tuổi không. Nếu không đạt, người nhận chỉ thấy thẻ rút gọn miễn phí (nếu đủ 18 tuổi); **người mời không bị tính tiền**. |
| Người nhận đạt điều kiện | Người mời được báo «họ đã sẵn sàng», lúc đó mới thấy nút trả 39.000 ₫ (Premium 19.500 ₫). Người nhận không phải trả gì. |
| Đường liên kết hết hạn | 30 ngày kể từ lúc tạo; hết hạn thì không tính tiền. Người mời hủy được lúc nào cũng được khi chưa trả. |
| Đã trả, thẻ chưa được tạo ra do lỗi của Nilaza | Hoàn tiền đầy đủ qua Google Play. |
| Đã trả, thẻ đã tạo, người nhận không thích | Không hoàn tiền vì lý do «không thích»; nói rõ trước khi trả (một dòng trên màn trả tiền). Quy định hoàn tiền mặc định của Google Play vẫn áp dụng, Nilaza không hứa hơn hay kém. |

Chưa kiểm chứng và phải tra tài liệu chính thức trước khi viết mã hay mở bán:
- Google Play có cho phép kiểu «trả tiền sau khi người nhận sẵn sàng» cho sản phẩm dùng một lần không, và chính sách hoàn tiền nào áp dụng; cần một mã sản phẩm riêng cho mức Premium giảm 50%.
- Thuế và cách Play tính phí cho thẻ tặng.
- Cách đổi mẫu sau khi mua: **không có chính sách**, vẫn không hứa «đổi trong 7 ngày».

## 2. Dữ liệu của người nhận và người mời (đề xuất)

Nguyên tắc: **dữ liệu sinh của người nhận ở lại trên máy người nhận.**

- Đường liên kết chỉ mang một mã mời; không mang ngày giờ nơi sinh. Máy chủ chỉ lưu: mã mời, thời điểm tạo, hạn dùng, trạng thái (chưa mở, đã sẵn sàng, đã mua, hết hạn, đã hủy). Biệt danh người mời chỉ đi kèm khi người mời tự bật.
- Người nhận nhập ngày giờ nơi sinh trên ứng dụng của mình; thẻ dựng trên máy người nhận; người mời không nhìn thấy dữ liệu đó, cũng không nhập hộ.
- Không có màn nhập ngày sinh trên trang web (giữ như bản vẽ): iPhone và máy chưa cài chỉ thấy «Hiện chỉ có trên Android» và nút sao chép liên kết.
- Người nhận không cần tài khoản để mở lời mời và xem thẻ rút gọn miễn phí. Để nhận thẻ đầy đủ được tặng, cách ghép với mã mời chưa thiết kế (chưa kiểm chứng; có thể cần tài khoản).
- Xóa: mã mời hết hạn sau 30 ngày thì xóa khỏi máy chủ; người mời hủy thì xóa ngay. Dữ liệu sinh của người nhận nằm trên máy họ nên xóa ứng dụng là xóa.
- Dưới 18 tuổi: kiểm bằng năm sinh người nhận tự nhập ngay trên máy họ; không đủ thì không tạo thẻ và **không lưu** ngày sinh đó ở máy chủ.

Chưa kiểm chứng: mọi điều trên phải được đối chiếu với `docs/legal/PRIVACY_DRAFT_2026-12.vi.md`, biểu mẫu An toàn dữ liệu của Google Play và luật hiện hành trước khi đăng công khai. Đây không phải tư vấn pháp lý. Nếu có bất kỳ dữ liệu người nhận nào phải lên máy chủ, cần một lô riêng, có chạy SQL và duyệt riêng của Owner.

## 3. Các câu hỏi mở trên bảng Notes: Owner chọn «theo phương án đề xuất»

Dùng đúng phương án đã **vẽ sẵn hoặc ghi «đề xuất»** trên bảng Notes của bản vẽ v2:

| Câu hỏi | Quyết định |
|---|---|
| Câu cam kết trên thẻ | Một câu: «Để tự phản chiếu, không phải dự đoán.» (chữ nháp) |
| Dòng «chưa kiểm chứng độc lập» | Luôn hiện trong app trước khi lưu hay mua; chỉ in lên ảnh khi bật bảng chi tiết |
| Bảng chi tiết nằm ở khổ nào | Phương án A: chỉ khổ in 2:3; story và hình nền luôn không có bảng |
| Thẻ rút gọn khổ story | Theo bản vẽ: có biến thể story 9:16 (Đêm sao), xuất miễn phí; không thêm bánh xe vào thẻ rút gọn |
| Tách ô ngày, giờ, nơi sinh | Không làm ở lô này |
| Mã QR, nhãn «nilaza» | QR tắt sẵn; nhãn «NILAZA» nhỏ ở chân thẻ rút gọn miễn phí (ghi «đề xuất» trên bản vẽ) |
| Nhập ngày sinh trên web cho người nhận | Không (xem mục 2) |
| Mặc định tên người gửi | Tắt, có ô «Biệt danh» khi bật |
| Premium | Cơ chế «1 thẻ cho chính mình» chưa có trong app; mục Premium cần lô thiết kế riêng; Free vẫn thấy một dòng nhỏ về Premium như bản vẽ |
| Chữ [CHỜ …] | Phải thay bằng câu thật hoặc ẩn trước khi lên máy khách |

**Còn mở, vì bản vẽ không ghi phương án đề xuất** (mình không tự chọn thay Owner):
- Ba hướng cho «Giấy in» và «Bình minh» ở board 5 (đồng hồ và nút đèn pin che thẻ), và có dời dòng chân thẻ khỏi vùng trả lời story không.
- Thẻ rút gọn có cần thêm khổ in 2:3 và mẫu Bình minh không.
- Nhãn nút lưu: «Lưu ảnh» (theo brief) hay «Lưu vào thư viện ảnh» (bộ chữ đã rà, DON-07).
- Khối giá Premium (giá, chu kỳ, cách hủy, làm mới thẻ 12 tháng).
- Mô tả cung và từ mới (kiên nhẫn, ấm áp, chu đáo, biết lắng nghe): thuộc lô 36 mô tả, phải qua `nilaza-content-review`.

## 4. Việc làm tiếp (mỗi việc cần cổng và duyệt riêng)

1. ~~Owner đọc mục 1 và 2~~ đã xác nhận 02/01/2027.
2. Tra tài liệu chính thức của Google Play (sản phẩm dùng một lần, hoàn tiền, sản phẩm giá giảm) và đối chiếu chính sách riêng tư.
3. Lô 36 mô tả cung (rà nội dung); lô thiết kế mục Premium; quyết ba hướng ở board 5.
4. Mã app chỉ sau khi chữ được Owner duyệt, có `designReview` và `customerReview` trong hồ sơ, và Owner tạo sản phẩm trên Play.
