# Đề xuất: thẻ linh hoạt dùng chung cho cả app (Lô 0 · Thẻ linh hoạt)

> Ngày 14/12/2026 · trạng thái: **đề xuất, chờ Owner duyệt** · chưa có dòng mã nào cho lô này.
> Căn cứ: bảng thiết kế `lo0-Flex-Rules`, `lo0-Flex-Variants`, `lo0-Flex-Rail` (v2, 03/12), ghi chú duyệt trong `docs/design/ARTIFACT_REGISTRY.json` (mục `lo0-thumbnail-2026-12-03`), góp ý khách hàng giả định `docs/customer-reviews/home-thumbnail-a1-2026-12-03.md`, và kiểm kê mã ngày 14/12.
> Mọi nhận định bên dưới là **đọc mã và đọc bản vẽ**, chưa chạy trên máy thật.

## 1. Vì sao cần một thẻ dùng chung

Hiện mỗi màn tự vẽ thẻ ảnh của mình, kích thước ghi cứng trong từng tệp:

| Chỗ dùng | Cách vẽ hiện tại |
|---|---|
| Trang chủ · hai thẻ «Dành cho bạn» | khung ảnh cao 100 trên thẻ rộng 150, `contain` (vừa sửa lỗi kéo dài ngày 13/12) |
| Trang chủ · thẻ «Chiêm tinh hôm nay» (Ma Kết) | dải cao 70, cắt ảnh dọc 2:3 bằng vị trí nhìn riêng từng cung |
| Chat · thẻ Người dẫn và dải «Dành cho bạn lúc này» | ảnh bìa 4:5 rất lớn; ô vuông cho gợi ý |
| Khám phá · thẻ bộ bài | ảnh cao 128, `cover` |
| Chi tiết Người dẫn · mục liên quan | ảnh tròn 48 |
| Tarot · chọn bộ bài, gợi ý người đọc | ảnh 56×72, tròn 40, tròn 28 |
| Hội đồng · chọn Người dẫn | ảnh tròn 72 và thẻ riêng |

Hậu quả quan sát được: lỗi 13/12 (ảnh kéo dài, Ma Kết mất đầu) chỉ sửa được ở một chỗ, còn các chỗ khác vẫn có thể gặp lỗi tương tự; mỗi lần đổi bo góc, màu viền hay cỡ chữ phải đi sửa nhiều tệp; ảnh dọc hiện chỉ có hai lựa chọn xấu: bị cắt hoặc nhỏ như «con tem».

Lớp chung đã có sẵn: `apps/mobile/src/a2ui` (README quy định chỉ chứa thành phần cơ bản và mẫu dùng chung, không biết dữ liệu của tính năng). Thẻ linh hoạt nên nằm ở đó.

## 2. Phương án

### A. Một thẻ đa hình tự chọn bố cục (khuyến nghị)
Một component `FlexCard` nhận dữ liệu chung (ảnh, nhãn, tiêu đề, mô tả, hành động, trạng thái) và **tự chọn kiểu** theo quy tắc trên bảng v2: Dọc, Ngang, Gọn, Dữ liệu, Mở rộng. Mỗi màn chỉ viết một bộ chuyển đổi nhỏ từ dữ liệu của mình sang dữ liệu thẻ.
- Ưu: một nơi giữ ngưỡng, kích thước, bo góc, trạng thái; sửa một lần, mọi màn đổi theo; kiểm thử tập trung; khớp quyết định «Một bộ thông số thẻ dùng chung cho app và web» của bảng v2.
- Nhược: component lớn hơn; phải kiểm nhiều kiểu × hai cỡ chữ × hai giao diện.

### B. Mỗi kiểu một component riêng (DeckCard, GuideCard…), chung style
- Ưu: từng thẻ đơn giản. Nhược: ngưỡng chọn bố cục lặp ở nhiều nơi, dễ lệch nhau; không giải quyết tận gốc việc «ảnh dọc hay ngang».

### C. Giữ như hiện nay, chỉ sửa lỗi từng chỗ
- Ưu: ít việc nhất. Nhược: lỗi sẽ lặp lại, đúng điều bạn đang muốn tránh.

**Khuyến nghị: A**, nhưng lớp bên trong tách làm ba phần để dễ nâng cấp:

1. `cardSpec.ts` — chỉ chứa **con số**: bề rộng từng kiểu (144 / 280 / 200), tỉ lệ khung ảnh (3:2, 2:3), chiều cao tối thiểu một dải (208), độ ló thẻ kế (28), ngưỡng 1,2 / 0,85 / 90 ký tự. Đây là nguồn duy nhất; bản sao trong hệ thống thiết kế Nilaza và web đối chiếu với tệp này.
2. `chooseCardLayout()` — hàm thuần, **không có giao diện**: nhận kích thước ảnh, số phần nội dung, độ dài chữ, có thiếu dữ liệu bắt buộc không, trả về kiểu thẻ. Thứ tự xét đúng như bảng: thiếu dữ liệu → mời bổ sung; nhiều phần hoặc chữ dài → Mở rộng; không ảnh → Dữ liệu; có ảnh → lấy rộng chia cao. Kiểm thử bằng bảng ví dụ, chạy nhanh, không cần máy.
3. `FlexCard` và `FlexRail` — phần giao diện: vẽ năm kiểu, trạng thái (đang nhấn, đang tải, bị khóa), dải cuộn có chiều cao chung, thẻ kế tiếp ló ra, kéo tới mép phải màn hình.

### Hai nguyên tắc kỹ thuật rút ra từ lỗi 13/12
- **Không dùng `aspectRatio` với ảnh rộng theo phần trăm.** Mỗi kiểu thẻ có bề rộng cố định, nên khung ảnh được tính ra **con số cụ thể** (ví dụ 144 × 96), không để hệ thống tự suy. Đây chính là bài học của khung bị kéo dài.
- **Biết kích thước ảnh trước khi vẽ, không đo lúc ảnh tải xong.** Ảnh đóng gói trong app (`require`) cho kích thước đọc được ngay (`Image.resolveAssetSource`, chưa thử trên máy này; cần một bài thử nhỏ trước). Ảnh tải từ mạng (nếu sau này Admin quản ảnh) phải có sẵn **chiều rộng và cao** lưu cùng dữ liệu; đây là việc phải làm cùng Admin, vì trường Admin sửa được phải có nơi dùng thật. Không dùng cách đo khi tải xong vì thẻ sẽ nhảy.

## 3. Thẻ này thay được những gì
Theo kiểm kê, dùng được ngay cho: hai thẻ ảnh Trang chủ, thẻ chiêm tinh (Ma Kết), thẻ lời mời nhẹ («Hỏi về một người») , các thẻ Người dẫn trong Chat, thẻ bộ bài ở Khám phá, mục liên quan ở chi tiết Người dẫn, gợi ý người đọc Tarot, chọn Người dẫn của Hội đồng. Không thay: ảnh lá bài trong lúc rút, thẻ chia sẻ, vòng hoàng đạo (đó là đồ họa, không phải thẻ).

**Về khung Ma Kết:** ảnh cung là ảnh dọc 2:3, nên theo quy tắc sẽ thành thẻ **Ngang** (tranh dọc hiện trọn bên trái, chữ bên phải) thay vì dải cao 70. Tranh hiện đủ đầu và sừng, nhưng thẻ cao khoảng 206 thay vì 70, **Trang chủ dài thêm khoảng 130**. Đây là quyết định thiết kế của bạn (xem mục 6, câu 3), chưa có bảng nào minh họa thẻ chiêm tinh dạng này.

## 4. Lộ trình, mỗi bước một PR nhỏ

| Bước | Nội dung | Cần Owner duyệt |
|---|---|---|
| 0 | Rà nội dung chữ mẫu (`nilaza-content-review`), chạy lại hội đồng khách hàng trên v2, chốt ngưỡng, dựng bảng cho thẻ chiêm tinh, đưa «Thẻ linh hoạt» vào hệ thống thiết kế làm một thành phần | duyệt thiết kế (cổng) |
| 1 | `cardSpec` + `chooseCardLayout` + bài kiểm thử bảng ngưỡng (chưa có giao diện) | duyệt gộp PR |
| 2 | `FlexCard` + `FlexRail` + màn xem thử kiểu dev-only (như xem thử Người dẫn) để chụp ở chữ 100% và 150%, tối và sáng | duyệt gộp PR |
| 3 | Dùng ở Trang chủ: thay hai thẻ «Dành cho bạn» (bản sửa cứng cao 100 ngày 13/12 được thay đi), thẻ lời mời nhẹ, thẻ chiêm tinh | duyệt gộp PR |
| 4 | Chuyển Chat, Khám phá, chi tiết Người dẫn, Tarot, Hội đồng — mỗi màn một PR | duyệt gộp từng PR |
| 5 | Web và Admin dùng chung `cardSpec`; ảnh từ Admin có sẵn chiều rộng/cao | duyệt riêng (đụng Admin, có thể có SQL) |

Mỗi bước tự đứng được: dừng ở bước nào app vẫn chạy. Bước 1–2 không đổi gì người dùng thấy.

## 5. Tiết kiệm tài nguyên và rủi ro

Cơ hội (chưa đo): ảnh bìa gốc 640×960 hay 900×1350 chỉ hiện ở khoảng 140×210, nên có thể tạo bản thu nhỏ cho thẻ để giảm bộ nhớ trên máy yếu. Chưa đo bộ nhớ thật, nên đây là cơ hội chứ chưa phải kết quả.

Rủi ro đã nhận ra:
- Thẻ Ngang và Mở rộng rộng 280 chiếm gần hết màn 360 dp; thẻ kế ló 28 dp chỉ đúng ở máy 360 (máy rộng hơn ló nhiều hơn).
- Mỗi kiểu thêm là thêm kiểm thử (hai cỡ chữ × hai giao diện). Giữ tối đa bốn kiểu và một kiểu Mở rộng.
- Chiều cao chung của dải khiến thẻ ít chữ có khoảng trống; cần Owner chốt hướng xử lý.
- Giao diện sáng mới có trên bảng, app hiện chỉ có tối.
- Nội dung cá nhân (thần số, chiêm tinh) trên Trang chủ là điểm nhạy cảm nhất: bắt buộc qua rà nội dung, lời mời nhìn lại, không phán đoán.

## 6. Cần Owner quyết

1. Duyệt **phương án A** (một thẻ đa hình, ba lớp: `cardSpec`, `chooseCardLayout`, `FlexCard`/`FlexRail`) và lộ trình bước 0–5?
2. Ngưỡng 1,2 / 0,85 / 90 ký tự và độ ló 28 dp: giữ như bản vẽ, hay chỉnh sau khi thử trên máy?
3. Thẻ chiêm tinh (Ma Kết) đổi sang kiểu **Ngang** (đủ tranh, Trang chủ dài thêm ≈ 130) hay giữ **dải 70** như hiện nay (tranh vẫn cắt)?
4. Dòng riêng tư trên thẻ «thêm ngày sinh»: câu nào đúng sự thật để được hiện? (Đang chỉ là chỗ giữ chỗ.)
5. Cho phép bước 0 chạy hội đồng khách hàng nhiều tác nhân và rà nội dung (tốn hạn mức, Sonnet 5.5 mức cao)?

## 7. Chưa kiểm chứng
- Chưa dựng mã nào; không có số đo hiệu năng, bộ nhớ hay độ mượt cuộn.
- Chưa thử `Image.resolveAssetSource` trên máy này; chưa thử trên Android thật các kiểu thẻ.
- Bản v2 chưa qua hội đồng khách hàng lần hai; chữ mẫu chưa qua rà nội dung.
- Số lượng thẻ cần chuyển ở mục 3 là kiểm kê bằng đọc mã, có thể bỏ sót thẻ.
