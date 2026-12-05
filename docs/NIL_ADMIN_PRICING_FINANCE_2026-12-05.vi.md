# Admin: cấu hình giá Nil và dashboard thu chi lỗ lãi (thiết kế 05/12/2026)

**Người nhận:** Owner · **Trạng thái:** thiết kế để Owner duyệt, **chưa có mã giao diện, chưa có SQL, chưa deploy** · Đi cùng [NIL_MODEL_PRICING_2026-12-05.vi.md](NIL_MODEL_PRICING_2026-12-05.vi.md) (mục 10 và 11) · Phân tích UX: [docs/design/ux-analysis/nil-pricing-admin-2026-12-05.md](design/ux-analysis/nil-pricing-admin-2026-12-05.md).

**Nhãn:** **ĐÃ CÓ** = có trong repo hôm nay (đã đọc mã); **CHƯA CÓ** = phải xây; **ƯỚC TÍNH / CHƯA BIẾT** như tài liệu giá.

## Năm dòng kết luận

1. **Có hai màn mới cho Owner:** (a) **Giá và Nil** (đặt trong khu AI Studio của Admin, cạnh bộ định tuyến model): nơi Owner đổi mỏ neo, hệ số, phí nền tảng, chế độ thuế, giá gói và tên hạng model; (b) **Thu chi** (đặt trong khu Tăng trưởng): lãi lỗ theo từng hoạt động, từng gói, từng hạng model.
2. **Một nguồn công thức duy nhất:** một module tính thuần (không gọi mạng) nhận cấu hình và trả ra *bảng Nil mỗi lượt, bể từng gói, gói thêm, dùng thử, chế độ nhẹ, biên lãi*. Admin xem trước, máy chủ khi tính tiền, bài kiểm thử và dashboard cùng dùng module này; **không** có chỗ nào gõ tay một con số Nil dẫn xuất. Đổi cấu hình thì mọi số dẫn xuất tự cập nhật ngay trong bản xem trước.
3. **Một điều cần Owner hiểu về "giá mỏ neo":** người dùng **không bao giờ thấy số Nil**, và khi mỏ neo đổi thì Nil mỗi lượt và bể gói cùng co giãn ngược chiều, nên **chỉ đổi mỏ neo thì trải nghiệm của khách không đổi**. Núm thật sự làm khách thấy "rộng rãi hơn hay chặt hơn" là **tỉ lệ thực nhận đưa vào bể** (hệ số ×3 là cách nói ngược của tỉ lệ này) và **giá gói**. Màn cấu hình có cả ba núm và nói rõ tác động từng núm (mục 2.3).
4. **Dashboard chạy được ngay một phần, đủ bộ khi có ví Nil:** chi AI theo tính năng và model ĐÃ CÓ (khung đo chi phí 15/11); thực nhận ước tính tính từ số thuê bao đang hoạt động ĐÃ CÓ một phần; **doanh thu thật theo từng giao dịch, ví Nil, bảng cấu hình giá CHƯA CÓ** và cần SQL/deploy do Owner duyệt riêng (mục 4).
5. **Mọi số trên màn hình ghi rõ nguồn:** ĐO (từ nhật ký), ƯỚC TÍNH (từ cấu hình), NHẬP TAY (Owner nhập từ báo cáo Google Play). Không có số nào trông chắc chắn hơn thực tế.

## 1. Hai màn Admin và chỗ đặt

| Màn | Khu | Việc của Owner |
|---|---|---|
| **Giá và Nil** | AI Studio (cạnh Model router, Hạng model theo người dẫn) | Soạn bản nháp, xem trước, so sánh, xuất bản, quay lại bản cũ |
| **Thu chi** | Tăng trưởng (cạnh các số liệu tăng trưởng) | Xem lãi lỗ theo hoạt động, cảnh báo, nhập số đối soát |

Thêm mới, không bớt chức năng nào của Admin hiện tại (đúng quy tắc `apps/admin/AGENTS.md`); khai báo trong `admin-capabilities.json` khi làm. Vị trí là đề xuất, Owner chỉnh khi duyệt thiết kế.

## 2. Màn "Giá và Nil" (cấu hình)

### 2.1 Các ô cấu hình (đầu vào) và mặc định

| Nhóm | Ô | Mặc định | Ghi chú |
|---|---|---|---|
| Mỏ neo | **Giá trị ghi sổ 1 Nil (đ)** | 20 | "giá mỏ neo" Owner nói; co giãn mọi số Nil |
| Mỏ neo | **Hệ số lãi trên chi phí AI** | ×3 | = 1 ÷ tỉ lệ thực nhận đưa vào bể; hiện cả hai cách nói |
| Chi phí AI | Tỷ giá tham chiếu (đ/USD) | 26.000 | Owner nhập tay; xem lại khi lệch ±5% hoặc mỗi quý |
| Chi phí AI | Hệ số phí mua token | 1,10 | OpenRouter 5,5% + phí thẻ và đổi tiền |
| Chi phí AI | Giá model theo hạng (đ vào / ra / bộ nhớ đệm mỗi triệu token, USD) | theo bảng mục 1 tài liệu giá | lấy từ bộ định tuyến model, không nhập hai lần |
| Doanh thu | Chế độ thuế | "Cá nhân, giá đã gồm VAT" (bảo thủ) | 4 chế độ A–D (mục 11.2 tài liệu giá) |
| Doanh thu | Phí Google Play (%) | 15 | Owner xác nhận cho Việt Nam |
| Doanh thu | VAT (%) / khấu trừ cá nhân (%) | 10 / 2 | |
| Doanh thu | RevenueCat (%) / đổi tiền (%) / hoàn tiền (%) | 1 / 1 / 3 | hoàn tiền thay bằng số thật khi có |
| Gói | Giá từng gói (đ), chu kỳ, **hiển thị hay "sắp ra mắt"** | P1 99.000 / 999.000; Plus 199.000 ẩn giá | đúng quyết định Owner |
| Gói | Hệ số gói thêm | ×3,3 | cao hơn nhẹ gói đăng ký |
| Hành vi | Sàn Nil mỗi lượt; giữ chỗ (trung vị); trần ngày (% bể) | 6/9/15/90; theo bảng; 15% | |
| Hành vi | Dùng thử (Nil), tăng tốc đầu kỳ (Nil, số ngày, ngày hết hạn), chế độ nhẹ (tin/ngày) | 750; 1.000, 30 ngày; 10 | |
| Hạng model | **Tên hiển thị tiếng Việt và tiếng Anh** của từng hạng; model nào chạy hạng đó | Tiêu chuẩn / Chuyên sâu / Nhẹ (tên cuối do Owner chọn) | không bao giờ hiện tên nhà cung cấp cho khách |

### 2.2 Số tự tính (đầu ra, chỉ đọc, cập nhật tức thì khi sửa bản nháp)

Thác nước doanh thu của từng gói (giá khách trả → VAT → phí Play → RevenueCat → đổi tiền → hoàn tiền → khấu trừ → **thực nhận**); **bể Nil tháng** = thực nhận ÷ mỏ neo, làm tròn xuống bội của 50; **Nil mỗi lượt** = max(sàn, ⌈ hệ số × chi phí thật ÷ mỏ neo ⌉) cho từng hạng và từng tính năng; gói thêm; trần dùng thử; chi phí tối đa chế độ nhẹ; **biên lãi gộp ở mức dùng hết bể** (đúng 1 − 1/hệ số khi mọi thứ khớp); độ phủ chân dung (điển hình / khám phá / nặng) so với bể; hòa vốn dùng thử; phần vượt lượt cuối tối đa bị Nilaza gánh. Ví dụ kiểm: cấu hình mặc định kịch bản A phải ra **3.627 Nil → 3.600**; kịch bản B ra **3.537 → 3.500**; các số này là *bộ kiểm thử* của module (mục 5).

### 2.3 Ba núm và tác động thật (Owner đọc phần này trước khi chỉnh)

| Núm | Đổi thì | Khách thấy gì | Rủi ro |
|---|---|---|---|
| **Mỏ neo** (đ mỗi Nil) | Mọi số Nil co giãn ngược; bể và Nil mỗi lượt cùng đổi | **Không thấy khác** (không hiện số Nil) | Gần như không; chỉ đổi cách đọc sổ |
| **Hệ số lãi** (×3 → ×2,5) | Bể to lên (từ 3.500 lên khoảng 4.200 Nil) | **Rộng rãi hơn**: dùng được nhiều hơn với cùng giá | Biên lãi giảm; cảnh báo khi dưới ×2,5, chặn khi dưới ×2 |
| **Giá gói** (99.000 → 119.000) | Thực nhận lên; nếu giữ hệ số thì bể to lên | Giá cao hơn nhưng được nhiều hơn | Chuyển đổi có thể giảm (CHƯA BIẾT) |

Chế độ "khóa số Nil của gói" cho Owner giữ cố định 3.500 Nil khi đổi mỏ neo: lúc đó hệ số lãi thực tế thay đổi và màn hình **báo ngay hệ số mới** và chặn xuất bản nếu dưới ngưỡng. Đây là chỗ Owner hay nhầm nhất, nên bản xem trước luôn đặt "hệ số lãi thực tế" ở dòng đầu.

### 2.4 Quy trình an toàn (giống các cấu hình Admin khác: nháp, xem trước, xuất bản, nhật ký)

1. **Nháp** tách khỏi bản đang chạy; sửa thoải mái, không ảnh hưởng người dùng.
2. **Xem trước trước/sau** từng gói và từng hạng; số đổi tô nổi; hệ số lãi thực tế và độ phủ chân dung hiện ở đầu.
3. **Chốt chặn:** cảnh báo dưới ×2,5; chặn dưới ×2; chặn khi chi phí thật của cả bể (bể × mỏ neo ÷ 3) vượt thực nhận, tức lỗ chắc chắn; chặn khi thiếu một ô bắt buộc; hỏi lại khi tỷ giá lệch hơn 5% so với bản trước.
4. **Xuất bản** cần Owner xác nhận bằng một câu mô tả thay đổi; ghi nhật ký (ai, khi nào, trước/sau, lý do); mỗi bản có số phiên bản.
5. **Hiệu lực từ chu kỳ mới:** số dư và quyền lợi đã cấp trong chu kỳ đang chạy **không bị đổi giữa chừng**; người mua mới và lần cấp kế tiếp dùng bản mới. Bản đang chạy hiển thị rõ ngày có hiệu lực.
6. **Quay về bản cũ** bằng một thao tác (tạo bản mới có nội dung bản cũ).
7. Khuyến nghị cho kho sổ ví (bước N1, còn chờ Owner duyệt): **ghi số dư theo "đơn vị ghi sổ" (đồng) thay vì theo số Nil**, Nil chỉ là cách đọc = đơn vị ÷ mỏ neo. Khi đó đổi mỏ neo không chạm vào số dư của ai.

## 3. Màn "Thu chi" (dashboard hiệu suất)

### 3.1 Cách tính lãi lỗ theo từng hoạt động

- **Hoạt động** = tính năng AI (chat, lá làm rõ, hội đồng, phân tích sâu, Tarot AI, chiêm tinh…) và việc không gọi AI (rút lá, thư viện).
- **Doanh thu ghi nhận của một hoạt động** = số Nil người dùng đã tiêu cho nó × (thực nhận bình quân mỗi Nil trong kỳ). Phần Nil **hết hạn không dùng** (breakage) tính riêng là "lãi chưa dùng".
- **Chi phí** = chi AI thật của hoạt động đó (từ nhật ký gọi model) + phần vượt lượt cuối Nilaza gánh.
- **Lãi gộp** = doanh thu ghi nhận − chi phí; **hệ số thực** = doanh thu ghi nhận ÷ chi phí, so với hệ số mục tiêu ×3. Nếu một hoạt động có hệ số thực dưới 2,5, đó là dấu hiệu bảng Nil mỗi lượt của hoạt động ấy đang rẻ hơn chi phí (ví dụ giá model đổi hoặc người dùng gửi ngữ cảnh dài hơn dự tính).

### 3.2 Bố cục màn hình

1. **Hàng đầu (kỳ chọn được: 7 ngày, tháng này, tháng trước):** Thực nhận · Chi AI · Lãi gộp · **Hệ số thực** (kèm mục tiêu ×3) · Người trả tiền đang hoạt động. Mỗi thẻ có nhãn nguồn (ĐO / ƯỚC TÍNH / NHẬP TAY).
2. **Bảng lãi lỗ theo hoạt động:** Nil tiêu · doanh thu ghi nhận · chi AI · lãi · hệ số thực · xu hướng; sắp xếp được; hoạt động dưới ngưỡng tô màu và có dòng giải thích bằng chữ ("Phân tích sâu: hệ số 2,1, thấp hơn mục tiêu 3").
3. **Theo gói và nhóm người dùng:** Free, Premium tháng, năm, người mới 30 ngày đầu (không còn nhóm dùng thử: Owner 05/12 vòng 2 bỏ nút dùng thử); chi AI bình quân và phân vị (giữa, 90%, 99%) mỗi người mỗi tháng; chỉ hiện nhóm từ 5 người trở lên.
4. **Theo hạng model:** chi theo hạng Tiêu chuẩn / Chuyên sâu / Nhẹ; số lượt; chi phí trung bình mỗi lượt so với bảng Nil mỗi lượt.
5. **Dòng Nil:** đã cấp, đã bán (gói thêm), đã tiêu, hết hạn, **số dư treo** (nợ phải cung cấp dịch vụ); tỉ lệ hết bể trong 20 ngày đầu (điều kiện mở Premium Plus, ngưỡng 15% Owner chỉnh); doanh thu gói thêm.
6. **Cảnh báo (hộp riêng, chữ rõ):** hệ số thực dưới ngưỡng; tỷ giá nhập tay lệch quá 5% hoặc quá 90 ngày chưa xem lại; phần vượt lượt cuối Nilaza gánh quá ngưỡng; chi AI của người dùng Free (chat Free trừ Nil từ ngăn Free) vượt trần; tỉ lệ thẻ «nhìn sâu hơn» được hiện / bấm / mua bất thường; hoàn tiền thực tế (do Google Play xử lý) vượt giả định; **dữ liệu cũ** (nguồn nào chưa cập nhật bao lâu).
7. **Đối soát (nhập tay hàng tháng):** ô nhập thực nhận thật theo báo cáo thu nhập Google Play và hóa đơn nhà cung cấp AI; dashboard so với ước tính và hiện chênh lệch; từ đó Owner chỉnh phí nền tảng trong cấu hình.

### 3.3 Riêng tư

Chỉ số tổng hợp; **không** hiện định danh người dùng, không hiện nội dung chat, câu hỏi hay dữ liệu sinh; nhóm dưới 5 người gộp lại. Cột theo người chỉ có phân vị, không có danh sách.

## 4. Dữ liệu có sẵn và dữ liệu phải xây (nói thẳng)

| Nguồn | Hôm nay | Dashboard dùng để | Việc phải làm |
|---|---|---|---|
| Chi AI mỗi lượt theo tính năng, model, token, nguồn chi phí (đo/ước/không rõ) | **ĐÃ CÓ**: view `ai_cost_calls` và hàm `get_ai_cost_summary` (15/11/2026), chỉ dịch vụ và Admin đọc | Cột chi phí, theo hạng model | Nối tên hạng Nilaza vào model; chưa có "số Nil đã tính" nên chưa có hệ số thực |
| Giữ chỗ và hạn mức chi theo chiến dịch | **ĐÃ CÓ**: bảng `ai_usage_*` và `ai_budget_*` (10/2026) | Phần vượt lượt cuối, trần ngày | Dùng chung cho Nil; chưa nối vào các endpoint (khung `runMeteredOperation` chưa gắn) |
| Thuê bao đang hoạt động | **ĐÃ CÓ một phần**: bảng `subscriptions` qua webhook RevenueCat (sản phẩm, kỳ hết hạn, môi trường) | Số người trả tiền; thực nhận **ƯỚC TÍNH** = số thuê bao × thực nhận theo cấu hình | Không có giá/số tiền theo giao dịch |
| **Doanh thu thật theo giao dịch** (giá, tiền tệ, thuế, hoa hồng ước, hoàn tiền) | **CHƯA CÓ**: bảng sự kiện webhook chỉ lưu mã sự kiện, loại, người dùng, thời điểm, kết quả; RevenueCat có gửi các trường `price`, `currency`, `tax_percentage`, `commission_percentage` (là số ước của RevenueCat; hoàn tiền là số âm) | Thực nhận thật, hoàn tiền thật | Thêm bảng sổ doanh thu và mở rộng webhook: **SQL + deploy Edge Function, Owner duyệt riêng** |
| **Ví Nil** (cấp, tiêu, hết hạn, mua thêm) | **CHƯA CÓ** (bước N1) | Doanh thu ghi nhận theo hoạt động, breakage, Plus | Làm theo lộ trình N0 đến N4 |
| **Cấu hình giá có phiên bản** | **CHƯA CÓ** | Màn Giá và Nil | Bảng cấu hình + nhật ký; **SQL, Owner duyệt riêng**. Mẫu "nháp → xuất bản → nhật ký" ĐÃ CÓ ở các cấu hình AI |
| Báo cáo thu nhập Google Play, hóa đơn nhà cung cấp AI | Nhập tay | Đối soát | Ô nhập tay trên màn Thu chi (không tự lấy từ Play) |

**Giao theo giai đoạn (đề xuất):**

- **Giai đoạn A (chạy với dữ liệu ĐÃ CÓ):** màn Giá và Nil ở chế độ *tính và xem trước* (chưa xuất bản vì chưa có bảng cấu hình), cộng thẻ Thu chi: chi AI theo tính năng và model, số người trả tiền, thực nhận ƯỚC TÍNH, hệ số thực ƯỚC TÍNH, nhãn rõ "chưa có Nil, chưa có doanh thu thật". Không cần SQL mới nếu tính phía trình duyệt từ hàm đọc sẵn; xuất bản cấu hình thì cần.
- **Giai đoạn B (sau ví Nil, N1 đến N3):** dòng Nil, doanh thu ghi nhận theo hoạt động, breakage, điều kiện mở Plus.
- **Giai đoạn C (sau sổ doanh thu):** thực nhận thật, hoàn tiền thật, đối soát.

## 5. Nguồn công thức duy nhất và kiểm thử

- Một module thuần, dự kiến `packages/nil-pricing` (TypeScript, không gọi mạng, không đọc môi trường): `computeRateCard(config)`, `computeWaterfall(config, plan)`, `computePools(config)`, `computeMargins(config, usage)`.
- **Mọi nơi dùng chung:** màn xem trước Admin, hàm tính tiền ở máy chủ khi có ví, bộ kiểm thử, dashboard; không có bản sao công thức trong giao diện.
- **Bộ kiểm thử bằng số của tài liệu này:** mỗi kịch bản thuế A đến D cho 5 gói; Nil mỗi lượt 4 tính năng × 4 hạng; ví dụ đổi mỏ neo 20 sang 25 phải giữ hệ số lãi (khi chế độ tự co giãn) và phải báo hệ số mới (khi khóa số Nil).
- Các hàm tiền dùng số nguyên (đồng) và làm tròn theo đúng một quy tắc đã ghi, tránh sai số số thực.

## 6. Tác động toàn hệ thống (bản rà theo cổng thiết kế)

- **Lối vào:** hai trang Admin mới; không đổi gì ở ứng dụng điện thoại ở bước này. Màn Premium chọn gói (mục 7) là việc ứng dụng, có prototype riêng.
- **Ghi dữ liệu:** bản này không ghi gì. Khi làm: bảng cấu hình giá có phiên bản, nhật ký; sổ doanh thu; ví Nil (đều cần SQL do Owner duyệt từng gói).
- **Hợp đồng máy chủ:** máy chủ chỉ đọc **bản đã xuất bản**; bản nháp không bao giờ ảnh hưởng người dùng. Hàm tính tiền dùng module thuần.
- **Quyền:** chỉ vai trò Owner được xuất bản cấu hình giá; vai trò khác chỉ xem (đúng mô hình vai trò Admin hiện có).
- **Riêng tư:** dashboard chỉ số tổng hợp; ngưỡng nhóm tối thiểu 5.
- **Quan sát:** bản thân dashboard là quan sát; thêm cảnh báo hệ số thực.
- **Quay lại:** quay về bản cấu hình cũ; tắt hiển thị trang bằng công tắc tính năng Admin.
- **Cố ý chưa chạm:** mã ứng dụng, Edge Function, Play Console, mọi bảng; không hiện số Nil cho người dùng.

## 7. Màn chọn gói cho người dùng (có thay đổi)

Prototype cùng bản này vẽ màn **Premium · Chọn gói** với: thẻ Premium tháng và năm (giá lấy từ Google Play), thẻ **Premium Plus "sắp ra mắt"** không giá, không nút mua, không đồng hồ đếm ngược; thanh "năng lượng" bằng chữ và hình (không số Nil); thẻ **«Muốn nhìn sâu hơn?»** chỉ hiện có điều kiện (câu hỏi cần chiều sâu hoặc câu trả lời chưa thuyết phục, do tác nhân độc lập chấm; câu trả lời tốt thì không hiện; không tên hạng, không số lần, không số Nil); hết hạn mức thì tự chuyển chế độ Nhẹ có nhãn «Nhẹ» và biểu tượng giải thích; gói thêm vẫn dùng được sau khi hủy Premium; Free chat được với người dẫn Free (trừ Nil), người dẫn Premium bị khóa; không bài mẫu, không nút dùng thử, không nút hoàn tiền (vòng 2, Owner 05/12). Tất cả các trạng thái và chữ 150% có trong prototype.

**Cập nhật Owner duyệt 05/12/2026:** (1) Màn Premium: gói tháng là thẻ chính, gói năm nằm dưới «Hoặc trả theo năm»; bỏ dòng hoàn tiền. (2) Admin «Giá và Nil» có khối «Gợi ý nhìn sâu»: mô hình chấm Gemini Decision 1, ngưỡng xác suất hiện lời mời (khởi tạo 0,80, Admin chỉnh), tối đa 1 lần mỗi phiên và 1 lần mỗi 5 câu trả lời, thời gian chờ 2 giây, khóa cứng khi có tín hiệu khủng hoảng, bảng kết quả hiện/bấm/mua (dữ liệu mẫu). (3) Chọn «Người dẫn nào là Premium»: **Admin đã có sẵn** ô «Gói truy cập» (free / premium-preview / premium) cho từng Người dẫn ở Nội dung → Người dẫn, nên không vẽ thêm màn mới; việc cần làm là kiểm app và máy chủ khóa chat Người dẫn Premium với Free đúng thiết kế (chưa kiểm chứng).

## 8. Câu hỏi cho Owner

| # | Câu hỏi | Chặn việc? |
|---|---|---|
| 1 | Duyệt vị trí hai màn (AI Studio và Tăng trưởng) hay muốn gom thành một khu "Tài chính"? | Không |
| 2 | ~~Tên hạng model cho khách~~ **Đã đóng (Owner 05/12 vòng 2):** không hiện tên hạng ở giao diện thường; tên hạng chỉ ở Admin. Tác nhân chấm «có nên hiện nhìn sâu hơn» dùng Gemini Decision 1 (Owner chọn 05/12; xem mục 12.6 tài liệu giá Nil); còn mở: rà riêng tư và khai báo dữ liệu Play | Không chặn thiết kế; chặn bật tính năng |
| 3 | Có thêm "Báo cho tôi khi Plus ra mắt" không (thu thập quan tâm, cần đồng ý rõ)? | Không |
| 4 | Ngưỡng cảnh báo hệ số thực (đề xuất cảnh báo dưới 2,5, chặn dưới 2) và ngưỡng mở Plus (15% hết bể trong 20 ngày) | Không |
| 5 | Xác nhận kịch bản thuế thật (Play Console + tư vấn thuế) để chuyển từ "bảo thủ" sang số thật | Không chặn thiết kế; chặn con số cuối |
| 6 | Cho phép khuyến nghị ghi sổ ví theo đồng (mục 2.4 điểm 7) khi làm N1 | Chặn N1 |

## 9. Đã kiểm chứng / chưa kiểm chứng

**Đã kiểm chứng (đọc mã và tài liệu hôm nay):** Admin hiện có khu AI Studio, Tăng trưởng, hạng model theo người dẫn, bộ định tuyến, chiến dịch; có view đo chi phí AI theo tính năng và model; có bảng giữ chỗ/hạn mức chi; webhook RevenueCat chỉ lưu mã sự kiện, loại, người dùng, thời điểm, kết quả và cập nhật bảng thuê bao (không lưu số tiền); tài liệu RevenueCat liệt kê các trường `price`, `currency`, `tax_percentage`, `commission_percentage` trong sự kiện.

**Chưa kiểm chứng:** mọi thứ ở dạng thiết kế; giao diện chưa có mã; trường tiền của RevenueCat đúng cho thị trường Việt Nam và hoàn tiền Google Play chưa thử; module công thức chưa viết; số liệu chi AI thật chưa có (vẫn ƯỚC TÍNH); chưa có hội đồng khách hàng hay Owner duyệt cho các màn trên.
