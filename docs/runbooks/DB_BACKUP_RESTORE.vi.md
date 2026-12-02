# Nilaza — sao lưu và khôi phục cơ sở dữ liệu (lô D1a)

Cập nhật 01/12/2026. Tài liệu cho Owner. Phần kỹ thuật nằm ở `scripts/backup-supabase-db.mjs` và `.github/workflows/db-backup.yml`.

**Trạng thái hiện tại**

| Việc | Trạng thái |
|---|---|
| Công cụ sao lưu và mã hóa | Có, đã qua kiểm thử tự động trên dữ liệu giả |
| Lịch chạy hằng tuần trên GitHub | Có trong mã, **chưa chạy lần nào** (chưa có bí mật, chưa gộp vào `main`) |
| Sao lưu thật từ Supabase | **Chưa kiểm chứng** |
| Diễn tập khôi phục từ bản sao lưu thật | **Chưa làm** — cần Owner cùng làm, xem mục 5 |
| Nơi cất bản sao lưu lâu dài | **Owner chưa chọn** — đang dùng phương án tạm, xem mục 2 |

## 1. Sao lưu cái gì, bao lâu một lần

- **Cái gì:** toàn bộ cơ sở dữ liệu Postgres của dự án Nilaza trên Supabase: tài khoản đăng nhập (bảng người dùng của Supabase Auth), hồ sơ, nhật ký, trò chuyện, lượt dùng, cấu hình AI, nội dung Tarot… Dùng `pg_dump` dạng nén riêng của Postgres.
- **Không gồm:** tệp ảnh/âm thanh trong Supabase Storage (chỉ có danh sách tệp, không có nội dung tệp), bí mật của Edge Function, cài đặt trên bảng điều khiển Supabase (đăng nhập, email, tên miền…), mật khẩu các vai trò cơ sở dữ liệu.
- **Bao lâu:** mỗi tuần một lần, **02:00 sáng thứ Hai giờ Việt Nam**. Owner cũng có thể bấm chạy tay bất cứ lúc nào (mục 4).
- **Khi có người dùng thật:** đổi sang **mỗi ngày** (theo phần E5 của đề xuất 29/11). Việc này là một thay đổi nhỏ trong mã, cần một PR và Owner duyệt như mọi PR khác.
- **Mã hóa:** bản sao lưu được mã hóa ngay trên máy chạy của GitHub, trước khi ghi ra đĩa (AES-256-GCM, cùng cách đã diễn tập ở `scripts/rehearse-encrypted-recovery.mjs`). Bản chưa mã hóa không bao giờ được lưu hay tải lên. Nhật ký chạy chỉ hiện **tên tệp, dung lượng và mã kiểm tra (SHA-256)**, không hiện chuỗi kết nối, khóa hay dữ liệu.

## 2. Bản sao lưu nằm ở đâu — Owner đã quyết 02/12/2026

Bài thử khôi phục tháng 10 cất khóa trên **Google Drive** của Owner. Tải tự động từ GitHub lên Google Drive cá nhân cần một tài khoản dịch vụ hoặc mã đăng nhập dài hạn của Owner lưu trong GitHub — rắc rối hơn và rủi ro hơn, nên **lô này chưa làm**.

**Phương án tạm đang dùng:** bản sao lưu đã mã hóa được đính kèm vào chính lần chạy trên GitHub Actions và **tự xóa sau 35 ngày** (tức giữ khoảng 5 bản gần nhất).

Owner cần biết:

- Repo `magicpendigital/nilaza` đang **công khai**. Vì vậy ai có tài khoản GitHub cũng tải được **tệp đã mã hóa**. Không có khóa thì tệp chỉ là dữ liệu vô nghĩa, nhưng nếu khóa bị lộ thì mọi bản trong 35 ngày đều mở được.
- Bản sao lưu nằm ở GitHub, tức **ngoài Supabase** — đúng yêu cầu "để ở nơi khác".
- Nếu GitHub xóa hay khóa tài khoản thì mất cả bản sao lưu. 35 ngày là ngắn.

**Quyết định của Owner (02/12/2026):** chọn phương án 1, giữ bản sao lưu trên GitHub. Owner sẽ chuyển repo sang riêng tư khi dự án chính thức vận hành và chạy truyền thông; khi đó tệp đã mã hóa không còn tải công khai được. Khóa mã hóa cất trong **Google Drive của Owner**, trong một thư mục riêng `Nilaza DB Backup Key` đặt bên trong thư mục `Nilaza` chứa dữ liệu dự án (xem 3a).

**Các lựa chọn đã cân nhắc:**

1. **Giữ phương án tạm** đến mốc 100 người dùng. Không tốn thêm gì.
2. **Thêm một nơi cất riêng tư** (ví dụ một kho lưu trữ đối tượng kiểu Cloudflare R2 hay Backblaze B2, hoặc Google Drive qua công cụ đồng bộ). Cần Owner tạo tài khoản và đặt thêm một bí mật; tôi sẽ thêm bước tải lên trong một lô sau.
3. **Nâng gói Supabase** (mục 7) — gói trả phí có sao lưu hằng ngày do Supabase làm. Vẫn nên giữ bản ở nơi khác.

## 3. Owner đặt bí mật (làm một lần)

Có **hai bí mật**. Tôi (AI) không đọc, không nhập thay, không cần biết giá trị. Không dán giá trị vào chat.

| Tên bí mật (gõ đúng y hệt) | Là gì |
|---|---|
| `SUPABASE_DB_URL` | Chuỗi kết nối cơ sở dữ liệu Supabase, có mật khẩu bên trong |
| `BACKUP_ENCRYPTION_KEY` | Khóa mã hóa 32 byte do Owner tạo |

Phương án tạm (mục 2) **không cần** bí mật thứ ba. Nếu Owner chọn nơi cất riêng tư, sẽ có thêm một bí mật cho nơi đó.

### 3a. Tạo khóa mã hóa trên máy Owner

1. Mở cửa sổ dòng lệnh trong thư mục repo trên máy của Owner.
2. Chạy: `node scripts/backup-supabase-db.mjs keygen --out <đường-dẫn-tới-tệp-khóa>` — ví dụ một tệp trong thư mục riêng tư của Owner, **không** đặt trong thư mục repo. Lệnh ghi khóa vào tệp và **không in khóa ra màn hình**; lệnh từ chối ghi đè nếu tệp đã có.
3. Cất khóa theo quyết định của Owner (02/12/2026): trên Google Drive, mở thư mục `Nilaza` chứa dữ liệu dự án, tạo thư mục con `Nilaza DB Backup Key`, tải tệp khóa lên đó. Kiểm tra thư mục **không chia sẻ** cho ai (quyền chỉ Owner). Nên giữ thêm một bản trong trình quản lý mật khẩu, vì mất khóa là mất mọi bản sao lưu. Owner tự tải lên: AI không có quyền ghi vào Drive và không đọc khóa. Sau khi tải lên, xóa tệp khóa khỏi máy nếu máy dùng chung.
4. **Mất khóa là mất mọi bản sao lưu** — không ai mở được, kể cả GitHub hay Supabase.

### 3b. Lấy chuỗi kết nối Supabase

1. Vào bảng điều khiển Supabase → dự án Nilaza → nút **Connect** ở trên cùng.
2. Chọn kiểu **Session pooler** (không chọn "Direct connection"). Lý do: máy chạy GitHub chỉ có mạng IPv4, còn kết nối trực tiếp ở gói miễn phí dùng IPv6 (theo tài liệu Supabase; **chưa kiểm lại trong phiên này**).
3. Chép chuỗi dạng `postgresql://postgres.<mã-dự-án>:[YOUR-PASSWORD]@...pooler.supabase.com:5432/postgres`, thay `[YOUR-PASSWORD]` bằng mật khẩu cơ sở dữ liệu. Nếu quên mật khẩu: Project Settings → Database → đặt lại mật khẩu (việc này là đổi cài đặt Supabase, Owner tự làm).

### 3c. Đặt bí mật vào GitHub

1. Mở `github.com/magicpendigital/nilaza` → **Settings** → **Secrets and variables** → **Actions**.
2. Bấm **New repository secret**. Ô *Name*: `SUPABASE_DB_URL`. Ô *Secret*: dán chuỗi kết nối ở 3b. Bấm **Add secret**.
3. Lặp lại với *Name* `BACKUP_ENCRYPTION_KEY`, *Secret* là nội dung tệp khóa ở 3a (một dòng chữ).
4. Sau khi đặt xong, GitHub chỉ hiện tên, không ai xem lại được giá trị — kể cả Owner. Muốn đổi thì bấm vào tên và nhập giá trị mới.

**Khi chưa đặt đủ hai bí mật**, lần chạy hằng tuần vẫn kết thúc **màu xanh** với dòng thông báo "DB backup skipped" — không báo lỗi đỏ mỗi tuần, nhưng cũng **không có bản sao lưu nào**.

## 4. Chạy và kiểm tra một lần sao lưu

1. GitHub → tab **Actions** → chọn **DB backup** bên trái → **Run workflow** → **Run workflow**.
2. Đợi vài phút. Mở lần chạy vừa xong:
   - Màu xanh và phần *Summary* có bảng **Nilaza DB backup** với tên tệp, dung lượng và mã SHA-256 → đã có bản sao lưu.
   - Màu xanh nhưng ghi **DB backup skipped** → thiếu bí mật (mục 3).
   - Màu đỏ → GitHub gửi email cho chủ repo. Báo tôi dòng lỗi cuối; dòng lỗi đã được che chuỗi kết nối và khóa.
3. Bản sao lưu nằm ở mục **Artifacts** cuối trang lần chạy, tên `nilaza-db-backup-<số>`.

Lưu ý: GitHub tự **tắt lịch chạy** của repo công khai nếu repo không có hoạt động nào trong 60 ngày. Khi đó tab Actions hiện nút bật lại.

## 5. Khôi phục vào cơ sở dữ liệu tạm trên máy (diễn tập)

**Không bao giờ khôi phục đè lên Supabase thật** khi chưa có quyết định riêng của Owner. Diễn tập chỉ dùng một cơ sở dữ liệu tạm trên máy, xong thì xóa.

Cần: Docker Desktop (hoặc Postgres 17 cài sẵn), Node.js, và tệp khóa của Owner. Owner có thể nhờ AI chạy các lệnh, nhưng **Owner tự đặt khóa** trong cửa sổ của mình; AI không đọc khóa.

1. **Tải bản sao lưu.** Trang lần chạy → Artifacts → tải `nilaza-db-backup-<số>.zip`, giải nén vào một thư mục tạm riêng. Bên trong có `nilaza-db-<thời-gian>.dump.aesgcm` và tệp `.sha256` cùng tên.
2. **Kiểm mã checksum.**
   - PowerShell: `Get-FileHash .\nilaza-db-<thời-gian>.dump.aesgcm -Algorithm SHA256` rồi so với dòng trong tệp `.sha256` và bảng *Summary* trên GitHub (so không phân biệt chữ hoa/thường).
   - Git Bash/Linux: `sha256sum -c nilaza-db-<thời-gian>.dump.aesgcm.sha256` phải in `OK`.
   - Khác nhau → dừng, tệp đã hỏng hoặc bị thay.
3. **Giải mã.** Trong cửa sổ PowerShell của Owner, từ thư mục repo:
   ```powershell
   $env:BACKUP_ENCRYPTION_KEY = (Get-Content <đường-dẫn-tệp-khóa> -Raw).Trim()
   node scripts/backup-supabase-db.mjs decrypt --in <thư-mục-tạm>\nilaza-db-<thời-gian>.dump.aesgcm --out <thư-mục-tạm>\restore.dump
   Remove-Item Env:BACKUP_ENCRYPTION_KEY
   ```
   Thành công in `"status":"DECRYPTED"`. Sai khóa hoặc tệp bị sửa thì báo `Decryption failed` và **không để lại tệp giải mã dở**.
4. **Dựng cơ sở dữ liệu tạm Postgres 17** (cùng bản lớn với dự án, xem `supabase/config.toml`):
   ```powershell
   docker run -d --name nilaza-restore-test -e POSTGRES_PASSWORD=restore-test-only -p 127.0.0.1:55432:5432 postgres:17
   ```
   Mật khẩu `restore-test-only` chỉ dùng cho cơ sở dữ liệu tạm này, chỉ mở trên máy Owner.
5. **Tạo sẵn các vai trò của Supabase** để bước khôi phục bớt lỗi:
   ```powershell
   docker exec nilaza-restore-test psql -U postgres -c "create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls; create role supabase_admin nologin; create role supabase_auth_admin nologin; create role supabase_storage_admin nologin; create role authenticator nologin;"
   ```
6. **Khôi phục:**
   ```powershell
   docker cp <thư-mục-tạm>\restore.dump nilaza-restore-test:/tmp/restore.dump
   docker exec nilaza-restore-test pg_restore -U postgres -d postgres --no-owner --no-privileges /tmp/restore.dump
   ```
   Sẽ có một số cảnh báo về phần mở rộng hay schema riêng của Supabase (ví dụ `pg_graphql`, `supabase_vault`, `pgsodium`) — ghi lại số lỗi. Bảng của Nilaza trong schema `public` và bảng người dùng trong `auth.users` phải có mặt.
7. **Đối chiếu số liệu:**
   ```powershell
   docker exec nilaza-restore-test psql -U postgres -c "select count(*) as accounts from auth.users;" -c "select count(*) as tables from information_schema.tables where table_schema='public';" -c "select count(*) as tarot_cards from public.tarot_cards;"
   ```
   So số tài khoản với Supabase → Authentication → Users ở thời điểm gần lần sao lưu. Số lá Tarot phải là 78.
8. **Dọn sạch:** `docker rm -f nilaza-restore-test`, xóa `restore.dump` và thư mục tạm. Bản giải mã chứa dữ liệu người dùng thật — **không để lại trên máy, không gửi đi đâu**.

### Phiếu diễn tập khôi phục (điền mỗi lần)

| Mục | Ghi |
|---|---|
| Ngày giờ diễn tập (giờ Việt Nam) | |
| Người làm / người giám sát | |
| Lần chạy GitHub (đường dẫn) và tên tệp | |
| SHA-256 trên GitHub *Summary* | |
| SHA-256 tính lại trên máy | |
| Hai mã khớp? (Có/Không) | |
| Giải mã thành công? (Có/Không) | |
| Bản Postgres dùng để khôi phục | |
| Số lỗi/cảnh báo của `pg_restore` (và loại lỗi) | |
| Số tài khoản trong `auth.users` / số trên bảng điều khiển | |
| Số bảng trong `public` | |
| Số lá Tarot (phải là 78) | |
| Thời gian từ lúc tải về tới lúc đối chiếu xong | |
| Đã xóa container, bản giải mã, thư mục tạm? | |
| Kết luận: ĐẠT / KHÔNG ĐẠT, việc cần sửa | |

Kết quả diễn tập đầu tiên ghi vào `PLAN.md` (chỉ mã checksum và kết luận, không ghi dữ liệu).

## 6. Khi có sự cố với khóa hay chuỗi kết nối

- **Nghi lộ chuỗi kết nối:** Owner đặt lại mật khẩu cơ sở dữ liệu trên Supabase, rồi cập nhật `SUPABASE_DB_URL` (mục 3c). Lưu ý: đổi mật khẩu có thể ảnh hưởng chỗ khác dùng cùng mật khẩu.
- **Nghi lộ khóa mã hóa:** tạo khóa mới (3a), cập nhật `BACKUP_ENCRYPTION_KEY`, rồi xóa các artifact cũ trên GitHub (Actions → lần chạy → Artifacts → biểu tượng thùng rác) vì chúng mở được bằng khóa cũ.
- **Đổi khóa định kỳ:** giữ khóa cũ thêm 35 ngày, vì các bản sao lưu cũ vẫn cần khóa cũ để mở.

## 7. Bốn mốc nâng gói Supabase

Theo phần E6 của `docs/proposals/GROWTH_READINESS_SUPPLEMENT_2026-11-29.vi.md`. Nâng gói khi **một trong bốn điều sau xảy ra, cái nào đến trước thì tính**:

1. **Có 100 tài khoản đăng ký.**
2. **Có giao dịch trả tiền thật đầu tiên.**
3. **Chạm 70% hạn mức gói miễn phí:** cơ sở dữ liệu 350 MB (trên 500 MB), hoặc 350.000 lượt gọi mỗi tháng.
4. **Cần quá khả năng của gói miễn phí** (một tính năng chạy lâu hơn 150 giây, cần sao lưu hằng ngày do Supabase làm…), **hoặc đã có sự cố**: dự án bị tạm dừng hay mất dữ liệu.

**Xem mức dùng ở đâu trên bảng điều khiển Supabase** (tên mục có thể khác chút tùy phiên bản giao diện; chưa đối chiếu trực tiếp trong phiên này):

| Mốc | Chỗ xem |
|---|---|
| Số tài khoản | Dự án Nilaza → **Authentication** → **Users** (tổng số ở đầu danh sách) |
| Dung lượng cơ sở dữ liệu | Trang **Usage** của tổ chức chứa Nilaza (biểu tượng tổ chức → *Usage*), mục *Database Size*; hoặc trong dự án → **Reports** → *Database* |
| Lượt gọi trong tháng | Dự án → **Reports** → *API*; và trang **Usage** của tổ chức |
| Thư cảnh báo hạn mức, tạm dừng | Email của tài khoản Supabase |

Gợi ý: xem mỗi tuần, ngay sau khi kiểm lần sao lưu tuần đó. Việc D4 về sau sẽ đưa các số này vào bản tin sức khỏe hằng ngày và cảnh báo tự động ở 70%.

## 8. Đã kiểm chứng / chưa kiểm chứng

**Đã kiểm chứng (01/12/2026, trên máy phát triển, dữ liệu giả):**
- Đặt tên tệp, kiểm tham số, kiểm dạng chuỗi kết nối và khóa, che bí mật trong thông báo lỗi.
- Mã hóa rồi giải mã lại đúng từng byte; từ chối khóa sai, tệp bị sửa, mã xác thực bị sửa, tệp bị cắt — và không để lại tệp giải mã dở.
- Lệnh tạo khóa ghi ra tệp, không in khóa, không ghi đè.
- Tệp workflow đọc được như YAML hợp lệ.

**Chưa kiểm chứng:**
- Chưa chạy workflow trên GitHub lần nào; chưa kiểm bước cài `pg_dump` 17 trên máy chạy của GitHub.
- Chưa kết nối tới cơ sở dữ liệu thật (theo quy tắc, AI không kết nối); chưa biết dung lượng và thời gian một lần sao lưu thật.
- Chưa diễn tập khôi phục từ một bản sao lưu thật; danh sách vai trò ở bước 5.5 là dự kiến, có thể cần bổ sung khi diễn tập.
- Chưa đối chiếu tên mục trên bảng điều khiển Supabase và chuyện Session pooler/IPv4 với tài liệu Supabase trong phiên này.
