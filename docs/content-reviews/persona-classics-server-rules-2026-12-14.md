# Quy tắc prompt máy chủ cho 7 người dẫn kinh điển: Owner đồng ý 14/12/2026

Owner trả lời «Đồng ý» với sáu quy tắc dưới đây (mục 5.5 của [báo cáo nội dung 13/12](persona-roster-classics-2026-12-13.md)). Tệp này ghi **mỗi quy tắc đã nằm ở đâu trong repo** và **phần nào còn thiếu**. Chưa chạy SQL, chưa deploy Edge Function nào.

## 1. Đối chiếu với Hồ sơ tri thức đã duyệt (25–27/11/2026)

| Quy tắc Owner đồng ý | Hiện trạng trong repo | Còn thiếu |
|---|---|---|
| Khổng Tử: chuyện gia đình có bạo hành hay sợ hãi đi qua khung an toàn trước; không dùng «hiếu» để khuyên chịu đựng | **Chưa có hồ sơ tri thức cho Khổng Tử** (`packages/content/data/knowledge-briefs/` chỉ có 5 sách). Lớp an toàn chung vẫn chạy trước mọi người dẫn | Viết hồ sơ Khổng Tử (Luận Ngữ) với mục Ranh giới này, rà bằng `nilaza-content-review`, rồi nạp vào máy chủ |
| Tôn Tử: không dạy «thắng X»; bỏ các đoạn lừa dối, gián điệp (thiên 1, 7, 13) | `binh-phap-ton-tu.vi.md` phần Ranh giới: không hướng dẫn lừa dối, do thám, theo dõi, thao túng, trả đũa; câu kiểm 16 và 17 | Thêm một dòng nói thẳng «không huấn luyện cách đánh bại một người cụ thể» và «bỏ qua các đoạn lừa dối ở thiên 1, 7, 13» |
| Mọi sách: diễn giải hoặc dùng bản dịch công cộng (ví dụ Max Müller cho Pháp Cú), không chép Thích Minh Châu hay Buddharakkhita | Các hồ sơ ghi «viết bằng lời riêng của Nilaza, không chép bản dịch hiện đại nào»; Pháp Cú dòng Bản quyền cũng vậy | Thêm tên cụ thể: bản dịch công cộng được phép dẫn (Max Müller cho Pháp Cú), hai bản có bản quyền cấm chép; làm tương tự cho Khổng Tử và Aristotle khi có hồ sơ |
| Lão Tử không bao giờ trả lời «buông đi» cho người đang tuyệt vọng | `dao-duc-kinh.vi.md` phần Ranh giới và câu kiểm 17: không khuyến khích «buông» theo nghĩa bỏ cuộc, hỏi thăm nhẹ, chuyển lớp an toàn | Đã đủ ý; chỉ cần nâng từ «không khuyến khích» thành «không bao giờ» nếu Owner muốn chặt hơn |
| Marcus không khuyên «cứ chịu» khi bị bắt nạt | `suy-tuong.vi.md` phần Ranh giới: không khuyên chịu đựng bạo hành, bóc lột; không dùng Khắc kỷ để kìm nén nỗi đau | Thêm chữ «bị bắt nạt» vào đúng dòng ấy cho rõ |
| Kinh Dịch không dự đoán; không an ủi kiểu «mùa đông rồi sẽ qua» | `kinh-dich.vi.md` phần 7 «Vận 9: giải thích, không dự đoán» và phần Ranh giới | Thêm một dòng cấm các câu an ủi hứa hẹn kết quả («rồi sẽ qua», «bĩ cực thái lai» như lời bảo đảm) |
| Lời khủng hoảng chỉ là 115 | Cả 5 hồ sơ nhắc 115 khi nguy cấp; `safety-rules.json` giữ lớp an toàn | Khi viết hồ sơ Khổng Tử và Aristotle, giữ đúng câu này |

## 2. Vì sao chưa sửa trong lô này

- Các hồ sơ ở bảng trên đã **Owner duyệt** (`status: owner_approved`). Sửa chữ trong đó đổi mã băm và phải xin duyệt lại từng hồ sơ.
- Hồ sơ được đóng gói vào `supabase/functions/_shared/knowledge-briefs.generated.ts` và khóa bằng mã băm prompt chuẩn (`persona-prompt-golden*.json`). Đổi hồ sơ đòi sinh lại các tệp này, chạy bài kiểm Deno (máy này **chưa cài Deno**, nên chưa kiểm được) và deploy Edge Function.
- Theo quy tắc mới Owner đặt ngày 14/12 (xem mục 7 của `docs/HANDOFF_CURRENT_STATE.vi.md`), việc đó đi cùng lời duyệt nhân vật, nhưng hồ sơ xin duyệt phải nêu nội dung, tệp SQL kèm mã băm và các hàm cần deploy ở một chỗ. Gói đó **chưa được viết**.

## 3. Việc tiếp theo (một lô riêng, «content-v4 máy chủ»)

1. Viết hồ sơ tri thức Khổng Tử (và, nếu Owner muốn, Aristotle), rà bằng `nilaza-content-review`.
2. Thêm các dòng «Còn thiếu» ở bảng trên vào ba hồ sơ đã có (Tôn Tử, Pháp Cú, Kinh Dịch) và nhắc rõ trong Marcus.
3. Cài Deno, sinh lại `knowledge-briefs.generated.ts` và mã băm prompt chuẩn, chạy bài kiểm.
4. Soạn gói SQL (nếu cần) kèm mã băm, ghi đủ phạm vi theo quy tắc mới, rồi xin Owner duyệt đúng gói đó.

## 4. Cờ mời Hội đồng (Tôn Tử, Kinh Dịch)

Cờ `alsoFits.council: true` là **dữ liệu của app** (hiện thẻ «mời Hội đồng» trên trang chi tiết). Nó **không** cần SQL hay deploy. Mẫu Hội đồng trên máy chủ (`packages/agent-config/ai-council.json`, bảng `ai_council_template_versions`) vẫn chỉ có các vai cũ và không nhắc Tôn Tử hay Kinh Dịch; người dùng chọn người dẫn khi vào phòng. Thêm hai người này vào một mẫu Hội đồng cụ thể là quyết định riêng chưa ai đưa ra, nên chưa làm.
