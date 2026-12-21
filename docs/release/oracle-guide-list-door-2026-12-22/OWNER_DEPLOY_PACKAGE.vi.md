# Gói xin duyệt deploy: thẻ «Xem danh sách người dẫn» của Oracle (22/12/2026)

**Đã deploy 22/12/2026 (v24)**, Owner duyệt. Xem mục 7.

## 1. Đổi gì
- Máy chủ `ai-oracle-turn` biết thêm loại thẻ `browse_guides` («Xem danh sách người dẫn»): mô hình chỉ được mời khi người dùng hỏi có những người dẫn nào hoặc chọn thế nào. Không tham số, không gửi gì cho người dẫn, không tốn lượt. Tối đa vẫn 3 thẻ mỗi lượt.
- Danh mục thẻ `oracle-actions.json` lên bản `2026-12-22-oracle-os-v4`.
- Không SQL, không bí mật, không đổi cài đặt.

## 2. Nếu chưa deploy
App mới vẫn chạy: máy chủ cũ không bao giờ gửi thẻ này, nên thẻ mới chỉ hiện sau khi deploy. App cũ gặp thẻ lạ sẽ bỏ qua thẻ đó.

## 3. Mã băm (sha256, LF) tại commit gộp
| Tệp | sha256 |
|---|---|
| `supabase/functions/_shared/oracle-tools.ts` | `75ace0b4bb618c0f5419da8960356e9253de78876e232f6563442406439132dd` |
| `supabase/functions/_shared/oracle-tools_test.ts` | `2ee0a188291f80748fdbab6f202e0af1d05293419cf144c1c8c2b970af756375` |
| `packages/agent-config/oracle-actions.json` | `105d6d5d9bd2ad18e552c9063c7f7bc1a0fba7e943a9dbea82c257d9aae73109` |

## 4. Lệnh (chỉ chạy khi Owner duyệt)
`npx supabase functions deploy ai-oracle-turn --project-ref etfajmrwyywokgafzxsb`

## 5. Hoàn tác
Deploy lại bản trước của `ai-oracle-turn` (v23 từ `0d8917f`) theo mục 5 của gói `docs/release/oracle-server-os-2026-12-21/OWNER_DEPLOY_PACKAGE.vi.md`.

## 6. Chưa kiểm chứng
Chưa thử mô hình thật: chưa biết mô hình có mời thẻ này đúng lúc hay không.

## 7. Kết quả deploy (Owner duyệt 22/12/2026)
- Nguồn: `main` tại `176ede1` (PR #257). Ba mã băm ở mục 3 khớp tệp trên `main` trước khi deploy.
- Lệnh: `npx supabase functions deploy ai-oracle-turn --project-ref etfajmrwyywokgafzxsb` → «Deployed Functions.»
- Kiểm sau deploy: `ai-oracle-turn` ACTIVE, phiên bản **v24**, `verify_jwt` bật, cập nhật 2026-12-21T17:34Z.
- Chưa thử mô hình thật. Hoàn tác: mục 5.
