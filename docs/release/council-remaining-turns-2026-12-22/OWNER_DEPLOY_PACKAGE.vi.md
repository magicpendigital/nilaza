# Gói xin duyệt deploy: `ai-council` báo số lượt còn lại (22/12/2026)

**Đã deploy 24/12/2026** (Owner chọn «Deploy từ main»): `ai-council` phiên bản 20. Kết quả ở mục 7.

## 1. Đổi gì
- Máy chủ `ai-council` thêm trường tùy chọn `quota` vào phản hồi thành công: `turnsLeftToday` (số lượt hỏi còn lại hôm nay) và, ở lượt mở đầu, `councilsLeftToday`. Số lấy từ kết quả của hàm claim hiện có (`remaining`), nên đúng với số lượt Admin đặt và với lượt hoàn.
- Lượt bị hoàn (không có câu trả lời AI dùng được) không gửi `quota`. Không gửi gì khác; không có dữ liệu người dùng trong trường này.
- App hiện dòng phụ «AI mô phỏng · còn N lượt hỏi tiếp hôm nay» theo số này; hết thì «hết lượt hôm nay»; chưa có số (trước lượt đầu, máy chủ cũ, lượt hoàn) thì chỉ «AI mô phỏng».
- Không SQL, không bí mật, không đổi cài đặt.

## 2. Nếu chưa deploy
App mới vẫn chạy; dòng phụ chỉ có «AI mô phỏng», không có số.

## 3. Mã băm (sha256, LF) tại commit của PR
| Tệp | sha256 |
|---|---|
| `supabase/functions/_shared/daily-attempts.ts` | `74339656af2e73eb1a3bed8ecdbcb3b2345fe3b510c6b09ec9be72a2057da12f` |
| `supabase/functions/_shared/daily-attempts_test.ts` | `37971373bf58cc7622a7dd6afe30c662a0bdd10481355cefa02ab8c8345ef99d` |
| `supabase/functions/ai-council/index.ts` | `8f3e43de445135a931ec4c35e431c8d9a225ae9b728d7aa8621cedb24c9de205` |
| `supabase/functions/ai-council/quota.ts` | `3e670acdfb3c6d023850cab9926b4514c311d38f15570b96ab3c9e2568973897` |
| `supabase/functions/ai-council/quota_test.ts` | `33318adb325aadcb3dd6d1e4a105cf67d4ebc70ebaa0a811e5d72780e9b88efa` |

## 4. Lệnh (chỉ chạy khi Owner duyệt)
`npx supabase functions deploy ai-council --project-ref etfajmrwyywokgafzxsb`

## 5. Hoàn tác
Deploy lại bản `ai-council` trước đó từ `main` ở commit ngay trước PR này; app vẫn chạy (không có số).

## 6. Chưa kiểm chứng
Chưa thử trên máy chủ thật và điện thoại thật. Đã chạy Deno test (35 test của `ai-council` và `daily-attempts` xanh) và jest.

## 7. Kết quả deploy (24/12/2026)
- Từ `main` commit `4ab1aeba`; 5 tệp ở mục 3 khớp mã băm trước khi deploy.
- Trước deploy: bản 19 khác `main` ở 5 tệp: 3 tệp của gói này và `_shared/model-router.ts` (chỉ đổi tên nhà cung cấp/model mặc định, PR #260), `_shared/model-provider.ts` (chỉ một dòng chú thích).
- Đọc DB (chỉ đọc): route `ai_council` đang phát hành là `deepseek/deepseek-v4.1-flash`, dự phòng `xiaomi/mimo-v2.6-flash`; route này được ưu tiên hơn mặc định trong mã, nên model của Hội đồng không đổi.
- Sau deploy: `ai-council` ACTIVE phiên bản 20, `verify_jwt` bật; 33 tệp đang chạy khớp `main`; yêu cầu dò OPTIONS trả 200, POST không đăng nhập trả 401.
- **Chưa kiểm chứng:** chưa có lượt hỏi đã đăng nhập nào qua bản 20; dòng «còn N lượt» chưa thử trên điện thoại.
- Hoàn tác: deploy lại `ai-council` từ `main` ở commit ngay trước PR #261. Bản đó vẫn mang mặc định model mới, như đã ghi ở trên.
