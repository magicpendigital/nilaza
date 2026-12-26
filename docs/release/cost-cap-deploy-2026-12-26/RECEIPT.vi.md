# Biên nhận deploy 9 hàm AI (26/12/2026)

- **Duyệt:** Owner duyệt deploy 9 hàm từ `main` `8c9db7b2` (PR #282) ngày 26/12/2026.
- **Ai chạy:** `admin-ai-eval-run` do Agent deploy (CLI 2.108.0, `--use-api`, 09:53 UTC). 8 hàm còn lại đã được deploy lúc 09:48–09:50 UTC trước khi Agent chạy lệnh nào; phiên này không biết ai chạy. Nội dung đang chạy khớp `main` nên không deploy lại.

| Hàm | Phiên bản | `ezbr_sha256` đang chạy (16 ký tự đầu) | Bản trước · mã khớp với bản trước |
|---|---|---|---|
| `admin-ai-eval-run` | 17 → 18 | `fa3ccdf0bcee58b0` | v17 · `2450f122` (53/53 tệp) |
| `ai-astrology-insight` | 19 → 20 | `c4174647bda4f52d` | v19 · `393b6ac1` (theo ngày deploy) |
| `ai-council` | 20 → 21 | `2dafc80b110275f1` | v20 · `4ab1aeba` (theo ngày deploy) |
| `ai-daily-insight` | 19 → 20 | `924251d6307b231c` | v19 · `393b6ac1` (theo ngày deploy) |
| `ai-numerology-message` | 11 → 12 | `63b275ad1502dba6` | v11 · `393b6ac1` (theo ngày deploy) |
| `ai-numerology-report` | 12 → 13 | `92cb8f184dc2ebdf` | v12 · `65496bc5` (theo ngày deploy) |
| `ai-oracle-turn` | 24 → 25 | `90833d1b565d495d` | v24 · `176ede1f` (theo ngày deploy) |
| `ai-persona-chat` | 31 → 32 | `0c0929efa3675271` | v31 · `4ab1aeba` (biên nhận 24/12) |
| `ai-tarot-reading` | 26 → 27 | `1c9ed3c43a4ed220` | v26 · `393b6ac1` (theo ngày deploy) |

## Nội dung so với bản trước

- Trần mặc định của chuỗi nhiều bước 0,05 USD; hạng «Tri thức sâu» 0,12 USD.
- Model mặc định Sonnet 5.5, dự phòng DeepSeek v4.1 Flash cho tính năng chưa phát hành route riêng (PR #260; việc M3).
- Các thay đổi đã gộp nhưng chưa lên máy chủ: Oracle, Hội đồng, đếm lượt, dữ liệu Thần số học. Không kèm SQL.

## Đã kiểm chứng (chỉ đọc)

- Cả 9 hàm: ACTIVE, `verify_jwt` bật; `OPTIONS` trả 200; `POST` không đăng nhập trả 401.
- Mọi tệp đang chạy của cả 9 hàm khớp `main` (đọc qua connector).

## Chưa kiểm chứng

- Chưa gọi thật bằng tài khoản đăng nhập, chưa biết model nào đang trả lời.
- Chưa đọc CSDL: route, bảng hạng đã phát hành trong Admin và mức dữ liệu Anthropic (M1) quyết định Sonnet có chạy hay không.

## Quay lại bản cũ

Deploy lại từ commit ở cột cuối bằng `supabase functions deploy <hàm> --project-ref etfajmrwyywokgafzxsb --use-api`. Không có SQL hay dữ liệu cần hoàn tác. Trừ `admin-ai-eval-run`, commit cũ suy từ ngày deploy, chưa đối chiếu từng tệp.
