# Thiết kế dữ liệu trên giấy: đồng ý, sự kiện sử dụng, nhật ký Admin xem người dùng

**Ngày:** 01/12/2026 (bản sửa sau phản biện Fable 5.2) · **Trạng thái:** thiết kế trên giấy cho lô sau (luồng C, Chặng 2).

> **Chỉ là thiết kế.** Không có migration nào được viết, không có SQL nào được áp dụng, không có thay đổi mã. **Mọi mục P1 của phản biện phải đóng (mục 10) trước khi viết bất kỳ dòng SQL nào, và SQL cần Owner duyệt.** Các khối SQL bên dưới đều là MINH HỌA, chưa phải migration, chưa chạy thử.

**Điều kiện mở lô:** luật sư trả lời [bộ câu hỏi](LAWYER_QUESTION_PACKET.vi.md), mọi P1 đã đóng, và Owner duyệt SQL. Phần sự kiện sử dụng của app còn bị chặn bởi câu hỏi (b). Thiết kế dùng [danh sách sự kiện](../contracts/analytics-events.json) làm nguồn tên và thuộc tính. Không phải tư vấn pháp lý; các thời hạn lưu là **đề xuất** để luật sư và Owner chốt.

## 1. Nguyên tắc

1. **Mở rộng, không nhân đôi.** Mô hình đồng ý của danh sách chờ (`marketing_consent_events`, `marketing_suppressions`, `marketing_email_tokens`, `marketing_deliveries`, hàm `register_marketing_waitlist_request`) đã chạy đúng ý: lịch sử chỉ thêm, ghi bằng một hàm trong một giao dịch, không có quyền cho `anon` và `authenticated`. Người dùng ứng dụng đi vào **cùng các bảng đó**, thêm chủ thể thứ hai là tài khoản.
2. **Sự kiện chỉ gồm tên và giá trị rút gọn.** Bảng có ràng buộc ở mức cơ sở dữ liệu, không chỉ dựa vào mã app (xem 3.2).
3. **Không có đường nào cho client Admin đọc nội dung riêng tư mà không để lại nhật ký.** Đọc nội dung riêng tư phải đi qua một hàm gắn với JWT của chính người Admin, ghi nhật ký trong cùng giao dịch (xem 3.3). Đây là điều thiết kế bảo đảm cho client Admin; các lối vòng còn lại (khóa dịch vụ, trang quản lý cơ sở dữ liệu, bản sao lưu) được liệt kê và chặn bằng biện pháp tổ chức, không bằng mã (3.3).
4. **Xóa tài khoản xóa phần của người dùng, giữ phần tối thiểu pháp lý yêu cầu** (nếu luật sư xác nhận), qua đúng đường `nilaza_account_delete_purge` đã có.
5. **Từ ngữ.** Mã cài đặt (`install_id`) là mã ngẫu nhiên, không phải ẩn danh: khi người dùng đăng nhập, máy chủ gắn mã này với tài khoản. `subject_hash` là bí danh (pseudonymous), không phải ẩn danh.

## 2. Hiện trạng để bám vào (đã đọc trong repo)

| Thành phần | Đã có | Ghi chú cho thiết kế |
|---|---|---|
| `marketing_consent_events` | `waitlist_id` (bắt buộc, khóa ngoại xóa dây chuyền), `event_type` (6 giá trị), `consent_version`, `source`, `metadata jsonb` (không email, không token), `occurred_at` | Chỉ thêm: `service_role` chỉ có `select, insert`. "Chỉ thêm" hiện dựa vào quyền, chưa có trigger chặn sửa. Khóa ngoại `waitlist_id` đang xóa dây chuyền: khi thêm trigger chặn xóa, phải xử lý như 3.1 |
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

- `marketing_consent_events`: thêm `user_id uuid null`; đổi `waitlist_id` thành nullable; thêm ràng buộc **đúng một** trong hai (`(waitlist_id is null) <> (user_id is null)`). Giữ nguyên tên cột `consent_version`: giá trị chính là `copy_version` của câu chữ đã hiển thị (cùng một chuỗi với `copy_version` trong sự kiện `consent_answered`); không đổi tên cột để khỏi vỡ hàm cũ.
- **Khóa ngoại và xóa dây chuyền (đóng P1-2).** Bảng lịch sử đồng ý sẽ có trigger chặn `update`/`delete` (mục 4). Xóa dây chuyền khi xóa tài khoản là các lệnh `delete` do khóa ngoại sinh ra, nên **sẽ bị chính trigger này chặn**: hai thiết kế mâu thuẫn nhau. Chọn: **`user_id` ở bốn bảng đồng ý không có khóa ngoại và không dùng `on delete cascade`**; việc xóa là **một lệnh xóa tường minh bên trong `nilaza_account_delete_purge`**, qua một hàm có bảo vệ (`nilaza_private.purge_consent_for_user`) đặt một cờ chỉ có hiệu lực trong giao dịch hiện tại mà trigger chấp nhận; ngoài hàm đó trigger chặn mọi sửa và xóa. Lý do: (1) đường xóa duy nhất, dễ kiểm thử và dễ kiểm tra bằng phép thử đối chứng âm; (2) không có xóa ngầm khi ai đó xóa nhầm một dòng `auth.users` ngoài đường `account-delete`; (3) nếu luật sư yêu cầu giữ bằng chứng tối thiểu, bước sao chép sang bảng bằng chứng rút gọn nằm ngay trong cùng hàm. Hai lối khác đã cân nhắc và không chọn: khóa bằng chứng theo `email_hash` (phụ thuộc câu trả lời của luật sư cho (a), để làm sau nếu cần), và trigger có ngoại lệ cho dọn dữ liệu (kém dễ kiểm thử hơn một hàm riêng). Trong khi chưa có hàm xóa tường minh, kiểm thử bắt buộc ở mục 6 phải thấy không còn dòng nào.
- Mở rộng `event_type` thêm: `answered_yes`, `answered_no`, `withdrawn`, `reasked` (câu hỏi được hỏi lại). Giữ 6 giá trị cũ.
- Thêm cột `channel text not null default 'email'` (chuẩn bị cho kênh khác; chỉ 'email' ở lô này) và `locale text`. `source` giữ nghĩa cũ, giá trị mới: `app_signup`, `app_settings`, `app_reask`, `email_unsubscribe_link`.
- `marketing_suppressions`, `marketing_email_tokens`, `marketing_deliveries`: cùng cách (thêm `user_id` nullable, đúng một chủ thể, không khóa ngoại, xóa tường minh trong `purge`) để một người vừa ở danh sách chờ vừa có tài khoản không bị gửi hai lần và hủy nhận có hiệu lực trên cả hai.
- **Chỉ mục (đóng P1-3).** Bảng `marketing_suppressions` hiện có `marketing_suppressions_one_active_idx` duy nhất theo `waitlist_id` khi `active`; thêm chỉ mục duy nhất một phần tương ứng theo `user_id` khi `active`, và chỉ mục tra cứu phía người dùng cho cả bốn bảng (xem khối minh họa). Thiếu chỉ mục này thì hàm gửi có thể thấy hai dòng chặn đang hoạt động cho một người, hoặc quét toàn bảng khi xóa tài khoản.
- **Trạng thái hiện tại của một tài khoản** nằm ở bảng nhỏ mới, giống vai trò `marketing_waitlist.status` nhưng chỉ chứa trạng thái, không chứa email (email vẫn ở `auth.users`):

```sql
-- MINH HỌA, chưa phải migration
create table public.user_marketing_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email_marketing text not null default 'unanswered'
    check (email_marketing in ('unanswered','yes','no','withdrawn')),
  reask_count smallint not null default 0 check (reask_count between 0 and 1),
  last_event_id bigint,   -- không có khóa ngoại: lịch sử đồng ý không được xóa dây chuyền (đóng P1-5)
  updated_at timestamptz not null default now()
);

alter table public.marketing_consent_events
  alter column waitlist_id drop not null,
  add column user_id uuid,            -- không khóa ngoại, không cascade (xem P1-2 ở trên)
  add column channel text not null default 'email',
  add column locale text check (locale in ('vi','en')),
  add column copy_version_ref text,   -- khóa ngoại tới consent_copy_versions (P1-7), điền cho dòng mới
  add constraint consent_one_subject check ((waitlist_id is null) <> (user_id is null));
-- event_type: thay ràng buộc check bằng danh sách 6 giá trị cũ + 4 giá trị mới.

-- Chỉ mục (P1-3)
create unique index marketing_suppressions_one_active_user_idx
  on public.marketing_suppressions (user_id) where active and user_id is not null;
create index marketing_consent_events_user_time_idx
  on public.marketing_consent_events (user_id, occurred_at desc) where user_id is not null;
create index marketing_email_tokens_user_idx
  on public.marketing_email_tokens (user_id) where user_id is not null;
create index marketing_deliveries_user_idx
  on public.marketing_deliveries (user_id, status) where user_id is not null;

-- Phiên bản câu chữ đã hiển thị, bất biến (P1-7)
create table public.consent_copy_versions (
  version text not null,
  locale text not null check (locale in ('vi','en')),
  exact_text text not null,           -- nguyên văn câu hỏi và hai nút đã hiển thị
  published_at timestamptz not null default now(),
  primary key (version, locale)
);
-- cùng trigger chặn update/delete như bảng lịch sử đồng ý; dòng đồng ý mới tham chiếu (version, locale).
```

- **Bằng chứng bất biến về câu chữ (đóng P1-7).** Chỉ lưu chuỗi `copy_version` thì sau này không chứng minh được người dùng đã thấy chính xác câu nào. Bảng `consent_copy_versions` (mã phiên bản, ngôn ngữ, nguyên văn, thời điểm công bố) chỉ thêm, không sửa; dòng đồng ý mới có khóa ngoại tới đó. Mỗi lần luật sư hoặc chủ dự án đổi câu chữ là một phiên bản mới.
- **Một hàm ghi duy nhất**, cùng kiểu `register_marketing_waitlist_request`: `record_marketing_consent_answer(p_user, p_answer, p_copy_version, p_source, p_locale)`, chạy bằng `service_role`, trong một giao dịch: **khóa dòng `user_marketing_state` của tài khoản (`select ... for update`)**, thêm dòng lịch sử, cập nhật `user_marketing_state`, và tạo, giữ hoặc nhả dòng chặn gửi theo thứ tự ưu tiên bên dưới. Hàm từ chối nếu `auth.users.email_confirmed_at` còn trống (chưa xác nhận email thì không có đồng ý nào cho địa chỉ đó). Hiệu lực của việc rút lại trong giao dịch là thiết kế; con số thực tế chỉ được công bố sau khi đã chạy và kiểm chứng.
- **Thứ tự ưu tiên của dòng chặn gửi (đóng P1-6).**
  - Trả lời "Có" chỉ nhả dòng chặn có `reason = 'unsubscribe'` của chính người dùng. **Không bao giờ** nhả `bounce`, `complaint` hay `manual`.
  - Lần trả lời "Không" đầu tiên (từ trạng thái `unanswered`) **không tạo dòng chặn**: người đó chưa có đồng ý, và điều kiện gửi đã yêu cầu `yes`. Dòng chặn chỉ tạo khi có `withdrawn`, hủy nhận qua email, hoặc sự kiện thư không gửi được / địa chỉ bị báo là thư rác.
  - Vì chỉ mục "một dòng đang hoạt động" ở trên, khi đã có `unsubscribe` đang hoạt động mà đến một `bounce`/`complaint`, hàm nâng lý do của dòng đó lên mức mạnh hơn thay vì thêm dòng thứ hai; thứ tự mạnh dần: `unsubscribe` < `bounce` < `complaint` < `manual`.
  - Mọi dòng chặn còn được khóa **theo `email_hash`** (cùng cách băm như `marketing_waitlist.email_hash`), và hàm gửi kiểm tra theo `email_hash` của **địa chỉ hiện tại** ở thời điểm gửi. Nhờ đó đổi email, hai tài khoản dùng chung địa chỉ, hay đăng ký lại đều không vượt qua được một lần từ chối (đóng câu hỏi mở 2 và 7, và mục 6.3). Mã băm này sống bao lâu sau khi xóa tài khoản phụ thuộc câu trả lời của luật sư cho (a).
- **Điều kiện gửi email quảng cáo** (cho lô email sau): chỉ gửi khi `user_marketing_state.email_marketing = 'yes'`, `email_confirmed_at` không rỗng, và không có dòng chặn đang hoạt động theo `user_id` **hay** theo `email_hash` hiện tại. **Không bao giờ** suy ra từ `notification_preferences` (kênh email mặc định bật) hay từ việc có tài khoản.
- **Hỏi lại một lần.** `reask_count` được tăng chỉ bởi hàm ghi (đã khóa dòng, nên hai lần bấm đồng thời không vượt 1). Lần hỏi đầu tiên cho người dùng đã có từ trước lô này **không phải hỏi lại** và không tính vào `reask_count`.
- Hộp thư trong app và email dịch vụ **không** đọc `user_marketing_state`.

*Phương án 2 (không chọn):* tạo bộ bảng đồng ý riêng cho người dùng app. Tách như vậy phải viết lại logic chặn gửi, hủy nhận và hàng đợi lần thứ hai, và người vừa ở danh sách chờ vừa có tài khoản có hai nguồn sự thật. Chỉ chọn nếu luật sư yêu cầu lưu bằng chứng của người dùng app theo quy tắc khác với danh sách chờ.

**Cột và kiểu:**

| Bảng | Cột mới hoặc đổi | Kiểu | Ghi chú |
|---|---|---|---|
| `marketing_consent_events` | `user_id` | `uuid null`, không khóa ngoại | Đúng một chủ thể với `waitlist_id`; xóa tường minh trong `purge` |
| | `waitlist_id` | `uuid null` (trước đây not null) | |
| | `consent_version` | `text not null` (giữ) | Chính là `copy_version`; dòng mới thêm tham chiếu `consent_copy_versions` |
| | `source`, `channel`, `locale` | `text` | `source` thêm giá trị mới |
| | `event_type` | `text` | Thêm 4 giá trị |
| `consent_copy_versions` | cả bảng | như khối DDL | Bất biến |
| `user_marketing_state` | cả bảng | như khối DDL | Một dòng mỗi tài khoản |

### 3.2 Sự kiện sử dụng của app

```sql
-- MINH HỌA, chưa phải migration
create table public.app_events (
  id bigint generated always as identity,
  install_id uuid not null,                       -- mã ngẫu nhiên do app tạo, không suy ra thiết bị; không phải ẩn danh
  user_id uuid,                                   -- máy chủ gắn khi đã đăng nhập; không do app gửi; không khóa ngoại (xóa tường minh)
  event_name text not null check (event_name in (
    'app_open','onboarding_complete','feature_open','reading_complete',
    'journal_entry_saved','paywall_view','notification_open','consent_answered'
  )),
  locale text not null check (locale in ('vi','en')),
  surface text not null,                          -- giá trị lấy từ sổ đăng ký (registry), không dùng regex tự do
  app_version text not null check (app_version ~ '^[0-9A-Za-z.\-]{1,20}$'),
  feature text check (feature in ('tarot','astrology','numerology','oracle','council','journal','book_quote','explore')),
  answer text check (answer in ('yes','no')),
  copy_version text check (copy_version ~ '^[a-z0-9_.\-]{1,40}$'),
  target text,                                    -- từ sổ đăng ký
  variant text,                                   -- từ sổ đăng ký
  client_event_id uuid not null,                  -- do app sinh, để khử trùng lặp khi gửi lại
  occurred_at timestamptz not null,               -- giờ máy; bị chặn lệch quá xa giờ máy chủ
  received_at timestamptz not null default now(),
  primary key (id, received_at)                   -- khóa phân vùng phải nằm trong khóa chính
) partition by range (received_at);               -- phân vùng theo tháng (P1-9)

create index app_events_user_time_idx on public.app_events (user_id, received_at desc) where user_id is not null;
create index app_events_name_time_idx on public.app_events (event_name, received_at desc);
create index app_events_install_idx on public.app_events (install_id, received_at desc);   -- P1-10

-- Tổng hợp theo ngày: giữ 13 tháng; không có user_id, không có install_id.
create table public.app_events_daily (
  day date not null,
  event_name text not null,
  feature text, surface text, locale text, app_version text,
  events bigint not null,
  primary key (day, event_name, feature, surface, locale, app_version)
);
```

Quyết định thiết kế:
- **Không có cột `jsonb` tự do.** Mỗi thuộc tính cho phép là một cột có ràng buộc; thêm thuộc tính mới = migration mới và sửa `analytics-events.json` trước. Vì vậy mã app có lỗi cũng không đưa được chữ người dùng gõ vào bảng. Lưu ý: bảng `usage_events` của bản đầu **vẫn nhận `jsonb` tự do**; phải giới hạn quyền ghi hoặc thêm ràng buộc, và app không được dùng nó cho sự kiện (xem "Việc nhỏ trước SQL").
- **Giá trị `surface`, `target`, `variant` lấy từ sổ đăng ký** (một danh sách cố định nằm trong hợp đồng sự kiện hoặc một bảng nhỏ), kiểm ở hàm nhận. Biểu thức chính quy chỉ giới hạn hình dạng, không chặn được chữ người dùng nhét vào một chuỗi hợp lệ.
- **Kiểm theo từng sự kiện:** mỗi `event_name` có ràng buộc riêng về thuộc tính bắt buộc và cấm (ví dụ `feature_open` bắt buộc có `feature`; `consent_answered` bắt buộc có `answer` và `copy_version`; các sự kiện khác cấm `answer`).
- **Khử trùng lặp:** app sinh `client_event_id`; hàm nhận bỏ qua sự kiện đã có cùng `(install_id, client_event_id)` trong cửa sổ ngắn. Ràng buộc `unique` trên bảng phân vùng bắt buộc chứa `received_at`, nên một mình nó không đủ; khử trùng lặp nằm ở hàm nhận.
- `event_name` phải trùng khối `app.events` ở `analytics-events.json`; mỗi lần thêm tên là sửa cả hai nơi (quy tắc của tệp đó).
- Nhận qua **một Edge Function** (`service_role`), không cho app ghi trực tiếp vào bảng: hàm kiểm danh sách tên và thuộc tính, lấy `user_id` từ phiên đăng nhập (không tin giá trị app gửi), chặn lô quá lớn, giới hạn số sự kiện mỗi mã cài đặt mỗi phút. **Bổ sung (đóng P1-11):** giới hạn theo địa chỉ IP ở lớp biên (trước khi vào hàm), trần tổng số dòng nhận mỗi ngày (vượt trần thì bỏ sự kiện thay vì làm đầy cơ sở dữ liệu), và trước khi đăng nhập chỉ chấp nhận một tập sự kiện hạn chế (xem "Chế độ trước khi đăng nhập"). Hàm chỉ ghi khi công tắc "sự kiện" của người dùng cho phép (nếu luật sư yêu cầu đồng ý riêng; xem câu hỏi mở).
- `consent_answered` ghi song song với dòng ở `marketing_consent_events`; **bản có giá trị pháp lý là dòng ở bảng đồng ý**, sự kiện chỉ để đo phễu. Hai bên cùng `copy_version`.
- `occurred_at` lấy từ máy người dùng chỉ để xếp thứ tự; mọi tính thời hạn lưu dùng `received_at`.
- **Phân vùng và dung lượng (đóng P1-9).** Bảng phân vùng theo tháng trên `received_at`. Dòng thô giữ khoảng **90 ngày**; tổng hợp theo ngày (`app_events_daily`) giữ **13 tháng** để so cùng kỳ năm trước (trả lời câu hỏi mở 6: dọn bằng bỏ phân vùng, không xóa từng dòng). Rủi ro: gói cơ sở dữ liệu có hạn mức dung lượng (nhóm nhớ mức 500 MB; chưa kiểm chứng gói dự án đang dùng), vượt thì cơ sở dữ liệu có thể chuyển sang chế độ chỉ đọc và làm hỏng cả đăng nhập lẫn ghi nhật ký; vì vậy cần trần số dòng mỗi ngày ở trên và theo dõi dung lượng trước khi bật sự kiện.
- **Chế độ trước khi đăng nhập (đóng P1-10).** Câu trả lời của luật sư cho (b2) quyết định một trong hai: (i) không thu gì cho tới khi người dùng thấy thông báo và đăng nhập; (ii) chỉ thu một tập sự kiện hạn chế gắn `install_id`, giữ ngắn, không liên kết ngược về tài khoản sau khi đăng nhập. Mặc định thiết kế: (i) cho tới khi có câu trả lời. Việc xóa theo `install_id` khi xóa tài khoản (mục 6) chỉ áp cho các dòng **`user_id is null`**, và dùng chỉ mục `app_events_install_idx`.

### 3.3 Admin xem dữ liệu một người dùng (cách A)

Hai mức theo quyết định của Owner. Mức 1 (tài khoản, hành vi, mua hàng) xem được nhưng có ghi vết. Mức 2 (nội dung riêng tư) cần mở ca có lý do. **Cả hai mức đều chỉ đọc qua hàm**, không có chính sách RLS cho phép client Admin `select` trực tiếp.

```sql
-- MINH HỌA, chưa phải migration
create table public.admin_access_cases (
  id uuid primary key default gen_random_uuid(),
  opened_by uuid references auth.users(id) on delete set null,   -- set null (P1-5): xóa tài khoản nhân viên không bị chặn bởi nhật ký
  opened_by_hash text not null check (opened_by_hash ~ '^[a-f0-9]{64}$'),  -- bí danh của người mở, còn lại sau khi tài khoản bị xóa
  subject_user_id uuid references auth.users(id) on delete set null,
  subject_hash text not null check (subject_hash ~ '^[a-f0-9]{64}$'),  -- cùng cách băm với account_deletion_requests; bí danh, không phải ẩn danh
  reason_code text not null check (reason_code in ('user_support_request','abuse_suspected','legal_request')),
  reason_note text check (char_length(reason_note) <= 300),  -- không được trích nội dung người dùng
  scope text[] not null
    check (scope <@ array['journal','chat','tarot','birth_profile','other_person']::text[]),  -- danh sách cho phép
  opened_at timestamptz not null default now(),
  expires_at timestamptz not null,    -- ngắn: đề xuất 60 phút
  closed_at timestamptz,
  check (expires_at > opened_at),
  check (expires_at <= opened_at + interval '24 hours')
);

create table public.admin_access_log (
  id bigint generated always as identity primary key,
  admin_user_id uuid references auth.users(id) on delete set null,
  admin_hash text not null check (admin_hash ~ '^[a-f0-9]{64}$'),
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

**Đóng P0-1: đọc mức 2 gắn với JWT của chính người Admin.**
- Đọc đi qua một hàm `nilaza_private.read_private_area(p_case_id, p_area, ...)` kiểu `security definer`, theo đúng mẫu của `nilaza_private.growth_waitlist_overview` (migration `20260913184421`): kiểm `auth.uid() is not null` và `nilaza_private.has_capability('users.private_access')`, ném lỗi `42501` nếu không đạt; kèm một hàm bọc `public.*` kiểu `security invoker` để client Admin gọi bằng JWT của chính mình. **Không** chạy bằng `service_role` qua Edge Function dùng khóa dịch vụ chung (như bản nháp trước): khi đó hàm không biết ai gọi, và hàm bọc `security invoker` cũng không đổi được điều đó.
- Hàm là `volatile` (không `stable`) vì ghi nhật ký, nên PostgREST chỉ cho gọi bằng **POST**, không bằng GET được lưu đệm hay gọi lại vô tình.
- Trong hàm: kiểm ca còn hạn, đúng phạm vi (`p_area` nằm trong `scope`) và **`opened_by = auth.uid()`**; **chèn dòng `admin_access_log` trước, rồi mới trả dữ liệu**, cùng giao dịch. Không có dòng nhật ký thì không có dữ liệu.
- Mức 1 cũng chỉ qua hàm tương tự (`nilaza_private.read_user_overview(p_user, p_area)`, cần `users.read`), ghi `level = 1`. Không cấp chính sách `select` trực tiếp trên `app_events`, `user_marketing_state` hay bảng giao dịch cho client Admin theo từng người.
- **Cách diễn đạt sau phản biện:** thiết kế bảo đảm "không có đường nào cho client Admin đọc mà không có nhật ký". Thiết kế **không** bảo đảm "mọi cách đọc đều có nhật ký".

**Các lối vòng còn lại và biện pháp tổ chức (đề xuất, chưa có):**

| Lối vòng | Vì sao mã không chặn được | Biện pháp tổ chức đề xuất |
|---|---|---|
| Khóa dịch vụ (service key) | Có toàn quyền, bỏ qua RLS | Chỉ nằm trong bí mật của Edge Function và nơi triển khai, không bao giờ trong client Admin; danh sách người chạm vào được ghi lại; thay khóa khi có người rời đội |
| Trang quản lý cơ sở dữ liệu (SQL editor, quyền `postgres`) | Quyền cao nhất của nhà cung cấp | Giới hạn số người có tài khoản và bật xác thực hai bước; ghi lại việc dùng; luật "không đọc nội dung riêng tư ở đây nếu không có ca mở" |
| Bản sao lưu | Chứa toàn bộ dữ liệu | Giới hạn người khôi phục; mọi lần khôi phục ghi vào nhật ký tổ chức; xác định bản sao lưu được giữ bao lâu và có bị xóa khi người dùng xóa tài khoản không (chờ luật sư) |

Ai giám sát chính các lần mở mức 2 của Owner? Mục này chưa có người: cần chủ dự án chỉ định một người thứ hai (ví dụ cố vấn kỹ thuật hoặc luật sư) xem lại nhật ký định kỳ; xem "Việc nhỏ trước SQL".

**Các đường khác dẫn tới chữ của người dùng (đóng P1-12).** Ngoài ba bảng ở trên còn có những chỗ nhân viên có thể thấy chữ người dùng; mỗi chỗ phải **đi qua nhật ký** hoặc được **nêu rõ là ngoại lệ** (đọc tên từ migration; chưa rà nội dung quyền từng bảng):

| Đường | Có gì | Xử lý đề xuất |
|---|---|---|
| Vết AI (`ai_trace_runs`, `ai_trace_spans`, `ai_trace_payload_refs`, migration `20260909014614`) và bản chụp QA | Có thể chứa lời nhắn và câu trả lời của một lần gọi AI | Xác định trường nào chứa chữ người dùng; đưa việc xem chúng vào cùng hàm đọc mức 2, hoặc ghi rõ là ngoại lệ chỉ cho `ai.read`, có thời hạn và đã được nêu trong chính sách |
| `safety_events.summary` | Phần mô tả có thể trích lời người dùng; cả bốn vai trò hiện qua `is_admin()` đọc và cập nhật được | Giới hạn theo `safety.review`; ghi nhật ký mỗi lần mở; hoặc cắt mô tả khỏi màn danh sách. Khối 6 của bản nháp chính sách đã nêu đây là ngoại lệ có chủ ý |
| Phản hồi AI và phân loại phản hồi (`nilaza_private.ai_feedback`, `ai_answer_receipts`; migration `20261014080754`, `20261113110100`) | Có thể có chữ người dùng nhập khi phản hồi | Cùng cách: đưa qua nhật ký hoặc nêu ngoại lệ |

- Nhật ký không chứa nội dung, chỉ có mã vùng dữ liệu (`area`), không chứa chữ đã đọc.
- `reason_note` có giới hạn độ dài và hướng dẫn "không trích lời người dùng"; kiểm chứng bằng rà soát chứ máy không bắt được hết.
- `subject_hash` giúp nhật ký còn nghĩa sau khi tài khoản bị xóa mà không lộ danh tính (xem mục 6). Đây là **bí danh**: ai có sẵn mã tài khoản (hoặc đoán được) vẫn băm lại để đối chiếu được. Cân nhắc băm có khóa (keyed hash / HMAC) với khóa giữ riêng; khóa là bí mật, thuộc việc Owner duyệt riêng.
- Bảng `admin_audit_logs` hiện có vẫn dùng cho thao tác quản trị khác; **không** gộp, vì nhật ký truy cập cần cột lý do, phạm vi, hạn và không sửa được.

### 3.4 Hộp thư trong app

Không tạo bảng mới trong lô này; dùng `in_app_notifications` hiện có. Việc cần thiết kế riêng khi mở lô giao diện: thêm loại bài (`welcome`, `lesson_one_minute`, `feature_guide`) vào ràng buộc `notification_type`, và quy tắc "bật sẵn, tắt được từng loại" nằm ở `notification_preferences` (kênh `in_app`). Đây là lô giao diện nên qua cổng thiết kế riêng.

## 4. Quyền truy cập và RLS

Quy ước chung của dự án: bảng riêng tư bật RLS, thu hồi mọi quyền của `public, anon, authenticated`, cấp lại tối thiểu cho `service_role`; client chỉ đi qua Edge Function hoặc hàm có kiểm quyền.

**Quyền (capability) mới (đóng P1-8).** Thêm hai quyền vào `nilaza_private.admin_capability_list()` và `nilaza_private.roles_have_capability` (migration `20261114090000_admin_team_roles`), vì hiện chưa có quyền nào nói về xem người dùng:
- `users.read` (mức 1): **mặc định chỉ `owner`**; có mở cho `admin` hay không là câu hỏi dành cho Owner.
- `users.private_access` (mức 2: mở ca và đọc nội dung riêng tư): đề xuất `owner` và `admin`; `safety_reviewer` chỉ trong ca gắn với một `safety_events`; `editor` không (câu hỏi mở 5).
- Cả hai mức chỉ qua hàm ở 3.3; không có chính sách `select` trực tiếp cho client Admin.

| Bảng | `anon` | Người dùng (`authenticated`) | Admin (`is_admin()`) | `service_role` (Edge Function) |
|---|---|---|---|---|
| `marketing_consent_events` | không | không đọc trực tiếp | đọc tổng hợp (số lượng theo `event_type`, `consent_version`), không đọc theo email | `select, insert` (không update/delete); xóa chỉ qua hàm có bảo vệ trong `purge` |
| `consent_copy_versions` | không | không | đọc | `select, insert` |
| `user_marketing_state` | không | **chỉ đọc hai cột `email_marketing` và `updated_at` của dòng mình** (chính sách `user_id = auth.uid()`); thu hồi mọi quyền rồi cấp lại `select` theo cột; **không ghi trực tiếp**, không đọc `reask_count` và `last_event_id` | đọc trạng thái từng người ở mức 1 chỉ qua hàm (ghi nhật ký) | `select, insert, update` qua hàm ghi |
| `marketing_suppressions`, `marketing_email_tokens`, `marketing_deliveries` | không | không | đọc tổng hợp | như hiện tại |
| `app_events`, `app_events_daily` | không | không | tổng hợp qua `app_events_daily` và hàm có `overview.read`; theo người dùng ở mức 1 chỉ qua hàm (ghi nhật ký) | `insert` (hàm nhận) và `select`, `delete` (dọn hạn: bỏ phân vùng; xóa tài khoản); không update |
| `admin_access_cases` | không | không | chỉ vai trò có `users.private_access`; đọc ca của chính mình | `select, insert`; `update` **chỉ cột `closed_at`** (cấp quyền theo cột) |
| `admin_access_log` | không | không | chỉ `owner` đọc toàn bộ; vai trò khác đọc dòng của chính mình; **không ai** sửa hay xóa | `insert, select`; không update, không delete (kể cả của người vận hành) |

Ghi chú:
- Người dùng chỉ đọc được **trạng thái hiện tại của chính mình** (`email_marketing`, `updated_at`). Lịch sử đồng ý đầy đủ chỉ đi qua đường xuất dữ liệu có phiên đăng nhập, nếu về sau Owner muốn người dùng tự tải về.
- **Bộ đọc tổng hợp của Admin (đóng P1-4).** `nilaza_private.growth_waitlist_overview` (migration `20260913184421`) đếm sự kiện đồng ý trên giả định mọi dòng có `waitlist_id`. Khi `waitlist_id` thành nullable, các dòng của người dùng app (với `waitlist_id` rỗng) có thể bị tính nhầm hoặc làm sai các phép nối bảng. Sửa: hàm đó phải lọc `waitlist_id is not null` ở mọi truy vấn trên bốn bảng đồng ý; và thêm một bộ đọc tổng hợp riêng cho người dùng app (`app_marketing_overview`, cùng mẫu `overview.read`, chỉ trả số đếm), không trộn hai tập.
- Chống sửa nhật ký nên thêm trigger chặn `update`/`delete` ở `marketing_consent_events`, `consent_copy_versions` và `admin_access_log` (hiện chỉ dựa vào quyền). Hai ngoại lệ, đều qua hàm riêng đã kiểm chứng: xóa tường minh trong `purge` (3.1) và dọn theo hạn lưu của nhật ký truy cập. Chỉ khi trigger này đã chạy và có phép thử, chính sách mới được ghi "không thể chỉnh sửa".
- Mọi hàm mới: `security invoker` hoặc `security definer` có `set search_path` cố định, `revoke ... from public, anon, authenticated`, chỉ `grant execute ... to service_role`, theo mẫu migration hiện có (hàm đọc của Admin ở 3.3 là ngoại lệ có chủ ý: `grant execute ... to authenticated` và tự kiểm `auth.uid()` cùng `has_capability`). Rà bảo mật độc lập (Opus xhigh) trước khi áp.

## 5. Thời hạn lưu (đề xuất, chờ luật sư và Owner)

| Dữ liệu | Đề xuất | Cách dọn |
|---|---|---|
| Sự kiện sử dụng thô `app_events` | khoảng 90 ngày kể từ `received_at` | Bỏ phân vùng theo tháng (cùng lô dọn dữ liệu D9); chỉ chạy khi hàm dọn đã được kiểm chứng |
| Tổng hợp theo ngày `app_events_daily` | 13 tháng (đủ so cùng kỳ năm trước) | Xóa theo ngày; không chứa mã người dùng hay mã cài đặt |
| Lịch sử đồng ý còn tài khoản | Suốt thời gian tài khoản tồn tại và sau đó theo câu trả lời của luật sư cho câu (a) | Xóa tường minh trong `purge` khi xóa tài khoản, trừ phần tối thiểu được phép/phải giữ (nếu có) |
| Bằng chứng đồng ý của danh sách chờ | Giữ theo thiết kế hiện tại | Không đổi trong lô này |
| `consent_copy_versions` | Giữ bao lâu còn dòng đồng ý tham chiếu tới | Không dọn riêng |
| `admin_access_cases` và `admin_access_log` | [24 tháng], tính từ `occurred_at` | Dọn theo lịch bằng hàm riêng; dòng không chứa nội dung nên rủi ro thấp |
| Dòng chặn gửi (hủy nhận, thư không gửi được, địa chỉ bị báo là thư rác) | Giữ lâu hơn bằng chứng đồng ý: nếu xóa thì người đó có thể bị gửi lại | Giữ dạng mã băm email nếu phải sống sau xóa tài khoản; thời gian giữ mã băm phụ thuộc câu trả lời (a) của luật sư |

## 6. Khi xóa tài khoản

Đường hiện có: `account-delete` gọi `nilaza_account_delete_begin` → `nilaza_account_delete_purge` → `auth.admin.deleteUser` → `nilaza_account_delete_finish`; tài khoản nhân viên bị chặn (`staff_blocked`).

Thay đổi đề xuất cho `nilaza_account_delete_purge` (lô sau, trong cùng giao dịch):
1. **`app_events`:** xóa mọi dòng có `user_id = p_user`. Các dòng cùng `install_id` mà **chưa được gắn tài khoản** (`user_id is null`, trước lúc đăng nhập) vẫn là dữ liệu có thể tái liên kết; đề xuất xóa các dòng `user_id is null` có `install_id` từng xuất hiện cùng `p_user` (một câu lệnh, dùng chỉ mục `app_events_install_idx`). Việc xóa theo `install_id` chỉ áp cho các dòng `user_id is null`. Câu hỏi mở 3.
2. **Đồng ý của tài khoản:** `user_marketing_state` xóa dây chuyền khi `auth.users` bị xóa (bảng này không phải bảng chỉ thêm). Các dòng `marketing_consent_events` (và dòng chặn gửi, token, giao hàng) có `user_id = p_user` **không** xóa dây chuyền (không có khóa ngoại, xem 3.1); `purge` xóa tường minh qua hàm có bảo vệ mà trigger chấp nhận. Nếu luật sư yêu cầu giữ tối thiểu: trước khi xóa, chép sang một bảng bằng chứng rút gọn khóa bằng `subject_hash`, không có email, chỉ gồm câu trả lời, `consent_version`, thời điểm, `source`. Mặc định thiết kế: **không giữ** cho tới khi luật sư nói phải giữ.
3. **Dòng chặn gửi:** nếu người đó đã hủy nhận, giữ một dòng chặn chỉ có mã băm email (khóa `email_hash`, như `marketing_waitlist.email_hash`) để không gửi lại nếu đăng ký lại, và hàm gửi kiểm theo `email_hash` của địa chỉ hiện tại (3.1). Hiện `purge` xóa dòng danh sách chờ cùng chặn gửi của nó; thiết kế mới đổi điều này như trên. Thời gian giữ mã băm phụ thuộc câu trả lời (a).
4. **Nhật ký Admin:** `admin_access_log.subject_user_id` chuyển về `null` (khóa ngoại `set null`); dòng vẫn còn với `subject_hash` (bí danh), đủ để trả lời "tài khoản bị xóa đã từng bị xem vào lúc nào" nếu có khiếu nại. `admin_access_cases` cùng cách; `opened_by` cũng `set null` kèm `opened_by_hash` (P1-5) để xóa tài khoản nhân viên không bị nhật ký chặn, nhưng vẫn biết ai đã mở. Đây là ngoại lệ có chủ ý của quy tắc "xóa hết": nhật ký là bằng chứng chống lạm quyền. Câu hỏi mở 4.
5. **Trả về của `purge`:** thêm các số đếm mới (`app_events`, `consent`) cho hàm kiểm thử; chỉ số đếm, không dữ liệu.
6. Trang [Xóa tài khoản và dữ liệu](../../apps/web/src/content/legal/vi/account-deletion.md) và danh sách "dữ liệu giữ lại" cập nhật trong cùng lô công bố (xem bản nháp chính sách, khối 7).

Kiểm thử bắt buộc cho lô sau: tài khoản có đủ dòng ở mọi bảng mới → chạy `purge` → không còn dòng nào gắn `user_id`; phép thử đối chứng âm (dòng của người khác còn nguyên); nhân viên vẫn bị `staff_blocked`; trigger chặn sửa/xóa vẫn chặn mọi đường ngoài `purge`.

## 7. Cách khớp với hợp đồng sự kiện

- Tên và thuộc tính ở `app_events` phải trùng `docs/contracts/analytics-events.json` (khối `app`, `allowedProperties`). Thuộc tính đang có trong hợp đồng nhưng chưa có cột trong 3.2: `article`, `medium`, `query_length`, `result_count`, `result_type`, `source` (dành cho web). App không dùng; không thêm cột cho tới khi có sự kiện app cần.
- Mọi lô thêm tên sự kiện sửa hợp đồng **trước**, rồi mới sửa `check` của bảng, rồi mới viết mã gửi.
- Hợp đồng ghi "app events are blocked until the lawyer answers": bảng và hàm nhận có thể viết trước nhưng công tắc gửi sự kiện của app giữ tắt.
- Hợp đồng sự kiện hiện ghi "anonymous install id"; theo quyết định mới không gọi mã cài đặt là ẩn danh, nên lô sau sửa chữ ở hợp đồng thành "random install id" (việc ngoài phạm vi tài liệu này).

## 8. Câu hỏi mở

| # | Câu hỏi | Ai trả lời | Ảnh hưởng nếu đổi |
|---|---|---|---|
| 1 | Sự kiện sử dụng có cần đồng ý riêng (một công tắc trong Cài đặt, mặc định?) hay chỉ cần thông báo trong chính sách? Phụ thuộc câu (b) | Luật sư, Owner | Thêm bảng/cột trạng thái đồng ý sự kiện; hàm nhận phải kiểm; số liệu phễu ít hơn nếu mặc định tắt |
| 2 | Bằng chứng đồng ý và dòng chặn gửi có phải giữ sau khi xóa tài khoản không, giữ gì, bao lâu? **Đã định hướng:** dòng chặn khóa theo `email_hash` (3.1); thời gian giữ mã băm chờ luật sư | Luật sư (câu (a)) | Bảng bằng chứng rút gọn bằng mã băm; sửa `purge` và trang xóa tài khoản |
| 3 | Mã cài đặt ngẫu nhiên (`install_id`) có tự nó là dữ liệu cá nhân? Có xóa các sự kiện trước lúc đăng nhập cùng `install_id` (các dòng `user_id is null`) khi xóa tài khoản? | Luật sư | Xóa rộng hơn trong `purge` hoặc chấp nhận để lại sự kiện chưa gắn tài khoản tới hết thời hạn lưu |
| 4 | Nhật ký Admin có được và có phải sống sót sau xóa tài khoản, dưới dạng mã băm (bí danh)? `subject_hash` có phải dữ liệu cá nhân? Thời hạn? | Luật sư, Owner | Khóa ngoại `set null` + `subject_hash` (mặc định thiết kế) hoặc xóa dây chuyền |
| 5 | Vai trò nào được mở ca mức 2 (quyền `users.private_access`)? Đề xuất: chỉ `owner` và `admin`; `safety_reviewer` chỉ trong ca gắn với một `safety_events`; `editor` không. Và quyền `users.read` mức 1: mặc định chỉ `owner`, có mở cho `admin` không? | Owner | Chính sách RLS và hàm mở ca; giao diện Admin |
| 6 | ~~Dọn theo hạn lưu ở bảng "chỉ thêm"~~ **Đã trả lời trong thiết kế:** phân vùng `app_events` theo tháng, dòng thô giữ khoảng 90 ngày, tổng hợp theo ngày giữ 13 tháng; dọn bằng bỏ phân vùng | Opus (thiết kế), rà bảo mật | Độ phức tạp; trigger chặn xóa ngoài hàm dọn; theo dõi dung lượng |
| 7 | ~~Hai tài khoản dùng chung email danh sách chờ, hoặc đổi email~~ **Đã trả lời trong thiết kế:** hai chủ thể riêng, dòng chặn khóa theo `email_hash` và kiểm theo địa chỉ hiện tại lúc gửi | Opus, Fable phản biện | Thêm cột `email_hash` ở bảng chặn gửi |
| 8 | Hỏi lại đồng ý một lần: lưu `reask_count` ở `user_marketing_state` (đề xuất; ghi qua hàm có khóa dòng) hay suy ra từ lịch sử? | Opus | Nhỏ |
| 9 | Câu hỏi Có/Không có xuất hiện cả với người dùng hiện có (đã đăng ký trước khi lô này chạy) khi họ mở app lần đầu sau cập nhật không? Nếu không, họ ở trạng thái `unanswered` và không nhận email quảng cáo. Lần hỏi đầu này không tính là hỏi lại | Owner | Màn hỏi cho người dùng cũ; số người nhận tin |
| 10 | Thời hạn cụ thể: sự kiện thô khoảng 90 ngày, tổng hợp 13 tháng, nhật ký Admin 24 tháng, ca mở 60 phút (tối đa 24 giờ) | Luật sư, Owner | Hằng số trong hàm dọn và hàm mở ca |
| 11 | Phản biện Fable 5.2 đã có (kết luận: "đồng ý, sau khi sửa"); các sửa đã gộp vào bản này (mục 10). Còn lại: rà bảo mật độc lập trước khi viết SQL | Người điều phối | Có thể đổi các mục ở trên |
| 12 | Ai giám sát các lần mở mức 2 của chính Owner (người thứ hai xem nhật ký định kỳ)? | Owner | Quy trình tổ chức, không phải mã |
| 13 | Nhật ký/Trò chuyện có thuộc điểm c khoản 1 Điều 4 (đời sống riêng tư, bí mật cá nhân) và điều đó có đổi yêu cầu khi mở ca? Có được thu sự kiện trước khi đăng nhập, theo chế độ nào? | Luật sư (câu (b1), (b2)) | Xem mục 12 |

## 9. Đã kiểm chứng và chưa

**Đã kiểm chứng (đọc mã trên `main` ee48b89 ngày 01/12/2026):**
- Cấu trúc, ràng buộc và quyền của `marketing_consent_events`, `marketing_suppressions` (kể cả chỉ mục `marketing_suppressions_one_active_idx`), `marketing_email_tokens`, `marketing_deliveries` và hàm `register_marketing_waitlist_request` trong migration `20260913143958`.
- Nội dung của `nilaza_account_delete_begin/purge/finish` trong `20261025000000`: những gì `purge` xóa, che và trả về; việc chặn tài khoản nhân viên.
- Cột của `usage_events`, `admin_audit_logs`, `in_app_notifications`, `notification_preferences` ở các migration đầu.
- Mẫu hàm đọc gắn `auth.uid()` và `has_capability` (`growth_waitlist_overview`, `20260913184421`) và danh sách quyền hiện có (`20261114090000`).
- Tên sự kiện và thuộc tính cho phép trong `docs/contracts/analytics-events.json`.
- Phản biện của Fable 5.2 (01/12/2026) đã đọc thiết kế và đưa ra các mục P0-1, P1-2 đến P1-12 và P2 đã gộp ở đây; **việc đã gộp vào văn bản chưa phải là đã kiểm chứng bằng chạy thử**.

**Chưa kiểm chứng:**
- Không chạy SQL minh họa ở bất cứ đâu; cú pháp, tên ràng buộc, tương tác với dữ liệu hiện có (đặc biệt đổi `waitlist_id` thành nullable, thay ràng buộc `event_type`, bảng phân vùng và trigger chặn sửa với đường xóa trong `purge`) chưa thử, chưa chạy trên bản sao dữ liệu.
- Chưa rà các migration sau bản đầu để khẳng định vai trò Admin hiện không có đường đọc bảng nhật ký/trò chuyện của người dùng; đã biết `safety_events` đọc được qua `is_admin()` (xem 3.3).
- Chưa kiểm tên bảng và quyền của vết AI, phản hồi AI và phân loại phản hồi (3.3, P1-12).
- Chưa kiểm hạn mức dung lượng của gói cơ sở dữ liệu đang dùng.
- Chưa có rà bảo mật độc lập; chưa qua `nilaza-content-review` đầy đủ.
- Mọi điều liên quan pháp luật chờ luật sư; thời hạn lưu là đề xuất chưa có căn cứ pháp lý.

## 10. Phản biện Fable 5.2: các mục đã gộp (đóng trước khi viết SQL)

Kết luận của phản biện: "đồng ý, sau khi sửa". Bảng dưới là nơi mỗi mục được xử lý; mục nào còn "chờ" thì chưa được viết SQL.

| Mục | Nội dung | Xử lý trong tài liệu | Còn chờ |
|---|---|---|---|
| P0-1 | Đọc mức 2 phải gắn với JWT của chính Admin | 3.3: hàm `security definer` ở `nilaza_private`, `auth.uid()` + `has_capability`, volatile, POST, ghi nhật ký trước khi trả; liệt kê lối vòng và biện pháp tổ chức | Rà bảo mật độc lập |
| P1-2 | Trigger chỉ-thêm xung đột với xóa dây chuyền | 3.1: không khóa ngoại, xóa tường minh qua hàm có bảo vệ trong `purge` | Thử trên bản sao |
| P1-3 | Chỉ mục duy nhất một phần và chỉ mục tra cứu | 3.1 (khối minh họa) | |
| P1-4 | `growth_waitlist_overview` phải lọc `waitlist_id is not null`; thêm bộ đọc riêng cho app | Mục 4 | Sửa hàm khi có migration |
| P1-5 | `last_event_id` và `opened_by` | 3.1 (bỏ khóa ngoại), 3.3 (`set null` + `opened_by_hash`) | |
| P1-6 | Thứ tự ưu tiên chặn gửi | 3.1 | Luật sư (a) cho thời gian giữ mã băm |
| P1-7 | Bảng phiên bản câu chữ bất biến | 3.1 (`consent_copy_versions`) | |
| P1-8 | Quyền `users.read`, `users.private_access` | Mục 4 | Owner quyết vai trò |
| P1-9 | Phân vùng `app_events`, 90 ngày thô, 13 tháng tổng hợp | 3.2, mục 5 | Kiểm hạn mức gói |
| P1-10 | Chế độ trước khi đăng nhập; xóa theo `install_id` chỉ với `user_id is null`; chỉ mục | 3.2, mục 6 | Luật sư (b2) |
| P1-11 | Giới hạn IP, trần hằng ngày, tập sự kiện trước khi đăng nhập | 3.2 | |
| P1-12 | Các đường khác tới chữ người dùng | 3.3 (bảng) | Rà quyền từng bảng |

## 11. Việc nhỏ trước SQL

Danh sách ngắn các việc P2, làm cùng lô:
- **`admin_access_cases`:** cấp quyền theo cột chỉ cho `closed_at` (không ai sửa lý do, phạm vi, hạn sau khi mở); ràng buộc `expires_at <= opened_at + 24 giờ`; `scope` chỉ nhận các giá trị trong danh sách cho phép (đã có trong khối minh họa 3.3).
- **`user_marketing_state`:** thu hồi mọi quyền, rồi chỉ cấp `select` cho `email_marketing` và `updated_at` (đã nêu ở mục 4).
- **Bảng từ vựng:** viết một bảng ánh xạ giữa trạng thái (`unanswered`/`yes`/`no`/`withdrawn`), loại sự kiện đồng ý (`answered_yes`/`answered_no`/`withdrawn`/`reasked`), câu trả lời trong sự kiện sử dụng (`yes`/`no`) và `source`, để không mỗi nơi một cách gọi.
- **Hỏi lại:** chỉ một hàm ghi, có khóa dòng; lần hỏi đầu cho người dùng đã có từ trước không phải hỏi lại (3.1).
- **`email_confirmed_at`:** bắt buộc không rỗng trước khi ghi đồng ý hoặc gửi (3.1).
- **Danh sách cho phép:** `surface`, `target`, `variant` lấy từ sổ đăng ký (3.2).
- **Kiểm theo từng sự kiện** và `client_event_id` để khử trùng lặp (3.2).
- **`subject_hash` là bí danh;** cân nhắc băm có khóa (3.3).
- **`usage_events`** vẫn nhận `jsonb` tự do: giới hạn quyền ghi hoặc thêm ràng buộc, và không dùng cho sự kiện của app.
- **Giám sát Owner:** chỉ định ai xem lại nhật ký các lần mở mức 2 của chính Owner (câu hỏi mở 12).

## 12. Câu trả lời của luật sư làm đổi thiết kế

- **Câu (a):** thời hạn và nội dung bằng chứng đồng ý; có giữ bằng chứng và mã băm email của dòng chặn gửi sau khi xóa tài khoản không, và bao lâu. Đổi: bảng bằng chứng rút gọn, `purge`, thời hạn giữ mã băm, trang xóa tài khoản.
- **Câu (b):** có cần công tắc đồng ý riêng cho sự kiện sử dụng không; có được thu sự kiện trước khi đăng nhập và theo chế độ nào (b2); quyền đọc `app_events` mức 1 của Admin có bị coi là truy cập dữ liệu nhạy cảm không; có cần giữ tổng hợp 13 tháng không. Đổi: bảng/cột trạng thái đồng ý sự kiện, chế độ trước đăng nhập, `users.read`, thời hạn.
- **Câu hỏi mở 3:** mã cài đặt (`install_id`) có tự nó là dữ liệu cá nhân không. Đổi: phạm vi xóa trong `purge` (các dòng `user_id is null`).
- **Câu hỏi mở 4:** `subject_hash` (bí danh) có phải dữ liệu cá nhân không, và nhật ký truy cập có được sống sót sau khi xóa tài khoản. Đổi: giữ `subject_hash` hay xóa dây chuyền.
- **Câu (b1):** nội dung Nhật ký/Trò chuyện có thuộc điểm c khoản 1 Điều 4 không, và có đổi yêu cầu khi mở ca. Đổi: quy trình mở ca, nhật ký truy cập.
