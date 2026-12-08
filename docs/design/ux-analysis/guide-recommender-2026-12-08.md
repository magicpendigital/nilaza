# UX analysis: Gợi ý Người dẫn và Hội đồng trong trò chuyện (08/12/2026)

Trang `guide-fit-2026-12-08` trên canvas Nilaza Tarot & Chiêm tinh (nháp, chưa Owner duyệt). Thiết kế đầy đủ: `docs/design/guide-recommender/GUIDE_RECOMMENDER_DESIGN_2026-12-08.vi.md`. Mọi con số là **giả thuyết chưa đo**; người dùng ở đây là **người dùng giả định**, chưa kiểm với người thật.

## 1. Mục tiêu và người dùng
- Người dùng: người đang trò chuyện với một Người dẫn mà chủ đề họ vừa kể có thể hợp hơn với Người dẫn khác, hoặc nhiều mặt đến mức vài góc nhìn sẽ giúp ích hơn. Họ thường **đã chọn Người dẫn theo tên hoặc thói quen**, chưa chắc biết ai hợp chuyện nào.
- Việc cần làm: nhận **một gợi ý đúng lúc, nhẹ, không phán xét**, và **tự quyết** (sang, ở lại, hoặc không bao giờ muốn thấy kiểu này).
- Việc phải tránh: cảm giác «Người dẫn mình chọn bị chê», bị đẩy mua, bị gợi ý lúc đang rối nặng, bị lặp lại sau khi đã từ chối, hứa điều không giữ được khi hết năng lượng.

## 2. Quy tắc Owner (05–07/12/2026) đã tuân thủ
Hết năng lượng thì mọi lượt AI tạm dừng (chip không hiện, không hứa «Người dẫn miễn phí»); không dụ dỗ (không đếm ngược, không giảm giá giả, không số Nil); khủng hoảng chỉ 115 và không bao giờ bị thay bằng gợi ý; nhãn AI tối thiểu, lời dài sau ⓘ; «Minh Tâm» chỉ là chỗ giữ chỗ.

## 3. Khám phá và phản hồi
- **Khám phá:** một dòng ngay dưới câu trả lời, nơi mắt đã dừng; không chiếm chỗ cố định, không biểu ngữ, không thông báo đẩy.
- **Hai nút ngang cấp** (không làm mờ nút từ chối): «Mở cuộc trò chuyện mới» / «Ở lại đây». ⓘ mở giải thích và công tắc tắt.
- **Phản hồi:** chạm «Ở lại đây» → chip biến mất, **không thông báo, không xác nhận**; chạm «Mở cuộc trò chuyện mới» → phòng mới có lời chào của Người dẫn đích và **tin vừa rồi điền sẵn, chưa gửi**, quay lại cuộc cũ được.
- **Nhớ:** từ chối được nhớ trên máy để không lặp lại (cùng đích + chủ đề 30 ngày; 2 lần từ chối trong 30 ngày → nghỉ 30 ngày; tắt hẳn bằng ⓘ hoặc Cài đặt).

## 4. Tâm lý mua (Hội đồng là quyền lợi Premium)
- **Với Premium:** chip chỉ dẫn tới màn tạo Hội đồng đã chọn sẵn; không tốn lượt đến khi người dùng bấm bắt đầu.
- **Với Free (nếu Owner đồng ý, câu hỏi 2):** tối đa một lần mỗi 30 ngày, chỉ khi mọi chốt chặn qua; chip nói thẳng «quyền lợi của Premium»; nút chỉ mở **tờ thông tin**; nút mua nằm riêng trong tờ, cùng cỡ «Để sau»; không số Nil, không đếm ngược, không giảm giá giả, không «chỉ hôm nay», không «bạn sẽ bỏ lỡ», không tự bật màn mua; khi hết năng lượng thì không hiện.
- Không đo hay tối ưu theo hướng thúc mua: chỉ báo cáo tỉ lệ hiện/bấm/từ chối/tắt để **siết** chứ không để **tăng** tần suất.

## 5. Trạng thái có trong prototype
Chip Người dẫn (tối, sáng, 360, 412); sau «Ở lại đây»; sau «Mở cuộc trò chuyện mới» (phòng mới, tin điền sẵn); chip Hội đồng cho Premium; màn tạo Hội đồng chọn sẵn; chip và tờ thông tin cho Free; tờ ⓘ; công tắc Cài đặt bật/tắt; các màn **không có chip** (khủng hoảng, hết năng lượng, căng thẳng nặng, đã từ chối); bảng Admin (GR3); chữ 150%.

## 6. Hành vi tuyệt đối
- Không chip trong cùng lượt hoặc 24 giờ sau một phản hồi an toàn; khung 115 đứng một mình.
- Không chip khi ví hết hoặc không đủ cho tin tiếp; chip không bao giờ nói về số dư.
- Không chip khi đã có thẻ hệ thống khác trên màn; không chip ở Oracle và phòng Hội đồng.
- Chip không phải giọng Người dẫn; Người dẫn hiện tại **không** bị chê.

## 7. Còn mở / chưa kiểm chứng
- Chất lượng bộ chấm (đúng/sai gợi ý) và ngưỡng chưa đo; cần mẻ thử trên dữ liệu thử.
- Chữ chưa qua người thật; đã qua `nilaza-content-review` (xem bản ghi) và hội đồng khách hàng giả định.
- Chưa thử trên điện thoại: 360/412 px, chữ 150%/200%, TalkBack, phím Back.
- Dòng ⓘ «không lưu thêm» chỉ giữ nếu máy chủ đúng như vậy.
- Phụ thuộc lô ví/sự kiện, Người dẫn v2, ngữ cảnh chat 3 tin chưa vào `main`.
- Quyền riêng tư: bộ chấm Gemini Decision 1 là bên nhận dữ liệu mới (cần Owner duyệt riêng).

## Cập nhật sau quyết định của Owner (08/12/2026)

- Mở phòng mới mặc định **điền sẵn** tin vừa rồi cho mọi chủ đề, có hàng chọn «Điền sẵn tin nhắn vừa rồi» (≥ 44 px) ngay trên ô nhập; chủ đề nhạy cảm không còn phòng trống mặc định. Rủi ro: người ngồi cạnh thấy tin riêng tư; cần chạy lại nhóm khách hàng.
- Tài khoản Free thấy chip hội đồng với nhãn khóa/Premium cùng kiểu người dẫn bị khóa; chip vẫn không có câu bán hàng. Chip trong chat chỉ gợi ý người dẫn mở được; khu vực khác (danh sách, khám phá) được gợi ý cả người dẫn bị khóa nếu hợp.
- Hội đồng luôn tốn Nil: dòng «Sẽ dùng tối đa {N} Nil» ở màn tạo cho mọi người dùng.
- Danh từ chung «người dẫn», «hội đồng» viết thường giữa câu, khớp ChatHub và Paywall; hoa ở đầu câu, nút, tiêu đề và trước tên riêng.
