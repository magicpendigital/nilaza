# UX analysis — Lô 1b: đặt tên cho màu trung tính (03/12/2026)

Phạm vi: thay các chuỗi màu hex lặp lại trong mã màn hình bằng token trong `apps/mobile/src/theme.ts`, **cùng giá trị cũ, không đổi hình ảnh**. Không đổi bố cục, chữ, luồng, dữ liệu. Lý do miễn cổng thiết kế: chỉ là đặt tên; Owner đã duyệt bảng màu duy nhất ngày 03/12/2026 (xem [palette-lot1-2026-12-03.md](palette-lot1-2026-12-03.md)).

## 1. Đổi gì

| Màu cũ | Token | Số chỗ (xấp xỉ) | Vai trò |
|---|---|---|---|
| `#E9E2D6` | `colors.textBody` | 57 | chữ nội dung trên nền tối |
| `#D8D0C4` | `colors.textMid` | 4 | chữ tên/giá trị phụ |
| `#B8B0A4` | `colors.textSoft` | 74 | chữ phụ, biểu tượng mũi tên |
| `#8F877C` | `colors.textFaint` | 43 | ghi chú nhỏ |
| `#6E675F` | `colors.textDim` | 6 | viền/ chữ gợi ý mờ |
| `#1F1C1E` | `colors.cardDark` | 64 | nền thẻ tối |
| `#C9282D` | `colors.crimson` | 6 | huy hiệu đỏ |
| `#F8D34A` | `colors.starYellow` | 4 | sao đánh dấu ngôn ngữ |
| `#102222` | `colors.tealDeep` | 4 | nền xanh sâu trong bản đồ sao |
| `#F7F1E6`, `#C9A45C`, `#151416`, `#C9828D`, `#0E5A5A`, `#A8A3A0` | `ivory`, `gold`, `charcoal`, `rose`, `teal`, `moon` | còn lại | token đã có, cùng giá trị |

## 2. Không đổi

Các màu dùng một hai lần (khoảng 70 chuỗi), `#000` của bóng đổ, các màu trong chuỗi `rgba(...)`, màu trong SVG viết thành chuỗi dài, thẻ chia sẻ. ThemeProvider và bản sáng cần chuyển style tĩnh sang style theo chủ đề; việc đó thuộc lô 7 (bản sáng), không gộp vào lô đặt tên này.

## 3. Rủi ro và cách kiểm

- Hình ảnh không đổi theo cấu trúc (giá trị token = giá trị cũ). Kiểm bằng tsc, 1321 bài Jest; **chưa chụp ảnh trước/sau, chưa xem trên máy**.
- Rủi ro thấp: nhập sai đường dẫn theme (tsc bắt được) hoặc vòng import (theme.ts không import gì).
