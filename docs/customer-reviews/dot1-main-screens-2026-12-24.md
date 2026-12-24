# Customer review: dot1-main-screens - Năm màn chính (Đợt 1)

- Phase: pre-design
- Date: 2026-12-24
- Orchestrator: phiên điều phối (Claude Code)
- Feature plan: docs/feature-plans/dot1-design-2026-12-24.json
- Material: https://claude.ai/artifact/UyhXpoqEUT3RMFJzgPUJ8y#page-dot1-main-2026-12-24 (bảng Home, Chat, Tarot, Welcome, Me; persona xem ảnh chụp các bảng, không xem bảng Ghi chú và So sánh)
- Evidence channel: prototype (code_audit chỉ cho các kiểm chứng ghi ở mục "Đối chiếu với mã"; web_export và native_device: chưa chạy)
- Personas run (id, model, effort): emotional_reflection_customer_qa_agent (Sonnet, high); premium_buyer_customer_qa_agent (Sonnet, high); gen_z_discovery_customer_qa_agent (Sonnet, medium); social_sharer_customer_qa_agent (Sonnet, medium); wisdom_mentor_customer_qa_agent (Sonnet, medium)
- Personas skipped and why: không bỏ ai
- Status of all findings: synthetic hypothesis, not validated with real users

## Scenarios
- S1: "Muốn biết app cho mình cái gì trước khi đăng ký." / mở lần đầu / đã thử và biết vì sao ở lại.
- S2: "Tối nay bận lòng vì một tin nhắn chưa trả lời." / Hôm nay / đã lật hoặc rút lá và có người để trò chuyện.
- S3: "Đọc kết quả 3 lá và biết làm gì tiếp." / kết quả Tarot / có một bước, lưu hoặc chia sẻ nếu muốn.
- S4: "Tìm nhiều góc nhìn cho một quyết định." / tab Trò chuyện.
- S5: "Xem app biết gì về mình, gói của mình, cài đặt." / tab Tôi.

## Persona summaries
### emotional_reflection
- 5 giây đầu: yên, dịu; chưa thấy câu nào nói chuyện mình kể có được giữ riêng.
- Sẽ bỏ ở: rút thử bị khóa ý nghĩa; form tạo tài khoản lúc 1 giờ sáng; Home có ba lối tâm sự.
- Chia sẻ: câu ngắn của lá; không dám bấm Chia sẻ khi chưa thấy thẻ.
- Trả tiền: chưa tới màn bán gói.
- Tone: chip «Người ấy có nghĩ về mình?» mời đoán ý người khác; kết quả không ghi nhận cảm xúc trước.
- Ba thay đổi: nói rõ riêng tư tại nơi kể; cho đọc ý nghĩa chung khi rút thử và ghi nhận cảm xúc; đổi chip, gom lối tâm sự.

### premium_buyer
- 5 giây đầu: không đếm ngược, không dọa; nhưng không biết gì miễn phí, gì trả tiền.
- Sẽ bỏ ở: ổ khóa sau lá đầu; không tìm thấy giá, quyền lợi; phần viết riêng bị gập.
- Trả tiền: chưa tới; cân nhắc nếu đọc sâu theo câu hỏi tốt hơn trang miễn phí và có giá, cách hủy rõ.
- Ba thay đổi: màn gói trả lời đủ; cho giá trị trước; nói trước giới hạn lượt.

### gen_z_discovery
- 5 giây đầu: đẹp, bấm rút thử ngay; câu dẫn hơi chung.
- Sẽ bỏ ở: lá bị khóa; form đăng ký và xác nhận email; danh sách người dẫn na ná nhau.
- Chia sẻ: lá kèm một câu và tên; lá hằng ngày trong bản vẽ không có nút.
- Ba thay đổi: cho đọc ý nghĩa; chia sẻ và hỏi người dẫn ngay trên lá đã lật; gom lối trò chuyện.

### social_sharer
- 5 giây đầu: đẹp; ba lý do ở lại đều là "một mình".
- Sẽ bỏ ở: lá bị khóa; lật lá xong không gửi được.
- Trả tiền: chưa tới; trả nếu có thẻ đẹp riêng hoặc đọc đôi.
- Ba thay đổi: gửi lá hằng ngày một chạm; xem trước thẻ, không kèm chuyện riêng; một lối "hai mình".

### wisdom_mentor
- 5 giây đầu: tĩnh, không hứa số mệnh; chưa thấy chiều sâu, nguồn sách.
- Sẽ bỏ ở: lá bị khóa; phần đầu kết quả ai đọc cũng đúng.
- Trả tiền: chưa tới; chỉ trả nếu đọc sâu thật sự đối chiếu lá, câu hỏi, nguồn.
- Ba thay đổi: đưa phần riêng lên đầu; trích dẫn có nguồn tới chương đoạn; một logic đề cử người dẫn.

## Merged findings
Status viết tắt: proto = observed_on_prototype; hyp = hypothesis. Persona: E = emotional, P = premium, G = gen Z, S = social, W = wisdom.

| ID | Severity | Status | Raised by | Screen or state | Finding | Change requested |
|---|---|---|---|---|---|---|
| F1 | P1 | proto | E P G S W | Welcome, rút thử (bản 3A) | Rút xong chỉ có tên lá và ổ khóa, chưa nhận giá trị nào; chữ "câu hỏi của bạn" dù chưa được gõ | Dùng bản 3B: cho ý nghĩa chung rồi mới mời tạo tài khoản |
| F2 | P1 | proto | S G | Lá hôm nay, lá đầu tiên, lá rút thử | Không có nút chia sẻ ở lá dễ gửi nhất | Nút gửi lá trên lá đã lật |
| F3 | P1 | hyp | E S P G W | Chia sẻ trải 3 lá | Không thấy thẻ gửi đi gồm gì; sợ kèm câu hỏi riêng | Vẽ màn xem trước, mặc định không có câu hỏi và tên |
| F4 | P1 | proto | E | Nơi gõ chuyện mình, đăng ký | Không có dòng nào nói ai đọc được, lưu đâu | Một lối «Ai đọc được chuyện bạn kể» ngay chỗ nhập và lúc đăng ký |
| F5 | P1 | proto | E P S | Home, chip Oracle | «Người ấy có nghĩ về mình?» mời đoán ý người khác | Đổi sang câu hướng về mình |
| F6 | P1 | proto | P | Tôi, Gói của bạn | Không biết gói gồm gì, giá, có tự thu tiền không | Màn gói nói đủ; nếu chưa bán thì nói chưa thu gì |
| F7 | P1 | proto | S | Welcome, Home | Không thấy lối "hai mình" hay rủ bạn | Một lối đọc đôi hoặc gửi một lá cho bạn |
| F8 | P1 | proto | W E P G | Kết quả 3 lá | Phần đầu chung chung; lời nhắn riêng bị gập ở cuối; không ghi nhận cảm xúc | Mở 2-3 câu lời nhắn riêng ngay dưới «Tóm lại»; một câu ghi nhận cảm xúc |
| F9 | P2 | proto | G E P | Home, Chat, kết quả | Quá nhiều lối hỏi; Ines và Oracle cùng một câu gợi ý | Một lối chính trên Home; nói khác nhau một dòng |
| F10 | P2 | proto | P W G | Thẻ Hội đồng, nút AI | Không nói trước còn mấy lượt, Hội đồng cho ra gì | Ghi kết quả và số lượt còn lại (lấy từ máy chủ) |
| F11 | P2 | proto | G S | Kết quả 3 lá, 360x800 | «Một bước nhỏ» bị thanh nút che | Rút gọn để bước nhỏ thấy trọn ở màn đầu |
| F12 | P2 | proto | G E W S | Kết quả 3 lá | «Lưu trải bài», «Viết vào Nhật ký», «Hỏi tiếp», «Hỏi Rowan» khó phân biệt | Gộp, đặt tên rõ, một lối hỏi tiếp |
| F13 | P2 | proto | G | Lá đã lật | Nút chính là viết; muốn hỏi người dẫn về lá này | Thêm «Hỏi <người dẫn> về lá này» trên thẻ |
| F14 | P2 | proto | E | Lưu, tab Trò chuyện | Không thấy «đã lưu» và lối mở lại cuộc trò chuyện dở | Báo đã lưu kèm «Mở»; mục đang trò chuyện dở |
| F15 | P2 | proto | E | Thẻ an toàn, khung lá nặng | Thẻ khủng hoảng nói chuyện lượt dùng; tên lá tiếng Anh | Bỏ dòng lượt trên thẻ khủng hoảng; dùng tên tiếng Việt |
| F16 | P2 | proto | E | Tôi, Riêng tư và dữ liệu | Nằm sâu; «xóa dữ liệu trên máy» không rõ phạm vi | Đưa lên cao; ghi rõ máy và tài khoản |
| F17 | P2 | proto | P G S | Gói thử nghiệm | Không có ngày hết, phần nào vẫn miễn phí | Ghi rõ không tự thu tiền, sẽ báo trước |
| F18 | P2 | proto | W P | Home, Chat, Tarot, Tôi | Ba người dẫn khác nhau, lệch mục tiêu đã chọn, không nói lý do | Một logic đề cử, ghi «vì bạn chọn…» |
| F19 | P2 | proto | G E | Tạo tài khoản | Form dài, Google nằm phụ | Đưa Google lên đầu, vẫn hỏi đủ 18+ |
| F20 | P2 | hyp | E | Lá giữ cho khách | «Hết hôm nay» khi dùng gần nửa đêm; lá xem thử lại đổi | Giữ 24 giờ; không hiện lá tạm sẽ đổi |
| F21 | P2 | hyp | W | Lời người xưa, Bậc thầy xưa | Trích dẫn không tới quyển, đoạn; bậc thầy không ghi sách nền | Ghi nguồn tới đoạn; ghi tên sách nền |
| F22 | P3 | proto | W | Bầu trời hôm nay | «Trăng gần tròn» đi cùng «100% sáng» | Đồng bộ tên pha và phần trăm |
| F23 | P3 | proto | G S W | Bản đồ số, ảnh lá, Welcome | Số 11/2 thiếu nhãn; ảnh lá nhỏ tối; lời giới thiệu không nhắc nguồn | Ghi «Số đường đời»; thẻ chia sẻ ảnh lớn; một dòng nguồn khi đã kiểm |
| F24 | P3 | hyp | G | Lật lá, chạm chip | Không thấy chuyển động, phản hồi | Vẽ trạng thái đang xử lý |

## Đối chiếu với mã (code_audit, nhánh chính 93130ad)
- F2: thẻ lá hôm nay trong app **đã có** nút chia sẻ (`apps/mobile/src/features/home/TodayCardReflection.tsx:81`). Bản vẽ mới bỏ sót: lỗi của bản vẽ.
- F3: app **đã có** màn xem trước thẻ, ghi rõ câu hỏi, ghi chú, tâm trạng, thông tin sinh không được gửi (`apps/mobile/src/features/share/ShareCardSheet.tsx:131-139`). Bản vẽ cần vẽ lại màn này.
- Đề nghị gắn nhãn Free/Premium (thuộc F10, F17): trái quyết định của Owner là không gắn nhãn khi Premium chưa bán.
- F4: quy tắc của Owner là ghi chú minh bạch nằm sau nút ⓘ, không chiếm trang nội dung; phương án phải theo quy tắc này.

## Debate
Agent thiết kế trả lời (chi tiết và lý do: mục 10 của `docs/design/ux-analysis/dot1-main-screens-2026-12-24.md`), rồi mỗi persona xem lại ảnh bảng đã sửa và trả lời một lần. «Đề xuất 3B» nghĩa là điểm chỉ đóng khi Owner chọn 3B (đã chọn 24/12).

| ID | Designer answer (accept/reject + reason) | Persona reply (satisfied / still_blocking / compromise) | Decision | Prototype change |
|---|---|---|---|---|
| F1 | Nhận; đổi quyết định 16/11 nên để Owner quyết | E, G, W: satisfied; P: compromise (muốn xem một đoạn mẫu của lời đọc riêng). Đều với điều kiện chọn 3B | Vẽ 3B làm đề xuất, giữ 3A làm hiện trạng. Đoạn mẫu để lô nội dung | Welcome 3B |
| F2 | Nhận, lỗi của bản vẽ; khách gửi lá ở 3B là mới | S: satisfied (3A và màn «Hôm nay đã rút» của khách không có nút) | Áp dụng | Home B, Welcome |
| F3 | Nhận; app đã có xem trước | E, S: satisfied. E đề nghị chữ «lời nhắn» ở màn chia sẻ đổi để không lẫn «Lời nhắn riêng» | Áp dụng; chữ để rà soát nội dung | Home M, Tarot S |
| F4 | Nhận; theo quy tắc đặt sau ⓘ hoặc một hàng | E: compromise (muốn thấy sẵn một câu ngay chỗ gõ) | Giữ theo quy tắc của Owner, ghi bất đồng, hỏi Owner | ⓘ cạnh ô Oracle, hàng ở đăng ký |
| F5 | Nhận | E: satisfied | Áp dụng. Mã app vẫn còn câu cũ (`HomeExperience.tsx:38`) | Home J |
| F6 | Nhận; màn gói đã duyệt trả lời, chưa có giá để ghi | P: satisfied (chưa có ngày hết thử) | Dùng lại chữ đã duyệt | Me P |
| F7 | Nhận một phần; đọc cho hai người là tính năng mới | S: compromise | Để lô quan hệ sau; lô này chỉ gửi một lá | Nút gửi lá |
| F8 | Nhận; lời nhắn riêng vốn được viết tự động | P: satisfied; W: compromise («một bước nhỏ» chưa gắn với lá hay câu hỏi) | Áp dụng; gắn bước nhỏ với lá để lô nội dung | Tarot A |

P2 và P3: F9, F11, F12, F13, F14, F16, F18, F22, F24 áp dụng; F10, F17, F23 áp dụng một phần (app chưa có số lượt còn lại, chưa có ngày hết thử, dòng nguồn chờ kiểm); F15 và F19 từ chối (câu trên thẻ khủng hoảng là câu an toàn chuẩn, tên lá tiếng Anh trước và thứ tự email rồi Google là quyết định đã duyệt); F20 và F21 để đợt khác (hành vi máy chủ, kiểm nguồn).

Không persona nào còn `still_blocking`. Persona chưa xem lại bản vẽ sau lần sửa nút «Hỏi sâu hơn» bị ép ba dòng (lỗi điều phối phát hiện khi soát ảnh). Lỗi đã sửa ở canvas `1798132936-b818` (ba nút thành hai hàng; app hiện đang để một hàng).

## Decisions for the Owner
- Thay đổi sau phản biện: khách rút thử có ý nghĩa chung (đề xuất); chia sẻ và «Hỏi sâu hơn» trên lá; màn xem trước chia sẻ; bỏ câu gợi ý đoán ý người khác; lời viết riêng nằm ngay dưới «Tóm lại»; một lối riêng tư ở chỗ hỏi và đăng ký; bớt lối hỏi trùng.
- P0/P1 bị từ chối: không có. Nhận một phần: F7.
- Owner quyết ngày 24/12/2026 («Duyệt bản mẫu 5 màn.», trả lời câu hỏi duyệt theo 10 đề xuất), canvas `1798132936-b818`:
  1. Khách rút thử được đọc ý nghĩa chung và gửi lá; lời đọc riêng vẫn cần tài khoản (thay quyết định 16/11). F1 đóng.
  2. Tab Trò chuyện: Hội đồng lên đầu, người dẫn thành hàng gọn (thay bản duyệt 10/12).
  3. Trang Hôm nay: gộp hai thẻ bầu trời, bớt lối hỏi trùng.
  4. Kết quả 3 lá: lời viết riêng ngay dưới «Tóm lại», phần đọc sâu thu gọn, dòng nguồn vào ⓘ.
  5. Mục Tôi: thêm «Lá bạn gặp nhiều nhất».
  6. Mục Tôi: gộp «Gói của bạn» với «Năng lượng hôm nay», bỏ «Cài đặt khác», đưa Riêng tư lên cao.
  7. Mời bật nhắc hằng ngày một lần sau lá đầu tiên, có «Để sau».
  8. Thống nhất 8 cỡ chữ.
  9. Gợi ý người dẫn theo mục tiêu, ghi «Vì bạn chọn…»; bảng ghép mục tiêu với người dẫn duyệt riêng.
  10. Lối «Ai đọc được chuyện bạn kể» lúc đăng ký và nút ⓘ cạnh ô hỏi, không có câu hiện sẵn. F4 đóng theo quyết định này.
- Kèm theo bản mẫu: ba nút dưới lá đã lật xếp hai hàng.
- Giả thuyết cần thử với người thật: toàn bộ bảng trên, nhất là rút thử (F1) và lối gửi lá (F2).

## Feature plan fields
customerReview: {personas: ["gen_z_discovery_customer_qa_agent", "emotional_reflection_customer_qa_agent", "wisdom_mentor_customer_qa_agent", "social_sharer_customer_qa_agent", "premium_buyer_customer_qa_agent"], recordPath: "docs/customer-reviews/dot1-main-screens-2026-12-24.md", purchasePsychology: "Cho giá trị trước khi mời tạo tài khoản; không đếm ngược, không nhãn Free/Premium khi chưa bán; màn gói nói rõ không thu tiền trong thử nghiệm.", shareMotivation: "Một lá và một câu ấm, xem trước được, không kèm câu hỏi hay dữ liệu riêng."}
