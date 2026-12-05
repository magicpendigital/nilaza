# Nilaza Premium: nội dung "Quyền lợi" cho gói đăng ký trên Google Play (nháp 05/12/2026)

Trạng thái: **nháp chờ Owner duyệt**, chưa nhập vào Play Console. Gói `nilaza_premium` (base plan `monthly` 99.000 ₫, `annual` 799.000 ₫) vẫn ở trạng thái **Draft**.

## 1. Quy định của Play (cần xác nhận lại trên màn hình khi nhập)

Mục **Quyền lợi (Benefits)** của gói đăng ký hiển thị cho người mua trên Google Play. Theo hiểu biết hiện tại: tối đa **4 dòng**, mỗi dòng tối đa **40 ký tự**. Tôi chưa mở lại trang trợ giúp Play trong phiên này; khi nhập, ô nhập sẽ báo nếu vượt giới hạn. Mỗi dòng phải mô tả đúng điều người dùng nhận được, không hứa điều chưa có.

## 2. Đề xuất bốn dòng

| # | Tiếng Việt | Ký tự | English | Ký tự |
|---|---|---|---|---|
| 1 | Nhiều lượt diễn giải AI mỗi tháng | 33 | More AI readings every month | 28 |
| 2 | Phân tích sâu Tarot và Chiêm tinh | 33 | Deeper Tarot and Astrology reports | 34 |
| 3 | Hội đồng nhiều góc nhìn | 23 | Council of several perspectives | 31 |
| 4 | Bộ bài và người dẫn Premium | 27 | Premium decks and guides | 24 |

Ngôn ngữ chính của listing là tiếng Việt; thêm bản tiếng Anh nếu Play Console cho thêm ngôn ngữ cho phần này.

## 3. Cơ sở của từng dòng (đối chiếu tài liệu, không phải đối chiếu app đang chạy)

Nguồn: `docs/NIL_STRATEGY_V2_2026-12-03.vi.md` (Owner đồng ý 03/12), danh sách `premiumBenefits` trong `apps/mobile/App.tsx`, và `docs/release/PLAY_STORE_LISTING_2026-11-27.vi.md`.

| Dòng | Có trong tài liệu | App đã làm xong chưa |
|---|---|---|
| 1. Nhiều lượt diễn giải AI | Chiến lược Nil v2: Premium có bể Nil theo chu kỳ lớn hơn Free; listing nháp đã ghi "thêm lượt diễn giải AI" | Bể Nil và hàm trừ Nil **chưa làm** (chờ Nil P2, đo chi phí thật). Hiện app chỉ có hạn mức lượt/ngày cũ |
| 2. Phân tích sâu Tarot và Chiêm tinh | Phân tích sâu cần Premium (chiến lược Nil v2, mục Nil dùng cho); danh sách app có "Reading tarot sâu hơn", "Báo cáo chiêm tinh nâng cao" | Một phần: báo cáo AI có sẵn nhưng chưa khóa theo Premium thật |
| 3. Hội đồng nhiều góc nhìn | Chiến lược Nil v2: Hội đồng dùng Nil, thuộc mục trả phí | Hội đồng chạy một phòng; **chưa khóa theo Premium**, hội đồng riêng nhiều phòng chưa có |
| 4. Bộ bài và người dẫn Premium | Chiến lược Nil v2: bộ bài Premium chỉ rút được khi có Premium (khóa ở máy chủ); danh sách app có "Premium guides" | Khóa phía máy chủ **chưa xác nhận** |

**Đã bỏ khỏi đề xuất:** "Toàn bộ lịch sử Nhật ký" (có trong danh sách app nhưng không có trong chiến lược Nil v2 và chưa có quyết định giữ lịch sử cho Premium) và "Nhiều lượt chat người dẫn hơn" (gộp vào dòng 1 vì dùng chung một bể Nil).

## 4. Điều kiện trước khi kích hoạt (quan trọng)

Quyền lợi trên Play là lời hứa với người trả tiền. **Không kích hoạt base plan** cho tới khi:

1. Mỗi dòng ở mục 2 đúng với bản app đã phát hành (đặc biệt dòng 1 phụ thuộc Nil P2, dòng 3 và 4 phụ thuộc khóa Premium ở máy chủ). Nếu chưa kịp, rút dòng đó hoặc đổi sang câu chung hơn ("thêm lượt diễn giải AI và các tính năng nâng cao", như listing nháp).
2. Bản dựng có billing đã thử mua và khôi phục bằng tài khoản license tester.
3. RevenueCat đã nối đúng sản phẩm và quyền `premium` (xem `REVENUECAT_CONNECT_2026-12-05.vi.md`).
4. Owner duyệt từng dòng chữ; chữ mới qua `nilaza-content-review` (ngôn ngữ, an toàn, nguồn) vì là cam kết thương mại: không dự đoán, không hứa kết quả, không câu kiểu "chính xác hơn".

## 5. Cách nhập (Owner tự làm hoặc nhờ làm trên Chrome sau khi duyệt)

1. Play Console → ứng dụng Nilaza → **Kiếm tiền (Monetize)** → **Sản phẩm → Gói đăng ký (Subscriptions)** → `nilaza_premium`.
2. Mở phần **Quyền lợi (Benefits)** của gói, thêm từng dòng ở mục 2 (vi), lưu.
3. Không bấm **Kích hoạt (Activate)** ở các base plan.

## 6. Chưa kiểm chứng

- Giới hạn 4 dòng và 40 ký tự: theo trí nhớ, chưa đối chiếu lại trên Play Console hay trang trợ giúp.
- Chữ chưa qua `nilaza-content-review`, không có chuyên gia người.
- Mức độ khớp giữa lời hứa và app đã phát hành: chỉ đối chiếu tài liệu, chưa chạy app.
