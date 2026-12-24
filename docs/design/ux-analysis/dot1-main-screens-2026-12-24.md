# Đợt 1, việc 1.5: phân tích UX cho năm màn chính và thành phần chung (24/12/2026)

## 0. Thông tin chung

- Hồ sơ: `docs/feature-plans/dot1-design-2026-12-24.json`. Nguồn phát hiện: `ux-review-2026-12-23.vi.md`.
- Owner duyệt bản mẫu ngày 24/12/2026 cùng 10 đề xuất (xem `docs/customer-reviews/dot1-main-screens-2026-12-24.md`); các chỗ ghi «chờ quyết» bên dưới là trạng thái trước khi duyệt.
- Bản vẽ (đã duyệt): https://claude.ai/artifact/UyhXpoqEUT3RMFJzgPUJ8y#page-dot1-main-2026-12-24, canvas version `1798132936-b818` (đã sửa sau phản biện khách hàng giả định).
- Bảng: `dot1-Notes`, `dot1-Components`, `dot1-Home`, `dot1-Chat`, `dot1-Tarot`, `dot1-Welcome`, `dot1-Me`, `dot1-Compare`.
- Phản biện khách hàng giả định: `docs/customer-reviews/dot1-main-screens-2026-12-24.md` (làm trên bản trước khi sửa). Trả lời của thiết kế ở mục 10.
- Sổ thiết kế: chưa mục nào đã duyệt phủ đủ phạm vi này. Các bảng đã duyệt có liên quan được giữ nguyên: `tarot-l1-2026-11-29`, `lo0-thumbnail-2026-12-03`, `theme-switch-2026-12-05`, `persona-roster-v4-2026-12-07`, `flex-s0-2026-12-17`, `num-shortcut-2026-12-22`, `chat-library-history-2026-12-24` (đã vào app qua PR 271, không vẽ lại). Không bảng nào bị đánh dấu thay thế hay lưu trữ.

### Rà tác động

| Mục | Kết quả |
|---|---|
| Màn và luồng | Hôm nay, Trò chuyện, kết quả Tarot 3 lá, Chào mừng và lần đầu, Tôi; đầu trang, nút, chip, tấm trượt, khung trạng thái dùng chung. Bỏ nút Oracle nổi trên Hôm nay. |
| Lối vào, lối ra | Thanh tab, thẻ Hôm nay, lời nhắc hằng ngày, ảnh chia sẻ; một kiểu nút quay lại. Thư viện Hội đồng và Lịch sử Oracle vẫn mở từ Oracle và phòng Hội đồng. |
| Dữ liệu | Không thêm trường trên máy chủ. Mới: đếm «lá gặp nhiều nhất» trên máy từ bài đã lưu (Q5); ghi đã mời bật nhắc (Q7); bảng mục tiêu → người dẫn nằm trong app (Q9). |
| Admin | Không có. |
| Chia sẻ, gói, ngoại tuyến, khách | Chia sẻ dùng màn xem trước đang có (`ShareCardSheet`); khách gửi lá là mới (Q1). Không nhãn gói ngoài màn «Gói của bạn» đã duyệt. Có trạng thái ngoại tuyến và khách. |
| Thông báo | Lời nhắc cục bộ đang có (`dailyReminder.ts`), chỉ thêm thời điểm mời. |
| Trợ năng | Chữ không nhỏ hơn 12, vùng chạm từ 48, có khung 320 và 150%, sáng và tối. TalkBack và giảm chuyển động chưa kiểm. |
| Liên kết | Bản đồ số (thẻ đã duyệt 24/12 giữ đứng đầu «Dành cho bạn»), Chiêm tinh, Nhật ký, Oracle, Hội đồng. |

## 1. Mục tiêu người dùng

- Nhóm chính: `gen_z_discovery`, `emotional_relationship_reflection`.
- «Khi tôi có một chuyện đang nghĩ, tôi muốn có một gợi ý để tự nhìn lại, để tôi biết một bước nhỏ tiếp theo.»
- Thành công theo lời họ: «Mở ra là biết làm gì, đọc xong hiểu ngay, muốn giữ lại.»
- Rời đi nếu: không biết bên trong có gì, bị đòi đăng ký trước khi thấy giá trị, màn quá dài và lặp chữ.

## 2. Bối cảnh vào

- Buổi tối hoặc lúc rảnh, từ tab, lời nhắc, ảnh bạn bè gửi. Tâm trạng tò mò hoặc đang băn khoăn.
- Dòng đầu mỗi màn: chào ấm, nói rõ một việc làm được ngay, không phán, không giục.

## 3. Hành vi

- Cuộn từ trên xuống: việc quan trọng nhất nằm ở màn đầu (lá hôm nay; Hội đồng; ba lá, tóm lại và bước nhỏ; rút thử).
- Lướt: hiểu được qua tiêu đề và dòng đầu; phần đọc sâu thu gọn, ghi rõ tên mục.
- Vùng ngón cái: thanh hành động dưới ở kết quả Tarot; thanh tab ở màn chính.
- Ba nút trên lá đã lật: «Lưu vào Nhật ký» chiếm cả hàng, «Hỏi sâu hơn» và nút chia sẻ ở hàng dưới. App hiện xếp cả ba trên một hàng (`TodayCardActions`); bản vẽ đổi để nhãn không bị ép xuống nhiều dòng ở 360 và 320.
- Nhãn nút một dòng ở 360 và 320. Chữ 150%: nút cả hàng được xuống dòng; lưới mục tiêu ở Chào mừng thành một cột.
- Bị gián đoạn: lời nhắn đã viết thì mở lại được, không tính lượt lần nữa (hành vi hiện tại của lời nhắn đã lưu).

## 4. Khả năng tìm thấy nội dung

| Khối | Vị trí | Cách thấy | Rủi ro bị lỡ |
|---|---|---|---|
| Lá hôm nay; sau khi lật: Lưu vào Nhật ký, Hỏi sâu hơn, Chia sẻ | Đầu trang Hôm nay | Thẻ lớn, nút chính | Thấp |
| Người dẫn theo mục tiêu, ô Oracle, thẻ bầu trời | Dưới thẻ lá | Cuộn tự nhiên, mỗi khối một nút | Vừa |
| «Dành cho bạn», đọc và học | Cuối trang | Hàng có mũi tên | Vừa |
| Hai câu đầu của lời nhắn riêng | Ngay dưới «Tóm lại» | Đọc được không cần chạm, «Đọc hết lời nhắn» | Thấp |
| Đọc từng lá, đọc thêm | Sau bước nhỏ và người dẫn, thu gọn | Hàng mở rộng ghi rõ tên | Vừa (Q4) |
| Chia sẻ | Thanh dưới; biểu tượng trên lá đã lật | Nút có chữ ở trải bài | Thấp |
| Ba lý do ở lại, rút thử | Chào mừng | Tranh và nút chính | Thấp |
| Ai đọc được chuyện bạn kể | ⓘ cạnh ô Oracle, một hàng ở đăng ký | Chạm mở | Vừa, đúng chủ ý: không chiếm trang (Q10) |

Không ô nào được chọn sẵn như lời phán.

## 5. Phản hồi cho thao tác chờ

| Thao tác | Phản hồi ngay | Đang xử lý | Kết quả ở đâu | Lỗi và thử lại |
|---|---|---|---|---|
| Lật lá hôm nay | Nút đổi sang «Đang lật lá…» | Khung chờ; máy bật giảm chuyển động thì không có hiệu ứng lật | Ngay trong thẻ | Khung lỗi, «Thử lại» |
| Viết lời nhắn riêng | Đổi sang trạng thái đang viết | «Nilaza đang đọc các lá cùng câu hỏi của bạn…» | Ngay dưới «Tóm lại» | «Chưa viết được lời nhắn lúc này. Lượt hôm nay vẫn còn nguyên.» + «Thử lại» |
| Lưu lá, lưu trải bài | Nút thành «Đã lưu» hoặc thanh báo «Đã lưu vào Nhật ký» | Ngắn | Tại chỗ, có «Mở» (mới) | Bài vẫn ở trên màn |
| Chia sẻ | Mở màn xem trước đang có | Tạo ảnh | Bảng chia sẻ của máy | Đóng, bài vẫn còn |
| Đăng ký, gửi lại thư | Nút khóa tạm | Có | Màn «Kiểm tra email của bạn» | Giữ chữ đã nhập |
| Bật lời nhắc | Chọn giờ | Hỏi quyền hệ điều hành | Xác nhận trên tấm trượt | «Để sau», không lặp lại |

## 6. Tâm lý mua

- Người dùng nhận giá trị trước (lá, bài đọc, một người dẫn) rồi mới thấy gói.
- Chưa mở bán: không nhãn «Miễn phí» hay «Premium» trên trang nội dung, không giá, không khóa mời mua. Chữ Free, Premium chỉ xuất hiện trong màn «Gói của bạn» (bản đã duyệt 17/12, đang có trong app, chép nguyên văn).
- Không đếm ngược, không giảm giá giả, không chữ gây áp lực. Không hứa ngày hết thử nghiệm vì chưa có ngày.
- Thẻ Hội đồng nói trước sẽ nhận gì và câu đã duyệt «Mỗi ngày 1 lượt Hội đồng. Xem thử không tốn lượt, chỉ tốn khi bạn gửi câu hỏi.» Không hiện số lượt còn lại vì app chưa có con số đó.

## 7. Khoảnh khắc chia sẻ

- Lá hôm nay: nút chia sẻ đã có trên lá đã lật (`TodayCardReflection.tsx`), mở `ShareCardSheet`: xem trước thẻ, 4:5 hoặc 9:16, «Kèm ý nghĩa lá bài», ghi rõ câu hỏi, ghi chú, tâm trạng, thông tin sinh không được gửi.
- Trải bài 3 lá: nút «Chia sẻ» ở thanh dưới, cùng màn xem trước; câu hỏi không lên ảnh.
- Khách ở màn rút thử (3B) và lá đầu tiên: gửi lá cho bạn bè. Phần của khách là mới, chưa thử, thuộc Q1.
- Thẻ chân dung ở «Tôi»: chỉ để xem, chưa đề xuất nút chia sẻ trong đợt này.
- Không đưa ngày sinh hay tên người thứ hai lên ảnh.

## 8. Trạng thái

| Trạng thái | Nơi vẽ |
|---|---|
| Ngày đầu, rỗng | Home C, Chat G (chưa trò chuyện), Me B và C, Components |
| Đang tải, đang xử lý | Home D và K, Chat D, Me D, Tarot C, Welcome, Components |
| Đã lưu, chia sẻ | Home B, L, M; Tarot S, T |
| Lỗi, không tìm thấy | Chat E2 và F, Me E2, Tarot D, Welcome, Components |
| Ngoại tuyến | Home E, Chat E, Tarot F, Me E |
| Khách | Welcome (rút thử, 3A đang có và 3B đề xuất) |
| Hết lượt hôm nay | Tarot E, Welcome (hôm nay đã rút), Components |
| Gói trong giai đoạn thử nghiệm | Me P |
| Theo mục tiêu | Home A (Công việc), J (Tình cảm) |
| Chữ dài, 320, 150% | Home G, H, I; Chat H, I; Tarot W, X; Me G, I; Welcome |
| Sáng | Home F, Chat C, Tarot L, Me F, Welcome, Components |
| Chữ 200%, giảm chuyển động, TalkBack | Chưa vẽ, chưa kiểm (giảm chuyển động mới ghi chú ở Components) |
| Câu chữ nguy cơ | Tarot G: thẻ 115 đúng chữ đang có trong app |

## 9. Câu hỏi cần Owner quyết (chặn việc viết mã màn liên quan)

| Mã | Câu hỏi | Đang có / đã duyệt | Đề xuất |
|---|---|---|---|
| Q1 | Khách rút thử có được xem ý nghĩa chung của lá, và gửi lá cho bạn bè không? | Quyết 16/11: chỉ hình, tên, chiều (vẽ ở 3A) | 3B: cho xem và gửi; lời đọc theo câu hỏi vẫn cần tài khoản |
| Q2 | Trò chuyện đổi so với `persona-v4-Hub` (10/12)? | Lưới 2 cột, Hội đồng cuối trang | Đổi: Hội đồng lên đầu, «Tiếp tục» và một người theo mục tiêu, danh sách hàng |
| Q3 | Gộp hai thẻ bầu trời, bớt lối hỏi, rút «Dành cho bạn» còn 2 hàng? | `flex0-Zodiac` duyệt 17/12, chưa làm; ô hỏi có câu gợi ý | Gộp; ô Oracle không kèm câu gợi ý |
| Q4 | Thu gọn các khối đã duyệt 29/11 và đưa dòng nguồn vào ⓘ? | `tarot-l1-Result` mở sẵn | Thu gọn, giữ đủ khối; lời nhắn riêng giữ vị trí duyệt 23/11, hiện sẵn 2 câu |
| Q5 | Làm «Lá bạn gặp nhiều nhất»? | Chưa có | Làm, chỉ hiện khi lặp từ 2 lần |
| Q6 | Gộp «Gói của bạn» với «Năng lượng hôm nay», bỏ «Cài đặt khác», đưa Riêng tư lên trên? | Hai hàng mở một màn | Gộp |
| Q7 | Mời bật nhắc ngay sau lá đầu? | Chỉ trong «Tôi» hoặc thẻ bước tiếp theo | Một lần, có «Để sau» |
| Q8 | Dùng 8 cỡ chữ, bỏ 40 và 25 của Design System? | Nhiều cỡ | 32, 24, 20, 20 nghiêng, 16, 14 đậm, 13, 12 |
| Q9 | Gợi ý người dẫn theo mục tiêu, ghi «Vì bạn chọn…»? | Cố định Noa, Aristotle, Ines (`guideRoster.forYouItems`) | Làm; bảng mục tiêu → người dẫn cần soạn và duyệt riêng |
| Q10 | Thêm «Ai đọc được chuyện bạn kể» ở đăng ký và ⓘ cạnh ô Oracle? | Đã có ở phòng trò chuyện, mục Tôi, nút con mắt khi xem thử | Thêm một hàng và một nút, không thêm khối chữ |

## 10. Trả lời phản biện của 5 chân dung khách hàng giả định

Đây là giả thuyết từ khách hàng giả định, chưa kiểm bằng người thật. Hội đồng chưa chạy lại trên bản đã sửa.

| ID | Trả lời | Lý do | Thay đổi trên bản vẽ |
|---|---|---|---|
| F1 | Nhận | Khách chưa nhận giá trị nào; đổi quyết định 16/11 nên là câu hỏi Q1 | Welcome 3B (đề xuất), 3A giữ làm hiện trạng |
| F2 | Nhận, đã sửa lỗi vẽ | App đã có nút chia sẻ trên lá hôm nay | Home B, lá đầu ở Welcome; khách gửi lá là mới |
| F3 | Nhận | `ShareCardSheet` đã có xem trước và không kèm câu hỏi | Home M, Tarot S vẽ đúng màn đang có |
| F4 | Nhận | Theo quy tắc Owner: sau ⓘ hoặc một hàng | ⓘ cạnh ô Oracle; một hàng ở đăng ký |
| F5 | Nhận | Câu gợi ý nên hướng về mình; app còn câu cũ ở `HomeExperience.tsx:38` | Home J dùng câu tự nhìn lại đã có trong app |
| F6 | Nhận | Màn đã duyệt và đang có đã trả lời; chưa có giá để ghi | Me P; hàng «Giai đoạn thử nghiệm kín» |
| F7 | Nhận một phần | Gửi lá đủ cho đợt này. Đọc đôi là tính năng mới, thuộc lô Tarot quan hệ riêng (Chiêm tinh đã có lời mời so hai lá số) | Nút gửi lá cho bạn bè; không vẽ đọc đôi |
| F8 | Nhận | Lời nhắn riêng vốn được viết tự động sau khi trải | Tarot A: 2 câu lời nhắn và một câu ghi nhận ngay dưới «Tóm lại» (câu ghi nhận cần rà soát nội dung) |
| F9 | Áp dụng | Bớt lối trùng | Ô Oracle không chip; thẻ người dẫn một chip |
| F10 | Áp dụng một phần | Không có con số lượt còn lại trên app; cần máy chủ trả về | Chat: kết quả nhận được và câu lượt đã duyệt |
| F11 | Áp dụng | Bước nhỏ phải thấy trọn | Tarot A2 thu gọn lá, bước nhỏ đặt trước lời nhắn |
| F12 | Áp dụng | Tên rõ, một đường hỏi | «Viết về bước này»; hàng người dẫn và «Hỏi tiếp»; nhãn thanh dưới giữ như đã duyệt |
| F13 | Áp dụng | App đã có «Hỏi sâu hơn» về lá | Home B dùng đúng nút đó |
| F14 | Áp dụng | «Tiếp tục» đã có trong app, bản trước bỏ sót | Chat: hàng «Tiếp tục»; Home L và Tarot T: «Đã lưu», «Mở» (mới) |
| F15 | Không nhận | Câu lượt trên thẻ khủng hoảng là câu an toàn chuẩn, đổi cần rà soát an toàn; tên lá tiếng Anh dẫn đầu là quyết định Owner 02/11 (`cardName.ts`) | Giữ nguyên; bản vẽ ghi tên Anh trước, Việt sau |
| F16 | Áp dụng | Riêng tư nên nằm cao | Me: Riêng tư ngay dưới gói, ghi «Mỗi loại dữ liệu có phạm vi xóa riêng» |
| F17 | Áp dụng một phần | Chỉ dùng câu đã duyệt; mã không có ngày hết, không hứa «sẽ báo trước» | Me P |
| F18 | Áp dụng | Một logic, có nói lý do | Hôm nay, Trò chuyện, Tarot: «Vì bạn chọn mục tiêu…» (Q9) |
| F19 | Không nhận | Bảng đăng nhập đã duyệt và mã: email trước, Google sau | Giữ thứ tự |
| F20 | Không nhận trong đợt 1 | Là hành vi máy chủ | Không vẽ; việc backend riêng nếu cần |
| F21 | Để lô nội dung | Ghi nguồn tới đoạn phải kiểm trước | Không đổi |
| F22 | Áp dụng | Đồng bộ tên pha; đồng thời sửa lỗi cung Trăng ngày 24/12 của bản trước | Home: «Trăng tròn · 99% sáng», «Trăng ở Cự Giải» |
| F23 | Áp dụng một phần | Dòng nguồn ở màn chào chờ kiểm | «Số đường đời», ảnh lá lớn hơn |
| F24 | Áp dụng | Cần phản hồi khi chạm | Home K «Đang lật lá…», ghi chú giảm chuyển động |

Ghi chú (không chặn):

- Ghi chú duyệt của `tarot-l1-2026-11-29` trong `ARTIFACT_REGISTRY.json` viết «share inside the ⋯ menu», còn bản ghi câu trả lời 29/11 (`reviews/design-vs-code-2026-11-29.vi.md`, Q4) viết «nút chia sẻ để ngoài, bỏ nút ⋯». Bản vẽ theo bản ghi câu trả lời. App đang để chia sẻ trong «⋯». «Báo cáo nội dung» vẫn còn ở cuối bài và trong ⓘ.
- Bảng thuật ngữ `dot1-glossary-2026-12-24.vi.md` đang là đề xuất; bản vẽ còn dùng «Lá bài hôm nay» (chữ đang có ở `brand/copy.ts`), bảng đó đề xuất «lá hôm nay».
- Hàng «Năng lượng hôm nay» ở mục Tôi hiện ghi «Lượt dùng AI còn lại trong ngày», nhưng màn mở ra chỉ hiện hạn mức, không hiện số còn lại. Cần sửa chữ hoặc thêm số khi làm Q6.

## 11. Giả thuyết còn để kiểm với người thật

1. Xem ý nghĩa chung khi rút thử không làm người mới bỏ đăng ký.
2. Người đọc kết quả 3 lá vẫn tìm ra phần đọc từng lá khi đã thu gọn.
3. Hội đồng ở đầu trang Trò chuyện được hiểu là gì, không gây choáng.
4. Một thẻ bầu trời gộp không làm người thích chiêm tinh thấy mất nội dung.
5. Lời mời bật nhắc sau lá đầu tiên không bị coi là làm phiền.

## Chưa kiểm chứng

- Chưa chạy trên điện thoại Android. Bản vẽ mới được xem bằng bản dựng cục bộ, chưa xem trên máy của Owner.
- Rút thử của khách: đọc mã, chưa gọi máy chủ. Khách gửi lá chưa được thử.
- Câu chữ mới (ba lý do, câu đăng ký, lời mời nhắc, câu ghi nhận, lời nhắn mẫu, «Đã lưu · Mở») chưa qua rà soát nội dung.
- Phản biện khách hàng làm trên bản trước khi sửa và là giả định.
