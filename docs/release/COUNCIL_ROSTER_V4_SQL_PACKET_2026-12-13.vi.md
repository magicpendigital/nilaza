# Gói «Hội đồng theo Người dẫn v4»: một tệp SQL · 13/12/2026

Trạng thái: **ĐÃ ÁP ngày 13/12/2026** theo Owner duyệt «Duyệt áp gói SQL» đúng mã băm bên dưới (`supabase@2.108.0 db query --linked -f`, project `etfajmrwyywokgafzxsb`, mã băm tệp kiểm lại bằng nhau ngay trước khi chạy, lệnh thoát thành công). Đọc lại chỉ-đọc sau khi áp: 0 chỗ còn `communication-mentor` ở cả bốn mẫu và cấu hình; `love_confusion` = the-love-oracle, laozi, aristotle; `career_fog` = aristotle, the-love-oracle, laozi; `big_decision` = aristotle, the-love-oracle, laozi; `overthinking` = laozi, the-love-oracle; mặc định = the-mystic, inner-child-healer, the-love-oracle; dự phòng = the-mystic, the-astrologer, inner-child-healer, the-love-oracle, laozi, aristotle. Mã nguồn và các hàm `ai-oracle-turn`, `ai-persona-chat`, `ai-council` đã gộp (PR #184, `099007b`) và deploy lên project `etfajmrwyywokgafzxsb`.

## 1. Việc làm

| Phần | Tệp | Việc làm |
|---|---|---|
| SQL | `supabase/content-packets/council-roster-v4/council-roster-v4-20261213.sql` | Đổi `communication-mentor` thành `the-love-oracle` (Ines) trong cấu hình Hội đồng đã lưu: `ai_council_template_versions.roster` của 4 mẫu (`love_confusion`, `career_fog`, `overthinking`, `big_decision`; giữ thứ tự và vai trò) và `ai_council_config_versions.runtime_config` (`defaultPersonaSlugs`, `fallbackPersonaSlugs`) của phiên bản `2026-06-26-council-builder-v1`. |

SHA-256 tệp SQL (LF): `9f8007c070bc3dc345506e4f39273c6a505e1a40be1961fbf5969aa48b7a7e3f`. Tệp đổi dù một ký tự thì lời duyệt hết hiệu lực.

Vì sao cần: hàm `ai-council` đọc đội hình từ bảng này. Bản đã deploy tự đổi tên cũ→mới khi đọc nên người dùng không thấy khác biệt; gói này làm dữ liệu thật khớp mã nguồn để Admin và các lần đọc sau không còn tên cũ.

## 2. Đã kiểm chứng và chưa kiểm chứng

Đã kiểm chứng (chỉ đọc, 13/12/2026):
- Bốn mẫu và cấu hình trên máy chủ thật khớp từng chữ với `ai-council.json` trước PR #184 (chỉ khác ở `communication-mentor`).
- Mô phỏng bằng SELECT đúng các biểu thức của gói: cả bốn mẫu và hai mảng đều ra kết quả như mong đợi (Ines thay đúng vị trí, không trùng người trong mẫu nào, thứ tự và lời mô tả vai trò giữ nguyên; mặc định = the-mystic, inner-child-healer, the-love-oracle).
- Gói chỉ cập nhật dòng có `communication-mentor` nên chạy lại lần hai không đổi gì.

Chưa kiểm chứng:
- Chưa gọi thử một phòng Hội đồng thật (cần đăng nhập) trước và sau khi áp.
- Chưa kiểm bảng có trigger hay không (gói không thêm hay xóa dòng).

## 3. Việc KHÔNG nằm trong gói này
Không sửa `personas`, `prompt_versions`, trạng thái hay quyền gói; không áp gói đổi tên sáu người dẫn (PR2b); không deploy thêm gì.

## 4. Hoàn tác
Đổi ngược `the-love-oracle` thành `communication-mentor` đúng ở vị trí đã đổi: `big_decision` (vai `stakeholder_lens`), `career_fog` (`translator`), `love_confusion` (`moderator`), `overthinking` (`reality_checker`), và hai mảng mặc định/dự phòng. Không dùng replace toàn bảng.
