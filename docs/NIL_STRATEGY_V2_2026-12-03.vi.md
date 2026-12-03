# Chiến lược Nil v2 — cách tính, khung làm mới, Free và Premium (03/12/2026)

Người nhận: Owner · Trạng thái: **Owner đồng ý đề xuất 03/12/2026, kèm một sửa về chu kỳ gói (mục 3.1)**; các con số vẫn là mặc định Admin chỉnh được, chưa phải cấu hình · Thay thế các điểm mâu thuẫn trong [NIL_PRICING_STRATEGY_2026-11-15.vi.md](NIL_PRICING_STRATEGY_2026-11-15.vi.md) (mục 5, 6, 10). Ký hiệu: ✅ đã kiểm chứng từ nguồn chính thức (ngày tra 03/12/2026), ⚠️ tôi tính hoặc suy ra, ❓ chưa kiểm chứng được.

## 1. Owner đã chốt (03/12/2026)

1. ~~Gói làm mới lúc 0:00 ngày 01 hàng tháng, giờ GMT.~~ **Đã sửa cùng ngày:** chu kỳ gói tính **từ ngày mua đến đúng ngày đó của tháng sau**; nếu lưu được giờ mua thì tính hết đúng thời gian rồi đặt lại, hoặc đặt lại vào 0:00 của ngày kế tiếp. **Khung ngày** vẫn theo một múi giờ duy nhất, GMT.
2. Nil làm mới theo **khung ngày và khung tháng**, theo cách Claude và ChatGPT áp hạn mức.
3. Ý tưởng tính: **1 Nil = 10.000 token; một lần chạy AI tính 3 lần giá token**. Ví dụ task 20.000 token thì tính 6 Nil. Task nhỏ hơn thì tính số lẻ (1.000 token = 0,3 Nil).
4. Số lá bài tính theo **loại trải bài** người dùng chọn.
5. Công tắc **bật lại nghi thức rút bài** đặt trong Hồ sơ.
6. Thanh năng lượng **hiện theo đoạn**, không ghi số, không ghi %.
7. Sửa chiến lược 15/11:
   - **Rút lá miễn phí** và hiện **nội dung soạn sẵn miễn phí (có giới hạn)**; **phân tích chuyên sâu cần Premium**.
   - Bộ bài free: rút free + đọc soạn sẵn free (có giới hạn) + phân tích sâu cần Premium. **Bộ bài Premium: phải có tài khoản Premium mới được rút.**
   - **Rút bài free vẫn trừ Nil** để không bị lạm dụng và không rẻ hóa giá trị của Nilaza.
   - Tài khoản Free có hạn mức Nil theo cùng chiến lược, ít hơn; **Nil của Free chỉ dùng cho mục free**.

## 2. Claude và ChatGPT đang làm thế nào (✅, tóm tắt từ trang chính thức)

| | Claude (Free, Pro, Max; Claude Code) | ChatGPT (Free, Go, Plus, Pro) và Codex |
|---|---|---|
| Đơn vị | "Mức dùng" tính theo tài nguyên, **không đếm tin nhắn**; phụ thuộc độ dài hội thoại, tính năng, model, mức suy luận, cỡ tệp. Một ví chung cho claude.ai, Desktop và Claude Code. | Token; model nặng và task phức tạp tốn nhiều hơn. Codex nêu số tin nhắn ước tính theo model, ghi rõ chỉ là ước tính. Chat chữ thường ở Free/Go/Pro ghi "không giới hạn, có chống lạm dụng". |
| Khung | **Cửa sổ 5 giờ** bắt đầu từ tin nhắn đầu tiên, cộng **hạn mức tuần** đặt lại vào giờ cố định gắn với tài khoản. Không thấy trần ngày hay tháng. Không nêu múi giờ. | Cửa sổ 5 giờ (Plus), hạn mức tuần "có thể áp dụng". Pro hiện không có cửa sổ 5 giờ. Không nêu mốc bắt đầu và múi giờ. |
| Người dùng thấy | Thanh "phiên hiện tại" + giờ đặt lại hạn mức tuần trong Cài đặt > Mức dùng; thông báo khi gần chạm. | Mức còn lại và giờ đặt lại trong Cài đặt; bảng theo dõi Codex. |
| Khi chạm | Dừng đến khi đặt lại, trừ khi bật "usage credits" (tính theo giá API). | Chờ, nâng cấp, hoặc mua credits; đang giữa lượt thì Codex có thể làm xong lượt. |
| Free so với trả phí | Free: "giới hạn mỗi 5 giờ và mỗi tuần", chỉ model nhỏ. Pro = 1x, Max = 5x. Chưa thấy nói dồn kỳ sau. | Free/Go: model nhỏ, ít công cụ. Plus/Pro mở rộng. Dồn kỳ sau không được nêu. |
| Credits | Mua thêm, hết hạn sau 12 tháng (với khoản mua từ 07/12/2026), không hoàn tiền, cần gói trả phí. | Credits trả theo mức dùng, không có giá trị tiền, không dồn kỳ, hết hạn 12 tháng, không hoàn tiền. Mỗi model có bảng "credit trên 1 triệu token". |

**Bài học (⚠️, từ báo chí và diễn đàn, chưa kiểm chứng hết):** người dùng phàn nàn nhất về giới hạn **mờ đục** và **khóa nhiều ngày**; siết hạn mức âm thầm bị phản ứng mạnh (Cursor 2025 cũng vậy). Cả hai hãng đều: một ví chung, có thanh và giờ đặt lại, có thông báo trước khi chạm, không dồn kỳ hoặc có hạn rõ.

**Điểm khác của Nilaza so với hai hãng:** họ có cửa sổ 5 giờ và tuần; Owner chọn **ngày + tháng** theo giờ GMT cố định. Cố định dễ giải thích hơn cửa sổ trượt (✅ cả hai hãng thừa nhận cửa sổ trượt khó đoán).

## 3. Đề xuất phương pháp

### 3.1 Hai khung, một ví

- **Khung tháng (bể) tính từ ngày mua:** mỗi chu kỳ gói cấp một bể Nil. Chu kỳ chạy **từ ngày mua đến đúng ngày đó của tháng sau** (mua 12/01 thì làm mới 12/02, rồi 12/03). Không dồn sang chu kỳ sau lúc ra mắt (Admin có công tắc dồn tối đa X% để bật sau nếu cần).
- **Đặt lại lúc nào trong ngày (Owner chốt cách 1 ngày 03/12/2026; cách 2 chỉ là dự phòng khi thiếu mốc giờ của cửa hàng):**
  1. **Đúng thời điểm kết thúc của cửa hàng.** Google Play và RevenueCat đều gửi mốc giờ bắt đầu và hết hạn của kỳ (✅ có trong dữ liệu webhook); ta lưu mốc đó và đặt lại đúng lúc kỳ mới bắt đầu. Khớp với ngày gia hạn người dùng thấy trong Play, không có kẽ hở và không cần tính tỉ lệ.
  2. **Đặt lại 0:00 GMT của ngày kế tiếp** (dự phòng khi không có mốc giờ, hoặc nếu muốn đơn giản). Người dùng có thể được thêm tối đa một ngày.
  - Người dùng **chỉ thấy ngày**: "Nil làm mới ngày 12/02", không ghi giờ.
- **Tháng ngắn:** mua ngày 29, 30 hoặc 31 thì kỳ sau rơi vào **ngày cuối của tháng ngắn** (31/01 thành 28/02 hoặc 29/02), như cách cửa hàng gia hạn.
- **Gói năm:** người dùng trả một lần nhưng Nil vẫn **cấp theo tháng**, đặt lại vào mỗi ngày kỷ niệm ngày mua. Cửa hàng chỉ gửi một lần gia hạn mỗi năm, nên máy chủ phải tự tính "đang ở tháng thứ mấy" khi mở app (cấp lười).
- **Free** dùng cùng quy tắc, tính từ **ngày tạo tài khoản**. Khi nâng lên Premium, chu kỳ Premium bắt đầu từ ngày mua; Nil Free còn lại bỏ đi (Nil Free chỉ dùng cho mục free).
- **Hủy, hoàn tiền, lỗi thanh toán:** hủy thì giữ đến hết kỳ đã trả; hoàn tiền thì thu hồi phần Nil chưa dùng của kỳ đó; lỗi thanh toán thì giữ theo thời gian ân hạn của RevenueCat.
- **Khung ngày (van):** mỗi ngày chỉ dùng tối đa một phần bể, đặt lại **0:00 GMT mỗi ngày** (một múi giờ duy nhất; người ở Việt Nam thấy là 7:00 sáng). Đề xuất trần ngày Premium = **15% bể tháng** (dùng hết trong ít nhất 7 ngày), Free có trần ngày riêng. Chống "ăn hết bể trong ngày đầu" và giữ chi phí mượt; đúng vai trò của cửa sổ 5 giờ bên Claude và ChatGPT, nhưng theo ngày như Owner muốn.
- Mỗi lượt cần **còn chỗ ở cả hai khung**. Đang giữa lượt thì cho làm xong (như Codex), chỉ chặn lượt kế tiếp.
- **Hiển thị:** ngày làm mới của gói hiện theo ngày; câu về trần ngày nói "7:00 sáng mai" (giờ Việt Nam) kèm "(0:00 GMT)" nhỏ. Cách tính vẫn một múi giờ.

### 3.2 Công thức tính Nil

**Bản của Owner (đơn giản):** `Nil = 3 × token ÷ 10.000`. Task 20.000 token = 6 Nil. Làm tròn **lên** đến 0,1 Nil; mỗi lần gọi AI tối thiểu 0,1 Nil. Sổ cái lưu số nguyên theo đơn vị 0,01 Nil để không sai số.

**Vấn đề (⚠️, từ giá niêm yết hai hãng):**
- Giá **token ra gấp khoảng 5 lần token vào** ở cả hai hãng; hai task cùng 20.000 token có chi phí thật chênh nhau tới ~1,7 lần tùy tỉ lệ token ra.
- Giá giữa model nhỏ và model lớn chênh **khoảng 80 lần** (Haiku 5.5 $0,10/$0,50 so với Fable 5.2 $8/$40 mỗi triệu token). Nếu mọi model đều tính "1 Nil = 10.000 token", đổi route sang model đắt hơn là lỗ ngay.
- Hệ số 3 nuốt được chênh lệch tỉ lệ token ra (~1,7x), **không nuốt được 80x**.

**Khuyến nghị:** giữ công thức của Owner, thêm **một hệ số hạng model `f`** do Admin giữ:

`Nil = làm tròn lên 0,1 ( 3 × token × f ÷ 10.000 )`

- **Hạng chuẩn `f = 1` = model mặc định của phân tích chuyên sâu.** Với hạng này, ví dụ của Owner vẫn đúng: 20.000 token = 6 Nil.
- Model rẻ hơn thì `f` nhỏ hơn (cùng task tốn ít Nil hơn), model đắt hơn thì `f` lớn hơn. `f` = giá trộn của model ÷ giá trộn của hạng chuẩn, tính từ giá niêm yết và **đo lại từ chi phí thật trong trace**.
- Hệ số 3 giữ vai trò vùng đệm an toàn (chênh tỉ lệ token ra, giá đổi, hao hụt). Chi phí thật mỗi Nil phát ra ≈ `3.333 token × giá trộn của hạng chuẩn`.
- Người dùng không thấy số hay `f`; họ thấy chip nhẹ/vừa/sâu và thanh đoạn.

**Chi phí thật mỗi Nil phát ra, theo hạng chuẩn (⚠️, giá niêm yết, 26.000đ/USD, 26% token ra):**

| Hạng chuẩn | Giá trộn / triệu token | 1 Nil tốn mình | Premium giữ tối đa (ngân sách xấu nhất 40.000đ/tháng) |
|---|---|---|---|
| Haiku 5.5 ($0,10 vào, $0,50 ra) | ≈ $0,20 | ≈ 18đ | ≈ 2.260 Nil |
| Sonnet 5.5 ($2, $10) | ≈ $4,08 | ≈ 353đ | ≈ 113 Nil |
| Fable 5.2 ($8, $40) | ≈ $16,3 | ≈ 1.414đ | ≈ 28 Nil |

Giá model lấy từ trang giá hãng (✅ theo tác tử tra; bản tóm tắt qua mô hình nhỏ nên cần kiểm lại trước khi cấu hình). **Route thật của app (DeepSeek/Xiaomi flash qua OpenRouter) chưa có giá chuẩn trong repo (❓)**; trước khi chốt số Nil cho gói cần đo chi phí thật theo P1.

**Quy tắc cấp phát an toàn:** `Nil cấp mỗi tháng × chi phí thật mỗi Nil ≤ 55% thực nhận` (thực nhận ≈ 78.000đ ⚠️ như tài liệu 15/11). Sau đó kỳ vọng thực dùng chỉ 40–60% nhờ người dùng không dùng hết.

### 3.3 Rút bài (không gọi AI)

Rút lá và đọc nội dung soạn sẵn gần như không tốn token, nên **giá là giá cố định** do Admin đặt, cốt để chống lạm dụng và giữ giá trị lượt rút, không phải để bù chi phí:

- Giá rút = **số lá của loại trải bài đã chọn × giá một lá** (ví dụ 1 lá, 3 lá, 5 lá, Celtic 10 lá). Giá một lá mặc định đề xuất **0,2 Nil**; Admin chỉnh.
- Đọc soạn sẵn đi kèm lần rút, **0 Nil thêm**; "có giới hạn" nghĩa là giới hạn bởi ví và trần ngày.
- **Lá làm rõ (trả phí, Premium):** giá theo số lá làm rõ; đề xuất tối đa **1 lá làm rõ cho trải bài ≤ 3 lá, 2 lá cho trải bài lớn hơn** (*giả định của tôi, Owner xác nhận số lá*).
- Bộ bài Premium: **cần tài khoản Premium mới rút được** (khóa ở máy chủ, không chỉ ẩn nút).
- Xem lại bài đã rút, bản đồ đã lưu: 0 Nil. Khóa kết quả 24h theo chủ đề (mục 6 của tài liệu 15/11) **giữ nguyên**; chỉ thay đoạn "1 lá làm rõ miễn phí" bằng "lá làm rõ thuộc phần trả phí".

### 3.4 Free và Premium

| | Free | Premium |
|---|---|---|
| Nil dùng cho | Chỉ mục free: rút lá bộ free, đọc soạn sẵn | Mọi mục, kể cả bộ bài Premium, phân tích sâu, Hội đồng, lá làm rõ, chat reader |
| Cách cấp | Bể tháng nhỏ + trần ngày; mở app lần đầu mỗi kỳ (cấp lười, khóa idempotent) | Bể tháng lớn + trần ngày 15% |
| Phụ thuộc chi phí AI | Gần như không (nội dung soạn sẵn); số Nil Free là **công cụ giữ nhịp và chống lạm dụng**, không phải ngân sách AI | Có: cấp theo quy tắc ≤ 55% thực nhận |
| Số minh họa (Admin chỉnh, chưa phải cấu hình) | ví dụ 20 Nil/tháng, trần ngày 2 Nil (≈ 3 lần rút 3 lá mỗi ngày với giá 0,2 Nil/lá) | theo bảng 3.2 sau khi chốt hạng chuẩn |

Free hết Nil: vẫn xem lại bài đã lưu, đọc kho kiến thức, Nhật ký; thanh báo ngày nhả tiếp, có lối nâng Premium **nhẹ nhàng, không dọa** (đã vẽ ở bảng `nil-Spend`; Owner cân nhắc giữ hay bỏ liên kết).

### 3.5 Thanh năng lượng nét liền

- Bể tháng vẽ thành **một thanh nét liền**, đúng thanh của tờ xác nhận `TarotAISheet` (cao 8, bo 4, nền #2A2629, phần còn lại vàng #C9A45C, phần sắp dùng là dải sẫm #33290F ở cuối). **Không ghi số, không ghi %.** Owner 03/12 đổi từ phương án 8 đoạn sang nét liền; mọi bảng `tarot-l1-*` và `nil-*` trên canvas đã vẽ lại theo đó.
- Trần ngày: không vẽ một thanh thứ hai; khi chạm trần ngày hiện thông báo dịu "Hôm nay bạn đã đi khá sâu. Năng lượng nhả tiếp lúc 7:00 sáng mai." (giờ theo máy, kèm GMT).
- Ngưỡng cảnh báo cũ 50% / 20% / 0% đổi thành **khoảng 50% / khoảng 25% / hết**. Đây chỉ là mốc trong tài liệu và cấu hình (Admin chỉnh), **không in lên màn hình**: người dùng chỉ thấy thanh và câu chữ nhẹ (còn nhiều, còn ít, hôm nay đã đi khá sâu).
- Chip nhẹ/vừa/sâu tại điểm dùng: nhẹ ≤ vài Nil, vừa và sâu theo ngưỡng Admin; không hiện số.
- Tính năng thay đổi mức tiêu hao: báo trước trong app, giữ nguyên một kỳ đang trả (như tài liệu 15/11 mục 10).

### 3.5a Lá làm rõ (Owner 03/12, bản vẽ `tarot-l1-Clarify-*` nháp)

- **Giới hạn mỗi trải bài:** trải từ 3 lá trở xuống tối đa **1** lá làm rõ; trải lớn hơn 3 lá tối đa **2**; mỗi lần rút một lá. Chỉ Premium; Free chỉ thấy cửa vào khóa nhẹ "Cần Premium" (Nil Free chỉ dùng cho mục free).
- **Giá cố định đề xuất 0,2 Nil/lá** (chưa phải cấu hình; cần đo chi phí thật của lời đọc ngắn). Không in số Nil, không bảng giá lên màn hình.
- **Trừ khi lá hiện ra.** Mất mạng trước đó: không trừ. AI lỗi sau khi lá đã hiện: **hoàn Nil và giữ lá** (không rút lá khác thay được).
- **Lượt tính khi lời đọc về** (đề xuất, chặn việc gây lỗi để rút lại). Lá làm rõ gắn thành phần "Bổ sung" sau phần 9 của báo cáo (đề xuất, không đánh số lại 9 phần).
- **Cùng một bộ đếm lượt** cho nút ở màn kết quả và thẻ rút bài trong khung chat người dẫn (đề xuất). Hội đồng 3 góc nhìn không rút lá làm rõ (đề xuất).
- Câu hỏi còn mở cho Owner nằm ở bảng `tarot-l1-Clarify-Sync`. Mọi con số trên đây là đề xuất, chưa phải cấu hình và chưa có mã.

### 3.6 Cách làm kỹ thuật (tóm tắt, cần Owner duyệt SQL/deploy riêng)

- **Sổ cái idempotent** (đơn vị 0,01 Nil), hai khóa kỳ: `period_id` (theo kỳ của gói: mã giao dịch gốc + chỉ số tháng kể từ ngày mua, hoặc ngày tạo tài khoản với Free) và `day_key` (YYYY-MM-DD, GMT). Lưu **mốc bắt đầu và hết hạn của kỳ** do cửa hàng/RevenueCat gửi; **không cần lưu múi giờ người dùng**.
- **Cấp lười** lúc mở app đầu kỳ + webhook RevenueCat khi gia hạn (không dùng `pg_cron`).
- **Đặt chỗ → chốt → hoàn** (khung `runMeteredOperation` đã có trong repo, chưa nối): ước tính Nil trước, chốt theo token thật sau; lỗi thì hoàn.
- **Một ví** cho mọi tính năng; Admin giữ bảng `f` theo model, giá rút một lá, bể và trần ngày theo gói; mọi đổi giá qua bản nháp → xuất bản → nhật ký như `ai_feature_configs`.
- Chuyển Free lên Premium giữa chu kỳ: kỳ Premium bắt đầu từ ngày mua và nhận đủ bể; phần Nil Free chưa dùng bỏ đi.

## 4. Mâu thuẫn với tài liệu cũ cần sửa

| Nơi | Đang ghi | Sửa theo v2 |
|---|---|---|
| Chiến lược 15/11, mục 5 | Free cấp theo tuần; Premium bể tháng nhả theo tuần; "không cấp theo ngày" | Bể theo chu kỳ từ ngày mua (Free: từ ngày tạo tài khoản) + trần ngày 0:00 GMT |
| Chiến lược 15/11, mục 6 | "1 lá làm rõ mỗi bài, ~2 Nil" miễn phí | Lá làm rõ thuộc phần trả phí |
| Chiến lược 15/11, mục 6 | Khóa theo ngày UTC+7 | Khóa theo ngày GMT (khung ngày); gói tính theo chu kỳ từ ngày mua |
| Chiến lược 15/11, mục 4 và 5 | 1 Nil ≈ 50đ; 800 Nil/tháng | 1 Nil = 10.000 token, tính ×3 theo hạng model; số Nil cấp tính lại theo bảng 3.2 |
| Chiến lược 15/11, mục 10 | Thanh năng lượng, cảnh báo 50/20/0% | Thanh theo đoạn, không số/% |
| Bảng `nil-*` đã vẽ | "0:00 (giờ của bạn)"; thanh có số; "[ngày nhả]" | Ngày làm mới theo chu kỳ gói; trần ngày 7:00 sáng (0:00 GMT); thanh nét liền không số, mốc ~50% / ~25% / hết chỉ ghi trong tài liệu (đã vẽ lại) |
| Bảng `tarot-l1-SheetVariants`, `States-A` | "0:00 giờ Việt Nam" | Giờ GMT |

## 5. Rủi ro và việc cần Owner quyết

1. **Chọn hạng chuẩn** (model mặc định của phân tích chuyên sâu); số Nil của gói phụ thuộc vào đó (bảng 3.2). Chưa có giá thật của route DeepSeek/Xiaomi.
2. **Giá một lá** (đề xuất 0,2 Nil) và **số lá làm rõ theo loại trải bài** (đề xuất 1 hoặc 2).
3. **Bể và trần ngày của Free** (ví dụ 20 Nil, 2 Nil/ngày) và **trần ngày Premium** (đề xuất 15%).
4. ~~Cấp theo tỉ lệ khi mua giữa tháng~~ **Đã giải quyết:** chu kỳ tính từ ngày mua nên không cần tính tỉ lệ.
5. ~~Giờ hiển thị~~ **Đã giải quyết:** chu kỳ chỉ hiện ngày; câu trần ngày nói "7:00 sáng mai" kèm "(0:00 GMT)" nhỏ. **Owner chốt cách 1** (đúng mốc giờ của cửa hàng); cách 2 chỉ dùng khi không có mốc giờ.
6. **Trần ngày làm dư người dùng Premium bực** nếu gặp khi đang dùng dở: cần đo (mục tiêu 10–25% người trả tiền chạm trần trước hết kỳ).
7. **Pháp lý/Play:** mô tả rõ quyền lợi và chu kỳ trong màn mua; "Nil" không có giá trị tiền, không hoàn, không dồn kỳ (đã khớp thực tế hai hãng).

## 6. Đã kiểm chứng / chưa kiểm chứng

**Đã kiểm chứng (✅):** cách hai hãng đặt khung, đơn vị, màn hình hiển thị và điều kiện credits, theo các trang trợ giúp và trang giá chính thức, tra 03/12/2026.

**Chưa kiểm chứng:**
- Bản tóm tắt các trang chính thức đi qua mô hình nhỏ, nên chữ có thể lệch đôi chút. Giá model nên đối chiếu lại trước khi cấu hình.
- Trang hỗ trợ Claude về Max/Pro (8324991, 11014257) trả về 404, nên chưa xem bản chi tiết; bội số hạn mức Ultra (10x hay 20x) chưa rõ.
- Cỡ hạn mức tuần của ChatGPT Plus/Pro, mốc bắt đầu cửa sổ của Codex, múi giờ của cả hai hãng: không được công bố.
- Các số trong bảng 3.2 và 3.4 là tính toán minh họa từ giá niêm yết; **chưa đo chi phí thật của route đang chạy**, chưa chạy mô phỏng người dùng.
- Chưa có người dùng thật nào thử trần ngày và thanh đoạn.
