# Phân tích nhãn «giọng» và «Nghe thử giọng» (Người dẫn v4) — 13/12/2026

Trạng thái: **đề xuất, chờ Owner chọn.** Chưa đổi chữ nào trong app. Nguồn: hội đồng 5 khách giả định (`docs/customer-reviews/persona-roster-pr2c-2026-12-12.md`, mục M-5), đây là giả định, không phải khách thật.

## Điều khách nói
Bốn trên năm chân dung (Gen Z, cảm xúc, người chia sẻ, người tìm trí tuệ) cùng vướng hai chỗ:
1. Dòng 1 của thẻ: «MỤC ĐÍCH · GIỌNG CỔ ĐIỂN», «TÌNH CẢM · GIỌNG ẤM». Chữ «giọng» bị đọc là *giọng nói thật*, và «giọng cổ điển / giọng thẳng / giọng ấm» không nói rõ khác nhau ra sao.
2. Tiêu đề mục «Nghe thử giọng» ở trang chi tiết. «Nghe» gợi âm thanh; thực tế chỉ là một câu mẫu bằng chữ. Một khách (Gen Z) còn bấm thử vì tưởng có tiếng, thấy không có gì và nghĩ app bị đơ (đây là phản ứng giả định).

## Chữ hiện tại và nơi nằm
| Chữ | Nơi nằm | Nguồn |
|---|---|---|
| «Giọng ấm / Giọng thẳng / Giọng cổ điển» | `persona-roster-v4.json` (6 người mới), `persona-roster-v4-classics.json` (7 người cổ điển), hiện trên thẻ và trang chi tiết | Bản vẽ Hub/Detail đã duyệt |
| «Nghe thử giọng» / «Hear the voice» | `GuideDetail.tsx` dòng 104 | Bản vẽ Detail đã duyệt |

Vì cả hai là chữ trên bản vẽ Owner đã duyệt, phiên PR2c không tự đổi.

## Phương án
**A. Giữ nguyên, thêm một dòng giải thích.** Dưới «Nghe thử giọng» thêm «Một câu mẫu cho thấy cách người dẫn nói chuyện.» Ít đụng nhất, nhưng không bỏ được chữ «nghe».

**B. Đổi tiêu đề mục (khuyến nghị).** «Nghe thử giọng» → «Mẫu câu trả lời» (EN: «A sample reply»). Giữ nguyên «Câu mẫu do Nilaza viết» bên dưới. Lý do: khớp đúng với thứ khách nhận được (chữ, không phải tiếng), và đã có sẵn câu «Câu mẫu…» nên cách gọi nhất quán. Không đổi bố cục, chỉ một dòng chữ ở một chỗ.

**C. Đổi nhãn trên thẻ.** «Giọng ấm / thẳng / cổ điển» → «Nói ấm áp / Nói thẳng / Lối nói cổ điển». Bỏ chữ «giọng» mà vẫn giữ ba nhóm. Tốn hơn: phải sửa 13 mục dữ liệu, test, và tiếng Anh («Warm voice» → «Warm tone» là đủ rõ nên EN gần như không đổi). Lợi ích: sửa được chỗ vướng thứ nhất.

**D. Kết hợp B + C** rồi chạy lại hội đồng trên bản dựng; nếu vẫn thấy «cổ điển» khó hiểu thì thêm câu giải thích ba lối nói ngay trong bảng ⓘ hoặc khi chạm nhãn.

## Khuyến nghị
**B trước (một dòng, rủi ro thấp), và C nếu Owner đồng ý**, vì cả hai chỉ đổi chữ, không đổi bố cục đã duyệt. Cần Owner duyệt chữ mới (vì nằm trên bản vẽ đã duyệt), sau đó cập nhật bảng Hub/Detail trên canvas cho khớp (quy tắc đồng bộ canvas–registry–hợp đồng màn hình).

## Chưa kiểm chứng
Chưa thử cách gọi nào trên người dùng thật; mọi nhận định là của hội đồng giả định. Cần thử với người dùng thật ở closed test.
