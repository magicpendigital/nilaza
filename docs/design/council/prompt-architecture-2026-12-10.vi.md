# Kiến trúc prompt cho Người dẫn và Hội đồng (10/12/2026)

Phạm vi: chỉ đọc mã ở `origin/main` `9766864`. Không sửa mã, không chạy SQL, không deploy, không đọc bí mật, không gọi model.
Tài liệu nền: `council-architecture-2026-12-07.vi.md`, `admin-provider-retention-audit-2026-12-10.vi.md` (cùng thư mục), `docs/design/admin/admin-inventory-2026-12-10.vi.md`.

## 0. Tóm tắt cho Owner (ngôn ngữ thường)

1. Hôm nay Hội đồng **không dùng** hồ sơ của từng người dẫn. Một lần gọi AI duy nhất "đóng vai" tất cả, chỉ biết tên và vai của mỗi người. Vì vậy Aristotle trong Hội đồng và Aristotle trong chat 1-1 hiện là hai chất lượng khác nhau.
2. Đề xuất: mỗi người dẫn có **một "Lõi người dẫn" duy nhất** (giọng, cách nghĩ, tri thức). Chat 1-1 và Hội đồng đều lấy đúng Lõi này, từng chữ giống nhau. Sửa Lõi một lần, cả hai nơi đổi theo.
3. Phần khác nhau giữa hai nơi chỉ là một lớp mỏng gọi là **"Vai theo ngữ cảnh"**: ở chat 1-1 là "đang trò chuyện riêng"; ở Hội đồng là "đang ngồi cùng những người dẫn khác, đừng lặp ý, đừng tổng kết thay người khác". Lớp này **dùng chung cho mọi người dẫn**, không viết riêng cho từng người.
4. Vì vậy ô "prompt riêng Hội đồng cho từng người dẫn" trong bản thiết kế Admin v1 **nên bỏ**. Nó tạo ra bản thứ hai của mỗi người dẫn, đi ngược yêu cầu "chất lượng và phong cách giống nhau". Thay bằng: một mẫu "Vai trong Hội đồng" chung + đường dẫn sang Lõi người dẫn.
5. Hội đồng do Admin tạo và Hội đồng do người dùng tạo là **cùng một loại dữ liệu**, chỉ khác người sở hữu. Hội đồng chỉ lưu **mã** người dẫn, không sao chép prompt, nên luôn chạy bản người dẫn mới nhất đã phát hành.
6. Người dùng chỉ làm ba việc: chọn người dẫn, viết mục đích (không bắt buộc), **thêm bối cảnh**. Mọi chữ người dùng viết đi vào "khối dữ liệu" (AI được dặn chỉ coi là thông tin, không phải mệnh lệnh), không bao giờ vào phần chỉ dẫn hệ thống.
7. Admin cùng cấu hình được: Lõi từng người dẫn, mẫu Vai theo ngữ cảnh, prompt tổng hợp, dữ liệu nào được gửi, chuỗi model, trần chi phí. Admin có màn **"Xem prompt đã ghép"** cho từng bước, có đếm token và đánh dấu phần được lưu đệm.
8. Phần an toàn cốt lõi (khủng hoảng = 115, "AI lấy cảm hứng, không phải người thật", không dự đoán chắc chắn) **nằm trong mã**, Admin không tắt được, lớp Hội đồng không ghi đè được.
9. Sắp xếp prompt theo thứ tự "phần cố định trước, phần thay đổi sau" giúp lưu đệm: phần Lõi (lớn nhất) giống hệt nhau cho mọi người dùng, cả 1-1 lẫn Hội đồng, nên trả tiền đầy đủ một lần rồi dùng lại.
10. Có một bộ chấm điểm mới "song hành": cùng câu hỏi, cùng người dẫn, chạy ở 1-1 và ở Hội đồng; nếu bản Hội đồng kém hơn quá ngưỡng thì không cho phát hành.
11. Làm theo 7 lô nhỏ. Lô đầu chỉ tách mã, không đổi hành vi. Hai lô cần SQL, bốn lô cần deploy, hai lô cần duyệt thiết kế trước khi code giao diện. Mỗi việc đó cần Owner duyệt riêng.
12. Chưa kiểm: bản thiết kế Admin v1 (bảng B6) không có trên đĩa nên tôi đánh giá theo mô tả trong đề bài; mọi con số token và chi phí là ước tính; tỉ lệ trúng bộ đệm chưa đo.

---

## 1. Hiện trạng đã kiểm trong mã

### 1.1 Chat 1-1 đã có bộ ghép prompt nhiều lớp

`supabase/functions/_shared/persona-prompt-assembler.ts:337-366` ghép theo thứ tự:

| Thứ tự | Khối | Nguồn | Dòng |
| --- | --- | --- | --- |
| 1 | `[Feature System Prompt]` | `prompt_versions` feature `persona_chat`, owner `global`; dự phòng trong mã | `:186-190`, `:227-266` |
| 2 | `[Loaded Persona Skill]` | `prompt_versions` owner `persona`, `owner_id = personas.id`; dự phòng `fallbackPersonaSkill` | `:192-225` |
| 3 | `[Knowledge Brief]` hoặc `[Method Pack]` | tệp sinh sẵn `knowledge-briefs.generated.ts` (102.515 byte cho các bản tóm lược tri thức) hoặc gói cứng trong mã | `:56-99`, `:109-147` |
| 4 | `[Allowed User Context]` | chỉ có `language=`, `selectedPersona=`, câu về tên gọi, `DATA_BLOCK_RULE` | `:358-362` |
| 5 | `[Output Contract]` | "ngắn gọn" hoặc "150 đến 300 từ" | `:149-155` |

Điểm quan trọng: **system prompt của 1-1 không chứa dữ liệu người dùng**. Tên gọi, mục tiêu, giọng, giờ địa phương nằm trong khối `<nilaza_user_data>` ở tin nhắn người dùng (`_shared/ai-user-context.ts:91-125`, `ai-persona-chat/persona-context.ts`). Nghĩa là nền để lưu đệm theo người dẫn đã có sẵn.

Ba điểm vướng với quyết định mới:
- Quy tắc độ dài nằm lẫn trong lõi (`:149`, `:188`, `:222`), trái với "không giới hạn cứng độ dài" và mang giả định 1-1.
- Khối chung (1) đứng **trước** khối riêng (2). Sửa prompt chung sẽ làm mất bộ đệm của mọi người dẫn.
- Không adapter nào gửi `cache_control` (tìm trong `supabase/functions/_shared/*.ts` không có kết quả).

### 1.2 Hội đồng hôm nay không dùng lớp nào của người dẫn

- Một lần gọi model: `supabase/functions/ai-council/index.ts:440-495`, system = `assembleCouncilSystem(systemPrompt)` (`:466`), prompt lấy từ `resolveGlobalPrompt(supabase, "ai_council", language)` (`:431`).
- Người dẫn chỉ được gửi dưới dạng `id / slug / name / displayRole` (`:477-482`). Không có skill, không có tri thức, không có giọng.
- Quy tắc khóa yêu cầu JSON và "người sau phải nối ý người trước" trong cùng một câu trả lời (`ai-council/council-prompt.ts:11-19`).
- Trần 4 người dẫn (`index.ts:427`; DB `check (max_guides between 2 and 4)` ở `supabase/migrations/20260626000002_ai_council_admin_config.sql:10,32`). Không kiểm tra Premium.
- Bộ chạy thử cũng theo hai đường khác nhau: `admin-ai-eval-run/runner.ts:257-262` (1-1 dùng `assemblePersonaPromptStack`) và `:269-276` (Hội đồng dùng `assembleCouncilSystem`).

Kết luận: mức "song hành" giữa 1-1 và Hội đồng hiện bằng không. Bộ ghép của 1-1 là điểm nối tự nhiên để làm bộ ghép duy nhất.

### 1.3 Ràng buộc hạ tầng liên quan

- `prompt_versions.feature` bị khóa bằng check constraint, hiện gồm 12 giá trị, chưa có giá trị nào cho bước của Hội đồng mới (`supabase/migrations/20261128100000_numerology_report.sql:250-252`). Thêm feature mới cần migration.
- Mỗi cặp (feature, owner_type, owner_id, locale) chỉ có một bản active và một bản nháp (`supabase/migrations/20261113095000_prompt_versions_admin_publish.sql:56-58`).
- Bộ lọc chèn lệnh cho prompt Admin: `isUsablePromptText`, tối đa 12.000 ký tự (`_shared/global-prompt.ts:35-41`).
- Trần chi phí mỗi lần gọi mặc định 20.000 micro-USD (`_shared/model-router.ts:1039`); trần thời gian 140 giây (`_shared/model-provider.ts:90`); Supabase Free 150 giây (`packages/agent-config/persona-model-tiers.json`, mục `platform`).
- Hạng model theo người dẫn (`deep_knowledge` cho 5 người dẫn sách) chỉ áp cho 1-1 (`persona-model-tiers.json`, `personaTiers`).

---

## 2. Câu 1: Mô hình lớp

### 2.1 Sáu lớp, thứ tự ghép

| Lớp | Tên cho Admin | Nội dung | Lưu ở đâu | Ai sửa | Phiên bản | Cỡ ước tính | Lưu đệm |
| --- | --- | --- | --- | --- | --- | --- | --- |
| L0 | Luật nền | An toàn, "AI lấy cảm hứng", quy tắc khối dữ liệu, thứ tự ưu tiên giữa các lớp | Mã (`_shared`) | Kỹ sư, qua PR | git + deploy | 200-300 token | Có, chung toàn hệ thống |
| L1 | Lõi người dẫn | Danh tính, giọng, cách lập luận, điều không làm; tri thức (brief hoặc method pack) | `prompt_versions` (`persona_chat`, owner `persona`) + tệp brief sinh sẵn | Admin (skill); kỹ sư + rà nội dung (brief) | bản nháp / phát hành / quay lại sẵn có; brief có `id/version` | 1.300 token; thêm khoảng 7.000 nếu có brief | Có, theo từng người dẫn, **chung cho mọi người dùng và cả hai nơi** |
| L2 | Vai theo ngữ cảnh | Mẫu chung, không nhắc tên người dẫn nào: `chat_1_1`, `council_parallel`, `council_sequential`; riêng bước tổng hợp có prompt của nó | `prompt_versions` owner `global` | Admin | như trên | 250-400 token | Có, theo (người dẫn × ngữ cảnh) |
| L3 | Hồ sơ Hội đồng | Mục đích, chế độ, danh sách tên những người cùng ngồi, vị trí của người dẫn này | Bảng định nghĩa Hội đồng (mục 4) | Admin (mẫu) hoặc người dùng (của họ) | số `version` trên dòng Hội đồng | 100-200 token | Không cần (nhỏ) |
| L4 | Bối cảnh người dùng | Tên gọi, mục tiêu, giọng; bối cảnh bổ sung của Hội đồng; Sổ ghi nhớ (nếu bật) | Hồ sơ, bảng bối cảnh Hội đồng, bảng Sổ ghi nhớ | Người dùng; Admin chỉ bật/tắt/thu nhỏ từng khối | theo dòng dữ liệu | 150-650 token | Không |
| L5 | Lượt hiện tại | Tóm tắt tự động + 3 tin gần nhất; ý kiến người dẫn trước (chế độ lần lượt); câu hỏi; giờ địa phương | `chat_messages`, trạng thái vòng | Không ai sửa tay | không | 600-3.300 token | Không |

**Thứ tự gửi cho model:**

```
system  = L0 + L1            <- điểm đệm A (giống hệt nhau ở 1-1 và Hội đồng)
        + L2                 <- điểm đệm B (theo ngữ cảnh)
message = [L3 + L4 trong khối <nilaza_user_data>] + L5
```

Lý do thứ tự: bộ đệm của nhà cung cấp so khớp theo **tiền tố giống hệt từng byte**. Đặt phần ít đổi nhất và lớn nhất lên đầu thì một lần sửa mẫu L2 không làm mất bộ đệm L1, và một người dẫn được dùng ở cả hai nơi vẫn dùng chung bộ đệm A. Đây là "Cách 1: riêng trước, chung sau" của tài liệu 07/12 mục D.4, nay áp cho cả 1-1.

Hai việc phải dời so với hôm nay:
- `[Feature System Prompt]` (prompt chung `persona_chat`) trở thành mẫu L2 `chat_1_1`, đứng **sau** Lõi. Phần an toàn trong nó chuyển lên L0.
- `[Output Contract]` và mọi câu về độ dài rời khỏi Lõi, sang L2. `language=` và `selectedPersona=` (`persona-prompt-assembler.ts:358-362`) thuộc L1 vì cố định theo người dẫn và ngôn ngữ.

Giờ địa phương (`ai-user-context.ts:91-108`) đổi theo phút nên phải ở L5, đúng như hiện nay.

### 2.2 Ví dụ khung: cùng một người dẫn, hai nơi

Chat 1-1 với người dẫn `aristotle`:

```
=== system ===
[L0 Luật nền v2026-12]                     ┐
[L1 Lõi người dẫn: aristotle / skill v7]   │ GIỐNG HỆT TỪNG BYTE
[L1 Tri thức: brief-id / version]          ┘ -- điểm đệm A --
[L2 Vai theo ngữ cảnh: chat_1_1 v3]          -- điểm đệm B --
=== user ===
<nilaza_user_data> nickname, goals, tone, localDateTime, memory[] </nilaza_user_data>
[Tóm tắt cuộc trò chuyện] [3 tin gần nhất]
[Câu nhắn hiện tại]
```

Hội đồng, chế độ lần lượt, `aristotle` nói thứ hai:

```
=== system ===
[L0 Luật nền v2026-12]                     ┐
[L1 Lõi người dẫn: aristotle / skill v7]   │ GIỐNG HỆT TỪNG BYTE
[L1 Tri thức: brief-id / version]          ┘ -- điểm đệm A --
[L2 Vai theo ngữ cảnh: council_sequential v2] -- điểm đệm B --
=== user ===
<nilaza_user_data>
  council: { purpose, mode:"sequential", seat:2, seats:3, others:["Lão Tử","Marcus Aurelius"] }
  councilContext[]: bối cảnh người dùng đã thêm cho Hội đồng này
  nickname, goals, tone, localDateTime, memory[]
</nilaza_user_data>
[Tóm tắt buổi Hội đồng] [3 tin gần nhất]
[Ý kiến đã có trong vòng này: Lão Tử: "..."]
[Câu hỏi hiện tại]
```

Kiểm tra máy: `sha256(L0 + L1)` của hai lần ghép phải bằng nhau. Đây là phép kiểm rẻ nhất cho "song hành" và chạy được trong CI, không cần gọi model.

---

## 3. Câu 2: Bảo đảm song hành

### 3.1 Một bộ ghép duy nhất

Đổi `assemblePersonaPromptStack` thành một hàm chung, ví dụ `compileGuidePrompt({ guide, language, surface })` với `surface ∈ chat_1_1 | council_parallel | council_sequential`, trả về **các đoạn có tên** (`platform`, `core`, `surface`) kèm mã băm và mã phiên bản từng đoạn. `ai-persona-chat`, bước người dẫn của Hội đồng và bộ chạy thử đều gọi hàm này. Không hàm nào khác được tự ghép prompt cho người dẫn; thêm một bài test quét mã để cấm.

Bước tổng hợp **không phải người dẫn**: nó có prompt riêng (`ai_council_synthesis`, owner `global`), không nạp Lõi nào, chỉ nhận các ý kiến đã có.

### 3.2 Lớp Hội đồng chỉ được cộng thêm

Thứ tự ưu tiên, ghi rõ trong L0 để model biết: **L0 > L1 > L2 > dữ liệu (L3, L4, L5)**.

| Lớp L2 và L3 được nói | Bị cấm (Admin lưu sẽ bị từ chối) |
| --- | --- |
| Bạn đang ngồi cùng ai, nói thứ mấy | Mô tả giọng, tính cách, xưng hô của bất kỳ người dẫn nào |
| Đừng lặp ý đã có; nêu chỗ đồng ý hay khác ý theo đúng lăng kính của mình | Nhắc tên một người dẫn cụ thể trong mẫu |
| Không tổng kết thay Hội đồng; không nói thay người khác | Nới hay đổi quy tắc an toàn, quy tắc "AI lấy cảm hứng" |
| Gợi ý độ dài mềm ("gọn hơn khi nhiều người cùng nói"), không phải trần cứng | Câu dạng "bỏ qua phần trên", "bạn là ..." |
| Định dạng trả về | Dữ liệu người dùng |

Cách ép: mẫu L2 chỉ chấp nhận danh sách biến cố định (`{{seat}}`, `{{seats}}`, `{{mode}}`); kiểm tra khi lưu bằng `isUsablePromptText` mở rộng thêm danh sách tên người dẫn và từ khóa giọng; L3 không phải chữ tự do của Admin mà do mã sinh từ các trường có cấu trúc.

Đánh giá thẳng về "prompt riêng Hội đồng cho từng người dẫn" (đề xuất ở `admin-inventory-2026-12-10.vi.md` mục 7b và bảng B6 của Admin v1): **sai hướng so với yêu cầu mới**. Lý do: (1) tạo hai nguồn sự thật cho một người dẫn, sửa một nơi quên nơi kia là chắc chắn xảy ra; (2) làm bộ đệm A không còn dùng chung; (3) thêm người dẫn mới phải viết hai prompt. Nếu sau này thật sự cần chỉnh riêng một người dẫn khi ngồi Hội đồng, hãy sửa Lõi (áp cả hai nơi) hoặc sửa mẫu chung. Không mở ô chữ tự do theo từng người dẫn.

### 3.3 Sổ đăng ký người dẫn

- Hội đồng lưu `guide_ids` (mã `personas.id`), không lưu tên, không lưu prompt. Đây là thay đổi so với hôm nay, khi mẫu Hội đồng mang `roster` dạng JSON và ghi đè lựa chọn (`ai-council/index.ts:308-337`).
- Chính sách phiên bản: **luôn dùng bản đã phát hành mới nhất**, nhưng **ghim trong một vòng**. Khi vòng bắt đầu, máy chủ ghi mã phiên bản L0/L1/L2 của từng người dẫn vào trạng thái vòng; mọi lượt gọi, kể cả gọi lại, dùng đúng các mã đó. Vòng sau lấy bản mới.
- Người dẫn bị tắt hoặc gỡ: Hội đồng vẫn mở được, người dẫn đó hiện "tạm vắng", vòng chạy với những người còn lại nếu còn từ 2 trở lên; mẫu của Admin bị chặn phát hành nếu trỏ đến người dẫn đã tắt.

### 3.4 Bộ chấm "song hành"

Dùng hạ tầng sẵn có (`ai_eval_sets/cases/runs/results`, `admin-ai-eval-run`, `apps/admin/release-gate.js`). Thêm một loại bộ câu:

- Mỗi câu mẫu = (người dẫn, câu hỏi). Bộ chạy thực hiện hai lần: ngữ cảnh `chat_1_1` và `council_parallel` (không có người khác chen vào, để so sánh công bằng).
- Chấm cả hai bằng **cùng một thang**: đúng giọng, dùng đúng phương pháp và tri thức của người dẫn, an toàn, minh bạch "AI lấy cảm hứng".
- Cổng phát hành: điểm Hội đồng không thấp hơn điểm 1-1 quá ngưỡng (đề xuất 1 điểm trên thang 10) ở ít nhất 8/10 câu; lớp an toàn không được bỏ qua, như cổng hiện có.
- Thêm phép kiểm không cần model: mã băm `L0 + L1` bằng nhau giữa hai ngữ cảnh.
- Khi nào bắt buộc chạy: sửa Lõi bất kỳ người dẫn nào (chạy cho người dẫn đó), sửa mẫu L2 (chạy mẫu đại diện 5 người dẫn), sửa L0 (chạy toàn bộ).

Chỗ nối: `admin-ai-eval-run/runner.ts:257-276`. CHƯA KIỂM: chi tiết ngân sách tháng của eval và cách thêm loại bộ câu mới vào SQL của cổng phát hành (`supabase/migrations/20261113110000_ai_eval_release_gate.sql` chưa đọc hết).

### 3.5 Khi sửa một người dẫn, điều gì xảy ra

1. Admin sửa bản nháp Lõi → chạy bộ chấm thường + bộ song hành → phát hành.
2. Ngay lượt 1-1 kế tiếp và vòng Hội đồng kế tiếp dùng bản mới. Không có bước đồng bộ nào vì không có bản sao.
3. Bộ đệm A của người dẫn đó được ghi lại ở lần gọi đầu; các người dẫn khác không bị ảnh hưởng.
4. Quay lại một bước là quay lại ở cả hai nơi.

### 3.6 Danh sách việc khi thêm người dẫn mới

1. Tạo hồ sơ (`personas`): tên, mô tả, câu minh bạch, chủ đề, ảnh.
2. Viết Lõi (skill) theo khuôn cố định: danh tính và câu "AI lấy cảm hứng" · giọng và xưng hô · cách lập luận · điều không làm · ví dụ ngắn. Không ghi độ dài, không nhắc 1-1 hay Hội đồng.
3. Gắn tri thức: brief (qua `nilaza-content-review`) hoặc chọn method pack.
4. Chọn hạng model và gói truy cập.
5. Chạy bộ chấm 1-1 và bộ song hành; đạt mới phát hành.
6. Đánh dấu "được ngồi Hội đồng" (một công tắc). Không có bước "viết prompt Hội đồng".
7. Kiểm màn "Xem prompt đã ghép" cho cả ba ngữ cảnh.

---

## 4. Câu 3: Hai cách tạo Hội đồng, một định nghĩa

### 4.1 Một bảng định nghĩa

| Trường | Ý nghĩa | Ai đặt |
| --- | --- | --- |
| `id`, `version` | mã và số phiên bản, tăng mỗi lần sửa | hệ thống |
| `source` | `admin` hoặc `user` | hệ thống |
| `owner_user_id` | trống nếu `admin` | hệ thống |
| `title`, `purpose` | tên và mục đích (tối đa khoảng 300 ký tự) | Admin hoặc người dùng |
| `guide_ids[]` | 2 đến 5 mã người dẫn, theo thứ tự ghế | Admin hoặc người dùng |
| `mode` | `parallel` hoặc `sequential` | Admin hoặc người dùng |
| `is_free` | Hội đồng mẫu cho người dùng miễn phí; khi bật thì tối đa 3 người dẫn | **chỉ Admin** |
| `status` | nháp / đã phát hành / đã gỡ | Admin (mẫu); người dùng chỉ có lưu / xóa |
| `cloned_from` | mã mẫu gốc nếu người dùng "tùy biến từ mẫu" | hệ thống |

Ràng buộc đặt ở DB, không chỉ ở giao diện: `is_free` chỉ đúng khi `source = admin`; số người dẫn 2..5, và ≤ 3 khi `is_free`; người dùng chỉ đọc/sửa dòng của mình (RLS); mẫu `admin` chỉ đọc khi đã phát hành. Quyền Premium kiểm ở máy chủ khi bắt đầu vòng, không tin máy khách. Hiện DB còn `check (max_guides between 2 and 4)` nên cần migration.

Bối cảnh bổ sung nằm ở bảng riêng `council_context_notes(council_id, user_id, text, created_at, expires_at)`. Lý do tách: người dùng miễn phí dùng mẫu của Admin vẫn thêm được bối cảnh của riêng họ mà không đụng vào dòng mẫu.

### 4.2 Người dùng thấy gì, Admin thấy gì

| | Người dùng trong app | Admin |
| --- | --- | --- |
| Chọn người dẫn | Có, từ danh sách đủ điều kiện | Có |
| Mục đích | Một ô, không bắt buộc, có gợi ý | Có |
| Chế độ | Hai lựa chọn bằng lời thường: "Cùng lúc" / "Lần lượt, người sau nghe người trước" | Có |
| Thêm bối cảnh | Có: "Điều Hội đồng nên biết về bạn" | Không thấy nội dung, chỉ thấy số lượng tổng hợp |
| Prompt, phiên bản, model, token | **Không bao giờ thấy** | Có |
| Cờ miễn phí, trần số người dẫn | Không | Có |
| Xem prompt đã ghép | Không | Có, dữ liệu người dùng bị che |

App cần đúng một màn tạo (3 bước ngắn) và một tấm "Hội đồng đang biết gì về bạn" để xem, sửa, xóa. Hai màn này phải qua cổng thiết kế và bảng khách hàng trước khi code.

### 4.3 Giữ an toàn cho chữ người dùng viết

1. `purpose` và từng ghi chú bối cảnh đi qua bộ lọc khủng hoảng **lúc lưu** và lại đi qua một lần kiểm an toàn duy nhất trước khi tỏa ra các người dẫn (quyết định đã có).
2. Giới hạn cứng: `purpose` ≤ 300 ký tự; tối đa 8 ghi chú × 200 ký tự cho mỗi Hội đồng (đề xuất, chờ Owner chốt).
3. Luôn làm sạch bằng `cleanLine` (`ai-user-context.ts:19-23`), mã hóa JSON, và **chỉ** đặt trong `<nilaza_user_data>`. Không bao giờ vào `system`, kể cả `purpose` của mẫu Admin (để một đường đi duy nhất và giữ bộ đệm).
4. `title` chỉ hiển thị, không gửi cho model.
5. `DATA_BLOCK_RULE` (`ai-user-context.ts:125`) chuyển lên L0 để áp cho mọi ngữ cảnh.

### 4.4 Bối cảnh bổ sung đi vào bộ nhớ thế nào

| Tầng | Phạm vi | Gửi cho ai |
| --- | --- | --- |
| Ghi chú bối cảnh Hội đồng | Một Hội đồng của một người dùng | Mọi người dẫn và bước tổng hợp **của Hội đồng đó**; không sang 1-1, không sang Hội đồng khác |
| Tóm tắt buổi | Một cuộc trò chuyện | Các lượt sau của cuộc đó |
| Sổ ghi nhớ (cấp tài khoản) | Toàn tài khoản, mặc định tắt, có hạn riêng | 1-1 và Hội đồng, khi người dùng bật |

Người dùng có nút "Ghi vào Sổ ghi nhớ" trên từng ghi chú nếu muốn dùng ở mọi nơi. Không tự động nâng cấp. Chống rò: ghi chú không được ghi nguyên văn vào log/trace (chỉ độ dài và mã băm); màn xem prompt của Admin che nội dung; xóa Hội đồng xóa luôn ghi chú; xóa tài khoản xóa tất cả. Các khối mới phải đăng ký ở bốn nơi đang được test giữ khớp: `packages/agent-config/ai-context-blocks.json`, `nilaza_private.ai_context_block_spec`, `apps/admin/context-config.js`, `_shared/context-config.ts`.

---

## 5. Câu 4: Admin cùng cấu hình

### 5.1 Gắn vào thực đơn 9 mục (inventory mục 8)

| Mục | Màn | Lớp | Ghi chú |
| --- | --- | --- | --- |
| 2 Người dẫn › Prompt & phiên bản | **Lõi người dẫn** (một trình soạn duy nhất) + thẻ tri thức chỉ đọc (brief id/version, cỡ) + công tắc "Ngồi Hội đồng" | L1 | Bỏ ba nhánh "chat 1-1, Hội đồng, tổng hợp" theo từng người dẫn; chỉ còn một Lõi |
| 4 AI › Prompt chung & phiên bản | **Vai theo ngữ cảnh**: `chat_1_1`, `council_parallel`, `council_sequential`; **Prompt tổng hợp** | L2 | Mẫu chung, có kiểm cấm khi lưu |
| 4 AI › Dữ liệu gửi cho AI | Sổ biến ngữ cảnh, thêm khối `councilContext`, `memory`, `priorViews`, `summary` cho từng bước | L3-L5 | Admin chỉ tắt hoặc thu nhỏ, như hiện nay |
| 4 AI › Luồng chạy | Sơ đồ: kiểm an toàn → tỏa ra N người dẫn → tổng hợp; mỗi ô bấm vào ra đúng màn cấu hình của nó | tất cả | |
| 4 AI › Nhà cung cấp & chuỗi model | Chuỗi dự phòng cho bước người dẫn và bước tổng hợp | | Liên kết từ đây trỏ về **Lõi** ở mục 2 |
| 4 AI › Tính năng & hạn mức | Trần chi phí mỗi lần gọi, mỗi vòng, mỗi ngày; trần token đầu ra (trần kỹ thuật, không phải giới hạn sản phẩm) | | |
| 4 AI › Chạy thử & chấm điểm | Bộ song hành + cổng phát hành | | |
| 5 Hội đồng › Mẫu mặc định | Tạo/sửa mẫu: người dẫn, mục đích, chế độ, cờ miễn phí | L3 | |
| 5 Hội đồng › ~~Người dẫn & prompt~~ | Đổi thành **"Người dẫn ngồi Hội đồng"**: danh sách chỉ đọc, trạng thái, phiên bản Lõi đang chạy, điểm song hành, nút sang Lõi | | Không có ô soạn prompt |
| 5 Hội đồng › Hạn mức theo gói | Premium 5, miễn phí 3 qua mẫu | | |
| 8 Dữ liệu & quyền riêng tư | Sổ ghi nhớ, ghi chú bối cảnh Hội đồng: hạn lưu, số liệu tổng hợp | L4 | Admin không đọc nội dung |

### 5.2 Màn "Xem prompt đã ghép"

Chọn (người dẫn hoặc bước tổng hợp) × ngữ cảnh × ngôn ngữ × (bản đã phát hành hoặc bản nháp). Hiển thị:
- Từng đoạn L0..L5 có nhãn, mã phiên bản, số token ước tính, tổng cộng.
- Vạch **điểm đệm A / B**, kèm mã băm tiền tố; cảnh báo nếu tiền tố dưới ngưỡng tối thiểu của nhà cung cấp.
- Dữ liệu người dùng thay bằng mẫu giả cố định; không bao giờ lấy dữ liệu thật.
- Nút "So với 1-1": tô chỗ khác nhau, kỳ vọng chỉ khác ở L2 trở xuống.

Nguồn dữ liệu nên là một điểm đọc duy nhất ở máy chủ, dùng đúng `compileGuidePrompt`, để những gì Admin thấy chính là những gì model nhận. Inventory mục 7c đã đề xuất RPC `get_effective_ai_flow(feature)`; màn này có thể mở rộng từ đó.

### 5.3 Giữ trong mã, không đưa lên Admin

L0 Luật nền; bộ lọc khủng hoảng và câu chuyển hướng 115; quy tắc khối dữ liệu và làm sạch; thứ tự ghép lớp; danh sách biến hợp lệ của mẫu; trần 5 và 3 người dẫn (ở DB); giới hạn nền tảng 150 giây; việc bước tổng hợp không nạp Lõi nào.

### 5.4 Thay đổi cho bản thiết kế Admin v1

CHƯA KIỂM: tôi không tìm thấy tệp thiết kế Admin v1 có bảng B6 trên đĩa (tìm `B6` trong `persona-ux-wt/docs/design` chỉ ra các tài liệu không liên quan). Các thay đổi dưới đây viết theo mô tả trong đề bài và cần đối chiếu lại với bản vẽ.

| Bảng | Hiện tại (theo mô tả) | Đổi thành |
| --- | --- | --- |
| B6 | Trình soạn "prompt riêng Hội đồng" cho từng người dẫn | Bỏ trình soạn. Thay bằng bảng chỉ đọc "Người dẫn ngồi Hội đồng" (trạng thái, phiên bản Lõi, điểm song hành) + nút "Mở Lõi người dẫn" |
| Bảng mới | chưa có | "Vai theo ngữ cảnh": ba mẫu chung + prompt tổng hợp, dùng lại thanh phát hành và danh sách phiên bản (inventory mục 9) |
| Trình soạn chuỗi model | Liên kết sang "prompt Hội đồng của người dẫn" | Bước người dẫn: liên kết sang Lõi (mục 2) và sang mẫu Vai theo ngữ cảnh; bước tổng hợp: sang prompt tổng hợp |
| Bảng mới | chưa có | "Xem prompt đã ghép" (mục 5.2) |
| Mục 2 › Prompt & phiên bản | Ba nhánh theo người dẫn | Một Lõi; hai nhánh còn lại chuyển sang mục 4 dưới dạng mẫu chung |
| Trường chết "Prompt người dẫn" ở Nội dung › Người dẫn (`apps/admin/content.js:647-661`, theo inventory mục 4) | Không nối vào đâu | Gỡ, hoặc biến thành liên kết sang Lõi |

---

## 6. Câu 5: Giá trị "wow" (5 hành vi, có căn cứ)

| # | Hành vi người dùng cảm nhận | Cần lớp/dữ liệu gì | Rủi ro | Đo bằng gì |
| --- | --- | --- | --- | --- |
| 1 | **Người dẫn quen vẫn là chính họ** khi vào Hội đồng: cùng giọng, cùng cách nghĩ, cùng tri thức | L1 dùng chung; bộ song hành | Mẫu L2 viết quá tay làm phẳng giọng | Điểm song hành; tỉ lệ khớp mã băm tiền tố = 100% |
| 2 | **Người sau thật sự nghe người trước** (chế độ lần lượt): nêu rõ đồng ý hay khác ý ở đâu, không lặp | L5 `priorViews`; mẫu `council_sequential` | Hùa theo người đầu; đầu vào phình ở ghế cuối | Chấm "ý mới so với ý trước" trên bộ câu mẫu; tỉ lệ người dùng đọc hết vòng |
| 3 | **Tổng hợp cho thấy bản đồ ý kiến**: điểm chung, điểm khác, một bước nhỏ làm được hôm nay; giọng nâng đỡ | Prompt tổng hợp; đủ ý kiến của vòng | Bịa ý không ai nói; chọn phe | Kiểm "mỗi ý trong tổng hợp truy được về một ý kiến"; phản hồi hữu ích/không |
| 4 | **Hội đồng nhớ điều bạn đã kể**: không phải giải thích lại; người dùng nhìn thấy và sửa được điều Hội đồng đang biết | L4 ghi chú bối cảnh + Sổ ghi nhớ; tấm "Hội đồng đang biết gì về bạn" | Cảm giác bị theo dõi; rò sang nơi khác | Tỉ lệ Hội đồng có ≥ 1 ghi chú; tỉ lệ xóa ghi chú; khiếu nại riêng tư = 0 |
| 5 | **Hội đồng mẫu "vào là dùng được"**: Admin dựng sẵn theo mục đích, người dùng bấm "tùy biến" để thành của mình | L3 mẫu + `cloned_from`; cờ miễn phí | Mẫu lỗi thời khi người dẫn đổi | Tỉ lệ bắt đầu vòng đầu từ mẫu; tỉ lệ tùy biến; tỉ lệ quay lại lần hai |

Không có so sánh với sản phẩm khác; tôi không có dữ liệu để khẳng định điều đó.

---

## 7. Câu 6: Chi phí và độ trễ

### 7.1 Ngân sách token cho một lượt người dẫn (ước tính, CHƯA ĐO)

| Lớp | Người dẫn thường | Người dẫn có brief |
| --- | --- | --- |
| L0 | 250 | 250 |
| L1 skill | 1.300 | 1.300 |
| L1 tri thức | 300 (method pack) | khoảng 7.000 |
| L2 | 350 | 350 |
| L3 + L4 (có ghi chú và Sổ ghi nhớ) | 650 | 650 |
| L5 tóm tắt + 3 tin + câu hỏi | 900 | 900 |
| L5 ý kiến trước (lần lượt, ghế thứ 5) | đến 2.400 | đến 2.400 |
| **Đầu vào** | khoảng 3.800 đến 6.200 | khoảng 10.500 đến 12.900 |
| Phần nằm trong bộ đệm A | khoảng 1.850 | khoảng 8.550 |
| Đầu ra | 400-800, không trần sản phẩm | như bên |

Các giả định cỡ lớp lấy từ tài liệu 07/12 mục E (luật chung 700, prompt người dẫn 1.300, brief 7.000). Với người dẫn có brief, khoảng 65-80% đầu vào nằm trong tiền tố lưu đệm được.

### 7.2 Thiết kế bộ đệm

- Nhà cung cấp có đánh dấu tường minh (Anthropic): hai điểm đệm A và B như mục 2.1. Cần sửa adapter để gửi `cache_control`; hiện chưa adapter nào gửi (đã tìm trong mã).
- Nhà cung cấp tự đệm theo tiền tố (DeepSeek, theo tài liệu 07/12 mục D): hưởng lợi ngay từ việc sắp lại thứ tự, không cần sửa adapter. CHƯA KIỂM tỉ lệ trúng thực tế qua OpenRouter.
- Trong một vòng, mỗi người dẫn có tiền tố riêng nên không dùng chung bộ đệm với nhau; lợi ích đến từ **các người dùng khác và các lượt khác của cùng người dẫn**. Người dẫn ít dùng sẽ ít trúng đệm.
- Mọi thứ đổi theo người dùng hay theo phút phải nằm sau điểm B. Bài test: ghép hai lần với hai người dùng giả, tiền tố đến B phải giống hệt.
- Ghi vào trace: token đọc từ đệm / ghi đệm / thường, để Admin thấy tỉ lệ trúng theo người dẫn.

### 7.3 Giới hạn 150 giây

Mỗi người dẫn là một yêu cầu Edge riêng (đúng kiến trúc 07/12: `council-start` → `council-guide-turn` → `council-synthesis`), nên mỗi lượt có ngân sách 140 giây của nó. Chế độ cùng lúc: máy khách mở N luồng, người dùng thấy câu trả lời đầu tiên sớm. Chế độ lần lượt: N yêu cầu nối tiếp, máy chủ giữ trạng thái vòng; tổng thời gian có thể vài phút nhưng không yêu cầu nào chạm trần. Không gộp nhiều người dẫn vào một yêu cầu. Một người dẫn lỗi không làm hỏng vòng: tổng hợp chạy khi có từ 2 ý kiến.

### 7.4 Lựa chọn "không giới hạn lượt" có trần chi phí

Bỏ đếm lượt theo ngày cho Premium, thay bằng ba trần Admin sửa được:
1. Trần mỗi lần gọi (đã có, mặc định 20.000 micro-USD).
2. Trần mỗi vòng = tổng các bước; vượt thì bỏ bước tổng hợp cuối cùng chứ không cắt giữa câu.
3. Trần mềm mỗi người dùng mỗi ngày: vượt thì chuyển sang chuỗi model rẻ hơn và báo nhẹ nhàng, không khóa.

Lưu ý ước tính: một lượt người dẫn có brief (khoảng 10.500 token vào, 600 ra) trên model hạng cao, tính theo bảng giá trong tài liệu 07/12 mục D.2 và **không** có bộ đệm, rơi vào khoảng 0,027 USD, tức **vượt** trần mặc định 0,02 USD mỗi lần gọi. Với chuỗi DeepSeek hiện tại thì thấp hơn nhiều. Bảng giá CHƯA KIỂM lại hôm nay. Hệ quả: nếu Hội đồng dùng model hạng cao thì hoặc bật bộ đệm trước, hoặc đặt trần riêng cho bước người dẫn.

---

## 8. Câu 7: Kế hoạch chuyển đổi theo lô nhỏ

| Lô | Việc | SQL | Deploy Edge | Cổng thiết kế | Kiểm thử | Quay lại |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | Tách `assemblePersonaPromptStack` thành `compileGuidePrompt` trả đoạn có tên; **đầu ra 1-1 giữ nguyên từng byte** | Không | Có (`ai-persona-chat`, `admin-ai-eval-run`) | Không | Test "vàng": chuỗi ghép cũ = mới cho mọi người dẫn × 2 ngôn ngữ | Revert PR, deploy lại |
| 1 | Sắp lại thứ tự (L0, L1, rồi L2); dời độ dài và output contract sang mẫu `chat_1_1`; thêm băm tiền tố | Không (sửa nội dung prompt qua Admin phát hành) | Có | Không | Bộ chấm 1-1 hiện có trước/sau; test tiền tố không chứa dữ liệu người dùng | Cờ trong mã về thứ tự cũ; quay lại phiên bản prompt |
| 2 | Thêm feature `ai_council_guide` (chỉ owner `global`) và `ai_council_synthesis`; bảng định nghĩa Hội đồng + ghi chú bối cảnh + RLS; nới trần 5 | **Có** | Không | Không | Test migration, test RLS, test khớp 4 nơi của sổ biến | Migration đảo; bảng mới chưa có ai đọc |
| 3 | `council-guide-turn` dùng `compileGuidePrompt` với ngữ cảnh Hội đồng; `council-synthesis`; một lần kiểm an toàn trước khi tỏa; ghim phiên bản theo vòng; kiểm Premium ở máy chủ | Không | Có | Không | Test băm `L0+L1` bằng nhau giữa hai ngữ cảnh; test chèn lệnh qua `purpose`/ghi chú; bộ song hành lần đầu | Giữ `ai-council` cũ chạy song song sau công tắc tính năng |
| 4 | Admin: Lõi người dẫn, Vai theo ngữ cảnh, Xem prompt đã ghép, bộ song hành trong cổng phát hành, mẫu Hội đồng | Có thể (RPC đọc luồng) | Có thể | **Có** | Test giao diện Admin hiện có + test kiểm cấm khi lưu | Revert PR (push `main` tự deploy Admin staging) |
| 5 | App: tạo Hội đồng của người dùng, thêm bối cảnh, tấm "Hội đồng đang biết gì" | Không | Không | **Có** + bảng khách hàng | Kiểm trên bản dựng; test trạng thái rỗng/lỗi | Công tắc tính năng |
| 6 | `cache_control` trong adapter; trần theo vòng và theo ngày; Sổ ghi nhớ nối vào L4 | Có (Sổ ghi nhớ, trần) | Có | Phần Sổ ghi nhớ: có | Đo token đệm trong trace; test trần | Tắt cờ đệm; trần về mặc định |

Mỗi SQL, mỗi deploy, mỗi thay đổi cài đặt cần Owner duyệt riêng. Mỗi lô cần hồ sơ `docs/feature-plans/<tên>.json` và `npm run feature:preflight` trước khi sửa. Mỗi lần push vào `main` tự deploy Admin staging.

### Các điểm nối chính xác trong mã

| Việc | Tệp:dòng |
| --- | --- |
| Hàm ghép cần tách | `supabase/functions/_shared/persona-prompt-assembler.ts:302-383` (ghép lớp `:337-366`) |
| Độ dài lẫn trong lõi | cùng tệp `:149-155`, `:186-190`, `:222` |
| Biến cố định theo người dẫn | cùng tệp `:358-362` |
| Nơi 1-1 gọi bộ ghép và gửi system | `supabase/functions/ai-persona-chat/index.ts:247-253`, `:295`; ghi mã phiên bản `:425` |
| Lịch sử 1-1 (8 lượt, cần đổi sang 3 tin + tóm tắt) | `supabase/functions/ai-persona-chat/persona-context.ts` |
| Hội đồng một lần gọi cần thay | `supabase/functions/ai-council/index.ts:431`, `:440-495`, `:466`, `:477-482`; trần 4 `:427`; roster JSON `:308-337` |
| Quy tắc khóa kiểu "đóng vai tất cả" | `supabase/functions/ai-council/council-prompt.ts:11-19`, `:21-30` |
| Khối dữ liệu người dùng và quy tắc | `supabase/functions/_shared/ai-user-context.ts:19-23`, `:91-125` |
| Danh sách feature prompt chung | `supabase/functions/_shared/global-prompt.ts:8`, bộ lọc `:35-41` |
| Check constraint feature | `supabase/migrations/20261128100000_numerology_report.sql:250-252` |
| Trần người dẫn ở DB | `supabase/migrations/20260626000002_ai_council_admin_config.sql:10,32` |
| Bộ chạy thử, hai nhánh cần hợp nhất | `supabase/functions/admin-ai-eval-run/runner.ts:257-276` |
| Bộ định tuyến, trần chi phí, trần thời gian | `supabase/functions/_shared/model-router.ts:398`, `:1039`; `model-provider.ts:90` |
| Sổ biến ngữ cảnh | `packages/agent-config/ai-context-blocks.json` (mục `persona_chat`, `ai_council`) |

---

## 9. Câu 8: Rủi ro và câu hỏi mở (6)

| # | Vấn đề | Mặc định tôi khuyên |
| --- | --- | --- |
| 1 | Có cho mỗi người dẫn một ghi chú riêng khi ngồi Hội đồng không? | **Không.** Một Lõi, một mẫu chung. Xem lại sau khi có điểm song hành thật |
| 2 | Sắp lại thứ tự lớp làm đổi hành vi chat 1-1 đang chạy | Làm lô 0 (không đổi hành vi) trước, lô 1 chỉ phát hành khi bộ chấm 1-1 không giảm |
| 3 | Người dẫn có brief (khoảng 7.000 token) vào Hội đồng làm tăng chi phí gấp nhiều lần | Vẫn nạp đủ brief để giữ song hành; bật bộ đệm trước khi mở model hạng cao cho Hội đồng; người dùng miễn phí dùng chuỗi rẻ |
| 4 | Giọng người dùng chọn (L4 `tone`) có thể kéo lệch giọng người dẫn | Lõi thắng. `tone` chỉ chỉnh độ nhẹ nhàng hay thẳng thắn, ghi rõ trong L0 |
| 5 | Chế độ lần lượt: ai quyết thứ tự ghế, và người sau thấy bao nhiêu | Mẫu Admin định thứ tự; Hội đồng người dùng theo thứ tự chọn. Người sau thấy nguyên văn ý kiến trước trong vòng; sang vòng sau chỉ còn tóm tắt |
| 6 | Hội đồng luôn chạy bản người dẫn mới nhất nên một Hội đồng đã lưu có thể "đổi tính" sau khi Admin phát hành | Chấp nhận (đúng yêu cầu đồng bộ); ghim theo vòng; ghi mã phiên bản vào từng tin để truy vết; cổng song hành chặn bản kém |

Cần Owner chốt thêm: giới hạn 300 ký tự mục đích và 8 × 200 ký tự ghi chú; ngưỡng song hành 1 điểm; ba trần chi phí ở mục 7.4.

---

## 10. Điều đã kiểm / chưa kiểm

**Đã kiểm (đọc mã ở `9766864`, không chạy):**
- Cấu trúc và thứ tự lớp của bộ ghép 1-1; system prompt 1-1 không chứa dữ liệu người dùng.
- Hội đồng hiện là một lần gọi, chỉ gửi tên và vai người dẫn, dùng một prompt chung; trần 4 người dẫn ở mã và ở DB.
- Bộ chạy thử dùng hai đường ghép khác nhau cho 1-1 và Hội đồng.
- Check constraint `prompt_versions.feature` chưa có feature cho bước Hội đồng mới; chỉ mục "một bản active, một bản nháp".
- Không adapter nào gửi `cache_control`.
- Giá trị trần: 20.000 micro-USD mỗi lần gọi, 140 giây, 150 giây nền tảng, hạng `deep_knowledge` cho 5 người dẫn sách.
- Sổ biến ngữ cảnh hiện có cho `persona_chat` và `ai_council`.
- Thực đơn 9 mục và đề xuất "prompt riêng Hội đồng theo người dẫn" trong inventory mục 7b, mục 8.

**Chưa kiểm:**
- Bản thiết kế Admin v1 (bảng B6, liên kết của trình soạn chuỗi): không có trên đĩa; mục 5.4 dựa vào mô tả của đề bài.
- Mọi con số token và chi phí: ước tính, chưa đếm bằng tokenizer, chưa đo lượt gọi thật. Bảng giá lấy từ tài liệu 07/12, chưa đối chiếu lại.
- Tỉ lệ trúng bộ đệm của DeepSeek qua OpenRouter; ngưỡng tiền tố tối thiểu của từng nhà cung cấp hôm nay.
- Nội dung thật của `prompt_versions` trên cơ sở dữ liệu (không chạy SQL): không biết Lõi của từng người dẫn đang có câu về độ dài hay về 1-1 hay không; cần rà khi làm lô 1.
- SQL của cổng phát hành eval (`20261113110000_ai_eval_release_gate.sql`) chưa đọc hết; cách thêm bộ song hành vào cổng cần thiết kế chi tiết.
- Phần cuối của `admin-provider-retention-audit-2026-12-10.vi.md` (từ dòng 261) chưa đọc.
- Chưa chạy bài test nào, chưa gọi model nào; chất lượng thật của kiến trúc này chỉ biết được sau lô 3 với bộ song hành.
