-- Lô 2.2 (Owner Q5, 18/12/2026): system-wide daily AI cost ceiling. Design and reasons:
-- docs/proposals/AI_DAILY_COST_CEILING_DESIGN_2026-12-18.vi.md. NOT APPLIED: running this file needs Owner approval.
--
-- What it adds (nothing existing is changed or dropped):
--   public.ai_cost_ceiling_versions       Owner setting, Draft -> Publish -> Archived (one active, one draft), like
--                                         ai_persona_router_observe (20261218090000). Value: daily_cap_micro.
--   nilaza_private.ai_cost_days           one row per Vietnam day (Asia/Ho_Chi_Minh = UTC+7): used, reserved, overrun,
--                                         blocked count, first time 50 / 80 / 100 % was reached.
--   nilaza_private.ai_cost_reservations   one row per model call: feature, estimate, charged cost. No user id, no text.
--   Engine RPCs (service_role only, called by the Edge Functions over REST with the service key):
--     nilaza_ai_cost_ceiling_check(need)     read-only "is there room" before a person's daily attempt is used;
--     nilaza_ai_cost_ceiling_reserve(id,..)  holds the worst-case estimate of one model call, atomically, or refuses;
--     nilaza_ai_cost_ceiling_settle(id,cost) replaces the hold by the real cost (unknown cost = the estimate).
--   Admin RPCs: get_ai_cost_ceiling_status (ai.read), save_ai_cost_ceiling_draft and publish_ai_cost_ceiling (ai.manage),
--   both audited in admin_audit_logs with the old and new cap and the reason.
--
-- Rules:
--   * One global ceiling for every feature and every provider (assumption written in the design).
--   * No active version, or an unusable one, means the default 5 USD/day: never "no ceiling".
--   * Atomic: every reserve locks today's ai_cost_days row (SELECT ... FOR UPDATE), so two calls can never both take the
--     last room. A changed cap applies at the next reserve (seconds); calls already holding room finish.
--   * A hold older than 15 minutes (Edge limit 150 s) is charged at its estimate: a crash after a model call may have
--     been billed, so it is never released for free. A late settle still corrects it to the real cost.
--   * Safety replies (crisis card with 115) never call a model, so they never reach these functions.
--
-- Bounds (one-line create or replace each, like ai_eval_budget_cap_micro in 20261215090000): default 5 USD, min 1 USD,
-- max 100 USD (PROPOSAL, the Owner decides the max), whole cents.
--
-- Deploy order (each step Owner-approved): 1) apply this SQL; 2) probe it (scripts/ai-cost-ceiling-sql.test.mjs on
-- PGlite, then one service-role call of check/reserve/settle on staging); 3) only then deploy the AI functions that pass
-- costCeiling. A function deployed before this SQL refuses AI (the Edge helper fails closed), by design.
--
-- Rollback (Owner-approved, after redeploying function builds without costCeiling):
--   drop function if exists public.publish_ai_cost_ceiling(integer, text);
--   drop function if exists public.save_ai_cost_ceiling_draft(bigint, text);
--   drop function if exists public.get_ai_cost_ceiling_status();
--   drop function if exists public.nilaza_ai_cost_ceiling_settle(uuid, bigint);
--   drop function if exists public.nilaza_ai_cost_ceiling_reserve(uuid, text, bigint);
--   drop function if exists public.nilaza_ai_cost_ceiling_check(bigint);
--   drop function if exists nilaza_private.ai_cost_mark_levels(date, bigint, timestamptz);
--   drop function if exists nilaza_private.ai_cost_expire_stale(timestamptz);
--   drop function if exists nilaza_private.ai_cost_ceiling_version_json(public.ai_cost_ceiling_versions);
--   drop function if exists nilaza_private.ai_cost_ceiling_errors(bigint);
--   drop function if exists nilaza_private.ai_cost_ceiling_cap();
--   drop function if exists nilaza_private.ai_cost_vn_day(timestamptz);
--   drop function if exists nilaza_private.ai_cost_ceiling_max_micro();
--   drop function if exists nilaza_private.ai_cost_ceiling_min_micro();
--   drop function if exists nilaza_private.ai_cost_ceiling_default_micro();
--   drop table if exists nilaza_private.ai_cost_reservations;
--   drop table if exists nilaza_private.ai_cost_days;
--   drop table if exists public.ai_cost_ceiling_versions;
-- Safe to re-run: if not exists / create or replace / grant / revoke.
begin;

create schema if not exists nilaza_private;

-- Bounds and default in micro-USD (1 USD = 1 000 000).
create or replace function nilaza_private.ai_cost_ceiling_default_micro() returns bigint
language sql immutable set search_path = '' as $$ select 5000000::bigint $$;
create or replace function nilaza_private.ai_cost_ceiling_min_micro() returns bigint
language sql immutable set search_path = '' as $$ select 1000000::bigint $$;
-- PROPOSAL pending the Owner (design section «Câu hỏi cho Owner»): 100 USD/day.
create or replace function nilaza_private.ai_cost_ceiling_max_micro() returns bigint
language sql immutable set search_path = '' as $$ select 100000000::bigint $$;

-- The Vietnam calendar day of a moment (UTC+7, no daylight saving): 17:00 UTC starts the next day.
create or replace function nilaza_private.ai_cost_vn_day(moment timestamptz) returns date
language sql stable set search_path = '' as $$ select (moment at time zone 'Asia/Ho_Chi_Minh')::date $$;

create table if not exists public.ai_cost_ceiling_versions (
  id uuid primary key default gen_random_uuid(),
  version integer not null unique check (version >= 1),
  status text not null default 'draft' check (status in ('draft', 'active', 'archived')),
  -- Broad sanity range only; the Owner bounds (min/max/whole cents) are checked by ai_cost_ceiling_errors.
  daily_cap_micro bigint not null check (daily_cap_micro between 1 and 1000000000),
  note text check (note is null or char_length(note) <= 500),
  -- The cap in force just before this version was published (the active one, or the default).
  previous_cap_micro bigint check (previous_cap_micro is null or previous_cap_micro > 0),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_by uuid references auth.users(id) on delete set null,
  published_at timestamptz,
  constraint ai_cost_ceiling_versions_published check (status = 'draft' or published_at is not null)
);
create unique index if not exists ai_cost_ceiling_versions_one_active on public.ai_cost_ceiling_versions((true)) where status = 'active';
create unique index if not exists ai_cost_ceiling_versions_one_draft on public.ai_cost_ceiling_versions((true)) where status = 'draft';
alter table public.ai_cost_ceiling_versions enable row level security;
-- No policies: Admin goes through the RPCs below; the engine RPCs read the active row as service_role.
revoke all on table public.ai_cost_ceiling_versions from public, anon, authenticated, service_role;
grant select on table public.ai_cost_ceiling_versions to service_role;
comment on table public.ai_cost_ceiling_versions is 'Lô 2.2: Owner setting of the system-wide daily AI cost ceiling (micro-USD), draft/active/archived, one active. No active row = 5 USD default. Written only by save_ai_cost_ceiling_draft and publish_ai_cost_ceiling (audited).';

create table if not exists nilaza_private.ai_cost_days (
  usage_day date primary key,
  used_micro bigint not null default 0 check (used_micro >= 0),
  reserved_micro bigint not null default 0 check (reserved_micro >= 0),
  overrun_micro bigint not null default 0 check (overrun_micro >= 0),
  last_cap_micro bigint not null check (last_cap_micro > 0),
  reservations integer not null default 0 check (reservations >= 0),
  blocked_count integer not null default 0 check (blocked_count >= 0),
  first_warn50_at timestamptz,
  first_warn80_at timestamptz,
  first_reached_at timestamptz,
  updated_at timestamptz not null default now()
);
comment on table nilaza_private.ai_cost_days is 'Lô 2.2: AI cost per Vietnam day for the daily ceiling (micro-USD). No user id. service_role only.';

create table if not exists nilaza_private.ai_cost_reservations (
  id uuid primary key,
  usage_day date not null references nilaza_private.ai_cost_days(usage_day),
  feature text not null check (feature ~ '^[a-z][a-z0-9_]{2,39}$'),
  estimate_micro bigint not null check (estimate_micro between 1 and 2000000),
  -- What the day was charged: the real cost when known, else the estimate.
  charged_micro bigint check (charged_micro >= 0),
  -- The cost the Edge reported (null = unknown).
  reported_micro bigint check (reported_micro >= 0),
  status text not null default 'held' check (status in ('held', 'settled', 'expired')),
  created_at timestamptz not null default clock_timestamp(),
  settled_at timestamptz,
  check (status = 'held' or charged_micro is not null)
);
create index if not exists ai_cost_reservations_held on nilaza_private.ai_cost_reservations(created_at) where status = 'held';
create index if not exists ai_cost_reservations_day on nilaza_private.ai_cost_reservations(usage_day, feature);
comment on table nilaza_private.ai_cost_reservations is 'Lô 2.2: one row per model call held against the daily ceiling (feature, estimate, charged). No user id, prompt or answer. service_role only.';

alter table nilaza_private.ai_cost_days enable row level security;
alter table nilaza_private.ai_cost_reservations enable row level security;
revoke all on table nilaza_private.ai_cost_days, nilaza_private.ai_cost_reservations from public, anon, authenticated;
grant usage on schema nilaza_private to service_role;
grant select, insert, update on table nilaza_private.ai_cost_days, nilaza_private.ai_cost_reservations to service_role;

-- The cap in force: the active version clamped to the current bounds, else the default. Never null, never "unlimited".
create or replace function nilaza_private.ai_cost_ceiling_cap(out cap_micro bigint, out source text, out active_version integer)
language plpgsql stable set search_path = '' as $$
declare
  v public.ai_cost_ceiling_versions;
begin
  select * into v from public.ai_cost_ceiling_versions where status = 'active' limit 1;
  if found and v.daily_cap_micro is not null and v.daily_cap_micro > 0 then
    cap_micro := least(greatest(v.daily_cap_micro, nilaza_private.ai_cost_ceiling_min_micro()), nilaza_private.ai_cost_ceiling_max_micro());
    source := 'active';
    active_version := v.version;
  else
    cap_micro := nilaza_private.ai_cost_ceiling_default_micro();
    source := 'default';
    active_version := null;
  end if;
end;
$$;

-- Every problem with a cap the Admin wants to save, as short codes; empty means valid. The Admin page must use the same codes.
create or replace function nilaza_private.ai_cost_ceiling_errors(cap_input bigint) returns text[]
language plpgsql stable set search_path = '' as $$
declare
  errors text[] := '{}';
begin
  if cap_input is null then return array['cap_required']; end if;
  if cap_input < nilaza_private.ai_cost_ceiling_min_micro() then errors := errors || 'cap_below_min'::text; end if;
  if cap_input > nilaza_private.ai_cost_ceiling_max_micro() then errors := errors || 'cap_above_max'::text; end if;
  if cap_input % 10000 <> 0 then errors := errors || 'cap_not_whole_cents'::text; end if;
  return errors;
end;
$$;

create or replace function nilaza_private.ai_cost_ceiling_version_json(row_input public.ai_cost_ceiling_versions) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'id', row_input.id, 'version', row_input.version, 'status', row_input.status,
    'dailyCapMicro', row_input.daily_cap_micro, 'previousCapMicro', row_input.previous_cap_micro, 'note', row_input.note,
    'createdBy', row_input.created_by, 'createdAt', row_input.created_at, 'updatedAt', row_input.updated_at,
    'publishedBy', row_input.published_by, 'publishedAt', row_input.published_at);
$$;

-- Charges every hold older than 15 minutes at its estimate (conservative: the call may have been billed). Day rows are
-- locked before their reservations, the same order settle uses, so there is no lock cycle.
create or replace function nilaza_private.ai_cost_expire_stale(moment timestamptz) returns bigint
language plpgsql volatile set search_path = '' as $$
declare
  stale_day date;
  day_total bigint;
  total bigint := 0;
begin
  for stale_day in
    select distinct usage_day from nilaza_private.ai_cost_reservations
    where status = 'held' and created_at < moment - interval '15 minutes' order by usage_day
  loop
    perform 1 from nilaza_private.ai_cost_days where usage_day = stale_day for update;
    with expired as (
      update nilaza_private.ai_cost_reservations set status = 'expired', charged_micro = estimate_micro, settled_at = moment
      where usage_day = stale_day and status = 'held' and created_at < moment - interval '15 minutes'
      returning estimate_micro
    ) select coalesce(sum(estimate_micro), 0) into day_total from expired;
    update nilaza_private.ai_cost_days
      set reserved_micro = greatest(0, reserved_micro - day_total), used_micro = used_micro + day_total, updated_at = moment
      where usage_day = stale_day;
    total := total + day_total;
  end loop;
  return total;
end;
$$;

-- Records the first moment the day's committed cost (used + reserved) reached 50 %, 80 % and 100 % of the cap.
create or replace function nilaza_private.ai_cost_mark_levels(day_input date, cap_input bigint, moment timestamptz) returns void
language sql volatile set search_path = '' as $$
  update nilaza_private.ai_cost_days set
    first_warn50_at = case when first_warn50_at is null and (used_micro + reserved_micro) * 100 >= cap_input * 50 then moment else first_warn50_at end,
    first_warn80_at = case when first_warn80_at is null and (used_micro + reserved_micro) * 100 >= cap_input * 80 then moment else first_warn80_at end,
    first_reached_at = case when first_reached_at is null and used_micro + reserved_micro >= cap_input then moment else first_reached_at end
  where usage_day = day_input;
$$;

-- Read-only: is there still room for about p_need_micro today? Used before a person's daily attempt is claimed, so a
-- closed day costs the person nothing. Not a guarantee: reserve is the gate.
create or replace function public.nilaza_ai_cost_ceiling_check(p_need_micro bigint default 20000) returns jsonb
language plpgsql stable security invoker set search_path = '' as $$
declare
  today date := nilaza_private.ai_cost_vn_day(now());
  need bigint := least(greatest(coalesce(p_need_micro, 20000), 1), 2000000);
  cap record;
  used bigint := 0;
  reserved bigint := 0;
begin
  select * into cap from nilaza_private.ai_cost_ceiling_cap();
  select coalesce(d.used_micro, 0), coalesce(d.reserved_micro, 0) into used, reserved
    from nilaza_private.ai_cost_days d where d.usage_day = today;
  used := coalesce(used, 0);
  reserved := coalesce(reserved, 0);
  return jsonb_build_object(
    'status', case when used + reserved + need <= cap.cap_micro then 'open' else 'reached' end,
    'day', today, 'capMicro', cap.cap_micro, 'capSource', cap.source, 'usedMicro', used, 'reservedMicro', reserved);
end;
$$;

-- Holds p_estimate_micro of today's ceiling for one model call, or refuses. Atomic: today's row is locked first.
-- The same p_id again (a retried request) answers 'replay' without a second hold.
create or replace function public.nilaza_ai_cost_ceiling_reserve(p_id uuid, p_feature text, p_estimate_micro bigint) returns jsonb
language plpgsql volatile security invoker set search_path = '' as $$
declare
  moment timestamptz := clock_timestamp();
  today date := nilaza_private.ai_cost_vn_day(clock_timestamp());
  cap record;
  d nilaza_private.ai_cost_days;
  existing nilaza_private.ai_cost_reservations;
  committed bigint;
begin
  if p_id is null or p_feature is null or p_feature !~ '^[a-z][a-z0-9_]{2,39}$'
     or p_estimate_micro is null or p_estimate_micro < 1 or p_estimate_micro > 2000000 then
    return jsonb_build_object('status', 'blocked', 'code', 'invalid_request');
  end if;
  select * into cap from nilaza_private.ai_cost_ceiling_cap();
  insert into nilaza_private.ai_cost_days(usage_day, last_cap_micro) values (today, cap.cap_micro) on conflict (usage_day) do nothing;
  perform 1 from nilaza_private.ai_cost_days where usage_day = today for update;
  select * into existing from nilaza_private.ai_cost_reservations where id = p_id;
  if found then
    if existing.feature <> p_feature or existing.estimate_micro <> p_estimate_micro then
      return jsonb_build_object('status', 'blocked', 'code', 'request_conflict');
    end if;
    return jsonb_build_object('status', 'replay', 'day', existing.usage_day, 'reservationStatus', existing.status);
  end if;
  perform nilaza_private.ai_cost_expire_stale(moment);
  select * into d from nilaza_private.ai_cost_days where usage_day = today;
  committed := d.used_micro + d.reserved_micro;
  if committed + p_estimate_micro > cap.cap_micro then
    update nilaza_private.ai_cost_days
      set blocked_count = blocked_count + 1, last_cap_micro = cap.cap_micro, updated_at = moment,
          first_reached_at = coalesce(first_reached_at, moment)
      where usage_day = today;
    return jsonb_build_object('status', 'blocked', 'code', 'ceiling_reached', 'day', today, 'capMicro', cap.cap_micro,
      'usedMicro', d.used_micro, 'reservedMicro', d.reserved_micro);
  end if;
  insert into nilaza_private.ai_cost_reservations(id, usage_day, feature, estimate_micro, created_at)
    values (p_id, today, p_feature, p_estimate_micro, moment);
  update nilaza_private.ai_cost_days
    set reserved_micro = reserved_micro + p_estimate_micro, reservations = reservations + 1,
        last_cap_micro = cap.cap_micro, updated_at = moment
    where usage_day = today;
  perform nilaza_private.ai_cost_mark_levels(today, cap.cap_micro, moment);
  return jsonb_build_object('status', 'reserved', 'day', today, 'capMicro', cap.cap_micro,
    'usedMicro', d.used_micro, 'reservedMicro', d.reserved_micro + p_estimate_micro);
end;
$$;

-- Replaces a hold by the real cost of the call. p_cost_micro null = unknown: the estimate is charged. A cost above the
-- estimate is charged in full and its excess recorded as overrun. Charged to the day the call was reserved on.
-- Idempotent: the same settle again is ok; a different cost for a settled call is refused.
create or replace function public.nilaza_ai_cost_ceiling_settle(p_id uuid, p_cost_micro bigint) returns jsonb
language plpgsql volatile security invoker set search_path = '' as $$
declare
  moment timestamptz := clock_timestamp();
  r nilaza_private.ai_cost_reservations;
  charge bigint;
  cap record;
begin
  if p_id is null or (p_cost_micro is not null and (p_cost_micro < 0 or p_cost_micro > 100000000)) then
    return jsonb_build_object('ok', false, 'code', 'invalid_request');
  end if;
  select * into r from nilaza_private.ai_cost_reservations where id = p_id;
  if not found then return jsonb_build_object('ok', false, 'code', 'not_found'); end if;
  perform 1 from nilaza_private.ai_cost_days where usage_day = r.usage_day for update;
  select * into r from nilaza_private.ai_cost_reservations where id = p_id for update;
  if r.status = 'settled' then
    return jsonb_build_object('ok', r.reported_micro is not distinct from p_cost_micro, 'code', 'already_settled',
      'chargedMicro', r.charged_micro, 'day', r.usage_day);
  end if;
  charge := coalesce(p_cost_micro, r.estimate_micro);
  if r.status = 'held' then
    update nilaza_private.ai_cost_days
      set reserved_micro = greatest(0, reserved_micro - r.estimate_micro), used_micro = used_micro + charge,
          overrun_micro = overrun_micro + greatest(0, charge - r.estimate_micro), updated_at = moment
      where usage_day = r.usage_day;
  else
    -- Expired: the estimate is already in used_micro; correct it to the real cost.
    update nilaza_private.ai_cost_days
      set used_micro = greatest(0, used_micro + charge - r.estimate_micro),
          overrun_micro = overrun_micro + greatest(0, charge - r.estimate_micro), updated_at = moment
      where usage_day = r.usage_day;
  end if;
  update nilaza_private.ai_cost_reservations
    set status = 'settled', charged_micro = charge, reported_micro = p_cost_micro, settled_at = moment
    where id = p_id;
  select * into cap from nilaza_private.ai_cost_ceiling_cap();
  perform nilaza_private.ai_cost_mark_levels(r.usage_day, cap.cap_micro, moment);
  return jsonb_build_object('ok', true, 'chargedMicro', charge, 'day', r.usage_day);
end;
$$;

-- Admin: today's state, the last 14 days, today's cost per feature and every version, newest first. Needs ai.read.
-- Aggregates only: no user id (none is stored), no prompt or answer.
create or replace function public.get_ai_cost_ceiling_status() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  today date := nilaza_private.ai_cost_vn_day(now());
  cap record;
  d nilaza_private.ai_cost_days;
  used bigint;
  reserved bigint;
  committed bigint;
  draft public.ai_cost_ceiling_versions;
begin
  if auth.uid() is null or not nilaza_private.has_capability('ai.read') then
    raise exception 'Not authorized' using errcode = '42501';
  end if;
  select * into cap from nilaza_private.ai_cost_ceiling_cap();
  select * into d from nilaza_private.ai_cost_days where usage_day = today;
  used := coalesce(d.used_micro, 0);
  reserved := coalesce(d.reserved_micro, 0);
  committed := used + reserved;
  select * into draft from public.ai_cost_ceiling_versions where status = 'draft';
  return jsonb_build_object(
    'timezone', 'Asia/Ho_Chi_Minh',
    'day', today,
    'resetsAt', ((today + 1)::timestamp at time zone 'Asia/Ho_Chi_Minh'),
    'capMicro', cap.cap_micro, 'capSource', cap.source, 'activeVersion', cap.active_version,
    'defaultMicro', nilaza_private.ai_cost_ceiling_default_micro(),
    'minMicro', nilaza_private.ai_cost_ceiling_min_micro(),
    'maxMicro', nilaza_private.ai_cost_ceiling_max_micro(),
    'thresholds', jsonb_build_array(50, 80, 100),
    'usedMicro', used, 'reservedMicro', reserved, 'overrunMicro', coalesce(d.overrun_micro, 0),
    'percent', round(100.0 * committed / cap.cap_micro, 1),
    'level', case when committed + 20000 > cap.cap_micro then 'reached'
                  when committed * 100 >= cap.cap_micro * 80 then 'warn80'
                  when committed * 100 >= cap.cap_micro * 50 then 'warn50'
                  else 'ok' end,
    'blockedCount', coalesce(d.blocked_count, 0), 'reservations', coalesce(d.reservations, 0),
    'firstWarn50At', d.first_warn50_at, 'firstWarn80At', d.first_warn80_at, 'firstReachedAt', d.first_reached_at,
    'byFeature', coalesce((select jsonb_agg(jsonb_build_object('feature', f.feature, 'calls', f.calls,
        'chargedMicro', f.charged, 'heldMicro', f.held) order by f.charged + f.held desc, f.feature)
      from (select feature, count(*) as calls,
              coalesce(sum(charged_micro) filter (where status <> 'held'), 0) as charged,
              coalesce(sum(estimate_micro) filter (where status = 'held'), 0) as held
            from nilaza_private.ai_cost_reservations where usage_day = today group by feature) f), '[]'::jsonb),
    'recentDays', coalesce((select jsonb_agg(jsonb_build_object('day', x.usage_day, 'usedMicro', x.used_micro,
        'reservedMicro', x.reserved_micro, 'overrunMicro', x.overrun_micro, 'capMicro', x.last_cap_micro,
        'blockedCount', x.blocked_count, 'reached', x.first_reached_at is not null) order by x.usage_day desc)
      from nilaza_private.ai_cost_days x where x.usage_day between today - 13 and today), '[]'::jsonb),
    'draft', case when draft.id is null then null else nilaza_private.ai_cost_ceiling_version_json(draft) end,
    'versions', coalesce((select jsonb_agg(nilaza_private.ai_cost_ceiling_version_json(v) order by v.version desc)
      from public.ai_cost_ceiling_versions v), '[]'::jsonb));
end;
$$;

-- Creates or replaces the single draft. Owner only (ai.manage). A draft changes nothing until it is published.
create or replace function public.save_ai_cost_ceiling_draft(cap_micro_input bigint, note_input text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  clean_note text := nullif(btrim(coalesce(note_input, '')), '');
  problems text[];
  previous_draft public.ai_cost_ceiling_versions;
  result public.ai_cost_ceiling_versions;
  next_version integer;
begin
  if actor is null or not nilaza_private.has_capability('ai.manage') then
    raise exception 'Not authorized' using errcode = '42501';
  end if;
  if clean_note is not null and char_length(clean_note) > 500 then
    raise exception 'invalid_ai_cost_ceiling' using errcode = '22023', detail = 'note_too_long';
  end if;
  problems := nilaza_private.ai_cost_ceiling_errors(cap_micro_input);
  if cardinality(problems) > 0 then
    raise exception 'invalid_ai_cost_ceiling' using errcode = '22023', detail = array_to_string(problems, ', ');
  end if;
  perform pg_advisory_xact_lock(hashtext('ai_cost_ceiling_versions')::bigint);
  select * into previous_draft from public.ai_cost_ceiling_versions where status = 'draft' for update;
  if found then
    update public.ai_cost_ceiling_versions set daily_cap_micro = cap_micro_input, note = clean_note, created_by = actor, updated_at = now()
      where id = previous_draft.id returning * into result;
  else
    select coalesce(max(version), 0) + 1 into next_version from public.ai_cost_ceiling_versions;
    insert into public.ai_cost_ceiling_versions(version, status, daily_cap_micro, note, created_by)
      values (next_version, 'draft', cap_micro_input, clean_note, actor)
      returning * into result;
  end if;
  insert into public.admin_audit_logs(admin_user_id, action, target_table, target_id, metadata)
    values (actor, 'ai.cost_ceiling.draft', 'ai_cost_ceiling_versions', result.id,
      jsonb_build_object('version', result.version, 'capMicro', result.daily_cap_micro,
        'previousDraftCapMicro', previous_draft.daily_cap_micro, 'note', clean_note));
  return nilaza_private.ai_cost_ceiling_version_json(result);
end;
$$;

-- Publishes the draft with this version number in one transaction: the active version is archived, the draft becomes
-- active, the cap in force before is kept on the row and in the audit log with the reason (10-500 characters).
-- Owner only (ai.manage). Takes effect at the next model call of any function (no cache, no deploy).
create or replace function public.publish_ai_cost_ceiling(version_input integer, reason_input text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  clean_reason text := btrim(coalesce(reason_input, ''));
  draft public.ai_cost_ceiling_versions;
  previous public.ai_cost_ceiling_versions;
  result public.ai_cost_ceiling_versions;
  prior record;
  today date := nilaza_private.ai_cost_vn_day(now());
  d nilaza_private.ai_cost_days;
begin
  if actor is null or not nilaza_private.has_capability('ai.manage') then
    raise exception 'Not authorized' using errcode = '42501';
  end if;
  if version_input is null or char_length(clean_reason) not between 10 and 500 then
    raise exception 'invalid_ai_cost_ceiling' using errcode = '22023', detail = 'reason_length';
  end if;
  perform pg_advisory_xact_lock(hashtext('ai_cost_ceiling_versions')::bigint);
  select * into draft from public.ai_cost_ceiling_versions where version = version_input for update;
  if not found or draft.status <> 'draft' then
    raise exception 'ai_cost_ceiling_not_draft' using errcode = '22023';
  end if;
  if cardinality(nilaza_private.ai_cost_ceiling_errors(draft.daily_cap_micro)) > 0 then
    raise exception 'invalid_ai_cost_ceiling' using errcode = '22023',
      detail = array_to_string(nilaza_private.ai_cost_ceiling_errors(draft.daily_cap_micro), ', ');
  end if;
  select * into prior from nilaza_private.ai_cost_ceiling_cap();
  select * into d from nilaza_private.ai_cost_days where usage_day = today;
  update public.ai_cost_ceiling_versions set status = 'archived', updated_at = now()
    where status = 'active' returning * into previous;
  update public.ai_cost_ceiling_versions
    set status = 'active', note = clean_reason, previous_cap_micro = prior.cap_micro,
        published_by = actor, published_at = now(), updated_at = now()
    where id = draft.id returning * into result;
  insert into public.admin_audit_logs(admin_user_id, action, target_table, target_id, metadata)
    values (actor, 'ai.cost_ceiling.publish', 'ai_cost_ceiling_versions', result.id,
      jsonb_build_object('version', result.version, 'archivedVersion', previous.version,
        'previousCapMicro', prior.cap_micro, 'previousCapSource', prior.source, 'newCapMicro', result.daily_cap_micro,
        'reason', clean_reason, 'day', today,
        'usedTodayMicro', coalesce(d.used_micro, 0), 'reservedTodayMicro', coalesce(d.reserved_micro, 0)));
  return nilaza_private.ai_cost_ceiling_version_json(result)
    || jsonb_build_object('archivedVersion', previous.version, 'previousCapSource', prior.source);
end;
$$;

comment on function public.nilaza_ai_cost_ceiling_check(bigint) is 'Lô 2.2: read-only room check before a daily attempt is claimed. service_role only.';
comment on function public.nilaza_ai_cost_ceiling_reserve(uuid, text, bigint) is 'Lô 2.2: atomically holds one model call''s worst-case estimate against today''s ceiling, or refuses (ceiling_reached). service_role only.';
comment on function public.nilaza_ai_cost_ceiling_settle(uuid, bigint) is 'Lô 2.2: replaces a hold by the real cost (null = unknown, the estimate is charged). Idempotent. service_role only.';
comment on function public.get_ai_cost_ceiling_status() is 'Lô 2.2: daily AI cost ceiling state, last 14 days, today per feature and versions. ai.read. Aggregates only.';
comment on function public.save_ai_cost_ceiling_draft(bigint, text) is 'Lô 2.2: saves the single draft of the daily AI cost ceiling. ai.manage (Owner). Audited as ai.cost_ceiling.draft.';
comment on function public.publish_ai_cost_ceiling(integer, text) is 'Lô 2.2: publishes the ceiling draft (old -> new + reason in admin_audit_logs). ai.manage (Owner); reason 10-500 characters.';

-- Functions get EXECUTE for PUBLIC by default: close every one, then open exactly what each caller needs.
revoke all on function nilaza_private.ai_cost_ceiling_default_micro(), nilaza_private.ai_cost_ceiling_min_micro(),
  nilaza_private.ai_cost_ceiling_max_micro(), nilaza_private.ai_cost_vn_day(timestamptz), nilaza_private.ai_cost_ceiling_cap(),
  nilaza_private.ai_cost_ceiling_errors(bigint), nilaza_private.ai_cost_ceiling_version_json(public.ai_cost_ceiling_versions),
  nilaza_private.ai_cost_expire_stale(timestamptz), nilaza_private.ai_cost_mark_levels(date, bigint, timestamptz)
  from public, anon, authenticated;
-- The engine RPCs run as the caller (security invoker), so service_role needs the helpers they call.
grant execute on function nilaza_private.ai_cost_ceiling_default_micro(), nilaza_private.ai_cost_ceiling_min_micro(),
  nilaza_private.ai_cost_ceiling_max_micro(), nilaza_private.ai_cost_vn_day(timestamptz), nilaza_private.ai_cost_ceiling_cap(),
  nilaza_private.ai_cost_expire_stale(timestamptz), nilaza_private.ai_cost_mark_levels(date, bigint, timestamptz)
  to service_role;
revoke all on function public.nilaza_ai_cost_ceiling_check(bigint), public.nilaza_ai_cost_ceiling_reserve(uuid, text, bigint),
  public.nilaza_ai_cost_ceiling_settle(uuid, bigint) from public, anon, authenticated;
grant execute on function public.nilaza_ai_cost_ceiling_check(bigint), public.nilaza_ai_cost_ceiling_reserve(uuid, text, bigint),
  public.nilaza_ai_cost_ceiling_settle(uuid, bigint) to service_role;
revoke all on function public.get_ai_cost_ceiling_status(), public.save_ai_cost_ceiling_draft(bigint, text),
  public.publish_ai_cost_ceiling(integer, text) from public, anon, authenticated;
grant execute on function public.get_ai_cost_ceiling_status(), public.save_ai_cost_ceiling_draft(bigint, text),
  public.publish_ai_cost_ceiling(integer, text) to authenticated;

commit;
