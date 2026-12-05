# Nil khi chạy model production (Sonnet 5.5, Opus 5.5, DeepSeek Pro): cách quy đổi và cách tính tiền (05/12/2026)

**Người nhận:** Owner · **Trạng thái:** đề xuất để Owner review, **chưa** thành cấu hình, chưa có mã · Bổ sung (không thay) mục 3.2a của [NIL_STRATEGY_V2_2026-12-03.vi.md](NIL_STRATEGY_V2_2026-12-03.vi.md) và [NIL_COST_MEASUREMENT_2026-12-04.vi.md](NIL_COST_MEASUREMENT_2026-12-04.vi.md).

**Nhãn:** **GIÁ ĐÃ TRA** = lấy từ trang giá hoặc nguồn có thể mở lại, ngày 05/12/2026; **ƯỚC TÍNH** = tôi tính từ giá đó và kích thước prompt trong mã (chưa có số đo thật); **CHƯA BIẾT** = chưa có dữ liệu. Người dùng không bao giờ thấy số Nil; mọi số Nil dưới đây chỉ cho Owner và Admin.

## Sáu dòng kết luận

1. **Chi phí một lượt tăng mạnh, nên Nil phải có "mỏ neo bằng đồng", không neo vào một model.** Một lượt chat với Sonnet 5.5 ≈ 145đ (route staging hiện tại ≈ 6đ, chênh khoảng 24 lần); một phân tích sâu bằng Opus 5.5 ≈ 4.100đ (route hiện tại ≈ 50đ, chênh khoảng 80 lần). Đề xuất đóng đinh **1 Nil = 20đ chi phí AI thật** (ƯỚC TÍNH, ≈ đúng công thức 1.000 token chuẩn ÷ 5 của Owner khi chuẩn là Sonnet 5.5). Đổi model về sau không đổi giá trị Nil, chỉ đổi số Nil mỗi lượt tốn.
2. **Phương pháp tính tiền đề xuất: trừ theo token thật sau khi model trả kết quả** (đúng ý Owner), qua **một bảng giá Nil theo từng model** (token vào, token đọc từ bộ nhớ đệm, token ra) do Admin giữ có phiên bản; thêm **mức tối thiểu mỗi lượt**, **trần token mỗi lượt** và **giữ chỗ nhẹ** trước lượt.
3. **Chấp nhận lượt cuối vượt số dư là ổn, nếu có ba ràng buộc:** (a) chỉ cho bắt đầu khi số dư còn đủ mức giữ chỗ (≈ chi phí trung vị của tính năng đó); (b) mỗi người chỉ có **một lượt AI đang chạy** cùng lúc; (c) phần vượt **xóa về 0, không ghi nợ**, không hiện số âm. Khi đó chi phí xấu nhất mỗi người mỗi kỳ = bể + **tối đa một phần vượt** (≈ 4% thực nhận với Opus, ≈ 1% với Sonnet).
4. **Bể Nil đề xuất:** Premium tháng **2.000 Nil** (chi phí xấu nhất 40.000đ ≈ 51% thực nhận), Premium năm **1.300 Nil/tháng**, Free **300 Nil** (không gọi AI nên chi phí gần 0). Người dùng điển hình dùng khoảng 60% bể (ƯỚC TÍNH, hành vi thật CHƯA BIẾT).
5. **Với model production, "sàn trải nghiệm" cũ (≥ 20 phân tích sâu mỗi tháng) không còn khả thi nếu phân tích sâu chạy Opus 5.5:** 20 lượt × 4.100đ ≈ 82.000đ, vượt cả thực nhận. Bể 2.000 Nil mua được khoảng 9 phân tích sâu Opus, hoặc khoảng 275 tin chat Sonnet. Owner cần chọn mô hình cho phân tích sâu (mục 6).
6. **Chưa đo chi phí thật của các model này.** Cần một mẻ thử có giám sát (ước khoảng 1 đến 2,5 USD) để biết token thật, **token suy luận có tính vào token ra không** (Opus 5.5 không tắt được suy luận), tỉ lệ dùng bộ nhớ đệm và cách đếm token tiếng Việt, trước khi khóa số.

## 1. Giá các model (GIÁ ĐÃ TRA ngày 05/12/2026)

Đô la Mỹ mỗi triệu token. Tỉ giá giả định **26.000đ/USD** (chưa kiểm lại).

| Model | Vào | Đọc từ bộ nhớ đệm | Ra | Nguồn | Ghi chú |
|---|---|---|---|---|---|
| Claude Sonnet 5.5 | 2,00 | 0,10 | 10,00 | Bảng giá trong kỹ năng Claude API (lưu 03/11) và các bài giá bên thứ ba | Các nguồn **mâu thuẫn** về giá đọc đệm (0,10 hay 0,20); cần đối chiếu trang giá Anthropic trước khi cấu hình |
| Claude Opus 5.5 | 4,00 | 0,20 | 20,00 | như trên | Giảm từ 5/25 của Opus 5. **Không tắt được suy luận**; mặc định mức `medium`; token suy luận tính như token ra |
| DeepSeek V4-Pro-0813 (giờ cao điểm) | 1,32 | 0,044 | 3,96 | Trang giá chính thức `api-docs.deepseek.com/quick_start/pricing` |  |
| DeepSeek V4-Pro-0813 (giờ thấp điểm) | 0,66 | 0,022 | 1,98 | như trên | Bằng một nửa giá cao điểm |
| DeepSeek Flash V4.1 (chính thức) | 0,30 / 0,15 | 0,006 / 0,003 | 1,20 / 0,60 | như trên (cao điểm / thấp điểm) | Route staging hiện đọc giá OpenRouter 0,0505 vào, 0,48 ra: rẻ hơn giá chính thức |

- **Tên model:** trang chính thức chỉ gọi **Flash** là V4.1; **Pro là "V4-Pro-0813"**. Không thấy "V4.1 Pro". Nếu Owner nói tới một model khác, cần gửi tên chính xác để tra lại.
- **Giờ cao điểm DeepSeek** (UTC 01–04 và 06–10, thứ Hai đến thứ Sáu, trừ lễ Trung Quốc) tương ứng **8–11 giờ và 13–17 giờ ở Việt Nam, ngày thường**. Buổi tối Việt Nam (19–23 giờ = UTC 12–16) và cuối tuần là **thấp điểm**. Các bảng dưới dùng giá **cao điểm** (thận trọng); thực tế có thể rẻ hơn tới một nửa.
- Giá model đổi liên tục (DeepSeek đã đổi cấu trúc giá tháng 8/2026). Vì vậy bảng giá Nil phải **do Admin giữ, có phiên bản** (mục 4.3).

## 2. Chi phí một lượt và số Nil (ƯỚC TÍNH)

**Cách dựng:** kích thước token từ báo cáo 04/12 (bảng 4: chat nhẹ 2.400 vào + 350 ra; lá làm rõ 3.800 + 300; Hội đồng 3.700 + 1.000; phân tích sâu 9 phần 6.700 + 3.300, chưa xây). **Bộ nhớ đệm:** 60% token vào của chat, lá làm rõ, Hội đồng đọc từ đệm (phần đầu prompt cố định); phân tích sâu 0% (ngữ cảnh mỗi lần một khác). **Suy luận:** Opus ra ×2 để bù token suy luận (giả định); Sonnet chat tắt suy luận bằng `between_tools`; DeepSeek không cộng. Mỗi Nil = 20đ chi phí. Số Nil làm tròn lên.

| Loại lượt | Route staging hiện tại | DeepSeek V4-Pro | Sonnet 5.5 | Opus 5.5 |
|---|---|---|---|---|
| Chat nhẹ với người dẫn | 6đ (1 Nil) | 71đ (4 Nil) | **145đ (8 Nil)** | 471đ (24 Nil) |
| Lá làm rõ (lời đọc) | 7đ (1 Nil) | 86đ (5 Nil) | **163đ (9 Nil)** | 482đ (25 Nil) |
| Hội đồng 3 người dẫn | 15đ (1 Nil) | 156đ (8 Nil) | **343đ (18 Nil)** | 1.205đ (61 Nil) |
| Phân tích sâu 9 phần | 50đ (3 Nil) | 570đ (29 Nil) | 1.206đ (61 Nil) | **4.129đ (207 Nil)** |

In đậm là phương án đề xuất cho từng tính năng (mục 6). Mức cao (lịch sử đầy, nhiều người dẫn) cao hơn khoảng 1,6 đến 1,9 lần.

**Độ nhạy của dòng đắt nhất (Opus, phân tích sâu, token trung bình):** suy luận ×1 → 2.400đ; ×2 → 4.100đ; ×3 → 5.800đ. Nếu tiếng Việt tốn token hơn 36% (2,2 ký tự mỗi token thay vì 3): ×2 → 5.600đ. **Khoảng chắc chắn hơn: 2.400đ đến 8.000đ mỗi phân tích sâu Opus.** Đây là con số quan trọng nhất cần đo thật.

**Lượt đắt nhất có thể xảy ra (trần token ra):** Sonnet chat chạm trần 2.000 token ra ≈ 744đ (≈ 37 Nil); Opus phân tích sâu với 12.000 token ra gồm suy luận ≈ 7.200đ (≈ 359 Nil).

## 3. Một người dùng tốn bao nhiêu mỗi tháng (ƯỚC TÍNH, hành vi giả định)

Hai chân dung giả định (CHƯA BIẾT hành vi thật): **điển hình** = 60 tin chat, 10 lá làm rõ, 4 Hội đồng, 3 phân tích sâu; **nặng** = 400 chat, 40 lá làm rõ, 20 Hội đồng, 15 phân tích sâu. Thực nhận Premium tháng ≈ 78.000đ.

| Phương án model | Điển hình | Nặng (nếu không có bể) |
|---|---|---|
| A. Chat, lá làm rõ, Hội đồng = Sonnet; phân tích sâu = Opus | **24.100đ (31% thực nhận, 1.200 Nil)** | 133.000đ (171%) |
| B. Như A, nhưng lá làm rõ = DeepSeek Pro | 23.300đ (30%) | 130.000đ (167%) |
| C. Mọi thứ = DeepSeek Pro | 7.400đ (9,5%) | 43.000đ (56%) |
| D. Như A, nhưng Hội đồng = Opus | 27.500đ (35%) | 150.000đ (193%) |

- Người dùng **điển hình** ở phương án A tốn khoảng 31% thực nhận, **hơi trên** mục tiêu 25–30% của chiến lược 15/11; người **nặng** tốn gần gấp đôi thực nhận. Vì vậy **bể Nil phải là trần cứng**, không phải gợi ý.
- Phân tích sâu bằng Opus chiếm phần lớn chi phí ở phương án A (3 lượt ≈ 12.400đ trong 24.100đ). Đây là chỗ cần quyết (mục 6).

## 4. Phương pháp tính tiền: đề xuất và so sánh

### 4.1 Bốn cách tính

| Cách | Mô tả | Ưu | Nhược |
|---|---|---|---|
| 1. Giá phẳng theo tính năng | Mỗi tính năng một giá cố định | Dễ hiểu, dễ code | Chat dài hay ngắn, suy luận Opus ×1 hay ×3 cùng giá: lỗ khi nặng, người dùng thiệt khi nhẹ; đổi model phải đổi cả bảng giá |
| 2. Hạng nhẹ/vừa/sâu | Giá theo hạng ước lượng trước lượt | Người dùng hình dung được | Ước lượng sai là lỗ hoặc bị chê; vẫn phải đối soát token thật |
| 3. **Trừ theo token thật sau lượt, qua bảng giá Nil** | `Nil = ⌈ chi phí theo bảng giá ÷ 20đ ⌉` | Đúng ý Owner; đổi model tự đúng; công bằng giữa lượt nhẹ và nặng | Cần bảng giá, ghi token chuẩn xác, xử lý vượt số dư |
| 4. **Cách 3 + sàn, trần và giữ chỗ** (đề xuất) | Cách 3, cộng mức tối thiểu mỗi lượt, trần token mỗi lượt, giữ chỗ trước lượt | Chặn thua lỗ và lạm dụng mà vẫn đúng ý Owner | Thêm vài tham số Admin |

### 4.2 Công thức đề xuất

1. **Mỏ neo:** `U = 20đ` chi phí AI thật cho 1 Nil (Admin giữ, đổi qua bản nháp → xuất bản → nhật ký). Tương thích công thức mục 3.2a: `U = T × P ÷ k` với `T = 1.000`, `k = 5`, `P` = giá trộn của Sonnet 5.5 (26% token ra) ≈ 21,2đ; đề xuất **làm tròn và đóng đinh 20đ** để không đổi theo giá Sonnet. Hệ số 5 của Owner giữ nguyên nghĩa: nếu bán Nil rời, giá bán gợi ý **≥ 5 × 20đ = 100đ/Nil** (mục 5.2).
2. **Chi phí tính Nil của một lượt** `C = vào × r_vào + đệm_đọc × r_đệm + đệm_ghi × r_ghi + ra × r_ra`, trong đó `r` là **giá trong bảng giá Nil của model đó** = giá niêm yết × tỉ giá × **hệ số đệm an toàn 1,10** (bù tỉ giá, đếm token lệch, thử lại). Token ra **gồm token suy luận**.
3. `Nil tính = max( sàn của tính năng, ⌈ C ÷ U ⌉ )`. Sàn đề xuất: chat 2 Nil, lá làm rõ 3 Nil, Hội đồng 5 Nil, phân tích sâu 30 Nil (tránh lượt "gần như 0" và giữ nhịp).
4. **Tính từ bảng giá Nil, không tính từ hóa đơn nhà cung cấp.** Giá Nil của người dùng không rung theo tỉ giá hay theo việc đi qua OpenRouter hay gọi thẳng. **Chi phí thật** (theo hóa đơn hoặc theo số liệu `usage`) vẫn được lưu riêng để báo cáo biên lợi nhuận.
5. Sổ cái lưu theo **0,01 Nil** như mục 3.6; Admin nói bằng Nil nguyên.

### 4.3 Xử lý "lượt cuối vượt số dư" (Owner chấp nhận rủi ro này)

| Cách | Mô tả | Đánh giá |
|---|---|---|
| a. Giữ chỗ mức cao (p95) | Chỉ chạy nếu còn đủ Nil cho kịch bản xấu | An toàn nhất nhưng chặn cả người còn Nil; Opus phân tích sâu cần ≥ 360 Nil mới được chạy; bể thừa lại nhiều, trải nghiệm kém |
| b. **Giữ chỗ mức trung vị, chốt theo thật, vượt thì xóa về 0** (đề xuất) | Trước lượt giữ `H` = Nil trung vị của tính năng; sau lượt trừ số thật; nếu số thật lớn hơn số dư thì số dư = 0 và ghi "phần vượt đã hấp thụ" vào sổ để báo cáo | Hợp ý Owner; chi phí tối đa mỗi kỳ = bể + một lần vượt; không hiện nợ |
| c. Không giữ chỗ, chỉ cần số dư > 0 | Đơn giản nhất | **Có kẽ hở:** mở nhiều lượt cùng lúc, mỗi lượt đều thấy số dư > 0 và đều vượt |
| d. Ghi nợ sang kỳ sau | Số dư âm trừ vào kỳ sau | Phức tạp, khó giải thích, rủi ro với chính sách cửa hàng; không đề xuất |

**Quy tắc đề xuất kèm cách b:**

- **Mức giữ chỗ `H` trung vị:** chat 8 Nil, lá làm rõ 9, Hội đồng 18, phân tích sâu Opus ≈ 200 (phân tích sâu Sonnet 60).
- **Một lượt AI đang chạy mỗi người** (khóa ở máy chủ); lượt thứ hai chờ hoặc từ chối nhẹ nhàng. Chặn kẽ hở (c).
- **Trần token ra mỗi lượt gồm suy luận** (chat 2.000; phân tích sâu 12.000) và đặt mức suy luận rõ ràng: Opus 5.5 `low` hoặc `medium`, **không** để mặc định; Sonnet 5.5 chat dùng `between_tools`. Đây là cách chặn lượt vượt quá lớn.
- **Phần vượt tối đa** (ƯỚC TÍNH): Sonnet chat tối đa ≈ 37 Nil trừ 8 đã giữ ⇒ ≈ 29 Nil ≈ 580đ (< 1% thực nhận); Opus phân tích sâu 359 Nil trừ 200 đã giữ ⇒ ≈ 160 Nil ≈ 3.200đ (≈ 4%). Mỗi kỳ chỉ xảy ra một lần vì sau đó số dư về 0 và không còn lượt nào được bắt đầu.
- **Hủy giữa chừng:** nếu người dùng thoát khi model đang trả lời mà nhà cung cấp vẫn tính token, vẫn trừ phần token đã phát sinh.
- **Lỗi hệ thống, model không trả:** hoàn hết (đúng mục 3.5a); lá làm rõ giữ nguyên.
- **Khung ngày 15% bể:** phần vượt cuối ngày cũng trừ vào bể tháng, nên không thành lối thoát.

## 5. Gói mua thành Nil

### 5.1 Gói đăng ký (đề xuất)

Thực nhận lấy theo giả định chiến lược 15/11 (phí cửa hàng 15% và thuế; kế toán chưa xác nhận). Chi phí xấu nhất = dùng hết bể, 20đ/Nil.

| Gói | Giá | Thực nhận ≈/tháng | Nil cấp mỗi chu kỳ | Chi phí xấu nhất | % thực nhận | Kỳ vọng thực dùng (40–60% bể) |
|---|---|---|---|---|---|---|
| Premium tháng | 99.000đ | 78.000đ | **2.000** | 40.000đ | 51% | 16.000–24.000đ (21–31%) |
| Premium năm (cấp theo tháng) | 799.000đ | ≈ 52.000đ | **1.300** | 26.000đ | 50% | 10.400–15.600đ |
| Free | 0đ | 0đ | **300** (trần ngày 30) | gần 0 (chỉ rút lá, không gọi AI) | – | – |
| Dùng thử Premium (nếu có) | 0đ | 0đ | **400** cho cả kỳ thử | ≈ 8.000đ mỗi người thử | – | Cần tỉ lệ chuyển đổi: CHƯA BIẾT |

Bể 2.000 Nil mua được (nếu dồn hết vào một loại, phương án A): khoảng **275 tin chat**, hoặc **245 lá làm rõ**, hoặc **116 Hội đồng**, hoặc **9 phân tích sâu Opus** (≈ 33 nếu phân tích sâu chạy Sonnet, ≈ 70 nếu chạy DeepSeek Pro). Khung ngày 15% (300 Nil) giữ việc chi tiêu mượt.

### 5.2 Gói nạp thêm (tùy chọn, chưa có trong kế hoạch)

Nếu sau này bán Nil rời (cần Owner duyệt riêng, kèm sản phẩm trên Play Console): giá bán gợi ý **≥ 100đ/Nil** (hệ số 5 của Owner), người mua nạp thường dùng gần hết nên chi phí kỳ vọng ≈ xấu nhất.

| Gói nạp | Nil | Chi phí xấu nhất | % thực nhận (≈ 38.600đ cho 49.000đ) |
|---|---|---|---|
| 49.000đ | 490 | 9.800đ | 25% |
| 99.000đ | 990 | 19.800đ | 25% |
| 199.000đ | 1.990 | 39.800đ | 25% |

Chênh với gói đăng ký (2.000 Nil cho 99.000đ, gấp đôi) là có chủ ý: gói đăng ký trông cậy vào việc nhiều người không dùng hết. Nil nạp đề xuất **hết hạn sau 12 tháng**, không hoàn, không có giá trị tiền (như hai hãng), dùng **sau** bể tháng.

## 6. Chọn model cho từng tính năng (cần Owner quyết)

| Tính năng | Đề xuất | Lý do | Phương án khác |
|---|---|---|---|
| Chat với người dẫn | **Sonnet 5.5**, suy luận tắt (`between_tools`) | Chất lượng giọng nhân vật, ≈ 145đ mỗi lượt | DeepSeek Pro rẻ gấp 2 (71đ); cần thử so chất lượng |
| Lá làm rõ | **Sonnet 5.5** | Lời đọc ngắn, cần nhất quán với phần đã đọc | DeepSeek Pro (86đ) nếu chất lượng đạt |
| Hội đồng | **Sonnet 5.5** | 343đ; trên Opus tốn 3,5 lần | Opus nếu cần suy luận sâu hơn (1.205đ) |
| Phân tích sâu 9 phần | Cần chọn: **Opus 5.5** (≈ 4.100đ, 207 Nil), hoặc **Sonnet** (≈ 1.200đ, 61 Nil), hoặc **hai bước**: Opus lập dàn ý ngắn rồi DeepSeek Pro viết các phần (ƯỚC TÍNH ≈ 2.800đ, chưa kiểm chứng) | Đây là điểm quyết định biên lợi nhuận và "sàn trải nghiệm" | Giữ Opus cho phân tích sâu nhưng giới hạn số lượt mỗi kỳ (ví dụ 5 lượt) và nói rõ trong màn mua |
| Nội dung dài, văn phong (nếu có) | DeepSeek Pro | Rẻ, Owner nói chất lượng nội dung tốt | Cần so chất lượng bằng hội đồng nội dung |

## 7. Điều cần đo trước khi khóa số (mẻ thử có giám sát)

Đề xuất một mẻ khoảng 40 lượt trên dự án QA, **Owner duyệt trước ngân sách** (ước 30.000–60.000đ, khoảng 1–2,5 USD, ƯỚC TÍNH): 10 chat, 5 lá làm rõ, 5 Hội đồng, 5 phân tích sâu, mỗi loại trên đúng model production. Ghi lại: số token vào, token đệm, token ra và **token suy luận**, tỉ lệ ký tự trên token tiếng Việt, độ trễ, chi phí theo nhà cung cấp. Câu hỏi cần trả lời:

1. Token suy luận của Opus 5.5 và Sonnet 5.5 là bao nhiêu ở mức `low` và `medium`, và có nằm trong `usage.output_tokens` không?
2. Tỉ lệ đọc từ bộ nhớ đệm thật cho chat có lịch sử và prompt hồ sơ người dẫn?
3. Qua OpenRouter hay gọi thẳng nhà cung cấp: khác bao nhiêu về giá, về trường `usage`, về phí? (**CHƯA BIẾT**; đi thẳng cần khóa API mới, việc đặt bí mật cần Owner duyệt riêng.)
4. Chất lượng giọng nhân vật và nội dung giữa Sonnet và DeepSeek Pro trên cùng prompt (hội đồng nội dung).

## 8. Quyết định cần Owner

1. **Mỏ neo:** đóng đinh 1 Nil = 20đ chi phí thật (thay vì neo vào một model)? Hay giữ nguyên "hạng chuẩn = Sonnet 5.5 và theo giá hiện hành"?
2. **Bảng giá Nil và hệ số đệm 1,10**; sàn mỗi lượt (chat 2, lá làm rõ 3, Hội đồng 5, phân tích sâu 30).
3. **Quy tắc lượt cuối:** giữ chỗ trung vị, xóa phần vượt về 0, một lượt chạy cùng lúc, trần token gồm suy luận (mục 4.3).
4. **Model theo tính năng** (mục 6), nhất là phân tích sâu: Opus, Sonnet hay hai bước; có giới hạn số lượt không.
5. **Bể:** Premium tháng 2.000, năm 1.300, Free 300, thử 400 (mục 5.1). Có bán gói nạp không (mục 5.2).
6. **Đường gọi model production:** qua OpenRouter hay gọi thẳng Anthropic và DeepSeek (cần bí mật và deploy, mỗi việc Owner duyệt).
7. **Duyệt mẻ thử đo chi phí thật** và ngân sách (mục 7).

## 9. Đã kiểm chứng / chưa kiểm chứng

**Đã kiểm chứng:** giá DeepSeek (trang chính thức, ngày 05/12/2026, qua công cụ đọc trang nên có thể lệch chữ), giá Sonnet 5.5 và Opus 5.5 theo kỹ năng Claude API (lưu 03/11/2026) và tìm kiếm web (nguồn bên thứ ba; mâu thuẫn về giá đọc đệm). Toán số học trong các bảng được chạy lại bằng một đoạn mã (không lưu trong repo).

**Chưa kiểm chứng:**
- **Không có số đo thật** về token, suy luận, đệm và hành vi người dùng; mọi chi phí là ƯỚC TÍNH, có thể lệch rất lớn ở dòng Opus (khoảng 2.400đ đến 8.000đ).
- Tỉ giá 26.000đ/USD, thực nhận 78.000đ/52.000đ (kế toán chưa xác nhận), giá Premium 99.000/799.000đ (chưa có gói trên Play Console).
- Tên và giá "DeepSeek Pro v4.1" chưa khớp trang chính thức (chỉ thấy V4-Pro-0813).
- Chất lượng nội dung của từng model chưa được so sánh; phương án "hai bước" chưa thử.
- Chưa có mã, SQL hay cấu hình nào; mọi con số là đề xuất cho Owner.
