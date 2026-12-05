# Phân tích UX — Nút chuyển giao diện Sáng / Tối / Theo hệ thống, và chữ kém tương phản (05/12/2026)

- Yêu cầu Owner 05/12/2026: “Có nút chuyển giao diện sáng / tối / hệ thống trên cả UI của web và app. Có sửa chữ có độ tương phản kém.”
- Phạm vi: website công khai (`apps/web`) và ứng dụng di động (`apps/mobile`). Admin chưa nằm trong bản nháp này.
- Bản vẽ: https://claude.ai/artifact/UyhXpoqEUT3RMFJzgPUJ8y#page-theme-switch-2026-12-05 (canvas phiên bản 1796440653-93a2, vòng 2, tám bảng `theme-sw-*`; vòng 1 là 1796439329-7bc4, sáu bảng).
- Tình trạng: **bản nháp thiết kế**. Chưa sửa mã giao diện. Nhóm khách hàng giả định (4 chân dung, do người điều phối chạy) đã xem vòng 1; bản vòng 2 đã sửa theo góp ý nhưng chưa được nhóm xem lại (xem mục 14). Chưa có Owner duyệt.
- Hồ sơ: `docs/feature-plans/theme-switch-design-2026-12-05.json`.

## 0. Rà tác động hệ thống

| Hạng mục | Website | Ứng dụng |
|---|---|---|
| Màn và luồng bị chạm | Thanh trên (máy tính), menu (điện thoại), chân trang của mọi trang; toàn bộ bảng màu khi đổi giao diện | Tôi → dòng mới “Giao diện” → màn chọn; mọi màn khi đổi giao diện |
| Điểm vào | Nút “Giao diện” cạnh nút ngôn ngữ; dải ba nút ở chân trang; trong menu ở điện thoại | Tab Tôi → Cá nhân hóa → Giao diện (dưới Ngôn ngữ) |
| Điểm ra | Ở lại trang, không tải lại | Nút quay lại hoặc phím Back về Tôi |
| Dữ liệu đọc/ghi | Một giá trị trên trình duyệt (localStorage): sáng, tối hoặc theo hệ thống. Không gửi về máy chủ | Một giá trị trên máy (AsyncStorage, cùng cách với ngôn ngữ). Không đồng bộ tài khoản |
| Máy chủ, SQL, Edge Function | Không | Không |
| Admin | Không hiện, không điều khiển | Không hiện, không điều khiển |
| Chia sẻ | Trang chia sẻ có cùng chân trang nên có nút; ảnh xem trước không đổi | Ảnh chia sẻ giữ thiết kế riêng, không đổi theo giao diện |
| Premium, Nil, thanh toán | Không liên quan | Không liên quan; màn Premium thuộc giai đoạn 2 |
| Thông báo | Không | Không |
| Mất mạng, khách chưa đăng nhập | Hoạt động bình thường (không cần mạng, không cần tài khoản) | Hoạt động bình thường |
| Trợ năng | Nhóm chọn một có nhãn; trạng thái đang chọn không chỉ bằng màu; tiêu điểm bàn phím rõ; không hiệu ứng khi bật “giảm chuyển động”; vùng bấm 48px; chữ 150% xếp dọc | TalkBack đọc “đã chọn, 1 trên 3”; dòng trạng thái sau khi đổi; chữ 150–200% xuống dòng, không cắt; vùng bấm 48px |
| Tính năng liên quan | Bản sáng W2 (nhánh `claude/web-light-theme-2026-12-03`, đang chỉ theo cài đặt của máy) cần đổi sang “theo lựa chọn, chưa chọn thì theo máy” | Tarot (khung lá, màn rút bài luôn tối), Trò chuyện, Nhật ký, Hôm nay, Tôi ở giai đoạn 1; phần còn lại giai đoạn 2 |
| Đo lường | Không thêm sự kiện trong bản nháp (có thể thêm sau nếu Owner muốn biết tỉ lệ dùng bản sáng) | Như website |
| Việc cần Owner duyệt riêng khi làm mã | Deploy website (Cloudflare Pages); mỗi push lên `main` tự deploy Admin staging | Bản dựng Android mới (đổi `userInterfaceStyle` trong `app.json` từ `dark` sang `automatic` cần build lại) |

Đã kiểm chứng bằng đọc mã: website có `Content-Security-Policy` cho phép đoạn mã ngắn đặt trong trang (tệp `_headers`); ứng dụng chưa dùng `useColorScheme`/`Appearance`; `theme.ts` là hằng số tối; lựa chọn ngôn ngữ lưu trên máy bằng khóa `nilaza.device.language`.

## 1. Mục tiêu của người dùng

- “Tôi muốn đọc dễ hơn trong điều kiện ánh sáng của tôi” (ngoài trời, ban ngày: sáng; buổi tối: tối).
- “Tôi muốn app giống cài đặt của máy mà không phải nghĩ” (theo hệ thống).
- “Tôi muốn đọc được chữ nhỏ và nhìn thấy ô nhập” (tương phản).

## 2. Bối cảnh vào và trạng thái cảm xúc

Người dùng thường đổi giao diện vào lúc bị khó chịu: chói mắt ban đêm hoặc khó đọc ngoài nắng. Họ muốn làm xong trong vài giây, một tay, không đọc hướng dẫn. Với nội dung phản chiếu, bản tối là bản sắc quen thuộc của Nilaza; bản sáng là lựa chọn thêm, không thay thế.

## 3. Mô hình hành vi

| Bước | Website | Ứng dụng |
|---|---|---|
| Tìm | Máy tính: góc trên phải cạnh ngôn ngữ. Điện thoại: mở menu, hoặc cuộn tới chân trang | Tab Tôi, nhóm Cá nhân hóa; dòng hiện luôn lựa chọn đang dùng |
| Chọn | Bấm một trong ba; đổi ngay | Bấm một trong ba dòng lớn; đổi ngay |
| Xác nhận | Dấu tích + chữ đậm + viền; dòng “Đang dùng: Tối. Đã nhớ trên trình duyệt này.” | Chấm tròn + viền 2px; dòng “Đã đổi sang Sáng…” |
| Đổi ý | Bấm lựa chọn khác; không có bước hoàn tác riêng | Như website |
| Lần sau | Mở trang đúng giao diện đã chọn, không nháy sai màu | Mở app đúng giao diện đã chọn |

Không có nút Lưu, không có hộp xác nhận: thay đổi vô hại và đảo lại được ngay.

**Khi máy đổi sáng/tối lúc đang mở:** chỉ đổi theo nếu đang chọn “Theo hệ thống”; đổi tức thì, không hiệu ứng, không khởi động lại. Đang chọn Sáng hoặc Tối thì giữ nguyên.

## 4. Khả năng tìm thấy

| Nội dung | Cách người dùng thấy | Rủi ro | Xử lý |
|---|---|---|---|
| Nút trên website máy tính | Nút có biểu tượng và chữ “Giao diện” ở thanh trên | Thanh trên chật khi màn hẹp hơn 1280 | Dưới 1280 chỉ còn biểu tượng (có nhãn cho trình đọc màn hình); chân trang luôn có đủ chữ |
| Nút trên website điện thoại | Trong menu và ở chân trang | Người dùng không mở menu | Chân trang có ở mọi trang |
| Dòng Giao diện trong app | Nhóm Cá nhân hóa, dưới Ngôn ngữ | Người dùng tìm ở “Cài đặt khác” | Đặt cạnh Ngôn ngữ vì cùng loại “cách app hiển thị”; nhóm khách hàng cần kiểm |
| Ý nghĩa “Theo hệ thống” | Mô tả dưới nhãn: “Sáng hay tối theo cài đặt của máy” | Hiểu nhầm là “mặc định của Nilaza” | Dòng trạng thái nói rõ “máy đang để tối” |
| Phần luôn tối | Ghi chú cuối màn chọn | Người chọn Sáng thấy khung lá bài vẫn tối và nghĩ là lỗi | Câu “Một số phần luôn nền tối: khung lá bài, màn rút bài và ảnh chia sẻ” |

Không có trạng thái chọn sẵn nào đọc như một nhận định về người dùng.

## 5. Phản hồi cho thao tác

Không có thao tác chờ mạng. Phản hồi là tức thì:

| Thao tác | Kết quả hiện ở đâu | Trình đọc màn hình |
|---|---|---|
| Chọn giao diện (web) | Cả trang đổi màu; dấu tích chuyển; dòng trạng thái dưới dải nút | Vùng `role=status` đọc “Đang dùng: Tối” |
| Chọn giao diện (app) | Cả màn đổi màu; chấm chọn chuyển; dòng trạng thái | Vùng thông báo đọc “Đã đổi sang Sáng” |
| Trình duyệt chặn lưu trữ | Vẫn đổi trong lần xem này; không báo lỗi | Không đọc thêm |
| Tắt JavaScript (web) | Nút không hiện; trang theo máy | Không có điều khiển trống |

## 6. Tâm lý mua

Không liên quan đến thanh toán. Không gắn bản sáng với Premium, không đếm ngược, không ưu đãi.

## 7. Khoảnh khắc chia sẻ

Không có. Ảnh chia sẻ giữ thiết kế riêng để người nhận luôn thấy cùng một hình.

## 8. Danh sách trạng thái (đều có trên bản vẽ trừ khi ghi khác)

- Website: tối và sáng; ba lựa chọn; danh sách ở thanh trên đang mở; tiêu điểm bàn phím; tắt JavaScript; tiếng Việt và tiếng Anh; 1440 và 390; menu mở; chân trang; chữ 150% (dải xếp dọc); form và khối teal ở cả hai giao diện.
- Ứng dụng: dòng Giao diện trong Tôi; màn chọn với ba lựa chọn; tối và sáng; 360 và 412; chữ 150%; năm màn chính tối và sáng.
- Chưa vẽ: chữ 200%; máy tính bảng; trạng thái lỗi (không có thao tác nào có thể lỗi); các màn giai đoạn 2; Admin.

## 9. Thiết kế kỹ thuật ở mức đủ để Owner quyết (không phải mã)

**Website**

1. Bảng màu sáng hiện nằm trong điều kiện “máy đang để sáng”. Cần chuyển thành: theo thuộc tính trên thẻ gốc (sáng/tối), và khi chưa chọn thì theo máy.
2. Một đoạn mã rất ngắn ở đầu trang đọc lựa chọn đã nhớ trước khi trình duyệt vẽ, để không nháy sai màu. Chính sách bảo mật nội dung hiện tại đã cho phép kiểu mã này (đã đọc tệp `_headers`; chưa thử trên bản chạy).
3. Màu thanh địa chỉ của trình duyệt di động đổi theo lựa chọn.
4. Nút chỉ hiện khi mã chạy được; tắt mã thì trang vẫn dùng được và theo máy.
5. Các khối luôn tối giữ nguyên như bản W2: phần mở đầu có ảnh nền, khối teal, khối An toàn, khung hình minh họa.

**Ứng dụng, theo giai đoạn (ước lượng thời gian chưa đo)**

| Giai đoạn | Gồm | Người dùng thấy gì |
|---|---|---|
| 1 | Bộ khung màu theo giao diện (thay hằng số tối trong `theme.ts`), màn Giao diện, lưu lựa chọn trên máy, bản sáng cho Hôm nay, kết quả Tarot, Trò chuyện, Nhật ký, Tôi; sửa các cặp chữ kém tương phản ở bản tối | Có nút; năm màn chính có bản sáng; các màn khác vẫn tối |
| 2 | Các màn còn lại: Chiêm tinh, Bản đồ số, Premium, đăng nhập, cài đặt, bảng chọn, thông báo lỗi | Bản sáng đồng đều |

Số liệu đọc từ mã: khoảng 74 tệp màn hình dùng màu cố định; `app.json` đang khóa `userInterfaceStyle: dark`. Ước lượng trước đây 3–4 tuần cho bộ khung màu **chưa có số đo**.

Phần sửa tương phản ở bản tối có thể tách làm trước, không phụ thuộc nút chuyển (chỉ đổi giá trị màu, không đổi bố cục) nếu Owner muốn có lợi ích sớm.

## 10. Độ tương phản: các cặp chưa đạt và đề xuất

Cách tính: công thức WCAG 2 (độ sáng tương đối) từ mã màu trong `apps/web/src/styles`, tệp `theme-light.css` của nhánh W2 và `apps/mobile/src/theme.ts`; màu trong suốt được trộn với nền trước khi tính; làm tròn xuống hai chữ số. **Đây là số tính, chưa đo trên màn hình thật.** Chuẩn: chữ thường ≥ 4,5:1; chữ lớn, viền ô nhập, biểu tượng ≥ 3:1.

| # | Nơi | Cặp màu (chữ / nền) | Trước | Đề xuất | Sau | Chuẩn |
|---|---|---|---|---|---|---|
| 1 | Web tối | Vàng `#C9A45C` / teal `#0E5A5A` (nhãn nhỏ, liên kết khối An toàn) | 3,40 | Vàng sáng trên teal `#E6CC96` (mới) | 5,11 | 4,5 |
| 2 | Web tối | Xám trăng `#A8A3A0` / teal | 3,19 | Chữ ngà `#F7F1E6` | 7,10 | 4,5 |
| 3 | Web tối | Viền ô nhập, nút phụ, nút ngôn ngữ, nút menu: ngà 17% / than `#151416` | 1,61 | `outline #938F94` (đã có) | 5,76 | 3 |
| 4 | Web tối | Như trên, trên nền ô nhập `#0F0E0D` | 1,56 | `#938F94` | 6,05 | 3 |
| 5 | Web tối | Nhãn danh mục Trợ giúp `#776F67` / than | 3,72 | Xám trăng `#A8A3A0` (đã có) | 7,35 | 4,5 |
| 6 | Web giấy | Nhãn danh mục `#776F67` / ngà `#F7F1E6` | 4,39 | `#655F59` (đã có) | 5,60 | 4,5 |
| 7 | Web giấy | Ghi chú hướng dẫn `#82786F` / thẻ `#FFFAF1` | 4,15 | `#655F59` | 6,05 | 4,5 |
| 8 | Web giấy | Viền ô nhập: than 18% / thẻ `#FFFAF1` | 1,46 | `#655F59` | 6,05 | 3 |
| 9 | Web sáng | Vàng `#C9A45C` làm chữ / ngà | 2,08 | Teal `#0E5A5A` (W2 đã làm); cần sắc vàng thì `#75531C` (6,20) | 7,10 | 4,5 |
| 10 | Web sáng | Hồng `#C9828D` làm chữ / ngà | 2,64 | Hồng đậm trên giấy `#8F4653` (mới) | 5,89 | 4,5 |
| 11 | App tối | `textFaint #8F877C` / `surfaceHigh #2C2927` (và `surfaceHighest`: 3,48; `panelSoft`: 4,26) | 4,07 | `#A8A096` (trên `surfaceHighest`: 4,78) | 5,59 | 4,5 |
| 12 | App tối | `textDim #6E675F` làm chữ / than | 3,29 | Gộp vào `textFaint` mới `#A8A096`; `#6E675F` chỉ cho nét trang trí | 7,11 | 4,5 |
| 13 | App tối | Teal `#0E5A5A` làm chữ / nền tối | 2,29 | `tealOnDark #9FD3CF` (đã có) | 11,09 | 4,5 |
| 14 | App tối | Đỏ `#C9282D` làm chữ / than | 3,34 | `#F08A8D` (mới, chỉ cho chữ trên nền tối) | 7,62 | 4,5 |
| 15 | App tối | `outlineVariant #48464A` làm chữ hoặc viền nút / than | 1,96 | `outline #938F94` | 5,76 | 4,5 / 3 |
| 16 | App tối | Hồng `#C9828D` / `surfaceHighest #373432` | 4,15 | `#D595A0`, hoặc không đặt chữ hồng nhỏ trên nền này | 5,08 | 4,5 |
| 17 | App tối | Vàng / teal (như mục 1); `textSoft #B8B0A4` / teal 3,72 | 3,40 | `#E6CC96`; chữ thường trên teal dùng ngà | 5,11 / 7,10 | 4,5 |
| 18 | App sáng | Vàng làm chữ / ngà | 2,08 | Teal (vai trò chữ nhấn của bảng sáng) hoặc `#75531C` | 7,10 / 6,20 | 4,5 |
| 19 | App sáng | `textFaint #8F877C` / ngà | 3,15 | `#655F59` (vai trò muted của bảng sáng) | 5,60 | 4,5 |
| 20 | App sáng | Đỏ `#C9282D` làm chữ / giấy đậm `#EEE4D2` | 4,35 | `#A81F24` | 5,77 | 4,5 |
| 21 | App sáng | `tealOnDark #9FD3CF` / ngà | 1,47 | Teal `#0E5A5A` | 7,10 | 4,5 |
| 22 | App sáng | Sao vàng `#F8D34A` / ngà (hình, không phải chữ) | 1,29 | Viền hoặc màu `#75531C` | 6,20 | 3 |
| 23 | App sáng | Hồng `#C9828D`, xám trăng `#A8A3A0` làm chữ / ngà | 2,64 / 2,22 | `#8F4653` / `#655F59` | 5,89 / 5,60 | 4,5 |

Các cặp đang đạt, không đổi: ngà/than 16,33; vàng/than 7,82; xám trăng/than 7,35; ngà/teal 7,10; teal/ngà 7,10; than trên nút vàng 7,82; `tealOnDark`/than 11,09; `textSoft`/than 8,55; chữ ngà trên nền đỏ 4,88.

**Bản sắc Open Reflection:** bốn màu gốc than `#151416`, ngà `#F7F1E6`, teal `#0E5A5A`, vàng `#C9A45C` không đổi. Đề xuất chỉ thêm biến thể để dùng đúng nền: `#E6CC96` (vàng trên teal), `#75531C` (vàng trên giấy), `#8F4653` (hồng trên giấy), `#F08A8D` và `#A81F24` (đỏ cho chữ), `#D595A0` (hồng trên thẻ nổi), và làm sáng `textFaint` thành `#A8A096`. Nếu Owner chấp nhận, các giá trị này cần được ghi vào Design System trước rồi mới vào mã.

Chưa làm: rà từng chỗ trong 36 chỗ ứng dụng dùng chữ teal (chỗ nằm trên nền ngà đạt 7,10 và giữ nguyên; chỗ nằm trên nền tối cần đổi).

## 11. Câu hỏi Owner cần quyết

1. **Mặc định khi người dùng chưa chọn.** Website: đề xuất “Theo hệ thống”. Ứng dụng: đề xuất giữ “Tối” trong giai đoạn 1 (chưa đủ màn sáng), chuyển sang “Theo hệ thống” khi xong giai đoạn 2.
2. **Phạm vi ứng dụng.** (A) ra nút ngay ở giai đoạn 1 và ghi rõ bản sáng đang hoàn thiện; (B) chờ đủ mọi màn mới ra nút. Đề xuất A nếu Owner chấp nhận vài màn còn tối.
3. **Thêm biến thể màu thương hiệu** (mục 10) có được không, nhất là vàng sáng trên teal `#E6CC96`? Phương án khác cho mục 1: dùng chữ ngà gạch chân trên teal, không thêm màu.
4. **Chữ phụ bản tối sáng lên** (`#8F877C → #A8A096`) làm giảm chênh lệch với chữ thường. Đồng ý?
5. **Viền ô nhập và nút phụ đậm hơn** để đạt 3:1. Đồng ý?
6. **Nút ở thanh trên website** có chữ “Giao diện” hay chỉ biểu tượng?
7. **Admin** có cần nút này không?
8. Có tách phần **sửa tương phản bản tối** làm trước nút chuyển không?

## 12. Giả thuyết cho nhóm khách hàng giả định

- Tìm thấy nút trong 10 giây trên điện thoại (menu hoặc chân trang) và trong app (Tôi).
- Hiểu “Theo hệ thống” mà không cần giải thích thêm.
- Bản sáng vẫn nhận ra là Nilaza; chữ nhấn teal thay vàng không làm mất cảm giác “ấm”.
- Chấp nhận vài màn còn tối ở giai đoạn 1 nếu được báo trước.
- Không ai coi khung lá bài luôn tối là lỗi sau khi đọc ghi chú.

## 13. Đã kiểm chứng / chưa kiểm chứng

**Đã kiểm chứng:** giá trị màu đọc từ mã trên `main` (8e12d92) và từ tệp `theme-light.css` của nhánh W2; tỉ lệ tính bằng script; cấu trúc thanh trên, chân trang, màn Tôi và nhãn năm tab đọc từ mã; sáu bảng đã dựng thử trên trình duyệt cục bộ để kiểm bố cục (phông chữ thay thế, không phải phông thật) rồi đăng lên canvas; `design:contract-check`, `design:contract:test` và `feature:preflight` đạt.

**Chưa kiểm chứng:** tương phản trên màn hình thật; bảng trên canvas chưa được mở lại trong trình xem của canvas sau khi đăng; TalkBack, phím Back, chữ 150–200% trên máy; hành vi không nháy màu trên bản website chạy thật; thời gian làm; phản ứng của khách hàng; chữ mẫu chưa qua rà soát nội dung; bản tiếng Anh chỉ có nhãn nút.

## 14. Vòng 2 sau nhóm khách hàng giả định (05/12/2026)

Người điều phối chạy 4 chân dung (gen_z, emotional_reflection, wisdom_mentor, social_sharer; bỏ premium_buyer vì không có bước trả tiền) trên bản vòng 1. Không có mức chặn P0. Góp ý và phần tranh luận ghi ở `docs/customer-reviews/theme-switch-2026-12-05.md`. Mục này thay cho các điểm tương ứng ở mục 3 đến 12; nơi nào khác nhau thì mục 14 là bản hiện hành.

**Đã nhận và đã vẽ lại**

- Chia sẻ (P1): nút “Chia sẻ” ở kết quả Tarot; bảng mới `theme-sw-Share` xem trước ảnh (luôn nền tối) khổ dọc 9:16 và vuông trong app sáng và tối; câu “Ảnh chia sẻ luôn nền tối” bằng chữ thường.
- Hai câu “luôn nền tối” và “chỉ lưu trên điện thoại này” nằm ngay dưới ba lựa chọn, chữ thường; thêm dòng báo một lần khi lần đầu gặp màn luôn tối ở giao diện Sáng.
- Biểu tượng: dòng Giao diện dùng hình tròn nửa sáng nửa tối cố định, giá trị ghi bằng chữ; nhắc lá bài dùng chuông; ngày sinh dùng lịch.
- Website: nút ghi “Giao diện · Tối”; dòng trạng thái có cả ở máy tính; một thứ tự ở mọi nơi (Sáng · Tối · Theo thiết bị); trên điện thoại dải ba nút lên đầu menu; ở chân trang nút Giao diện tách khỏi nhóm liên kết có “Xóa tài khoản ứng dụng”.
- Người đang dùng bản cũ giữ Tối sau cập nhật cho tới khi tự chọn. Chuyển màu mờ dần khoảng 200 ms, không nháy trắng; bật giảm chuyển động thì đổi tức thì (thay cho “không hiệu ứng” ở mục 3 và 5).
- Chữ lớn: bảng mới `theme-sw-App-LargeText` (bản sáng 150% cho Giao diện, Nhật ký, Trò chuyện kèm thanh điều hướng; 200% cho màn Giao diện ở sáng và tối).
- Câu chữ: “Theo thiết bị” thay “Theo hệ thống” trên bản vẽ; mô tả “Nền sáng, chữ đậm”, “Nền tối, chữ sáng”, “Theo điện thoại của bạn, sáng hay tối”; trạng thái “Đang dùng: Tối.” / “Đang theo điện thoại: tối.”; “Lưu vào Nhật ký” và “Đã lưu vào Nhật ký”; lời chào theo giờ.
- Riêng tư: dòng ngày sinh chỉ ghi “Đã nhập”. Ghi chú thiết kế nằm ngoài khung màn hình, viền đứt, ghi “không lên trang thật”.

**Nhận một phần hoặc không nhận**

- Không đặt biểu tượng trăng/mặt trời cố định ở đầu màn Hôm nay: cài đặt hiếm khi đổi, sẽ tranh chỗ với nội dung hằng ngày. Thay bằng dòng báo một lần sau cập nhật.
- Không thêm nút thứ tư ở thanh trên website điện thoại: ở 390 và chữ 150% không còn chỗ; trăng/mặt trời không nói được ba trạng thái.
- Phần mở đầu website vẫn tối ở bản sáng (bản W2 giữ ảnh nền tối): chỉ thêm vạch vàng mảnh và câu xác nhận “Ảnh mở đầu trang luôn nền tối”; không vẽ lại phần mở đầu trong lô này.
- Vàng ở bản sáng: nhãn mục và phần gắn với chia sẻ dùng vàng đậm `#75531C`; liên kết và trạng thái đang chọn vẫn teal.

**Bổ sung bảng tương phản (số tính bằng công thức, chưa đo trên màn hình)**

| # | Nơi | Trước | Tỉ lệ | Sau | Tỉ lệ | Mục tiêu |
|---|---|---|---|---|---|---|
| 24 | App tối: chữ nhỏ dưới 14px trên thẻ `#211F1D` | `#8F877C` | 4,63 | `#B8B0A4` (trên `surfaceHigh`: 6,73) | 7,65 | 7 (đề xuất) |
| 25 | App sáng: chữ nhỏ trên giấy ngà `#F7F1E6` | `#655F59` | 5,60 | `#55504C` (mới) | 7,08 | 7 (đề xuất) |
| 26 | App sáng: chữ nhỏ trên thẻ `#FFFAF1` | `#655F59` | 6,05 | `#55504C` | 7,65 | 7 (đề xuất) |
| 27 | App sáng: nhãn mục vàng trên thẻ `#FFFAF1` | `#C9A45C` | 2,25 | `#75531C` (trên `#EEE4D2`: 5,53) | 6,70 | 4,5 |

Chốt các chỗ trước ghi “hoặc”: chữ hồng trên `surfaceHighest` dùng `#D595A0`; sao ở bản sáng dùng `#75531C`; chữ vàng trên giấy: liên kết và trạng thái đang chọn dùng teal, nhãn mục dùng `#75531C`. Trên ảnh chia sẻ (nền `#102222`): chữ ngà 14,66; chữ phụ `#D8D0C4` 10,78; vàng 7,02.

**Câu hỏi mới cho Owner (nối tiếp mục 11)**

9. Tên lựa chọn thứ ba: “Theo thiết bị” (bản vẽ, theo góp ý) hay giữ “Theo hệ thống” (chữ của Owner)?
10. Ảnh chia sẻ nền sáng: đề xuất chưa làm; có muốn thêm ở lô sau?
11. Phần mở đầu website ở bản sáng: giữ ảnh nền tối (đề xuất) hay đặt ảnh sáng riêng ở lô khác?
12. Mục tiêu 7:1 cho chữ nhỏ dưới 14px và màu mới `#55504C`: đồng ý dùng làm quy tắc?
13. Dòng báo một lần ở màn Hôm nay sau cập nhật: đồng ý, hay không báo gì?

**Đã kiểm chứng / chưa kiểm chứng của vòng 2**

- Đã kiểm chứng: tám bảng dựng thử trên trình duyệt cục bộ (không tràn khung bảng; xem ảnh chụp từng bảng); tỉ lệ mới tính bằng script; canvas đăng ở chế độ vá, các bảng khác không đổi (so sánh tệp bố cục trước và sau).
- Chưa kiểm chứng: nhóm khách hàng chưa xem lại vòng 2; chưa mở lại trong trình xem của canvas sau khi đăng; chưa thử trên máy thật (TalkBack, chữ 150–200%, bảng chia sẻ Android); thời lượng 200 ms và hành vi “giữ Tối sau cập nhật” mới là quy tắc thiết kế, chưa có mã.
