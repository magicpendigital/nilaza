# Bàn giao UX — Admin «Trần chi phí AI mỗi ngày» (lô 2.2, 18/12/2026)

> **Trạng thái:** CHƯA có bản vẽ, CHƯA có mã giao diện. Theo cổng thiết kế (Owner 29/11), màn này chỉ được code sau khi có prototype trên Artifact được Owner duyệt. Tài liệu này là đầu vào cho người làm prototype: bước 1–3 của `nilaza-ux-design-gate` (tác động, tra bản vẽ, phân tích UX) cộng bản nháp chữ.
> Thiết kế hệ thống: [AI_DAILY_COST_CEILING_DESIGN_2026-12-18.vi.md](AI_DAILY_COST_CEILING_DESIGN_2026-12-18.vi.md). Dữ liệu cho màn hình đến từ RPC `get_ai_cost_ceiling_status` (SQL `20261218100000`, chưa chạy).

## 1. Tác động hệ thống

**Màn bị tác động (Admin, không có màn mới trong app khách):**

| Màn | Thay đổi đề xuất | Tệp ở `apps/admin` (khi được code) |
|---|---|---|
| Tổng quan › khối «Chi phí AI» | Thay dòng «Ngân sách chính sách g1-2026-10-02 … chưa kích hoạt trên máy chủ» bằng thẻ trạng thái két hôm nay (đã dùng / trần / %, mức cảnh báo, giờ mở lại) và lối «Chỉnh trần» | `overview.js` (bỏ hằng `BUDGET_POLICY_G1` khỏi phần hiển thị trần; `scripts/admin-ai-cost.test.mjs` đang kiểm hằng này ⇒ sửa test cùng lúc), `overview.css` |
| AI › Tính năng AI › tab mới «Trần chi phí» (vị trí do prototype chốt) | Trạng thái hôm nay, theo tính năng, 14 ngày, ô chỉnh trần, Lưu nháp → Xem lại & phát hành, lịch sử phiên bản | tệp mới `cost-ceiling.js` (+ CSS), `ai-studio.html` (nạp tệp, vùng hiển thị), `shell.js` (`viRouteLabels`, `navGroups`), `admin-capabilities.json` (route), `workflow-catalog.js` nếu danh mục có ghim |
| Vận hành › Lịch sử thao tác | Nhãn tiếng Việt cho hai hành động mới `ai.cost_ceiling.draft`, `ai.cost_ceiling.publish` (hiện sẽ hiện mã thô) | `timeline.js` (`actionLabels`) |
| AI › Chạy thử & chấm điểm | Câu lỗi khi lượt chạy thử bị chặn vì két đầy (mã do lô 2.2b chốt) | `ai-evals.js` |
| Phân quyền RPC phía trình duyệt | Thêm 3 RPC vào danh sách cho phép: `get_ai_cost_ceiling_status: "ai.read"`, `save_ai_cost_ceiling_draft: "ai.manage"`, `publish_ai_cost_ceiling: "ai.manage"` | `workspace-guard.js` |
| Kiểm thử | Test jsdom cho thẻ Tổng quan, tab trần, mã lỗi trùng SQL, nút bị chặn luôn nói lý do | `scripts/admin-cost-ceiling.test.mjs` (mới), thêm vào `admin:test` |
| Hợp đồng thiết kế | Trang mới trên canvas Admin, các board, đăng ký | `docs/design/SCREEN_CONTRACTS.json`, `docs/design/ARTIFACT_REGISTRY.json` |

**Dữ liệu:** chỉ đọc qua `get_ai_cost_ceiling_status` (ai.read); ghi qua `save_ai_cost_ceiling_draft` và `publish_ai_cost_ceiling` (ai.manage = chỉ Owner). Không có dữ liệu người dùng: sổ không lưu tài khoản, câu hỏi hay câu trả lời; trường `createdBy`/`publishedBy` là mã tài khoản quản trị (Admin đổi thành tên qua danh sách thành viên sẵn có, như các trang khác).

**App khách:** không màn mới. Khi chạm trần, hàm AI trả `feature_paused` (kèm `reason: "cost_ceiling"`) và app hiện câu «… đang tạm nghỉ một chút. Lượt của bạn vẫn còn, hãy thử lại sau» đã có sẵn. Câu khủng hoảng và thẻ 115 không bị ảnh hưởng. Nếu sau này muốn câu riêng cho trần (ví dụ nói rõ giờ mở lại) thì đó là thay đổi màn app, phải qua cổng thiết kế và `nilaza-content-review`.

**Trợ năng:** mức cảnh báo không chỉ bằng màu (luôn có chữ «Bình thường / Hơn một nửa / Sắp chạm trần / Đã chạm trần»); số tiền đọc được bằng trình đọc màn hình (ví dụ «2 phẩy 65 đô trên 5 đô»); điện thoại 390px như board `admin-v3-Phone`; theme sáng và tối theo Design System.

**Liên quan:** Tổng quan › Chi phí AI (`get_ai_cost_summary`, số theo tính năng/model trong 7–30 ngày), «Thu chi» trong bản vẽ Giá & Nil (chi phí AI thật), Bật/tắt & hạn mức (`ai_feature_switches`, tắt hẳn một tính năng), ngân sách chạy thử eval 5 USD/tháng (riêng, vẫn giữ).

## 2. Tra bản vẽ (`docs/design/ARTIFACT_REGISTRY.json`, 18/12/2026)

| Mục đăng ký | Trạng thái | Liên quan | Phủ màn này? |
|---|---|---|---|
| `admin-v3-2026-12-13` (board `admin-v3-Overview`, `admin-v3-States`, `admin-v3-Phone`) | owner-approved 14/12 | Tổng quan có khối «chi phí» và «trạng thái mọi thứ ổn»; bộ trạng thái chung (trống, tải, lỗi, chỉ xem, nháp, đang chạy, thành công, thất bại, xung đột) | **Không**: chi phí chỉ đọc, không có trần ngày, không có ô chỉnh |
| `nil-pricing-2026-12-05` (board `nilp-Admin-Finance`, `nilp-Admin-Price`) | owner-approved 05/12 | «Thu chi» có cảnh báo và nhãn nguồn số liệu; «Giá và Nil» có chốt chặn, xem trước–sau, xuất bản, hoàn tác | **Không**; dùng lại cách trình bày cảnh báo và hộp xem trước–sau |
| `admin-v4-2026-12-15` Bộ chọn hạng (board `admin-v4-Router`, `admin-v4-States`) | owner-approved 16/12 | Mẫu Lưu nháp → Xem lại & phát hành có ghi chú, nút bị chặn nói lý do | **Không**; dùng lại mẫu hộp phát hành |

**Kết luận:** cần **prototype mới**. Theo quy tắc «mở rộng, không rải», thêm một trang mới (ví dụ `admin-v5-cost-ceiling-<ngày>`) vào canvas Admin đang dùng, cài Design System, không sửa board cũ; đăng ký `draft` tới khi Owner duyệt.

## 3. Phân tích UX ngắn

- **Người dùng màn này:** Owner (sửa), thành viên có `ai.read` (chỉ xem).
- **Việc cần làm:** «Hôm nay AI đã tốn bao nhiêu, còn bao nhiêu, có ai đang bị dừng không; khi chạy quảng cáo thì nâng trần nhanh mà không sợ bấm nhầm; sau này xem lại ai đã đổi, vì sao.»
- **Bối cảnh cảm xúc:** thường bình thản (liếc Tổng quan buổi sáng); đôi khi gấp và lo (chiến dịch đang chạy, AI tạm nghỉ, người dùng phàn nàn). Giọng màn hình: bình tĩnh, có số, cảnh báo khi thật sự cần (theo phân tích `admin-v3`).
- **Hành vi:** nhìn Tổng quan trước ⇒ thẻ phải cho biết mức trong một cái liếc (chữ + thanh %), có lối «Chỉnh trần». Khi gấp: từ thẻ «Đã chạm trần» một chạm tới ô chỉnh, điền số, lý do, phát hành.
- **Phản hồi thao tác bất đồng bộ:** Lưu nháp (đang lưu → «Đã lưu nháp lúc …»; lỗi thì giữ nguyên số đã gõ); Phát hành (hộp xem lại cũ → mới, tác động tức thì; đang phát hành; thành công cập nhật thẻ trạng thái ngay); tải lại trạng thái có dấu thời gian «Cập nhật lúc …».
- **Không làm:** không đếm ngược, không màu đỏ nhấp nháy, không nút «Nâng thêm» một chạm không có lý do (rủi ro bấm nhầm tốn tiền).
- **Tâm lý mua (phía khách):** màn này không bán gì. Hậu quả hướng khách: khi két đầy, khách thấy AI «tạm nghỉ» — trải nghiệm kém nếu xảy ra giờ cao điểm của chiến dịch; vì vậy thẻ «Sắp chạm trần» (80 %) cần đủ nổi để Owner kịp nâng.

## 4. Trạng thái màn hình cần có trong prototype

1. **Đang tải.**
2. **Lỗi tải** (RPC lỗi/mạng): không khóa thao tác khác; nói rõ AI vẫn chạy theo mức đang áp trên máy chủ.
3. **Máy chủ chưa có SQL** (`missingFunction`): nói chưa có giới hạn tổng theo ngày.
4. **Chưa phát hành mức riêng** (`capSource: "default"`): đang dùng 5 USD mặc định.
5. **Bình thường** (< 50 %).
6. **Hơn một nửa** (≥ 50 %, thời điểm chạm).
7. **Sắp chạm trần** (≥ 80 %, thời điểm chạm).
8. **Đã chạm trần** (`level: "reached"`): AI tạm nghỉ, lúc chạm, số lượt đã bị dừng, giờ mở lại 0:00, lối chỉnh trần.
9. **Có phần vượt ước tính** (`overrunMicro > 0`): một dòng giải thích nhẹ.
10. **Có bản nháp chưa phát hành** (khác mức đang chạy).
11. **Chỉ xem** (có `ai.read`, không có `ai.manage`): không ô sửa; câu «Chỉ Owner chỉnh được trần chi phí».
12. **Lỗi nhập** theo mã SQL: `cap_required`, `cap_below_min`, `cap_above_max`, `cap_not_whole_cents`, `note_too_long`; lý do phát hành < 10 ký tự.
13. **Lưu nháp thất bại / phát hành thất bại / xung đột** (bản nháp đã bị thay ở tab khác: `ai_cost_ceiling_not_draft`).
14. **Hộp xem lại khi hạ trần dưới số đã dùng hôm nay** (AI tạm nghỉ ngay).
15. **Hộp xem lại khi nâng mạnh** (> 2 lần, nếu Owner chọn xác nhận hai lần — câu hỏi 4 của thiết kế).
16. **Theo tính năng hôm nay** (lượt gọi, đã tính, đang giữ) và **14 ngày gần nhất** (đã dùng/trần/ngày chạm trần); trạng thái **chưa có ngày nào**.
17. **Lịch sử phiên bản** (phiên bản, mức, trước đó, ai, lúc nào, lý do).
18. **Điện thoại 390px**, **chữ 150 %**, theme sáng/tối.

## 5. Bản nháp chữ tiếng Việt (cần `nilaza-content-review` bước ngôn ngữ trước khi code)

| Chỗ | Chữ |
|---|---|
| Tiêu đề | Trần chi phí AI mỗi ngày |
| Mô tả ngắn | Tổng tiền gọi AI của mọi tính năng trong một ngày theo giờ Việt Nam. Chạm trần thì AI tạm nghỉ tới 0:00; câu hỗ trợ khủng hoảng và số 115 vẫn luôn hiện. |
| Thẻ trạng thái | Hôm nay đã dùng **2,65 USD / 5,00 USD** (53 %) |
| Dòng phụ | Đang giữ chỗ cho các lượt đang chạy: 0,01 USD · Mở lại lúc 0:00 (giờ Việt Nam) |
| Mức «ok» | Bình thường |
| Mức 50 % | Đã dùng hơn một nửa trần hôm nay (từ 14:05). |
| Mức 80 % | Sắp chạm trần: đã dùng 80 % (từ 19:40). Nếu đang chạy quảng cáo, cân nhắc nâng trần. |
| Đã chạm trần | AI đang tạm nghỉ vì đã chạm trần lúc 21:12. 37 lượt gọi AI đã bị dừng. AI mở lại lúc 0:00 hoặc ngay khi bạn nâng trần. |
| Mặc định | Đang dùng mức mặc định 5 USD/ngày (chưa phát hành mức riêng). |
| Chưa có SQL | Máy chủ chưa có bảng trần chi phí (SQL 20261218100000 chưa chạy). Hiện chưa có giới hạn tổng theo ngày. |
| Lỗi tải | Không tải được trạng thái trần chi phí. Thử tải lại. AI vẫn chạy theo mức đang áp trên máy chủ. |
| Vượt ước tính | Chi phí thật vượt ước tính 0,15 USD hôm nay (thường do bảng giá tham khảo cũ). Đã tính đủ vào số đã dùng. |
| Ô nhập | Trần mới (USD/ngày) — gợi ý: Từ 1 đến 100 USD, tối đa 2 chữ số thập phân. |
| `cap_required` | Nhập số tiền. |
| `cap_below_min` | Tối thiểu 1 USD/ngày. |
| `cap_above_max` | Tối đa 100 USD/ngày. Muốn cao hơn cần đổi giới hạn trên máy chủ (một lần chạy SQL, Owner duyệt). |
| `cap_not_whole_cents` | Chỉ nhập tới xu (2 chữ số thập phân). |
| `note_too_long` | Ghi chú tối đa 500 ký tự. |
| Nút | Lưu nháp · Xem lại & phát hành |
| Nút bị chặn (lý do) | Chỉ Owner chỉnh được trần chi phí. · Chưa có thay đổi so với mức đang chạy. · Đang lưu… |
| Hộp xem lại | Trần đang chạy **5,00 USD** → trần mới **20,00 USD**. Có hiệu lực ở lượt gọi AI kế tiếp (vài giây), không cần deploy. |
| Cảnh báo khi hạ dưới số đã dùng | Hôm nay đã dùng 6,20 USD, cao hơn trần mới. AI sẽ tạm nghỉ ngay tới 0:00 hoặc tới khi bạn nâng lại. Các lượt đang chạy vẫn hoàn tất. |
| Lý do | Lý do (bắt buộc, 10–500 ký tự) — ví dụ: «Chạy quảng cáo Facebook 20–22/12». |
| Phát hành xong | Đã phát hành trần 20,00 USD/ngày (phiên bản 3). |
| Lỗi xung đột | Bản nháp đã thay đổi ở nơi khác. Tải lại để xem bản mới nhất; số bạn vừa gõ vẫn được giữ. |
| Lịch sử | Phiên bản 3 · 20,00 USD · phát hành 18/12 21:30 bởi Owner · trước đó 5,00 USD · Lý do: … |
| Lịch sử thao tác | `ai.cost_ceiling.draft` → Lưu nháp trần chi phí AI · `ai.cost_ceiling.publish` → Phát hành trần chi phí AI |
| Chạy thử bị chặn | Hôm nay đã chạm trần chi phí AI nên chưa chạy thử được. Nâng trần hoặc chờ 0:00. |
| Theo tính năng | Tính năng · Lượt gọi model · Đã tính · Đang giữ |

Số trong bảng là ví dụ. Định dạng tiền như khối Chi phí AI hiện có (`toLocaleString("vi-VN")`, «2,65 USD»).

## 6. Câu hỏi cho người làm prototype (và Owner)

1. **Đặt ở đâu?** Đề xuất: thẻ trên Tổng quan + tab «Trần chi phí» trong AI › Tính năng AI (cạnh «Bật/tắt & hạn mức»). Phương án khác: một mục riêng trong nhóm «Vận hành».
2. Khi đã chạm trần, có **băng thông báo trên mọi trang Admin** không, hay chỉ trên Tổng quan?
3. 14 ngày gần nhất: **bảng** hay **cột nhỏ** (theo quy tắc biểu đồ của Design System)?
4. Có cần **xác nhận hai lần** khi nâng > 2 lần mức đang chạy (câu hỏi 4 trong thiết kế)?
5. Hiện **số lượt bị dừng** (có) — không có «số người bị ảnh hưởng» vì sổ không lưu tài khoản; chấp nhận được không?
6. Có cần lối sang **«Thu chi»** (bản vẽ Giá & Nil) để so chi phí AI với doanh thu không?
7. Câu cho khách khi két đầy: giữ câu «đang tạm nghỉ» chung hay viết câu riêng (khi đó thêm màn app vào cổng thiết kế và rà nội dung)?

## 7. Bảng khách hàng (bước 5 của cổng)

Màn Admin không hướng tới khách; đề xuất chạy bảng rút gọn như `admin-v3` với hai chân dung giả định `emotional_reflection_customer_qa_agent` và `premium_buyer_customer_qa_agent` trên **hậu quả hướng khách**: AI tạm nghỉ giữa chừng một ngày (đặc biệt ngày chạy quảng cáo, người mới vừa tải app), câu hiện ra có làm họ mất niềm tin không, có nên nói giờ mở lại không. Kết quả là giả thuyết, chưa kiểm với người thật.

## 8. Ngoài phạm vi lô này

Không code giao diện, không prototype, không đổi app khách, không email/thông báo cho Owner (chưa có máy gửi), không trần theo từng tính năng.
