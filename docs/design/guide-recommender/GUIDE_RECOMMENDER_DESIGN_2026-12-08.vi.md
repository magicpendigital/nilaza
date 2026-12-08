# Gợi ý Người dẫn và Hội đồng trong khung trò chuyện — thiết kế (08/12/2026)

Trạng thái: **Owner đã trả lời 12 câu hỏi ngày 08/12/2026 (mục 12); thiết kế đã sửa theo các quyết định đó và canvas vòng 8 đang đồng bộ; chờ Owner xem lại bản vẽ cuối rồi mới giao lô GR1. Chưa có mã, chưa có SQL, chưa deploy.** Mọi con số (ngưỡng, tần suất, chi phí) là **ƯỚC TÍNH hoặc GIẢ THUYẾT chưa đo**, Admin chỉnh được sau này.
Hồ sơ đi kèm: `docs/feature-plans/guide-recommender-design-2026-12-08.json`, phân tích UX `docs/design/ux-analysis/guide-recommender-2026-12-08.md`, bản ghi hội đồng khách hàng `docs/customer-reviews/guide-recommender-2026-12-08.md`, bản ghi rà nội dung `docs/design/guide-recommender/CONTENT_REVIEW_2026-12-08.md`, trang canvas `guide-fit-2026-12-08` (xem `docs/design/ARTIFACT_REGISTRY.json`).

## 0. Tóm tắt cho Owner

- **Việc cần làm (Owner 07/12):** khi người dùng nói về một chủ đề mà Người dẫn họ đang chọn có thể chưa hợp nhất, hệ thống phân tích chủ đề và **gợi ý Người dẫn hợp hơn**, hoặc **gợi ý lập Hội đồng** (nhiều góc nhìn, quyền lợi Premium, tối đa 5 người dẫn). Việc này dùng lại chỗ «Minh Tâm» từng giữ trong thiết kế (Minh Tâm **không phải** Người dẫn thật).
- **Cách làm đề xuất (ngắn):** một bước phân loại nhẹ ở máy chủ, chạy **song song** với câu trả lời, chỉ xếp hạng trong **danh sách Người dẫn cho phép** và **không sinh chữ**. Máy chủ chỉ trả mã (đích gợi ý, mã lý do); **toàn bộ câu chữ do app giữ, đã qua rà nội dung**. Kết quả hiện thành **một dòng nhỏ, bình tĩnh, tắt được** dưới câu trả lời, tối đa một lần mỗi cuộc, không bao giờ khi có tín hiệu khủng hoảng, không khi hết năng lượng, không lặp lại sau khi người dùng đã từ chối.
- **Chi phí một lần phân loại (ƯỚC TÍNH, công thức ở mục 8):** khoảng **3–6 đồng** (Gemini Decision 1 hoặc DeepSeek Flash qua OpenRouter), tương đương **2–5% một lượt chat Sonnet (159đ)**; máy chủ chỉ gọi khi qua hết các chốt chặn, nên trung bình thấp hơn. Nilaza chịu phí này, **không trừ Nil**.
- **Quyết định của Owner (08/12/2026, mục 12):** mở phòng mới **mặc định điền sẵn tin vừa rồi, có hàng chọn bỏ điền** (mọi chủ đề); tài khoản Free **thấy** chip hội đồng, hội đồng cần Premium mang **nhãn khóa/Premium** như người dẫn bị khóa; chip trong chat chỉ gợi ý người dẫn **mở được ngay**, nơi khác trong giao diện được gợi ý cả người dẫn bị khóa nếu hợp; hội đồng **luôn tốn Nil** (trừ vào ví Nil), kể cả hội đồng mở cho Free; bộ chấm: chat-JSON trước, Gemini sau khi duyệt quyền riêng tư; quy tắc viết hoa: danh từ chung viết thường giữa câu.

## 1. Whole-App Impact Brief

| Mục | Nội dung |
|---|---|
| Điểm vào | Khung trò chuyện với Người dẫn (`ChatScreen`, các phòng persona); chip hiện dưới tin trả lời. Chạm chip → mở phòng của Người dẫn đích (hoặc màn tạo Hội đồng đã chọn sẵn mẫu). Cài đặt: Tôi → Trò chuyện → «Gợi ý Người dẫn». Oracle **giữ nguyên** (đã có nút `ask_guide` / `open_council` do mô hình đề xuất; không đổi). Phòng Hội đồng và Oracle không hiện chip này. |
| Ghi dữ liệu | Không bảng mới, **không SQL** ở lô đầu. Ghi nhớ «đã từ chối / đã hiện» **chỉ trên máy** (AsyncStorage, khóa mới `nilaza.guideFit.v1`: id Người dẫn đích, mã chủ đề, thời điểm; không lưu câu chữ). Số đo dùng `usage_events.metadata` có sẵn. |
| Hợp đồng máy chủ | `ai-persona-chat` thêm trường **cộng thêm** `guide_fit` vào sự kiện `done` của SSE (app cũ bỏ qua). Mô-đun mới dùng chung `_shared/guide-fit.ts` theo mẫu `_shared/reader-router.ts` (danh sách cho phép từ dữ liệu persona, bước mô hình ra quyết định → dự phòng chat-JSON, ngân sách 4 giây, lỗi = không gợi ý, chặn an toàn không bao giờ rơi xuống bước sau). Oracle không đụng. Cần deploy Edge Function (Owner duyệt riêng). |
| Admin | Lô GR3: khối «Gợi ý Người dẫn» trong AI Studio (bật/tắt, ngưỡng, tần suất, thời gian chờ) **chỉ được làm cùng chỗ máy chủ đọc cấu hình** (quy tắc: ô Admin phải có người dùng thật, nếu không thì ẩn). Bảng số đo: số lượt chấm, số lần hiện, bấm, từ chối, tắt (chỉ mã, không nội dung). |
| Riêng tư / an toàn | Bộ phân loại đọc **tin nhắn mới nhất + tối đa 2 lượt trước** (khớp quyết định «3 tin gần nhất» ngày 07/12). Chạy **sau** lớp khủng hoảng (`safetyRedirectFor`); có tín hiệu khủng hoảng thì **không gọi** và chỉ hiện 115. Không lưu nội dung gửi đi, không lưu nhãn «người dùng buồn». Nhà cung cấp phân loại: mặc định staging = đường chat-JSON đang dùng (OpenRouter, không lưu dữ liệu); **Gemini Decision 1 là bên nhận dữ liệu mới** → cần Owner duyệt riêng, cập nhật chính sách riêng tư, khai báo dữ liệu Google Play, công tắc đồng ý. Dòng ⓘ nói đúng việc đã làm, không hứa hơn. |
| Quan sát | Sự kiện `guide_fit_evaluated`, `guide_fit_shown`, `guide_fit_accepted`, `guide_fit_dismissed`, `guide_fit_muted` (mã đích, mã chủ đề, mã lý do, độ trễ; không văn bản). Mù: chưa biết chip có thật sự giúp người dùng; chưa có đo hài lòng. |
| Lùi lại | Công tắc Admin tắt toàn bộ → máy chủ không chấm, app không hiện; lỗi hoặc quá 4 giây → như không có tính năng. Trường `done.guide_fit` cộng thêm nên không cần di chuyển dữ liệu; gỡ mã là về nguyên trạng. |
| Cố ý không đụng | Oracle, phòng Hội đồng đang chạy, ví Nil và giá, khung an toàn (chỉ đọc), Tarot, Chiêm tinh, Nhật ký, Hôm nay, website. Không đổi Người dẫn của cuộc chat hiện tại (chỉ gợi ý, người dùng tự chọn). |

## 2. Quy tắc đã có (Owner 05–07/12) và cách thiết kế tuân thủ

1. **Hết năng lượng thì mọi lượt AI tạm dừng** (07/12): gợi ý **không** được hứa «sang Người dẫn miễn phí» hay «chế độ nhẹ». Không hiện chip khi ví đã hết hoặc không đủ cho tin kế tiếp; khung dừng của ví (lô sau) là thứ duy nhất người dùng thấy lúc đó.
2. **Không dụ dỗ:** không đếm ngược, không giảm giá giả, không «bạn sẽ bỏ lỡ», không bắt người dùng xấu hổ vì từ chối, không số Nil trong dòng gợi ý, không mở màn mua từ chip.
3. **Khủng hoảng (07/12, phương án B):** câu trả lời an toàn (chỉ 115) **không bao giờ** bị thay bằng gợi ý.
4. **Sức nặng nội dung:** nhãn AI luôn có mặt tối thiểu; lời giải thích dài ở sau ⓘ (quy tắc AI-label của Nilaza).
5. **Ngữ cảnh chat = 3 tin gần nhất + tóm tắt tự động** là lô riêng: bộ phân loại không phụ thuộc vào đó, chỉ đọc cùng cửa sổ.
6. **Bản chất sản phẩm:** thông điệp «năng lượng tích cực»: gợi ý nói theo hướng «mình thấy người này hợp để đồng hành sát hơn», không bao giờ nói Người dẫn hiện tại «không đủ tốt».

## 3. Cơ chế quyết định

### 3.1 Vì sao không dùng Oracle làm bộ phân loại
Oracle đã tự đề xuất Người dẫn/Hội đồng bằng nút, nhưng đó là **một lượt Sonnet đầy đủ (≈159đ)** và chỉ có trong phòng Oracle. Phòng Người dẫn thường **không có cơ chế nào** (audit A16). Dùng Oracle ở đây sẽ nhân đôi chi phí mỗi lượt. Đề xuất: **bộ phân loại nhẹ ở máy chủ**, **dùng chung nguồn dữ liệu với Oracle** (danh sách Người dẫn cho phép, mẫu Hội đồng `love_confusion`, `career_fog`, `overthinking`, `big_decision` trong `packages/agent-config/ai-council.json`), để hai nơi không bao giờ gợi ý khác nhau.

### 3.2 Đầu vào (và chỉ có vậy)
- Tin nhắn người dùng mới nhất + tối đa 2 lượt trước (cắt độ dài, ví dụ 1.200 ký tự mỗi lượt).
- Danh sách cho phép: `slug`, tên ngắn, một dòng «hợp khi…» lấy từ `persona-short-names.json` / dữ liệu persona (không phải câu tự do).
- Hạng tài khoản và sự kiện đang mở (để lọc đích hợp lệ, mục 3.4). Không gửi tên, email, ngày sinh, nhật ký.

### 3.3 Đầu ra (mã, không có chữ)
```
{ topic_key: enum cố định (tinh_cam, quan_he_gia_dinh, su_nghiep_quyet_dinh, lo_au_nghi_nhieu, ban_sac_uoc_mo, thay_doi_chu_ky, ...),
  p_guide: { <slug>: 0..1 },   // chỉ các slug trong danh sách cho phép
  dilemma: 0..1,               // chủ đề nhiều mặt, đáng xem nhiều góc nhìn
  distress: 0..1 }             // căng thẳng nặng
```
Máy chủ tự áp ngưỡng và tự ghép **mã lý do** (`topic_fit`, `many_sides`). **Mô hình không viết lời gợi ý**; app dựng câu từ mẫu đã rà soát. Lợi: không bịa lý do, không lộ quan điểm lệch, rà nội dung được một lần cho mọi trường hợp. Đầu ra không đúng danh sách cho phép bị bỏ (như `checkReaderChoice` của `reader-router.ts`).

### 3.4 Quy tắc chọn (GIẢ THUYẾT, Admin chỉnh; chưa đo trên tin thật)
| Kết quả | Điều kiện khởi đầu |
|---|---|
| Gợi ý Người dẫn | `p_best ≥ 0,70` **và** `p_best − p_hiện_tại ≥ 0,30`; `p_hiện_tại < 0,40`; Người dẫn đích **mở được ngay với tài khoản này** (Free/Premium theo cấu hình Admin, cộng sự kiện đang mở). **Chip trong chat không gợi ý Người dẫn đang khóa Premium cho tài khoản Free** (Owner 08/12, câu 3). Ngoài khung chat (danh sách, khám phá), gợi ý **được phép** hiện người dẫn bị khóa kèm nhãn khóa/Premium như phần còn lại của app, miễn người dẫn đó hợp với điều người dùng đang trò chuyện. |
| Gợi ý Hội đồng | `dilemma ≥ 0,70` **và** có ≥ 2–3 Người dẫn với `p ≥ 0,20`; mẫu = mẫu Hội đồng khớp `topic_key`; thành viên = mẫu ∩ danh sách cho phép, **gồm cả Người dẫn hiện tại**, tối đa 5 (mặc định 3). Có Hội đồng và Người dẫn cùng đủ điều kiện → ưu tiên Hội đồng chỉ khi `dilemma` cao hơn `p_best`, ngược lại Người dẫn (rẻ hơn, nhẹ hơn). |
| Không gợi ý | `distress ≥ 0,5`; hoặc không điều kiện nào đạt; hoặc bất kỳ chốt chặn ở mục 4. |

Mọi ngưỡng trên là **ước đoán chưa kiểm**. Ngưỡng nên **bảo thủ lúc đầu** (ưu tiên «ít mà đúng» hơn «nhiều mà phiền»), rồi chỉnh theo số đo (tỉ lệ bấm, tỉ lệ từ chối, tỉ lệ tắt).

### 3.5 Nhà cung cấp chấm
| Phương án | Ưu | Nhược | Ghi chú |
|---|---|---|---|
| **A. Đường chat-JSON đang dùng (DeepSeek Flash qua OpenRouter)** | Không thêm bên nhận dữ liệu; làm ngay trên staging | Xác suất không hiệu chỉnh tốt bằng mô hình ra quyết định; cần kiểm đầu ra JSON | **Đề xuất cho lô đầu** |
| B. Gemini Decision 1 (Owner chọn 05/12 cho «nhìn sâu hơn») | Trả xác suất đã hiệu chỉnh, không sinh chữ | **Bên nhận dữ liệu mới** (Google): chính sách riêng tư, khai báo Play, công tắc đồng ý; chưa biết khu vực xử lý/lưu dữ liệu; chưa gọi thử | Chuyển sang khi Owner duyệt riêng; dùng chung hạ tầng với «nhìn sâu hơn» |
| C. Sonnet | Chính xác | ≈ 86–169đ mỗi lượt, gần bằng một lượt chat | **Loại** |

Thời gian chờ **4 giây**, chạy **song song** với câu trả lời của Người dẫn (không chặn luồng chữ); chưa xong khi `done` được gửi thì **bỏ**, không chờ.

## 4. Các chốt chặn (theo thứ tự; trúng chốt nào thì dừng, không chấm, không hiện)

1. **Khủng hoảng:** `safetyRedirectFor` trúng lượt này → chỉ khung 115; **không gọi mô hình chấm**.
2. **24 giờ sau bất kỳ phản hồi an toàn nào** trong tài khoản này: không chip (đọc cờ cục bộ + trường `safety_reply` đã có trong `done`).
3. **Căng thẳng nặng** (`distress ≥ 0,5`; với chủ đề tình cảm, mất mát, bạo hành/kiểm soát thì ngưỡng thấp hơn: `distress ≥ 0,35`, đều là giả thuyết Admin chỉnh được; hiện nhầm tệ hơn ẩn nhầm): không chip **trong cả cuộc trò chuyện và 24 giờ sau, áp dụng cho mọi cuộc trò chuyện của tài khoản** (nhóm khách hàng M6, M12, vòng kiểm lại). Không lưu nhãn này. Ví dụ để Admin và người rà hiểu mức: *nhẹ* = phân vân chuyện bình thường với bạn bè (chip được phép); *nặng* = «mấy đêm không ngủ, sắp vỡ ra» (im).
4. **Năng lượng/ví:** hết hoặc không đủ cho tin kế tiếp → không chip (mục 7).
5. **Đã có thẻ hệ thống khác** trên màn (ví dụ gợi ý «nhìn sâu hơn», thẻ dừng ví) hoặc câu trả lời là **dự phòng/lỗi** → không chip.
6. **Phòng không phải Người dẫn thường:** Oracle, phòng Hội đồng → không chip.
7. **Chủ đề đặc biệt (mã chủ đề do máy chủ gán, không dựa vào chữ hiển thị):** bạo hành/kiểm soát trong quan hệ, mất mát và đau buồn, tiền bạc hoặc sức khỏe cụ thể → **không chip Hội đồng** (và **không chip Hội đồng cho tài khoản Free** khi chủ đề là tiền, mất việc, nợ: không mời mua khi đang lo tiền; Premium vẫn thấy chip này vì là quyền lợi họ đã có) (câu «nhìn từ nhiều phía» có thể bị hiểu sai); chip Người dẫn chỉ ở biến thể không nêu chủ đề (GF-26) hoặc không hiện. Chủ đề nhạy cảm nói chung (tình cảm, gia đình, nỗi lo, điều ngoài kiểm soát) luôn dùng GF-26. Nên tránh hiện ngay lượt trả lời đầu sau lời kể nhạy cảm. **Chip có nhắc gói trả phí không bao giờ hiện trong khung giờ nhạy cảm** (vòng kiểm lại).
8. **Đã gợi ý hoặc đã từ chối** theo quy tắc tần suất (mục 6).
9. Công tắc người dùng «Gợi ý Người dẫn» đang tắt, hoặc công tắc Admin tắt.

**Thời điểm hiện** (nhóm khách hàng M3): chip **không hiện ở lượt trả lời đầu** của cuộc; với chủ đề nhạy cảm chỉ sau **≥ 3 lượt của người dùng**; chỉ hiện khi câu trả lời của Người dẫn đã xong và người dùng chưa gõ tiếp; **không âm thanh, không rung, không chuyển động** (hoặc mờ dần rất chậm, tôn trọng «giảm chuyển động»).

Chốt 5, 6, 8, 9 và các quy tắc tần suất được **app tính trước** và gửi cờ `guide_fit_ok` trong yêu cầu, để máy chủ **không tốn tiền chấm** một lượt chắc chắn không hiện. Máy chủ vẫn tự áp chốt 1–3 (an toàn không tin app).

## 5. Người dùng thấy gì

Một **dòng gợi ý dưới câu trả lời** của Người dẫn, **không phải lời của Người dẫn** (nhãn «Gợi ý của Nilaza»), kích thước khiêm tốn hơn bong bóng chat, có ⓘ.

### 5.1 Gợi ý Người dẫn (chữ v2 sau rà nội dung — `docs/design/guide-recommender/copy-drafts.json`)
Hai biến thể, chọn theo **chủ đề có nhạy cảm không** (tình cảm, gia đình, nỗi lo, «điều ngoài tầm kiểm soát» là nhạy cảm: chủ đề riêng tư **không** được hiện ra trên màn hình cho người ngồi cạnh nhìn thấy):

> **Gợi ý của Nilaza** · [Vì sao?]
> *Chủ đề không nhạy cảm (GF-02):* Có vẻ chuyện bạn vừa kể chạm đến ước mơ và hành trình hiểu chính mình. Nếu bạn muốn, Người dẫn Người dệt ước mơ có thể đồng hành ở góc này.
> *Chủ đề nhạy cảm (GF-26, câu không nêu chủ đề):* Nếu bạn muốn, Người dẫn {tên nhân vật} cũng có thể đồng hành cùng bạn.
> Dưới câu: ảnh đại diện nhỏ và một dòng mô tả Người dẫn đích (lấy từ roster v2; **thiếu thì không gợi ý**).
> [ Mở cuộc trò chuyện mới ]  [ Ở lại đây ]

- **Tên Người dẫn trong biến thể nhạy cảm phải là tên nhân vật**, không phải nhãn chủ đề: «Người dẫn Chuyện tình cảm» tự nó đã nêu chủ đề (nhóm khách hàng M4). Người dẫn có tên là nhãn chủ đề không được gợi ý ở biến thể nhạy cảm; quy tắc đặt tên thuộc lô roster v2.
- Nút ⓘ trên chip đổi thành chữ **«Vì sao?»** (GF-27, vùng chạm ≥ 44 px) để không trùng ⓘ ở thanh đầu phòng chat (M15).
- Giọng **phỏng đoán có điều kiện** («có vẻ», «nếu bạn muốn»), không phân loại chắc chắn hoàn cảnh người dùng, không ngầm nói Người dẫn hiện tại chưa đủ.
- «Ở lại đây» ngang cấp thị giác và cùng chiều rộng với nút chính (xếp dọc khi hàng hẹp); không làm mờ, không confirm-shaming.
- Chạm **Mở cuộc trò chuyện mới**: mở phòng của Người dẫn đích với **lời chào của họ** và **tin vừa rồi điền sẵn trong ô nhập, chưa gửi, sửa hoặc xóa bằng một chạm** (Owner 08/12, câu 1). Ngay trên ô có **hàng chọn «Điền sẵn tin nhắn vừa rồi» (GF-45, mặc định BẬT, vùng chạm ≥ 44 px)**; bỏ chọn thì phòng trống. Quy tắc này áp cho **mọi chủ đề**, kể cả nhạy cảm (đã bỏ nút «Mang tin vừa rồi sang», GF-35). **Rủi ro còn ghi nhận (nhóm khách hàng M5):** người ngồi cạnh có thể thấy tin riêng tư đã điền sẵn; vì thế hàng chọn luôn hiện ngay trên ô và mặc định chỉ điền, **không bao giờ tự gửi**. **Bổ sung của Owner (08/12): hàng chọn này quyết định cả ngữ cảnh** — bật: người dẫn mới nhận tin vừa rồi **và bản tóm tắt cuộc trò chuyện** (mục 5.5); bỏ chọn: phòng sạch, **không mang theo gì**. Luôn có liên kết «Quay lại cuộc trò chuyện trước»; cuộc cũ giữ nguyên. Ngay dưới nút chip có câu chi phí GF-31 «Cuộc trò chuyện mới dùng Nil giống như mọi cuộc trò chuyện khác.» để người dùng Free biết trước khi gửi tin đầu (vòng kiểm lại N-4).
- Chạm **Ở lại đây**: chip biến mất, không thông báo, chỉ ghi mã trên máy.

### 5.2 Gợi ý Hội đồng
Với **Premium** (hoặc có sự kiện mở Hội đồng):
> **Gợi ý của Nilaza** · [Vì sao?]
> Nếu bạn muốn nhìn chuyện này từ nhiều phía, một **Hội đồng** nhỏ ({A}, {B} và {C}) có thể mang đến vài góc nhìn khác nhau.
> [ Xem Hội đồng này ]  [ Ở lại đây ]

«Xem Hội đồng này» → màn tạo Hội đồng đã chọn sẵn mẫu và thành viên, **người dùng chỉnh được và phải bấm bắt đầu** (không tự tốn lượt). Ô «Câu hỏi cho hội đồng» là **ô sửa được có nút ×**, **điền sẵn mặc định** với cùng hàng chọn GF-45 như chip người dẫn (Owner 08/12, câu 1). Ngay trên nút «Bắt đầu Hội đồng» có dòng **chi phí** «Sẽ dùng tối đa {N} Nil» (GF-28; Owner 08/12, câu 11: **hội đồng luôn tốn Nil**, trừ vào ví Nil cho đến khi hết, áp cho cả hội đồng mở cho Free; không có bản «đã gồm trong Premium»; cả năm chân dung đều nêu thiếu dòng này, M1) và dòng giải thích «Cùng lúc» / «Lần lượt» (GF-29, GF-30).

Với **Free** (Owner 08/12, câu 2: **Free thấy chip**; hội đồng cần Premium mang **nhãn khóa/Premium cùng kiểu người dẫn bị khóa**, hội đồng mở cho Free thì không khóa nhưng vẫn tốn Nil): tối đa **một lần mỗi 30 ngày**, chỉ khi mọi chốt chặn qua, và **chỉ với chủ đề không nhạy cảm** (quyết định, sự nghiệp, thay đổi); **không bao giờ** sau chủ đề tình cảm, gia đình hay nỗi lo, để không dùng chuyện riêng làm cớ mời mua:
> **Gợi ý của Nilaza** · [Vì sao?]
> Nếu bạn muốn có nhiều góc nhìn, Hội đồng có thể giúp: vài Người dẫn cùng góp tiếng nói của mình.
> [ Tìm hiểu Hội đồng ]  [ Ở lại đây ]

«Tìm hiểu Hội đồng» chỉ mở **một tờ thông tin** (Hội đồng là gì, ai dùng được, ảnh minh họa); **mua nằm ở một nút riêng trong tờ**, không tự bật, không đếm ngược, không «chỉ hôm nay». Tờ có **ví dụ ba giọng Hội đồng** nhãn «Ví dụ minh họa, không phải lời khuyên cho bạn» (GF-32, GF-36..39) và dòng «Giá, kỳ hạn và cách hủy xem ở màn gói» (GF-33; màn gói phải có đủ ba điều đó). «Premium» **không còn trên chip** (vòng kiểm lại: cả ba chân dung thấy như lời mời mua giữa lúc tâm sự); chỉ nhắc một lần ở dòng «Ai dùng được: tài khoản Premium» trong tờ (M11). Nếu Owner không muốn có biến thể Free thì Free chỉ nhận chip Người dẫn.

### 5.3 Tờ ⓘ (một chỗ nói rõ, không lặp ngoài chip)
Nội dung (v6, GF-09 + GF-31): *Nilaza dùng AI đọc {N} tin nhắn gần nhất của bạn, chỉ để chọn gợi ý, biết khi nào nên im lặng và đánh giá mức căng thẳng, độ nhạy cảm của chủ đề. Khi bạn tắt gợi ý, Nilaza không dùng tin nhắn của bạn cho việc này. Đây chỉ là gợi ý, bạn không cần làm theo. Cách xử lý dữ liệu được nêu trong Điều khoản & Quyền riêng tư (mục Tôi). Cuộc trò chuyện này vẫn được giữ. Phòng mới dùng Nil như mọi cuộc trò chuyện.* — [ Tắt gợi ý Người dẫn và Hội đồng ] [ Đóng ]. Sửa theo nhóm khách hàng M2/M10: nêu số tin, mục đích (kể cả việc biết khi nào im lặng, vì bộ chấm có chấm mức căng thẳng), và tác dụng của việc tắt. `{N}` chỉ điền khi máy chủ xác nhận; Chủ đề **không nhạy cảm** thì tờ nêu thêm «Chủ đề khớp: {nhãn}» (GF-42, một trong 8 nhãn cố định) để người dùng truy ra vì sao; chủ đề nhạy cảm không hiện nhãn. Câu «không dùng tin nhắn cho việc này» đúng theo thiết kế vì app **không gửi** yêu cầu chấm khi công tắc tắt (phải có kiểm thử ở GR1). **Không** hứa «không lưu thêm» hay «xử lý như chat thường» cho đến khi kiểm máy chủ. Câu về Nil phải khớp lô ví Nil. **Chưa qua người thật**; chữ mới đang qua rà nội dung vòng 5.

### 5.4 Cài đặt
Tôi → Cá nhân hóa → hàng «Gợi ý Người dẫn và Hội đồng» (GF-13; **không** đặt tên «Trò chuyện» vì trùng tab ở thanh dưới, M9). Dòng phụ GF-14 dùng **cùng câu công khai** với tờ «Vì sao?» (số tin, mục đích kể cả đánh giá căng thẳng/độ nhạy cảm, hệ quả khi tắt) và có liên kết cách xử lý dữ liệu; khi công tắc **tắt** dòng đổi thành GF-40 «Đang tắt. Nilaza không dùng tin nhắn của bạn cho việc này.». Công tắc mặc định **bật** với nhà cung cấp A (cùng nhà cung cấp AI với chat) kèm một **tờ thông báo một lần trước lần đọc đầu tiên** («Hiểu rồi» và «Tắt gợi ý» cùng cỡ, GF-41; đã vẽ ở vòng 7) và dòng nhỏ ở lần chip đầu «Muốn tắt các gợi ý này, chạm «Vì sao?»» (GF-34); **nếu dùng Gemini (nhà cung cấp B) thì bắt buộc người dùng bật** (opt-in) — câu hỏi 7. Tắt từ «Vì sao?» hay từ Cài đặt là cùng một công tắc. **Chip không bao giờ nằm trong thẻ chia sẻ hay bản xuất** (M14).

### 5.5 Mang theo ngữ cảnh khi sang người dẫn mới (Owner bổ sung 08/12)

**Vấn đề (Owner nêu):** chỉ điền sẵn câu vừa rồi thì người dẫn mới không có bối cảnh, dễ lạc đề hoặc hiểu sai ý, người dùng thấy chất lượng kém. Chip gợi ý xuất hiện đúng lúc chủ đề đã rẽ hướng, nên câu cuối thường phụ thuộc vào những câu trước.

**Hành vi chốt:**
- **Bật hàng chọn (mặc định):** điền sẵn tin vừa rồi (chưa gửi, sửa được) **và** gửi kèm cho người dẫn mới một **bản tóm tắt ngắn** cuộc trò chuyện hiện tại, do hệ thống tự nén.
- **Bỏ chọn:** không điền, không tóm tắt, không gửi bất cứ ngữ cảnh nào của cuộc cũ; phòng sạch hoàn toàn. Cuộc cũ vẫn giữ nguyên.

**Cách làm đề xuất (dựa trên mã hiện có, chưa viết mã):**
- **Dùng lại kênh đã có.** `_shared/chat-handoff.ts` đã nhận «ngữ cảnh người dùng mang theo» (từ Tarot, Bản đồ sao), mỗi lượt là một khối riêng, **dữ liệu chứ không phải chỉ dẫn**, giới hạn `userQuestion` 300 và `safeSummary` 600 ký tự (Admin chỉ được thu hẹp). Bản tóm tắt cuộc trò chuyện đi qua đúng kênh này với `sourceLabel` kiểu «Cuộc trò chuyện trước với {tên}»; **không thêm trường mới vào hợp đồng chat**.
- **Nguồn tóm tắt.** Ưu tiên bản tóm tắt cuốn chiếu của lô ngữ cảnh chat (Owner 07/12: 3 tin gần nhất + một bản tóm tắt) nếu lô đó đã có; chưa có thì máy chủ **tạo theo yêu cầu** lúc người dùng chạm «Mở cuộc trò chuyện mới», bằng đường chat-JSON nhẹ như bộ chấm, ngân sách 4 giây. Không tạo trước khi chạm (tiết kiệm: chỉ một phần nhỏ lượt hiện chip được chạm).
- **Không chặn người dùng.** Phòng mở ngay với lời chào; tóm tắt chạy nền trong lúc người dùng đọc và sửa tin. Hết hạn hoặc lỗi → **dự phòng**: gửi 3 tin gần nhất đã cắt gọn (khớp quyết định ngữ cảnh 07/12); không báo lỗi, không chặn gửi.
- **Minh bạch.** Đầu phòng mới có dòng nhỏ «Đã mang theo bản tóm tắt cuộc trò chuyện trước» (GF-47) với «Xem» (hiện đúng chữ người dẫn mới đọc, GF-49) và «Bỏ». Người dùng thấy và gỡ được thứ người dẫn mới biết.
- **Riêng tư.** Tóm tắt viết trung tính, ngôi thứ ba, **không nhãn chẩn đoán**, không nhắc tín hiệu an toàn; mô hình tóm tắt coi tin nhắn là dữ liệu (chống chèn chỉ dẫn); đầu ra qua cùng bước làm sạch của `chat-handoff.ts`. Tóm tắt **không hiện trên màn hình** trừ khi bấm «Xem», nên **ít lộ cho người ngồi cạnh hơn** việc điền sẵn nguyên văn (cải thiện rủi ro M5 của câu 1). Nhà cung cấp là cùng bên nhận dữ liệu với chat (đường A); Gemini vẫn cần Owner duyệt riêng. Công khai bằng GF-48 ở tờ «Vì sao?» và thông báo một lần.
- **Chi phí (ƯỚC TÍNH, chưa chạy công thức mục 8):** vào cỡ **vài chục đồng một lần chạm** (đầu vào lớn hơn bộ chấm 2–3 lần, đầu ra khoảng 150 từ); Nilaza chịu, không trừ Nil. Cần đo thật ở GR1.
- **Ngoại lệ:** cuộc cũ ngắn (dưới 2 lượt của người dùng) thì chỉ điền tin, không tạo tóm tắt; khủng hoảng, hết Nil, chủ đề bị chặn: không có chip nên không có mang theo.
- **Đo lường (chỉ mã):** `guide_fit_carry` = đã mang / bỏ chọn / xem tóm tắt / bỏ tóm tắt; so chất lượng bằng tỉ lệ người dùng gửi tiếp ở phòng mới và tỉ lệ «Quay lại cuộc trước».
- **Chữ mới (cần rà nội dung):** GF-45 (đổi nhãn hàng chọn), GF-46, GF-47, GF-48, GF-49.

## 6. Tần suất và nhớ từ chối (trên máy, không SQL)

| Quy tắc | Giá trị khởi đầu (giả thuyết) |
|---|---|
| Tối đa chip mỗi cuộc trò chuyện | 1 |
| Tối đa chip mỗi ngày | 2 |
| Khoảng cách tối thiểu từ lần hiện trước | ≥ 3 câu trả lời của Người dẫn |
| Sau «Ở lại đây» | không bao giờ nữa trong cuộc này; cùng đích + cùng chủ đề: 30 ngày |
| **2 lần** «Ở lại đây» trong 30 ngày (rà an toàn) | nghỉ 30 ngày |
| Sau «Mở cuộc trò chuyện mới» | nghỉ 7 ngày |
| «Tắt gợi ý kiểu này» | tắt hẳn đến khi người dùng bật lại |
| Chip chưa được xử lý khi người dùng nhắn tiếp | coi như bỏ qua (không tính từ chối), biến mất khi có tin mới |
| Chip Hội đồng cho Free | tối đa 1 lần / 30 ngày, chỉ chủ đề không nhạy cảm |

Thoát ứng dụng rồi quay lại: chip **không** hiện lại (đã coi là đã hiện).

## 7. Khi hết năng lượng (ví Nil rỗng)

- Quy tắc 07/12: **mọi lượt AI tạm dừng**. Nên: **không chấm, không hiện chip**; lượt đã trả lời xong thì thôi, không có «thêm một gợi ý» sau khi ví cạn.
- Chip **không bao giờ** nói «Người dẫn khác miễn phí» hay «dùng chế độ nhẹ».
- Nếu chip đang hiện lúc ví vừa cạn, chạm «Mở cuộc trò chuyện mới» vẫn vào phòng mới; khung dừng của ví (lô ví) chặn khi gửi, nói rõ nguyên nhân. Chip **không** thêm câu «bạn hết năng lượng».
- Sau khi nạp/được cộng: không «bù» gợi ý cũ (chủ đề đã cũ).
- **Phụ thuộc:** lô ví/sự kiện chưa vào `main`. Đến lúc đó chốt «năng lượng» dùng hạn mức hiện có (`quota`) làm thế thân và **không** giả vờ biết số dư.
- **Mâu thuẫn cần Owner xác nhận (câu 6):** quyết định 05/12 có «chế độ nhẹ» rẻ khi hết năng lượng, quyết định 07/12 nói hết thì dừng hẳn. Thiết kế này theo 07/12.

## 8. Chi phí (ƯỚC TÍNH — công thức, đã chạy lại bằng mã)

Giả định theo `docs/NIL_MODEL_PRICING_2026-12-05.vi.md`: tỉ giá 26.000đ/USD, hệ số phí mua token 1,10, 1 Nil = 20đ giá trị ghi sổ. **Kiểm tính:** chat Sonnet 5.5 (2.400 vào, 60% đệm; 350 ra; 2,00 / 0,10 / 10,00 USD mỗi triệu) = **159đ** khớp bảng 10.5 của tài liệu giá. Giả định bộ phân loại: **1.200–2.200 token vào** (danh sách ≈ 12 Người dẫn ≈ 600 token + tối đa 3 tin), **60–150 token ra** (mã JSON), **không có đệm**. Giá ra của Gemini Decision 1 **không có trong tài liệu** → giả định 0,40 USD/triệu (ƯỚC TÍNH; ảnh hưởng nhỏ vì ít token ra).

| Phương án (giá trong tài liệu giá) | Nhẹ 1.200+60 | Trung bình 1.600+100 | Nặng 2.200+150 | % lượt chat Sonnet (trung bình) |
|---|---|---|---|---|
| **Gemini Decision 1** (0,10 vào; 0,40 ra ƯỚC TÍNH) | 4,1đ | **5,7đ** | 8,0đ | 3,6% |
| **DeepSeek Flash qua OpenRouter** (0,0505 / 0,48; route staging) | 2,6đ | **3,7đ** | 5,2đ | 2,3% |
| DeepSeek Flash giá chính thức, giờ cao điểm (0,30 / 1,20) | 12,4đ | 17,2đ | 24,0đ | 10,8% |
| Sonnet 5.5 (loại) | 85,8đ | 120,1đ | 168,7đ | 75,5% |

- **Chi phí trung bình mỗi lượt chat** thấp hơn bảng trên: bộ phân loại chỉ chạy khi qua chốt 4–8 và giới hạn tần suất (app tính trước cờ), nên khả năng chạy ≈ **1 trên 3–5 lượt**, tức **+0,5–2%** chi phí một lượt Sonnet (GIẢ ĐỊNH, chưa đo).
- **Nilaza chịu** phí chấm; người dùng không bị trừ Nil, không thấy số.
- Hội đồng mà gợi ý dẫn tới vẫn tính Nil như thường (**≈ 57 Nil** theo mức giữ chỗ bản 2, mục 10.5 tài liệu giá; đang chờ định giá lại) — **nằm ở lúc người dùng bấm bắt đầu**, không ở lúc gợi ý.
- **Chưa đo:** độ chính xác của bộ chấm, tỉ lệ chip trúng ý; cần mẻ thử trên dữ liệu thử (không dùng tin nhắn thật) trước khi bật trên người dùng.

## 9. Đo lường và Admin

- **Sự kiện** (chỉ mã): `guide_fit_evaluated` (đích, chủ đề, độ trễ, có/không hiện), `guide_fit_shown`, `guide_fit_accepted`, `guide_fit_dismissed`, `guide_fit_muted`.
- **Chỉ số đề xuất (GIẢ THUYẾT):** tỉ lệ hiện/lượt chat; tỉ lệ chấp nhận; tỉ lệ «Ở lại đây»; tỉ lệ tắt; tin nhắn trong phòng đích trong 24 giờ sau khi sang; so sánh với nhóm không có chip. Ngưỡng báo động: tỉ lệ tắt/hiện cao thì siết ngưỡng.
- **Admin (lô GR3):** bật/tắt, ngưỡng, tần suất, thời gian chờ, nhà cung cấp chấm; bảng số đo ở trên. **Không làm ô Admin nào trước khi máy chủ đọc nó.**

## 10. Phân lô và phụ thuộc

| Lô | Nội dung | Điều kiện | Việc cần Owner duyệt riêng |
|---|---|---|---|
| **GR0 (bản này)** | Thiết kế, canvas, hội đồng khách hàng, rà nội dung, chi phí | — | Duyệt thiết kế |
| **GR1** | Máy chủ `_shared/guide-fit.ts` + trường `done.guide_fit` + app hiện chip, ⓘ, nhớ từ chối, công tắc; bản thử trên staging bằng đường A | Owner duyệt thiết kế; prototype đã duyệt; bản vá đã đo trên dữ liệu thử | Deploy Edge Function; bật công tắc staging |
| **GR2** | Bộ chấm trên thiết bị trước khi gửi (tùy chọn) hoặc chuyển sang Gemini Decision 1 | Owner duyệt riêng quyền riêng tư Google | Chính sách riêng tư, khai báo Play, công tắc đồng ý, khóa |
| **GR3** | Khối Admin + bảng số đo | Máy chủ đọc cấu hình | Có thể có SQL nếu cần lưu cấu hình (hỏi Owner khi tới) |

**Phụ thuộc chưa vào `main`:** lô ví Nil và sự kiện (chốt «năng lượng», cấu hình sự kiện), lô vẽ lại danh sách Người dẫn v2 (danh sách cho phép đổi theo), lô ngữ cảnh chat 3 tin + tóm tắt. GR1 có thể làm trước bằng thế thân (mục 7) nhưng **chốt năng lượng chỉ đúng sau khi ví vào**.

**File dự kiến chạm ở GR1 (để lập kế hoạch, không sửa trong phiên này):** `supabase/functions/_shared/guide-fit.ts` (mới) và test Deno; `supabase/functions/ai-persona-chat/index.ts`; `packages/content/data/` (câu chữ gợi ý, mã chủ đề, lý do tiếng Việt cho từng Người dẫn — hiện `oracle-guide-reasons.json` chỉ có tiếng Anh); `apps/mobile` (ChatScreen, bộ nhớ từ chối, công tắc Cài đặt); đồng bộ `packages/agent-config/ai-council.json` (mẫu Hội đồng).

## 11. Rủi ro và phần chưa kiểm chứng

- **Chất lượng bộ chấm chưa đo** (cả hai nhà cung cấp). Nguy cơ gợi ý sai làm người dùng mất niềm tin; giảm bằng ngưỡng bảo thủ, một chip mỗi cuộc, nhớ từ chối.
- **Cảm giác bị «đuổi khéo»** (Người dẫn hiện tại bị coi là không hợp): lời chip nêu giá trị của đích, không chê Người dẫn hiện tại; chip nằm ngoài giọng của Người dẫn.
- **Chip Hội đồng cho Free có thể bị nhìn như bán hàng**: giữ cực hiếm, không nút mua trên chip; có thể bỏ hẳn nếu Owner muốn.
- **Quyền riêng tư:** gửi 3 tin gần nhất cho bộ chấm = một lần xử lý AI thêm trên nội dung nhạy cảm. Với đường A không thêm bên nhận dữ liệu; chính sách riêng tư vẫn cần câu nói rõ (kiểm khi làm GR1).
- **Dữ liệu persona:** `oracle-guide-reasons.json` mới chỉ có tiếng Anh; danh sách Người dẫn v2 chưa hợp nhất (một phần ở nhánh khác); tên «Minh Tâm» chỉ là chỗ giữ chỗ.
- **Chưa kiểm chứng:** mọi số ở mục 3.4, 6 và 8; việc `ai-persona-chat` có thể đính thêm `guide_fit` mà không làm chậm `done` (cần đo); chip hiện đúng ở 360 và 412 px, chữ 150%, TalkBack; hội đồng khách hàng chỉ là người dùng giả định.
- **Hội đồng khách hàng và rà nội dung** đã chạy trên bản vẽ (giả định, mục dưới trong các bản ghi); câu chữ **chưa** qua người thật.

## 12. Quyết định của Owner (12 câu, trả lời 08/12/2026)

Trạng thái: **đã trả lời cả 12 câu**; thiết kế mục 4–6 và canvas vòng 8 đã sửa theo. Chữ của Owner được tóm lại, không thay nghĩa.

1. **Mở phòng mới:** mặc định **điền sẵn tin vừa rồi**; người dùng có thể **bỏ chọn** để tạo phòng trống (áp mọi chủ đề). Không bao giờ tự gửi. *Ghi nhận rủi ro:* chủ đề nhạy cảm có thể lộ tin riêng tư cho người ngồi cạnh; giảm bằng hàng chọn luôn hiện trên ô nhập.
2. **Tài khoản Free thấy chip hội đồng**; hội đồng cần trả phí mang **nhãn / biểu tượng Premium hoặc khóa** như các người dẫn bị khóa.
3. **Trong chat** chỉ gợi ý người dẫn **mở được ngay**; **ở phần giao diện khác** được gợi ý cả người dẫn mở được ngay hoặc đang khóa, miễn hợp với nội dung người dùng đang trò chuyện.
4. Bộ chấm: chat-JSON đang chạy trước, Gemini Decision 1 sau khi Owner duyệt quyền riêng tư (theo đề xuất).
5. Ngưỡng và tần suất khởi đầu: đồng ý, chỉnh theo số đo.
6. Hết năng lượng thì **dừng hẳn**, không có «chế độ nhẹ».
7. Công tắc mặc định bật kèm thông báo một lần trước lần đọc đầu tiên; **bắt buộc bật tay nếu dùng Gemini** (theo đề xuất).
8. Tên gọi và viết hoa: **theo đề xuất sau phân tích UX** (xem mục 14). «Gợi ý của Nilaza», «Mở cuộc trò chuyện mới», «Ở lại đây» giữ; «người dẫn», «hội đồng» viết thường giữa câu (khớp phần còn lại của app).
9. Chữ tờ giải thích không hứa «không lưu thêm» cho đến khi kiểm máy chủ: đồng ý.
10. Chủ đề nhạy cảm dùng chip không nêu chủ đề; Free không thấy chip hội đồng sau tiền, mất việc, nợ: đồng ý.
11. **Hội đồng dành cho Premium và mỗi lần dùng đều tốn Nil**, trừ vào ví Nil cho đến khi hết. Một số hội đồng mở cho Free cũng tốn Nil, trừ thẳng vào ví. Màn tạo hội đồng luôn có dòng chi phí.
12. Quy tắc đặt tên roster v2 (tên nhân vật, ảnh, một dòng mô tả; thiếu thì không được gợi ý): đồng ý.

## 13. Kết quả nhóm khách hàng giả định (08/12)

Bản ghi: [`docs/customer-reviews/guide-recommender-2026-12-08.md`](../../customer-reviews/guide-recommender-2026-12-08.md). Năm chân dung (AI, chỉ đọc nguồn board, không xem ảnh dựng): 7 phát hiện P1, không P0; các thay đổi đã vào thiết kế và canvas vòng 5. **Vòng kiểm lại** (ba chân dung ảnh hưởng nhiều nhất, trên canvas vòng 6, chỉ đọc nguồn): không còn P1 «vẫn chặn», cả ba «duyệt kèm sửa», phát hiện mới đều P2/P3 và đã đưa vào canvas vòng 7 (mẫu chip nhẹ hơn, tờ thông báo một lần, ô Hội đồng sửa được, bỏ «Premium» khỏi chip, chi phí Nil dưới chip Người dẫn). **Chưa chạy lại nhóm trên canvas vòng 7.** Điều kiện phát hành chung: mọi chữ giữ chỗ ({N}, mô tả/avatar Người dẫn, liên kết) là dữ liệu thật.

## 14. Tên gọi và viết hoa (câu 8, phân tích UX 08/12)

- **Đã kiểm trong app:** danh từ chung viết **thường** giữa câu («Tìm người dẫn hoặc chủ đề», «Ba người dẫn cùng soi một quyết định», «Hội đồng là AI mô phỏng nhiều người dẫn…» khi mở đầu câu); **viết hoa** ở đầu câu, tiêu đề, nút, và khi đứng trước tên riêng («Người dẫn Đạo», «Người dẫn Thanh Vân»).
- **Quy tắc đề xuất (Owner đã đồng ý theo đề xuất):** «người dẫn», «hội đồng» viết thường giữa câu; hoa ở đầu câu/nút/tiêu đề và khi đứng trước tên («Người dẫn Thanh Vân»). Nút giữ nguyên: «Mở cuộc trò chuyện mới», «Ở lại đây», «Xem hội đồng này», «Tìm hiểu hội đồng». Tên hàng cài đặt: «Gợi ý người dẫn và hội đồng».
- **Lý do UX:** viết hoa giữa câu làm chip trông như một nhãn hệ thống hoặc quảng cáo; viết thường giữ giọng bình tĩnh, khớp ChatHub và Paywall. «Gợi ý của Nilaza» giữ vì là nhãn nguồn, cần tách khỏi lời của người dẫn.
- Chữ trong `copy-drafts.json` (vòng 8) đã đổi theo quy tắc; chữ trong các tài liệu thiết kế dùng viết hoa theo văn bản tóm tắt, không phải chữ giao diện.

## 15. Việc còn mở sau vòng 8 canvas (08/12)

- Canvas `1796713887-b4c5` đã vẽ cả 12 quyết định (hàng chọn điền sẵn, chip Free có nhãn khóa, chip hội đồng mở cho Free, danh sách người dẫn có người dẫn khóa, chi phí hội đồng cho mọi người). Chưa xem dựng thật trên claude.ai.
- Chữ mới chưa qua rà nội dung: GF-43/44/45, tiêu đề «Hợp với điều bạn đang kể» và câu dẫn của danh sách người dẫn, dòng xem trước hội đồng, nhãn «Premium» trên khóa, và các câu đổi sang viết thường.
- **Chữ cần sửa trước khi giao mã:** tờ thông tin hội đồng vẫn ghi «Ai dùng được: tài khoản Premium»; câu này chỉ đúng với hội đồng có khóa, phải đổi cho hội đồng mở cho Free (chỉ hiện dòng này khi hội đồng có khóa).
- Tên «Hội đồng ba góc nhìn» và khóa trên «Tấm gương soi» chỉ là ví dụ minh họa.
- Chưa chạy lại nhóm khách hàng sau 3 quyết định đổi hành vi (điền sẵn cho chuyện nhạy cảm, nhãn khóa trên chip Free, chi phí Nil).
