# Admin vòng 4: tab «Bộ chọn hạng» (giai đoạn quan sát): phân tích UX và rà tác động (15/12/2026)

Trạng thái: **Owner duyệt bản vẽ 16/12/2026 («Duyệt bản vẽ»).** Chỉ duyệt thiết kế: chưa có mã giao diện, SQL hay deploy; mã 1a, SQL và deploy cần duyệt riêng. Mọi số trên bản vẽ là số mẫu. Bảng khách hàng chỉ là giả định tổng hợp, không phải nghiên cứu người dùng thật.

Quy trình: `nilaza-ux-design-gate` (rà tác động, tra sổ đăng ký, phân tích UX, bản vẽ trên canvas, bảng khách hàng, Owner duyệt) rồi mới đến mã. Đề xuất gốc: `docs/proposals/PERSONA_TIER_ROUTER_OBSERVE_2026-12-15.vi.md` (PR #207), Owner chọn «Làm 1a trước» ngày 15/12/2026.

## 0. Phạm vi

Một tab mới trong AI Studio, đứng cạnh «Hạng model người dẫn». **Chỉ 1a**: ghi nhãn luật nội bộ cho một phần tin nhắn, không đổi câu trả lời, không gửi gì ra ngoài, không lưu nội dung tin. Nút Gemini Decision (1b) được vẽ ở trạng thái **khóa**, kèm điều kiện mở; việc mở khóa là một lô thiết kế và duyệt riêng.

Tra sổ đăng ký (`docs/design/ARTIFACT_REGISTRY.json`): chưa có bảng nào phủ màn này. Có `admin-v1`, `admin-v2`, `admin-v3` (Owner duyệt): khung chung, Người dẫn có cột «Hạng model», Hạng model người dẫn đã có trong `persona-model-tiers.js` nhưng **chưa có bản vẽ riêng**. Vì vậy thêm trang mới **Admin vòng 4 (15/12)** vào canvas «Nilaza — Thiết kế lại Tarot & Astrology», không sửa hay xóa bảng cũ.

## 1. Rà tác động hệ thống

| Hạng mục | Tác động |
|---|---|
| Lối vào và lối ra | AI Studio, tab mới «Bộ chọn hạng · mới» sau «Hạng model người dẫn». Không có lối vào từ app của khách. |
| Dữ liệu đọc | Số đo tổng hợp từ `usage_events` (nhãn luật, hạng áp dụng, người dẫn, thời điểm). Không đọc nội dung tin. |
| Dữ liệu ghi (mã sau này) | Cấu hình bật/tắt và tỷ lệ lấy mẫu (chỗ lưu chưa chọn: có thể cần migration, cần Owner duyệt riêng). Sự kiện ghi nhãn vào `usage_events`. |
| Quyền | Xem kết quả: `ai.read`. Lưu nháp: `ai.manage` hoặc `ai.read` kèm `content.draft`. Phát hành: `ai.manage` (Owner), ghi chú 10–500 ký tự, giống trang Hạng model người dẫn. |
| Quyền riêng tư (đường đỏ) | Không hiện, không ghi, không xuất nội dung tin nhắn. Nhóm dưới 10 tin bị ẩn. Tin dính tín hiệu khủng hoảng không bao giờ được ghi nhãn. |
| Chia sẻ, Premium, thông báo | Không có. Không đổi hạng nào của người dùng nên không đổi quyền lợi gói. |
| Trợ năng | Công tắc dùng `role="switch"`, ô chọn dùng nhãn thật; bảng có tiêu đề cột; chữ 150–200% xuống dòng trong khung. Chưa thử TalkBack. |
| Liên quan | Hạng model người dẫn (cùng AI Studio), Người dẫn (cột Hạng model), Nhật ký AI. |

## 2. Người dùng và việc cần làm

- **Người dùng màn:** Owner, và biên tập viên có quyền xem. Không phải khách.
- **Việc cần làm (JTBD):** «Cho tôi biết tin nhắn nào *đáng* trả lời sâu hơn hạng hiện tại, trước khi tôi bỏ tiền để chuyển hạng hay gửi tin sang bên thứ ba.»
- **Trạng thái cảm xúc khi vào:** thận trọng; Owner đã nói không rành kỹ thuật, nên chữ phải là lời thường, mỗi con số phải kèm «nghĩa là gì».
- **Hành vi:** quét bảng tổng hợp, tìm chỗ «khác hạng», rồi quyết định bật hay tắt. Không đọc đoạn dài.

## 3. Quyết định thiết kế

1. **Công tắc mặc định Tắt;** trạng thái «đang chạy» và «bản nháp» luôn hiện cạnh nhau để không nhầm bản nháp với bản đang chạy.
2. **Hai dòng cam kết cố định** ngay trong thẻ cài đặt: «Không đổi câu trả lời nào» và «Nhãn không chứa nội dung tin nhắn». Dòng «Tin chạm tín hiệu khủng hoảng không bao giờ được ghi nhãn» đứng riêng.
3. **Kết quả có nhãn «Số mẫu»** trên mọi con số vẽ tay; khi có mã thì thay bằng «Live».
4. **Bảng «khác hạng» không kết luận:** có khung «Chưa kết luận gì» nói rằng độ đúng đo riêng trên bộ câu có nhãn.
5. **1b hiện nhưng khóa,** kèm bốn điều kiện đọc được. Lý do: Owner thấy được bước sau mà không thể bật nhầm.
6. **Không có biểu đồ nặng:** bốn ô số và một bảng; đủ cho giai đoạn này.

## 4. Khả năng khám phá nội dung

Mỗi thẻ có một câu «để làm gì» ngay dưới tiêu đề. Từ kết quả không có nút «xem tin». Lối đi tiếp: dòng «Khác hạng» dẫn tới tab «Hạng model người dẫn» (nơi đổi hạng thật), không đổi hạng ngay tại đây.

## 5. Phản hồi cho thao tác

Lưu nháp: thanh phát hành đổi chip «Nháp chưa phát hành». Phát hành: hộp thoại ghi chú, hiệu lực trong khoảng 1 phút (đúng như trang Hạng model người dẫn). Lỗi đọc: chip «Lỗi», nút «Thử lại», và nói rõ **công tắc tắt vẫn hoạt động**.

## 6. Tâm lý mua và chia sẻ

Không bán hàng, không giá, không đếm ngược. Hệ quả hướng khách: khách không thấy gì thay đổi; nếu sau này có «chỉ nâng hạng», phải có thiết kế riêng cho nơi khách biết (nếu cần) và không bao giờ hạ hạng người đã trả tiền cho người dẫn sâu.

## 7. Danh sách trạng thái đã vẽ

S1 Tắt · S2 Chưa có dữ liệu · S3 Đang tải · S4 Lỗi đọc · S5 Vai chỉ xem · S6 Hộp phát hành · S7 Dưới ngưỡng ẩn danh · S8 Gemini chưa được duyệt · S9 Chữ dài · P Điện thoại 390px.

## 8. Chưa kiểm chứng

Chưa có mã; chưa thử chữ 150–200%, TalkBack hay màn hình hẹp trên thiết bị thật; chưa biết có cần migration cho chỗ lưu cấu hình; tab thứ ba trong AI Studio có làm menu rối không; mọi số là mẫu.

## 9. Thay đổi sau bảng khách hàng (15/12)

Đổi «ghi nhãn tin / cần sâu / nhẹ hơn» thành «đo hình thức câu hỏi / cần kỹ hơn»; tách hai chiều lệch thành hai cột; thêm câu nháp cho chính sách riêng tư; thêm nhãn «DỮ LIỆU MẪU»; thêm điều kiện mở khóa 1b: báo trước người dùng trong app và có lựa chọn (cần thiết kế riêng phía khách). Chi tiết: `docs/customer-reviews/persona-tier-router-observe-2026-12-15.md`.

## 10. Câu hỏi còn mở cho Owner

- Có công bố cam kết «chỉ nâng, không hạ; gói Premium không bao giờ nhận hạng thấp hơn gói Free» không (chưa vẽ vì là quyết định của Owner).
- Cột «Khác hạng» của khung điện thoại còn gộp hai chiều: sửa khi dựng.
