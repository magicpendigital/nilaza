# Hồ sơ xin duyệt — nâng ngân sách chạy thử (admin-ai-eval-run) từ 1 USD lên 5 USD mỗi tháng

Ngày 15/12/2026. Owner yêu cầu: "có thể tăng ngân sách lên 5$/tháng hoặc mức phù hợp hơn theo khối lượng công việc". Đây là **hồ sơ xin duyệt SQL**: agent đã soạn tệp nhưng **chưa chạy gì** trên cơ sở dữ liệu nào.

## 1. Thay đổi gì

- Một hàm SQL duy nhất đổi giá trị: `nilaza_private.ai_eval_budget_cap_micro()` từ 1 000 000 lên **5 000 000** (đơn vị micro-USD). Hai nơi đọc ngân sách (`ai_eval_budget()` hiển thị trên Admin và `start_ai_eval_run` giữ chỗ trước khi chạy) đều đọc qua hàm này, nên không đụng thêm hàm nào.
- Không đổi bảng, dòng dữ liệu, quyền hay chính sách RLS. Không ghi dữ liệu.
- Không đổi: cửa sổ tháng (múi giờ Việt Nam, tự đặt lại ngày 1), mức giữ chỗ 0,02 USD mỗi lần gọi mô hình, khóa chống chạy trùng, hạn 15 phút cho lượt chạy treo, quy tắc từ chối lượt chạy vượt phần còn lại.
- Số đã tiêu trong tháng giữ nguyên; phần còn lại chỉ tăng thêm 4 USD.
- Kèm theo (tự deploy Admin khi merge, không cần duyệt riêng): câu báo lỗi "vượt ngân sách" trong Admin không còn ghi cứng "1 USD mỗi tháng", vì con số sẽ sai sau khi đổi. Không đổi bố cục hay luồng; ô ngân sách trên màn hình vẫn hiện số thật đọc từ máy chủ.

## 2. Vì sao 5 USD là mức hợp lý

- Một lượt chạy giữ chỗ `số câu thường × 2 lượt gọi × 0,02 USD`. Bộ Chiêm tinh có sẵn (5 câu thường) tốn khoảng **0,20 USD** mỗi lượt; một bộ 20 câu khoảng **0,80 USD**.
- Mức 1 USD chỉ đủ khoảng 5 lượt bộ nhỏ mỗi tháng — không đủ nếu chạy lại sau mỗi lần sửa lời nhắc hoặc cấu hình cho nhiều tính năng (Người dẫn, Tarot, Chiêm tinh, Bản đồ số…). 5 USD cho khoảng 25 lượt bộ nhỏ, hoặc khoảng 6 lượt bộ 20 câu, mỗi tháng.
- Giữ một trần tháng thấp vẫn là chốt an toàn: tối đa chi thêm **4 USD/tháng**. Muốn cao hơn sau này thì làm một migration mới như cách này.
- Con số 5 USD lấy theo đề xuất của Owner, chưa dựa trên số liệu chạy thật (chưa có lịch sử khối lượng chạy thử để tính). Nếu sau 1–2 tháng thấy dư hoặc thiếu thì chỉnh.

## 3. Tệp xin duyệt

| Tệp | sha256 |
| --- | --- |
| `supabase/migrations/20261215090000_ai_eval_budget_5usd.sql` | `b683cd50841d8e4cd68365d28f2b7e0df6ef890a45d3b92c60e4933b3e856de9` |

**Hàm Edge cần deploy: không có.** `admin-ai-eval-run` không đổi (chỉ đọc ngân sách qua SQL).

## 4. Cách kiểm sau khi áp (chỉ đọc, chạy ở trình soạn SQL của dự án)

```sql
select nilaza_private.ai_eval_budget_cap_micro() as cap_micro;  -- kỳ vọng 5000000
select nilaza_private.ai_eval_budget();                         -- capMicro 5000000, remainingMicro = 5000000 − đã dùng − đang giữ chỗ
```

Rồi mở Admin → Chạy thử: ô "Ngân sách tháng này" phải hiện "/ 5.00 USD".

## 5. Hoàn tác

Chạy lại đúng câu `create or replace function` với giá trị `1000000::bigint`. Không mất dữ liệu.

## 6. Đã kiểm chứng và chưa kiểm chứng

- Đã kiểm: `npm run admin:test` (359 bài, 0 lỗi; bài kiểm câu báo lỗi cập nhật theo), `npm run validate:backend`, preflight hồ sơ. Đã đọc migration cũ để chắc rằng hàm này là nơi duy nhất giữ trần.
- **Chưa kiểm**: chưa chạy SQL trên cơ sở dữ liệu nào (kể cả bản thử), nên chưa thấy `capMicro` thật thành 5 USD. Không có sẵn PostgreSQL cục bộ trong phiên này. Bước ở mục 4 là cách kiểm sau khi áp.
- Lưu ý: chú thích trong `supabase/functions/admin-ai-eval-run/index.ts` vẫn nhắc "1 USD" (chỉ là chú thích). Tôi không sửa để tránh làm lệch mã hàm đã deploy; có thể sửa trong lần deploy hàm kế tiếp.

## 7. Đề nghị

Duyệt chạy tệp SQL ở mục 3 trên dự án Supabase đang dùng cho Admin (một lần, đúng tệp có mã băm trên). Không kèm deploy, bí mật hay cài đặt nào khác.
