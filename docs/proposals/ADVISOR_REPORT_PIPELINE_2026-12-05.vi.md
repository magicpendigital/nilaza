# Đề xuất: Advisor tool và quy trình "Bản phân tích nhiều chương" cho AI Nilaza (05/12/2026)

**Trạng thái: đề xuất, chưa sửa mã, chưa chạy SQL, chưa deploy, chưa đặt bí mật.** Căn cứ: mã `main` tại `8e12d92`; tài liệu chính thức Anthropic đọc ngày 05/12/2026 (nguồn ở cuối). Mọi con số giá phải lấy từ bảng giá chính thức hoặc từ vết (trace) khi chạy đo, **không** có số giá nào được đoán ở đây.

## 0. Tóm tắt một phút

- **Câu hỏi của Owner:** muốn bản phân tích sâu nhiều chương (kết quả trải bài, bản đồ sao, Thần số học...) có chuyên môn thật, các chương liên kết chặt, chi phí hợp lý; không tin một agent tự làm hết, cũng không muốn mỗi chương một agent rời rạc.
- **Kết luận về Advisor tool (bản gốc của Anthropic):** hợp lý cho **một phần nhỏ** (vai "người lập dàn ý và duyệt cuối" trong một yêu cầu), **không đủ làm xương sống** của bản phân tích dài. Lý do chính: (1) với Opus 5.5 / Fable 5.2 làm advisor, lời khuyên bị **mã hoá**, Nilaza và Admin không đọc, không kiểm, không lưu vết được; (2) model thực thi tự quyết lúc nào gọi advisor, trên các model mới nhất **không ép gọi** được; (3) advisor chỉ cho lời khuyên (khoảng 400–700 chữ), toàn bộ bài dài vẫn do model thực thi viết trong **một** yêu cầu, nên vướng giới hạn 150 giây của Edge Function và mất công bằng nếu phải làm lại; (4) chỉ chạy trên Claude, trong khi các tuyến mặc định hiện nay đi qua OpenRouter (DeepSeek, Xiaomi).
- **Hướng 1 (dùng thẳng Agent trong Anthropic Console / Managed Agents): không khuyến nghị cho phần chạy với người dùng.** Managed Agents có trạng thái, lưu hội thoại phía Anthropic cho đến khi mình xoá, **không** đủ điều kiện ZDR (không lưu dữ liệu) và không đủ điều kiện HIPAA; Advisor tool trên Messages API thì đủ điều kiện ZDR. Nilaza gửi ngày giờ sinh và có nhật ký, nên Managed Agents đi ngược nguyên tắc quyền riêng tư đã chốt. Cấu hình nằm ở Console cũng phá nguyên tắc "Admin sửa gì, chạy đúng cái đó".
- **Hướng 2 (dựng cấu trúc tương tự ngay trong Admin và Edge Function của Nilaza): khuyến nghị làm lõi.** Dùng đúng ý tưởng của Advisor nhưng do **Nilaza điều phối**: một model mạnh làm **Blueprint** (dàn ý + sợi chỉ xuyên suốt + việc tránh lặp) một lần, các model vừa viết từng chương theo Blueprint và danh sách tóm tắt các chương trước, model mạnh duyệt cuối và chỉ yêu cầu sửa **đúng chương lỗi**, bộ kiểm cứng (không AI) chặn nội dung chung chung hoặc sai dữ kiện. Mỗi vai có chuỗi model dự phòng riêng, nên đổi nhà cung cấp được và có thể chạy khi Anthropic gặp sự cố. Advisor gốc của Anthropic được thêm sau như **một loại bước tuỳ chọn**, chỉ bật khi Eval Arena chứng minh có lợi.
- **Việc cần Owner quyết ngay:** mục 8 (7 câu, mỗi câu có đề xuất). Phần tôi làm được ngay không cần duyệt gì: chạy thử bằng dữ liệu giả, và viết hợp đồng (schema) chưa đổi hành vi.

## 1. Advisor tool: sự thật từ tài liệu chính thức (đọc 05/12/2026)

| Điểm | Nội dung | Ý nghĩa với Nilaza |
|---|---|---|
| Cách chạy | Thêm công cụ `advisor_20260301` vào `tools`; header beta `advisor-tool-2026-03-01`. Model thực thi tự gọi advisor; Anthropic chạy lần suy luận riêng trên model advisor với **toàn bộ bản ghi hội thoại**; trả lời quay lại trong **một** yêu cầu `/v1/messages` | Không cần vòng lặp riêng, nhưng cũng không điều khiển được thứ tự |
| Ai quyết gọi | Executor quyết. Với Fable 5.2, Opus 5.5, Sonnet 5.5 làm executor, `tool_choice` kiểu `tool`/`any` bị **từ chối**, chỉ nhắc bằng prompt | Không bảo đảm "luôn có bước duyệt cuối" |
| Kết quả | Opus 5.5, Fable 5.2, Sonnet 5.5, Haiku 5.5 làm advisor trả `advisor_redacted_result` (mã hoá, chỉ server giải). Chỉ model cũ (ví dụ Opus 4.8) trả chữ đọc được; nhưng executor Fable 5.2 / Opus 5.5 / Sonnet 5.5 **chỉ ghép được với advisor mã hoá** | Không ghi được "advisor đã khuyên gì" vào trace hay Admin; không đối chiếu được khi bài lệch |
| Advisor làm gì | Không có công cụ; đọc cả transcript; trả lời thường 400–700 chữ (1.400–1.800 token gồm suy nghĩ), có thể 4.200–5.900 token nếu để mặc định với bài khó; `max_tokens` 2.048 giảm khoảng 7 lần theo thử nghiệm của Anthropic | Giá trị nằm ở **lập kế hoạch**, không phải viết bài |
| Chi phí | Tính theo giá model advisor cho lần suy luận phụ; `usage.iterations[]` tách `message` và `advisor_message`; usage cấp cao chỉ gồm executor | Adapter hiện tại chỉ đọc `usage.input_tokens/output_tokens` (`providers/anthropic.ts:157`) nên sẽ **bỏ sót** chi phí advisor nếu bật |
| Phù hợp | Tác vụ dài nhiều bước (coding, nghiên cứu nhiều bước) nơi phần lớn lượt là cơ học | Bản phân tích dài là **một lượt sinh dài**, ít vòng; lợi ích nhỏ hơn quảng cáo |
| Kém phù hợp | Hỏi đáp một lượt, nơi người dùng đã tự chọn mức chất lượng/giá | Trò chuyện persona, Oracle một lượt: không dùng |
| Dữ liệu | Beta; đủ điều kiện ZDR; không HIPAA | Dùng được với dữ liệu cá nhân nếu tài khoản đã bật ZDR (cần Owner xác minh) |
| Lỗi | `overloaded`, `too_many_requests`, `prompt_too_long`... trả trong khối kết quả, yêu cầu **không** hỏng; executor tiếp tục không có lời khuyên | Cần ghi nhận "đã chạy mà không có advisor" vào trace, nếu không sẽ tưởng bài đã qua duyệt |
| Điều kiện ghép | Advisor phải ít nhất bằng executor về năng lực | Muốn "model rẻ viết, model mạnh khuyên" phải chọn cặp hợp lệ |

Kết quả thử nghiệm của Anthropic là theo từng khối lượng công việc; chính tài liệu nói "Results are task-dependent. Evaluate on your own workload". Vì vậy mọi nhận định về lợi ích trong tài liệu này là **giả thuyết cần đo bằng Eval Arena**, chưa kiểm chứng trên nội dung Nilaza.

## 2. Hiện trạng Nilaza (đã kiểm trong mã)

- **Một bộ định tuyến chung** `_shared/model-router.ts` (1.042 dòng): mỗi tính năng có chuỗi tối đa 4 bước (`MAX_ROUTE_STEPS = 4`), hạn chót tổng 140 giây (`FEATURE_DEADLINE_MAX_MS`), kiểm đầu ra trong đường định tuyến để rơi sang model sau, cầu dao/nhà cung cấp, vết và chi phí. Đã có adapter Anthropic, OpenAI, Gemini, DeepSeek, OpenRouter.
- **Adapter Anthropic chỉ gọi tin nhắn thường** (`providers/anthropic.ts`): không header beta, không công cụ server, chỉ nhận khối `text`, chỉ đọc usage cấp cao. Thêm Advisor gốc nghĩa là sửa adapter này (header, `pause_turn`, `usage.iterations`, khối mã hoá).
- **Báo cáo tổng hợp Bản đồ số** (`ai-numerology-report`): **một lần gọi** model, trả JSON `numerology_report_v1` gồm 7 phần cố định; tuyến mặc định `deepseek/deepseek-v4.1-flash → xiaomi/mimo-v2.6-flash` qua OpenRouter, `maxOutputTokens: 4000`, suy luận tắt; máy chủ tự tra khối văn bản đã duyệt rồi gửi; kiểm đầu ra rồi mới trả; app lưu báo cáo trên máy. Hạn mức 1 báo cáo/ngày. Công tắc seed tắt. Đây là ứng viên đầu tiên.
- **Quy tắc đã có phải giữ:** không khoá nhà cung cấp trong app; gọi model chỉ qua Edge Function; đăng nhập + hạn mức + công tắc cho mọi lần gọi; chặn an toàn không chuyển sang model khác; chỉ gửi ngữ cảnh prompt dùng; trường Admin sửa được phải có nơi dùng thật (skill `nilaza-ai-runtime`).
- **Điểm yếu của "một lần gọi dài"** với mục tiêu mới: 7 chương × 1.200–1.800 chữ tiếng Việt dễ ra giọng chung chung ở chương sau; không ai kiểm chéo giữa các chương; model rẻ không có "bộ não" biên tập; nếu hỏng một chương phải làm lại cả bài.
- **Khảo sát toàn bộ hàm AI (sub-agent đọc mã 05/12, không truy vấn cơ sở dữ liệu thật):** *mọi* phân tích dài hiện nay (Bản đồ số, Bản đồ sao, Tarot sâu, Hội đồng) đều là **một lần gọi model trả cả bộ phần trong một JSON**; chuỗi dự phòng của bộ định tuyến là "nhiều bước" duy nhất. Không hàm nào chạy quy trình nhiều lần gọi.
- **Ràng buộc kỹ thuật chặn thiết kế một-lần-dài:**
  - Mỗi bước tuyến bị chặn **`max_tokens` ≤ 8.192** ở ba nơi (`model-route-steps.ts:31`, hợp đồng `admin-model-router-config`, RPC SQL xuất bản). Chỉ tầng "kiến thức sâu" của persona chat được tới 16.000. Bản phân tích thật sâu (nhiều chương, vài nghìn chữ tiếng Việt) dễ chạm trần này nếu dồn vào một lần gọi.
  - Chỉ adapter OpenRouter có truyền phát (stream); các adapter khác, kể cả Anthropic, chờ cả câu trả lời. Ứng dụng đang chờ 125 giây cho báo cáo Bản đồ số, 140 giây cho Chiêm tinh.
  - Chính sách `ai-usage-operation.ts` ghi rõ "không thử lại ngầm, không công cụ, **không gọi agent lồng nhau**", tệp này chưa nối vào hàm nào (`ai-usage-policy.json` đang `disabled_until_reviewed`). Advisor gốc và quy trình nhiều bước **mâu thuẫn** với câu đó, nên cần Owner duyệt sửa chính sách trước khi bật.
  - Chiêm tinh hiện **không** truyền `acceptOutput`, nên đầu ra sai định dạng không thử model dự phòng mà trả 502; Hội đồng dùng bộ phân tích dễ dãi rồi rơi về câu soạn sẵn. Hai chỗ này cần sửa dù chọn hướng nào.
  - Bảng vết đã có kiểu span `tool`, `generation`, `chain`, nên mỗi giai đoạn của quy trình có thể ghi thành span con mà không đổi lược đồ; hiện chưa hàm nào phát span kiểu `tool`.
  - Chiến dịch model (campaign) **không** áp dụng cho `numerology_report`; chưa biết tuyến đang hoạt động trong cơ sở dữ liệu thật dùng model nào (mã mặc định là DeepSeek qua OpenRouter, nhưng chú thích trong `handler.ts` nhắc "Sonnet 5.5 trước", Owner 29/11).
- **Eval Arena mới là đề xuất** (`AI_EVAL_ARENA_2026-11-24.vi.md`), **chưa xây**; Hội đồng đã có kế hoạch thử mù A (một lần gọi + thẻ giọng) so với B (mỗi guide một lần gọi song song + một lần tổng hợp) ở lô L7 của `CONTENT_UX_QUALITY_PLAN_2026-11-29.vi.md`. Quy trình C chính là mở rộng tự nhiên của B.
- Bảng giá tham chiếu trong `provider-registry.ts` (ví dụ dòng `anthropic:claude-sonnet-5-5`) và báo cáo `docs/NIL_COST_MEASUREMENT_2026-12-04.vi.md` đã có sẵn để quy ra tiền; các giá trị này là số của kho, chưa đối chiếu lại với bảng giá chính thức hôm nay.

## 3. So sánh ba cách tổ chức

| Tiêu chí | A. Một agent viết hết (một lần gọi model mạnh) | B. Mỗi chương một agent rời | C. **Blueprint → Viết chương → Biên tập** (Nilaza điều phối) | D. Advisor gốc Anthropic trong một yêu cầu |
|---|---|---|---|---|
| Nhất quán giữa chương | Cao nếu model giỏi | **Thấp** (không ai giữ sợi chỉ) | Cao (Blueprint + sổ tóm tắt + biên tập) | Trung bình đến cao (advisor lập kế hoạch đầu) |
| Chuyên môn sâu | Phụ thuộc model | Phụ thuộc model từng chương | Khối kiến thức đã duyệt + model mạnh ở đầu/cuối | Phụ thuộc advisor |
| Chi phí | Cao (nhiều token ra ở giá mạnh) | Thấp nhất nhưng tốn công nối | Vừa: token ra giá mạnh chỉ ~2–3k | Vừa; chi phí advisor khó thấy |
| Độ trễ | Dài, một mạch | Ngắn nếu chạy song song | Vừa (chương song song theo nhóm) | Dài, một mạch, có khoảng dừng |
| Sửa lỗi cục bộ | Không (làm lại cả bài) | Có | **Có** (chỉ sửa chương bị gắn cờ) | Không |
| Quan sát/Kiểm tra | Chỉ bài cuối | Từng chương | **Mỗi giai đoạn đều có vết, đọc được** | Lời khuyên mã hoá nên mù |
| Đổi nhà cung cấp | Có | Có | **Có, từng vai** | Không (chỉ Claude) |
| Giới hạn 150 giây của Edge và trần 8.192 token mỗi bước | Nguy cơ cả hai | Ổn | Ổn (mỗi giai đoạn một lần gọi, chương ngắn) | Nguy cơ cả hai |
| Độ phức tạp xây | Thấp | Vừa | **Cao nhất** | Thấp (nhưng sửa adapter) |

**Khuyến nghị:** C là lõi; D chỉ là một loại bước có thể cắm vào vai "Blueprint" cho những tính năng ngắn (ví dụ bài đọc Tarot 1–3 lá) khi Eval Arena cho thấy có lợi; A là mốc so sánh; B không dùng.

## 4. Thiết kế đề xuất: "Quy trình báo cáo sâu" (Deep Report Pipeline)

### 4.1 Các giai đoạn

0. **Cổng** (đã có): đăng nhập → công tắc → nội dung đã duyệt → Premium/gói → hạn mức. Không đổi thứ tự.
1. **Bảng dữ kiện (Fact Sheet), không AI:** app/backend tính bản đồ sao, bộ số, lá bài đã rút thành JSON có mã (`factId`). Tarot chọn lá là logic xác định; Chiêm tinh chỉ dùng vị trí đã tính (quy tắc Nilaza).
2. **Blueprint (vai Advisor, model mạnh, gọi 1 lần):** nhận Fact Sheet + danh mục chương (từ Admin) + mục tiêu người dùng đã được phép gửi. Trả JSON ≤ khoảng 2.000 token: luận điểm xuyên suốt; góc nhìn riêng từng chương; `factId` bắt buộc nhắc; liên kết chéo giữa chương ("chương 4 gọi lại điều ở chương 1"); điều trái ngược cần nêu thẳng; việc phải tránh lặp; giọng văn. **Chữ đọc được, lưu vào vết** (khác Advisor gốc mã hoá).
3. **Viết chương (vai Writer, model vừa, nhiều lần gọi):** mỗi chương nhận: lời nhắc hệ thống đã duyệt + đặc tả chương + Blueprint + Fact Sheet đúng chương + khối kiến thức đã duyệt đúng chương + **sổ tóm tắt** (mỗi chương đã viết một dòng) để tránh lặp. Chương độc lập chạy song song (nhóm); chương phụ thuộc chạy nối tiếp. Đầu ra mỗi chương: `{body, claims:[{text, factIds[]}]}`.
4. **Biên tập (vai Editor, model mạnh, gọi 1 lần):** đọc toàn bộ bản nháp + Blueprint + danh sách tiêu chí; **không viết lại cả bài**, chỉ trả danh sách vấn đề `{chapterId, loại, chỉ dẫn}` (mâu thuẫn, lặp ý, chung chung, khẳng định không có căn cứ, giọng, an toàn) và điểm từng tiêu chí. Chương bị gắn cờ viết lại **tối đa 1 vòng**, chỉ chương đó.
5. **Bộ kiểm cứng (không AI):** lược đồ JSON; mỗi chương nhắc ≥ N `factId` đúng chương; mọi số, vị trí sao, lá bài nêu trong chữ phải khớp Fact Sheet; từ cấm, câu dự đoán chắc chắn, số có bốn chữ số (theo quy tắc báo cáo Bản đồ số hiện tại); độ dài; **điểm đặc thù** (tỉ lệ câu gắn với dữ kiện riêng của người dùng so với câu có thể áp cho mọi người; ngưỡng chỉnh trong Admin); chặn khủng hoảng (115) như hiện nay.
6. **Ghép, lưu, ghi vết, tính hạn mức.** Chỉ tính lượt khi giao thành công (như hạn mức hiện có).

Nếu một giai đoạn hỏng sau khi hết chuỗi dự phòng: báo `report_unavailable`, **không** thay bằng chữ soạn sẵn mạo danh AI (quy tắc cũ), không tính lượt.

### 4.2 Vì sao cách này trả lời đúng nỗi lo của Owner

- *"Tin hoàn toàn vào một agent là mạo hiểm":* người điều phối là **mã của Nilaza**; AI chỉ làm từng vai có hợp đồng đầu ra; Fact Sheet và khối kiến thức do Owner duyệt là nguồn chuyên môn, AI không được tự bịa học thuyết.
- *"Mỗi chương một agent rời rạc":* mọi chương dùng chung **Blueprint** và **sổ tóm tắt**, rồi qua một lượt **biên tập chéo**.
- *"Không như sản phẩm rẻ tiền":* có **bộ kiểm đặc thù** bằng số, không chỉ nhờ model tự giác; có thể cho người xem thấy "nhờ đâu bài này riêng cho bạn" (hiển thị dữ kiện đã dùng) — cần qua cổng thiết kế.
- *"Tối ưu chi phí":* token **đầu ra ở giá model mạnh** giảm còn khoảng 2.000 (Blueprint) + ~1.000 (Biên tập) thay vì cả bài. Ước lượng cấu trúc (giả định, chưa đo): bài 7 chương × ~900 token = ~6.300 token do model vừa viết; model mạnh chỉ ~3.000 token ra và ~15.000 token vào. Quy ra tiền chỉ sau khi đo bằng bảng giá `referencePrice` và vết chi phí thật.

### 4.3 Bộ nhớ tạm của bài đang chạy (cần Owner quyết)

Nhiều giai đoạn không vừa trong một lần gọi 150 giây, nên cần **hàng đợi việc** `ai_report_jobs` (trạng thái, giai đoạn, Blueprint, các chương đã xong, chi phí, hạn xoá). Điều này **mâu thuẫn** với nguyên tắc hiện tại "báo cáo chỉ trả về điện thoại và lưu trên máy". Đề xuất: bảng việc lưu **tạm** (mã hoá ở mức cột hoặc ít nhất RLS theo người dùng, tự xoá sau 24 giờ hoặc ngay khi app nhận xong), cập nhật chính sách riêng tư và mục Data safety Play; hoặc phương án khác: app giữ trạng thái và gọi từng giai đoạn (mỗi giai đoạn một yêu cầu), máy chủ không lưu gì — kém ổn định khi người dùng thoát app. Cần Owner chọn (mục 8, Q2).

## 5. Tính năng nào hưởng lợi

| Tính năng | Hiện trạng (đã kiểm) | Đề xuất |
|---|---|---|
| **Báo cáo tổng hợp Bản đồ số** | 1 lần gọi, JSON 7 phần cố định (you, name, chart, year, pinnacle, relationship, questions), 4.000 token, 60 s/bước, 120 s tổng; đầu vào chỉ là số đã tính + khối văn bản đã duyệt; kiểm 30–350 chữ/phần | **Ứng viên số 1:** làm bản v2 theo quy trình C (đã có sẵn Fact Sheet và khối đã duyệt, chỉ thiếu Blueprint, Biên tập, kiểm đặc thù); v1 giữ làm phương án dự phòng |
| **Bản đồ sao sâu** | `ai-astrology-insight`: 1 lần gọi trả headline, synthesis, patterns, tensions, focusSections, câu hỏi; dữ kiện có mã (`evidenceFactIds`), có hàng lưu idempotent; **không** có `acceptOutput` | Ứng viên số 2: `factId` sẵn có khớp với thiết kế Fact Sheet; trước hết thêm `acceptOutput` để có dự phòng định dạng |
| **Bài đọc Tarot sâu** | 1 lần gọi trả `summary` (≤ 8.000 ký tự), `reflection`, ≤ 16 phần; có `readingGuide` tính sẵn từ lá đã rút; kết quả lưu và phát lại không gọi model | Giữ 1 lần gọi; thử Advisor gốc như bước tuỳ chọn khi có Eval Arena |
| **Hội đồng (nhiều guide)** | 1 lần gọi trả mọi lượt guide + tổng hợp; bộ phân tích dễ dãi rồi rơi về câu soạn sẵn; đã có kế hoạch thử mù lô L7 (A một lần gọi, B mỗi guide một lần gọi + tổng hợp) | Gộp vào lô L7: B chính là "Writer song song + Biên tập tổng hợp"; làm sau lô đầu |
| **Chat persona, Oracle một lượt** | Hỏi đáp tức thời (Oracle trả `reply` ≤ 700 ký tự + tối đa 2 thẻ hành động; "tools" là thẻ của app, không phải `tool_use`) | **Không dùng** (trễ và tốn; tài liệu Anthropic cũng nói kém phù hợp) |

## 6. Đồng bộ ba nơi: Admin ↔ giao diện ↔ dữ liệu chạy

**Nguyên tắc:** một nguồn duy nhất, ba chỗ đọc. Quy tắc dự án: trường Admin sửa được phải có nơi dùng thật.

### 6.1 Nguồn duy nhất: Report Spec

Hợp đồng chuẩn `packages/ai-contracts/report-spec.schema.json` (tên chốt khi viết hồ sơ lô), nội dung mẫu:

```
reportSpec {
  id, version, status(draft|active), contentApprovedBy,
  chapters[{ id, title{vi,en}, purpose, requiredFactKinds[], knowledgeBlockQuery,
             words{min,max}, dependsOn[], parallelGroup, tier(free|premium) }],
  roles { blueprint:{routeRef}, writer:{routeRef}, editor:{routeRef} },
  policy { maxRevisionRounds, maxCostMicro, maxStrongCalls, specificity{minScore}, safety },
  ui { progressLabels{vi,en} }   // chữ hiện khi đang viết
}
```

### 6.2 Ba nơi đọc

| Nơi | Đọc gì | Cách bảo đảm khớp |
|---|---|---|
| **Edge Function (chạy thật)** | Report Spec đang `active` + tuyến model từng vai | Chạy đúng bản đã xuất bản; vết ghi `specVersion` |
| **App (giao diện)** | **Không cứng** tên chương: danh sách và tiêu đề lấy từ phản hồi (`chapters[]` kèm `title`), nhãn tiến độ từ `ui.progressLabels` | Thêm/xoá/đổi thứ tự chương trong Admin → app hiện đúng, không phát hành lại |
| **Admin** | Trình sửa Report Spec (chương, vai, ngưỡng), xem trước bằng dữ liệu giả, **Trình xem một lần chạy** (Blueprint, vấn đề do Biên tập nêu, điểm đặc thù, chi phí từng giai đoạn) | Nút "Xuất bản" qua cùng cơ chế duyệt/bản nháp như `prompt_versions`; chỉ Owner phát hành |

Tuyến model: tái dùng `model-routing` với **ba tính năng con** `<feature>.blueprint`, `.writer`, `.editor`, mỗi tính năng có chuỗi tối đa 4 bước và dự phòng khác nhà cung cấp. Cần nâng hạn chót và hạn mức số lần gọi theo **cả quy trình**, không theo từng bước, để chi phí tối đa của một báo cáo có trần cứng (`maxCostMicro`).

### 6.3 Công cụ kiểm tra không lệch

Thêm lệnh kiểu `report-spec:contract:check` (giống `council:contract:check`): nguồn chuẩn → bản sinh cho Edge, Admin, app; CI báo lỗi nếu Admin có trường không có nơi dùng, hoặc app còn chữ chương cứng.

## 7. Hai hướng của Owner, đánh giá riêng

### Hướng 1: dùng Agent trong Anthropic Console (Managed Agents)

- **Console đã xem (chỉ đọc):** đăng nhập tổ chức "Magicpen's Individual Org", workspace `default`, menu Tổng quan / Tạo / Tác nhân / Phiên / Triển khai / Môi trường / Bộ nhớ / Kho thông tin xác thực; đang có 1 tác nhân "Video explainer maker" (model `claude-opus-5-5`, tạo 29/11). **Tôi chưa tạo tác nhân nào**; thao tác mở màn "Tạo tác nhân" bị treo (tab Chrome không phản hồi), nên **chưa xem được các trường cấu hình** của màn đó. Việc tạo/sửa tác nhân thử trong Console là thay đổi trên tài khoản, cần Owner duyệt từng lần.
- **Lý do vẫn không khuyến nghị cho luồng người dùng:** (1) Managed Agents là khung chạy có trạng thái: hộp cát, lịch sử lưu phía Anthropic đến khi xoá, **không ZDR, không HIPAA**; (2) khối `advisor` của Managed Agents **không có** `max_uses`, `max_tokens`, `caching` để giới hạn chi phí; lời khuyên trả bằng sự kiện luồng, không phải khối kết quả; (3) cấu hình nằm ngoài Admin nên phá nguyên tắc một nguồn; (4) khoá chặt vào Anthropic, mất dự phòng; (5) mỗi bài là một "phiên" bất đồng bộ, không khớp luồng yêu cầu–trả lời có hạn mức và quyền riêng tư hiện nay.
- **Chỗ dùng hợp lý:** việc nội bộ không có dữ liệu người dùng: chấm Eval Arena, rà nội dung, sinh bộ câu thử. Quyết định thêm sau.

### Hướng 2: dựng cấu trúc tương tự trong Admin Nilaza — **chọn làm lõi** (mục 4 và 6).

Hai hướng không loại trừ nhau về kỹ thuật: Hướng 2 là lõi; Advisor gốc là một loại bước cắm vào lõi.

## 8. Quyết định cần Owner (mỗi câu một đề xuất)

| Q | Câu hỏi | Đề xuất |
|---|---|---|
| Q1 | Chọn hướng | Lõi Hướng 2; Advisor gốc chỉ là bước tuỳ chọn, bật nếu Eval Arena chứng minh; không dùng Managed Agents cho người dùng |
| Q2 | Lưu tạm trạng thái bài đang chạy trên máy chủ (xoá sau 24 giờ) hay giữ "chỉ lưu trên máy" | Lưu tạm trên máy chủ, cập nhật chính sách và Data safety; cần Owner duyệt văn bản |
| Q3 | Ngân sách chạy thử Eval Arena (dữ liệu **giả**, 20 bộ) so A / C / D | Một ngân sách nhỏ do Owner định (lần trước 5 USD); không dùng dữ liệu người thật |
| Q4 | Model mạnh cho Blueprint/Biên tập (Claude Opus 5.5, Fable 5.2, hay Gemini/OpenAI) và model vừa cho Writer | Chốt **sau** Eval Arena; trước đó ghi 2–3 ứng viên |
| Q5 | Tài khoản Anthropic đã bật ZDR chưa (cần cho Advisor gốc với dữ liệu nhạy cảm) | Owner kiểm trong Console/hợp đồng; nếu chưa, chỉ thử Advisor gốc trên dữ liệu giả |
| Q6 | Hiển thị từng chương khi viết xong ("chương 2/7") và "dữ kiện đã dùng" | Đưa vào cổng thiết kế: prototype Artifact, 5 khách hàng giả định, Owner duyệt trước khi viết mã giao diện |
| Q7 | Chương nào miễn phí, chương nào Premium | Chương đầu miễn phí đủ chất lượng để thấy giá trị trước khi mời trả tiền; không đếm ngược, không giảm giá giả |

## 9. Điều chưa kiểm chứng (nói thẳng)

- Chưa đo chất lượng hay chi phí của C hoặc D trên nội dung Nilaza; mọi con số token trong mục 4.2 là giả định, và lợi ích của Advisor là giả thuyết.
- Chưa chạy thử Advisor tool với khoá Anthropic thật; chưa kiểm tài khoản đã bật ZDR chưa.
- Chưa xem cấu hình màn "Tạo tác nhân" trong Console (tab Chrome bị treo).
- Mục 2 và 5 dựa trên việc **đọc mã** (tôi đọc trực tiếp `ai-numerology-report` và adapter Anthropic; phần Tarot, Chiêm tinh, Hội đồng, Oracle, persona do một sub-agent đọc và báo lại, tôi chưa tự đối chiếu từng dòng). Chưa truy vấn cơ sở dữ liệu thật nên **chưa biết tuyến model đang hoạt động** của từng tính năng; chưa chạy test hay xem trạng thái đã deploy.
- Giới hạn 150 giây của Edge Function (gói Free tại 25/11) và trần 140 giây cho câu trả lời không truyền phát đã ghi trong mã; chưa kiểm gói hiện tại. Cách nối nhiều lần gọi (hàng đợi, `pg_net`, cron) chưa thử trên dự án Singapore.
- Chưa kiểm Advisor gốc có chạy qua adapter Anthropic hiện tại hay không sau khi thêm header beta; thiết kế mục 10, lô P2 chỉ là kế hoạch.
- Chưa có thiết kế giao diện nào được Owner duyệt cho màn tiến độ/hiển thị chương; không code giao diện khi chưa có.

## 10. Lộ trình đề xuất (lô nhỏ, mỗi lô một PR, Owner duyệt gộp từng lô)

| Lô | Nội dung | Cần Owner duyệt riêng | Phụ thuộc |
|---|---|---|---|
| P0 | Dựng bộ chạy thử tối thiểu (Eval Arena **chưa xây**; tái dùng `admin-ai-eval-run` nếu phù hợp) để so A/C/D trên 20 bộ **dữ liệu giả**; báo cáo chất lượng + chi phí đo thật; sửa chính sách `ai-usage-operation` "không gọi lồng" bằng văn bản đề xuất | Ngân sách chạy thử (Q3); chạy hàm đánh giá; sửa chính sách | Q1, Q3 |
| P1 | Hợp đồng Report Spec + bản sinh + lệnh `report-spec:contract:check` + test; **không đổi hành vi** | Không | P0 |
| P2 | Bộ định tuyến: tuyến theo vai, hạn mức theo cả quy trình, loại bước `anthropic_advisor` (header beta, `pause_turn`, `usage.iterations`, khối mã hoá) có test giả lập | Deploy Edge Function | P1 |
| P3 | Điều phối Báo cáo Bản đồ số v2 (bảng việc, các giai đoạn, bộ kiểm đặc thù) | SQL, deploy, Q2 | P2 |
| P4 | Admin: trình sửa Report Spec + Trình xem một lần chạy | Cổng thiết kế, deploy Admin | P1, P3 |
| P5 | App: danh sách chương theo phản hồi, tiến độ từng chương | Cổng thiết kế (Q6) | P3 |
| P6 | Rà nội dung (`nilaza-content-review`), chạy lại Eval Arena trên bản build, bật công tắc theo Owner | Bật công tắc, build Android | P3–P5 |

Sau P6 mới cân nhắc nhân sang bản đồ sao và Hội đồng.

## 11. Bổ sung 14/12/2026: vì sao bấm Back là mất bản phân tích?

Owner đã chọn Hướng 2 (Nilaza tự điều phối) và đồng ý lưu tạm trên máy chủ (Q1, Q2 theo đề xuất). Owner kể khi bản AI đang chạy mà bấm Back sang mục khác thì bản phân tích mất và không xem lại được. Câu hỏi: do **app ngắt kết nối với mô hình AI**, hay do **thiết kế giao diện / luồng dữ liệu**?

**Cách kiểm:** đọc mã app (`apps/mobile`), không chạy trên máy thật. Tôi chưa biết Owner đang thử tính năng nào (Chiêm tinh, Tarot hay Bản đồ số), nên xét cả ba. Kết luận dưới đây là **từ mã**, chưa phải từ thử nghiệm máy thật (xem mục 11.4 để thử 3 phút).

### 11.1 Kết luận chung

- **Không phải app ngắt kết nối.** Bấm Back hay đổi màn hình **không huỷ** yêu cầu gửi tới AI. Trong `backendClient.ts` yêu cầu chỉ bị huỷ khi (a) hết thời gian chờ riêng của từng yêu cầu (Bản đồ số 125 giây; các tính năng khác có mức riêng) hoặc (b) tài khoản đăng xuất (`session.controller`). Vì app không gửi lệnh huỷ, nhiều khả năng máy chủ vẫn viết xong bài (chưa kiểm nhật ký thật, xem 11.3).
- **Lỗi nằm ở chỗ "kết quả không có nhà bền vững".** Yêu cầu vẫn chạy, nhưng nơi nhận kết quả có thể đã biến mất hoặc bị làm mới. Ba tính năng xử lý ba kiểu khác nhau, đó là gốc của cảm giác "lúc được lúc mất".
- Nói ngắn: **lỗi thiết kế luồng dữ liệu + UX, không phải lỗi mạng.**

### 11.2 Từng tính năng (đã đọc mã)

| Tính năng | Chuyện gì xảy ra khi bấm Back lúc đang chạy | Bằng chứng trong mã | Mức |
|---|---|---|---|
| **Chiêm tinh (Người dẫn đường AI)** | Máy chủ viết xong, nhưng **app vứt kết quả**. Khi rời màn, `live.current = false` và `aiGeneration` tăng; lúc câu trả lời về, dòng `if (!live.current \|\| operation !== aiGeneration.current ...) return;` bỏ qua, không lưu, không báo. Câu hỏi người dùng gõ (`pendingAiQuestion`) cũng nằm trong màn nên mất theo. Không có bong bóng "đang viết" như Tarot. | `AstrologyExperience.tsx` 326–330 và 682–700; `App.tsx` `openGenerationActivity` có nhánh `astrology_report` nhưng **không có chỗ nào gọi `beginGenerationActivity` cho Chiêm tinh** | **Nặng nhất, trùng triệu chứng nhất** |
| **Tarot (Đọc chuyên sâu)** | Trạng thái nằm ở `App` (luôn sống) nên kết quả **về được**; có bong bóng "Bạn có thể tiếp tục khám phá", thông báo và toast. Nhưng bản đọc chỉ nằm trong bộ nhớ: `startTarot`, `startQuickTarot`, `openGuestCarry` gọi `resetTarotSession()` **không hỏi** (chỉ nút "Bắt đầu lượt mới" mới hỏi), nên vào lại Tarot từ menu là xoá bản vừa xong nếu chưa lưu Nhật ký. Hệ điều hành đóng app cũng mất. | `App.tsx` 4189–4246, 5563–5634, 3884–3936 | Vừa |
| **Báo cáo Bản đồ số** | Yêu cầu vẫn chạy và, nếu về trong 125 giây, **vẫn được lưu trên máy** (lệnh `saveReport` không bị chặn khi rời màn). Nhưng trạng thái "đang tạo" nằm trong màn nên khi quay lại thấy lại nút "Tạo báo cáo" như chưa có gì; bấm lần nữa có thể gửi yêu cầu thứ hai. Không có bong bóng hay thông báo. Máy chủ không giữ bản sao (quyết định Owner 28/11). | `NumerologyReport.tsx` 49, 64–81 | Nhẹ (mất tiến độ, không mất kết quả) |

Phần đã đúng: Persona chat, Oracle, Hội đồng AI, Tarot dùng cùng một khuôn "bong bóng + thông báo" (`beginGenerationActivity`). Chiêm tinh và Bản đồ số **chưa dùng khuôn đó**.

### 11.3 Việc phía máy chủ (chưa tự kiểm hết)

- Mã `ai-astrology-insight/handler.ts` ghi bài hoàn tất vào bảng (dòng 515), trả `409 report_in_progress` khi bài đang viết (dòng 320), và giải phóng dòng chờ quá 3 phút (dòng 200). Vì vậy **hỏi lại cùng biểu đồ và cùng câu hỏi thường lấy lại được bài đã viết mà không trừ thêm lượt** (replay). Đây là chỗ cứu được ngay.
- **Chưa kiểm:** khi điện thoại ngắt, Edge Function có chạy tiếp đến cuối không (phụ thuộc môi trường Supabase); chưa xem nhật ký thật. Nếu Owner muốn kiểm, cần Owner duyệt việc đọc nhật ký.
- Quy trình nhiều chương (mục 4) sẽ kéo dài thời gian chạy lên vài phút nên vấn đề này **sẽ nặng hơn** nếu không sửa trước.

### 11.4 Thử 3 phút để xác nhận (Owner làm trên máy)

1. Mở từng tính năng (Chiêm tinh AI, Tarot Đọc chuyên sâu, Báo cáo Bản đồ số), bấm tạo, **bấm Back ngay**.
2. Chờ 2 phút, mở lại đúng màn đó, ghi lại: có bong bóng/thông báo không; có thấy bài không; bấm tạo lại có bị trừ lượt không.
3. Báo lại tôi 3 kết quả; tôi đối chiếu với bảng trên.

### 11.5 Đề xuất sửa (hai tầng, tách khỏi Pipeline)

- **Tầng 1: sửa nhỏ, làm trước, một PR riêng (không chờ Pipeline).** Nguyên tắc: *mọi bản AI sâu ra đời phải có nhà bền vững* và dùng một khuôn chung.
  1. Chiêm tinh: nhận kết quả ở lớp luôn sống (hoặc lưu thẳng vào kho của tài khoản) rồi mới cập nhật màn; bắt đầu bằng `beginGenerationActivity("astrology_report")` để có bong bóng và thông báo như Tarot; giữ lại câu hỏi đã gõ.
  2. Bản đồ số: dùng cùng khuôn, nhớ "đang tạo" ở lớp luôn sống để không gửi lần hai.
  3. Tarot: hỏi xác nhận (hoặc tự lưu Nhật ký) trước khi `resetTarotSession()` khi có bản đọc chưa lưu.
  - Phần này thay đổi cách người dùng thấy tiến độ, nên cần xác nhận với cổng thiết kế: nếu chỉ dùng thành phần có sẵn (bong bóng, toast) có thể coi là sửa lỗi; nếu thêm màn mới thì phải qua prototype.
- **Tầng 2: Pipeline (mục 4 và 10, lô P3 và P5).** Bảng việc `ai_report_jobs` (xoá sau 24 giờ, Q2) sẽ là nhà bền vững ở máy chủ; app chỉ hỏi "việc này xong chưa" và hiển thị theo `jobId`. Khi đó app tắt đi mở lại vẫn nhận được bài.

## 12. Bổ sung 14/12/2026: đánh giá tài liệu "Bánh xe Chiêm tinh–Tarot", Tử vi và 4 hệ

Owner gửi: (a) ảnh bánh xe Chiêm tinh–Tarot và phần giải thích; (b) bàn về nối với Tử vi Đẩu số; (c) kết hợp 4 hệ (Chiêm tinh, Tử vi, Thần số học, Tarot); (d) kiến trúc trải nghiệm "tự luận giải đa phương pháp". Tôi đối chiếu với kho mã.

### 12.1 Nilaza đã có gì (đã kiểm bằng tìm mã)

| Ý trong tài liệu | Hiện trạng trong Nilaza |
|---|---|
| Tương ứng lá bài – cung – hành tinh – decan | **Đã có đủ 78 lá** theo Golden Dawn: `docs/content-review/tarot-astrology-correspondences.json` (nháp chờ Owner duyệt) và bản đã duyệt `packages/content/data/tarot-card-guide.json`, hiển thị ở `TarotCardGuide`. Ví dụ 2 Gậy = Sao Hỏa trong Bạch Dương, 2 Tiền = Sao Mộc trong Ma Kết, 5 Tiền = Sao Thủy trong Kim Ngưu, 8 Tiền = Mặt Trời trong Xử Nữ |
| Decan | `dailySky.ts` tính trên máy "Mặt Trăng ở cung nào, decan đầu/giữa/cuối" cho màn Bầu trời hôm nay |
| Dùng tương ứng khi giải bài bằng AI | **Chưa**: `supabase/functions/ai-tarot-reading` không có từ khoá chiêm tinh, ngày sinh hay Thần số học |
| Nối Chiêm tinh với Tarot | **Chưa**: thư mục `features/astrology` không nhắc Tarot (chỉ có đường Tarot → Bản đồ số `numerologyFromTarot`) |
| Trải bài 12 lá theo cung (Zodiac Spread) | Chưa có |
| Tử vi Đẩu số | **Chưa có** (không thấy mã tính lá số, lịch âm, an sao trong app hoặc Edge Function) |
| Báo cáo kết hợp nhiều hệ | Mới có kế hoạch 2 hệ (Chiêm tinh + Thần số học) trong `ASTRO_NUMEROLOGY_SYNTHESIS_TWO_SYSTEMS_PLAN_2026-11-28`; Bản đồ số đã chạy một lần gọi, Chiêm tinh chạy riêng |

### 12.2 Lỗi trong tài liệu được dán (cần sửa trước khi dùng làm nội dung)

Tôi đối chiếu với chính ảnh bánh xe và với dữ liệu trong repo:

1. **Số lá của nhóm Đất bị sai.** Bản chữ ghi Kim Ngưu 8–10, Xử Nữ 2–4, Ma Kết 5–7. Ảnh và Golden Dawn (và repo) là **Ma Kết 2–4, Kim Ngưu 5–7, Xử Nữ 8–10**. Nhóm Lửa, Khí, Nước trong bản chữ thì đúng.
2. **Thứ tự Chaldean ghi sai.** Bản chữ viết "Hỏa, Mặt Trời, Kim, Thủy, Mộc, Thổ, Nguyệt". Thứ tự đúng bắt đầu từ Sao Hỏa ở 0° Bạch Dương là: **Hỏa → Mặt Trời → Kim → Thủy → Nguyệt → Thổ → Mộc** (rồi lặp lại).
3. Vành ngoài ảnh pha **ký hiệu hành tinh hiện đại** (Thiên Vương, Hải Vương, Diêm Vương) với chủ tinh truyền thống. Repo giữ chủ tinh truyền thống của Golden Dawn và để hành tinh hiện đại ở trường `modernPlanet` riêng; nên giữ cách đó, không đổi theo ảnh.

Bài học cho thiết kế: **AI tự nhớ decan rất dễ sai** (chính bản chữ trên là ví dụ). Mọi tương ứng phải lấy từ bảng của Nilaza, không để mô hình tự bịa.

### 12.3 Đánh giá từng ý và đề xuất có nên bổ sung / cập nhật không

| Ý | Giá trị với Nilaza | Rủi ro | Đề xuất |
|---|---|---|---|
| **A. Đưa tương ứng cung/decan/hành tinh vào Tarot "Đọc chuyên sâu"** | Cao: thêm lớp sắc thái (nguyên tố, nhịp khởi/giữ/đổi) mà không cần thêm dữ liệu từ người dùng; hợp với Bảng dữ kiện (giai đoạn 0 của Pipeline) | AI nói quá về chiêm tinh; sai decan | **Nên làm**, sau khi Owner duyệt bảng nháp. Bảng đưa vào prompt như dữ kiện có `factId`, bộ kiểm cứng chặn câu nêu decan không khớp bảng; tối đa một câu phụ mỗi lá. Chỉ đổi phần máy chủ, không đổi giao diện |
| **B. "Lá sinh nhật / lá của giai đoạn" từ decan của Mặt Trời** | Cao, ít tốn: bản đồ sao đã biết độ của Mặt Trời; thành cầu nối Chiêm tinh ↔ Tarot đầu tiên | Một số trường phái chỉ dùng ngày sinh; quy ước phải ghi rõ | **Nên làm, qua cổng thiết kế** (prototype, Owner duyệt) và `nilaza-content-review` |
| **C. Lá của bầu trời hôm nay (decan của Mặt Trăng)** | Vừa: gắn màn "Bầu trời hôm nay" với một lá làm chủ đề phản tư | Mặt Trăng đổi decan mỗi khoảng 0,8 ngày, dễ rối nếu hiển thị không rõ | Để vào backlog sau B; cùng cổng thiết kế |
| **D. Trải bài 12 lá theo cung (Zodiac Spread)** | Vừa, ấn tượng; hợp báo cáo năm | 12 lá làm tăng độ dài gửi AI, màn hình dài, tốn chi phí | Sau Pipeline (cần viết theo chương); thêm như một loại trải bài, không làm trước |
| **E. Tử vi Đẩu số** | Có thể rất giá trị với người dùng Việt | **Lớn nhất**: cần công cụ tính lịch âm, Can Chi, an sao có kiểm thử chuẩn, nội dung do chuyên gia duyệt; không có quy đổi 1–1 với Tarot (tài liệu cũng nói vậy) | **Chưa làm.** Chỉ cân nhắc sau khi Pipeline P3 chạy ổn; lúc đó thêm như một "loại chương" trong Report Spec. Nếu làm, cần kế hoạch và hồ sơ riêng |
| **F. Báo cáo 4 hệ có phân vai 4 tầng** (cấu trúc – tâm lý – chủ đề – gương hiện tại) | Hợp Hướng 2: mỗi hệ là một nhóm chương, Blueprint viết chương "Điểm giao thoa" | "4 hệ cùng chỉ một xu hướng là tín hiệu đáng chú ý" dễ thành ngụy biện xác nhận; dài và quá tải | **Làm dần**: bắt đầu 2 hệ (Chiêm tinh + Bản đồ số, kế hoạch đã có), thêm Tarot như "gương hiện tại", Tử vi sau. Chương giao thoa nói bằng ngôn ngữ "để bạn tự soi", không dự đoán; giữ nguyên tắc năng lượng tích cực của Nilaza |
| **G. Xử lý "chưa rõ giờ sinh" và mức tin cậy từng phần** | Cao, rẻ | Nếu bỏ qua, bản đồ sai giờ gây hiểu lầm | **Nên làm trong Report Spec**: mỗi chương khai báo dữ liệu bắt buộc (`requires: ["birthTime"]`); thiếu thì chương đó hiện "cần giờ sinh" thay vì cả báo cáo hỏng. Hiện app đã báo `chart_facts_unavailable` cho trường hợp này |
| **H. Hỏi đáp theo ngữ cảnh ("Tại sao tôi phân vân nghề nghiệp?") bấm từ từng mục** | Cao về UX | Cần thiết kế và chi phí AI theo lượt | Đưa vào cổng thiết kế sau P5, dùng lại mẫu hỏi đáp Chiêm tinh có sẵn |

**Có nên cập nhật luồng xử lý hiện có không?** Có, theo thứ tự: (1) sửa mất kết quả (mục 11, tầng 1); (2) đưa bảng tương ứng vào Bảng dữ kiện của Tarot sâu (A) khi làm Pipeline; (3) cầu nối "lá sinh nhật" (B) qua cổng thiết kế; (4) Zodiac Spread, Tử vi sau Pipeline. Không nên gộp 4 hệ vào một cuộc gọi AI lớn: sẽ lặp lại đúng vấn đề "một agent làm hết" mà Owner lo.

### 12.4 Câu hỏi thêm cho Owner

| Q | Câu hỏi | Đề xuất |
|---|---|---|
| Q8 | Khi bấm Back mất kết quả, Owner đang thử tính năng nào? Kết quả thử 3 phút ở 11.4 | Báo lại để tôi đối chiếu; nhiều khả năng là Chiêm tinh |
| Q9 | Cho làm **tầng 1 của mục 11.5** (sửa mất kết quả) thành một PR riêng, nhỏ, trước Pipeline | Có |
| Q10 | Cho dùng bảng tương ứng 78 lá (sau khi Owner duyệt bản nháp) làm dữ kiện cho Tarot sâu | Có, sau khi Owner duyệt bảng và sửa lỗi ở 12.2 nếu nội dung đó định dùng ở đâu khác |
| Q11 | Tử vi Đẩu số: hoãn đến sau lô P3; Zodiac Spread và "lá sinh nhật" vào hàng chờ của cổng thiết kế | Có |

## Nguồn (đọc 05/12/2026; mục 11–12 bổ sung 14/12/2026)

- Advisor tool: https://platform.claude.com/docs/en/agents-and-tools/tool-use/advisor-tool
- Claude Managed Agents overview: https://platform.claude.com/docs/en/managed-agents/overview
- Trong repo: `supabase/functions/_shared/model-router.ts`, `_shared/providers/anthropic.ts`, `supabase/functions/ai-numerology-report/index.ts`, `packages/agent-config/model-routing.json`, `docs/proposals/LLM_PROVIDERS_FALLBACK_2026-11-03.vi.md`, `docs/proposals/ASTRO_NUMEROLOGY_SYNTHESIS_TWO_SYSTEMS_PLAN_2026-11-28.vi.md`.
