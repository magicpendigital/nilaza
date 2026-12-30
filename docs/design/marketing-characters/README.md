# Nhân vật và nội dung marketing: mục lục

Bản được dùng nằm trong `packages/growth-nilaza/brand-data/brand-data.json`. Tệp ở đây mà không có trong danh sách đó thì không đưa vào bài.

| Thư mục | Nội dung | Dùng được? |
|---|---|---|
| `dossier/` | Hồ sơ nhân vật Owner đã duyệt | Có, trừ `02-heads.png` |
| `3d/` | Nhân vật 3D, khuôn mặt v3 Owner đã duyệt, phim thử 1 đến 4 | `v3-khuon-mat/` và phim thử 4 |
| `2d/` | Bàn tay cầm máy 2D để ghép phim | `tay-cam-may-2.png` |
| `facebook-test/` | Bảy bài Facebook, lời đăng, gói cho mca | Owner đã duyệt cả bảy trong mca, đã hẹn giờ; không đổi hay xóa tệp khi bài chưa đăng xong |
| `round-1/`, `round-2/`, `round-3/` | Các vòng tạo hình cũ | Không |

Dựng lại nháp Facebook (từ thư mục gốc repo):

1. `python docs/design/marketing-characters/facebook-test/dung-anh.py "<gốc repo>"`: ảnh 1080×1350.
2. `python docs/design/marketing-characters/facebook-test/dung-reel-2d.py "<gốc repo>"`: Reel 2D, khoảng một phút.
3. `python docs/design/marketing-characters/facebook-test/dong-goi.py "<gốc repo>"`: đóng gói cho mca. Đổi tệp hay lời đăng thì đóng gói lại.

Lô 2: `ve-tai-nghe.py`, `dung-lot-2.py`, `dung-reel-lot-2.py` (cùng tham số `"<gốc repo>"`), rồi `dong-goi.py "<gốc repo>" <mã bài>`.

## Chấm mù ba nháp Facebook (29/12/2026, cần ≥13/16 và không mục nào 0)

| Nháp | Điểm | Đã sửa sau khi chấm | Chưa sửa |
|---|---|---|---|
| `fb-01-an-gi` | 13 (sát ngưỡng) | Lời đăng nói rõ lá bài không chọn món giùm | Tiêu đề vẫn dễ hiểu là hỏi lá bài ăn gì; lưng lá bài đơn giản |
| `fb-02-ngu-som` | 15 | Câu dẫn ở lại màn hình, thấy đủ chân, điện thoại cùng màu hồng | Xưng "tôi" theo câu trong chiến lược |
| `fb-03-go-roi-xoa` | 14 | Lời đăng khớp ghi chú, thêm logo ở cuối | Xem `3d/README.md` |

An toàn: cả ba đạt. Điểm là của bản trước khi sửa. Nhập thử vào mca trong thư mục tạm: ba nháp vào hàng chờ duyệt, nhập lại không sinh bài trùng, tệp bị đổi thì bị từ chối. Đã nhập vào mca thật ngày 29/12/2026 (bài số 21, 22, 23), đã duyệt; hẹn 20:00 29/12/2026, 08:00 30/12/2026 và 20:00 9/1/2027. Không đổi hay xóa ba tệp này khi bài chưa đăng xong.

## Chấm mù lô 2 (29–30/12/2026)

| Bài | Hẹn dự kiến | Điểm các vòng | Đã sửa | Còn lại |
|---|---|---|---|---|
| `fb-04-dep-lech` | 1/1/2027 20:00 | 11, 12, 14 | Vẽ lại lúc cô vừa thấy dép lệch | Yên xe đạp hơi sai hình |
| `fb-05-danh-sach` | 3/1/2027 20:00 | 14, 14 | Đầu bút nằm cạnh dòng cuối | |
| `fb-06-nhat-ky` | 5/1/2027 20:00 | 14, 14 | Nốt ruồi về đúng bên | Hoa văn bát khác nhau giữa hai khung |
| `fb-07-hoi-la-bai` | 7/1/2027 20:00 | 10, 10, 14 | Đổi sang phòng ngủ, hỏi chuyện đơn nghỉ phép | Câu hỏi của lá The Sun lấy từ app, nghe hơi giống dịch |

Bốn bài ở mca là số 26, 24, 25, 27 (theo thứ tự bảng); Owner duyệt 30/12/2026, trạng thái đã hẹn. Sau vòng chấm cuối, `fb-07` còn sửa chữ "nghỉ phép", cỡ chữ câu hỏi, nhịp cuối phim và lời đăng; chưa chấm lại. Tranh trong `lot-2/` do Codex vẽ, chữ và lá bài ghép bằng mã; tai nghe ở cảnh cuối `fb-07` vẽ bằng mã.

Ngày 30/12/2026 đã xem trên Trang: `fb-01` và `fb-02` lên đúng giờ, nhưng mca vẫn ghi `scheduled`. Nghi do mca hỏi trường `is_published` trên mã ảnh và mã video rồi bỏ qua lỗi (`src/connectors/facebook/publish.ts`, `src/marketing/publish-due.ts` của repo mca); chưa thử trực tiếp. Tới khi sửa, xem Trang để biết bài đã lên chưa.

## Ảnh đại diện và ảnh bìa Trang Facebook (30/12/2026, Owner duyệt, đã đặt lên Trang)

`facebook-page/avatar.png` (1024x1024, biểu tượng ngà trên nền teal từ `app-icon-teal-1024.png`) và `facebook-page/cover.png` (1640x720). Dựng lại: `python -X utf8 docs/design/marketing-characters/facebook-page/dung-page.py <thư mục repo>`. Cảnh nền `canh-binh-minh.png` do AI vẽ theo nhân vật đã duyệt; chữ do máy đặt, lấy từ `identity` trong brand-data. `xem-thu.png` mô phỏng khung máy tính và điện thoại. Trên Trang thật (máy tính) khung mặc định cắt đáy cốc nên đã kéo ảnh lên sát mép dưới; chưa xem trên điện thoại.
