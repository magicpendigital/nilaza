# Bộ dữ liệu thương hiệu cho marketing

`brand-data.json` là nguồn duy nhất cho mọi công cụ làm nội dung. Không có trong tệp này thì không dùng. Trạng thái: bản nháp chờ Owner duyệt.

| Tệp | Việc |
|---|---|
| `brand-data.json` | Màu, chữ, logo, giọng, câu được nói, câu cấm, nhân vật, năm dòng nội dung, quy cách Facebook, cổng chấm, danh sách dữ liệu cũ phải bỏ |
| `mca-guide.md` | Bản xuất cho mca. Không sửa tay |
| `../../../scripts/brand-data.mjs` | Bộ kiểm |

## Dùng
- Kiểm: `npm run brand:data:check`. Báo lỗi khi tệp hình khác bản duyệt, câu hết hạn, màu lệch bộ nhận diện, hoặc dùng lại đồ cũ.
- Sửa dữ liệu xong: `node scripts/brand-data.mjs --write` để xuất lại bản cho mca.
- Kiểm một nháp: `node scripts/brand-data.mjs --lint <tệp>`. Lệnh này chỉ bắt từ cấm; ý sai vẫn cần người đọc.

## Quy tắc
1. Chỉ câu `approved` và còn hạn được vào bài công khai.
2. Đổi hình đã duyệt thì phải có Owner duyệt trước, rồi mới đổi mã băm.
3. Đồ trong `retired` không dùng làm ảnh mẫu, trích dẫn hay ví dụ.
