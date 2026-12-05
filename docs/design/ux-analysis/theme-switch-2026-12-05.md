# Phân tích UX — Nút chuyển giao diện Sáng / Tối / Theo thiết bị, và chữ kém tương phản (05/12/2026)

- Yêu cầu Owner 05/12/2026: “Có nút chuyển giao diện sáng / tối / hệ thống trên cả UI của web và app. Có sửa chữ có độ tương phản kém.”
- Phạm vi: website công khai (`apps/web`) và ứng dụng di động (`apps/mobile`). Admin chưa nằm trong bản nháp này.
- Bản vẽ: https://claude.ai/artifact/UyhXpoqEUT3RMFJzgPUJ8y#page-theme-switch-2026-12-05 (canvas phiên bản 1796440653-93a2, vòng 2, tám bảng `theme-sw-*`; vòng 1 là 1796439329-7bc4, sáu bảng).
- Tình trạng: **thiết kế đã được Owner duyệt 05/12/2026** (Owner trả lời qua chat, người điều phối chuyển lại; xem mục 15). Tên lựa chọn thứ ba là “Theo thiết bị”; các mục 0 đến 13 viết trước khi Owner trả lời, chỗ nào khác mục 14 đến 17 thì mục sau là bản hiện hành. Chưa sửa mã giao diện. Nhóm khách hàng giả định (4 chân dung, do người điều phối chạy) đã xem vòng 1; bản vòng 2 đã sửa theo góp ý nhưng chưa được nhóm xem lại (xem mục 14). Việc Owner duyệt không thay cho việc nhóm xem lại.
- Hồ sơ: `docs/feature-plans/theme-switch-design-2026-12-05.json`.

## 0. Rà tác động hệ thống

| Hạng mục | Website | Ứng dụng |
|---|---|---|
| Màn và luồng bị chạm | Thanh trên (máy tính), menu (điện thoại), chân trang của mọi trang; toàn bộ bảng màu khi đổi giao diện | Tôi → dòng mới “Giao diện” → màn chọn; mọi màn khi đổi giao diện |
| Điểm vào | Nút “Giao diện” cạnh nút ngôn ngữ; dải ba nút ở chân trang; trong menu ở điện thoại | Tab Tôi → Cá nhân hóa → Giao diện (dưới Ngôn ngữ) |
| Điểm ra | Ở lại trang, không tải lại | Nút quay lại hoặc phím Back về Tôi |
| Dữ liệu đọc/ghi | Một giá trị trên trình duyệt (localStorage): sáng, tối hoặc theo thiết bị. Không gửi về máy chủ | Một giá trị trên máy (AsyncStorage, cùng cách với ngôn ngữ). Không đồng bộ tài khoản |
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
- “Tôi muốn app giống cài đặt của máy mà không phải nghĩ” (theo thiết bị).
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

**Khi máy đổi sáng/tối lúc đang mở:** chỉ đổi theo nếu đang chọn “Theo thiết bị”; đổi tức thì, không hiệu ứng, không khởi động lại. Đang chọn Sáng hoặc Tối thì giữ nguyên.

## 4. Khả năng tìm thấy

| Nội dung | Cách người dùng thấy | Rủi ro | Xử lý |
|---|---|---|---|
| Nút trên website máy tính | Nút có biểu tượng và chữ “Giao diện” ở thanh trên | Thanh trên chật khi màn hẹp hơn 1280 | Dưới 1280 chỉ còn biểu tượng (có nhãn cho trình đọc màn hình); chân trang luôn có đủ chữ |
| Nút trên website điện thoại | Trong menu và ở chân trang | Người dùng không mở menu | Chân trang có ở mọi trang |
| Dòng Giao diện trong app | Nhóm Cá nhân hóa, dưới Ngôn ngữ | Người dùng tìm ở “Cài đặt khác” | Đặt cạnh Ngôn ngữ vì cùng loại “cách app hiển thị”; nhóm khách hàng cần kiểm |
| Ý nghĩa “Theo thiết bị” | Mô tả dưới nhãn: “Sáng hay tối theo cài đặt của máy” | Hiểu nhầm là “mặc định của Nilaza” | Dòng trạng thái nói rõ “máy đang để tối” |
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

1. **Mặc định khi người dùng chưa chọn.** Website: đề xuất “Theo thiết bị”. Ứng dụng: đề xuất giữ “Tối” trong giai đoạn 1 (chưa đủ màn sáng), chuyển sang “Theo thiết bị” khi xong giai đoạn 2. (Owner đã quyết 05/12: xem mục 15.)
2. **Phạm vi ứng dụng.** (A) ra nút ngay ở giai đoạn 1 và ghi rõ bản sáng đang hoàn thiện; (B) chờ đủ mọi màn mới ra nút. Đề xuất A nếu Owner chấp nhận vài màn còn tối.
3. **Thêm biến thể màu thương hiệu** (mục 10) có được không, nhất là vàng sáng trên teal `#E6CC96`? Phương án khác cho mục 1: dùng chữ ngà gạch chân trên teal, không thêm màu.
4. **Chữ phụ bản tối sáng lên** (`#8F877C → #A8A096`) làm giảm chênh lệch với chữ thường. Đồng ý?
5. **Viền ô nhập và nút phụ đậm hơn** để đạt 3:1. Đồng ý?
6. **Nút ở thanh trên website** có chữ “Giao diện” hay chỉ biểu tượng?
7. **Admin** có cần nút này không?
8. Có tách phần **sửa tương phản bản tối** làm trước nút chuyển không?

## 12. Giả thuyết cho nhóm khách hàng giả định

- Tìm thấy nút trong 10 giây trên điện thoại (menu hoặc chân trang) và trong app (Tôi).
- Hiểu “Theo thiết bị” (lúc chạy nhóm còn ghi “Theo hệ thống”) mà không cần giải thích thêm.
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

9. Tên lựa chọn thứ ba: “Theo thiết bị” (bản vẽ, theo góp ý) hay giữ tên cũ “Theo hệ thống”? (Owner chọn “Theo thiết bị”, mục 15.)
10. Ảnh chia sẻ nền sáng: đề xuất chưa làm; có muốn thêm ở lô sau?
11. Phần mở đầu website ở bản sáng: giữ ảnh nền tối (đề xuất) hay đặt ảnh sáng riêng ở lô khác?
12. Mục tiêu 7:1 cho chữ nhỏ dưới 14px và màu mới `#55504C`: đồng ý dùng làm quy tắc?
13. Dòng báo một lần ở màn Hôm nay sau cập nhật: đồng ý, hay không báo gì?

**Đã kiểm chứng / chưa kiểm chứng của vòng 2**

- Đã kiểm chứng: tám bảng dựng thử trên trình duyệt cục bộ (không tràn khung bảng; xem ảnh chụp từng bảng); tỉ lệ mới tính bằng script; canvas đăng ở chế độ vá, các bảng khác không đổi (so sánh tệp bố cục trước và sau).
- Chưa kiểm chứng: nhóm khách hàng chưa xem lại vòng 2; chưa mở lại trong trình xem của canvas sau khi đăng; chưa thử trên máy thật (TalkBack, chữ 150–200%, bảng chia sẻ Android); thời lượng 200 ms và hành vi “giữ Tối sau cập nhật” mới là quy tắc thiết kế, chưa có mã.

## 15. Owner trả lời (05/12/2026)

Nguồn: tin nhắn chat của Owner ngày 05/12/2026, do người điều phối chuyển lại; người viết tài liệu này không đọc tin nhắn gốc.

| # | Câu hỏi | Owner quyết |
|---|---|---|
| 1 | Tên lựa chọn thứ ba | “Theo thiết bị” (không dùng “Theo hệ thống”) |
| 2 | Ảnh chia sẻ | Giữ như bản vẽ: ảnh luôn nền tối, không làm ảnh nền sáng |
| 3 | Phần mở đầu website ở bản sáng | Như đề xuất: giữ nền tối |
| 4 | Chữ dưới 14px | Đồng ý mục tiêu 7:1; `#55504C` (bản sáng) và `#B8B0A4` (bản tối) thành quy tắc |
| 5 | Dòng báo một lần ở Hôm nay sau cập nhật | Đồng ý |
| 6 | Mặc định khi chưa chọn | “Theo thiết bị”. **Quy tắc chuyển đổi:** người đã dùng ứng dụng bản tối thì giữ Tối sau cập nhật cho tới khi tự chọn |
| 7 | Thứ tự làm | Website và ứng dụng làm **song song**, không làm website trước |
| 8 | Biến thể màu mới | **Chưa quyết.** Owner yêu cầu phân tích và đề xuất: xem mục 16 |

**Quy tắc chuyển đổi (mục 6), viết cho người làm mã**

- Ứng dụng, người dùng cũ: lần mở đầu tiên sau cập nhật, nếu máy chưa có giá trị giao diện nhưng đã có dấu vết dùng app (ví dụ khóa ngôn ngữ thiết bị hoặc phiên đăng nhập đã lưu), ghi sẵn “Tối”. Dòng báo một lần ở Hôm nay mời họ xem thử bản sáng.
- Ứng dụng, cài mới: không ghi gì; giao diện theo thiết bị.
- Website: không có cách nhận ra “người cũ”; khách chưa chọn thì theo thiết bị. Lựa chọn chỉ lưu trên trình duyệt đó.
- Cách nhận ra “người dùng cũ” ở trên là đề xuất, chưa thử trên máy.

Còn mở sau khi Owner trả lời: mục 16 (biến thể màu); mặc định tạm thời của ứng dụng khi mới xong GĐ1 (mục 17); Admin có cần nút này không.

## 16. Biến thể màu mới: phân tích và đề xuất

**Đề xuất của agent, Owner chưa quyết.**

Có hai nghĩa của “biến thể màu”, đề xuất khác nhau:

**a) Thêm bộ giao diện khác ngoài Sáng và Tối (ví dụ một bảng màu thứ ba, hay cho người dùng chọn màu nhấn).** Đề xuất: **không thêm trong lô này.**

- Chi phí: mỗi bộ màu nhân thêm một lượt kiểm tương phản (bảng hiện có 27 cặp cho hai giao diện) và một lượt kiểm thử mọi màn, mọi cỡ chữ 100/150/200%, trên website và ứng dụng.
- Bản sắc: Open Reflection là **một** bảng màu (than, ngà, teal, vàng). Thêm bộ màu làm ảnh chụp màn hình, ảnh chia sẻ và trang cửa hàng không còn giống nhau.
- Mục tiêu phát hành: việc đang cần là đưa Android lên Google Play; bộ màu thứ ba không giúp việc đó và kéo dài GĐ2 của ứng dụng (khoảng 74 tệp).
- Nếu làm sau, cần: chọn màu qua vai trò (nền, chữ, chữ phụ, nhấn) thay vì mã màu cố định ở mọi màn (chính là kết quả của GĐ2); một script kiểm tương phản chạy tự động cho từng bộ; bản vẽ và Owner duyệt riêng; ghi vào Design System; ảnh cửa hàng và ảnh chia sẻ vẫn dùng bộ gốc.

**b) Các sắc độ mới chỉ để chữ đủ tương phản (mục 10).** Đây không phải bộ giao diện mới, nhưng vẫn là thêm mã màu vào bộ nhận diện. Đề xuất: **chỉ thêm mức tối thiểu trong lô này, hoãn phần còn lại.**

| Màu | Dùng cho | Đề xuất | Nếu không thêm thì thay bằng |
|---|---|---|---|
| `#55504C`, `#B8B0A4` | Chữ nhỏ dưới 14px | Dùng (Owner đã đồng ý, mục 15) | — |
| `#A8A096` | Chữ phụ bản tối | Dùng: không có nó thì chữ phụ bản tối vẫn dưới chuẩn | — |
| `#75531C` | Nhãn mục vàng trên giấy (đã có trên bản vẽ Owner duyệt) | Dùng | Teal |
| `#F08A8D`, `#A81F24` | Chữ báo lỗi (tối / sáng) | Dùng: chữ lỗi phải đọc được | — |
| `#E6CC96` | Vàng trên teal | **Hoãn** | Chữ ngà gạch chân trên teal (7,10:1), không thêm màu |
| `#8F4653` | Hồng làm chữ trên giấy | **Hoãn** | Không đặt chữ hồng trên giấy; dùng `#55504C` |
| `#D595A0` | Hồng trên thẻ nổi bản tối | **Hoãn** | Không đặt chữ hồng nhỏ trên nền này |

Nếu Owner chấp nhận phần “Dùng”, các giá trị đó được ghi vào Design System trước khi vào mã. Mọi tỉ lệ là số tính bằng công thức, chưa đo trên màn hình.

## 17. Chia việc làm mã (Implementation split)

Hai lô có phạm vi ghi tách rời, để hai người làm song song từ đầu nhánh `claude/theme-design-2026-12-05`. Danh sách tệp đọc từ cây mã ở `origin/main` (8e12d92); **chưa dựng thử, có thể thiếu tệp**; người làm xác nhận lại khi lập hồ sơ. Tệp ghi “(mới)” là tên đề xuất.

**Quy tắc chung**

- Mỗi lô có hồ sơ `docs/feature-plans/` riêng, `designReview` trỏ về trang này, `customerReview` trỏ về `docs/customer-reviews/theme-switch-2026-12-05.md` (nhóm khách hàng cần xem lại sau khi có mã).
- Lô W chỉ ghi trong `apps/web/`; lô A chỉ ghi trong `apps/mobile/`. Không lô nào sửa tệp của lô kia.
- Ba tệp dùng chung `PLAN.md`, `docs/design/SCREEN_CONTRACTS.json`, `docs/design/ARTIFACT_REGISTRY.json`: mỗi lô chỉ sửa dòng của bảng mình, làm ở bước cuối, sau khi lấy `origin/main` mới nhất.
- Câu chữ dùng chung (cả hai lô chép đúng): Sáng · Tối · Theo thiết bị (thứ tự cố định); “Nền sáng, chữ đậm”, “Nền tối, chữ sáng”, “Theo điện thoại của bạn, sáng hay tối”; “Đang dùng: Tối.” / “Đang theo điện thoại: tối.”. Bản tiếng Anh chưa có đủ, cần viết và rà.
- Màu: lấy từ mục 10 và mục 14; phần “Hoãn” ở mục 16 không đưa vào mã cho tới khi Owner quyết.

### Lô W — website

Bảng thực hiện: `theme-sw-Web-Desktop`, `theme-sw-Web-Mobile`, `theme-sw-Contrast` (dòng 1 đến 10).

**Phụ thuộc:** bản sáng W2 (`theme-light.css` và 7 tệp khác) đang nằm trong worktree nhánh `claude/web-light-theme-2026-12-03`, **chưa vào `main`**. Lô W phải bắt đầu từ bản W2 đó (gộp W2 trước, hoặc gộp W2 vào lô W); cần người điều phối quyết.

| Tệp | Việc |
|---|---|
| `apps/web/src/styles/theme-light.css` (từ W2) | Đổi điều kiện “máy đang để sáng” thành thuộc tính trên thẻ gốc; khi chưa chọn thì theo thiết bị |
| `apps/web/src/styles/global.css` | `color-scheme` theo lựa chọn; sửa các cặp tương phản bản tối (dòng 1 đến 5); kiểu của nút và dải ba nút; chuyển màu 200 ms, tắt khi giảm chuyển động |
| `apps/web/src/styles/responsive.css` | Dải ba nút ở 390 và chữ 150% (xếp dọc) |
| `apps/web/src/layouts/BaseLayout.astro` | Đoạn mã ngắn ở đầu trang đọc lựa chọn trước khi vẽ; màu thanh địa chỉ |
| `apps/web/src/components/ThemeSwitch.astro` (mới) | Nút “Giao diện · Tối” với danh sách, và dải ba nút; ẩn khi tắt JavaScript |
| `apps/web/src/lib/themePreference.ts` (mới) + test | Đọc, ghi, giá trị lạ thì bỏ qua; chịu được khi trình duyệt chặn lưu trữ |
| `apps/web/src/components/SiteHeader.astro` | Nút ở thanh trên; dải ba nút ở đầu menu điện thoại |
| `apps/web/src/components/SiteFooter.astro` | Dải ba nút và dòng trạng thái, tách khỏi nhóm liên kết |
| `apps/web/src/components/FloatingNavigation.astro` | Chỉ sửa màu nếu có màu cố định |
| `apps/web/src/lib/site.ts` (hoặc nơi đang giữ chuỗi vi/en) | Câu chữ hai ngôn ngữ |
| `apps/web/src/pages/[locale]/compare/index.astro`, `apps/web/src/components/share/ShareLanding.astro` | Hai nơi có màu nền ô nhập cố định và `color-scheme:dark`; rà khi đổi giao diện |
| `apps/web/public/_headers` | Chỉ đọc. Nếu đoạn mã đầu trang cần đổi chính sách bảo mật nội dung thì dừng và hỏi Owner (đổi cài đặt) |

Kiểm: build, `web:check`, test share hiện có, ảnh chụp tối/sáng/theo thiết bị ở 1440 và 390, chữ 150%, tắt JavaScript, không nháy sai màu khi tải lại. Mỗi push lên `main` tự deploy Admin staging; website công khai deploy theo quy trình riêng cần Owner duyệt.

### Lô A — ứng dụng

Bảng thực hiện: `theme-sw-App-Settings`, `theme-sw-App-Screens`, `theme-sw-Share`, `theme-sw-App-LargeText`, `theme-sw-Contrast` (dòng 11 đến 27).

**GĐ1 — bộ khung, màn Giao diện, các màn chính**

| Tệp | Việc |
|---|---|
| `apps/mobile/src/theme.ts` | Giữ nguyên `colors` hiện tại làm bảng **tối** (để màn chưa chuyển không đổi); sửa các giá trị tương phản bản tối; thêm bảng sáng cùng tên vai trò |
| `apps/mobile/src/themeContext.tsx` (mới) + test | ThemeProvider và `useTheme()`: trả bảng màu theo lựa chọn và theo thiết bị; chuyển màu 200 ms, tắt khi giảm chuyển động |
| `apps/mobile/src/themePreference.ts` (mới) + test | Lưu trên máy theo cách của `languagePreference.ts`; quy tắc chuyển đổi cho người dùng cũ (mục 15) |
| `apps/mobile/App.tsx` | Bọc ThemeProvider; thanh trạng thái theo giao diện (đang cố định `light-content` ở 5 chỗ); đường vào màn Giao diện; dòng báo một lần ở Hôm nay. Tệp rất lớn (khoảng 6.000 dòng) và mọi lô ứng dụng đều chạm: chỉ một người sửa tại một thời điểm |
| `apps/mobile/src/features/profile/ProfileHome.tsx` + test | Dòng “Giao diện” (biểu tượng nửa sáng nửa tối, giá trị bằng chữ); đổi biểu tượng chuông và lịch |
| `apps/mobile/src/features/profile/AppearanceScreen.tsx` (mới) + test | Ba lựa chọn, hai câu ghi chú, dòng trạng thái, đọc được bằng TalkBack |
| `apps/mobile/src/i18n.ts` + test | Câu chữ vi/en |
| `apps/mobile/src/a2ui/AdaptiveNavigation.tsx`, `apps/mobile/src/a2ui/layout.tsx`, `apps/mobile/src/a2ui/chat.tsx` | Thanh điều hướng và khung dùng chung lấy màu từ `useTheme()` |
| `apps/mobile/src/features/home/HomeExperience.tsx`, `TodayCardReflection.tsx` | Hôm nay bản sáng; lời chào theo giờ |
| `apps/mobile/src/features/tarot/TarotResultView.tsx` | Kết quả Tarot bản sáng; “Lưu vào Nhật ký” / “Đã lưu vào Nhật ký”; nút Chia sẻ |
| `apps/mobile/src/features/chat/ChatHub.tsx`, `apps/mobile/src/features/persona/PersonaChatRoom.tsx` | Trò chuyện bản sáng |
| `apps/mobile/src/features/journal/JournalHome.tsx`, `JournalComposer.tsx` | Nhật ký bản sáng |
| `apps/mobile/src/features/share/ShareCardSheet.tsx` | Chỉ thêm câu “Ảnh chia sẻ luôn nền tối”; `ShareCardView.tsx` **không đổi** |
| `apps/mobile/app.json` và `apps/mobile/android/app/src/main/res/values*/` | Xem “`userInterfaceStyle`” bên dưới |

**GĐ1 phát hành một mình an toàn như thế nào**

1. Hằng `colors` trong `theme.ts` vẫn là bảng tối. Màn chưa chuyển vẫn nhập `colors` nên **giữ đúng hình dạng hiện tại**, không có màn nửa sáng nửa tối do sót màu.
2. Chỉ các màn trong một danh sách “đã có bản sáng” mới nhận bảng sáng; thanh điều hướng, khung và thanh trạng thái lấy màu theo màn đang mở. Màn ngoài danh sách luôn tối, đúng với câu “Một số phần luôn nền tối” đã vẽ.
3. Một hằng số duy nhất bật/tắt dòng Giao diện và ép giao diện Tối; nếu bản sáng lỗi thì tắt bằng một thay đổi nhỏ, không cần gỡ mã.
4. Người dùng cũ giữ Tối (quy tắc chuyển đổi), nên bản cập nhật không đổi gì với họ cho tới khi họ tự chọn.
5. **Câu hỏi còn mở:** với mặc định “Theo thiết bị”, người cài mới trên máy để sáng sẽ thấy màn chào và đăng nhập tối (thuộc GĐ2) rồi tới Hôm nay sáng. Đề xuất của agent: trong lúc mới có GĐ1, mặc định tạm thời của ứng dụng là Tối, chuyển sang “Theo thiết bị” khi xong GĐ2 (đổi một hằng số). Việc này khác câu trả lời số 6 trong thời gian chuyển tiếp nên cần Owner xác nhận.

**`userInterfaceStyle` trong `app.json`**

- Hiện là `"dark"`: hệ điều hành luôn báo “tối”, nên lựa chọn “Theo thiết bị” không thể hoạt động. Cần đổi thành `"automatic"`.
- Thư mục `apps/mobile/android/` được lưu trong repo, nên đổi `app.json` chưa đủ: phần cấu hình Android gốc phải được cập nhật tương ứng (chạy lại bước sinh cấu hình hoặc sửa tay), và Expo có thể yêu cầu gói `expo-system-ui` trên Android. **Chưa kiểm với tài liệu Expo đúng phiên bản đang dùng**; thêm gói là thay đổi phụ thuộc cần rà riêng.
- Màu nền cửa sổ và màn khởi động giữ **tối** ở cả `values/` và `values-night/` để không nháy trắng lúc mở app; màn khởi động luôn tối.
- Đây là thay đổi phần gốc: cần **bản build mới** (không cập nhật qua mạng được). Build EAS và phát hành cần Owner duyệt riêng.

**GĐ2 — các màn còn lại**

Khoảng 74 tệp đang nhập `colors` cố định, trừ các tệp đã làm ở GĐ1. Chuyển theo nhóm, mỗi nhóm một PR nhỏ, thêm màn vào danh sách “đã có bản sáng” khi xong:

- `apps/mobile/src/auth/` (AuthFlow, EmailConfirmationBoundary, PasswordRecoveryBoundary), `apps/mobile/src/features/onboarding/`, `apps/mobile/src/features/guest/`, `apps/mobile/src/startup/StartupGateBoundary.tsx`
- `apps/mobile/src/features/astrology/` (17 tệp)
- `apps/mobile/src/features/numerology/` (6 tệp)
- `apps/mobile/src/features/tarot/` (các tệp còn lại; màn rút bài và khung lá bài **luôn tối**, chỉ rà chữ)
- `apps/mobile/src/features/billing/`, `access/`, `profile/` (DeleteAccountPanel, TwoSystems, WhoAmI), `notifications/`, `feedback/`, `safety/`, `explore/`, `bookQuote/`, `oracle/`, `council/`, `owner/`
- `apps/mobile/src/a2ui/` (ReadingDetails, generationActivity, index), `apps/mobile/src/responsive.ts`, phần còn lại của `apps/mobile/App.tsx`
- Luôn tối, không chuyển: `apps/mobile/src/features/share/ShareCardView.tsx`, `ShareQr.tsx`

Xong GĐ2: rà 36 chỗ dùng chữ teal, bỏ danh sách “đã có bản sáng”, đổi mặc định theo quyết định ở điểm 5.

**Đã kiểm chứng / chưa kiểm chứng của mục 15 đến 17**

- Đã kiểm chứng: danh sách tệp và con số (77 tệp nhập `theme`, `userInterfaceStyle: "dark"`, thư mục `android/` có trong repo, 5 chỗ thanh trạng thái cố định) đọc từ cây mã; `feature:preflight`, `design:contract-check` và test của nó đạt sau khi ghi.
- Chưa kiểm chứng: tin nhắn gốc của Owner (nhận qua người điều phối); mọi hành vi trên máy thật; yêu cầu của Expo về `expo-system-ui`; cách nhận ra người dùng cũ; thời gian làm; nơi giữ chuỗi vi/en của website; bảng Ghi chú trên canvas vẫn ghi các câu hỏi là còn mở và tiêu đề bảng vẫn ghi “nháp” (canvas chưa đăng lại sau khi Owner trả lời).
