# Đợt 1, việc 1.5: bảng thuật ngữ và câu chữ 5 màn chính (24/12/2026)

Trạng thái: **đề xuất, Owner chưa duyệt**. Không mã app nào được sửa. Đây không phải duyệt thiết kế: đổi chữ trên app vẫn qua `nilaza-ux-design-gate`, câu có nhãn **[PL]** (pháp lý, riêng tư) hoặc **[AT]** (an toàn) phải được rà trước.

Cách làm: đọc mã tại `12a4ee1` (trùng `origin/main`) và nhánh `origin/claude/oracle-history-council-library` tại `f698be4`. Chưa chạy app, chưa xem trên máy thật, chưa kiểm máy chủ. Đường dẫn tính từ `apps/mobile/` trừ khi ghi khác; số dòng đúng ở hai commit trên.

## 1. Bảng thuật ngữ (một khái niệm, một tên)

| Khái niệm | Tên dùng (vi) | Tiếng Anh | Tên khác đang có (ví dụ) |
| --- | --- | --- | --- |
| Nhân vật AI trò chuyện | **người dẫn**; lần đầu trên màn ghi «người dẫn AI» | guide / AI guide | «người dẫn đường» `App.tsx:1305`, `src/features/persona/PersonaChatRoom.tsx:190`; «guide» trong câu Việt `App.tsx:7228`, `App.tsx:7525`; «Persona … AI guide» `App.tsx:1237` |
| Nhiều người dẫn cùng nhìn một chuyện | **Hội đồng** | Council | «AI Council» `App.tsx:7221`; «Council», «group» `App.tsx:7441`, `App.tsx:7445` |
| Trợ lý chỉ đường | **Nilaza Oracle**, gọi tắt Oracle | Oracle | nhất quán |
| Lá mỗi ngày | **lá hôm nay** | today's card | «Lá bài hôm nay» `src/brand/copy.ts:6`; «thông điệp hôm nay» (là lời văn đi kèm, không phải lá) |
| Bộ lá đã rút | **trải bài** | spread | «Lượt rút gần đây» `App.tsx:1330` |
| Phần chữ giải nghĩa | **bài đọc** | reading | «lời giải», «diễn giải», «reading» `App.tsx:1683` |
| Số lần dùng AI | **lượt** | turns / uses | «Năng lượng hôm nay» `src/features/profile/ProfileHome.tsx:175`; «Credits» (bản en) |
| Sổ viết | **Nhật ký** | Journal | nhất quán |
| Tab đầu / tab cuối | **Hôm nay** / **Tôi** | Today / Me | «Trang chủ» `App.tsx:1295`, `App.tsx:1360`; «Hồ sơ» `App.tsx:1359`, `App.tsx:9869` |
| Gói không trả tiền | **gói Free** (tên gói, dùng trong màn Gói) | Free plan | «Gói miễn phí» `App.tsx:9996` |
| Ngày sinh và vị trí sao | **lá số** (chiêm tinh), **Bản đồ số** (thần số) | birth chart, Number map | «Ngày sinh, tên & bản đồ» `src/features/profile/ProfileHome.tsx:134` |

### «phản chiếu», «soi chiếu», «nhịp»

Đếm trong chuỗi có chữ Việt của `App.tsx` và `src` (không tính bài kiểm và chú thích; gồm cả câu mẫu và câu có thể không còn hiển thị): **phản chiếu 39, soi chiếu 7, nhịp 29, «người dẫn đường» 36, «người dẫn» 88**. Kho nội dung `packages/content/data` còn dùng dày hơn (riêng `tarot-card-designs.json`: phản chiếu 205 lần); phần đó thuộc rà nội dung, không sửa trong việc này.

| Từ | Giữ khi | Thay khi |
| --- | --- | --- |
| phản chiếu | Câu thương hiệu và một dòng ranh giới «để giải trí và tự phản chiếu» **[PL]** | Tiêu đề, nút, thông báo: dùng «ngẫm», «nhìn lại», hoặc bỏ |
| soi chiếu | Không cần | «Gợi ý để soi chiếu» thành «Gợi ý để bạn ngẫm» |
| nhịp | Hơi thở, chu kỳ theo thời gian (nhịp năm, tháng, nhịp ngủ) | «Nhịp phản chiếu» `App.tsx:9871`, «Chọn nhịp trả lời» `App.tsx:9886` (dùng «giọng»), «Dừng một nhịp» `App.tsx:8617` |

## 2. Quy tắc giọng văn

1. App gọi người dùng là **«bạn»**. Câu do người dùng nói ra (chip gợi ý, câu điền sẵn, ô viết) xưng **«mình»**. Nhân vật AI như Oracle được tự xưng «mình» trong lời của nó.
2. Tiêu đề, nút tự nói về người dùng: ưu tiên bỏ đại từ («Tôi», «Tôi là ai» giữ vì là tên tab và tên trang đã duyệt).
3. Ấm, ngắn, cụ thể. Không định mệnh («sẽ xảy ra», «vận hạn»), không tích cực độc hại («mọi chuyện sẽ ổn», «hãy vui lên»), không thúc ép.
4. Mỗi màn chỉ một dòng ranh giới. Giải thích kỹ thuật vào nút ⓘ.
5. **Giữ nguyên** nhãn AI tối thiểu (đầu phòng chat, bài đọc do AI viết) và lời khủng hoảng có số 115. Không coi là nhiễu.
6. Không hứa «riêng tư», «chỉ bạn thấy», «AI không đọc» rộng hơn điều mã làm (mục 3.6).

## 3. Câu hiện tại nên sửa

### 3.1 Trang chủ (tab Hôm nay)

| Chỗ | Đang hiện (vi) | Đề xuất vi | Đề xuất en | Ghi chú |
| --- | --- | --- | --- | --- |
| `App.tsx:7221` | Tiếp tục AI Council / Mở AI Council | Tiếp tục Hội đồng / Mở Hội đồng | Continue Council / Open Council | Thẻ Hội đồng trên Trang chủ, hiện khi đã có phiên |
| `App.tsx:7225` | Hội đồng gần nhất vẫn sẵn sàng giữ nhiều góc nhìn cho vấn đề của bạn. | Cuộc Hội đồng gần nhất vẫn ở đây. | Your latest Council is still here. | Dài, khó hiểu |
| `App.tsx:7228` | Mời nhiều guide cùng soi một câu hỏi khi bạn cần quyết định, nhắn tin, hoặc gọi tên cảm xúc. | Mời vài người dẫn cùng nhìn một câu hỏi của bạn. | Ask a few guides to look at one question. | |
| `App.tsx:7232` | {tên} / {n} guide / {n} lượt / {giờ} | {tên} · {n} người dẫn · {n} lượt · {giờ} | {name} · {n} guides · {n} turns · {time} | |
| `App.tsx:7235` | Ba guide, một câu hỏi, không hiện nội dung riêng tư trên Home. | Một câu hỏi, vài góc nhìn. Nội dung bạn kể không hiện ở đây. | One question, a few views. What you share is not shown here. | **[PL]** ghi chú kỹ thuật lộ ra ngoài |
| `App.tsx:7239` | Mở Council | Mở Hội đồng | Open Council | |
| `src/brand/copy.ts:5` (`breath`, hiện ở `src/features/home/HomeExperience.tsx:279`) | Thở chậm ba nhịp. | Thở chậm ba hơi rồi lật lá. | Take three slow breaths, then turn the card. | |
| `src/features/home/nextStep.ts:20` | Một hai câu về lá hôm nay là đủ. Nhật ký giữ lại cho bạn đọc lại sau. | Một hai câu là đủ. Sau này bạn mở Nhật ký đọc lại được. | A line or two is enough. You can reread it in your Journal. | Không bắt buộc |
| `src/features/home/HomeExperience.tsx:368` | Lời người xưa · câu hôm nay sẽ hiện khi bạn có mạng. | giữ | keep | Đúng giọng; vấn đề là ô trống, thuộc thiết kế |
| `App.tsx:4207` | Mở Nilaza để đọc phần phản chiếu trong app. | Lời nhắn hôm nay của bạn đang chờ. | Your note for today is waiting. | Thông báo trong app |

### 3.2 Trang Trò chuyện và Hội đồng

| Chỗ | Đang hiện | Đề xuất vi | Đề xuất en | Ghi chú |
| --- | --- | --- | --- | --- |
| `src/features/chat/ChatHub.tsx:181` | Nilaza Oracle nghe rồi gợi ý người hợp với bạn | Kể với Oracle, rồi xem người dẫn nào hợp | Tell Oracle first, then see which guide fits | |
| `src/features/chat/ChatHub.tsx:195` | Nhiều người dẫn cùng soi một quyết định của bạn | Vài người dẫn AI cùng nhìn một chuyện của bạn | A few AI guides look at one thing with you | «soi» nghe như phán xét |
| `src/features/chat/ChatHub.tsx:295` | Người dẫn là AI lấy cảm hứng … không phải người thật, tác giả hay đại diện chính thức. | giữ | keep | Nhãn bắt buộc **[PL]** |
| `App.tsx:7440`, `App.tsx:7441` | Phản chiếu cùng nhiều góc nhìn / Chọn Council bạn muốn mở | Vài góc nhìn / Chọn một Hội đồng | A few views / Choose a Council | Màn chọn Hội đồng; chưa kiểm đường vào |
| `App.tsx:7445` | Council phù hợp khi … tiếp tục group cũ hoặc bắt đầu một group mới theo tình huống. | Dùng Hội đồng khi một câu hỏi cần vài góc nhìn. | Use Council when one question needs a few views. | |
| `App.tsx:7463` | {n} guide đang sẵn sàng. Bạn có thể chỉnh guide trong phòng Council trước khi gửi câu hỏi. | {n} người dẫn đã sẵn sàng. Bạn đổi được trước khi gửi. | {n} guides ready. You can change them before sending. | |
| `App.tsx:7525`, `App.tsx:7526` | Muốn nói chuyện với một guide riêng? / Mở danh sách guide/vĩ nhân … | Muốn nói với một người dẫn? / Xem danh sách người dẫn. | Prefer one guide? / See all guides. | |
| `src/features/council/AiCouncilRoom.tsx:202` | … {n} người dẫn đường / {n} lượt | … {n} người dẫn · {n} lượt | … {n} guides · {n} turns | |

### 3.3 Kết quả Tarot

| Chỗ | Đang hiện | Đề xuất vi | Đề xuất en | Ghi chú |
| --- | --- | --- | --- | --- |
| `src/features/tarot/TarotResultView.tsx:116` | Ghép theo quy tắc cố định từ Ẩn chính hay Ẩn phụ, bộ, chiều lá và nguyên tố … không phải lời phán. | Soạn sẵn, không phải AI viết. (cách ghép vào ⓘ) | Prepared text, not written by AI. | **[PL]** nhiễu; vẫn phải phân biệt được AI và không AI |
| `src/features/tarot/TarotResultView.tsx:128`, `:129` | Soạn sẵn theo chủ đề bạn chọn và lá Ẩn phụ đầu tiên … / năng lượng nổi bật … | Gộp vào dòng ở trên, bỏ | Merge, remove | Ghi chú «soạn sẵn» lặp lần hai |
| `src/features/tarot/TarotResultView.tsx:150` | Câu hỏi soạn sẵn trong thư viện, không phải AI viết riêng cho lượt bài này. | Gộp, bỏ | Merge, remove | Lần ba. **[PL]** |
| `src/features/tarot/TarotResultView.tsx:147`, `:149` | … gợi ý để soi chiếu, không phải lời phán | AI viết cho câu hỏi này · để bạn ngẫm, không phải lời phán | Written by AI for this question · to reflect on, not a verdict | Giữ chữ «AI» **[PL]** |
| `src/features/tarot/TarotFreeNote.tsx:134` | AI viết riêng cho câu hỏi này · gợi ý để soi chiếu, không phải lời phán | như trên | as above | Cùng một câu ở mọi nơi |
| `src/features/tarot/TarotFreeNote.tsx:166` | … Bài đọc Nilaza ở trên vẫn đầy đủ cho trải bài này. | Mai bạn lại có lời nhắn mới. Bài đọc ở trên vẫn đầy đủ. | A new note tomorrow. The reading above is complete. | |
| `src/features/tarot/readingPresentation.ts:64` | Bài đọc Nilaza · theo ý nghĩa truyền thống của các lá · không phải dự đoán chắc chắn | Theo nghĩa truyền thống của lá · không phải dự đoán | From the cards' traditional meanings · not a prediction | **[PL]**; dòng «AI chưa hoàn tất» (`:65`) giữ ý, nên viết «Đang hiện nghĩa có sẵn, chưa có bài AI» |
| `src/features/tarot/localReading.ts:298` | Trọng lượng | Ẩn chính hay Ẩn phụ | Major or Minor | Thuật ngữ khó hiểu |
| `src/features/tarot/ReaderSuggestPanel.tsx:248` | … Trải bài vẫn là để tự soi chiếu, không phải kết luận cố định. | Người dẫn là AI, mỗi người một góc nhìn. | Guides are AI, each with its own view. | Giữ chữ «AI» **[PL]** |
| `App.tsx:10460` | … trải bài vẫn là tự phản chiếu, không phải kết luận cố định. | Đổi người dẫn để đổi góc nhìn. | Change the guide to change the view. | Màn chỉ hiện một trong hai khối này |

Nhãn «Miễn phí» (`TarotResultView.tsx:62`, `TarotFreeNote.tsx:116`) đã ẩn với tài khoản Premium (`App.tsx:9191`): không cần sửa thêm.

### 3.4 Chào mừng, đăng ký, xem thử, chọn mục tiêu

| Chỗ | Đang hiện | Đề xuất vi | Đề xuất en | Ghi chú |
| --- | --- | --- | --- | --- |
| `src/auth/AuthFlow.tsx:595`, `:596` | Câu thương hiệu và câu giới thiệu | Giữ, thêm 3 lý do (mục 4) | Keep, add 3 reasons | Đổi hai câu này phải theo quy trình brand (`docs/BRAND_GUIDELINES.md`) |
| `src/auth/AuthFlow.tsx:100` | Bắt đầu hành trình khám phá bản thân. | Tạo tài khoản để nhận bài đọc, trò chuyện và đồng bộ Nhật ký. | Create an account to get readings, chat and sync your journal. | **[PL]** không hứa đồng bộ lá số: lá số đã lưu hiện chỉ nằm trên máy (`src/features/profile/WhoAmI.tsx:226`) |
| `src/auth/AuthFlow.tsx:98` | Nhật ký, lá số và các trải bài đã lưu vẫn chờ bạn. | Mừng bạn quay lại. | Good to see you again. | **[PL]** trên máy mới, lá số và lịch sử chat có thể không về |
| `src/features/guest/GuestPreview.tsx:120` | … Xem lá bài là miễn phí; ý nghĩa của bài đọc dành cho tài khoản Nilaza. | Hít một hơi, nghĩ về điều đang làm bạn bận lòng, rồi rút. Tạo tài khoản để đọc ý nghĩa. | Take a breath, think about what is on your mind, then draw. Create an account to read the meaning. | |
| `src/features/guest/GuestPreview.tsx:178` | … trò chuyện với người dẫn đường và lưu Nhật ký. | … trò chuyện với người dẫn AI và lưu Nhật ký. | … talk with AI guides and keep a journal. | |
| `src/features/onboarding/GoalsScreen.tsx:46` | Mỗi sáng Nilaza chuẩn bị một lời nhắn theo cung của bạn. | Mỗi ngày có một lời nhắn theo cung của bạn. | There is a note for your sign every day. | Chưa kiểm việc «chuẩn bị mỗi sáng» |
| `src/features/onboarding/GoalsScreen.tsx:50` | Lưu trên máy này và đồng bộ với tài khoản của bạn khi có mạng. | giữ | keep | Đã sửa ở Đợt 0 |

`welcomePromise`, `returning` (`src/auth/AuthFlow.tsx:93`, `:95`) và `beginJourney` không thấy được dùng (`App.tsx` không truyền `onContinueAsGuest`): dọn ở việc 1.1.

### 3.5 Tab Tôi và các trang con

| Chỗ | Đang hiện | Đề xuất vi | Đề xuất en | Ghi chú |
| --- | --- | --- | --- | --- |
| `src/features/profile/ProfileHome.tsx:175`, `:176` | Năng lượng hôm nay / Lượt dùng AI còn lại trong ngày | Bỏ hàng, gộp vào «Gói của bạn» (cả hai mở cùng một chỗ) | Merge into "Your plan" | |
| `src/features/profile/ProfileHome.tsx:180` | Cài đặt khác | Bỏ (trang chỉ lặp Trợ giúp, Đăng xuất) | Remove | Thuộc việc 2.5 |
| `src/features/profile/ProfileHome.tsx:113`, `:116` | Hành trình của bạn bắt đầu từ đây / … lần trải bài sẽ hiện ở đây. | Bắt đầu từ một lá / Lật lá ở tab Hôm nay, hoặc viết một dòng. | Start with one card / Turn a card on Today, or write one line. | |
| `App.tsx:9996` | Gói miễn phí | Gói Free | Free plan | |
| `App.tsx:9871`, `:9876` | Nhịp phản chiếu / … gợi ý người dẫn đường, Tarot và Nhật ký. | Của riêng bạn / … người dẫn … | About you / … guides … | |
| `App.tsx:9878` | … được gửi cho người dẫn đường khi bạn trò chuyện … | … được gửi cho người dẫn AI khi bạn trò chuyện … | … sent to the AI guide when you chat … | **[PL]** |
| `App.tsx:9886` | Chọn nhịp trả lời phù hợp với tâm trạng hiện tại. | Chọn giọng bạn muốn nghe lúc này. | Choose the tone you want right now. | |
| `App.tsx:9890` | Dữ liệu có bản lưu trên thiết bị … Bản đồ chiêm tinh được tính trên thiết bị … | Rút còn ba dòng; phần dài vào «Ai đọc được chuyện bạn kể» | Three lines, link to the full page | **[PL]** bắt buộc |
| `App.tsx:10164` | Thẻ đã tạo | Bỏ ô này | Remove | Con số khó hiểu |
| `src/features/profile/WhoAmI.tsx:172` | … để Nilaza bắt đầu ghi lại hành trình của bạn bằng những con số. | Viết thêm {n} mục để xem tổng kết của bạn ở đây. | Write {n} more entries to see your summary here. | |
| `src/features/astrology/AiDeepRead.tsx:109` | Mở mục Tôi để xem gói Premium. | giữ | keep | Đúng tên tab |

### 3.6 Câu riêng tư: đã đối chiếu tới đâu

| Câu / ý | Kết quả đọc mã |
| --- | --- |
| Oracle không nhận Nhật ký, ngày sinh | Khớp phía app: `App.tsx:4605`, `:4606` |
| Trò chuyện với người dẫn không gửi Nhật ký, ngày giờ nơi sinh (`src/features/privacy/whoReadsCopy.ts:63`) | Khớp khai báo `PersonaReplyInput` (`src/backendClient.ts:133` trở đi); chưa kiểm hàm máy chủ và bản đang chạy |
| Thông điệp hôm nay chỉ gửi nhãn tâm trạng (`whoReadsCopy.ts:64`) | Khớp `src/backendClient.ts:108`, `:109`. Vì vậy **không** được viết «AI không biết gì về Nhật ký»; chỉ viết «không gửi nội dung Nhật ký» |
| «AI đọc vài tin nhắn gần nhất» để gợi ý, mặc định bật (`whoReadsCopy.ts:65`) | Đã công bố; câu quảng bá về riêng tư không được mâu thuẫn |
| «Lá số đã lưu chỉ nằm trên máy này» (`src/features/profile/WhoAmI.tsx:226`) | **Chưa xác nhận** đủ (chưa rà mọi đường đồng bộ) |
| Oracle «Chỉ lưu trên máy này» (`whoReadsCopy.ts:81`) | **Chưa xác nhận** phía máy chủ (nhật ký, theo dõi) |
| Nhà cung cấp AI không giữ dữ liệu (`whoReadsCopy.ts` mục `c4.retain`) | App tự ghi là chưa xác nhận được; không dùng để quảng bá |
| Nhật ký, ngày sinh được đồng bộ (`src/features/journal/JournalHome.tsx:119`, `GoalsScreen.tsx:50`) | Chữ khớp mô tả đồng bộ; chưa thử với máy chủ thật |

### 3.7 Chữ mới trên nhánh Lịch sử Oracle và Thư viện Hội đồng

Nhìn chung đúng quy tắc (dùng «người dẫn», «Hội đồng», «bạn»/«mình»). Một chỗ nên đổi: `src/features/council/libraryCopy.ts:39` «nhịp bên trong» thành «tâm thế của bạn» / "your inner state". Câu riêng tư ở `src/features/oracle/historyCopy.ts:18`, `:23`, `:24` cần đi cùng bộ rà **[PL]** (tệp ghi là lấy nguyên văn từ nội dung đã rà; phiên này không đối chiếu lại).

## 4. Câu giá trị và ba lý do trên màn chào

Tính năng làm chỗ dựa: lá hôm nay; 13 người dẫn đang hiện (`src/features/chat/__tests__/guideRoster.test.ts:44`), trong đó dữ liệu ghi 10 `free`, 3 `premium-preview`; Nhật ký; Hội đồng 1 lượt mỗi ngày; xem thử không tài khoản (bật mặc định, `src/runtimeConfig.ts:86`, chỉ thấy lá, không có nghĩa). Vì vậy không viết «13 người dẫn miễn phí».

### Câu giá trị (chọn một)

| | vi | en |
| --- | --- | --- |
| A (đề xuất) | Mỗi ngày một lá để dừng lại, người dẫn AI để kể, Nhật ký để viết. | A card a day to pause, AI guides to talk to, a journal to write in. |
| B | Kể điều đang ở trong lòng, rồi nhìn rõ hơn qua Tarot, người dẫn AI và Nhật ký. | Say what is on your mind, then see it more clearly with Tarot, AI guides and a journal. |
| C (giữ brand đã duyệt) | Bạn đồng hành AI cho những câu hỏi, cảm xúc và khám phá bản thân. | An AI companion for your questions, feelings, and self-discovery. |

Câu trong kế hoạch («… bớt rối, thấy bước tiếp theo») hứa một kết quả, và «lắng nghe» dễ hiểu là người thật: nếu dùng phải qua rà nội dung **[AT]**.

### Ba lý do (mỗi dòng chọn 1 phương án)

| Lý do | Phương án vi | en |
| --- | --- | --- |
| 1. Lá hôm nay | a) **Một lá cho riêng bạn mỗi ngày.** Lật, đọc một gợi ý, lưu lại nếu muốn. | A card of your own each day. Turn it, read a prompt, save it if you like. |
| | b) **Một phút dừng lại mỗi ngày.** Lá hôm nay mở đầu cho bạn. | A one-minute pause each day, starting with today's card. |
| 2. Người dẫn | a) **Người dẫn AI, mỗi người một cách trò chuyện.** | AI guides, each with their own way of talking. |
| | b) **Một chuyện, vài góc nhìn.** Hội đồng người dẫn AI, mỗi ngày một lượt. | One story, a few views. A Council of AI guides, once a day. |
| | c) **Chưa biết hỏi ai? Kể với Oracle trước.** | Not sure who to ask? Tell Oracle first. |
| 3. Góc riêng | a) **Một góc để viết.** Ghi lại tâm trạng và điều muốn nhớ. | A place to write. Note your mood and what you want to remember. |
| | b) **Nhật ký không gửi nội dung cho AI.** **[PL]** | Your journal text is not sent to AI. |
| | c) **Lá số tính ngay trên máy.** **[PL]** | Your birth chart is calculated on your device. |

## 5. Cần Owner quyết

1. Chốt «người dẫn» thay mọi «người dẫn đường», «guide», «Persona»?
2. Chốt «Hội đồng» thay «Council» trong câu tiếng Việt?
3. Gói không trả tiền gọi «gói Free» hay «Gói miễn phí»?
4. Câu giá trị A, B hay C; ba lý do chọn phương án nào?
5. Cho gộp ba ghi chú «soạn sẵn» trên kết quả Tarot còn một dòng (sau khi rà **[PL]**)?
