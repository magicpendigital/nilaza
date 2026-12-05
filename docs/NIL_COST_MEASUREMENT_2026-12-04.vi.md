# Đo chi phí thật của route AI và bảng giá Nil (04/12/2026)

**Phạm vi:** trả lời câu hỏi của Owner 04/12 "đo chi phí thật của route AI để chốt bảng giá Nil và giá một lá làm rõ". Tài liệu này **không đổi** công thức hay `k`, `T`, `P` của mục 3.2a trong `docs/NIL_STRATEGY_V2_2026-12-03.vi.md`; chỉ đề xuất.

**Nhãn dùng trong tài liệu:** **ĐÃ ĐO** = lấy trực tiếp từ nguồn có thể kiểm; **ƯỚC TÍNH** = tính từ kích thước prompt trong mã và giả định ghi rõ; **CHƯA BIẾT** = chưa có dữ liệu. Người dùng không bao giờ thấy số Nil; mọi số Nil dưới đây chỉ dành cho Owner và Admin.

## Năm dòng kết luận

1. **Chưa đo được chi phí thật từ cơ sở dữ liệu (CHƯA BIẾT).** View chi phí bị từ chối quyền với tài khoản đọc dữ liệu của phiên này (lỗi 42501); theo quy định chỉ đọc, tôi dừng và không đi đường vòng. Dữ liệu sẵn có cũng rất ít (116 lượt gọi, 54 lần chạy, nhiều khả năng là chạy thử QA). Mọi số chi phí bên dưới là **ƯỚC TÍNH** từ giá công khai và kích thước prompt.
2. **Route đang chạy rẻ hơn rất nhiều so với hạng minh họa trong tài liệu Nil.** Giá OpenRouter ngày 04/12/2026: DeepSeek v4.1 flash $0,0505 vào / $0,48 ra mỗi triệu token (ĐÃ ĐO). Một tin nhắn chat nhẹ ≈ 8đ, một lời đọc lá làm rõ ≈ 9đ, một lượt Hội đồng ≈ 17đ, một phân tích sâu 9 phần ≈ 50đ (mức trung bình, ƯỚC TÍNH); cao nhất khoảng 87đ đến 137đ. So với hạng Sonnet 5.5 minh họa thì rẻ hơn khoảng 25 đến 30 lần.
3. **Giá một lá làm rõ: giữ 3 Nil là giá lá, nhưng lời đọc đi kèm phải tính theo token.** Với hạng chuẩn = route đang chạy (1 Nil ≈ 0,84đ), 3 Nil ≈ 2,5đ chỉ đủ cho phần rút bài; phần lời đọc AI ≈ 11 Nil trung bình (cao ≈ 19). Tổng một lá làm rõ ≈ 14 Nil (cao ≈ 22). Nếu muốn giá phẳng thì đặt khoảng 20 Nil, không đặt 3 Nil.
4. **Bể Premium không cần lớn như quy tắc 55%.** Quy tắc 55% thực nhận cho phép tối đa ≈ 47.400 Nil (chi phí xấu nhất 40.000đ). Sàn trải nghiệm (≥ 20 phân tích sâu + ≥ 100 chat + mọi lượt rút) chỉ tốn ≈ 3.800 đến 5.000 Nil (≈ 3.200đ đến 4.200đ, khoảng 4 đến 5% thực nhận). Đề xuất đặt thử bể Premium **8.000 đến 12.000 Nil** (chi phí xấu nhất ≈ 6.700đ đến 10.100đ, 9 đến 13% thực nhận), Admin chỉnh sau khi có số đo thật.
5. **Cần đo thật trước khi khóa số.** Việc còn thiếu: số token thật mỗi loại lượt, tỉ lệ dùng bộ nhớ đệm, token suy luận có bị tính vào token ra hay không, tỉ lệ rơi sang route dự phòng. Cách nhanh nhất: Owner chạy báo cáo chi phí trong Admin (quyền `ai.read`, hàm `get_ai_cost_summary`) hoặc duyệt một truy vấn tổng hợp trên bảng gốc bằng quyền service.

## 1. Đã đo được gì, và không đo được gì

| Việc | Kết quả | Nhãn |
|---|---|---|
| Dự án truy vấn | Dự án Nilaza (Singapore), `etfajmrwyywokgafzxsb`. Dự án `mcy-staging` của việc khác **không** được dùng. Dự án QA không kết nối được qua công cụ này. | ĐÃ ĐO |
| Đếm số dòng dữ liệu vết AI | 116 lượt gọi sinh nội dung (span), 54 lần chạy (run), trải từ 09/11 đến 02/12/2026. Mẫu rất nhỏ, nhiều khả năng là chạy thử QA. | ĐÃ ĐO |
| Truy vấn tổng hợp chi phí theo loại tính năng (view `nilaza_private.ai_cost_calls`) | Bị từ chối: `42501 permission denied for function ai_cost_num`. View này chỉ mở cho quyền service. | ĐÃ ĐO (bị chặn) |
| Chi phí thật trung bình và p95 theo loại lượt | Không có. | CHƯA BIẾT |
| Giá công khai của route đang cấu hình | Có, bảng 2. | ĐÃ ĐO |
| Kích thước prompt và trần token ra trong mã | Có, bảng 3. | ĐÃ ĐO |
| Số token vào và ra mỗi loại lượt | Tính từ kích thước prompt, bảng 4. | ƯỚC TÍNH |

Truy vấn đã chạy: một lệnh SELECT đếm (số dòng và khoảng ngày) thành công; một lệnh SELECT tổng hợp chi phí theo tính năng bị từ chối. Không có truy vấn nào đọc nội dung câu hỏi, câu trả lời, nhật ký, mã người dùng, email hay khóa. Không ghi, không thay đổi cấu trúc, không triển khai.

## 2. Giá công khai của route (OpenRouter, lấy ngày 04/12/2026)

Nguồn: danh sách model công khai của OpenRouter (`https://openrouter.ai/api/v1/models`), lấy ngày 04/12/2026. Giá mỗi triệu token, đô la Mỹ.

| Model | Vai trò trong app | Giá vào | Giá ra | Giá đọc bộ nhớ đệm | Nhãn |
|---|---|---|---|---|---|
| `deepseek/deepseek-v4.1-flash` | Route chính của mọi tính năng (`model-routing.json`) | 0,0505 | 0,48 | 0,018 | ĐÃ ĐO |
| `xiaomi/mimo-v2.6-flash` | Route dự phòng | 0,14 | 0,28 | 0,0028 | ĐÃ ĐO |
| Haiku 5.5 | Hạng minh họa trong mục 3.2a (giá lấy từ tài liệu, chưa kiểm lại hôm nay) | 0,10 | 0,50 | không tìm thấy | Số lấy từ tài liệu Nil, chưa kiểm lại |
| Sonnet 5.5 | Hạng minh họa trong mục 3.2a (như trên) | 2,00 | 10,00 | không tìm thấy | Số lấy từ tài liệu Nil, chưa kiểm lại |

Giá trộn `P` (26% token ra, theo mục 3.2a): DeepSeek v4.1 flash ≈ **$0,162** mỗi triệu token; Xiaomi mimo ≈ $0,176. Tỉ giá dùng: **26.000đ/USD** (giả định của tài liệu Nil, ⚠️ chưa kiểm lại hôm nay). Giá có thể đổi; cần bảng giá do Admin giữ có phiên bản như mục 3.2a đã nêu.

## 3. Dữ kiện lấy từ mã (ĐÃ ĐO)

| Dữ kiện | Giá trị |
|---|---|
| Trần token ra theo tính năng | chat người dẫn 2.000; lời đọc Tarot 2.000; Hội đồng 2.000; ghi chú Tarot 700; báo cáo Chiêm tinh 2.000; báo cáo Thần số 4.000; tầng kiến thức sâu của người dẫn 8.000 (cộng suy luận tối đa 4.000) |
| Lịch sử chat người dẫn | mặc định 8 lượt × 800 ký tự; tầng sâu 12 lượt × 2.500 ký tự |
| Lịch sử Hội đồng | tối đa 12 lượt × 800 ký tự |
| Prompt hệ thống (ký tự JSON) | người dẫn ≈ 900 đến 1.050; Tarot ≈ 720; Chiêm tinh ≈ 3.200; Hội đồng ≈ 1.450; Thần số ≈ 1.400 đến 1.850 |
| Hồ sơ một người dẫn | ≈ 1.400 đến 1.900 ký tự (19 hồ sơ) |
| Khối ngữ cảnh | ≈ 0,5 đến 2,3 KB mỗi khối |
| Hướng dẫn đọc Tarot dùng chung | ≈ 8,6 KB mã nguồn (phần đưa vào model nhỏ hơn) |
| Luật khóa của Hội đồng | ≈ 0,9 KB |

## 4. Ước tính token mỗi loại lượt (ƯỚC TÍNH)

**Giả định (ghi rõ để người sau sửa):** 1 token ≈ 3 ký tự cho văn bản tiếng Việt trộn JSON. Nếu thực tế là 2,2 ký tự/token (tiếng Việt có dấu nặng), mọi chi phí tăng khoảng 36%. Không dùng bộ nhớ đệm (cách tính thận trọng). "Mức cao" là **xấp xỉ p95 tự dựng** (lịch sử đầy, nhiều người dẫn, đầu ra gần trần), **không** phải p95 đo được.

| Loại lượt | Cách dựng | Vào (TB / cao) | Ra (TB / cao) |
|---|---|---|---|
| Chat nhẹ với người dẫn | prompt ≈ 1.000 + luật khóa ≈ 800 + hồ sơ ≈ 1.600 + ngữ cảnh ≈ 1.500 + dữ liệu người dùng ≈ 500 + lịch sử (4 lượt, mức cao 8 lượt × 800) + tin nhắn | 2.400 / 4.300 | 350 / 900 |
| Lá làm rõ (lời đọc ngắn) | prompt Tarot ≈ 720 + hướng dẫn ≈ 6.000 + lớp nội dung lá và chủ đề ≈ 3.000 + câu hỏi và các lá đã rút ≈ 1.600 (mức cao thêm ngữ cảnh lời đọc trước ≈ 4.000) | 3.800 / 5.100 | 300 / 700 |
| Phân tích sâu 9 phần (chưa xây, dự kiến Lô 5) | prompt ≈ 3.200 + hướng dẫn ≈ 6.000 + lớp nội dung ≈ 8.000 + hồ sơ và lá ≈ 3.000; ra ≈ 9 phần × 1.100 ký tự | 6.700 / 9.000 | 3.300 / 6.000 |
| Hội đồng (3 người dẫn, mức cao 5) | prompt ≈ 1.450 + luật ≈ 900 + hồ sơ 3 đến 5 người ≈ 4.800 đến 8.000 + ngữ cảnh ≈ 2.000 + lịch sử (mức cao 12 × 800) | 3.700 / 7.500 | 1.000 / 1.700 |
| Phân tích sâu, kịch bản nặng | như mức cao, cộng token suy luận tối đa 4.000 tính vào token ra nếu route tính | 9.000 | 10.000 |

Phân tích sâu 9 phần chưa tồn tại trong mã; số liệu chỉ là hình dung từ lời đọc Tarot và báo cáo Chiêm tinh. Mục 3.2a từng lấy ví dụ 20.000 token cho một phân tích sâu; ước tính này cho thấy một lần gọi thật nhiều khả năng 10.000 đến 15.000 token (trong đó token ra chiếm 1/3), ít hơn ví dụ đó.

## 5. Chi phí thật một lượt (ƯỚC TÍNH)

Công thức: `C = vào × giá vào + ra × giá ra`, đổi sang đồng với 26.000đ/USD. Cột Nil tính theo mục 3.2a với **hạng chuẩn = route đang chạy** (DeepSeek v4.1 flash), tức `U = 1.000 × P ÷ 5 ≈ $0,0000324 ≈ 0,84đ` mỗi Nil, Nil tính = làm tròn lên (C ÷ U), tối thiểu 1.

| Loại lượt | Mức | DeepSeek flash (chính) | Xiaomi mimo (dự phòng) | Nil tính | Hạng Haiku minh họa | Hạng Sonnet minh họa |
|---|---|---|---|---|---|---|
| Chat nhẹ | TB | 7,5đ | 11,3đ | 9 | 10,8đ | 216đ |
| Chat nhẹ | Cao | 16,9đ | 22,2đ | 21 | 22,9đ | 458đ |
| Lá làm rõ (lời đọc) | TB | 8,7đ | 16,0đ | 11 | 13,8đ | 276đ |
| Lá làm rõ (lời đọc) | Cao | 15,4đ | 23,7đ | 19 | 22,4đ | 447đ |
| Phân tích sâu 9 phần | TB | 50đ | 48đ | 60 | 60đ | 1.206đ |
| Phân tích sâu 9 phần | Cao | 87đ | 76đ | 103 | 101đ | 2.028đ |
| Phân tích sâu 9 phần | Nặng (có suy luận) | 137đ | 106đ | 163 | 153đ | 3.068đ |
| Hội đồng | TB | 17,3đ | 20,8đ | 21 | 22,6đ | 452đ |
| Hội đồng | Cao | 31,1đ | 39,7đ | 37 | 41,6đ | 832đ |

Ghi chú:

- Cột Haiku và Sonnet lấy giá từ tài liệu Nil (chưa kiểm lại hôm nay), chỉ để so sánh; app không chạy hai hạng này.
- Nếu 60% token vào được đọc từ bộ nhớ đệm của DeepSeek (giá 0,018), chi phí giảm khoảng 7 đến 22% tùy loại lượt (ví dụ chat nhẹ TB 7,5đ xuống 6,3đ, lá làm rõ TB 8,7đ xuống 6,8đ). Tỉ lệ dùng bộ nhớ đệm thật: **CHƯA BIẾT**, view chi phí không có cột token đệm.
- Nếu tỉ lệ ký tự trên token xấu hơn (2,2), chat nhẹ TB lên ≈ 10,2đ, phân tích sâu TB lên ≈ 68đ, Hội đồng TB lên ≈ 23,6đ.
- Route dự phòng Xiaomi đắt hơn ở token vào và rẻ hơn ở token ra: rẻ hơn ở lượt dài đầu ra (phân tích sâu), đắt hơn ở lượt dài đầu vào (lá làm rõ, chat). Tỉ lệ rơi sang dự phòng: **CHƯA BIẾT**.
- Hệ số 5 và đơn vị 1.000 token tự triệt tiêu như mục 3.2a đã nêu: số lượt dùng được mỗi tháng chỉ phụ thuộc ngân sách ÷ chi phí thật một lượt (cột đồng), không phụ thuộc cách chọn hạng chuẩn.

## 6. Số lượt mỗi tháng theo từng bể (ƯỚC TÍNH)

Hạng chuẩn = route đang chạy, 1 Nil ≈ 0,84đ. Giá lá rút cố định 3 Nil (không gọi AI).

### 6.1 Bể Premium

| Bể (Nil) | Chi phí xấu nhất (đ) | % thực nhận (≈ 78.000đ) | Phân tích sâu (TB 60 Nil / cao 103 Nil) | Chat nhẹ (TB 9 Nil) | Lá làm rõ (≈ 14 Nil gồm lá) | Trần ngày 15% |
|---|---|---|---|---|---|---|
| 5.000 | ≈ 4.200 | 5,4% | 83 / 48 | 555 | 357 | 750 |
| 8.000 | ≈ 6.700 | 8,6% | 133 / 77 | 888 | 571 | 1.200 |
| 12.000 | ≈ 10.100 | 13,0% | 200 / 116 | 1.333 | 857 | 1.800 |
| 20.000 | ≈ 16.900 | 21,6% | 333 / 194 | 2.222 | 1.428 | 3.000 |
| 47.400 (mức tối đa theo quy tắc 55%, ngân sách xấu nhất 40.000đ) | ≈ 40.000 | 51,2% | 790 / 460 | 5.266 | 3.385 | 7.110 |

Các cột lượt là số lượt nếu người dùng dồn hết bể vào một loại; thực tế trộn các loại, và quy tắc mục 3.2a còn kỳ vọng chỉ dùng 40 đến 60% bể.

### 6.2 Sàn trải nghiệm (đề xuất ≥ 20 phân tích sâu + ≥ 100 chat + mọi lượt rút)

| Thành phần | Nil | Cách tính |
|---|---|---|
| 20 phân tích sâu (mức cao 103 Nil) | 2.060 | 20 × 103 |
| 100 chat nhẹ (TB 9 Nil; mức cao 21 Nil) | 900 đến 2.100 | 100 × 9 hoặc × 21 |
| Mọi lượt rút (ví dụ 90 lượt × 3 lá × 3 Nil) | 810 | số lượt rút mỗi tháng là giả định, CHƯA BIẾT hành vi thật |
| **Tổng** | **≈ 3.800 đến 5.000 Nil** | chi phí ≈ 3.200đ đến 4.200đ, 4 đến 5% thực nhận |

Kết luận: với route hiện tại, sàn trải nghiệm đạt rất dễ; bể nên quyết định theo chiến lược sản phẩm và biên lợi nhuận mong muốn chứ không phải theo ràng buộc chi phí. Đề xuất đặt thử bể Premium 8.000 đến 12.000 Nil (gấp khoảng 2 đến 3 lần sàn).

### 6.3 Bể Free (ví dụ 300 Nil/tháng, trần ngày 30 Nil, Nil Free chỉ dùng cho mục free)

| Việc | Số lần mỗi tháng nếu dồn hết bể | Ghi chú |
|---|---|---|
| Rút lá miễn phí (3 Nil/lá) | 100 lá (trần ngày: 10 lá) | Không gọi AI nên chi phí thật ≈ 0 |
| Chat nhẹ nếu sau này mở cho Free (TB 9 Nil) | ≈ 33 tin nhắn (trần ngày: 3 tin) | Chưa có quyết định cho Free dùng chat AI |
| Chi phí xấu nhất của bể 300 Nil | ≈ 253đ | Nếu toàn bộ dùng vào chat AI |

## 7. Giá một lá làm rõ

- **Rút lá:** 3 Nil ≈ 2,5đ (hạng chuẩn = route đang chạy). Chi phí AI của việc rút là 0, nên 3 Nil chỉ là nhịp điệu và chống lạm dụng.
- **Lời đọc AI đi kèm:** ≈ 11 Nil trung bình (≈ 9đ), cao ≈ 19 Nil (≈ 15đ).
- **Tổng một lá làm rõ:** ≈ 14 Nil trung bình, ≈ 22 Nil mức cao. Người dùng không thấy số này.
- **Nếu Owner muốn một giá phẳng cho mỗi lá làm rõ**, nên đặt khoảng **20 Nil** (đủ phủ mức cao ≈ 22 Nil trừ trường hợp hiếm); 3 Nil một mình sẽ làm mỗi lá làm rõ lỗ khoảng 6,5đ.
- **Đề xuất của tôi:** giữ 3 Nil cho phần rút lá và tính lời đọc theo token thật như mọi lượt AI (đã nằm trong mục 3.5a). Số 3 Nil không cần đổi vì chi phí lời đọc đã tự tính.
- Nếu Owner chọn hạng chuẩn khác (ví dụ Haiku, 1 Nil ≈ 1,06đ), số Nil mọi mục đổi theo tỉ lệ nhưng chi phí thật tính bằng đồng không đổi.

## 8. Đề xuất điều chỉnh (chưa áp dụng, chờ Owner)

1. Chọn **hạng chuẩn = route đang chạy** (DeepSeek v4.1 flash) để Nil có nghĩa "1.000 token của route thật"; khi đổi route, giữ `P` cố định để không đổi giá âm thầm (như mục 3.2a).
2. Đặt thử bể Premium **8.000 đến 12.000 Nil**, bể Free 300 Nil, theo dõi một tháng rồi chỉnh trong Admin.
3. Sửa ví dụ "phân tích sâu 20.000 token = 100 Nil" trong mục 3.2a thành ví dụ lấy từ số đo thật khi có.
4. Chưa mở route đắt hơn (như Sonnet) cho phân tích sâu nếu chưa tính lại bể: cùng một bể sẽ dùng được ít hơn khoảng 25 đến 30 lần.

## 9. Việc còn phải đo

| Việc | Cách làm | Ai duyệt |
|---|---|---|
| Chi phí và token thật theo loại tính năng, trung bình và p95 | Owner mở báo cáo chi phí trong Admin (quyền `ai.read`, hàm `get_ai_cost_summary(30)`); hoặc duyệt một truy vấn tổng hợp trên bảng gốc bằng quyền service, không đọc nội dung | Owner |
| Tỉ lệ dùng bộ nhớ đệm | Thêm cột token đệm vào dữ liệu vết (cần di chuyển cấu trúc, việc riêng) | Owner duyệt SQL |
| Token suy luận có bị tính vào token ra không | Đọc phản hồi của route thật qua trace hoặc thử một lượt có giám sát | Owner |
| Tỉ lệ rơi sang route dự phòng | Có trong view chi phí (cột `fallback_used`) khi truy vấn được | Owner |
| Hành vi thật (số lượt rút, số tin nhắn mỗi tháng) | Cần người dùng thật hoặc mô phỏng; chưa có | Owner |
| Giá và tỉ giá | Kiểm lại giá OpenRouter và tỉ giá trước khi cấu hình bảng giá | Owner |

## 10. Giới hạn của tài liệu

- Không có số đo chi phí thật; mọi số chi phí là ƯỚC TÍNH và có thể lệch vài chục phần trăm (giả định ký tự trên token, bộ nhớ đệm, token suy luận).
- Phân tích sâu 9 phần chưa xây; ước tính chỉ để định cỡ.
- Số lượt, bể và giá Nil là minh họa để Owner chốt, chưa phải cấu hình.
- Không có số Nil nào được hiển thị cho người dùng.
