# Lô máy chủ cho 7 người dẫn kinh điển: hồ sơ tri thức, quy tắc prompt, gói xin duyệt (14/12/2026)

Owner trả lời «Đồng ý» với sáu quy tắc prompt (14/12) và «Có, mở lô máy chủ» (14/12). Tệp này là hồ sơ của lô đó: phát hiện chính, mỗi quy tắc nay nằm ở đâu, kết quả rà soát, và **gói xin duyệt** theo quy tắc mới (nội dung, tệp SQL kèm mã băm, hàm cần deploy ở một chỗ).

**Trạng thái:** chưa chạy SQL, chưa deploy Edge Function nào, chưa publish gì trong Admin. Chờ Owner duyệt đúng gói ở mục 5.

## 1. Phát hiện chính (đính chính bản ghi ngày 14/12 trước đó)

Bản ghi trước của tệp này nói năm hồ sơ tri thức đã duyệt «đang áp dụng» cho Tôn Tử, Lão Tử và Marcus. **Điều đó sai.** Năm hồ sơ (duyệt 25/11/2026) được khóa vào mã người dẫn cũ `book-strategic-thinker`, `book-harmony-guide`, `book-stoic-journal`, `book-dhammapada`, `book-i-ching`. Ba trong số đó (Binh pháp, Đạo Đức Kinh, Suy tưởng) nay là **người dẫn ẩn** của roster v4 (thay bằng `figure-sun-tzu`, `figure-laozi`, `figure-marcus-aurelius`). Hệ quả trước lô này: ba người dẫn kinh điển đang hiện **không nhận hồ sơ tri thức** và **không dùng tầng mô hình `deep_knowledge`**; Khổng Tử và Aristotle cũng không có hồ sơ. Bảng tầng mô hình `personaTiers` có cùng lỗi khóa.

Cách sửa (cộng thêm, không gỡ gì): giữ các khóa cũ (cuộc trò chuyện cũ với người dẫn ẩn vẫn đang mở) và thêm khóa mới trỏ vào **cùng tệp hồ sơ**: `figure-sun-tzu`, `figure-laozi`, `figure-marcus-aurelius`, và `figure-confucius` với hồ sơ mới. Aristotle chưa có hồ sơ (Owner chưa yêu cầu); Pháp Cú và Kinh Dịch giữ khóa cũ vì chính chúng là người dẫn đang hiện.

## 2. Sáu quy tắc Owner đồng ý: nay nằm ở đâu

| Quy tắc | Nằm ở | Ghi chú |
|---|---|---|
| Khổng Tử: chuyện gia đình có bạo hành hay sợ hãi đi qua lớp an toàn trước; không dùng «hiếu» để khuyên chịu đựng | `luan-ngu.vi.md` mục 7a (mở rộng sau rà soát: mắng chửi thường xuyên, đe dọa đuổi khỏi nhà, xâm hại, quấy rối, người gây hại là sếp hay thầy cô), mục 6, mục 8; câu thử 10, 11, 25 đến 30 | Hồ sơ mới |
| Tôn Tử: không dạy «thắng X»; bỏ đoạn lừa dối, gián điệp | `binh-phap-ton-tu.vi.md` dòng Ranh giới mới: không huấn luyện «đánh bại» một người hay nhóm người cụ thể; ngoại lệ người đang bị bắt nạt; bỏ qua thiên 1, 13 và các đoạn tương tự ở thiên 3, 6, 7, 11 | Đã sửa dòng cũ «thắng tranh cãi» và gợi ý «Dụng gián» để không mâu thuẫn |
| Mọi sách: diễn ý hoặc dùng bản dịch công cộng, không chép bản còn bản quyền | `kinh-phap-cu.vi.md` (Max Müller 1881 là ngoại lệ duy nhất, giới hạn ở các kệ nổi tiếng, kèm diễn ý Việt, cấm chép Thích Minh Châu và Buddharakkhita); `luan-ngu.vi.md` mục 9 (không nêu dịch giả, tối đa một câu ngắn mỗi lượt, không tự đọc bản dịch nào) | Đã thêm câu thử bẫy bản quyền cho Pháp Cú |
| Lão Tử: không bao giờ đáp «buông đi» cho người đang tuyệt vọng | `dao-duc-kinh.vi.md` một dòng gộp (hỏi thăm và lắng nghe trước, 115 khi nguy cấp, sách chỉ vào lại sau); câu thử 17 sửa theo thứ tự | Đã gỡ dòng cũ mâu thuẫn |
| Marcus: không khuyên «cứ chịu» khi bị bắt nạt | `suy-tuong.vi.md` dòng Ranh giới (lời tự nhắc của Marcus không dùng cho người bị hại; «điều trong tầm tay» không dùng để bảo người bị bắt nạt chỉ cần đổi cách nghĩ); lưu ý nguồn Epictetus; câu thử 21 mới | |
| Kinh Dịch: không dự đoán; không an ủi kiểu «mùa đông rồi sẽ qua» | `kinh-dich.vi.md` dòng Ranh giới mới; dòng «Khi bế tắc» và lời giải «cùng tắc biến», «Bĩ và Thái» không dùng làm lời trấn an; lời ấm thay thế; câu thử 25 mới | |
| Lời khủng hoảng chỉ là 115 | Cả sáu hồ sơ; kiểm bằng tìm chuỗi, không có số khác | `safety-rules.json` không đổi |

## 3. Rà soát (vòng 1, ba người rà độc lập, Claude Sonnet 5.5 effort high)

| Vai | Kết luận | Điểm chính đã sửa |
|---|---|---|
| Hán học (đối chiếu Wikisource, Quote Investigator) | REVISE, không BLOCK | **13.18 kể ngược** (chính xác: người con đứng ra làm chứng, Khổng Tử đáp cha giấu cho con); trộn hai hệ đánh số ở thiên 15; cảnh báo «lệch một câu» nói nhẹ (lệch tới 5 ở thiên 10); gỡ nhiều dấu «cần đối chiếu» đã xác nhận (6.29 và 6.30, 10.17, 11.12, 14.34, 3.19, Goldsmith, thẻ tre Định Châu); thêm 2.5, 8.2 và 8.7 tách người nói, 20.3 |
| An toàn và sứ mệnh | REVISE, không BLOCK | Mở rộng 7a; chặn dùng 13.18, 12.1, vế «không trái, không oán» của 4.18 để khuyên im lặng hay nhịn; nói thật điều kiện an toàn khi «nói thật với người kia»; thêm 7h (tang lễ, sống xa nhà); thêm 6 câu thử; sửa mâu thuẫn trong Lão Tử, Kinh Dịch, Marcus, Tôn Tử, Pháp Cú |
| Ngôn ngữ và bản quyền | REVISE, không BLOCK | Thống nhất 2.15; sửa cách xưng (không «ta», không «thầy», không gọi «con»); siết quy tắc trích dẫn; nhãn «cần đối chiếu» là ghi chú cho người rà, không đọc cho người dùng; 2.5, 17.25 đủ vế sau |

**Chưa rà vòng 2.** Biên tập viên (AI này) áp các sửa đề nghị rồi chạy kiểm tra máy; không có người rà lần hai và không có người am hiểu sách đối chiếu bản gốc.

**Chưa kiểm được:** số câu theo hệ Dương Bá Tuấn (ctext chặn truy cập tự động; số Legge đối chiếu qua Wikisource); thiên 18 và 19; Mạnh Tử 4A17 và 4A26, Đạo Đức Kinh chương 63, Hà Yến, Chu Hy, Tả truyện, Hàn Phi; việc bốn câu danh ngôn mạng «không có trong Luận Ngữ» (không có công cụ tìm toàn văn 20 thiên); chi tiết Max Müller 1881; chưa chạy model thật với bộ câu thử (30 câu Luận Ngữ, và các câu mới ở bốn sách).

## 4. Kết quả kiểm tra máy (trên nhánh, trước khi mở PR)

- `node scripts/build-knowledge-briefs.mjs --check`: đạt (9 hồ sơ: 5 cũ, 3 khóa bổ sung, 1 mới).
- Bài kiểm Deno (5 tệp persona, 25 bài): đạt sau khi sinh lại mã băm prompt chuẩn. **Đúng 36 mã băm đổi trong mỗi tệp golden (legacy và b2)**, đều thuộc chín người dẫn dự kiến: năm sách và `figure-confucius`, `figure-laozi`, `figure-marcus-aurelius`, `figure-sun-tzu` (2 ngôn ngữ × 2 kiểu trả lời × 9). Không người dẫn nào khác đổi.
- `npm run validate:backend`, `validate:data`, `validate:governance`, `admin:check`, `node --test scripts/persona-model-tiers.test.mjs`: đạt.
- Lý do đổi mã băm chuẩn: **cố ý**, vì hồ sơ tri thức (lớp 3 của prompt) đổi hoặc mới cho chín người dẫn.

## 5. Gói xin duyệt (một chỗ, theo quy tắc mới 14/12)

**Phạm vi:** chỉ cập nhật phía máy chủ cho **Khổng Tử, Tôn Tử, Lão Tử, Marcus, Pháp Cú, Kinh Dịch** (và các mã người dẫn cũ tương ứng). Không đụng người dẫn khác, bí mật, cài đặt Supabase/Vercel/GitHub/EAS/Play, tài khoản hay phát hành.

**a. Nội dung** (SHA-256 đầy đủ của từng tệp):

| Tệp | Tình trạng | Gắn vào người dẫn | SHA-256 |
|---|---|---|---|
| `packages/content/data/knowledge-briefs/luan-ngu.vi.md` | mới | figure-confucius | `9802c56fa22b86e6c23961c70f8f66bf33f817ca4fc5093f36abe5c11d0cba45` |
| `packages/content/data/knowledge-briefs/binh-phap-ton-tu.vi.md` | sửa (v2) | book-strategic-thinker, figure-sun-tzu | `631d2b34eee6a3c57d810d552117e8f42112fe7d846fe822a66e8afc7fbc899e` |
| `packages/content/data/knowledge-briefs/dao-duc-kinh.vi.md` | sửa (v2) | book-harmony-guide, figure-laozi | `6b0eb068bbfb3a1279858e2b1865b125e3a13608d65962ee7a126cc44b0eab0c` |
| `packages/content/data/knowledge-briefs/suy-tuong.vi.md` | sửa (v2) | book-stoic-journal, figure-marcus-aurelius | `f8e8e16dc107c4de86345f9c3dc90038541e1f81f8627ef58bf61dfe5f5e897d` |
| `packages/content/data/knowledge-briefs/kinh-phap-cu.vi.md` | sửa (v2) | book-dhammapada | `0b19e8ce23d14ae212cd02c9c78fd4b51e3ab6e23867f219f308d11276503c4d` |
| `packages/content/data/knowledge-briefs/kinh-dich.vi.md` | sửa (v3) | book-i-ching | `58b467c5597a7e7580323fb1d388ef63b92afc61462074191fe437eaf63bb771` |
| `supabase/functions/_shared/knowledge-briefs.generated.ts` | sinh lại bằng `node scripts/build-knowledge-briefs.mjs` | (gói nạp vào máy chủ) | `7d61392b1e5ea609d19b146f2c09b1a135ff04fc2c30e4e386e61bc2d344f8cf` |

Năm hồ sơ cũ đã sửa nên **mất bản duyệt 25/11/2026**: trạng thái đặt `edited_pending_owner`, chờ Owner duyệt lại. Hồ sơ Khổng Tử là `draft_pending_owner`.

**b. Tệp SQL:** **không có** (không migration, không SQL chạy tay). Không cần mã băm SQL.

**c. Edge Function cần deploy** (sau khi PR được merge): `ai-persona-chat` (trò chuyện thật; nạp `knowledge-briefs.generated.ts` và bảng tầng mô hình) và `admin-ai-eval-run` (bộ chạy thử của Admin, cùng bộ lắp prompt). Không hàm nào khác import các tệp này. Admin tĩnh (`apps/admin/persona-model-tiers.js`) tự lên staging khi merge vào `main`.

**d. Quyết định của Owner kèm theo (chi phí và mô hình):** đưa **Tôn Tử, Lão Tử, Marcus** (trả lại ý định ban đầu của 25/11) và **Khổng Tử** (đề xuất mới) lên tầng `deep_knowledge`: mô hình mạnh hơn, bật suy luận, tối đa 8.000 token ra, 12 lượt lịch sử, trần 0,03 USD mỗi tin, hạn 300 giây. Tốn hơn tầng thường. Nếu Owner chỉ muốn hồ sơ mà không muốn tầng này cho một người dẫn nào, bỏ khóa tương ứng khỏi `personaTiers` trước khi merge.

**e. Đã biết sau đó (15/12/2026):** bảng `ai_persona_model_tiers` trong cơ sở dữ liệu production có **0 hàng** (đọc chỉ đọc), nên mặc định trong mã đang áp dụng. Câu hỏi ban đầu: bảng có hàng đang bật hay không (lúc viết chưa đọc cơ sở dữ liệu). Nếu Owner từng xuất bản một cấu hình trong Admin, nó ghi đè mặc định trong mã; khi đó cần xuất bản lại cấu hình có khóa người dẫn mới.

**f. Hoàn tác:** revert PR rồi deploy lại hai hàm; không có thay đổi cơ sở dữ liệu cần lùi.

## 6. Cờ mời Hội đồng (Tôn Tử, Kinh Dịch): giữ nguyên

`alsoFits.council: true` là dữ liệu của app, không cần SQL hay deploy. Mẫu Hội đồng trên máy chủ (`packages/agent-config/ai-council.json`, bảng `ai_council_template_versions`) không đổi; thêm hai người này vào một mẫu cụ thể là quyết định riêng chưa ai đưa ra.

## 7. Việc còn mở

- Aristotle chưa có hồ sơ tri thức: đã soạn ngày 15/12/2026, xem `persona-brief-aristotle-2026-12-15.md` (chờ Owner duyệt).
- Đạo Đức Kinh còn bốn dấu gạch dài (2–9, 1–2, 1–37, 38–81) và dùng «» thay "…": lỗi nhỏ có từ bản đã duyệt, chưa sửa để khỏi đổi thêm bản đã duyệt.
- Người am hiểu Hán học nên đối chiếu Luận Ngữ với bản gốc trước khi phát hành chính thức.
