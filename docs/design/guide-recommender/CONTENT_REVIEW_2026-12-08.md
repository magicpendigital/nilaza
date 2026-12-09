# Rà nội dung: câu chữ «Gợi ý Người dẫn và Hội đồng» (08/12/2026)

Bản ghi máy đọc được: `docs/content-reviews/guide-recommender-copy-2026-12-08.json`. Nguồn câu chữ: `docs/design/guide-recommender/copy-drafts.json` (26 dòng, vi + en). Quy trình `nilaza-content-review`: ba reviewer độc lập (ngôn ngữ, an toàn và đạo đức, tâm lý), mỗi người chỉ nhận brief của mình và các dòng chữ; tác giả bản nháp (phiên này) không tự chấm.

## Các vòng
| Vòng | Kết quả | Đã làm |
|---|---|---|
| 1 (25 dòng) | Ngôn ngữ 11 REVISE, an toàn 9, tâm lý 8 | Viết lại lời gợi ý thành phỏng đoán có điều kiện («có vẻ», «nếu bạn muốn»); nút chính thành «Mở cuộc trò chuyện mới»; thêm biến thể không nêu chủ đề (GF-26) cho chủ đề nhạy cảm; tám chủ đề đổi thành cụm danh từ trung tính; bỏ lời hứa «không lưu thêm»; nút tắt nêu đúng phạm vi |
| 2 (26 dòng) | Tâm lý 26 PASS; an toàn 1 REVISE (GF-09); ngôn ngữ 5 REVISE (GF-02, 07, 09, 12, 22) | Áp các sửa; thêm quy tắc chủ đề đặc biệt (bạo hành/kiểm soát, đau buồn, tiền bạc/sức khỏe → không chip Hội đồng); dẫn tới «Điều khoản & Quyền riêng tư» thật của app; «Để sau» = «Later» như phần còn lại của app |
| 3 (6 dòng đã sửa) | An toàn 6 PASS; ngôn ngữ 5 PASS + 1 REVISE (GF-09) | GF-09 sửa riêng một chữ («để đọc», câu cuối bớt lặp «được») theo đúng đề nghị của reviewer; **chưa chạy lại** |

## Điều còn mở (không phải lỗi chữ, cần Owner hoặc lúc làm mã)
1. **GF-09 phải khớp Chính sách quyền riêng tư và hành vi máy chủ thật** trước khi phát hành; chính sách cần nói rõ vài tin nhắn gần nhất được gửi cho AI để gợi ý Người dẫn.
2. **Viết hoa** «Người dẫn», «Hội đồng» giữa câu: bản nháp viết hoa; app hiện viết thường («người dẫn»). Owner chọn một quy tắc.
3. «**Người dẫn Chuyện tình cảm**» đọc gượng vì tên hiển thị của Người dẫn là một chủ đề (tên ngắn trong `persona-short-names.json`); cân nhắc bỏ tiền tố «Người dẫn» khi tên là chủ đề, hoặc đổi tên hiển thị (quyết định thuộc lô danh sách Người dẫn v2).
4. Độ dài: GF-02 với chủ đề dài nhất khoảng 150–165 ký tự; kiểm trên 360 dp, chữ 150%.
5. Cổng nhạy cảm phải dựa trên **mã chủ đề** do máy chủ gán, không dựa vào chữ hiển thị; cần kiểm thử tự động cho ba cổng (chủ đề nhạy cảm → GF-26; Hội đồng cho Free chỉ ở chủ đề không nhạy cảm, tối đa 1 lần/30 ngày; không hiện khi khủng hoảng, căng thẳng nặng, hết năng lượng).
6. Chưa có người thật hay chuyên gia con người đọc; reviewer là mô hình AI.

## Vòng 5 (sau nhóm khách hàng giả định, 08/12)

- Phạm vi: GF-09, 13, 14, 15 đổi và GF-27…GF-39 mới (17 mục). Người rà: **một** sub-agent AI gộp ba vai ngôn ngữ, an toàn phản chiếu, trung thực quyền riêng tư (không phải ba người, không phải chuyên gia người).
- Kết quả: 9 PASS, 8 REVISE, 0 BLOCK. Tám mục REVISE đã được viết lại đúng gợi ý (copy-drafts vòng 6) nhưng **chưa rà lại**.
- Việc cần Owner/build: thông báo trước lần đọc đầu hoặc opt-in (câu hỏi 7); Premium đã gồm Nil của Hội đồng hay không (câu hỏi 11); {N} và «tin nhắn của bạn» phải khớp thứ thật sự gửi đi; mã và kiểm thử bảo đảm không chip khi khủng hoảng; liên kết dữ liệu một đích; nút mua mở màn gói đầy đủ; ví dụ Hội đồng là lời Nilaza viết, không phải trích dẫn.
- Chưa kiểm chứng: không có chuyên gia người; chưa có người bản ngữ đọc bản en; tên Người dẫn trong ví dụ chưa đối chiếu roster thật.
