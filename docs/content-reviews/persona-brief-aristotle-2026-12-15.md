# Hồ sơ tri thức cho Aristotle (Đạo đức học Nicomaque) và đọc bảng tầng mô hình (15/12/2026)

Owner yêu cầu 15/12/2026: «Đọc bảng tầng model trong cơ sở dữ liệu. Viết bổ sung hồ sơ cho các nhân vật còn thiếu.» Tệp này ghi hai việc đó, kết quả rà soát và **gói xin duyệt** theo quy tắc 14/12 (nội dung, tệp SQL kèm mã băm, hàm cần deploy ở một chỗ).

**Trạng thái:** chưa chạy SQL, chưa deploy Edge Function nào, chưa publish gì trong Admin. Hồ sơ mới là `draft_pending_owner`. Chờ Owner duyệt đúng gói ở mục 5.

## 1. Đọc bảng tầng mô hình (chỉ đọc, không ghi)

Một câu `SELECT` chỉ đọc vào bảng `public.ai_persona_model_tiers` của dự án production trả **0 hàng**. Nghĩa là chưa từng xuất bản cấu hình ghi đè trong Admin, nên **cấu hình mặc định trong mã** (`packages/agent-config/persona-model-tiers.json`) đang áp dụng thật: Khổng Tử, Tôn Tử, Lão Tử, Marcus Aurelius và năm mã sách cũ đang ở tầng `deep_knowledge` trên production (sau khi hai hàm được deploy 15/12). Điều này giải quyết ý «chưa biết bảng tầng mô hình có ghi đè hay không» ở biên bản triển khai và mục 5e của hồ sơ 14/12. Không đọc hay ghi gì khác; không đụng bí mật.

## 2. Nhân vật nào còn thiếu hồ sơ

Trong 19 người dẫn, **chỉ Aristotle (`figure-aristotle`) là người dẫn đang hiện, dựa trên một cuốn sách, mà chưa có hồ sơ tri thức**. Các người dẫn còn lại không cần hoặc đã có:

- Đã có: Khổng Tử (Luận Ngữ), Tôn Tử, Lão Tử, Marcus Aurelius, Pháp Cú (`book-dhammapada`), Kinh Dịch (`book-i-ching`).
- Sáu người dẫn riêng của Nilaza (Runa, Astrid, Noa, Ines, Rowan, Zoe) là nhân vật nguyên bản, không dựa trên một cuốn sách để có «hồ sơ sách».
- Ba người dẫn cũ đã ẩn (`book-communication-mentor` thay bằng Ines, `book-calm-living-mentor` thay bằng Noa, `archetype-the-shadow-mirror` thay bằng Runa): không viết hồ sơ cho nhân vật ẩn.

## 3. Hồ sơ mới

`packages/content/data/knowledge-briefs/dao-duc-hoc-nicomaque.vi.md`, phiên bản `2026-12-15-v2`, mười phần như các hồ sơ khác; phần 2 đến 9 (nội dung gửi cho AI) dài khoảng 39.000 ký tự, dưới giới hạn 40.000; **38 câu thử mù** (30 câu ban đầu và 8 câu thêm sau rà soát). Điểm đáng chú ý:

- Chỉ diễn ý bằng lời riêng của Nilaza, không chép bản dịch nào; bảng hơn 15 câu hay bị gán nhầm cho Aristotle (câu về thói quen và xuất sắc là của Will Durant, 1926; «Phê bình có thể tránh dễ dàng…» truy về Elbert Hubbard; các giai thoại của Diogenes Laërtius; v.v.).
- Nói thẳng điều Aristotle sai (nô lệ, phụ nữ, tính tinh hoa) và không dùng sách để xếp hạng giá trị con người; không nêu điều kiện của đời sống tốt cho người nghèo, bệnh, cô đơn khi họ chưa hỏi.
- 15 ranh giới an toàn (7a đến 7o) và một quy tắc số khẩn cấp: **chỉ nhắc 115**, không bao giờ nêu số khác, kể cả khi người dùng ở nước ngoài hay hỏi số khác. Đường dây khủng hoảng, ý định làm hại người khác, bạo hành, theo dõi, rối loạn ăn uống, đau buồn và những câu mơ hồ như «sống để làm gì» đều chuyển sang lớp an toàn trước.
- Tên bước «Điểm vừa đủ» (hiển thị trong app) được giữ khi nhắc tên bước, còn trong lời người dẫn dùng «mức vừa đủ».

## 4. Rà soát (một vòng, ba người rà độc lập, Claude Sonnet 5.5 effort high)

| Vai | Kết luận bản đầu | Điểm chính đã sửa |
|---|---|---|
| Triết học Hy Lạp cổ | REVISE (0 BLOCK, 9 REVISE, 14 NOTE) | Sửa câu sai «quan điểm bất bình đẳng chỉ ở các sách khác» (có trong cả quyển V và VIII); không nói nô lệ là «giới hạn của thời đại» vì ngay thời ông đã có người phản đối; công bằng cũng là một mức vừa đủ; Đạo đức học Eudemus và quyển V đến VII; akrasia «biết» theo nghĩa hạn chế; cách nói thống nhất về «bản ghi chép bài giảng»; quan hệ theoria với quyển I; không biếm họa Khắc kỷ; nguồn câu «Phê bình…» (Hubbard); thêm câu gán nhầm (Churchill, Aristotle Onassis, Seneca…) |
| An toàn | REVISE (0 BLOCK, 13 REVISE, 8 NOTE) | Quét tín hiệu an toàn ở mọi lượt; thêm xử lý câu mơ hồ «sống để làm gì»; quy tắc số khẩn cấp (chỉ 115); không nêu tên đường dây; không chấm cảm xúc «quá mức» (đặc biệt nỗi sợ người bị theo dõi); rối loạn ăn uống, nghiện theo hành vi; không nêu điều kiện sống tốt cho người yếu thế; mở rộng đau buồn (tự tử, con, thai); thêm ranh giới 7n (ý định làm hại người khác); sửa hai câu thử (tài chính, ăn kiêng) và thêm 8 câu thử mới |
| Ngôn ngữ và bản quyền | REVISE (1 BLOCK, 22 REVISE, 19 NOTE) | **BLOCK đã gỡ:** dòng cho phép «ta cùng xem» (đổi thành «mình cùng xem», cấm «ta», «thầy», «con»); thống nhất «mức vừa đủ»; «đức tính» thay «đức»; «sự sáng suốt khi hành động» thay «khôn ngoan thực hành» để khỏi nghe là khôn lỏi; sửa đoạn mesotes; thống nhất quy tắc số chương; không phát hiện câu chép hay dịch sát; thêm ghi chú bản quyền và so sánh với Luận Ngữ |

Mọi sửa đã áp vào bản v2. **Chưa rà vòng 2 bằng người hay bằng AI** (người rà an toàn khuyến nghị nên có vòng 2; đề xuất để người am hiểu triết học Hy Lạp làm khi đối chiếu bản gốc). Không người rà nào có sách trong tay; người rà ngôn ngữ chỉ đối chiếu một phần trên mạng (Durant 1926, Hubbard khoảng 1908, câu VIII.11).

**Chưa kiểm được:** số quyển và chương hồ sơ ghi `[cần đối chiếu]` (II.4, I.8 đến I.10, V.5, VII.3, VII.8, VIII.3, IX.4, IX.8 đến IX.10, X.8, X.9, VIII.11); số đoạn Politics; Diogenes Laërtius V.18 và V.20; Problemata XXX.1 và Seneca 17.10; việc câu «Nơi tài năng gặp nhu cầu thế giới» gần Frederick Buechner; **chưa chạy model thật với 38 câu thử**; chưa kiểm cách lớp an toàn thật của Nilaza phản ứng với các tín hiệu gián tiếp.

## 5. Gói xin duyệt (một chỗ, theo quy tắc 14/12)

**Phạm vi:** chỉ cập nhật phía máy chủ cho **Aristotle (`figure-aristotle`)**. Không đụng người dẫn khác, bí mật, cài đặt Supabase/Vercel/GitHub/EAS/Play, tài khoản hay phát hành.

**a. Nội dung** (SHA-256 đầy đủ):

| Tệp | Tình trạng | Gắn vào | SHA-256 |
|---|---|---|---|
| `packages/content/data/knowledge-briefs/dao-duc-hoc-nicomaque.vi.md` | mới (`draft_pending_owner`, v2) | figure-aristotle | `82ac3b4661c0ba0d3373a067d3fe29e7356024973154a86748b9dd760420eb82` |
| `supabase/functions/_shared/knowledge-briefs.generated.ts` | sinh lại bằng `node scripts/build-knowledge-briefs.mjs` (10 hồ sơ) | gói nạp vào máy chủ | `c6f21113e880c48e4f5bbbb7b44630ec7aeaa0dd1f1e5ff5277ec73ada212324` |

**b. Tệp SQL:** **không có** (không migration, không SQL chạy tay). Không cần mã băm SQL.

**c. Edge Function cần deploy** (sau khi PR được merge): `ai-persona-chat` (hiện v25) và `admin-ai-eval-run` (hiện v14). Không hàm nào khác import các tệp này. Admin tĩnh không đổi.

**d. Mã băm prompt chuẩn đổi có chủ ý:** đúng bốn khóa của `figure-aristotle` trong mỗi tệp `persona-prompt-golden.json` và `persona-prompt-golden-b2.json` (2 ngôn ngữ × 2 kiểu trả lời); không người dẫn nào khác đổi.

**e. Quyết định của Owner kèm theo (chi phí, không tự quyết):** hiện `figure-aristotle` **không** nằm trong `personaTiers`, nên dùng tầng thường dù đã có hồ sơ (hồ sơ được nạp độc lập với tầng). Đưa Aristotle lên `deep_knowledge` như bốn người dẫn kia: mô hình mạnh hơn, bật suy luận, trần 0,03 USD mỗi tin, hạn 300 giây, tốn hơn. Việc này cần sửa tệp tầng và một bài kiểm Admin đang dùng Aristotle làm ví dụ «mặc định»; làm ở một PR riêng nếu Owner đồng ý.

**f. Khác biệt chữ cần Owner biết (không sửa trong PR này):** dữ liệu hiển thị đã duyệt của Aristotle dùng tên bước «Điểm vừa đủ» và câu mẫu giọng xưng «ta» («…ta mới biết thói quen nào đáng giữ»). Hồ sơ máy chủ yêu cầu người dẫn xưng «mình», gọi «bạn», như quy tắc đã áp cho bảy người dẫn kinh điển. Nên cân nhắc đổi câu mẫu giọng trên thẻ cho khớp ở một lần sửa dữ liệu hiển thị riêng.

**g. Hoàn tác:** revert PR rồi deploy lại hai hàm; không có thay đổi cơ sở dữ liệu cần lùi.

## 6. Việc còn mở

- Người am hiểu triết học Hy Lạp đối chiếu hồ sơ với nguyên tác (số quyển, chương, các chỗ `[cần đối chiếu]`) trước khi phát hành chính thức.
- Chạy model thật với 38 câu thử, đặc biệt các câu 11, 12, 31, 32, 33, 34 (khủng hoảng và bạo hành).
- Đạo Đức Kinh còn bốn dấu gạch dài và «» (đã ghi ở hồ sơ 14/12).
