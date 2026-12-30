# Dây chuyền nội dung tự kiểm soát

Agent tự nghĩ, viết, chặn lặp, chấm, sửa và vẽ. Tệp ở đây không giữ khóa Facebook: bài đạt được nộp cho mca, mca mới đăng, và chỉ khi Owner đang bật «Tự đăng». Dữ liệu thương hiệu lấy từ `../brand-data/`.

## Một vòng chạy

| Bước | Ai làm | Giữ được điều gì |
|---|---|---|
| 1. Chọn đề | Máy | Lấy dòng nội dung đang thiếu nhất so với tỷ lệ, kèm ba mồi chưa dùng |
| 2. Viết | Ba agent (Opus, Codex, Sonnet), mỗi agent một cách nghĩ | Ba bộ óc không nghĩ giống nhau, tối đa chín ý |
| 3. Cổng máy | Máy | Từ cấm, độ dài, tuyên bố sản phẩm, xin tương tác, cảnh khó vẽ, lặp lời, lặp đồ vật, lặp cách làm |
| 4. Người giữ trí nhớ | Sonnet | Lặp ý và trò đùa dù đổi chữ |
| 5. Người gác cổng | Opus | An toàn, sai nghĩa lá bài, lên lớp. Có quyền loại thẳng |
| 6. Ban chấm mù | Sonnet, Opus, Codex | Không biết bài nào mới, bài nào cũ, bài nào cố ý kém |
| 7. Sửa | Agent đã viết bài đó | Tối đa ba vòng, không đạt thì bỏ |
| 8. Vẽ và đặt chữ | Codex vẽ, máy đặt chữ | Chữ không bao giờ do mô hình vẽ |
| 9. Soi hình | Codex và Opus | Đúng nhân vật, tay, kẹp tóc, chữ lạ. Mỗi ý hai lần vẽ; trượt thì bài dự bị đã đạt lên thay, tối đa ba ý |

## Tự đăng trong giới hạn (Owner đồng ý 31/12/2026, MK11)

`scripts/content-engine-auto.mjs` chạy một nhịp mỗi ngày:

1. Lấy trạng thái và số liệu Facebook từ mca vào sổ.
2. Dừng nếu có sự cố, ngưỡng khác bản trên `main`, hoặc quyền trong mca đang tắt.
3. Chỉ làm bài khi không còn bài tự đăng nào đang chờ và lịch trống trong ba ngày tới. Giờ đăng 20:00, cách bài gần nhất ít nhất hai ngày.
4. Làm một bài, đóng gói kèm kết quả từng cổng, nộp cho mca. mca tự kiểm lại, báo trước ít nhất 12 giờ rồi mới đăng.

Giới hạn nằm ở mca, ngoài tầm sửa của dây chuyền: chỉ Trang Nilaza, một bài mỗi hai ngày, ba dòng trong `mca-tu-dang.json`, tự tắt sau 30 ngày. Sửa `policy.json` hoặc `mca-tu-dang.json` thì quyền tắt và Owner phải bật lại.

Lời đăng luôn kết bằng «Hình do AI vẽ.» và tệp hình mang nhãn nguồn AI theo chuẩn IPTC. Chưa kiểm chứng Facebook có tự hiện nhãn «Thông tin về AI» từ nhãn trong tệp hay không: xem ở bài thật đầu tiên.

Bài thật và sổ của nó nằm ở `san-xuat/`, không đưa vào git. Mất thư mục này là mất trí nhớ về bài tự làm (mca vẫn chặn trùng lời và trùng ảnh trong 180 ngày).

## Vì sao tin được ban chấm

Mỗi lượt chấm trộn thêm bốn bài đã biết kết quả: hai bài Owner đã duyệt, hai bài cố ý kém. Giám khảo nào không cho bài tốt điểm cao hơn bài kém thì bị loại khỏi lượt đó. Còn dưới hai giám khảo thì cả vòng dừng. Bài mới cũng phải bằng hoặc hơn bài đã duyệt được chấm cùng lượt.

Đo ngày 30/12/2026: ban chấm loại 13/14 bài kém và giữ 6/7 bài đã duyệt (đo hai lần, số lượng như nhau). Người giữ trí nhớ bắt 7/7 bài lặp ý đã đổi hết chữ và giữ 4/4 bài mới; chỉ so chữ thì bắt 0/7. Bài kém lọt lưới mỗi lần một khác: một bài tả nỗi cô đơn rồi bỏ đó, một bài đùa gượng.

Chi tiết: `runs/do-ban-cham/ket-qua.json`. Đo lại khi đổi mô hình, đổi lời dặn hoặc thêm mẫu.

## Kết quả chạy thử 30/12/2026 (không đăng)

| Vòng | Chữ | Hình |
|---|---|---|
| thu-1 | Đạt | Đạt ở lần vẽ 2 |
| thu-2 | Đạt | Bài đầu trượt ba lần; bài dự bị đạt ngay |
| thu-3 | Đạt | Chưa vẽ |
| thu-4 | Đạt | Trượt cả ba ý, bỏ cả vòng |
| thu-5 | Đạt | Đạt lần đầu |
| thu-6 | Đạt | Đạt lần đầu, chạy trọn không ai can thiệp |

Phần chữ mất khoảng 1,5 phút, hình từ 2 đến 7 phút. Sau vòng 4, khâu viết bị giới hạn cảnh tối đa 60 tiếng, không gương, không nhìn từ sau; chuẩn soi hình giữ nguyên. Mới hai vòng sau khi sửa, chưa đủ để kết luận tỷ lệ đạt. Bước 7 (sửa bài) chưa chạy thật lần nào vì vòng nào cũng có bài đạt ngay.

## Khi nào hệ thống tự dừng

- `paused: true` trong `policy.json`.
- Hai lần liền không ra được bài, không ra được hình, hoặc chết giữa chừng.
- mca giữ lại hai bài đã quá giờ đăng để chờ người xem.
- Dữ liệu thương hiệu quá hạn hoặc sai.
- Có sự cố chưa xử lý trong `ledger.json` (`events`).
- Ba bài gần nhất đều dưới một nửa mức giữa (khi đã có ít nhất mười bài có số liệu).

## Luật

- `policy.json` giữ mọi ngưỡng. Agent không được sửa. Mỗi kết quả ghi `policyOnMain`: mọi tệp khai trong `mca-tu-dang.json` (ngưỡng, bộ mẫu chấm, dữ liệu thương hiệu, máy chấm) có trùng bản trên `main` không. Đổi một tệp trong đó thì quyền tự đăng của mca cũng tự tắt, Owner bật lại. Bài có `policyOnMain: false` chỉ là bài thử.
- Tự học chỉ chỉnh tỷ lệ các dòng trong khoảng 0,7–1,3 lần, sau khi có đủ số liệu.
- Hai dòng «Mở ra xem» và «Không làm gì» chưa chạy tự động: một dòng cần ảnh app thật, một dòng cần Owner duyệt câu C-003.
- Không đưa `calibration.json` cho agent viết. Không sửa lời dặn ban chấm chỉ để qua bộ mẫu.

## Lệnh

```
npm run content:engine:check                          # kiểm dữ liệu và các phép thử
node scripts/content-engine.mjs calibrate             # đo lại ban chấm
node scripts/content-engine.mjs run <mã>              # một vòng
node scripts/content-engine.mjs image <mã>            # vẽ và soi hình cho bài đã đạt
node scripts/content-engine-auto.mjs --dry-run         # chạy trọn một nhịp, không ghi vào lịch
node scripts/content-engine-auto.mjs resume            # Owner cho chạy lại sau khi hệ thống tự dừng
node scripts/content-engine-auto.mjs timer on          # hẹn 9 giờ sáng mỗi ngày (chạy ở thư mục chính)
```

## Chưa làm được

- Giám khảo AI đoán độ hấp dẫn, không chứng minh được. Cần số liệu người xem thật.
- Bộ mẫu nhỏ: 7 bài tốt, 14 bài kém. Nhãn «tốt» là Owner duyệt, chưa phải người xem thích.
- Chưa tự dựng phim: phần tự đăng chỉ có bài một ảnh.
- mca không có số lượt lưu bài, nên phần tự học tính trên chia sẻ và bình luận.
