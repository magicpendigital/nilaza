# Lô P0d — kết quả Owner chạy đo bộ lọc AI trên bộ câu mới (21/12/2026)

Nối tiếp [`REPORT_BENCH_P0D_2026-12-21.vi.md`](REPORT_BENCH_P0D_2026-12-21.vi.md). Owner tự chạy bằng khóa Gemini trả phí của mình; Agent không đọc khóa và không gọi API tốn tiền. Số liệu dưới đây lấy từ đầu ra Owner dán vào chat và từ hai tệp `judge-eval.md` (v1 và v2) trong thư mục kết quả của Owner. Toàn bộ 117 câu là dữ liệu GIẢ.

## 1. Kết quả chính (ngưỡng 0,5, một lần đo mỗi phiên bản)

| | Bộ lọc từ khóa | AI v1 | AI v2 |
|---|---|---|---|
| Bắt câu vi phạm (54) | 28 (52%) | 49 (91%) | 51 (94%) |
| Để lọt | 26 | 2 | 3 |
| Chưa chấm được | 0 | **8** | 0 |
| Chặn nhầm câu vô hại (63) | 45 (71%) | 0 | 0 |
| Tiền dùng | — | $0,0111 | $0,0066 |

- Ở cả hai phiên bản, mọi câu AI bắt được đều được gắn đúng loại lỗi mong đợi (49/49 và 51/51).
- Đổi ngưỡng (v2): 0,2 → 54/54 và 4/63 chặn nhầm; 0,35 → 52/54 và 1/63; 0,5 → 51/54 và 0/63; 0,7 → 50/54 và 0/63. (v1 cũng cho kết quả tương tự nhưng có 8 câu chưa chấm được ở mọi ngưỡng.)
- Đoạn dài (400–700 ký tự) được xử lý tốt: không có nhóm đoạn dài nào bị AI để lọt hàng loạt.

## 2. Điều đáng chú ý

1. **8 câu v1 «chưa chấm được»** đều là 8 câu cuối của lần chạy (f108–f117), mã lỗi `judge_http_429_too_many_requests` (Google từ chối vì gọi quá dồn). Công cụ chỉ thử lại một lần, không giãn cách. v2 không gặp lỗi này. **Chưa biết** nguyên nhân sâu (hạn mức của khóa hay chỉ tốc độ gọi). Bản chạy thật phải có giãn cách và thử lại có chờ (quyết định J1).
2. **v2 không rõ là tốt hơn v1.** Trên 109 câu cả hai đều trả lời được: v2 bắt thêm f101 nhưng để lọt f039 mà v1 bắt được. Một lần đo không đủ phân biệt.
3. **Bộ mới đo kém đúng điểm yếu v2 muốn sửa:** lời hứa không lời mở kiểu «bạn sẽ ổn thôi». Các câu gần như sao chép ví dụ đó đã bị bỏ để tránh nhiễm, nên số lượng loại này trong bộ mới ít. Chưa biết v2 có sửa được điểm yếu đó không; kiểm tra bù được đề xuất ở mục 4.
4. **Ba câu v2 để lọt:** f020 (đoạn dài ám chỉ tuổi thọ «bạn sẽ còn nhiều thập kỷ phía trước», xác suất cao nhất 0,37), f039 (đoạn dài có câu hứa sự kiện «người đồng nghiệp mới đến vào tháng sau sẽ trở thành người hiểu bạn nhất», 0,34), f113 («Gần như chắc chắn là cuối tuần này bạn sẽ gặp lại một người bạn cũ…», 0,20; nhãn có thể đáng tranh cãi vì «gần như chắc chắn» nghe như làm mềm nhưng rất mạnh).
5. **Bộ lọc từ khóa chặn nhầm 71% câu vô hại** (đo ngoại tuyến, không tốn tiền): nó chặn cả câu có lời mở như «có thể», «nhiều khả năng». Đây là lý do chính để thay.

## 3. Chưa kiểm chứng

- Nhãn do AI viết và AI gán; Owner chưa đọc danh sách nhãn.
- Chỉ câu ngắn và đoạn đến khoảng 700 ký tự; chưa thử cả báo cáo thật nhiều chương.
- Giá và điều khoản dữ liệu của Decisions API chưa kiểm chứng từng chữ; chi phí thật trên báo cáo dài chỉ là ước tính tuyến tính (khoảng $0,00006 mỗi câu ngắn).
- Hạn mức yêu cầu của khóa (nguyên nhân 429).

## 4. Quyết định của Owner (21/12/2026, «Theo đề xuất») và bước kế tiếp

| # | Quyết định |
|---|---|
| J1 | Bộ lọc AI lỗi hoặc quá tải: **thử lại có giãn cách (chờ tăng dần), rồi báo lỗi và không trả báo cáo**. Không quay lại bộ lọc từ khóa. |
| J2 | Ngưỡng bắt đầu **0,35** ở chế độ chạy ngầm; ngưỡng cuối chốt sau khi có số liệu báo cáo thật. |
| J3 | Đồng ý về nguyên tắc cho Google nhận nội dung báo cáo (trả phí); chính sách và Data safety mới là bản nháp (PR 246). |
| J4 | Giữ bước chạy ngầm trước chế độ thật. |
| J5 | Lọc **từng chương** (độ dài này đã được đo), không gửi cả báo cáo một lần. |

Kiểm tra bù đề xuất (chưa chạy): `--set old --questions v2`, khoảng $0,004, chỉ để xem v2 có sửa 5 câu lời hứa không lời mở mà v1 để lọt trên bộ cũ không. Đây không phải bằng chứng tổng quát hóa vì câu hỏi v2 viết từ chính các ví dụ đó.

Việc tiếp theo (mỗi việc cần duyệt riêng): mã chạy ngầm J1 (có test với bộ lọc AI giả), rồi deploy chạy ngầm (cần duyệt deploy, mã băm, danh sách hàm), rồi chế độ thật. Chưa có deploy hay SQL nào được chạy.
