# Phân tích UX — sửa Bản đồ số sau khi thử trên máy (24/12/2026)

- Hồ sơ: `docs/feature-plans/numerology-post-device-fixes-design-2026-12-24.json`.
- Màn hình: Bản đồ số › tab Bạn khi đã có báo cáo; Nhật ký › ô viết mở từ báo cáo.
- Bản vẽ: canvas thiết kế chính, trang `num-fix-2026-12-24` (nháp, chờ Owner duyệt). Trang cũ `num-shortcut-2026-12-22` giữ nguyên.
- Bằng chứng: thử trên một máy Android 13 (bản QA, 24/12). Năm điểm dưới đây là điều đã thấy trên máy; cách sửa là đề xuất, chưa dựng.

## Tác động hệ thống

- Vào/ra: thêm một đường về (ô viết → đúng phần của báo cáo): nút trên ô viết, «Quay lại», Back Android, và sau khi lưu.
- Dữ liệu: không thêm dữ liệu gửi đi, không đổi nơi lưu. App chỉ nhớ trong phiên «đang đọc phần nào, phần nào đang mở».
- Admin, máy chủ, prompt, Premium, thông báo: không.
- Chia sẻ: bỏ nút «Chia sẻ thẻ» ở cuối trang khi có báo cáo; nút Chia sẻ ở đầu trang và thẻ số chủ đạo giữ nguyên.
- Trợ năng: chip được chọn phải đọc ra được; lưới số có nhãn đọc; không chỉ dựa vào màu (ô trống nét đứt).

## Người dùng muốn gì

«Khi tôi đọc báo cáo của mình buổi tối, tôi muốn đọc thoải mái, không thấy lại điều vừa đọc, và ghi vài dòng mà không mất chỗ.» Sẽ bỏ dở nếu gặp khối chữ dài hoặc lạc đường sau khi viết.

## Năm điểm và cách sửa

| # | Thấy trên máy | Đề xuất | Cách khác đã cân nhắc |
|---|---|---|---|
| 1 | Dưới báo cáo lặp: Cách tính, Điểm mạnh/Điều để ý, Chia sẻ thẻ, câu hỏi | Bỏ các khối lặp; gom các con số còn lại vào «Các con số khác của bạn» (đóng sẵn) | Giữ nguyên nhưng đổi chỗ: trang vẫn dài |
| 2 | Phần 1 là một khối chữ; phần 3 nói «đường trống» mà chỉ có ba ô | App ngắt đoạn mỗi 2 câu khi AI trả một khối dài; lưới 3×3 | Sửa prompt: thuộc lô nội dung, cần deploy |
| 3 | Back sau «Viết vào Nhật ký» về Nhật ký rồi Hôm nay | Mọi đường về đưa lại đúng phần; lưu xong tự về, có «Xem» | Ở lại Nhật ký và hiện nút về: thêm một lần chạm |
| 4 | Phần 5–7 không chip nào sáng rõ | Chip sáng theo phần đang cuộn và hàng chip tự trượt | Bỏ chip dính: mất đường nhảy nhanh |
| 5 | Nút Oracle che chữ và nút | Ẩn nút nổi khi trang đang có báo cáo | Chỉ ẩn khi cuộn xuống: khó đoán hơn |

Điều kiện áp dụng điểm 1 và 5: chỉ khi báo cáo khớp các con số hiện tại. Chưa có báo cáo hoặc báo cáo cũ: giữ như đang chạy.

## Trạng thái

- Chưa có báo cáo, khách chưa đăng nhập, đang tạo, lỗi tạo: không đổi.
- Báo cáo cũ (đổi ngày sinh/họ tên): không đổi bố cục dưới báo cáo; phần 3 không vẽ lưới (như nay không vẽ ba ô).
- Lưu Nhật ký lỗi: ở lại ô viết, chữ còn nguyên, chưa rời đi.
- Đã có bản nháp Nhật ký khác: giữ hành vi hiện tại của ô viết (không đổi trong lô này).
- Chữ 150%, máy 360 dp, bản sáng: có trong bản vẽ; chưa thử trên máy.

## Mua hàng và chia sẻ

Không đổi lời mời trả phí, giá hay thẻ chia sẻ. Không đếm ngược, không ép.

## Chưa kiểm chứng

Cuộn, chip tự theo, Back, TalkBack, chữ lớn trên máy thật; người dùng thật có tìm thấy «Các con số khác» không.
