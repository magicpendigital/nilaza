# Hội đồng Nilaza — phân tích kiến trúc mới (07/12/2026)

**Loại tài liệu:** phân tích và đề xuất, CHƯA sửa mã, chưa chạy SQL, chưa deploy, chưa gọi mô hình thật.
**Nguồn mã đã đọc:** `D:/nilaza_clean_staging/repo`, nhánh `main` tại commit `f12948c` (06/12/2026).
**Cách đọc nhãn:** **[ĐÃ KIỂM]** = tôi đã đọc thấy trong mã hoặc tài liệu chính thức (có đường dẫn:dòng hoặc URL). **[CHƯA KIỂM]** = chưa xác minh được. **[GIẢ ĐỊNH]** = con số tôi tự đặt để ước tính, cần đo thật.

## Tóm tắt một trang

1. Hội đồng hiện nay chỉ gọi mô hình **một lần** mỗi lượt và bắt một lời nhắc (prompt) "đóng vai" tất cả người dẫn. Người dẫn **không** được nạp tính cách hay tài liệu riêng. Đây là khoảng cách lớn nhất so với yêu cầu 3 của Owner.
2. Đề xuất: tách thành **ba loại lệnh gọi** — "mở phiên" (kiểm Premium, hạn mức, an toàn, làm một lần), "một người dẫn trả lời" (mỗi người dẫn một luồng riêng, có prompt riêng, hiện chữ dần), và "Tổng hợp". Máy chủ giữ sự thật (câu hỏi, thứ tự, các ý đã nói); ứng dụng chỉ điều phối.
3. Bộ nhớ đệm prompt (prompt caching — nhà cung cấp nhớ phần đầu prompt đã gửi để lần sau tính rẻ): nên đặt **phần riêng của từng người dẫn lên đầu** và đệm theo từng người dẫn, vì phần này dài nhất (tới ~7.000 token với người dẫn có sách) và **giống nhau cho mọi khách hàng**. Cách này không cần "làm ấm" và không làm chậm chế độ song song.
4. Chi phí: kiến trúc mới đắt hơn kiểu "một prompt đóng vai" khoảng 2–3 lần ở lượt mở **nếu không đệm**, và xấp xỉ 1,1–1,9 lần khi đệm tốt. Với Claude Sonnet 5.5, một Hội đồng 5 người dẫn kèm 4 câu hỏi tiếp ước khoảng 5.400–7.900đ khi có đệm (ước tính, chưa đo). Giá Nil hiện đề xuất cho Hội đồng (giữ 57 Nil ≈ 1.140đ) **không đủ** nếu chạy Sonnet 5.5.
5. "Ngày càng hiểu người dùng": khuyến nghị **Sổ ghi nhớ có cấu trúc, người dùng tự bật, xem/sửa/xóa được, tự hết hạn**; không dùng tìm kiếm lại toàn bộ hội thoại cũ.
6. Mô hình thật đang chạy Hội đồng: mặc định trong mã là OpenRouter → `deepseek/deepseek-v4.1-flash`; cấu hình **đang hiệu lực nằm trong cơ sở dữ liệu** nên tôi ghi là **chưa xác định** (cách kiểm ở mục A.2).

---

## A. Hiện trạng trong mã

### A.1 Các tệp chính

| Việc | Tệp | Ghi chú |
|---|---|---|
| Hàm Hội đồng | `supabase/functions/ai-council/index.ts` (639 dòng) | [ĐÃ KIỂM] |
| Lời nhắc Hội đồng | `supabase/functions/ai-council/council-prompt.ts` (77 dòng) | [ĐÃ KIỂM] |
| Bộ ghép prompt người dẫn | `supabase/functions/_shared/persona-prompt-assembler.ts` (383 dòng) | [ĐÃ KIỂM] Hội đồng hiện **không** dùng |
| Chọn mô hình | `supabase/functions/_shared/model-router.ts`, `packages/agent-config/model-routing.json` | [ĐÃ KIỂM] |
| Bậc mô hình theo người dẫn | `packages/agent-config/persona-model-tiers.json` | [ĐÃ KIỂM] chỉ áp cho chat 1–1 |
| Cấu hình Hội đồng | `packages/agent-config/ai-council.json` | [ĐÃ KIỂM] |
| Hạn mức | `supabase/functions/_shared/account-tier-policy.ts:61-72`, `packages/agent-config/account-tier-policy.json`, `_shared/feature-config.ts` | [ĐÃ KIỂM] |
| Kiểm khủng hoảng | `supabase/functions/_shared/crisis-safety.ts` | [ĐÃ KIỂM] |
| Quyền Premium | `supabase/functions/_shared/premium-entitlement.ts` | [ĐÃ KIỂM] có sẵn, Hội đồng chưa gọi |
| Tài liệu tri thức người dẫn | `supabase/functions/_shared/knowledge-briefs.generated.ts` | [ĐÃ KIỂM] 5 bản, mỗi bản ~16.000–28.000 ký tự |
| Admin AI Studio | `apps/admin/ai-studio.html` và các tệp `prompt-versions.js`, `ai-evals.js`, `feedback-inbox.js`, `context-config.js`, `model-campaigns.js`, `persona-model-tiers.js` | [ĐÃ KIỂM] có tồn tại; chưa đọc từng màn |
| Ứng dụng | `apps/mobile/src/features/council/useAiCouncilRoom.ts`, `AiCouncilRoom.tsx` | [ĐÃ KIỂM] |

### A.2 Nhà cung cấp và mô hình thật của Hội đồng

- **Mặc định trong mã** [ĐÃ KIỂM] `packages/agent-config/model-routing.json:85-119` và `model-router.ts:111-127`: cổng **OpenRouter** (dịch vụ trung gian gọi nhiều hãng mô hình), mô hình chính `deepseek/deepseek-v4.1-flash`, dự phòng `xiaomi/mimo-v2.6-flash`, nhiệt độ 0,62, tối đa 2.000 token trả lời, suy luận mức thấp (512 token).
- **Cấu hình đang hiệu lực**: đọc từ bảng `model_route_versions` (`model-router.ts:291-318`), chỉ dùng mặc định khi bảng không có dòng nào; ngoài ra có thể bị một "chiến dịch mô hình" (thử A/B) thay (`model-router.ts:1010-1032`).
- **Kết luận: CHƯA XÁC ĐỊNH** mô hình thật đang chạy. Cách kiểm (cần Owner duyệt vì là đọc dữ liệu): (1) mở Admin → AI Studio → trang tuyến mô hình, xem dòng `ai_council`; hoặc (2) một câu truy vấn chỉ-đọc vào `model_route_versions` và `model_campaigns`; hoặc (3) xem trường `model` trong `usage_events` của một lượt Hội đồng gần nhất.
- Dự định của Owner theo `docs/NIL_MODEL_PRICING_2026-12-05.vi.md`: bản phát hành dùng Claude Sonnet 5.5 cho Hội đồng; còn mở câu hỏi "gọi qua OpenRouter hay gọi thẳng Anthropic". Vì vậy tài liệu này phân tích **cả hai**: DeepSeek qua OpenRouter (đang là mặc định) và Claude Sonnet 5.5.
- Bộ nối gọi thẳng Anthropic đã có (`_shared/providers/anthropic.ts:74-110`) nhưng đang **tắt mặc định** (`provider-registry.ts:52`), gửi `system` dạng chuỗi thường, **chưa có** `cache_control`, chưa hiện chữ dần. [ĐÃ KIỂM] Tìm trong thư mục `providers` không thấy `cache_control` ở đâu.
- Riêng tư: OpenRouter được gọi với `zdr: true, data_collection: "deny"` (không lưu dữ liệu) — `providers/openrouter.ts:60` [ĐÃ KIỂM].

### A.3 Hạn mức và quyền

- Mặc định 1 Hội đồng/ngày, 4 câu hỏi tiếp/Hội đồng: `ai-council/index.ts:409-414`, `account-tier-policy.json` [ĐÃ KIỂM]. Admin đổi được qua `ai_feature_configs` (1–100 phiên/ngày, 0–10 câu hỏi tiếp).
- Đếm bằng sự kiện `ai_council_turn_generated` trong `usage_events` kể từ đầu ngày theo giờ người dùng (`index.ts:416-424`) [ĐÃ KIỂM].
- **Không có kiểm Premium** trong `ai-council` (tìm "premium/entitle" không ra kết quả) [ĐÃ KIỂM]. Chính sách đang là `all_premium`, `premiumOnSale: false` → hiện mọi tài khoản đã đăng nhập đều dùng được.
- Số người dẫn tối đa đang là **4**: `index.ts:427`; ứng dụng cũng cắt 4 (`useAiCouncilRoom.ts`, `slice(0,4)`) [ĐÃ KIỂM]. Trái với quyết định mới (tối đa 5).

### A.4 Trí nhớ / ngữ cảnh người dùng hiện có

- **Chưa có cơ chế "ghi nhớ" nào** (tìm `user_memory`, `memory_summary`… không thấy) [ĐÃ KIỂM].
- Ngữ cảnh gửi cho Hội đồng: biệt danh, mục tiêu, giọng điệu, giờ địa phương, lịch sử ngắn (tối đa 12 lượt × 800 ký tự) — `ai-context-blocks.json` mục `ai_council`, `council-prompt.ts:32-33` [ĐÃ KIỂM]. Nhật ký "không bao giờ gửi".
- Tin nhắn Hội đồng (câu hỏi gốc và lời người dẫn) **đang được lưu nguyên văn** trong `chat_messages` (`index.ts:516-600`) [ĐÃ KIỂM].

---

## B. Kiến trúc Hội đồng hiện tại và điểm yếu

### B.1 Một lượt hiện chạy thế nào

```
Ứng dụng ──(câu hỏi + danh sách người dẫn + lịch sử)──► ai-council
   1. kiểm đăng nhập            (index.ts:392)
   2. kiểm khủng hoảng 1 lần    (index.ts:394-404)
   3. kiểm công tắc, hạn mức    (index.ts:406-424)
   4. GỌI MÔ HÌNH 1 LẦN         (index.ts:440-495)
        system = "Bạn điều phối Hội đồng…" + luật khóa
        user   = dữ liệu người dùng + yêu cầu dạng JSON
        mô hình trả 1 khối JSON: {turns[], suggestedFollowUps, transcriptSummary, synthesis}
   5. lưu phiên + tin nhắn + sự kiện (index.ts:516-600)
◄── toàn bộ kết quả trả về một lần (không hiện chữ dần)
```

| Hạng mục | Hiện tại | Nguồn |
|---|---|---|
| Số lệnh gọi mô hình mỗi lượt | 1 | [ĐÃ KIỂM] `index.ts:440` |
| Prompt riêng của từng người dẫn | Không. Mô hình chỉ nhận id, tên, vai hiển thị | [ĐÃ KIỂM] `index.ts:477-482` |
| Tài liệu tri thức (sách) | Không nạp | [ĐÃ KIỂM] |
| Hiện chữ dần | Không | [ĐÃ KIỂM] |
| Token vào / ra mỗi lượt | ~3.700 vào + ~1.000 ra (trung bình); 7.500 / 1.700 (cao) | Ước tính của `docs/NIL_COST_MEASUREMENT_2026-12-04.vi.md`, **chưa đo thật** |
| Khi lỗi | Trả lời soạn sẵn cho cả Hội đồng | [ĐÃ KIỂM] `index.ts:121-166` |
| Phiên lưu trữ | Mỗi lượt (kể cả câu hỏi tiếp) tạo một `chat_sessions` mới | [ĐÃ KIỂM] `index.ts:516-537` |
| Danh sách người dẫn | Khi có cấu hình Admin, máy chủ dùng danh sách của mẫu thay cho lựa chọn của người dùng | [ĐÃ KIỂM] `index.ts:308-337` |

### B.2 Điểm yếu so với yêu cầu 1–3

| Yêu cầu Owner | Hiện trạng | Mức lệch |
|---|---|---|
| 1. Chỉ Premium, tối đa 5 người dẫn | Không kiểm Premium; trần 4 | Lệch — sửa nhỏ |
| 2. Hai chế độ Song song / Lần lượt | Chỉ một kiểu: mô hình tự viết cả cuộc trao đổi trong một lần; luật khóa còn ép "người sau phải đáp người trước" (`council-prompt.ts:11-19`) | Lệch — cần làm mới |
| 3. Mỗi người dẫn một luồng, prompt riêng, rồi Tổng hợp | Một prompt đóng vai tất cả; tính cách, tài liệu, giọng riêng đều không có | Lệch lớn nhất |
| Chất lượng trên hết | Người dẫn dễ "na ná nhau" vì cùng một giọng viết; một lỗi JSON làm hỏng cả lượt | Rủi ro chất lượng |

---

## C. Kiến trúc mới đề xuất

### C.1 Ý chính

Tách một hàm thành **ba bước nhỏ**, trạng thái nằm ở máy chủ:

1. **Mở vòng** (`council-start`): chạy **một lần** cho mỗi câu hỏi (cả câu mở và mỗi câu hỏi tiếp). Kiểm đăng nhập → Premium → công tắc → hạn mức → **kiểm khủng hoảng** → ghi "vòng" vào cơ sở dữ liệu (câu hỏi, chế độ, danh sách và thứ tự người dẫn đã chốt) → trả mã vòng.
2. **Một người dẫn trả lời** (`council-guide-turn`): mỗi người dẫn một lệnh gọi riêng, prompt hệ thống là của **chính người dẫn đó** (tái dùng `assemblePersonaPromptStack`), hiện chữ dần. Máy chủ tự lấy câu hỏi và (ở chế độ Lần lượt) các ý trước **từ cơ sở dữ liệu**, không tin dữ liệu ứng dụng gửi lên → ứng dụng không thể bịa "ý của người dẫn khác".
3. **Tổng hợp** (`council-synthesis`): chạy khi các người dẫn đã xong (hoặc đã hết lượt thử).

Vì sao tách lệnh gọi thay vì một hàm chạy hết: dự án đang ở gói Supabase Free, mỗi lệnh chỉ được ~150 giây (`persona-model-tiers.json`: `wallClockMs 150000`, hiện chữ dần tối đa ~135 giây) [ĐÃ KIỂM]. Năm người dẫn lần lượt cộng Tổng hợp có thể vượt mức này (xem C.8). Tách lệnh còn cho phép "thử lại riêng một người dẫn".

### C.2 Chế độ SONG SONG

```
Ứng dụng                Máy chủ
   │── council-start ───► kiểm quyền, hạn mức, AN TOÀN (1 lần) ─► tạo vòng R
   │◄── mã vòng R ───────
   ├── guide-turn(R, A) ─► prompt của A + ngữ cảnh + câu hỏi ─► mô hình ─► chữ chạy dần
   ├── guide-turn(R, B) ─► prompt của B + …                              (cùng lúc)
   ├── guide-turn(R, C) ─► prompt của C + …                              (cùng lúc)
   │        (không ai thấy ý của ai)
   │── synthesis(R) ─────► đọc các ý đã lưu ─► mô hình ─► bản Tổng hợp
```

### C.3 Chế độ LẦN LƯỢT

```
council-start (như trên) ─► vòng R, thứ tự A → B → C
guide-turn(R, A): câu hỏi                         ─► ý của A (lưu)
guide-turn(R, B): câu hỏi + ý A                   ─► ý của B (lưu)
guide-turn(R, C): câu hỏi + ý A + ý B             ─► ý của C (lưu)
synthesis(R):     câu hỏi + ý A, B, C             ─► Tổng hợp
```
Máy chủ từ chối `guide-turn` của người sau khi người trước chưa xong (hoặc chưa được đánh dấu "bỏ qua").

### C.4 An toàn và khủng hoảng

- Kiểm khủng hoảng chạy **một lần ở bước mở vòng**, trước khi tách luồng, dùng lại `safetyRedirectFor` (hiện là so cụm từ, không tốn token). Nếu dính: **không gọi người dẫn nào**, ghi `safety_events`, trả thẻ hỗ trợ chỉ nêu **115** — giữ đúng hành vi hiện tại (`index.ts:394-404`).
- Mỗi **câu hỏi tiếp** là văn bản mới của người dùng nên cũng kiểm một lần ở bước mở vòng của câu đó.
- Mỗi luồng người dẫn vẫn qua bộ kiểm đầu ra sẵn có (`model-router.ts:320-343`, giữ lại ~21 ký tự cuối trước khi hiện). Nếu một người dẫn bị chặn đầu ra: chỉ ý đó được thay bằng câu an toàn; các người dẫn khác không bị ảnh hưởng.
- Điểm cần Owner quyết (mục cuối, câu 9): có thêm một bước phân loại an toàn bằng mô hình rẻ hay không. Bộ so cụm từ hiện chỉ nhìn câu hiện tại và có thể sót cách nói vòng. [GIẢ ĐỊNH về mức sót — chưa đo]

### C.5 Một người dẫn lỗi

- Mỗi người dẫn có trạng thái riêng trong vòng: `chờ / đang viết / xong / lỗi / bỏ qua`.
- Người dẫn lỗi **không** làm hỏng người khác. Giao diện cần hiện "chưa trả lời được" kèm nút thử lại riêng (thiết kế màn hình đi qua cổng thiết kế, tài liệu này không vẽ).
- Thử lại: tối đa 2 lần/người dẫn/vòng [đề xuất], **không trừ thêm hạn mức**, vẫn tính chi phí vào trần chi phí của vòng.
- Lần lượt: nếu người dẫn thứ k lỗi, người dùng chọn thử lại hoặc bỏ qua; người sau chỉ thấy các ý **đã xong**.
- Tổng hợp chạy khi còn ít nhất 2 ý; phải ghi rõ "X chưa tham gia vòng này". Dưới 2 ý: không Tổng hợp, không trừ hạn mức (hoàn lại).

### C.6 Hiện chữ dần theo từng người dẫn

- Tái dùng hợp đồng SSE của chat 1–1 (`docs/contracts/persona-chat-streaming.md`: sự kiện `meta / delta / done / error`, `done.text` là bản chính thức, nhịp giữ kết nối 15 giây). **[CHƯA KIỂM]** hợp đồng này đã deploy thật hay chưa — tài liệu ghi "chưa deploy" tại 25/11.
- Hiện tại chỉ bộ nối OpenRouter biết hiện chữ dần; bộ nối Anthropic gọi thẳng **chưa** có [ĐÃ KIỂM]. Nếu chọn gọi thẳng Anthropic thì phải bổ sung.
- Song song: ứng dụng mở N kết nối cùng lúc, mỗi người dẫn một khung chữ chạy riêng. Lần lượt: từng kết nối nối tiếp.

### C.7 Bước Tổng hợp

Đầu vào: câu hỏi + các ý đã xong (kèm id người dẫn). **Không** nạp tài liệu sách, **không** nạp prompt tính cách → prompt ngắn.
Luật khóa đề xuất cho Tổng hợp:
1. Chỉ dùng điều đã có trong các ý; không thêm lời khuyên mới, không bịa trích dẫn.
2. Ghi rõ ai nói gì bằng tên người dẫn.
3. **Giữ bất đồng**: nêu chỗ các người dẫn nhìn khác nhau, không ép về một kết luận.
4. Kết bằng 1–2 câu hỏi để người dùng tự cân nhắc (đúng tinh thần phản chiếu, nâng đỡ).
5. Nêu rõ người dẫn nào chưa tham gia.
Kiểm sau khi sinh: tên người dẫn xuất hiện phải thuộc danh sách của vòng; nếu sai → thử lại 1 lần, vẫn sai → hiện "chưa tổng hợp được" kèm nút thử lại. Các ý của người dẫn vẫn giữ nguyên.

### C.8 Câu hỏi tiếp, thứ tự, độ trễ, giới hạn

**Câu hỏi tiếp (mỗi vòng):** cùng một phiên (sửa lỗi "mỗi lượt một phiên mới"). Mỗi người dẫn giữ **luồng riêng**: prompt của mình → câu hỏi mở → ý của mình → "các người dẫn khác đã nói…" + câu hỏi tiếp → … Ba phương án cho ai trả lời câu hỏi tiếp:

| Phương án | Mô tả | Chất lượng | Chi phí |
|---|---|---|---|
| T1 | Cả Hội đồng trả lời mọi câu hỏi tiếp (như chế độ đã chọn) | Đầy đủ nhất | Cao nhất (bảng E tính theo T1) |
| T2 | Người dùng chọn hỏi cả Hội đồng hoặc hỏi riêng 1–2 người dẫn | Tự nhiên, đúng nhu cầu | Thấp hơn nhiều khi hỏi riêng |
| T3 | Máy tự chọn 1–2 người dẫn phù hợp nhất | Khó đoán, dễ sai ý người dùng | Thấp |

Khuyến nghị **T2**. Tổng hợp ở câu hỏi tiếp: chỉ chạy khi có từ 3 ý trở lên hoặc khi người dùng bấm yêu cầu.

**Thứ tự ở chế độ Lần lượt:** mặc định theo thứ tự người dùng sắp khi cấu hình Hội đồng; người nói cuối có nhiều ngữ cảnh nhất. Không để máy tự xáo (khó giải thích). Ở câu hỏi tiếp, giữ nguyên thứ tự.

**Độ trễ dự kiến** — [GIẢ ĐỊNH, chưa đo]: chữ đầu tiên sau 1–3 giây; một ý ~450 token mất 10–20 giây; Tổng hợp 8–15 giây.

| Chế độ | 3 người dẫn | 5 người dẫn | Ghi chú |
|---|---|---|---|
| Song song | ~20–35 giây đến khi có Tổng hợp | ~20–35 giây | Người dùng thấy chữ sau ~2 giây |
| Lần lượt | ~40–75 giây | ~60–115 giây | Mỗi lệnh gọi vẫn dưới trần 135 giây vì đã tách lệnh |

Người dẫn "sách" ở bậc `deep_knowledge` đang được phép chạy tới 300 giây ở chat 1–1 (`persona-model-tiers.json`) — với Hội đồng cần đặt trần thời gian riêng, ngắn hơn (đề xuất 60 giây/ý). [Cần Owner/kỹ thuật chốt]

**Giới hạn đồng thời:** tối đa 5 lệnh `guide-turn` cùng lúc cho một vòng, mỗi người dùng một vòng đang mở. Giới hạn tốc độ phía nhà cung cấp (số lệnh/phút của tài khoản OpenRouter/Anthropic): **[CHƯA KIỂM]** — phải xem trong bảng điều khiển tài khoản, tôi không đọc khóa hay tài khoản.

**Trần chi phí:** trần mặc định hiện là 0,02 USD **mỗi lệnh gọi** (`DEFAULT_COST_CAP_MICRO = 20_000`) [ĐÃ KIỂM]. Một ý của người dẫn "sách" trên Sonnet 5.5 khi chưa đệm tốn ~0,024 USD → **vượt trần**. Cần trần riêng cho từng loại lệnh của Hội đồng và một trần tổng cho cả vòng.

---

## D. Bộ nhớ đệm prompt (prompt caching)

### D.1 Tài liệu chính thức đã tra (ngày truy cập 07/12/2026)

| Nguồn | URL | Dùng cho |
|---|---|---|
| Anthropic — Prompt caching | https://platform.claude.com/docs/en/build-with-claude/prompt-caching | Luật đệm, ngưỡng, giá Claude (đọc được 100.000/155.000 ký tự đầu của trang) |
| OpenRouter — Prompt caching | https://openrouter.ai/docs/features/prompt-caching | Cách đệm khi đi qua OpenRouter, DeepSeek, giữ nhà cung cấp |
| DeepSeek — Context caching | https://api-docs.deepseek.com/guides/kv_cache | Đệm tự động của DeepSeek |

### D.2 Anthropic (Claude) — [ĐÃ KIỂM] theo trang chính thức

| Điểm | Nội dung |
|---|---|
| Cách bật | Gắn `cache_control: {"type":"ephemeral"}` vào một khối nội dung (điểm đệm), tối đa **4 điểm**; hoặc **đệm tự động**: đặt một `cache_control` ở cấp cao nhất của yêu cầu, hệ thống tự đặt điểm đệm ở khối cuối và dời dần khi hội thoại dài ra (không có trên Amazon Bedrock) |
| Ngưỡng tối thiểu | **512 token** cho Fable 5.2, Opus 5.5, Sonnet 5.5, Haiku 5.5 (và Fable 5.1/5, Opus 5, Mythos). Ngắn hơn thì không đệm và **không báo lỗi** |
| Thời hạn | Mặc định **5 phút**, mỗi lần dùng lại được gia hạn miễn phí; tùy chọn **1 giờ** (`"ttl":"1h"`). Tính từ lúc **bắt đầu** yêu cầu |
| Hệ số giá | Ghi đệm 5 phút = 1,25× giá vào; ghi đệm 1 giờ = 2×; đọc đệm = 0,1× (riêng **Sonnet 5.5, Opus 5.5 = 0,05×**; Fable 5.2 = 0,025×) |
| Thứ tự phần đầu | `tools` → `system` → `messages`; đệm tính đến hết khối có điểm đệm |
| Phải giống tuyệt đối | "Cache hits require 100 percent identical prompt segments" — lệch một ký tự là trượt từ chỗ đó trở đi |
| Gọi song song | "a cache entry only becomes available after the first response starts" — các lệnh gửi cùng lúc **không** hưởng đệm của nhau; muốn hưởng phải đợi lệnh đầu bắt đầu trả lời |
| Cô lập | Theo tổ chức (và theo workspace trên Claude API); **dùng chung giữa mọi người dùng của cùng ứng dụng** nếu phần đầu giống hệt |
| Tìm ngược | Mỗi điểm đệm chỉ dò tối đa 20 vị trí về trước |
| Thay đổi làm mất đệm | Đổi tham số suy luận/effort làm mất đệm phần `messages`; đổi công cụ làm mất hết |

Bảng giá Claude (USD cho 1 triệu token) — [ĐÃ KIỂM] cùng trang trên:

| Mô hình | Vào | Ghi đệm 5 phút | Ghi đệm 1 giờ | Đọc đệm | Ra |
|---|---|---|---|---|---|
| Fable 5.2 | 8 | 10 | 16 | 0,20 | 40 |
| Opus 5.5 | 4 | 5 | 8 | 0,20 | 20 |
| Sonnet 5.5 | 2 | 2,50 | 4 | 0,10 | 10 |
| Haiku 5.5 (prompt ≤100K token) | 0,10 | 0,125 | 0,20 | 0,01 | 0,50 |

Ghi chú: (a) tài liệu giá nội bộ ghi "nguồn mâu thuẫn 0,10 hay 0,20" cho đọc đệm Sonnet 5.5 — trang chính thức Anthropic ghi **0,10**. (b) Trang OpenRouter ghi chung "đọc = 0,1×" cho Claude, tức 0,20 với Sonnet 5.5 — **[CHƯA KIỂM]** giá đọc đệm thật khi đi qua OpenRouter; phải xem trang mô hình trên OpenRouter. (c) **[CHƯA KIỂM]** đệm prompt có dùng được cùng chế độ "không lưu dữ liệu" (ZDR) đang bật hay không, cả ở Anthropic lẫn OpenRouter. (d) Theo tài liệu kỹ năng API (bản lưu 03/11/2026): Fable 5.2 **đòi lưu dữ liệu 30 ngày**, không hợp với chính sách ZDR hiện tại; Sonnet 5.5/Opus 5.5 **không tắt được suy luận** và từ chối tham số nhiệt độ khác mặc định — tuyến `ai_council` đang đặt nhiệt độ 0,62, cần bỏ khi chuyển sang Claude (bộ nối Anthropic đã có ghi chú về việc này ở `anthropic.ts:15`, chưa kiểm hết đường chạy).

### D.3 OpenRouter và DeepSeek — [ĐÃ KIỂM] theo trang chính thức

| Điểm | OpenRouter | DeepSeek |
|---|---|---|
| Cách bật | Claude: chuyển tiếp `cache_control` (tự động hoặc điểm đệm, tối đa 4). DeepSeek: tự động | Tự động cho mọi người dùng, không cần sửa mã |
| Giá | Claude: ghi 1,25× / 2×, đọc 0,1×. DeepSeek: ghi = giá vào thường, đọc 0,1× | Trường `prompt_cache_hit_tokens` / `prompt_cache_miss_tokens` |
| Thời hạn | Theo hãng | "thường vài giờ đến vài ngày" |
| Bảo đảm | — | "best-effort", **không bảo đảm** trúng 100% |
| Khi nào có đệm | — | "Cache construction takes seconds"; ví dụ trong tài liệu: hai lệnh đầu đều trượt, lệnh thứ ba mới trúng. Không nói về gọi song song |
| Giữ nhà cung cấp | Tự ghi nhớ nhà cung cấp đã phục vụ lệnh có đệm và dẫn các lệnh sau về đó; hết sau 60 phút không dùng; nhóm mặc định theo "tin hệ thống đầu tiên + tin không-hệ-thống đầu tiên"; có thể truyền `session_id` | — |
| Báo cáo | `prompt_tokens_details.cached_tokens`, `cache_write_tokens`, `cache_discount`. Luồng bị hủy giữa chừng thường **không** được giảm giá | — |

Mã hiện tại đã có chỗ ghi `cachedInputTokens / cacheWriteTokens` vào biên nhận chi phí (`openrouter-billing.ts:29-30`, `model-router.ts:686-687`) [ĐÃ KIỂM] → đo tỉ lệ trúng đệm không cần thêm bảng mới.

### D.4 Sắp xếp prompt để đệm được nhiều nhất

Vấn đề: mỗi người dẫn có prompt hệ thống riêng → phần đầu khác nhau → không dùng chung đệm giữa các người dẫn. Có hai cách xếp:

**Cách 1 — Riêng trước, chung sau (đệm theo từng người dẫn)**
```
system:  [luật chung Hội đồng + an toàn + khuôn trả lời]   ← giống nhau mọi người dẫn
         [prompt tính cách của người dẫn X]
         [tài liệu tri thức của X, nếu có]                 ◄ ĐIỂM ĐỆM 1 (không chứa dữ liệu người dùng)
messages:[ngữ cảnh + ghi nhớ của người dùng] [câu hỏi] [các ý trước, nếu Lần lượt]
         … các vòng sau nối thêm vào cuối …               ◄ ĐIỂM ĐỆM 2 (đệm tự động, dời dần)
```
**Cách 2 — Chung trước, riêng sau (đệm khối chung của một Hội đồng)**
```
system:  [luật chung Hội đồng + an toàn]
messages:[ngữ cảnh người dùng] [câu hỏi] [các ý trước]     ◄ ĐIỂM ĐỆM
         [bạn là người dẫn X: tính cách + tài liệu]         ← không bao giờ được đệm
```

| Tiêu chí | Cách 1 (riêng trước) | Cách 2 (chung trước) |
|---|---|---|
| Phần được đệm | Tính cách + tài liệu: ~2.000 token (thường) đến ~9.000 token (có sách) [GIẢ ĐỊNH] | Luật + ngữ cảnh + câu hỏi: ~1.250 token [GIẢ ĐỊNH] |
| Ai dùng chung đệm | **Mọi người dùng, mọi Hội đồng** có người dẫn X trong thời hạn đệm | Chỉ các người dẫn trong **cùng một** Hội đồng |
| Chế độ Song song | Không cần đợi nhau (mỗi người dẫn một phần đầu khác) | Gửi cùng lúc thì **không ai trúng đệm**; muốn trúng phải gọi 1 lệnh "làm ấm" trước → chậm thêm 1–3 giây |
| Chế độ Lần lượt | Phần "các ý trước" nằm sau điểm đệm 1, trả giá thường (ngắn) | Phần đầu dài dần, mỗi bước ghi đệm thêm (1,25×) rồi bước sau đọc |
| Chất lượng nhập vai | Tốt: tính cách nằm ở `system`, đúng chỗ mô hình coi trọng nhất | Rủi ro: tính cách bị đẩy xuống cuối, sau cả nội dung người dùng → dễ nhạt vai |
| Tiền tiết kiệm | Lớn, nhất là người dẫn có sách | Nhỏ: phần chung chỉ ~1.250 token, lại phải trả phí ghi đệm mỗi Hội đồng |

**Khuyến nghị: Cách 1.** Nó vừa giữ chất lượng (mục tiêu số một) vừa tiết kiệm nhiều hơn, và **không cần "làm ấm"**: ở chế độ Song song các lệnh gửi cùng lúc ngay, không thêm độ trễ. Đệm đến từ các Hội đồng trước đó (của bất kỳ ai) có cùng người dẫn.

Điều kiện để Cách 1 thật sự trúng đệm:
- Khối trước điểm đệm 1 phải **giống từng ký tự**: không chèn tên người dùng, giờ, ngôn ngữ, mã phiên. Hiện `assemblePersonaPromptStack` đặt `[Allowed User Context]` (có `language=`, `selectedPersona=`) **trước** `[Output Contract]` (`persona-prompt-assembler.ts:337-366`) [ĐÃ KIỂM] → phải chuyển phần ngữ cảnh người dùng ra **sau** điểm đệm (vào tin nhắn người dùng). Mỗi ngôn ngữ (vi/en) là một bản đệm riêng — chấp nhận được.
- Mỗi lần Admin phát hành phiên bản prompt mới thì đệm cũ mất một lần (bình thường).
- Thứ tự khóa trong JSON, khoảng trắng phải ổn định.

**Thời hạn 5 phút hay 1 giờ** (cho điểm đệm 1): ghi 1 giờ đắt hơn (2× so với 1,25×) nhưng sống lâu hơn. Với Sonnet 5.5, đệm 1 giờ có lợi khi một người dẫn được dùng từ khoảng **3 lần trở lên mỗi giờ** nhưng thưa hơn 5 phút/lần; lúc đông (liên tục dưới 5 phút/lần) thì 5 phút rẻ hơn vì được gia hạn miễn phí. Lúc mới ra mắt, lượng dùng thấp → nhiều lượt sẽ là "đệm nguội" (trả phí ghi mà ít người đọc). Đề xuất: để Admin chọn 5 phút / 1 giờ / tắt theo từng nhóm người dẫn, bắt đầu bằng **5 phút**, đo tỉ lệ trúng 2 tuần rồi quyết.

**Trong một Hội đồng (câu hỏi tiếp):** điểm đệm 2 (đệm tự động) làm cho ở vòng sau, toàn bộ luồng cũ của người dẫn đó được đọc giá rẻ, chỉ phần mới trả giá ghi. Đệm còn hiệu lực nếu người dùng hỏi tiếp trong 5 phút kể từ lệnh trước; đọc chậm hơn 5 phút thì vòng đó trả giá ghi lại (vẫn đúng, chỉ đắt hơn). Có thể dùng 1 giờ cho điểm đệm 2 nếu số đo cho thấy người dùng thường nghỉ lâu giữa các câu.

**Nếu chạy DeepSeek (qua OpenRouter):** không có gì để bật; cùng cách xếp "phần ổn định lên đầu" vẫn là điều kiện để đệm tự động trúng. Nên truyền `session_id` theo vòng để OpenRouter giữ cùng nhà cung cấp. Đệm DeepSeek là "cố gắng tối đa" nên **không** đưa vào cam kết giá.

---

## E. Bảng chi phí (ước tính)

### E.1 Giả định — tất cả là [GIẢ ĐỊNH], chưa đo thật

| Khối | Token |
|---|---|
| Luật chung Hội đồng + an toàn + khuôn trả lời | 700 |
| Prompt tính cách một người dẫn | 1.300 |
| Tài liệu tri thức (chỉ người dẫn "sách"; bản thật dài 16.000–28.000 ký tự) | 7.000 |
| Ngữ cảnh + ghi nhớ người dùng + câu hỏi mở | 550 |
| Một ý ở lượt mở: 450 token hiển thị + 150 token suy luận | 600 ra |
| Một ý ở câu hỏi tiếp: 300 + 100 suy luận | 400 ra |
| Tổng hợp (chỉ ở lượt mở): vào = 500 + 550 + N×450; ra 500 | — |
| Câu hỏi tiếp | 100 |

- Thành phần Hội đồng: 3 người dẫn = 2 thường + 1 sách; 5 người dẫn = 3 thường + 2 sách.
- Câu hỏi tiếp tính theo phương án đắt nhất **T1** (cả Hội đồng trả lời cả 4 câu, không Tổng hợp lại).
- "Đệm nguội" = Hội đồng đầu tiên trong thời hạn đệm (phải trả phí ghi). "Đệm ấm" = phần riêng của người dẫn đã có sẵn trong đệm.
- Kiểu cũ "một prompt đóng vai": 3.700 vào + 1.000 ra (3 người dẫn), 3.900 + 1.500 (5 người dẫn); câu hỏi tiếp 5.000–6.000 vào. **Lưu ý: kiểu cũ không nạp tính cách và sách** nên rẻ hơn một phần vì chất lượng thấp hơn — so sánh không ngang bằng.
- Giá Sonnet 5.5: bảng D.2 (chính thức, gọi thẳng Anthropic). Giá DeepSeek V4.1 Flash qua OpenRouter: 0,0505 vào / 0,48 ra USD mỗi triệu token (số đo ngày 04/12 trong tài liệu nội bộ; **hôm nay chưa tra lại**), đọc đệm 0,1× theo trang OpenRouter.
- Quy đổi: 1 USD = 26.000đ × 1,10 phí mua token = 28.600đ (theo `docs/NIL_MODEL_PRICING_2026-12-05.vi.md`). Nếu gọi thẳng Anthropic thì không có 5,5% phí OpenRouter — số đồng sẽ thấp hơn đôi chút.

### E.2 Claude Sonnet 5.5

| Hội đồng | Chế độ | Lượt mở — không đệm | Lượt mở — đệm nguội | Lượt mở — đệm ấm | Mở + 4 câu hỏi tiếp — không đệm | …đệm nguội | …đệm ấm |
|---|---|---|---|---|---|---|---|
| 3 người dẫn | Song song | 0,057 USD ≈ 1.630đ | 0,064 ≈ 1.840đ | 0,033 ≈ 950đ | 0,303 ≈ 8.660đ | 0,138 ≈ 3.940đ | 0,107 ≈ 3.050đ |
| 3 người dẫn | Lần lượt | 0,060 ≈ 1.710đ | 0,068 ≈ 1.940đ | 0,037 ≈ 1.050đ | 0,313 ≈ 8.940đ | 0,147 ≈ 4.200đ | 0,116 ≈ 3.310đ |
| 5 người dẫn | Song song | 0,095 ≈ 2.720đ | 0,108 ≈ 3.100đ | 0,051 ≈ 1.460đ | 0,595 ≈ 17.020đ | 0,246 ≈ 7.040đ | 0,188 ≈ 5.390đ |
| 5 người dẫn | Lần lượt | 0,104 ≈ 2.980đ | 0,120 ≈ 3.420đ | 0,062 ≈ 1.780đ | 0,628 ≈ 17.960đ | 0,277 ≈ 7.910đ | 0,219 ≈ 6.260đ |
| Kiểu cũ, 3 người dẫn | 1 prompt | 0,017 ≈ 500đ | — | — | 0,097 ≈ 2.790đ | — | — |
| Kiểu cũ, 5 người dẫn | 1 prompt | 0,023 ≈ 650đ | — | — | 0,131 ≈ 3.740đ | — | — |

### E.3 DeepSeek V4.1 Flash qua OpenRouter (tuyến mặc định hiện nay)

| Hội đồng | Chế độ | Lượt mở | Mở + 4 câu hỏi tiếp — không đệm | …có đệm (nếu trúng) |
|---|---|---|---|---|
| 3 người dẫn | Song song | 0,0020 USD ≈ 56đ | 0,0093 ≈ 265đ | ~0,0045–0,0051 ≈ 130–145đ |
| 3 người dẫn | Lần lượt | 0,0020 ≈ 58đ | 0,0095 ≈ 272đ | ~0,0047–0,0053 ≈ 133–150đ |
| 5 người dẫn | Song song | 0,0032 ≈ 92đ | 0,0176 ≈ 505đ | ~0,0077–0,0088 ≈ 220–251đ |
| 5 người dẫn | Lần lượt | 0,0034 ≈ 98đ | 0,0185 ≈ 529đ | ~0,0083–0,0094 ≈ 238–269đ |
| Kiểu cũ, 3 / 5 người dẫn | 1 prompt | 19đ / 26đ | 103đ / 143đ | — |

### E.4 Đọc bảng thế nào

1. **Đệm quan trọng nhất ở câu hỏi tiếp**: không đệm thì mỗi vòng mọi người dẫn đọc lại toàn bộ (kể cả sách) → chi phí gấp ~2,5–3 lần so với có đệm.
2. Lần lượt đắt hơn Song song khoảng 5–15% (người sau đọc thêm ý người trước) — khác biệt chính là **thời gian chờ**, không phải tiền.
3. Người dẫn "sách" là nguồn tốn nhất khi chưa đệm (7.000 token mỗi lần). Hội đồng toàn người dẫn thường rẻ hơn nhiều.
4. Phương án câu hỏi tiếp **T2** (hỏi riêng 1–2 người dẫn) có thể giảm phần "4 câu hỏi tiếp" xuống còn khoảng một phần ba đến một nửa. [GIẢ ĐỊNH]
5. So với giá Nil đang đề xuất (Hội đồng: sàn 15 Nil, giữ 57 Nil ≈ 1.140đ): **không đủ** cho Sonnet 5.5 theo kiến trúc mới, kể cả khi đệm ấm. Bảng giá Nil cần tính lại sau khi có số đo thật.

### E.5 Phân tầng mô hình (dùng mô hình rẻ ở chỗ không ảnh hưởng vai)

| Bước | Đề xuất | Ảnh hưởng chất lượng |
|---|---|---|
| Ý của người dẫn | Mô hình mạnh (Sonnet 5.5 hoặc tuyến Owner chọn). **Không hạ** | — |
| Kiểm an toàn | Giữ bộ so cụm từ (0 token); tùy chọn thêm Haiku 5.5: ~800 vào + 50 ra ≈ 0,0001 USD ≈ 3đ/vòng [GIẢ ĐỊNH] | Tăng an toàn, thêm ~0,5–1 giây trước khi bắt đầu |
| Tổng hợp | Cùng mô hình với người dẫn (khuyến nghị). Phương án rẻ: Haiku 5.5, tiết kiệm ~0,009 USD ≈ 250đ/vòng với 5 người dẫn | **Có đánh đổi**: Tổng hợp là phần người dùng đọc kỹ nhất; mô hình nhỏ dễ gộp sai ý hoặc làm mất bất đồng. Owner quyết (câu 5) |
| Cập nhật Sổ ghi nhớ (mục F) | Mô hình rẻ, chạy nền | Không ảnh hưởng câu trả lời trực tiếp |

Lưu ý: bộ đệm tách theo mô hình — dùng hai mô hình cho cùng một phần đầu sẽ không dùng chung đệm (không vấn đề ở đây vì Tổng hợp có prompt khác).

---

## F. "Ngày càng hiểu người dùng" và vai trò Admin

### F.1 Ba phương án trí nhớ

| | P1 — Chỉ ngữ cảnh trong phiên | P2 — Sổ ghi nhớ có cấu trúc (khuyến nghị) | P3 — Tìm lại hội thoại cũ (RAG) |
|---|---|---|---|
| Mô tả | Giữ như hiện nay: biệt danh, mục tiêu, giọng điệu, lịch sử ngắn | Một bản tóm tắt ngắn về điều người dùng **tự nói**, lưu riêng, đưa vào mọi người dẫn | Lưu và tìm theo nghĩa toàn bộ hội thoại cũ, chèn đoạn liên quan |
| Cảm giác "được hiểu" | Thấp, mỗi phiên bắt đầu lại | Khá cao, ổn định | Cao nhất nhưng khó đoán |
| Rủi ro riêng tư | Thấp | Vừa, kiểm soát được | Cao (nội dung thô, khó cho xem/sửa, dễ lộ điều nhạy cảm) |
| Chi phí | 0 | Nhỏ | Lớn hơn (lưu trữ, tìm kiếm, token) |
| Độ khó | Không | Vừa | Lớn |

### F.2 Chi tiết phương án khuyến nghị P2 — Sổ ghi nhớ

- **Đồng ý rõ ràng**: mặc định TẮT. Người dùng bật trong ứng dụng sau khi đọc giải thích ngắn; tắt bất cứ lúc nào; tắt là ngừng dùng và có lựa chọn xóa.
- **Nội dung được ghi** (tối đa ~12 mục, ~1.200 ký tự → khoảng 400 token [GIẢ ĐỊNH]): chủ đề đang quan tâm; giá trị, điều người dùng coi trọng; hoàn cảnh do **chính họ** nêu (ví dụ "đang đổi việc"); cách muốn được trò chuyện.
- **Không ghi**: chi tiết sức khỏe tâm thần, chẩn đoán, thuốc; nội dung khủng hoảng; danh tính người thứ ba (tên, quan hệ cụ thể có thể nhận ra); tôn giáo, chính trị, xu hướng tính dục, tài chính chi tiết; bất cứ điều gì do mô hình **suy đoán**. Vòng nào bị gắn cờ an toàn thì **không** đưa vào tóm tắt.
- **Xem / sửa / xóa**: người dùng thấy đúng từng mục máy đang nhớ, sửa hoặc xóa từng mục hoặc xóa hết. Xóa tài khoản xóa theo.
- **Hết hạn**: mỗi mục có hạn (đề xuất 90 ngày), được gia hạn khi chủ đề xuất hiện lại; quá hạn tự xóa.
- **Cách cập nhật**: việc chạy nền **sau khi phiên kết thúc** (đóng phòng hoặc không hoạt động ~30 phút), không chạy sau từng tin nhắn. Đầu vào: bản ghi nhớ cũ + phiên vừa xong; đầu ra: bản ghi nhớ mới dạng danh sách có khuôn cố định, qua một lớp lọc từ nhạy cảm trước khi lưu. Chi phí một lần cập nhật bằng mô hình rẻ: ~2.500 token vào + 300 ra ≈ 0,0004 USD ≈ 11đ với Haiku 5.5 [GIẢ ĐỊNH].
- **Cách đưa vào prompt**: nằm trong khối "ngữ cảnh người dùng" ở tin nhắn đầu của mỗi luồng người dẫn, **sau điểm đệm 1** (để không phá đệm theo người dẫn), giống hệt nhau cho mọi người dẫn trong vòng. Vì chỉ nạp ở đầu phiên và không đổi giữa phiên, các câu hỏi tiếp vẫn trúng đệm. Thêm ~400 token × số người dẫn mỗi vòng ≈ +0,004 USD cho 5 người dẫn trên Sonnet 5.5 khi không đệm.
- **Câu dặn người dẫn**: dùng ghi nhớ để hiểu bối cảnh, không nhắc lại lộ liễu, không coi là sự thật chắc chắn, người dùng nói khác thì theo người dùng.

### F.3 Vòng cải tiến của Admin (không đọc nội dung thô)

Phần lớn nền đã có trong mã [ĐÃ KIỂM các bảng tồn tại qua tên migration]: `prompt_versions`, bộ đánh giá `ai_eval_sets / ai_eval_cases / ai_eval_runs / ai_eval_results` kèm cổng phát hành, `ai_feedback` (chỉ loại cố định và mã, **không** trích đoạn, hết hạn 30 ngày), `model_campaigns` (thử A/B), `ai_context_configs`, vết chạy `ai_trace_*` có chế độ che dữ liệu.

Đề xuất bổ sung cho Hội đồng:
1. **Báo cáo và đánh giá theo từng ý**: người dùng chấm hữu ích/không và chọn lý do cố định (lạc đề, chung chung, sai vai, quá dài, thiếu tôn trọng…) cho từng người dẫn và cho bản Tổng hợp. Chỉ lưu mã người dẫn, mã phiên bản prompt, mô hình, chế độ, loại lý do.
2. **Phiên bản prompt** cho ba tính năng mới: `ai_council_guide` (luật chung), `ai_council_synthesis`, `user_memory_summarizer`; prompt tính cách dùng lại của chat 1–1.
3. **Bộ câu hỏi thử cố định** cho Hội đồng (do đội soạn, không lấy từ người dùng thật): kiểm nhập vai khác biệt, giữ bất đồng, không bịa, xử lý khủng hoảng, độ dài. Phải đạt mới được phát hành prompt/mô hình mới.
4. **Thử A/B** qua `model_campaigns`: so mô hình, độ dài, thời hạn đệm; đọc kết quả bằng số gộp (tỉ lệ hữu ích, tỉ lệ thử lại, chi phí, độ trễ, tỉ lệ trúng đệm).
5. **Quy tắc riêng tư cho Admin**: chỉ xem số gộp, ẩn nhóm dưới ngưỡng tối thiểu (đề xuất 20 phiên) để không lần ra cá nhân; không có màn đọc hội thoại; chế độ vết đầy đủ chỉ dùng với tài khoản thử nội bộ.
6. **Nhật ký thay đổi**: ai đổi gì, khi nào, phiên bản trước/sau, cho mọi cấu hình Hội đồng và Sổ ghi nhớ.
7. **Tri thức do Admin quản lý**: tài liệu tri thức theo người dẫn có phiên bản; trước khi phát hành phải qua `nilaza-content-review`; phát hành mới làm mất đệm của người dẫn đó một lần.

### F.4 Rủi ro riêng tư và pháp lý (gợi ý, KHÔNG phải tư vấn pháp lý — tôi chưa tra văn bản luật hôm nay)

| Khung | Điểm cần lưu ý | Trạng thái |
|---|---|---|
| GDPR (EU) | Đồng ý rõ ràng cho ghi nhớ; quyền xem, sửa, xóa; tối thiểu hóa; dữ liệu loại đặc biệt (sức khỏe, niềm tin tôn giáo) cần cơ sở riêng — ứng dụng phản chiếu/tâm linh dễ chạm loại này | [CHƯA KIỂM] |
| Việt Nam: Nghị định 13/2023/NĐ-CP và Luật Bảo vệ dữ liệu cá nhân | Đồng ý cho từng mục đích; dữ liệu nhạy cảm; hồ sơ đánh giá tác động khi **chuyển dữ liệu ra nước ngoài** (gửi sang nhà cung cấp mô hình) | [CHƯA KIỂM] — cần luật sư |
| Google Play | Khai mục An toàn dữ liệu đúng với việc lưu ghi nhớ; cho xóa tài khoản và dữ liệu; chính sách nội dung do AI tạo (có nút báo cáo trong ứng dụng) | [CHƯA KIỂM] |
| Apple App Store | Nêu rõ và xin phép khi chia sẻ dữ liệu cá nhân cho AI bên thứ ba | [CHƯA KIỂM] — làm sau cùng iOS |

Rủi ro kỹ thuật riêng: (a) nội dung người dùng có thể chứa câu "ra lệnh" cho mô hình; khi nó lọt vào ghi nhớ sẽ tác động mọi phiên sau → khuôn cố định + lọc + coi ghi nhớ là dữ liệu, không phải chỉ dẫn; (b) ghi nhớ sai làm người dùng thấy bị "đóng khung" → luôn cho xem và sửa.

### F.5 Thay đổi Admin đề xuất (mô tả chức năng; giao diện phải qua cổng thiết kế)

- Cấu hình Hội đồng: bật/tắt từng chế độ; số người dẫn tối đa (≤5); phương án câu hỏi tiếp; số lần thử lại; trần thời gian mỗi ý; trần chi phí theo lệnh và theo vòng; mô hình cho ý người dẫn / Tổng hợp / an toàn.
- Cấu hình đệm: tắt / 5 phút / 1 giờ theo nhóm người dẫn; bảng số trúng đệm theo người dẫn và theo ngày.
- Cấu hình Sổ ghi nhớ: bật/tắt toàn cục; số mục và độ dài tối đa; thời hạn; danh mục cấm; mô hình tóm tắt; số người đang bật (số gộp).
- Bộ thử Hội đồng và cổng phát hành; thử A/B; hộp phản hồi theo loại lý do; nhật ký thay đổi.

---

## G. Danh sách thay đổi, lô giao, rủi ro

### G.1 Việc cần làm

| # | Việc | Nơi | Cỡ | Cần Owner duyệt riêng |
|---|---|---|---|---|
| 1 | Đọc tuyến mô hình đang hiệu lực của `ai_council` | DB (chỉ đọc) | nhỏ | Có — đọc dữ liệu |
| 2 | Bảng trạng thái vòng: vòng, lượt của từng người dẫn, bản Tổng hợp (bổ sung, không sửa bảng cũ) | DB | vừa | Có — migration |
| 3 | Hàm `council-start`: Premium, hạn mức, an toàn, tối đa 5, chế độ, thứ tự; cùng một phiên cho câu hỏi tiếp | Backend | vừa | Có — deploy |
| 4 | Hàm `council-guide-turn`: prompt riêng, hiện chữ dần, thử lại, kiểm thứ tự | Backend | lớn | Có — deploy |
| 5 | Hàm `council-synthesis` + kiểm quy tên | Backend | vừa | Có — deploy |
| 6 | Sắp lại bộ ghép prompt: ngữ cảnh người dùng ra sau điểm đệm; thêm `cache_control` (Anthropic/OpenRouter), `session_id`; hiện chữ dần cho bộ nối Anthropic nếu gọi thẳng | Backend dùng chung | vừa | Có — deploy; bật nhà cung cấp Anthropic là đổi cài đặt |
| 7 | Tuyến mô hình và trần chi phí mới cho 3 loại lệnh; công tắc tính năng | Cấu hình + DB | nhỏ | Có — cài đặt |
| 8 | Phiên bản prompt + bộ câu hỏi thử cho Hội đồng | Admin/DB | vừa | Có — dữ liệu cấu hình; nội dung qua `nilaza-content-review` |
| 9 | Ứng dụng: chọn chế độ, tới 5 người dẫn, khung chữ chạy theo người dẫn, thử lại, Tổng hợp, câu hỏi tiếp | Mobile | lớn | Có — **cổng thiết kế + bảng khách hàng giả định** trước khi viết mã |
| 10 | Sổ ghi nhớ: bảng, việc chạy nền, lọc nhạy cảm, màn xem/sửa/xóa, đồng ý | DB + Backend + Mobile | lớn | Có — migration, deploy, cổng thiết kế, rà pháp lý |
| 11 | Admin: cấu hình Hội đồng, đệm, ghi nhớ, số gộp | Admin | vừa–lớn | Có — cổng thiết kế; mỗi push `main` tự deploy Admin staging |
| 12 | Tính lại giá Nil của Hội đồng từ số đo thật | Tài liệu giá | nhỏ | Owner quyết giá |

### G.2 Thứ tự lô đề xuất

| Lô | Nội dung | Kết quả |
|---|---|---|
| 0 | Việc 1 + chốt các câu hỏi Owner bên dưới | Biết đang chạy gì, chọn nhà cung cấp |
| 1 | Việc 2, 3, 4, 5, 7 sau công tắc **tắt**; hàm `ai-council` cũ giữ nguyên | Kiến trúc mới chạy được với tài khoản thử |
| 2 | Việc 6 + đo thật token, độ trễ, tỉ lệ trúng đệm bằng bộ câu hỏi thử (cần Owner duyệt vì gọi mô hình thật tốn tiền) | Thay bảng E bằng số đo; việc 12 |
| 3 | Việc 9 (sau khi prototype được duyệt) + việc 8 | Người dùng Premium dùng được |
| 4 | Việc 11 phần Hội đồng và đệm | Admin tự chỉnh |
| 5 | Việc 10 + phần Admin của ghi nhớ | "Ngày càng hiểu" |

### G.3 Rủi ro và đường lui

| Rủi ro | Giảm thiểu | Đường lui |
|---|---|---|
| Chi phí vượt dự tính (5 người dẫn, sách, không trúng đệm) | Trần chi phí theo vòng; đo ở lô 2 trước khi mở; phương án T2 | Tắt công tắc → quay về hàm cũ |
| Đệm không trúng (lượng dùng thấp, ZDR không hỗ trợ, đi qua OpenRouter đổi nhà cung cấp) | Đo `cached_tokens`; `session_id`; không đưa đệm vào giá cam kết | Tắt đệm trong cấu hình, hành vi không đổi |
| Chạm giới hạn tốc độ nhà cung cấp khi 5 lệnh cùng lúc | Giới hạn đồng thời; thử lại có giãn cách | Hạ trần người dẫn song song |
| Lần lượt quá chậm | Hiện chữ dần; trần 60 giây/ý; cho bỏ qua | Admin tắt riêng chế độ Lần lượt |
| Tổng hợp gộp sai hoặc bịa | Luật khóa + kiểm tên + bộ câu hỏi thử | Ẩn Tổng hợp, vẫn hiện các ý |
| Ghi nhớ lưu điều nhạy cảm | Mặc định tắt, khuôn cố định, lọc, hết hạn, xem/sửa/xóa | Tắt toàn cục + xóa bảng ghi nhớ |
| Migration | Chỉ thêm bảng/cột mới, không sửa bảng cũ | Bỏ dùng bảng mới; dữ liệu cũ nguyên vẹn |

### G.4 Những điều CHƯA kiểm chứng

1. Mô hình và nhà cung cấp đang hiệu lực của Hội đồng trong cơ sở dữ liệu.
2. Mọi con số token, độ trễ, tỉ lệ trúng đệm trong tài liệu (đều là giả định; chưa gọi mô hình).
3. Giá DeepSeek hôm nay; giá đọc đệm Claude khi đi qua OpenRouter; đệm có chạy cùng chế độ không-lưu-dữ-liệu (ZDR) hay không.
4. Giới hạn tốc độ tài khoản OpenRouter/Anthropic.
5. Hợp đồng hiện chữ dần của chat 1–1 đã deploy và ổn định trên máy thật chưa.
6. 55.000 ký tự cuối của trang Anthropic về đệm chưa đọc (phần đã đọc đủ cho các điểm nêu trên).
7. Các điểm pháp lý ở F.4.
8. Chi tiết từng màn Admin AI Studio (chỉ xác nhận tệp tồn tại).

---

## Câu hỏi cần Owner quyết

1. **Nhà cung cấp và mô hình cho ý của người dẫn?** Khuyến nghị: Claude Sonnet 5.5, gọi **thẳng Anthropic** (giá đọc đệm rõ ràng 0,10 USD/triệu token, không mất 5,5% phí, kiểm soát đệm chắc hơn); giữ DeepSeek qua OpenRouter làm tuyến dự phòng. Cần Owner duyệt bật nhà cung cấp và đặt khóa (Owner tự nhập).
2. **Cho phép đọc tuyến mô hình đang hiệu lực** (một truy vấn chỉ-đọc hoặc Owner mở Admin chụp lại)? Khuyến nghị: có, làm ngay ở lô 0.
3. **Câu hỏi tiếp do ai trả lời?** Khuyến nghị: T2 — người dùng chọn hỏi cả Hội đồng hoặc hỏi riêng 1–2 người dẫn; giữ 4 câu hỏi tiếp.
4. **Thứ tự ở chế độ Lần lượt?** Khuyến nghị: theo thứ tự người dùng sắp, cố định trong cả phiên.
5. **Tổng hợp dùng mô hình nào?** Khuyến nghị: cùng mô hình với người dẫn (chất lượng trước); xét mô hình rẻ sau khi có bộ câu hỏi thử chứng minh không giảm chất lượng.
6. **Xếp prompt theo Cách 1** (riêng trước, đệm theo người dẫn, không "làm ấm")? Khuyến nghị: có; thời hạn đệm bắt đầu 5 phút, đo 2 tuần rồi xét 1 giờ.
7. **Người dẫn "sách" trong Hội đồng có nạp đủ tài liệu tri thức (~7.000 token) không?** Khuyến nghị: có, vì đây là thứ làm người dẫn khác biệt và đệm xử lý được phần lớn chi phí; đặt trần 60 giây/ý.
8. **Trí nhớ người dùng?** Khuyến nghị: P2 — Sổ ghi nhớ tự bật, xem/sửa/xóa, hết hạn 90 ngày; làm ở lô cuối, sau khi có ý kiến pháp lý.
9. **Có thêm bước phân loại an toàn bằng mô hình rẻ trước khi tách luồng không** (ngoài bộ so cụm từ hiện có)? Khuyến nghị: có, ~3đ/vòng, vì một câu hỏi rủi ro lọt qua sẽ được 5 người dẫn cùng trả lời.
10. **Giá Nil của Hội đồng**: đồng ý tính lại sau lô 2 (khi có số đo thật) thay cho mức giữ 57 Nil hiện đề xuất? Khuyến nghị: có; chưa mở bán Hội đồng mới trước khi tính lại.
