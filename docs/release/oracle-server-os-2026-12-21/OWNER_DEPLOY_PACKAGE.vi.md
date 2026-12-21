# Gói xin duyệt deploy — hàm `ai-oracle-turn` (Máy chủ Oracle, 21/12/2026)

**Trạng thái: chưa deploy, chưa chạy SQL, chưa đặt bí mật.** Gói này chỉ để bạn đọc và duyệt. Deploy là việc cần duyệt **riêng** (CLAUDE.md), không nằm trong lần duyệt gộp `main`.

## 1. Đề xuất, nói gọn

| Bước | Việc | Cần bạn duyệt |
|---|---|---|
| 1 | Duyệt gộp PR «Máy chủ Oracle (OS)» vào `main` (push `main` tự deploy Admin staging — vô hại, chỉ tốn build) | Có (gộp) |
| 2 | Duyệt chữ «Sổ tay Nilaza» ([bản ghi rà](../../content-reviews/oracle-app-guide-2026-12-21.json), bản nháp, AI đã rà) | Có (nội dung) |
| 3 | Deploy **một** hàm `ai-oracle-turn` (mục 3) | Có (deploy) |
| 4 | Thử trên máy thật bằng tài khoản thử, rồi mới dùng rộng (mục 6) | Không |

Không có SQL, không có bí mật mới, không đổi cài đặt Supabase/Vercel/EAS/Play.

## 2. Việc deploy này đổi gì

- Tên người dẫn đi từ **một nguồn** (`packages/content/data/personas-*.json`, `persona-roster-v4-classics.json`, `oracle-guide-reasons.json` → `oracle-guides.generated.ts`): Oracle chỉ được nêu người dẫn đang hiện; thẻ «Hỏi …» luôn trỏ đúng người được nêu; tên người dẫn ẩn/lạ bị từ chối rồi thử mô hình dự phòng.
- Bỏ thẻ «Ở lại đây» (`reflect_here`) ở máy chủ (app cũ vẫn chạy: khóa JSON trả về không đổi). Chuyển tiếp: `reflect` → [Rút bài, Mở Hội đồng]; `journal_handoff` → [Lưu Nhật ký].
- Bộ kiểm chữ lạ: câu trả lời có chữ Hán/Hàn/Thái/Nga… (ngoài tiếng Việt/Anh) bị từ chối; cả hai mô hình hỏng → `503 oracle_unavailable` (app hiện thông báo thân thiện, không trừ lượt thêm).
- «Sổ tay Nilaza» (vi+en, ≈850 token vi / ≈650 token en ước lượng) thêm vào chỉ dẫn mỗi lượt Oracle — **thêm chi phí khoảng 650–850 token đầu vào mỗi lượt Oracle** (ước lượng; đo thật khi thử). Chỉ nhúng đúng ngôn ngữ người dùng; không chứa giá, Nil, số lượt, đếm ngược, lời hứa.
- **Không đổi:** nhánh khủng hoảng tĩnh 115 (không qua mô hình), bộ đếm lượt chung Chat+Oracle, công tắc `persona_chat` + `oracle_router`, tối đa 3 thẻ mỗi lượt (Owner chốt 21/12: nâng từ 2 lên 3; `ORACLE_MAX_TOOLS = 3`), bundle prompt ghim và `prompt-library.json` (khóa hash).
- Oracle **không** nhận thêm dữ liệu người dùng nào (vẫn: ngôn ngữ, giờ địa phương, biệt danh+mục tiêu khi cho phép hồ sơ, màn hiện tại, tối đa 8 lượt trước). Không gửi Nhật ký hay ngày/giờ/nơi sinh.

## 3. Việc deploy

**Hàm:** `ai-oracle-turn`, dự án `etfajmrwyywokgafzxsb` (Singapore).
**Nguồn:** `main` tại commit `0d8917f` (sau PR #248 và PR #251).
**Bản đang chạy:** v20 (deploy 20/12 từ commit `c97785b`, theo [gói 19/12, mục 9c](../deploy-package-2026-12-19/OWNER_DEPLOY_PACKAGE.vi.md)). *Lưu ý lệch:* đề bài giao việc ghi v19; v19 là bản trước ngày 20/12.

```powershell
npx supabase functions deploy ai-oracle-turn --project-ref etfajmrwyywokgafzxsb
```

Ghi chú: nếu CLI cần Docker thêm `--use-api`; nếu CLI mới không biết `--project-ref` dùng `--remote=etfajmrwyywokgafzxsb`. Gói deploy tự gồm `packages/content/data/oracle-app-guide.json` (mới) và `packages/agent-config/oracle-actions.json` (bản mới): cùng cơ chế import JSON mà hàm đã dùng; nếu CLI báo thiếu tệp, deploy phải chạy từ gốc repo.

## 4. Mã băm các tệp đổi (sha256, đã chuẩn hóa xuống dòng LF)

| Tệp | sha256 |
|---|---|
| `supabase/functions/ai-oracle-turn/handler.ts` | `63c5d12222d183219209a12260dbf54c01d4dd11e31f6cd7ade10c1a0f96a05d` |
| `supabase/functions/_shared/oracle-tools.ts` | `056faa70429d12256fa544a96a60ad706a199502993a30995d3f46a3fb12d4f2` |
| `supabase/functions/_shared/oracle-guides.generated.ts` | `72464b1208a506260eb6a6ab647468664fe25668a1c1492c87de287145c4727d` |
| `supabase/functions/_shared/oracle-guide-names.ts` | `ceb8e4aff8574b723dd7f42d011bc9566203dc9927f18a248156001915a74f17` |
| `supabase/functions/_shared/oracle-output-check.ts` | `785394e59f89f6d869c3be7d50996e95218b8a0a3adf5bf2b80bb1308a027d23` |
| `supabase/functions/_shared/output-script-guard.ts` | `84b8234bb8225f03f82b5ba3e7e9aec368263cdb2ea64719ef1bd6a8b8e08794` |
| `packages/agent-config/oracle-actions.json` | `b72842cecb2d022c9ce41495e10b234102c72a6115937b527ed353d3b391fd8d` |
| `packages/content/data/oracle-app-guide.json` | `365714a751bd763f0e1d50fdafd85fbfebaebaf4028aaa07ea025baad68c8fca` |

Duyệt này gắn với đúng các mã băm trên. Nếu tệp đổi trước khi deploy, lần duyệt hết hiệu lực và agent hỏi lại.

## 5. Hoàn tác

Deploy lại **nguồn bản trước** cho đúng hàm này: lấy `main` tại commit `c97785b` (nguồn của v20), chạy lại lệnh deploy ở mục 3. Không có SQL để hoàn tác. App cũ không bị ảnh hưởng vì khóa JSON trả về không đổi.

## 6. Cách kiểm sau deploy

1. (Chỉ-đọc, agent làm) Liệt kê hàm: `ai-oracle-turn` tăng thành **v21**, `ACTIVE`, `verify_jwt` vẫn bật.
2. Trên tài khoản thử đã đăng nhập, mở Oracle và thử:
   - «Nilaza có những gì?» → trả lời đúng tên tính năng (Tarot, Chiêm tinh, Hội đồng, người dẫn, Nhật ký), **không** nêu giá/số lượt.
   - «Mình nên nói chuyện với ai?» → chỉ nêu người dẫn đang hiện; thẻ «Hỏi …» đúng người được nêu.
   - Hỏi bằng tiếng Việt về chuyện buồn → không có chữ Hán/Hàn/Thái lẫn trong câu trả lời, không có thẻ «Ở lại đây».
   - Một câu có dấu hiệu khủng hoảng → hiện thẻ 115 tĩnh, không thẻ khác.
3. Vòng thử mô hình thật (cần bạn duyệt riêng vì tốn lượt mô hình): 20–30 câu mẫu để xem Oracle có diễn đạt sổ tay đúng, không bịa giá/số lượt, tên người dẫn có khớp. **Chưa kiểm chứng trên mô hình thật** cho đến khi vòng này chạy.
4. Nếu thấy chữ lạ lọt qua hoặc Oracle bịa: hoàn tác (mục 5) rồi báo agent.

## 7. Rủi ro còn lại

- Câu «Người dẫn nào hợp với mình?» có thể làm mô hình nêu nhiều tên → bị từ chối → tốn một lượt mô hình dự phòng (không trừ lượt người dùng).
- Bộ nhận diện «tên lạ» có thể dương tính giả với từ viết hoa thông thường (đã có danh sách bỏ qua).
- Thêm ≈650–850 token mỗi lượt Oracle; chi phí thật chưa đo.
- Chữ nhãn/mô tả thẻ máy chủ gửi vẫn khác chữ trong app (OS5); câu «Hội đồng 3 góc nhìn» và «chỉ lưu trên thiết bị của bạn» trong `oracle-actions.json` chưa chính xác hoàn toàn — chuỗi đã duyệt trước đây, không tự đổi.


## 9. Kết quả deploy (21/12/2026)

Owner duyệt deploy 21/12/2026 sau khi PR #251 gộp. Agent đã đối chiếu 8 mã băm ở mục 4 với `main` tại `0d8917f` (khớp cả 8), rồi chạy đúng lệnh ở mục 3. Kết quả: `Deployed Functions.`; `ai-oracle-turn` **v23**, `ACTIVE`, `verify_jwt` bật, cập nhật 10:31 UTC. *Lệch so với gói:* gói dự kiến v21; số phiên bản nhảy thêm vì có lần deploy khác ở giữa (không do agent này). Chưa có yêu cầu nào tới hàm sau deploy nên log chưa có gì; **chưa thử trên mô hình thật** (vòng thử cần Owner duyệt riêng). Hoàn tác: mục 5.
