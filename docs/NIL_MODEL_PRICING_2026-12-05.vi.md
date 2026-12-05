# Nil khi chạy model production (Sonnet 5.5, Opus 5.5, DeepSeek Pro): cách quy đổi và cách tính tiền (05/12/2026)

**Người nhận:** Owner · **Trạng thái:** đề xuất để Owner review, **chưa** thành cấu hình, chưa có mã · **Bản 2 (05/12, sau phản hồi Owner): thêm hệ số ×3, phí nền tảng, VAT, tỷ giá và phương án gói, xem mục 10; mục 10 thay các số Nil, bể và gói ở mục 4.2–4.3, 5 và 8.** · Bổ sung (không thay) mục 3.2a của [NIL_STRATEGY_V2_2026-12-03.vi.md](NIL_STRATEGY_V2_2026-12-03.vi.md) và [NIL_COST_MEASUREMENT_2026-12-04.vi.md](NIL_COST_MEASUREMENT_2026-12-04.vi.md).

**Nhãn:** **GIÁ ĐÃ TRA** = lấy từ trang giá hoặc nguồn có thể mở lại, ngày 05/12/2026; **ƯỚC TÍNH** = tôi tính từ giá đó và kích thước prompt trong mã (chưa có số đo thật); **CHƯA BIẾT** = chưa có dữ liệu. Người dùng không bao giờ thấy số Nil; mọi số Nil dưới đây chỉ cho Owner và Admin.

## Sáu dòng kết luận

1. **Chi phí một lượt tăng mạnh, nên Nil phải có "mỏ neo bằng đồng", không neo vào một model.** Một lượt chat với Sonnet 5.5 ≈ 145đ (route staging hiện tại ≈ 6đ, chênh khoảng 24 lần); một phân tích sâu bằng Opus 5.5 ≈ 4.100đ (route hiện tại ≈ 50đ, chênh khoảng 80 lần). Đề xuất đóng đinh **1 Nil = 20đ chi phí AI thật** (ƯỚC TÍNH, ≈ đúng công thức 1.000 token chuẩn ÷ 5 của Owner khi chuẩn là Sonnet 5.5). Đổi model về sau không đổi giá trị Nil, chỉ đổi số Nil mỗi lượt tốn.
2. **Phương pháp tính tiền đề xuất: trừ theo token thật sau khi model trả kết quả** (đúng ý Owner), qua **một bảng giá Nil theo từng model** (token vào, token đọc từ bộ nhớ đệm, token ra) do Admin giữ có phiên bản; thêm **mức tối thiểu mỗi lượt**, **trần token mỗi lượt** và **giữ chỗ nhẹ** trước lượt.
3. **Chấp nhận lượt cuối vượt số dư là ổn, nếu có ba ràng buộc:** (a) chỉ cho bắt đầu khi số dư còn đủ mức giữ chỗ (≈ chi phí trung vị của tính năng đó); (b) mỗi người chỉ có **một lượt AI đang chạy** cùng lúc; (c) phần vượt **xóa về 0, không ghi nợ**, không hiện số âm. Khi đó chi phí xấu nhất mỗi người mỗi kỳ = bể + **tối đa một phần vượt** (≈ 4% thực nhận với Opus, ≈ 1% với Sonnet).
4. **[Bản 1, đã thay bằng dòng 6 và mục 10]** Bể Nil đề xuất ban đầu: Premium tháng 2.000 Nil, năm 1.300 Nil/tháng, Free 300 Nil. Bản đó chỉ nhân lãi khoảng **1,8 lần** ở mức dùng hết bể, chưa phải ×3 (mục 10.1).
5. **Với model production, "sàn trải nghiệm" cũ (≥ 20 phân tích sâu mỗi tháng) không còn khả thi nếu phân tích sâu chạy Opus 5.5:** 20 lượt × 4.100đ ≈ 82.000đ, vượt cả thực nhận. Với hệ số ×3, bể Premium tháng mua được khoảng **5 phân tích sâu Opus**, hoặc 18 phân tích sâu Sonnet. Owner cần chọn mô hình cho phân tích sâu (mục 6 và 10.8).
6. **Bản 2 (hệ số ×3 sau phí nền tảng):** Nil tính = ⌈ 3 × chi phí thật ÷ 20đ ⌉; bể = thực nhận ÷ 20. Thực nhận của gói 99.000đ chỉ còn **≈ 72.500đ** (không phải 78.000đ) sau VAT, phí Google Play, RevenueCat, đổi tiền và hoàn tiền (ƯỚC TÍNH). Bể Premium tháng **3.600 Nil** (ngân sách AI ≈ 24.200đ, đúng 1/3 thực nhận). Giữ phương án mô hình "Sonnet cho mọi tính năng, Opus chỉ là tùy chọn" thì người điển hình dùng khoảng 70% bể; người khám phá đầu kỳ cần gấp 1,6 lần bể nên cần gói thêm. Chi tiết và các phương án gói ở mục 10.
7. **Chưa đo chi phí thật của các model này.** Cần một mẻ thử có giám sát (ước khoảng 1 đến 2,5 USD) để biết token thật, **token suy luận có tính vào token ra không** (Opus 5.5 không tắt được suy luận), tỉ lệ dùng bộ nhớ đệm và cách đếm token tiếng Việt, trước khi khóa số.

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

> **Bản 1.** Công thức dưới đây tính Nil = chi phí ÷ 20đ (hệ số 1×). Bản hiện hành (hệ số ×3, chi phí thật gồm phí mua token) ở mục 10.2; các số sàn và mức giữ chỗ bằng Nil ở mục này và 4.3 phải nhân khoảng 3 (mục 10.5).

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

> **Bản 1, đã được thay bởi mục 10.** Các bảng 5.1 và 5.2 dùng thực nhận 78.000đ và hệ số 1×; giữ lại để so sánh.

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

> **Bản 1.** Danh sách quyết định hiện hành nằm ở mục 10.11; các điểm 1, 2, 3, 6, 7 dưới đây vẫn đúng, điểm 4 và 5 được thay.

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
- Phần phí nền tảng, VAT và tỷ giá bổ sung ở mục 10.12.

## 10. Rà soát giá sau phản hồi Owner: hệ số ×3, phí nền tảng, gói (05/12/2026)

Owner yêu cầu: (1) Nil tính phải bằng chi phí token ×3; (2) tính cả tỷ giá, phí Google Play và các khoản nền tảng; (3) nếu sau khi trừ mà bể chỉ đủ dùng ít thì chỉnh giá hoặc thêm gói cho nhóm cần dùng nhiều ở giai đoạn đầu, để trải nghiệm liền mạch, không gây ức chế. Mục này trả lời ba ý đó và **thay** các số Nil, bể và gói ở mục 4.2–4.3, 5 và 8. Số liệu tính bằng một đoạn mã (không lưu trong repo); toàn bộ là ƯỚC TÍNH trừ khi ghi GIÁ ĐÃ TRA.

### 10.1 Công thức bản 1 đã có hệ số ×3 chưa? Chưa

- Bản 1 tính **Nil = chi phí ÷ 20đ** (hệ số 1×) rồi cộng hệ số đệm 1,10. Hệ số 1,10 là **bù chi phí** (tỷ giá, phí mua token), **không phải lãi**.
- Lãi của bản 1 chỉ nằm gián tiếp ở **cỡ bể**: 2.000 Nil × 20đ = 40.000đ chi phí tối đa trên 99.000đ. Trên thực nhận 78.000đ (giả định 15/11) là **×1,95**; trên thực nhận đã trừ đủ phí ở mục 10.3 (≈ 72.500đ) chỉ còn **×1,8**. Tức bản 1 chưa đạt mong muốn ×3.
- Giả định thực nhận 78.000đ của chiến lược 15/11 cũng hơi lạc quan: tính lại đủ các khoản còn ≈ **72.500đ**.

### 10.2 Quy tắc bản 2 (đề xuất)

1. **Chi phí thật của một lượt** `C = giá niêm yết × tỷ giá 26.000đ × 1,10`, trong đó 1,10 là **phí mua token** (OpenRouter thu 5,5% khi nạp tiền, cộng phí thẻ và đổi ngoại tệ khoảng 3 đến 5%; nếu gọi thẳng nhà cung cấp thì thấp hơn, xem 10.10). Đây là "chi phí token" theo ý Owner.
2. **Nil tính = max( sàn, ⌈ 3 × C ÷ 20đ ⌉ )**. Nghĩa là mỗi Nil là **20đ giá trị ghi sổ** và chỉ chứa **6,67đ chi phí thật**.
3. **Bể mỗi kỳ = thực nhận ÷ 20đ** (làm tròn xuống số đẹp). Ở mức dùng hết bể, chi phí AI = đúng 1/3 thực nhận; còn 2/3 để trả cho phần cố định (Supabase, Vercel, Resend, hỗ trợ), thuế thu nhập doanh nghiệp (trên lợi nhuận, không tính ở đây) và lợi nhuận.
4. **Tính trên thực nhận, không tính trên giá niêm yết 99.000đ.** Nếu tính ×3 trên giá niêm yết, ngân sách AI là 33.000đ thay vì 24.200đ và chỉ còn ×2,2 trên thực nhận; tôi đề xuất tính trên thực nhận cho an toàn.
5. Các phần khác của bản 1 **giữ nguyên**: giữ chỗ trung vị, một lượt AI mỗi người, trần token ra gồm suy luận, xóa phần vượt về 0, khung ngày 15%, hoàn khi lỗi hệ thống. Phần vượt tối đa tính bằng **đồng thật** không đổi (≈ 580đ Sonnet; ≈ 3.200đ Opus, khoảng 4,4% thực nhận); chỉ số Nil nhân khoảng 3.

### 10.3 Từ giá bán đến thực nhận (ƯỚC TÍNH, mỗi tháng)

| Khoản | 99.000đ/tháng | 799.000đ/năm (÷12) | 999.000đ/năm (÷12) |
|---|---|---|---|
| Giá khách trả | 99.000 | 66.583 | 83.250 |
| − VAT 10% (giả định giá đã gồm VAT) | −9.000 | −6.053 | −7.568 |
| − Phí Google Play 15% | −13.500 | −9.080 | −11.352 |
| − RevenueCat 1% | −900 | −605 | −757 |
| − Đổi tiền/chuyển tiền ~1% | −765 | −515 | −643 |
| − Hoàn tiền, chargeback ~3% | −2.295 | −1.544 | −1.930 |
| **Thực nhận** | **≈ 72.500** | **≈ 48.800** | **≈ 61.000** |
| Ngân sách AI thật (÷3) | **≈ 24.200** | ≈ 16.300 | ≈ 20.300 |
| Bể Nil (÷20) | **3.627, làm tròn 3.600** | 2.439, làm tròn 2.400 | 3.050, làm tròn 3.000 |

Kịch bản lệch (99.000đ): VAT **cộng thêm** chứ không nằm trong giá → thực nhận ≈ **79.800đ**; người bán là cá nhân hoặc hộ kinh doanh bị Google khấu trừ 2% → ≈ **70.700đ**; hoàn tiền 8% thay vì 3% → ≈ **68.700đ** (ngân sách AI ≈ 22.900đ). **Đề xuất cấu hình theo mức bảo thủ 72.500đ**; nếu kế toán xác nhận cao hơn thì tăng bể sau, không giảm quyền lợi của người đã mua.

### 10.4 Các khoản nền tảng và rủi ro đã rà

| Khoản | Mức | Nhãn | Ghi chú |
|---|---|---|---|
| Phí Google Play cho thuê bao | **15%** | GIÁ ĐÃ TRA (trang trợ giúp Play) | Mô hình mới từ 2026 ở Mỹ, Anh, EEA là 10% + 5% phí thanh toán = vẫn 15%. Mức áp dụng riêng cho Việt Nam CHƯA XÁC NHẬN trong Play Console. Gói nạp (không phải thuê bao) 15% cho 1 triệu USD đầu mỗi năm, sau đó 30%: còn rất xa |
| VAT dịch vụ số Việt Nam | **10%** | GIÁ ĐÃ TRA (Luật 48/2024, hiệu lực 01/07/2025) | Một trang Google cũ nói 5%. **CHƯA BIẾT** giá Play Việt Nam đã gồm VAT hay cộng thêm: cần xem cài đặt thuế trong Play Console và hỏi kế toán |
| Khấu trừ thuế người bán | 2% (cá nhân/hộ kinh doanh bán cho người dùng Việt Nam) | GIÁ ĐÃ TRA (trang Play) | Không áp dụng nếu bán dưới tên công ty; CHƯA BIẾT hình thức pháp lý bên phát hành |
| RevenueCat | **1%** doanh thu theo dõi, **trên toàn bộ** tháng, khi vượt 2.500 USD/tháng (≈ 65 triệu đồng, khoảng 700 người đăng ký); dưới ngưỡng miễn phí | GIÁ ĐÃ TRA (trang giá, tài liệu chính thức) | Một bài bên thứ ba nói "chỉ phần vượt"; tài liệu chính thức nói toàn bộ |
| OpenRouter | **5,5%** khi nạp (tối thiểu 0,80 USD), không hoàn | GIÁ ĐÃ TRA (FAQ chính thức) | Gọi thẳng Anthropic/DeepSeek bỏ khoản này nhưng cần khóa API mới (Owner duyệt riêng) |
| Phí thẻ và đổi ngoại tệ khi trả hóa đơn AI bằng USD | ~3% | ƯỚC TÍNH | Tùy ngân hàng/thẻ |
| Thuế nhà thầu nước ngoài với hóa đơn AI | 0 đến 10% | **CHƯA BIẾT** | Nhà cung cấp nước ngoài không đăng ký thuế ở Việt Nam có thể khiến bên mua phải khấu trừ; hỏi kế toán |
| Tỷ giá | Tỷ giá trung tâm 25.617đ/USD (15/09/2026, không tìm được số tháng 12); tôi dùng 26.000đ | GIÁ ĐÃ TRA (tin báo chí) / ƯỚC TÍNH | Google đổi tiền theo tỷ giá lúc khách mua; giá bán bằng đồng cố định còn hóa đơn AI bằng USD |
| Ngưỡng chi trả Play | tối thiểu 100 USD | GIÁ ĐÃ TRA | Không ảnh hưởng giá |

### 10.5 Nil mỗi lượt theo bản 2 (hệ số ×3, chi phí thật gồm 1,10)

| Loại lượt | Sonnet 5.5 (đồng thật → Nil) | DeepSeek Pro | Opus 5.5 | Route rẻ hiện tại ("chế độ nhẹ") |
|---|---|---|---|---|
| Chat nhẹ | 159đ → **24** | 78đ → 12 | 518đ → 78 | 7đ → 2 |
| Lá làm rõ | 179đ → **27** | 94đ → 15 | 530đ → 80 | 7đ → 2 |
| Hội đồng | 377đ → **57** | 172đ → 26 | 1.326đ → 199 | 17đ → 3 |
| Phân tích sâu 9 phần | 1.327đ → **200** | 627đ → 95 | **4.542đ → 682** | 55đ → 9 |

Sàn mỗi lượt (nhân ≈ 3 so với bản 1): chat 6, lá làm rõ 9, Hội đồng 15, phân tích sâu 90. Mức giữ chỗ trung vị: chat 24, lá làm rõ 27, Hội đồng 57, phân tích sâu Sonnet 200, phân tích sâu Opus 680.

### 10.6 Bể Premium tháng 99.000đ (3.600 Nil) mua được gì

Nếu dồn hết vào một loại (mô hình Sonnet): **150 tin chat**, hoặc **133 lá làm rõ**, hoặc **63 Hội đồng**, hoặc **18 phân tích sâu Sonnet** (**5 phân tích sâu Opus**). Bản 1 cho gấp khoảng 1,8 lần (275 tin chat): hệ số ×3, thực nhận thấp hơn và phí mua token 1,10 làm bể nhỏ đi khoảng 45% (ngân sách AI thật giảm từ 40.000đ xuống 24.200đ).

### 10.7 Bể này có đủ cho người dùng thật không (chân dung giả định)

Chi phí thật mỗi tháng so với bể 99.000đ (ngân sách 24.200đ). Điển hình = 60 chat, 10 lá làm rõ, 4 Hội đồng, 3 phân tích sâu; **khám phá đầu kỳ** = 150, 20, 8, 6; nặng = 400, 40, 20, 15. Hành vi thật **CHƯA BIẾT**.

| Bản đồ model | Điển hình | Khám phá đầu kỳ | Nặng |
|---|---|---|---|
| A. Sonnet; phân tích sâu = Opus | 26.500đ = **109%** | 57.700đ = 239% | 146.500đ = 606% |
| **S. Sonnet cho mọi tính năng, phân tích sâu = Sonnet** | 16.800đ = **70%** | 38.400đ = **159%** | 98.300đ = 406% |
| H. Chat = Sonnet; lá làm rõ và phân tích sâu = DeepSeek Pro | 13.900đ = 57% | 32.500đ = 135% | 84.400đ = 349% |
| C. Mọi thứ = DeepSeek Pro | 8.200đ = 34% | 18.700đ = 77% | 47.700đ = 197% |

**Kết luận:** (a) Phương án A (phân tích sâu Opus) **không còn khả thi** trong gói 99.000đ: người điển hình đã dùng hết bể. (b) Phương án S vừa đủ cho người điển hình (còn 30% dư) nhưng người khám phá đầu kỳ cần gấp 1,6 lần. (c) Người nặng cần gấp 4 lần: không thể phục vụ bằng gói 99.000đ ở mọi mô hình; phải bằng gói thêm hoặc gói cao hơn, hoặc chấp nhận hết bể (kèm chế độ nhẹ, 10.9).

### 10.8 Phương án gói (đề xuất để Owner chọn)

| | **P1. Một gói + gói thêm (đề xuất khởi đầu)** | P2. Thêm gói cao "Premium Plus" | P3. Một gói giá cao hơn |
|---|---|---|---|
| Premium tháng | 99.000đ, **3.600 Nil** | 99.000đ, 3.600 Nil | 149.000đ, **5.400 Nil** (thực nhận ≈ 109.000đ) |
| Gói cao | không | 199.000đ, **7.200 Nil** (thực nhận ≈ 145.800đ) | không |
| Premium năm | **999.000đ, 3.000 Nil/tháng** (thay 799.000đ) | như P1 | 1.490.000đ gợi ý, ≈ 4.500 Nil/tháng (thực nhận ≈ 91.000đ/tháng) |
| Gói thêm (chỉ người đang có Premium) | 49.000đ → **1.600**; 99.000đ → **3.300**; 199.000đ → **6.600** Nil | như P1 | như P1 |
| Người khám phá (cần 5.800 Nil) | 99.000đ + 1 gói thêm 99.000đ (6.900) | Plus 199.000đ (7.200 đủ) | 5.400 (thiếu 6%) |
| Rủi ro | Người mới có thể thấy "mua thêm" là phí phụ | Hai tầng giá, giải thích phức tạp hơn | Giá cao hơn gấp rưỡi, rủi ro chuyển đổi (CHƯA BIẾT) |

Chi tiết cần biết:

- **Gói năm 799.000đ không đủ:** thực nhận chỉ ≈ 48.800đ/tháng, bể 2.400 Nil, ngân sách AI 16.300đ, trong khi người điển hình (bản đồ S) tốn 16.800đ: dùng hết bể ngay. Đề xuất **999.000đ** (rẻ hơn mua tháng ≈ 16%, bể 3.000 Nil, người điển hình dùng ≈ 83%). Nếu Owner giữ 799.000đ thì phải chấp nhận bể 2.400 Nil.
- **Gói thêm** định giá hệ số ×3,3 (cao hơn nhẹ hệ số của gói đăng ký) để gói đăng ký vẫn có lợi hơn: gộp ≈ **30đ/Nil**, gói đăng ký 99.000đ ≈ 27,5đ/Nil. Thay cho gợi ý "≥ 100đ/Nil" ở bản 1 (Nil bản 2 lớn gấp khoảng 3 lần số Nil lượt tương ứng). Hết hạn sau 12 tháng, dùng sau bể tháng. **Chỉ bán cho người đang có Premium** để không ai mua Nil rồi bỏ gói.
- **Nên bán gói thêm nào trước khi Premium Plus?** Đề xuất P1; chỉ mở Plus khi số liệu closed test cho thấy ≥ 15% người trả tiền hết bể trong 20 ngày đầu (ngưỡng tôi tự đặt, Owner chỉnh).
- **Tăng tốc đầu kỳ (tùy chọn):** tặng thêm **1.000 Nil** trong 30 ngày đầu của mỗi người mới đăng ký Premium, trong 3 tháng đầu ra mắt. Chi phí tối đa ≈ 6.700đ mỗi người (≈ 9% thực nhận); tháng đầu hệ số ×3 xuống ≈ ×2,35 ở mức dùng hết bể. Là chi phí thu hút, Owner quyết có bật không.
- **Dùng thử (nếu có):** **750 Nil** cho cả kỳ thử (chi phí thật tối đa ≈ 5.000đ ≈ 30 tin chat Sonnet). Hòa vốn khi **≥ 9,4%** người thử chuyển sang trả tiền (tính theo lãi tháng đầu khi dùng hết bể ≈ 48.300đ); tỉ lệ chuyển đổi thật CHƯA BIẾT.
- **Free:** Nil của Free chỉ dùng cho việc không gọi AI (rút lá, thư viện), nên chi phí AI gần 0; giữ số như chiến lược, nhưng bảng Nil cho hành động không-AI trong NIL_STRATEGY cần rà lại cùng lúc khi đưa bể mới vào.
- **Mô hình cho phân tích sâu:** đề xuất **mặc định Sonnet** (200 Nil); Opus chỉ là tùy chọn "Phân tích chuyên sâu" tốn **682 Nil** (19% bể), có thể mở sau khi có số đo thật. Hai bước (Opus lập dàn ý, DeepSeek Pro viết) khoảng 2.800đ ≈ 420 Nil, chưa đo.

### 10.9 Để người dùng không thấy bị cắt cụt (cần prototype và hội đồng khách hàng trước khi code)

- **Không bao giờ hiện số Nil.** Thanh "năng lượng" bằng chữ và hình; cảnh báo nhẹ khi còn khoảng 20%, nói bằng ngôn ngữ đời thường.
- **Không cắt giữa chừng một lượt đang chạy**; lượt cuối vượt thì Nilaza chịu (xóa về 0).
- **Chế độ nhẹ khi hết bể:** chat với người dẫn vẫn tiếp tục bằng route rẻ hiện tại (7đ mỗi lượt), tối đa **10 tin mỗi ngày** (chi phí tối đa ≈ 2.100đ mỗi tháng ≈ 3% thực nhận); văn phong kém hơn Sonnet, hiện đúng tên "chế độ nhẹ". Quyền lợi không tốn Nil (rút lá, thư viện, nhật ký) vẫn dùng bình thường. Là quyết định sản phẩm: cần Owner duyệt.
- **Gợi ý gói thêm** đúng lúc người dùng vừa dùng hết, không chặn bằng màn hình toàn trang; với gói năm, nói rõ còn bao nhiêu ngày đến kỳ cấp tiếp theo.
- Theo cổng thiết kế: màn thanh năng lượng, xác nhận trước lượt tốn nhiều, mua gói thêm phải có prototype trên Artifact, được hội đồng khách hàng phản biện và Owner duyệt **trước** khi viết mã giao diện (bước N4).

### 10.10 Độ nhạy: tỷ giá, phí mua token, hoàn tiền

| Thay đổi | Tác động ở mức dùng hết bể (nền: AI = 33,3% thực nhận) |
|---|---|
| VND mất giá 10% | 36,6% |
| VND mất giá 20% | 40,0% |
| Phí mua token 1,10 lên 1,19 (thêm thuế nhà thầu nước ngoài) | ≈ 36% |
| Hoàn tiền 8% (thay vì 3%) | thực nhận ≈ 68.700đ; AI ≈ 35% |
| Gọi thẳng nhà cung cấp (bỏ 5,5% OpenRouter) | phí mua token ≈ 1,03 đến 1,05; AI ≈ 31% |

Hệ số ×3 là **bộ đệm tự nhiên**: VND mất 20% thì thực nhận vẫn gấp 2,5 lần chi phí AI. Vì vậy **không cần đổi bảng giá Nil mỗi lần tỷ giá nhúc nhích**: đặt tỷ giá tham chiếu 26.000đ, chỉ xem lại khi lệch quá ±5% hoặc mỗi quý, và đổi bảng giá qua bản nháp có phiên bản (người dùng không thấy số Nil, nhưng không đổi âm thầm giữa chu kỳ đã mua: áp từ chu kỳ mới).

### 10.11 Quyết định cần Owner (thay mục 8, điểm 4 và 5)

1. Xác nhận quy tắc **×3 tính trên thực nhận** (sau VAT, phí Play, RevenueCat, đổi tiền, hoàn tiền), chi phí thật gồm hệ số 1,10 (mục 10.2).
2. **Mô hình:** phân tích sâu mặc định Sonnet, Opus chỉ là tùy chọn trả nhiều Nil (hay vẫn muốn Opus mặc định và chấp nhận gói đắt hơn).
3. **Bể và giá:** P1 (99.000đ = 3.600 Nil; năm 999.000đ = 3.000 Nil/tháng) hay P2 hoặc P3; có giữ 799.000đ cho gói năm không (bể 2.400).
4. **Gói thêm** chỉ cho người có Premium, hệ số ×3,3 (49.000đ → 1.600, 99.000đ → 3.300, 199.000đ → 6.600 Nil); cần sản phẩm trên Play Console, Owner duyệt riêng.
5. **Chế độ nhẹ** khi hết bể (10 tin mỗi ngày).
6. **Tăng tốc đầu kỳ** +1.000 Nil trong 30 ngày đầu, 3 tháng đầu ra mắt: bật hay không; và **dùng thử** 750 Nil.
7. **Kế toán** xác nhận: giá Play Việt Nam đã gồm VAT chưa; hình thức pháp lý người bán (khấu trừ 2%); thuế nhà thầu nước ngoài với hóa đơn Anthropic, DeepSeek, OpenRouter.
8. Các điểm 1, 3, 6, 7 ở mục 8 (mỏ neo, quy tắc lượt cuối, đường gọi model, mẻ thử đo chi phí) vẫn như cũ; mỏ neo nay đọc là "1 Nil = 20đ giá trị ghi sổ, 6,67đ chi phí thật".

### 10.12 Đã kiểm chứng / chưa kiểm chứng (bổ sung)

**Đã kiểm chứng (đọc nguồn ngày 05/12/2026 qua công cụ tìm kiếm, có thể lệch chữ):** phí Play 15% cho thuê bao (và mô hình mới 10% + 5%); VAT dịch vụ số Việt Nam 10% từ 01/07/2025; khấu trừ 2% cá nhân theo trang Play; RevenueCat 1% khi MTR ≥ 2.500 USD; OpenRouter 5,5% khi nạp; tỷ giá trung tâm 25.617đ (15/09/2026). Phép tính thác nước và bảng 10.5 đến 10.10 chạy bằng mã.

**Chưa kiểm chứng:** phí Play áp dụng riêng cho Việt Nam; giá Play Việt Nam đã gồm VAT chưa; hình thức pháp lý người bán; thuế nhà thầu nước ngoài; phí thẻ/đổi tiền ~3%, đổi tiền/chuyển tiền Play ~1% và hoàn tiền ~3% (giả định); tỷ giá tháng 12/2026 (không tìm thấy); mọi chi phí AI vẫn là ƯỚC TÍNH, chưa có số đo thật; chân dung người dùng và tỉ lệ chuyển đổi dùng thử là giả định; ngưỡng mở Premium Plus (15% hết bể trong 20 ngày) do tôi tự đặt; chưa có prototype hay hội đồng khách hàng cho bất kỳ màn hình nào ở mục 10.9.

## 11. Owner đã chốt (05/12/2026) và số tính lại cho người bán cá nhân

### 11.1 Các câu trả lời của Owner cho mục 10.11 (đã ghi nhận)

| # | Quyết định | Ghi nhận |
|---|---|---|
| 1 | Quy tắc ×3 tính trên **thực nhận** | Chốt. Công thức mục 10.2 giữ nguyên. |
| 2 | Chọn model do Owner **tự thử và cấu hình trên Admin**; Opus chỉ là tùy chọn; mặc định chạy theo cấu hình Admin; khi người dùng chưa hài lòng có lựa chọn "phân tích sâu hơn" | Chốt. Tên hiển thị cho người dùng là **tên riêng của Nilaza**, không dùng tên Opus hay nhà cung cấp (mục 11.4). |
| 3 | Gói **P1**; thêm **Premium Plus "sắp ra mắt", không hiện giá** | Chốt (mục 11.5). |
| 4 | Gói thêm theo đề xuất | Chốt, số Nil tính lại ở 11.3. |
| 5 | Chế độ nhẹ (10 tin mỗi ngày) | Chốt. |
| 6 | Tăng tốc đầu kỳ +1.000 Nil, 30 ngày | Chốt. |
| 7 | **Giá chưa bao gồm VAT; giai đoạn đầu bán dưới hình thức cá nhân**, đăng ký doanh nghiệp và mã số thuế sau khi có doanh thu | Chốt dữ kiện; **cần kiểm chứng trên Play Console** (11.2). |
| 8 | Các điểm còn lại ở mục 8 | Đồng ý. |
| mới | Dashboard thu chi lỗ lãi trên Admin; **giá mỏ neo do Owner cấu hình**, đổi cấu hình thì mọi công thức tự cập nhật | Thiết kế ở [NIL_ADMIN_PRICING_FINANCE_2026-12-05.vi.md](NIL_ADMIN_PRICING_FINANCE_2026-12-05.vi.md). |

### 11.2 Thực nhận mỗi tháng theo từng kịch bản thuế (ƯỚC TÍNH, mã nil_ind.py)

"Giá chưa bao gồm VAT" có hai cách hiểu, và **Google Play, không phải Nilaza, quyết định người mua nhìn thấy giá nào**. Phải mở Play Console, mục thuế cho Việt Nam, để xem giá đặt 99.000đ sẽ hiện cho khách là 99.000đ (đã gồm VAT) hay 108.900đ (VAT cộng thêm). Tôi chưa xác nhận được điều này (CHƯA BIẾT).

| Thực nhận/tháng (đ) | **B. Cá nhân, giá đã gồm VAT** (bảo thủ nhất) | C. Cá nhân, VAT cộng thêm | A. Công ty, đã gồm VAT | D. Công ty, VAT cộng thêm |
|---|---|---|---|---|
| Premium tháng 99.000đ | **70.700** | 77.800 | 72.500 | 79.800 |
| Premium năm 999.000đ (÷12) | 59.500 | 65.400 | 61.000 | 67.100 |
| Premium năm 799.000đ (÷12) | 47.600 | 52.300 | 48.800 | 53.700 |
| Gói cao 199.000đ | 142.200 | 156.400 | 145.800 | 160.400 |

Cách tính cá nhân: Play giữ 2% trên phần doanh thu trước phí (≈ 1.800đ cho gói 99.000đ), nên tôi trừ thẳng vào thực nhận; khoản này sau đó có thể được khấu trừ vào thuế thu nhập cá nhân phải nộp, nhưng ở giai đoạn này coi là chi phí để an toàn (CHƯA BIẾT cách quyết toán).

**Hệ quả:** chênh lệch giữa kịch bản thấp nhất (B) và cao nhất (D) chỉ khoảng 12%, nằm trong biên độ mà hệ số ×3 chịu được. **Đề xuất: cấu hình ban đầu theo kịch bản B**; khi Owner xác nhận kịch bản thật (Play Console và tư vấn thuế), Admin tự tính lại thực nhận; Owner chọn "giữ bể, lãi cao hơn" hoặc "tăng bể cho khách".

### 11.3 Số khởi tạo trong cấu hình (tính theo kịch bản B, làm tròn xuống)

| Hạng mục | Số khởi tạo | Cách ra |
|---|---|---|
| Premium tháng 99.000đ | **3.500 Nil**/tháng | 70.740 ÷ 20 = 3.537 |
| Premium năm 999.000đ | **2.900 Nil**/tháng | 59.486 ÷ 20 = 2.974 |
| Gói thêm 49.000đ / 99.000đ / 199.000đ | **1.550 / 3.200 / 6.450** Nil (hệ số ×3,3) | 35.013, 70.740, 142.195 ÷ 20 ÷ 1,1 |
| Dùng thử | **750 Nil** | trần chi phí thật ≈ 5.000đ, không phụ thuộc thuế |
| Tăng tốc đầu kỳ | **+1.000 Nil**, 30 ngày | như mục 10.8 |
| Số Nil mỗi lượt (chat 24, làm rõ 27, hội đồng 57, sâu Sonnet 200, sâu Opus 680) | không đổi | phụ thuộc chi phí token, không phụ thuộc doanh thu |

So với mục 10 (3.600 và 3.000), bể giảm 2,8% và 3,3%: người điển hình dùng ≈ 72% bể (trước đó 70%), người khám phá cần ≈ 1,66 lần bể. Kết luận mục 10.7 không đổi.

**Quan trọng:** đây là các *giá trị khởi tạo*. Theo yêu cầu của Owner, mọi con số trong bảng trên là **kết quả tính tự động** từ cấu hình trong Admin (mỏ neo, hệ số, phí nền tảng, chế độ thuế); Owner không gõ tay số Nil của gói.

### 11.4 Tên model dành cho người dùng (Nilaza đặt, không theo nhà cung cấp)

- Người dùng chỉ thấy **hạng** do Nilaza đặt tên, chẳng hạn *Tiêu chuẩn* (mặc định), *Chuyên sâu* (khi bấm "phân tích sâu hơn"), và *Chế độ nhẹ*. Không bao giờ hiện chữ Claude, Opus, Sonnet, DeepSeek, hay tên nhà cung cấp.
- Admin giữ ánh xạ **hạng → model thật** (có bản nháp, phiên bản, nhật ký). Đổi model sau mỗi lần Owner thử nghiệm **không đổi tên hạng mà người dùng đã quen**; chỉ đổi bảng Nil mỗi lượt của hạng đó, áp từ chu kỳ mới (mục 10.10).
- Tên đề xuất để Owner chọn khi duyệt thiết kế (ví dụ): *Nilaza Tỏ* (tiêu chuẩn), *Nilaza Thấu* (chuyên sâu), *Nilaza Nhẹ* (chế độ nhẹ). Tên cuối cùng do Owner chọn, lưu ở Admin, có tiếng Việt và tiếng Anh.
- Hạng "Chuyên sâu" hiện ra như một lựa chọn **sau** khi người dùng đã nhận câu trả lời ("Muốn nhìn sâu hơn?"), kèm mức "tốn nhiều năng lượng hơn" bằng chữ, không hiện số Nil (đúng quy tắc 10.9). Đây là phần thiết kế giao diện, đi qua cổng thiết kế.

### 11.5 Premium Plus "sắp ra mắt", không hiện giá

- **Làm được và nên làm:** thẻ thứ hai ở màn chọn gói, ghi "Premium Plus — sắp ra mắt", mô tả quyền lợi hướng tới (nhiều năng lượng hơn mỗi tháng, ưu tiên phân tích chuyên sâu), **không giá, không đồng hồ đếm ngược, không nút mua**.
- Tùy chọn "Báo cho tôi khi có": chỉ thêm nếu Owner muốn đo nhu cầu; đây là thu thập dữ liệu (email hoặc cờ quan tâm) nên cần quyết riêng và phải có đồng ý rõ.
- Nội bộ vẫn tính sẵn giá tham chiếu Plus 199.000đ ≈ **6.900 Nil**/tháng (kịch bản B) trong Admin để Owner thấy biên lãi; người dùng không thấy.
- **Điều kiện mở Plus:** Admin dashboard hiện chỉ số "tỉ lệ người trả tiền hết bể trong 20 ngày đầu" (ngưỡng ban đầu 15%, Owner chỉnh) và "gói thêm bán ra"; khi vượt ngưỡng thì Admin báo "nên mở Plus".
- Cần Play Console thêm sản phẩm khi mở thật: việc riêng, Owner duyệt riêng.

### 11.6 Đã kiểm chứng / chưa kiểm chứng (bổ sung mục 11)

**Đã kiểm chứng:** các phép tính ở 11.2 và 11.3 chạy bằng mã, khớp mục 10 khi chọn kịch bản công ty, giá đã gồm VAT (72.540đ, 3.627 Nil).

**Chưa kiểm chứng:** giá hiển thị cho khách ở Việt Nam đã gồm hay chưa gồm VAT (phải xem Play Console); cách Play khấu trừ 2% cho cá nhân và cách quyết toán thuế thu nhập cá nhân; Owner có cần mã số thuế cá nhân trước khi Play trả tiền (trang Play nói cần mã số thuế Việt Nam); tên hạng model Owner chưa chọn; không có số đo chi phí AI thật.

## 12. Owner trả lời vòng hai (05/12/2026, sau prototype và hội đồng khách hàng)

### 12.1 Quyết định đã ghi nhận

| # | Quyết định của Owner | Hệ quả thiết kế |
|---|---|---|
| 1 | **Free được trò chuyện với Người dẫn Free; mỗi lượt trừ Nil trong tài khoản.** Người dẫn Premium không trò chuyện được với tài khoản Free. | Đổi quy tắc cũ "Nil Free chỉ dùng cho mục free" (NIL_STRATEGY mục 3.4): Nil Free nay trả cả chat Người dẫn Free. Cần vẽ Người dẫn Premium bị khóa với tài khoản Free (CTA nhẹ). Số Nil Free phải tính lại (12.3). |
| 2 | **Không chia ba tên hạng ở giao diện thường.** Mặc định chạy đúng theo thiết kế ứng dụng. Chỉ khi câu hỏi cần nhìn sâu hoặc câu trả lời chưa thuyết phục mới hiện **popup CTA «nhìn sâu hơn»**; popup chỉ nói **giá trị của phương pháp**, không ước lượng một tháng dùng mấy lần, không số Nil. Câu trả lời tốt thì **không hiện**. Một **Agent độc lập** chấm câu trả lời để quyết định có hiện hay không. Hết hạn mức thì tự bật **chế độ nhẹ**, giao diện có nhãn «Nhẹ» và biểu tượng chú thích; bấm vào thì giải thích. | Bỏ tên Tỏ/Thấu/Nhẹ khỏi giao diện (tên hạng chỉ còn ở Admin). Bỏ dòng chi phí và «khoảng N lần» khỏi popup. Thêm Agent chấm (12.2). Vẽ nhãn «Nhẹ» và tờ giải thích. |
| 4 | **Gói thêm còn dùng sau khi hủy Premium.** Tính năng cần Premium trừ vào gói thêm đến khi hết; tính năng Free trừ vào Nil Free của người dùng. Nếu phức tạp: khóa tính năng Free hoặc cho mọi thứ trừ vào một ví. | Đề xuất ngăn ví ở 12.4 (không cần đơn giản hóa thêm). |
| 5 | **Không cần bài mẫu cho người Free xem trước**; chỉ hiện form CTA giới thiệu giá trị và lợi ích. | Bỏ đường dẫn «Xem một bài nhìn sâu mẫu» và màn mẫu khỏi màn mua. |
| 6 | **Không làm dùng thử, không hoàn tiền** (nút trong app). | Bỏ dùng thử 750 Nil (mục 11.3) và mọi nút hoàn tiền trong app. «Tăng tốc đầu kỳ» +1.000 Nil trong 30 ngày đã chốt ở mục 11 vẫn giữ (đó là quà đầu kỳ cho người đã mua, không phải dùng thử). Việc hoàn tiền nếu có do Google Play xử lý. |
| 7 | Đồng ý các điểm còn lại theo đề xuất (ngưỡng ×2,5 / ×2 / 15% trong 20 ngày, kịch bản thuế B làm mặc định, vị trí màn Admin, nút «Báo cho tôi» của Plus trong Cài đặt → Thông báo). | Giữ như bản nháp. |

### 12.2 Agent chấm «có nên hiện nhìn sâu hơn không» (đề xuất, cần Owner duyệt từng điểm nhạy)

- **Việc làm:** sau mỗi câu trả lời của Người dẫn, một lượt chấm rất ngắn trả về `{hiện: có/không, lý do: mã}`; không sinh chữ cho người dùng. Chạy trên máy chủ, cùng hàm đang trả câu trả lời.
- **Dùng mô hình nào:** Owner nêu «Typesafe AI Jev», «OpenAI Decision», «Gemini decision»; **lời trước đây của tôi là «không tìm thấy tên sản phẩm nào khớp» đã sai và được sửa ở mục 12.6**: Owner chọn Gemini Decision 1 (05/12). Mô hình này vẫn là nhà cung cấp mới đối với hệ thống chat hiện tại: gửi câu hỏi và câu trả lời của người dùng cho Google nghĩa là cần Owner duyệt riêng, cập nhật chính sách riêng tư, khai báo dữ liệu trên Google Play và công tắc đồng ý.
- **Chi phí:** một lượt chấm ≈ vài đồng (CHƯA ĐO; ước lượng khoảng 1.500 token vào, 50 token ra trên mô hình nhỏ). Nilaza chịu, tính vào chi phí thật của lượt chat (đã nằm trong hệ số ×3), **không trừ Nil người dùng**.
- **Lớp bảo vệ bắt buộc:** không bao giờ hiện khi có tín hiệu khủng hoảng (chỉ 115); giới hạn tần suất (ví dụ tối đa 1 lần hiện mỗi 5 câu trả lời và 1 lần mỗi phiên hội thoại, Admin chỉnh); tín hiệu từ người dùng (hỏi lại cùng một ý, bấm «chưa đúng») cũng có thể bật; nếu Agent chấm lỗi hoặc quá thời gian thì **mặc định không hiện**. **Thêm sau hội đồng khách hàng vòng 2 (giả thuyết, chưa đo):** không hiện khi câu hỏi mang tín hiệu cảm xúc nặng nhưng chưa tới mức khủng hoảng (người kể lể lúc đang yếu dễ đọc thẻ như «câu trả lời chưa đủ»); trên tài khoản Free thẻ phải ghi rõ «Premium»; lời mời nhắc đúng một từ trong câu hỏi thay vì một câu chung.
- **Đo:** Admin hiện tỉ lệ hiện, tỉ lệ bấm, tỉ lệ mua sau khi bấm, và cho chạy thử A/B ngưỡng. **Giả thuyết chưa kiểm chứng:** mô hình tự chấm câu trả lời của chính hệ thống có đáng tin không; cần mẻ thử có người đọc.

### 12.3 Số Nil Free phải tính lại (Owner quyết)

Hiện tại: Free 300 Nil/tháng, trần ngày 30 Nil (chiến lược Nil v2), một lượt chat 24 Nil (route chuẩn).

| Cách | Chat Free chạy bằng | Nil mỗi lượt | Số lượt/tháng | Chi phí thật tối đa/người Free dùng hết | Nhận xét |
|---|---|---|---|---|---|
| F1 | Route chuẩn (cùng Premium) | 24 | 12 (trần ngày: 1 lượt/ngày) | ≈ 1.900đ | Chất lượng bằng Premium, nhưng chỉ 12 lượt: dễ gây ức chế |
| F2 | Route nhẹ (như «chế độ nhẹ») | ≈ 2 (sàn) | ≈ 150 (trần ngày ≈ 15) | ≈ 1.050đ | Nhiều lượt, văn phong kém hơn; Nhãn «Nhẹ» hiện từ đầu cho Free |
| F3 | Tách: vài lượt đầu route chuẩn rồi route nhẹ | 24 rồi ≈ 2 | tùy | ≈ 1.500đ | Trải nghiệm đầu tốt, phức tạp hơn |

Tất cả là ƯỚC TÍNH từ giá niêm yết (mục 10.5: chat Sonnet ≈ 160đ chi phí thật, route nhẹ ≈ 7đ). **Đề xuất: F3 hoặc F2**, số khởi tạo do Admin cấu hình; **khi Free hết Nil thì vẫn có «chế độ nhẹ» nhưng với trần thấp hơn Premium** (đề xuất 3 tin/ngày ≈ 630đ/tháng so với 10 tin/ngày của Premium ≈ 2.100đ). Free không có doanh thu: đây là chi phí marketing, cần Owner cân nhắc.

### 12.4 Quy tắc ví nhiều ngăn (đề xuất, thay cho «một ví chung»)

Một sổ cái, ba ngăn, mỗi giao dịch ghi rõ ngăn bị trừ:
1. **Ngăn Free**: cấp theo kỳ tài khoản; chỉ trả tính năng Free và chat Người dẫn Free. Không chuyển sang trả tính năng Premium.
2. **Ngăn Premium**: cấp theo kỳ gói; hết hạn khi gói hết; trả tính năng Premium và chat Người dẫn Premium.
3. **Ngăn gói thêm**: mua một lần, **không hết hạn theo Premium**; trả tính năng Premium sau khi ngăn Premium hết (hoặc khi không còn Premium).

Thứ tự trừ cho một tính năng Premium: ngăn Premium → ngăn gói thêm. Sau khi hủy Premium: tính năng Premium chỉ trừ ngăn gói thêm; hết gói thêm thì hiện CTA Premium nhẹ nhàng. Tính năng Free luôn trừ ngăn Free; hết thì chế độ nhẹ (trần thấp). **Không cần khóa tính năng Free**, nên không phải dùng phương án đơn giản hóa Owner nêu. Gói thêm **hết hạn sau bao lâu** (đề xuất 12 tháng, Play có thể có quy định) là điểm còn mở.

### 12.5 Câu hỏi còn mở sau vòng hai (đã được Owner trả lời ở mục 12.6)
1. Những Người dẫn nào là Premium (bị khóa với Free)? Danh sách này cần cho prototype.
2. Chọn F1, F2 hay F3 cho chat Free và trần chế độ nhẹ của Free (12.3).
3. Duyệt mô hình và nhà cung cấp cho Agent chấm (12.2); gói thêm hết hạn sau bao lâu (12.4).
4. Màn mua Premium vẫn ghi «khoảng 5 lần nhìn sâu mỗi tháng» để khách biết mình mua gì; Owner đã bảo popup không ước lượng, nên cần xác nhận có giữ dòng này ở màn mua không.
5. Giá đã gồm VAT trên Google Play (vẫn CHƯA BIẾT, phải xem Play Console).
6. Không bài mẫu và không dùng thử (Owner đã chốt): 3 trong 4 người dùng giả định nói họ không dám mua gói năm 999.000đ khi chưa thấy chiều sâu, gói tháng thì chấp nhận. Giữ nguyên, hay để gói tháng làm gói chính và gói năm xuống dưới?
7. Màn mua có một dòng chữ «Hoàn tiền (nếu có) theo chính sách của Google Play», không nút: giữ hay bỏ?
8. Premium Plus «Sắp ra mắt» có ẩn với người đang trả Premium không (một người dùng giả định thấy như gói mình trả là hạng dưới)?
9. Gói thêm: giữ «một ít, kha khá, nhiều nhất» hay quy ra một câu so với một tháng Premium (hai người dùng giả định không so được giá trị)?

### 12.6 Owner trả lời và duyệt thiết kế (05/12/2026, cuối)

Câu nguyên văn của Owner: «Duyệt thiết kế.», kèm bảy câu trả lời theo thứ tự các câu hỏi trong báo cáo vòng hai (không trùng số với 12.5, nên ghi theo nội dung).

| # | Quyết định | Cách đã làm trong thiết kế |
|---|---|---|
| 1 | Người dẫn Premium do admin cấu hình trong trang admin. Owner nhớ Admin đã có tùy chọn Free/Premium cho Người dẫn. | **Đã kiểm trong mã: đúng.** Admin → Nội dung → Người dẫn có ô «Gói truy cập» cho từng Người dẫn với ba giá trị `free`, `premium-preview`, `premium` (`apps/admin/content.js`). Không cần vẽ màn Admin mới. Hiện cả dữ liệu mẫu đều là `free`. **Chưa kiểm chứng:** app và máy chủ đã khóa chat Người dẫn `premium` với tài khoản Free đúng như thiết kế chưa (bộ gợi ý người dẫn ở máy chủ chỉ lấy `free`), và `premium-preview` được hiểu thế nào khi chat; việc này nằm ở bước làm ví (N2/N3). |
| 2 | Free hết năng lượng theo F3; trần Nhẹ 3 tin mỗi ngày. | Giữ như đề xuất 12.3; mọi số vẫn là ƯỚC TÍNH, Admin chỉnh. |
| 3 | Agent chấm theo mô hình ra quyết định, dùng Gemini Decision. | Xem bên dưới. |
| 4 | Trình bày gói theo đề xuất. | Gói tháng là thẻ chính; gói năm nằm dưới nhãn «Hoặc trả theo năm», viền nhạt hơn. (Tôi hiểu câu 4 theo cách này; nếu Owner muốn khác, nói lại.) |
| 5 | Bỏ dòng chữ Hoàn tiền. | Đã bỏ khỏi màn mua; chỉ còn «Google Play hiển thị số cuối cùng, kể cả thuế nếu có». |
| 6 | Gói thêm theo đề xuất. | Giữ «một ít, kha khá, nhiều nhất», không quy ra «khoảng N lần». |
| 7 | Không ẩn dòng «Premium Plus sắp ra mắt» với người đang trả. | Giữ nguyên. |
| — | Hạn gói thêm: Owner xác nhận «theo mặc định 12 tháng». | 12 tháng kể từ ngày mua; ghi vào sổ cái khi làm hàm ví (N2). Khi quy định của Google Play về hạn dùng thay đổi thì xem lại. |

**Gemini Decision 1 (đã kiểm tài liệu aistudio.google.com ngày 05/12/2026 qua tác nhân đọc trang; chưa gọi thử):**
- Mã mô hình `gemini-decision-1`. Trả **xác suất đã hiệu chỉnh**, không sinh chữ: câu hỏi kiểu có/không cho xác suất 0,01 đến 0,99 kèm độ tin cậy, kiểu chọn cho xác suất từng lựa chọn, kiểu điểm. Một yêu cầu gửi 1 đến 1.000 câu hỏi.
- Giá niêm yết ở gói trả phí 0,10 USD mỗi triệu token vào (một phần số liệu giá lấy từ bản tóm tắt thứ hai, cần xem lại trên trang giá). Chi phí mỗi lượt chấm rất nhỏ (CHƯA ĐO).
- **Gói miễn phí của Google dùng dữ liệu để cải thiện sản phẩm; gói trả phí thì không.** Vì vậy chỉ được dùng gói trả phí.
- Không có lưu đệm ngữ cảnh, không có chạy theo lô. Giới hạn: gói miễn phí 200 yêu cầu/phút; gói trả phí bậc 1 là 1.500 yêu cầu/phút.
- **Tài liệu không nói rõ khu vực xử lý, thời gian lưu dữ liệu, và nhãn bản thử hay bản chính thức** (CHƯA BIẾT).

Hệ quả thiết kế, thay cho bản đề xuất ở 12.2:
1. Quyết định «hiện hay không» là **một câu hỏi có/không**; Admin đặt **ngưỡng xác suất** (khởi tạo đề xuất 0,80), mã chỉ so sánh với ngưỡng. Lỗi hoặc quá thời gian thì không hiện.
2. Mô hình **không trả lý do bằng chữ**. Mã lý do (chiều sâu, chưa thuyết phục, người dùng hỏi lại) lấy từ một câu hỏi kiểu chọn, hoặc do mã tự gán từ tín hiệu của người dùng.
3. Lớp bảo vệ ở 12.2 giữ nguyên và chạy **trước** khi gọi mô hình (tín hiệu khủng hoảng thì không gọi, chỉ 115).
4. Gửi câu hỏi và câu trả lời của người dùng sang Google là **bên nhận dữ liệu mới**: cần Owner duyệt riêng, cập nhật chính sách riêng tư, khai báo dữ liệu trên Google Play, công tắc đồng ý; chưa làm.
5. Admin có khối «Gợi ý nhìn sâu» (mô hình chấm, ngưỡng, tần suất, thời gian chờ, bảng kết quả hiện/bấm/mua), đã vẽ ở bảng Admin Giá và Nil.

**Chưa kiểm chứng (bổ sung):** mọi số ở 12.3 là ƯỚC TÍNH; chưa đo chi phí và độ lệch của Agent chấm; prototype vòng 2 đã qua hội đồng khách hàng vòng 2 (giả định, xem `docs/customer-reviews/nil-pricing-admin-2026-12-05.md`); Owner đã duyệt thiết kế 05/12 (xem 12.6, canvas `1796466869-db3e`), chưa có mã.
