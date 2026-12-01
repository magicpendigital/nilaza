# Thiết kế dữ liệu trên giấy: đồng ý, sự kiện sử dụng, nhật ký Admin xem người dùng

**Ngày:** 01/12/2026 · **Trạng thái:** thiết kế trên giấy cho lô sau (luồng C, Chặng 2); **không có SQL nào được áp dụng**, không có thay đổi mã. Khối DDL bên dưới chỉ để minh họa, chưa chạy thử, chưa là migration.
**Điều kiện mở lô:** luật sư trả lời [bộ câu hỏi](LAWYER_QUESTION_PACKET.vi.md) và Owner duyệt SQL. Phần sự kiện sử dụng của app còn bị chặn bởi câu hỏi (b). Thiết kế dùng [danh sách sự kiện](../contracts/analytics-events.json) làm nguồn tên và thuộc tính. Không phải tư vấn pháp lý; các thời hạn lưu là **đề xuất** để luật sư và Owner chốt.

## 1. Nguyên tắc

1. **Mở rộng, không nhân đôi.** Mô hình đồng ý của danh sách chờ (`marketing_consent_events`, `marketing_suppressions`, `marketing_email_tokens`, `marketing_deliveries`, hàm `register_marketing_waitlist_request`) đã chạy đúng ý: lịch sử chỉ thêm, ghi bằng một hàm trong một giao dịch, không có quyền cho `anon` và `authenticated`. Người dùng ứng dụng đi vào **cùng các bảng đó**, thêm chủ thể thứ hai là tài khoản.
2. **Sự kiện chỉ gồm tên và giá trị rút gọn.** Bảng có ràng buộc ở mức cơ sở dữ liệu, không chỉ dựa vào mã app (xem 3.2).
3. **Không đường đọc nội dung riêng tư nào thoát khỏi nhật ký.** Đọc nội dung riêng tư phải đi qua một hàm ghi nhật ký cùng giao dịch (xem 3.3).
4. **Xóa tài khoản xóa phần của người dùng, giữ phần tối thiểu pháp lý yêu cầu** (nếu luật sư xác nhận), qua đúng đường `nilaza_account_delete_purge` đã có.

## 2. Hiện trạng để bám vào (đã đọc trong repo)

| Thành phần | Đã có | Ghi chú cho thiết kế |
|---|---|---|
| `marketing_consent_events` | `waitlist_id` (bắt buộc, khóa ngoại xóa dây chuyền), `event_type` (6 giá trị), `consent_version`, `source`, `metadata jsonb` (không email, không token), `occurred_at` | Chỉ thêm: `service_role` chỉ có `select, insert`. "Chỉ thêm" hiện dựa vào quyền, chưa có trigger chặn sửa |
| `marketing_suppressions`, `marketing_email_tokens`, `marketing_deliveries` | Cùng khóa `waitlist_id` | Mọi logic chặn gửi, hủy nhận, hàng đợi gắn vào `waitlist_id` |
| `marketing_waitlist` | Email, mã băm email, trạng thái đồng ý/gửi | Khóa tự nhiên là email |
| `nilaza_account_delete_purge(p_user, p_subject_hash, p_email_hash)` | Xóa `generation_jobs`, `usage_events` (của AI), che `safety_events`, và nếu có `p_email_hash` thì xóa dòng `marketing_waitlist` (đồng ý, token, giao hàng xóa dây chuyền); trả về số dòng | Điểm mở rộng cho dữ liệu mới. Chặn tài khoản nhân viên (`staff_blocked`). Mọi lời gọi qua Edge Function `account-delete`, không từ client |
| `usage_events` (bản đầu) | `user_id` (set null), `event_name`, `feature`, `metadata jsonb` tự do | Dành cho vận hành AI, không có ràng buộc chống nội dung. **Không dùng cho sự kiện của app**: bảng mới ở 3.2 |
| `in_app_notifications`, `notification_preferences` | Hộp thư trong app (có loại, tiêu đề/nội dung jsonb, trạng thái); tùy chọn theo kênh với `enabled default true` | Hộp thư dùng bảng này, thêm loại bài chào mừng/bài ngắn ở lô giao diện. **Cảnh báo:** kênh `email` ở đây mặc định bật; không được dùng để suy ra đồng ý quảng cáo (xem 3.1) |
| `admin_audit_logs` | `admin_user_id` (set null), `action`, `target_table`, `target_id uuid`, `metadata`; chỉ admin đọc | Nhật ký thao tác chung, không có lý do, không có phạm vi, không có hạn. Không đủ cho 3.3 |
| `admin_document_access_log` | Ghi mỗi lần Owner đọc tài liệu | Mẫu tốt: ghi nhận đọc, chỉ `insert, select` |

## 3. Các bảng đề xuất

### 3.1 Đồng ý: mở rộng mô hình hiện có

**Cách làm đề xuất (phương án 1): thêm chủ thể "tài khoản" vào chính các bảng đang có.**

- `marketing_consent_events`: thêm `user_id uuid null references auth.users(id) on delete cascade`; đổi `waitlist_id` thành nullable; thêm ràng buộc **đúng một** trong hai (`(waitlist_id is null) <> (user_id is null)`). Giữ nguyên tên cột `consent_version`: giá trị chính là `copy_version` của câu chữ đã hiển thị (cùng một chuỗi với `copy_version` trong sự kiện `consent_answered`); không đổi tên cột để khỏi vỡ hàm cũ.
- Mở rộng `event_type` thêm: `answered_yes`, `answered_no`, `withdrawn`, `reasked` (câu hỏi được hỏi lại). Giữ 6 giá trị cũ.
- Thêm cột `channel text not null default 'email'` (chuẩn bị cho kênh khác; chỉ 'email' ở lô này) và `locale text`. `source` giữ nghĩa cũ, giá trị mới: `app_signup`, `app_settings`, `app_reask`, `email_unsubscribe_link`.
- `marketing_suppressions`, `marketing_email_tokens`, `marketing_deliveries`: cùng cách (thêm `user_id` nullable, đúng một chủ thể) để một người vừa ở danh sách chờ vừa có tài khoản không bị gửi hai lần và hủy nhận có hiệu lực trên cả hai.
- **Trạng thái hiện tại của một tài khoản** nằm ở bảng nhỏ mới, giống vai trò `marketing_waitlist.status` nhưng chỉ chứa trạng thái, không chứa email (email vẫn ở `auth.users`):

```sql
-- MINH HỌA, chưa phải migration
create table public.user_marketing_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email_marketing text not null default 'unanswered'
    check (email_marketing in ('unanswered','yes','no','withdrawn')),
  reask_count smallint not null default 0 check (reask_count between 0 and 1),
  last_event_id bigint references public.marketing_consent_events(id),
  updated_at timestamptz not null default now()
);

alter table public.marketing_consent_events
  alter column waitlist_id drop not null,
  add column user_id uuid references auth.users(id) on delete cascade,
  add column channel text not null default 'email',
  add column locale text check (locale in ('vi','en')),
  add constraint consent_one_subject check ((waitlist_id is null) <> (user_id is null));
-- event_type: thay ràng buộc check bằng danh sách 6 giá trị cũ + 4 giá trị mới.
```

- **Một hàm ghi duy nhất**, cùng kiểu `register_marketing_waitlist_request`: `record_marketing_consent_answer(p_user, p_answer, p_copy_version, p_source, p_locale)`, chạy bằng `service_role`, trong một giao dịch: thêm dòng lịch sử, cập nhật `user_marketing_state`, và nếu là `no`/`withdrawn` thì tạo/giữ dòng chặn gửi. Rút lại đồng ý có hiệu lực ngay trong giao dịch đó.
- **Điều kiện gửi email quảng cáo** (cho lô email sau): chỉ gửi khi `user_marketing_state.email_marketing = 'yes'` và không có dòng chặn gửi đang hoạt động. **Không bao giờ** suy ra từ `notification_preferences` (kênh email mặc định bật) hay từ việc có tài khoản.
- Hộp thư trong app và email dịch vụ **không** đọc `user_marketing_state`.

*Phương án 2 (không chọn):* tạo bộ bảng đồng ý riêng cho người dùng app. Tách như vậy phải viết lại logic chặn gửi, hủy nhận và hàng đợi lần thứ hai, và người vừa ở danh sách chờ vừa có tài khoản có hai nguồn sự thật. Chỉ chọn nếu luật sư yêu cầu lưu bằng chứng của người dùng app theo quy tắc khác với danh sách chờ.

**Cột và kiểu:**

| Bảng | Cột mới hoặc đổi | Kiểu | Ghi chú |
|---|---|---|---|
| `marketing_consent_events` | `user_id` | `uuid null`, khóa ngoại `auth.users` | Đúng một chủ thể với `waitlist_id` |
| | `waitlist_id` | `uuid null` (trước đây not null) | |
| | `consent_version` | `text not null` (giữ) | Chính là `copy_version` |
| | `source`, `channel`, `locale` | `text` | `source` thêm giá trị mới |
| | `event_type` | `text` | Thêm 4 giá trị |
| `user_marketing_state` | cả bảng | như khối DDL | Một dòng mỗi tài khoản |

### 3.2 Sự kiện sử dụng của app

```sql
-- MINH HỌA, chưa phải migration
create table public.app_events (
  id bigint generated always as identity primary key,
  install_id uuid not null,                       -- mã ngẫu nhiên do app tạo, không suy ra thiết bị
  user_id uuid references auth.users(id) on delete cascade,  -- máy chủ gắn khi đã đăng nhập; không do app gửi
  event_name text not null check (event_name in (
    'app_open','onboarding_complete','feature_open','reading_complete',
    'journal_entry_saved','paywall_view','notification_open','consent_answered'
  )),
  locale text not null check (locale in ('vi','en')),
  surface text not null check (surface ~ '^[a-z0-9_]{1,40}$'),
  app_version text not null check (app_version ~ '^[0-9A-Za-z.\-]{1,20}$'),
  feature text check (feature in ('tarot','astrology','numerology','oracle','council','journal','book_quote','explore')),
  answer text check (answer in ('yes','no')),
  copy_version text check (copy_version ~ '^[a-z0-9_.\-]{1,40}$'),
  target text check (target ~ '^[a-z0-9_]{1,40}$'),
  variant text check (variant ~ '^[a-z0-9_]{1,40}$'),
  occurred_at timestamptz not null,               -- giờ máy; bị chặn lệch quá xa giờ máy chủ
  received_at timestamptz not null default now()
);
create index app_events_user_time_idx on public.app_events (user_id, received_at desc) where user_id is not null;
create index app_events_name_time_idx on public.app_events (event_name, received_at desc);
```

Quyết định thiết kế:
- **Không có cột `jsonb` tự do.** Mỗi thuộc tính cho phép là một cột có `check`; thêm thuộc tính mới = migration mới và sửa `analytics-events.json` trước. Vì vậy mã app có lỗi cũng không đưa được chữ người dùng gõ vào bảng.
- `event_name` phải trùng khối `app.events` ở `analytics-events.json`; mỗi lần thêm tên là sửa cả hai nơi (quy tắc của tệp đó).
- Nhận qua **một Edge Function** (`service_role`), không cho app ghi trực tiếp vào bảng: hàm kiểm danh sách tên và thuộc tính, lấy `user_id` từ phiên đăng nhập (không tin giá trị app gửi), chặn lô quá lớn, giới hạn số sự kiện mỗi mã cài đặt mỗi phút. Hàm chỉ ghi khi công tắc "sự kiện" của người dùng cho phép (nếu luật sư yêu cầu đồng ý riêng; xem câu hỏi mở).
- `consent_answered` ghi song song với dòng ở `marketing_consent_events`; **bản có giá trị pháp lý là dòng ở bảng đồng ý**, sự kiện chỉ để đo phễu. Hai bên cùng `copy_version`.
- `occurred_at` lấy từ máy người dùng chỉ để xếp thứ tự; mọi tính thời hạn lưu dùng `received_at`.

### 3.3 Admin xem dữ liệu một người dùng (cách A)

Hai mức theo quyết định của Owner. Mức 1 (tài khoản, hành vi, mua hàng) xem được trực tiếp nhưng có ghi vết. Mức 2 (nội dung riêng tư) cần mở ca có lý do.

```sql
-- MINH HỌA, chưa phải migration
create table public.admin_access_cases (
  id uuid primary key default gen_random_uuid(),
  opened_by uuid not null references auth.users(id) on delete restrict,
  subject_user_id uuid references auth.users(id) on delete set null,
  subject_hash text not null check (subject_hash ~ '^[a-f0-9]{64}$'),  -- cùng cách băm với account_deletion_requests
  reason_code text not null check (reason_code in ('user_support_request','abuse_suspected','legal_request')),
  reason_note text check (char_length(reason_note) <= 300),  -- không được trích nội dung người dùng
  scope text[] not null,              -- ví dụ {'journal','chat'}; giá trị từ danh sách cố định
  opened_at timestamptz not null default now(),
  expires_at timestamptz not null,    -- ngắn: đề xuất 60 phút, không quá 24 giờ
  closed_at timestamptz,
  check (expires_at > opened_at)
);

create table public.admin_access_log (
  id bigint generated always as identity primary key,
  admin_user_id uuid references auth.users(id) on delete set null,
  admin_role text not null,
  subject_user_id uuid references auth.users(id) on delete set null,
  subject_hash text not null check (subject_hash ~ '^[a-f0-9]{64}$'),
  level smallint not null check (level in (1, 2)),      -- 1 tài khoản/hành vi/mua hàng; 2 nội dung riêng tư
  area text not null check (area in ('account','usage','purchases','mail_sent',
                                     'journal','chat','tarot','birth_profile','other_person')),
  case_id uuid references public.admin_access_cases(id),  -- bắt buộc khi level = 2
  action text not null check (action in ('view','export','open_case','close_case')),
  occurred_at timestamptz not null default now(),
  check (level = 1 or case_id is not null)
);
```

- **Không có đường đọc tắt.** Đọc mức 2 chỉ qua hàm (`security definer`, `service_role` gọi qua Edge Function Admin) nhận `case_id`; hàm kiểm ca còn hạn, đúng phạm vi và đúng người mở, **ghi `admin_access_log` trong cùng giao dịch rồi mới trả dữ liệu**. Không có dòng nhật ký thì không có dữ liệu.
- Nhật ký không chứa nội dung, chỉ có mã vùng dữ liệu (`area`), không chứa chữ đã đọc.
- `reason_note` có giới hạn độ dài và hướng dẫn "không trích lời người dùng"; kiểm chứng bằng rà soát chứ máy không bắt được hết.
- `subject_hash` giúp nhật ký còn nghĩa sau khi tài khoản bị xóa mà không lộ danh tính (xem mục 6).
- Bảng `admin_audit_logs` hiện có vẫn dùng cho thao tác quản trị khác; **không** gộp, vì nhật ký truy cập cần cột lý do, phạm vi, hạn và không sửa được.

### 3.4 Hộp thư trong app

Không tạo bảng mới trong lô này; dùng `in_app_notifications` hiện có. Việc cần thiết kế riêng khi mở lô giao diện: thêm loại bài (`welcome`, `lesson_one_minute`, `feature_guide`) vào ràng buộc `notification_type`, và quy tắc "bật sẵn, tắt được từng loại" nằm ở `notification_preferences` (kênh `in_app`). Đây là lô giao diện nên qua cổng thiết kế riêng.

## 4. Quyền truy cập và RLS

Quy ước chung của dự án: bảng riêng tư bật RLS, thu hồi mọi quyền của `public, anon, authenticated`, cấp lại tối thiểu cho `service_role`; client chỉ đi qua Edge Function.

| Bảng | `anon` | Người dùng (`authenticated`) | Admin (`is_admin()`) | `service_role` (Edge Function) |
|---|---|---|---|---|
| `marketing_consent_events` | không | không đọc trực tiếp | đọc tổng hợp (số lượng theo `event_type`, `consent_version`), không đọc theo email | `select, insert` (không update/delete) |
| `user_marketing_state` | không | **đọc dòng của mình** (để màn Cài đặt hiển thị) bằng chính sách `user_id = auth.uid()`; **không ghi trực tiếp** | đọc trạng thái từng người ở mức 1 (ghi nhật ký) | `select, insert, update` qua hàm ghi |
| `marketing_suppressions`, `marketing_email_tokens`, `marketing_deliveries` | không | không | đọc tổng hợp | như hiện tại |
| `app_events` | không | không | đọc tổng hợp và theo người dùng ở mức 1 (ghi nhật ký) | `insert` (hàm nhận) và `select`, `delete` (dọn hạn, xóa tài khoản); không update |
| `admin_access_cases` | không | không | chỉ vai trò được mở ca (xem câu hỏi mở); đọc ca của chính mình | `select, insert, update` (đóng ca) |
| `admin_access_log` | không | không | chỉ `owner` đọc toàn bộ; vai trò khác đọc dòng của chính mình; **không ai** sửa hay xóa | `insert, select`; không update, không delete (kể cả của người vận hành) |

Ghi chú:
- Người dùng chỉ đọc được **trạng thái hiện tại của chính mình** (`user_marketing_state`). Lịch sử đồng ý đầy đủ chỉ đi qua đường xuất dữ liệu có phiên đăng nhập, nếu về sau Owner muốn người dùng tự tải về.
- Chống sửa nhật ký nên thêm trigger chặn `update`/`delete` ở `marketing_consent_events` và `admin_access_log` (hiện chỉ dựa vào quyền). Ngoại lệ duy nhất là dọn theo hạn lưu, qua một hàm riêng có kiểm chứng; xem câu hỏi mở 6.
- Mọi hàm mới: `security invoker` hoặc `security definer` có `set search_path` cố định, `revoke ... from public, anon, authenticated`, chỉ `grant execute ... to service_role`, theo mẫu migration hiện có. Rà bảo mật độc lập (Opus xhigh) trước khi áp.

## 5. Thời hạn lưu (đề xuất, chờ luật sư và Owner)

| Dữ liệu | Đề xuất | Cách dọn |
|---|---|---|
| Sự kiện sử dụng `app_events` | 13 tháng kể từ `received_at` (đủ so cùng kỳ năm trước) | Việc dọn theo lịch (cùng lô dọn dữ liệu D9) |
| Lịch sử đồng ý còn tài khoản | Suốt thời gian tài khoản tồn tại và sau đó theo câu trả lời của luật sư cho câu (a) | Xóa dây chuyền khi xóa tài khoản, trừ phần tối thiểu được phép/phải giữ (nếu có) |
| Bằng chứng đồng ý của danh sách chờ | Giữ theo thiết kế hiện tại | Không đổi trong lô này |
| `admin_access_cases` và `admin_access_log` | [24 tháng], tính từ `occurred_at` | Dọn theo lịch bằng hàm riêng; dòng không chứa nội dung nên rủi ro thấp |
| Dòng chặn gửi (hủy nhận/bounce/complaint) | Giữ lâu hơn bằng chứng đồng ý: nếu xóa thì người đó có thể bị gửi lại | Giữ dạng mã băm email nếu phải sống sót sau xóa tài khoản (câu hỏi mở 2) |

## 6. Khi xóa tài khoản

Đường hiện có: `account-delete` gọi `nilaza_account_delete_begin` → `nilaza_account_delete_purge` → `auth.admin.deleteUser` → `nilaza_account_delete_finish`; tài khoản nhân viên bị chặn (`staff_blocked`).

Thay đổi đề xuất cho `nilaza_account_delete_purge` (lô sau, trong cùng giao dịch):
1. **`app_events`:** xóa mọi dòng có `user_id = p_user`. Các dòng cùng `install_id` mà **chưa được gắn tài khoản** (trước lúc đăng nhập) vẫn là dữ liệu có thể tái liên kết; đề xuất xóa luôn các dòng có `install_id` từng xuất hiện cùng `p_user` (một câu lệnh). Câu hỏi mở 3.
2. **Đồng ý của tài khoản:** `user_marketing_state` và các dòng `marketing_consent_events` có `user_id = p_user` xóa dây chuyền khi `auth.users` bị xóa (như lịch sử danh sách chờ hiện xóa cùng `marketing_waitlist`). Nếu luật sư yêu cầu giữ tối thiểu: trước khi xóa, chép sang một bảng bằng chứng rút gọn khóa bằng `subject_hash`, không có email, chỉ gồm câu trả lời, `consent_version`, thời điểm, `source`. Mặc định thiết kế: **không giữ** cho tới khi luật sư nói phải giữ.
3. **Dòng chặn gửi:** nếu người đó đã hủy nhận, giữ một dòng chặn chỉ có mã băm email (khóa `email_hash`, như `marketing_waitlist.email_hash`) để không gửi lại nếu đăng ký lại. Hiện `purge` xóa dòng danh sách chờ cùng chặn gửi của nó; thiết kế mới cần quyết điều này (câu hỏi mở 2).
4. **Nhật ký Admin:** `admin_access_log.subject_user_id` chuyển về `null` (khóa ngoại `set null`); dòng vẫn còn với `subject_hash`, đủ để trả lời "tài khoản bị xóa đã từng bị xem vào lúc nào" nếu có khiếu nại. `admin_access_cases` cùng cách. Đây là ngoại lệ có chủ ý của quy tắc "xóa hết": nhật ký là bằng chứng chống lạm quyền. Câu hỏi mở 4.
5. **Trả về của `purge`:** thêm các số đếm mới (`app_events`, `consent`) cho hàm kiểm thử; chỉ số đếm, không dữ liệu.
6. Trang [Xóa tài khoản và dữ liệu](../../apps/web/src/content/legal/vi/account-deletion.md) và danh sách "dữ liệu giữ lại" cập nhật trong cùng lô công bố (xem bản nháp chính sách, khối 7).

Kiểm thử bắt buộc cho lô sau: tài khoản có đủ dòng ở mọi bảng mới → chạy `purge` → không còn dòng nào gắn `user_id`; phép thử đối chứng âm (dòng của người khác còn nguyên); nhân viên vẫn bị `staff_blocked`.

## 7. Cách khớp với hợp đồng sự kiện

- Tên và thuộc tính ở `app_events` phải trùng `docs/contracts/analytics-events.json` (khối `app`, `allowedProperties`). Thuộc tính đang có trong hợp đồng nhưng chưa có cột trong 3.2: `article`, `medium`, `query_length`, `result_count`, `result_type`, `source` (dành cho web). App không dùng; không thêm cột cho tới khi có sự kiện app cần.
- Mọi lô thêm tên sự kiện sửa hợp đồng **trước**, rồi mới sửa `check` của bảng, rồi mới viết mã gửi.
- Hợp đồng ghi "app events are blocked until the lawyer answers": bảng và hàm nhận có thể viết trước nhưng công tắc gửi sự kiện của app giữ tắt.

## 8. Câu hỏi mở

| # | Câu hỏi | Ai trả lời | Ảnh hưởng nếu đổi |
|---|---|---|---|
| 1 | Sự kiện sử dụng có cần đồng ý riêng (một công tắc trong Cài đặt, mặc định?) hay chỉ cần thông báo trong chính sách? Phụ thuộc câu (b) | Luật sư, Owner | Thêm bảng/cột trạng thái đồng ý sự kiện; hàm nhận phải kiểm; số liệu phễu ít hơn nếu mặc định tắt |
| 2 | Bằng chứng đồng ý và dòng chặn gửi có phải giữ sau khi xóa tài khoản không, giữ gì, bao lâu? | Luật sư (câu (a)) | Bảng bằng chứng rút gọn bằng mã băm; sửa `purge` và trang xóa tài khoản |
| 3 | Mã cài đặt ẩn danh (`install_id`) có tự nó là dữ liệu cá nhân? Có xóa các sự kiện trước lúc đăng nhập cùng `install_id` khi xóa tài khoản? | Luật sư | Xóa rộng hơn trong `purge` hoặc chấp nhận để lại sự kiện chưa gắn tài khoản tới hết thời hạn lưu |
| 4 | Nhật ký Admin có được và có phải sống sót sau xóa tài khoản, dưới dạng mã băm? Thời hạn? | Luật sư, Owner | Khóa ngoại `set null` + `subject_hash` (mặc định thiết kế) hoặc xóa dây chuyền |
| 5 | Vai trò nào được mở ca mức 2? Đề xuất: chỉ `owner` và `admin`; `safety_reviewer` chỉ trong ca gắn với một `safety_events`; `editor` không | Owner | Chính sách RLS và hàm mở ca; giao diện Admin |
| 6 | Dọn theo hạn lưu cần xóa dòng ở bảng "chỉ thêm" (sự kiện, nhật ký): dùng hàm dọn riêng có kiểm chứng, hay phân vùng bảng theo tháng rồi bỏ phân vùng? | Opus (thiết kế), rà bảo mật | Độ phức tạp; có trigger chặn xóa ngoài hàm dọn |
| 7 | Hai tài khoản dùng chung một địa chỉ email danh sách chờ, hoặc người dùng đổi email: ghép `waitlist_id` và `user_id` thế nào, hay để hai chủ thể và chỉ chặn gửi theo mã băm email? | Opus, Fable phản biện | Có thể cần cột `email_hash` ở bảng chặn gửi |
| 8 | Hỏi lại đồng ý một lần: lưu `reask_count` ở `user_marketing_state` (đề xuất) hay suy ra từ lịch sử? | Opus | Nhỏ |
| 9 | Câu hỏi Có/Không có xuất hiện cả với người dùng hiện có (đã đăng ký trước khi lô này chạy) khi họ mở app lần đầu sau cập nhật không? Nếu không, họ ở trạng thái `unanswered` và không nhận email quảng cáo | Owner | Màn hỏi lại cho người dùng cũ; số người nhận tin |
| 10 | Thời hạn cụ thể: sự kiện 13 tháng, nhật ký Admin 24 tháng, ca mở 60 phút (tối đa 24 giờ) | Luật sư, Owner | Hằng số trong hàm dọn và hàm mở ca |
| 11 | Bản thiết kế này sẽ được Fable 5.2 (medium) phản biện trước khi viết SQL; phát hiện ghi vào hồ sơ rà soát của lô | Người điều phối | Có thể đổi các mục ở trên |

## 9. Đã kiểm chứng và chưa

**Đã kiểm chứng (đọc mã trên `main` ee48b89 ngày 01/12/2026):**
- Cấu trúc, ràng buộc và quyền của `marketing_consent_events`, `marketing_suppressions`, `marketing_email_tokens`, `marketing_deliveries` và hàm `register_marketing_waitlist_request` trong migration `20260913143958`.
- Nội dung của `nilaza_account_delete_begin/purge/finish` trong `20261025000000`: những gì `purge` xóa, che và trả về; việc chặn tài khoản nhân viên.
- Cột của `usage_events`, `admin_audit_logs`, `in_app_notifications`, `notification_preferences` ở các migration đầu.
- Tên sự kiện và thuộc tính cho phép trong `docs/contracts/analytics-events.json`.

**Chưa kiểm chứng:**
- Không chạy SQL minh họa ở bất cứ đâu; cú pháp, tên ràng buộc, tương tác với dữ liệu hiện có (đặc biệt đổi `waitlist_id` thành nullable và thay ràng buộc `event_type`) chưa thử, chưa chạy trên bản sao dữ liệu.
- Chưa rà các migration sau bản đầu để khẳng định vai trò Admin hiện không có đường đọc bảng nhật ký/trò chuyện của người dùng.
- Chưa có phản biện của Fable 5.2 và rà bảo mật độc lập; chưa qua `nilaza-content-review`.
- Mọi điều liên quan pháp luật chờ luật sư; thời hạn lưu là đề xuất chưa có căn cứ pháp lý.
