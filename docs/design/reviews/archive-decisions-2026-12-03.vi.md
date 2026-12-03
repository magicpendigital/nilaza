# Thiết kế cũ và mới trước khi lưu trữ — bản phân tích để Owner quyết (03/12/2026)

Canvas: <https://claude.ai/artifact/UyhXpoqEUT3RMFJzgPUJ8y> · bản đã đọc: `1796285922-7ce6` (89 bảng, 5 trang).
Cách làm: đọc chữ trong từng bảng và đối chiếu với sổ (`SCREEN_CONTRACTS.json`, `ARTIFACT_REGISTRY.json`), `PLAN.md` và mã. **Không sửa canvas, không sửa mã.** Chi tiết đã kiểm / chưa kiểm ở mục 5.

## 1. Tóm tắt

- **Rất ít bảng thật sự "cũ".** Trong 89 bảng: **76 hiện hành**, **11 tham chiếu**, **2 nên lưu trữ** (`BookQuote` làm được ngay; `TarotResult` chờ Câu 1). Ba bảng nữa sẽ lưu trữ **khi bản thay thế xong**: `TarotResultFree`, `TarotDraw`, `Explore`.
- Phần lớn cặp "cũ/mới" thực ra **bổ sung cho nhau** (ví dụ các bảng `tarot-l1-*` vẽ thêm trạng thái cho khung `TarotFreeNote`, không thay nó). Lưu trữ nhầm sẽ làm mất phần duy nhất còn thiếu ở bảng mới.
- Việc cần hơn lưu trữ là **sửa chữ trên bảng hiện hành** cho khớp quyết định của Owner: tên lá tiếng Anh dẫn đầu (10 bảng), câu khủng hoảng không ghi số (4 bảng), tên "Lời người xưa" (4 bảng), giờ làm mới năng lượng (3 bảng). Danh sách ở mục 4.
- Owner cần trả lời **9 câu** (mục 3), mỗi câu 2 lựa chọn.

### Cấu trúc canvas đề xuất

| Trang | Chứa gì | Thay đổi so với hiện nay |
|---|---|---|
| **Hiện hành** (trang "Thiết kế lại Tarot & Astrology") | Màn mới nhất, dùng để code | Bỏ ra 6 bảng (2 lưu trữ, 4 tham chiếu) |
| **Tarot L1 (29/11)** | 13 bảng `tarot-l1-*` | Trang mới trên canvas: sổ đã ghi trang này nhưng canvas đang để 13 bảng chung trang chính |
| TG1 · TG1.1 · TG2a · WEB1 | Các lô đã duyệt | Giữ nguyên; bảng "Ghi chú" ở lại cạnh lô, gắn nhãn tham chiếu |
| **Tham chiếu** (mới) | Bảng không phải màn hình: sơ đồ luồng, kho nội dung, kiểu trải, bản đọc miễn phí v2 | `TarotLogic`, `TarotContentLibrary`, `TarotSpreads`, `TarotResultFree` |
| **Lưu trữ** (mới) | Bảng đã có bản thay được duyệt | `BookQuote`; `TarotResult` sau Câu 1; về sau `TarotResultFree`, `TarotDraw`, `Explore` |

Quy tắc khi chuyển bảng:

1. **Giữ nguyên mã bảng** (id), chỉ đổi trang; tiêu đề thêm "· đã thay bằng …".
2. **Giấy ghi chú đi theo bảng** (ví dụ `s11` theo `BookQuote`); ghi chú đã sai thì sửa trước khi chuyển.
3. **Đăng canvas có kiểm phiên bản**: chỉ đăng khi bản đang chạy đúng là bản vừa đọc (canvas đã đổi 2 lần trong ngày 03/12 do lô WEB1).
4. **Cùng một PR**: sổ đối chiếu ghi `lifecycle` + `supersededBy`, sổ artifact cập nhật trang.
5. Bảng còn điểm hay mà bản mới chưa có: **Owner quyết trước**, chưa quyết thì chưa chuyển.

## 2. Bảng đầy đủ 89 bảng

Vòng đời: **HH** = hiện hành · **TC** = tham chiếu · **LT** = lưu trữ. Cột "Sổ" là trạng thái trong sổ đối chiếu (xong / gần đúng / lệch / chưa có mã / chờ / đã thay / **thiếu dòng** = bảng chưa có trong sổ).

### Trang chính "Thiết kế lại Tarot & Astrology" (67 bảng)

| Bảng | Tên | Vòng đời | Thay bằng | Sổ | Lý do |
|---|---|---|---|---|---|
| Main | Hôm nay (Home) | HH | — | gần đúng | Khung trang chủ; sửa thẻ "Một câu cho hôm nay" thành "Lời người xưa" |
| DailyCard | Lá bài hôm nay | HH | — | gần đúng | Khung chính; `tarot-l1-Home`/`TodayStates` bổ sung; sửa thứ tự tên lá |
| Onboarding | Mục tiêu + ngày sinh | HH | — | gần đúng | Bản duy nhất |
| Explore | Khám phá | HH → LT khi có bảng gộp | bảng Khám phá gộp (chưa có) | xong | Mã đang theo bảng này; còn 3 phần chưa bảng nào có (Câu 3) |
| TarotAsk | Tarot 1 · Đặt câu hỏi | HH | — | gần đúng | `tg2a-TarotAsk` chỉ thêm thẻ gợi ý; phần Cách trải, Bộ bài chỉ có ở đây |
| TarotDraw | Tarot 2 · Tự chọn lá | HH → LT khi có bảng rút bài mới | bảng rút bài gọn (chưa có) | gần đúng | Mã đang theo; Owner báo rối; `TarotRitual` chưa có mã (Câu 2) |
| TarotResult | Tarot 3 · Kết quả | **LT** (chờ Câu 1) | `TarotFreeNote` | xong | Sổ đã ghi "làm theo TarotFreeNote"; mọi khối đều có ở `TarotResultFree` |
| TarotCard | Tarot · Học một lá | HH | — | gần đúng | Bản duy nhất; sửa thứ tự tên lá |
| AstroHub | Bầu trời của bạn | HH | — | gần đúng | Bản duy nhất |
| AstroBirth | Nhập ngày sinh | HH | — | lệch | Bản duy nhất; mã lệch bố cục |
| AstroChart | Lá số (Big 3 trước) | HH | — | gần đúng | Bản duy nhất |
| ChatHub | Trò chuyện | HH | — | gần đúng | `tarot-l1-Oracle` vẽ theo bảng này, không thay |
| Council | Hội đồng 3 góc nhìn | HH | — | xong | Phòng họp; `CouncilLibrary` là thư viện (Câu 5 về câu chữ) |
| Journal | Nhật ký | HH | — | xong | Bản duy nhất; sửa thứ tự tên lá |
| Profile | Tôi (Hồ sơ) | HH | — | gần đúng | Bản duy nhất |
| SignIn | Đăng nhập · Android | HH | — | xong | Owner duyệt 29/11; `google-signin-*` vẽ thêm trạng thái |
| CardLibrary | Thư viện 78 lá | HH | — | gần đúng | Bản duy nhất; sửa thứ tự tên lá |
| FaceIntro | Tướng mặt 1 | HH (chờ) | — | chờ | Chưa code đến khi có quyết định riêng |
| FaceConsent | Tướng mặt 2 | HH (chờ) | — | chờ | Như trên |
| FaceCapture | Tướng mặt 3 | HH (chờ) | — | chờ | Như trên |
| FaceConfirm | Tướng mặt 4 | HH (chờ) | — | chờ | Như trên |
| FaceResult | Tướng mặt 5 | HH (chờ) | — | chờ | Như trên |
| FacePrivacy | Hồ sơ · Dữ liệu tướng mặt | HH (chờ) | — | chờ | Như trên |
| TarotLogic | Luồng và quyền (cũ so với mới) | **TC** | — | xong | Sơ đồ, không phải màn hình; cột "hiện tại" tả mã trước Tarot v2 |
| TarotDecks | Chọn bộ bài | HH | — | gần đúng | Bản duy nhất |
| TarotRitual | Nghi thức rút bài (chạm thử) | HH | — | chưa có mã | Bản duy nhất của nghi thức; sửa thứ tự tên lá |
| TarotResultFree | Bài đọc miễn phí + nút AI | **TC** → LT khi báo cáo 9 phần xong | `TarotFreeNote` + `tarot-l1-Result` | gần đúng | Còn 5 điểm bản mới không có (Câu 1); mã hiện vẫn theo một phần bảng này |
| TarotAISheet | Tờ xác nhận AI (4 trạng thái) | HH | — | chưa có mã | Khung gốc; `tarot-l1-SheetVariants`/`States-A` vẽ theo (Câu 6) |
| TarotSpreads | Kiểu trải bài và cách đọc | **TC** | — | gần đúng | Bảng phân tích kiểu trải, không phải màn hình |
| TarotContentLibrary | Kho diễn giải 5 lớp | **TC** | — | gần đúng | Bảng nội dung; con số "thiếu khoảng 390" đã cũ |
| CouncilLibrary | Thư viện nhiều hội đồng | HH | — | gần đúng | Bản duy nhất |
| AstroDeepRead | Chiêm tinh · Đọc sâu | HH | — | gần đúng | Bản duy nhất; sửa "00:00" |
| GuestDraw | Khách · ý nghĩa bị khóa | HH | — | xong | Bản duy nhất; sửa thứ tự tên lá |
| Premium | Chọn gói | HH | — | xong | Bản duy nhất |
| PremiumStates | Trạng thái và nhãn khóa | HH | — | gần đúng | Bản duy nhất |
| DailySky | Bầu trời hôm nay | HH | — | gần đúng | Bản duy nhất |
| NumInput | Bản đồ số · Nhập | HH | — | gần đúng | Bản duy nhất |
| NumMap | Bản đồ số · Kết quả | HH (riêng tab "Năm" đã thay) | tab đó: `tg1-Main`, `tg11-Main`, `tg2a-NumTop` | lệch | Ba tab Bạn / Biểu đồ / Hợp số chỉ có ở đây |
| WhoAmI | Tôi là ai | HH | — | xong | Bản duy nhất |
| TarotFreeNote | Lô C · Kết quả có Lời nhắn riêng | HH | — | lệch | **Khung kết quả đã chốt**; sửa thứ tự tên lá |
| ReaderSuggest | Lô C · Gợi ý người dẫn | HH | — | lệch | Bản duy nhất; sửa thứ tự tên lá |
| TarotNoteStates | Lô C · 4 trạng thái | HH | — | gần đúng | Bản duy nhất; sửa "thẻ hỗ trợ 115" |
| AdminModelCampaigns | Admin · Model theo tính năng | HH | — | gần đúng | Bản duy nhất |
| ExploreReflect | Khám phá · Nhóm Soi chiếu | HH | — | gần đúng | Chứa các mục sắp làm; đổi tên thẻ sang "Lời người xưa" |
| KinhDichVan9 | Kinh Dịch · Vận 9 | HH | — | gần đúng | Bản duy nhất |
| BookQuote | Một câu cho hôm nay · bản cũ | **LT ngay** | artifact "Lời người xưa" (`8TcEX2kpWtfzjDikmAKUth`) | đã thay | Owner quyết 28/11; tiêu đề bảng đã ghi "bản cũ" |
| BoiKieu | Bói Kiều | HH | — | chưa có mã | Bản duy nhất |
| RuneDraw | Rune | HH | — | chưa có mã | Bản duy nhất |
| PersonalityQuiz | Trắc nghiệm | HH | — | chưa có mã | Bản duy nhất |
| PersonalityMap | Bản đồ tính cách | HH | — | chưa có mã | Bản duy nhất |
| AdminFeatureAccess | Admin · Miễn phí và Premium | HH | — | gần đúng | Bản duy nhất |
| tarot-l1-Home | Trang chủ và lá hôm nay | HH | — | chưa có mã | Bổ sung cho `Main`, `DailyCard`; tên lá đã đúng |
| tarot-l1-TodayStates | Thẻ lá hôm nay sau khi lật | HH | — | chưa có mã | Bổ sung cho `Main`; có một khung "Hiện tại" để so |
| tarot-l1-Result | Kết quả · báo cáo 9 phần | HH | — | chưa có mã | Bản chi tiết nhất của khung `TarotFreeNote` |
| tarot-l1-SheetVariants | Tờ xác nhận báo cáo | HH | — | chưa có mã | Theo `TarotAISheet` A |
| tarot-l1-Dock-BeforeAfter | Nút lên đầu và thanh dưới | HH | — | gần đúng | Bảng trước/sau; "sau" là bản dùng |
| tarot-l1-Result-ToanTrang | Kết quả đã mở báo cáo | HH | — | chưa có mã | Cùng nội dung `tarot-l1-Result`, vẽ toàn trang |
| tarot-l1-States-A | Trạng thái khối báo cáo | HH | — | chưa có mã | Theo `TarotAISheet` B, C, D |
| tarot-l1-States-B | Chữ dài, chữ lớn, câu nhạy cảm | HH | — | chưa có mã | Sửa câu "gọi 115" |
| tarot-l1-Oracle | Bỏ nút Oracle nổi | HH | — | chưa có mã | Theo `ChatHub` |
| tarot-l1-ShareSheet | Xem trước ảnh chia sẻ | HH | — | chưa có mã | Bản duy nhất |
| tarot-l1-SharePreview | Xem trước ảnh · tắt/bật câu hỏi | HH | — | chưa có mã | Bản duy nhất |
| tarot-l1-OracleSafe | Khung an toàn với Oracle | HH | — | chưa có mã | Sửa câu và nút "Gọi 115" (Câu 7) |
| tarot-l1-Notes | Ghi chú L1 | **TC** | — | thiếu dòng | Ghi chú cho Owner; mục "Còn mở" về 00:00 chưa đóng |
| google-signin-Main | Đăng nhập Google · chính | HH | — | thiếu dòng | Bổ sung cho `SignIn` |
| google-signin-States | Đăng nhập Google · trạng thái | HH | — | thiếu dòng | Bổ sung cho `SignIn`; sổ artifact ghi "nháp" |
| google-signin-Notes | Đăng nhập Google · ghi chú | **TC** | — | thiếu dòng | Ghi chú cho Owner |

### Các trang lô (22 bảng)

| Bảng | Trang | Tên | Vòng đời | Sổ | Lý do |
|---|---|---|---|---|---|
| tg1-Main | TG1 | Nhịp thời gian có nhãn tầng | HH | xong | Owner duyệt 30/11 |
| tg1-States | TG1 | Các trạng thái | HH | xong | Như trên |
| tg1-Notes | TG1 | Ghi chú cho Owner | **TC** | thiếu dòng | Ghi chú |
| tg11-Main | TG1.1 | Câu chữ mới, Cách tính | HH | xong | Owner duyệt 30/11 |
| tg11-Devices | TG1.1 | Thanh trên, cỡ chữ, loại máy | HH | xong | Như trên |
| tg11-Notes | TG1.1 | Ghi chú cho Owner | **TC** | thiếu dòng | Ghi chú |
| tg2a-Explore | TG2a | Khám phá: dòng "Dùng cho:" | HH | xong | Owner duyệt 01/12 (kiểu A); khung kiểu B là phương án không chọn |
| tg2a-TarotAsk | TG2a | Thẻ gợi ý cho câu nhìn xa | HH | xong | Owner duyệt 01/12 |
| tg2a-NumTop | TG2a | Tab Nhịp: Số của bạn lúc này | HH | gần đúng | Owner duyệt 01/12 |
| tg2a-Devices | TG2a | Máy 360, chữ lớn, câu dài | HH | gần đúng | Như trên |
| tg2a-Notes | TG2a | Ghi chú cho Owner | **TC** | thiếu dòng | Ghi chú; còn dòng "kèm đường dây 115" |
| web1-Notes | WEB1 | Ghi chú sau 12 quyết định | **TC** | thiếu dòng | Ghi chú |
| web1-Home-Desktop | WEB1 | Trang chủ máy tính | HH | thiếu dòng | Lô web 03/12 |
| web1-Home-Mobile | WEB1 | Trang chủ 390 | HH | thiếu dòng | Như trên |
| web1-Features-Devices | WEB1 | Khối tính năng | HH | thiếu dòng | Như trên |
| web1-Form-States | WEB1 | Form đăng ký · 13 trạng thái | HH | thiếu dòng | Như trên |
| web1-Tap-Targets | WEB1 | Vùng bấm · trước/sau | HH | thiếu dòng | Bảng trước/sau; "sau" là bản dùng |
| web1-Page-End | WEB1 | Trạng thái cuối trang | HH | thiếu dòng | Bảng mới thêm trong ngày 03/12 |
| web1-Compare | WEB1 | Lời mời so bản đồ sao | HH | thiếu dòng | Lô web 03/12 |
| web1-Safety | WEB1 | Trang An toàn · Phương án B | HH | thiếu dòng | Owner chọn B 03/12; **câu chuẩn về khủng hoảng** |
| web1-Compare-Safety-Mobile | WEB1 | Lời mời và An toàn · 390 | HH | thiếu dòng | Bảng trước/sau |
| web1-Safety-Options | WEB1 | An toàn · A để tham chiếu | **TC** | thiếu dòng | Tiêu đề bảng ghi "A để tham chiếu, không dùng" |

**Tổng: 76 hiện hành · 11 tham chiếu · 2 lưu trữ = 89.**

## 3. Các cặp cần Owner quyết

### Cặp A — Màn kết quả trải bài: bản cũ có nhiều phần miễn phí hơn

| | Cũ: `TarotResult` (v1), `TarotResultFree` (v2) | Mới: `TarotFreeNote` (khung chốt) + `tarot-l1-Result` |
|---|---|---|
| Thứ tự | Tóm lại → từng lá → "Các lá nói gì với nhau" → "Một bước nhỏ tuần này" → "Câu hỏi để viết" → nút AI | Tóm lại → "Lời nhắn riêng cho bạn · miễn phí hôm nay" → "Báo cáo đầy đủ · 9 phần · Premium" → các lá (gập) → "Hỏi tiếp với The Love Oracle" |
| Miễn phí | Cả 3 khối trên, thêm "Miễn phí · 1 lần — Rút lá làm rõ" | Tóm lại + Lời nhắn riêng + nghĩa từng lá |
| Trả tiền | "Phân tích chuyên sâu · AI · mức Sâu" | Báo cáo 9 phần (phần 6 Khung quan sát, 7 Ba bước nhỏ, 8 Câu nên hỏi, 9 Viết vào Nhật ký) |
| Thanh dưới | "Lưu trải bài / Hỏi tiếp" (v1), "Lưu trải bài / Phân tích AI" (v2) | "Lưu trải bài · Chia sẻ · Hỏi tiếp" |

**Điểm bản cũ hay hơn / đáng giữ:**

1. "Các lá nói gì với nhau" miễn phí, ghép theo quy tắc ("Trọng lượng: hai lá Ẩn chính trên ba lá") — không tốn AI, làm bài đọc có chiều sâu ngay.
2. "Một bước nhỏ tuần này" và "Câu hỏi để viết" miễn phí — đúng tinh thần chiêm nghiệm, dẫn sang Nhật ký. Bản mới đưa ý tương tự vào phần 7–9 của báo cáo trả tiền.
3. "Rút lá làm rõ (miễn phí · 1 lần)" — bản mới không có.
4. Dòng báo "Cùng chủ đề, bạn sẽ thấy lại đúng bài này đến 0:00 giờ Việt Nam." — bản mới không báo trước.
5. "Vì sao lá này ở vị trí Bạn · Tình yêu" và "Hỏi mình: …" dưới từng lá.

**Rủi ro nếu lưu trữ ngay cả hai:** app hiện đang cho người dùng miễn phí các khối 1–2 (mã `localReading.ts`). Code theo khung mới mà không quyết thì người dùng miễn phí **mất nội dung đang có**, dễ cảm thấy bị cắt để bán.

**Khuyến nghị:** lưu trữ `TarotResult` (không có gì riêng); giữ `TarotResultFree` ở trang Tham chiếu cho đến khi báo cáo 9 phần được code; giữ các khối 1–2 miễn phí, đặt sau phần các lá.

> **Câu 1.** Ở màn kết quả mới, ba khối "Các lá nói gì với nhau", "Một bước nhỏ tuần này", "Câu hỏi để viết": **(a) giữ miễn phí** như app đang có *(khuyến nghị)*, hay **(b) chỉ còn trong báo cáo 9 phần trả tiền** như bảng L1 đang vẽ?

### Cặp B — Tên lá: tiếng Việt trước hay tiếng Anh trước (Owner đã chốt: tiếng Anh trước)

Không lưu trữ bảng nào vì lý do này; **sửa chữ tại chỗ**. Mã đã đúng từ 02/11 (`cardName.ts`).

| Đang sai (tiếng Việt trước) | Ví dụ trên bảng | Sửa thành |
|---|---|---|
| DailyCard | "Ngôi Sao / The Star · Ẩn chính XVII · Xuôi" | "The Star / Ngôi Sao …" |
| CardLibrary | "Chàng Khờ / 0 · The Fool" | "The Fool / Chàng Khờ" |
| GuestDraw, TarotCard | "Tình Nhân / The Lovers" | "The Lovers / Tình Nhân" |
| TarotFreeNote | "Tình Nhân · The Lovers" | "The Lovers · Tình Nhân" |
| TarotRitual | tên lớn "Tình Nhân", dòng nhỏ "The Lovers" | đảo lại |
| TarotAISheet | "ba lá: Tình Nhân (Bạn), Nữ Tư Tế…" | "The Lovers (Tình Nhân)…" |
| ReaderSuggest | "Khớp lá bài: Tình Nhân, Hai Cốc" | "The Lovers, Two of Cups" |
| Journal | "Tình Nhân · Nữ Tư Tế · Hai Cốc" | tên tiếng Anh |
| TarotContentLibrary (tham chiếu) | tên Việt trong đoạn mẫu | tên Anh, Việt trong ngoặc |
| TarotResult, TarotResultFree | tên Việt trước | **không sửa** nếu lưu trữ; ghi một dòng "tên lá theo quy ước cũ" |
| Giấy ghi chú `s2`, `s4` | "Lá bài có tên tiếng Việt…", "…tên tiếng Việt" | sửa câu ghi chú |

Đã đúng: mọi bảng `tarot-l1-*` ("The Star / Ngôi Sao · Xuôi"). Không cần hỏi Owner.

### Cặp C — Rút bài: một màn nhanh hay nghi thức nhiều nhịp

| | Cũ: `TarotDraw` (mã đang theo) | Mới: `TarotRitual` (chưa có mã) |
|---|---|---|
| Nhịp | Một màn: "Hít một hơi chậm. Chọn lá cho vị trí Người ấy." | Bắt đầu → Thở ("Hít vào 4 · giữ 2 · thở ra 6") → Xào → Chọn → Lật → "Xem bài đọc của bạn" |
| Thời gian | Vài giây | "Lá bài hôm nay 1 lá · khoảng 10 giây", "Trải 3 lá · khoảng 40 giây" |
| Lối tắt | "Rút ngẫu nhiên", "Lật cả 3 lá ngay" | "Bỏ qua nghi thức" |

**Điểm bản cũ hay hơn:** câu hỏi luôn hiện trên màn; chip vị trí 1-2-3 cho biết đang chọn lá nào; hai lối tắt cho người vội; người dùng lần thứ hai trong ngày không phải chờ 40 giây.
**Rủi ro nếu lưu trữ ngay:** mã hiện chạy theo `TarotDraw`; nghi thức chưa code; sổ ghi cần một bảng rút bài gọn mới (Owner báo màn hiện tại rối) — bảng đó chưa có.
**Khuyến nghị:** chưa lưu trữ. Vẽ một bảng rút bài mới gộp hai bản: nghi thức là mặc định lần đầu trong ngày, lối tắt luôn thấy; khi bảng đó được duyệt thì lưu trữ `TarotDraw`.

> **Câu 2.** Rút bài: **(a) nghi thức thở–xào–chọn là mặc định, có "Bỏ qua nghi thức"** *(khuyến nghị cho lần đầu trong ngày)*, hay **(b) một màn nhanh là mặc định, nghi thức là lựa chọn thêm**?

### Cặp D — Khám phá: chưa có bảng nào gộp đủ

| Bảng | Có gì riêng |
|---|---|
| `Explore` (cũ, mã đang theo) | Dải "Chọn bộ bài theo tâm trạng" (Rose Mirror / Moon Garden / Golden Thread), "Trò chuyện với người dẫn", "Xem tướng mặt 18+ · Mới", thanh điều hướng dưới |
| `ExploreReflect` | "Chọn một cách nhìn lại mình hôm nay.", nhóm "Soi chiếu · Mới" (Bói Kiều, Rune), "Bản đồ tính cách · Mới" |
| `tg2a-Explore` (Owner duyệt 01/12) | Dòng "Dùng cho:", thẻ "Bầu trời hôm nay", "Bản đồ số — Những con số của bạn", "Soi chiếu — Lời người xưa". Ghi chú bảng nói rõ khung **lược bỏ** dải bộ bài, người dẫn và thanh dưới |

**Điểm bản cũ hay hơn:** dải bộ bài theo tâm trạng (lối vào bằng cảm xúc, hợp người mới); lối vào người dẫn; là bảng duy nhất vẽ trọn trang.
**Rủi ro nếu lưu trữ ngay:** người code phải ghép ba bảng, dễ bỏ sót dải bộ bài.
**Khuyến nghị:** vẽ một bảng Khám phá gộp (khung `tg2a-Explore` + dải bộ bài + người dẫn + nhóm Soi chiếu), Owner duyệt, rồi lưu trữ `Explore` và khung kiểu B.

> **Câu 3.** Khám phá: **(a) vẽ một bảng gộp ngay bây giờ rồi lưu trữ bảng cũ** *(khuyến nghị)*, hay **(b) giữ ba bảng như hiện nay đến khi làm lô Soi chiếu mới**?

### Cặp E — Giờ làm mới năng lượng: "00:00" hay "0:00 (giờ Việt Nam)"

| Ghi "00:00" | Ghi "0:00 giờ Việt Nam" |
|---|---|
| `TarotAISheet` ("Năng lượng nhả tiếp lúc 00:00."), `TarotLogic`, `AstroDeepRead` | `TarotResultFree`, `tarot-l1-Result`, `tarot-l1-SheetVariants`, `tarot-l1-States-A` |

Bảng `tarot-l1-Notes` tự ghi đây là việc "Còn mở". **Điểm bản mới hay hơn:** nói rõ múi giờ, người ở nước ngoài không hiểu nhầm. Bản cũ chỉ gọn hơn.

> **Câu 4.** Giờ làm mới: **(a) "0:00 (giờ Việt Nam)" ở mọi nơi** *(khuyến nghị)*, hay **(b) "00:00" ngắn gọn**?

### Cặp F — Hội đồng: "lượt hội đồng" hay "cuộc họp"

| `Council` (mã đang dùng) | `CouncilLibrary` |
|---|---|
| "… · 1 lượt hội đồng mỗi ngày" | "… · 1 cuộc họp mỗi ngày · 4 câu hỏi tiếp"; nút "Họp"; "Tiếp tục cuộc họp gần đây" |

Hai bảng bổ sung nhau (phòng họp và thư viện), không lưu trữ bảng nào. "Cuộc họp" đi liền với nút "Họp" và "câu hỏi tiếp" nên dễ hiểu hơn; "lượt" nghe như đếm hạn mức.

> **Câu 5.** Câu chữ Hội đồng: **(a) "cuộc họp"** ở cả hai bảng và trong app *(khuyến nghị)*, hay **(b) "lượt hội đồng"** như app đang ghi?

### Cặp G — Tờ xác nhận AI: hai tên gọi cho cùng một việc

| `TarotAISheet` (khung gốc) | `tarot-l1-SheetVariants`, `tarot-l1-States-A` |
|---|---|
| "Phân tích chuyên sâu bằng AI?"; trạng thái hết năng lượng có "Nhắc tôi ngày mai" | "Viết báo cáo đầy đủ bằng AI?"; không có "Nhắc tôi ngày mai" |

**Điểm bản cũ hay hơn:** "Nhắc tôi ngày mai" cho người hết năng lượng một lối đi tiếp thay vì chỉ thấy khóa. Bản mới khớp tên "Báo cáo đầy đủ · 9 phần".

> **Câu 6.** Tờ xác nhận: dùng tên "Viết báo cáo đầy đủ bằng AI?" và **(a) giữ nút "Nhắc tôi ngày mai"** *(khuyến nghị)*, hay **(b) bỏ nút đó** như bảng L1?

### Cặp H — Câu khủng hoảng: "gọi 115" (app) và "số cấp cứu tại nơi bạn đang ở" (web) — Owner đã chốt theo web

| Nơi còn ghi 115 | Chữ hiện có |
|---|---|
| `tarot-l1-OracleSafe` | "Nếu bạn đang không an toàn, hãy gọi 115 hoặc nhờ một người tin cậy ở cạnh bạn ngay bây giờ." · nút "Gọi 115" · ghi chú "115 là số khẩn cấp duy nhất" |
| `tarot-l1-States-B` | "hãy gọi 115 (cấp cứu) hoặc nhờ một người bạn tin cậy…" · nút "Gọi 115" |
| `TarotNoteStates` | quy tắc "hiện thẻ hỗ trợ 115" |
| `tg2a-Notes` | "Đường an toàn Tarot hiện có (kèm đường dây 115) luôn thắng" |
| Mã app | `CrisisSupportCard.tsx` và các bài kiểm thử Chiêm tinh, Hội đồng, Oracle |
| `PLAN.md` dòng 25 | "Crisis: chỉ dùng số 115" (quyết định cũ, cần ghi đè) |

Câu chuẩn trên web (`web1-Safety`, Owner chọn 03/12): "hãy gọi số cấp cứu tại nơi bạn đang ở hoặc nhờ một người đáng tin cậy ở gần đến bên bạn ngay." kèm "Trên nhiều điện thoại, màn hình khoá có nút Khẩn cấp để gọi cấp cứu mà không cần mở khoá máy."

**Điểm bản cũ hay hơn:** có **một nút bấm gọi được ngay**. Người đang hoảng không phải nhớ số. Bỏ số thì nút "Gọi 115" không còn nghĩa — đây là chỗ chưa ai quyết.

> **Câu 7.** Trong app, nút "Gọi 115" thành: **(a) nút "Mở bàn phím gọi"** (mở ứng dụng gọi điện, để trống số) *(khuyến nghị: vẫn còn một việc bấm được)*, hay **(b) bỏ nút, chỉ giữ câu chữ** như trên web?

### Cặp I — "Một câu cho hôm nay" (`BookQuote`) và "Lời người xưa"

Bản mới đã được Owner duyệt và đang chạy; `BookQuote` lưu trữ ngay. Hai điểm bản cũ có mà cần hỏi:

- Nút **"Hỏi tiếp Marcus"**: nối câu trích sang trò chuyện với người dẫn.
- Khối **"Các sách khác hôm nay"** với 5 tab sách (Owner đã bỏ 5 tab ngày 28/11; phân tích bản mới có dòng "Xem câu cùng ngày của sách khác").

> **Câu 8.** "Hỏi tiếp" từ câu trích sang người dẫn: **(a) ghi vào việc sẽ làm cho "Lời người xưa"**, hay **(b) bỏ hẳn** *(nếu bản đang chạy đã có nút này thì coi như xong — chưa kiểm trên máy)*?

### Cặp J — Các cặp chỉ cần sửa, không cần hỏi

| Cặp | Kết luận |
|---|---|
| `NumMap` tab "Năm" ↔ `tg1-Main` / `tg11-Main` / `tg2a-NumTop` | Chỉ tab đó đã thay; đổi nhãn tab thành "Nhịp", ghi trên bảng "tab này xem trang TG1". Không lưu trữ cả bảng. |
| `TarotAsk` ↔ `tg2a-TarotAsk` | Bổ sung nhau. Sửa "Giữ câu của tôi" thành "Giữ câu của mình" (Owner 01/12). |
| `Main` / `DailyCard` ↔ `tarot-l1-Home` / `TodayStates` | Bổ sung nhau (L1 thêm trạng thái đã lật, chia sẻ). |
| `ChatHub` ↔ `tarot-l1-Oracle` | Bổ sung nhau. |
| `SignIn` ↔ `google-signin-*` | Bổ sung nhau. Mục "google-signin-panel" trong sổ artifact trỏ tới một trang đã không còn trên canvas. |
| `web1-Safety` ↔ `web1-Safety-Options` | Owner đã chọn B; bảng Options giữ làm tham chiếu. |

### Cấu trúc trang

> **Câu 9.** Duyệt cấu trúc ở mục 1: **(a) thêm ba trang "Tarot L1 (29/11)", "Tham chiếu", "Lưu trữ" và chuyển 19 bảng** (13 bảng L1, 4 tham chiếu, 2 lưu trữ) *(khuyến nghị)*, hay **(b) chỉ thêm trang "Lưu trữ"**, các bảng khác giữ chỗ cũ và chỉ gắn nhãn trong sổ?

## 4. Ghi chú đã cũ trên bảng và cách sửa

| Nơi | Đang ghi | Sửa thành | Căn cứ |
|---|---|---|---|
| `TarotContentLibrary` | "Có 234 đoạn (xuôi × 3 chủ đề). Thiếu khoảng 390." | Đã có 234 đoạn xuôi + 234 đoạn ngược. Còn thiếu: chủ đề "Quyết định" (156 đoạn), câu then chốt, việc nhỏ trong tuần, biểu tượng từng lá. 234 đoạn ngược Owner mới duyệt mẫu. | Sổ đối chiếu, rà 03/12 |
| `tarot-l1-OracleSafe`, `tarot-l1-States-B`, `TarotNoteStates`, `tg2a-Notes` | "gọi 115", "115 là số khẩn cấp duy nhất" | Câu theo web, không ghi số; nút theo Câu 7 | Owner 03/12 |
| `Main`, `ExploreReflect`, `KinhDichVan9`, `AdminFeatureAccess`, giấy `s1b` | "Một câu cho hôm nay" | "Lời người xưa" | Owner 28/11 |
| 10 bảng + giấy `s2`, `s4` (Cặp B) | Tên lá tiếng Việt trước | Tiếng Anh trước, tiếng Việt dòng nhỏ | Owner 02/11, nhắc lại 03/12 |
| `TarotAISheet`, `TarotLogic`, `AstroDeepRead` | "00:00" | Theo Câu 4 | `tarot-l1-Notes` mục "Còn mở" |
| `tarot-l1-Notes` | Mục "Còn mở" về 00:00 | Đóng sau Câu 4 | — |
| `TarotAsk` | "Giữ câu của tôi" | "Giữ câu của mình" | Owner 01/12 |
| `NumMap` | Nhãn tab "Năm" | "Nhịp" + dòng trỏ sang TG1 | TG1 duyệt 30/11 |
| `TarotLogic` | Cột "Hiện tại trên main", "Nil P1-A, chưa deploy", "bộ Premium ghi Sắp có" | Thêm dòng đầu bảng: "Mô tả tình trạng tháng 11; xem PLAN.md cho hiện trạng" | Chưa đối chiếu từng dòng |
| Giấy `s6` | "Gói 0 đã có trong mã, chưa áp SQL/deploy" | Cập nhật hoặc gỡ | Chưa đối chiếu; cần người nắm lịch sử Gói 0 |
| `web1-Notes` | "ảnh màn hình thật (Android 0.1.3)" | Vẫn đúng (bản 0.1.3, mã bản 12); kiểm lại khi ra bản mới | `PLAN.md` dòng 3 |

Không tìm thấy chữ "versionCode" trên bảng nào.

Sổ cũng cần sửa (không phải canvas):

| Sổ | Lỗi | Sửa |
|---|---|---|
| Đối chiếu | 2 dòng cho bảng đã xóa: `tarot-l1-Ritual-1-nhip`, `tarot-l1-Ritual-giam-chuyen-dong` | Gỡ |
| Đối chiếu | Thiếu 18 bảng: 3 `google-signin-*`, 4 bảng Ghi chú (L1, TG1, TG1.1, TG2a), 11 `web1-*` | Thêm dòng |
| Đối chiếu | Ghi trang `tarot-l1-2026-11-29` nhưng canvas để 13 bảng đó ở trang chính | Theo Câu 9 |
| Đối chiếu | Ngày rà và bản canvas ghi 29/11 (`1795937251-ba29`) | Ghi bản hiện tại khi cập nhật |
| Artifact | Chưa có mục cho trang WEB1 (ở nhánh này) | Thêm khi gộp lô web |
| Artifact | "google-signin-panel" trỏ trang không còn | Ghi rõ "trang đã gỡ" |
| `PLAN.md` dòng 25 | "Crisis: chỉ dùng số 115" | Ghi quyết định 03/12 thay thế |

## 5. Đã kiểm chứng / chưa kiểm chứng

**Đã kiểm chứng (đọc trực tiếp):**

- Danh sách 89 bảng, 5 trang, tên bảng: đọc `canvas.json` bản `1796285922-7ce6`.
- Mọi câu trích trong mục 3 và 4: đọc chữ trong mã nguồn từng bảng.
- Trạng thái sổ: đọc `SCREEN_CONTRACTS.json` và `ARTIFACT_REGISTRY.json` ở thư mục làm việc Lô 0 (đang có sửa đổi chưa commit của Lô 0).
- Mã app: tên lá tiếng Anh dẫn đầu (`cardName.ts`); thẻ khủng hoảng còn ghi 115 (`CrisisSupportCard.tsx`); app ghi "lượt hội đồng" (`AiCouncilRoom.tsx`); nghi thức thở/xào chưa có mã (theo sổ và `PLAN.md` mục 13).

**Chưa kiểm chứng:**

- **Không dựng hình bảng nào**: chỉ đọc chữ, nên chưa so được bố cục, màu, kích thước, hình ảnh. Bảng `TarotRitual` và các bảng "bấm thử" có chữ sinh bằng kịch bản; đã đọc chữ trong kịch bản nhưng chưa bấm thử.
- 88 bảng đọc ở bản canvas `1796279202-5319`; sau đó canvas đổi sang `1796285922-7ce6` (thêm `web1-Page-End`, đổi hai bảng An toàn). Chỉ đọc lại danh sách bảng và 3 bảng WEB1 đó; 86 bảng còn lại **giả định không đổi**.
- Các bảng chỉ đọc lướt (tìm từ khóa, chưa đọc hết): Onboarding, Astro*, Profile, Face*, TarotDecks, Premium*, DailySky, NumInput, WhoAmI, Admin*, KinhDichVan9, BoiKieu, RuneDraw, Personality*, tarot-l1-ShareSheet/SharePreview, tg1-States, tg11-*, phần lớn web1-*. Xếp "hiện hành" vì là bản duy nhất của màn đó, không phải vì đã so kỹ.
- Artifact "Lời người xưa" (`8TcEX2kpWtfzjDikmAKUth`): không mở trong lần này; chưa biết bản đang chạy có nút "Hỏi tiếp" hay không.
- Chưa chạy app, chưa xem trên điện thoại.
- Giấy ghi chú `s6` và cột "hiện tại" của `TarotLogic`: nghi đã cũ, chưa đối chiếu từng dòng.

## 6. Quyết định của Owner (03/12/2026, trả lời mục 3 và mục C)

Nguồn: tin nhắn của Owner trong phiên 03/12/2026, sau báo cáo Lô 1a. Cột "Hệ quả" là phần tôi suy ra, **chưa Owner xác nhận**.

| Câu | Owner quyết | Hệ quả cần làm / cần hỏi lại |
|---|---|---|
| 1 | Màn kết quả Tarot: **thêm vào bố cục trên trang, trước phần trả phí**, ba khối miễn phí: "Các lá nói gì với nhau" (ghép theo quy tắc, ví dụ "Trọng lượng: hai lá Ẩn chính trên ba lá"), "Một bước nhỏ tuần này", "Câu hỏi để viết". | Vẽ lại `tarot-l1-Result`, `tarot-l1-Result-ToanTrang` trước khi code. App đã có các khối này (`localReading.ts`), nên chủ yếu là sắp thứ tự lại. |
| 2 | **Thêm lại "rút lá làm rõ" nhưng thuộc phần trả phí.** Sau bản phân tích chi tiết, người dùng rút thêm lá làm rõ hoặc hỏi reader. Trong chat với reader có **tool UI**: reader gọi công cụ để sinh thẻ rút bài (1 lá làm rõ hoặc rút mới). Tùy tình huống, bấm vào bộ bài thì chuyển sang màn trải bài, hoặc rút ngay trong khung chat. | (a) Thiết kế mới: thẻ rút bài trong chat, hai cách (chuyển màn / rút tại chỗ). (b) Cần `nilaza-ai-runtime`: reader gọi công cụ, lá bài phải do **máy chủ** rút (đã là hướng P1) để không lệch kết quả. (c) **Mâu thuẫn với chiến lược Nil 15/11** ("khóa Tarot 24h + 1 lá làm rõ" miễn phí): cần cập nhật tài liệu Nil và hỏi lại: lá làm rõ trừ bao nhiêu Nil, mỗi trải bài tối đa mấy lá? |
| 3 | **Giữ nghi thức thở–xào–chọn.** Thêm tùy chọn **bỏ qua nghi thức**; khi chọn, **mọi lần trải bài sau** mở bài luôn, không chạy hoạt ảnh chờ. | Cần một cài đặt lưu lâu dài. Đề xuất: lưu trên tài khoản, có công tắc "Nghi thức rút bài" trong Hồ sơ để bật lại (Owner chưa nói chỗ bật lại; cần xác nhận). Phải tôn trọng "giảm chuyển động" của hệ thống. |
| 4 | Khám phá: **vẽ bảng gộp rồi lưu trữ bảng cũ**; lưu ý **rà lại các màn và chọn màn có phương án chốt gần nhất**. | Nền của bảng gộp là `tg2a-Explore` (Owner duyệt 01/12, kiểu A); bổ sung dải bộ bài theo tâm trạng, lối vào người dẫn, nhóm Soi chiếu. Khi vẽ phải đọc lại `Explore`, `ExploreReflect`, `tg2a-Explore`, `tarot-l1-Home` và nêu bảng nào chốt gần nhất. |
| 5 | ~~Giờ làm mới năng lượng 0:00 theo múi giờ của khách hàng.~~ **ĐÃ ĐỔI cùng ngày 03/12/2026: gói làm mới lúc 0:00 ngày 01 hàng tháng theo giờ GMT (một múi giờ duy nhất).** Ngoài ra Owner muốn Nil làm mới theo khung ngày và khung tháng như hạn mức của Claude và ChatGPT; phương pháp đang được phân tích. | Hệ quả sau khi đổi: **không cần lưu múi giờ người dùng**. Sửa chữ ở mọi bảng thành giờ GMT (ví dụ "Làm mới 0:00 ngày 01 hàng tháng, giờ GMT"); người dùng ở Việt Nam sẽ thấy giờ này là 7:00 sáng, cần ghi rõ. Máy chủ/SQL cần Owner duyệt riêng. Các bảng Nil đã vẽ ghi "0:00 (giờ của bạn)" cần sửa. |
| 6 | Hội đồng: **đổi tên thành "Hội đồng"** (bỏ "lượt hội đồng" và "cuộc họp"). | Quét chữ ở `Council`, `CouncilLibrary` và app (`AiCouncilRoom.tsx`). Cách viết cụ thể ("1 Hội đồng mỗi ngày", nút "Mở Hội đồng"?) chốt khi sửa bảng. |
| 7 | Tờ xác nhận AI: dùng "Viết báo cáo đầy đủ bằng AI?" và **giữ nút "Nhắc tôi ngày mai"**. | Sửa `tarot-l1-SheetVariants`, `tarot-l1-States-A`. Nút nhắc cần quyết định về quyền thông báo (chưa vẽ). |
| 8 | "Hỏi tiếp" từ câu trích **ghi vào việc sẽ làm**; khi dẫn phải **dẫn đúng tác giả AI đại diện cho tác giả hoặc cho quyển sách** đang nói tới. | Thêm vào lô "Lời người xưa". Quy tắc: người dẫn phải khớp với tác giả/sách của câu trích, gắn nhãn AI rõ ràng; cần `nilaza-content-review` (độ trung thành người dẫn). |
| 9 | **Thêm ba trang** "Tarot L1 (29/11)", "Tham chiếu", "Lưu trữ" và chuyển 19 bảng. | Làm trên canvas theo quy tắc mục 1 (giữ mã bảng, giấy ghi chú đi theo, đăng có kiểm phiên bản). Ghi `lifecycle`/`supersededBy` trong sổ. `TarotResult` chuyển sang Lưu trữ; `TarotResultFree` ở Tham chiếu. |
| B / design | **Đồng ý phương án đề xuất** cho ví Nil và thanh năng lượng: vẽ bản nháp (thanh năng lượng Trang chủ và Hồ sơ, chip nhẹ/vừa/sâu, màn hết Nil, màn "Nil là gì"), không bảng giá, không số Nil cụ thể. | **Chưa trả lời:** nhịp cấp theo tuần/tháng (tài liệu Nil) hay theo ngày (app và Câu 5). Bản vẽ ghi nhịp là "chờ xác nhận". |
| C | **Duyệt thẻ linh hoạt v2** (để sang rà soát nội dung, chưa code). Câu quyền riêng tư: **theo phương án đề xuất** (giữ chỗ giữ câu của Owner trên bảng; chỉ dùng khi máy chủ xác nhận đúng sự thật). | Chạy `nilaza-content-review` trên chữ mẫu v2; viết hồ sơ riêng trước khi code. |
| D | **Đưa ô cung hoàng đạo ("Chiêm tinh hôm nay") vào lô sửa thumbnail.** | Cần bảng vẽ cách sửa ô này (hiện chưa duyệt) trước khi code; hồ sơ mới. |
| Duyệt trang | **Duyệt** trang `tarot-l1-2026-11-29` và hai bảng `CouncilLibrary`, `AstroDeepRead`. | **Duyệt kèm sửa:** các bảng L1 kết quả/tờ xác nhận/trạng thái cần sửa theo Câu 1, 2, 4, 5, 7 trước khi code; `CouncilLibrary` theo Câu 6; `AstroDeepRead` theo Câu 5 và thanh năng lượng. |
