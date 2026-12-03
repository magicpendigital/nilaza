# UX analysis — Lô 1a: gom bảng màu và bo góc thẻ (03/12/2026)

Template: skills/nilaza-ux-design-gate/references/ux-analysis-template.md. Phạm vi: chỉ đổi giá trị màu và bán kính bo góc trong mã app cho khớp Design System ([artifact](https://claude.ai/artifact/7Y2T8XXnCQ391J5C231Ccb)) theo quyết định của Owner ngày 03/12/2026. **Không đổi bố cục, chữ, thứ tự, luồng, dữ liệu.** ThemeProvider và bản sáng là lô 1b/7, không nằm ở đây.

## 1. Quyết định gốc

Owner 03/12/2026: "bảng màu duy nhất": `#9FD3CF` thành token teal-on-dark; hổ phách `#E3B583` về vàng; hồng nhạt `#E7B7BE` về rose; thẻ và khung bo 8px; nút, chip, điều khiển tròn giữ dạng viên thuốc.

## 2. Đổi gì (trước/sau)

| Màu | Trước | Sau (token) | Số chỗ đổi | Thay đổi nhìn thấy |
|---|---|---|---|---|
| Teal trên nền tối | `#9FD3CF` rải trong file màn hình | `colors.tealOnDark` = `#9FD3CF` | nhiều | Không: cùng giá trị, chỉ có tên |
| Hổ phách | `#E3B583` | `colors.gold` = `#C9A45C` | nhiều | Có: ngả vàng sẫm hơn, bớt cam |
| Hồng nhạt | `#E7B7BE` | `colors.rose` = `#C9828D` | nhiều | Có: đậm hơn, bớt phấn |

## 3. Độ tương phản (tính bằng công thức WCAG, chữ trên nền, **chưa đo trên máy**)

| Màu chữ | Trên `surface` #151416 | Trên thẻ #1E1C20 | Mức chữ thường (≥4,5) |
|---|---|---|---|
| teal-on-dark #9FD3CF | 11,10 | 10,22 | đạt |
| amber cũ #E3B583 | 9,80 | 9,02 | đạt |
| gold mới #C9A45C | 7,83 | 7,20 | đạt |
| rose cũ #E7B7BE | 10,42 | 9,59 | đạt |
| rose mới #C9828D | 6,17 | 5,68 | đạt, nhưng thấp nhất; chữ nhỏ (≤12px) cần xem trên máy |

Điểm cần mắt người xem: rose dùng làm chữ lỗi và nền thông báo nhỏ; gold làm nhãn Premium/số liệu.

## 4. Bo góc

Thẻ, khung, bảng nội dung đưa về `radius.card` (8). Giữ nguyên: nút, chip, ô nhập một dòng, nút tròn, avatar, huy hiệu, thanh tiến trình, tranh lá bài và thẻ chia sẻ (có kiểu riêng), các tờ trượt (chỉ bo góc trên). Danh sách mục không chắc nằm trong báo cáo kèm PR.

## 5. Rủi ro và cách kiểm

- Thẻ vuông hơn (từ 14–24 xuống 8) làm Numerology và Profile đổi cảm giác rõ nhất: cần Owner nhìn trên máy.
- Bản sáng sẽ cần cặp màu riêng cho gold/rose; token đã có tên nên lô 1b dễ ánh xạ.
- Chưa chạy trên điện thoại/giả lập; chưa chụp ảnh trước/sau.
