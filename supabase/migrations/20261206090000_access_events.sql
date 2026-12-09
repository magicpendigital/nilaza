-- Owner decision 06/12/2026 (docs/design/ux-analysis/admin-event-2026-12-06.md; Admin board nilp-Admin-Event approved
-- 06/12/2026, canvas 1796524166-af4c): "Sự kiện mở quyền". For a limited time every account may use the Premium guides
-- (Người dẫn) the event names; afterwards each account is back on its own plan. After the closed-test phase only the
-- tiers free and premium remain; premium-preview becomes one kind of event.
-- Effective access of one account to one guide = (account tier) OR (a running event whose scope names that guide).
-- An event only ever adds access, it never locks anyone out.
-- Rules enforced here (Owner final 06/12): scope per guide only; a required end time; a maximum length (default 14 days,
-- Owner may change it 1..30); no two scheduled events overlap in time (exclusion constraint, so a race cannot slip
-- through); times are stored in UTC and shown in UTC+7 by Admin; only Owner (ai.manage) schedules, ends early or cancels,
-- editors (ai.read + content.draft) create and edit drafts; every change is audited in admin_audit_logs.
-- premium_bonus_nil is only a stored number (0..100, Admin sets it, 0 = none). The Nil wallet itself (ledger, daily
-- refresh, deduction) is a separate packet (N2 wallet); until it exists nothing reads this number.
-- The server (ai-persona-chat) reads the table with the service key and treats a read error as "no event"
-- (supabase/functions/_shared/access-events.ts). The app reads only get_current_access_event(), which returns the end
-- time and the guide slugs and no Nil numbers.
-- Nothing is applied by this file on its own: it needs Owner approval to run, QA first.
-- Rollback (Owner-approved; the app and server fall back to "no event"):
--   drop function if exists public.get_current_access_event(), public.set_access_event_max_days(integer,text),
--     public.delete_access_event_draft(uuid), public.cancel_access_event(uuid,text),
--     public.end_access_event_early(uuid,text), public.schedule_access_event(uuid,text),
--     public.save_access_event(jsonb), public.get_access_events(),
--     nilaza_private.access_event_errors(jsonb,integer,boolean), nilaza_private.access_event_json(public.access_events),
--     nilaza_private.access_event_max_days();
--   drop table if exists public.access_events, public.access_event_settings;
--   (admin_audit_logs rows written by these RPCs stay as history.)

create table public.access_event_settings (
  singleton boolean primary key default true check (singleton),
  max_days integer not null default 14 check (max_days between 1 and 30),
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);
insert into public.access_event_settings(singleton, max_days) values (true, 14);
alter table public.access_event_settings enable row level security;
revoke all on table public.access_event_settings from public, anon, authenticated, service_role;
grant select on table public.access_event_settings to service_role;
comment on table public.access_event_settings is 'One row: the longest an access event may run (days). Written only by set_access_event_max_days (Owner, audited).';

create table public.access_events (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 3 and 80),
  status text not null default 'draft' check (status in ('draft','scheduled','ended','cancelled')),
  starts_at timestamptz,
  ends_at timestamptz,
  original_ends_at timestamptz,
  persona_slugs text[] not null default '{}' check (cardinality(persona_slugs) <= 30),
  premium_bonus_nil integer not null default 0 check (premium_bonus_nil between 0 and 100),
  note text check (note is null or char_length(note) <= 500),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  scheduled_by uuid references auth.users(id) on delete set null,
  scheduled_at timestamptz,
  ended_by uuid references auth.users(id) on delete set null,
  ended_at timestamptz,
  end_reason text check (end_reason is null or char_length(end_reason) <= 500),
  -- Hard ceiling regardless of the setting, so a bad setting cannot create an open-ended event.
  constraint access_events_length check (starts_at is null or ends_at is null or (ends_at > starts_at and ends_at - starts_at <= interval '30 days')),
  constraint access_events_complete check (
    status = 'draft' or status = 'cancelled'
    or (starts_at is not null and ends_at is not null and cardinality(persona_slugs) >= 1 and scheduled_by is not null and scheduled_at is not null)),
  constraint access_events_ended check (status <> 'ended' or (ended_by is not null and ended_at is not null and original_ends_at is not null)),
  -- No two scheduled events overlap. An event ended early keeps status 'ended' with ends_at = the early end, and is not
  -- part of the constraint (it is in the past).
  constraint access_events_no_overlap exclude using gist (tstzrange(starts_at, ends_at) with &&) where (status = 'scheduled')
);
create index access_events_running_lookup on public.access_events (starts_at, ends_at) where status = 'scheduled';
alter table public.access_events enable row level security;
-- No policies: clients never read or write the table directly; Admin goes through the RPCs below, the Edge Function
-- reads it with the service key and the app uses get_current_access_event().
revoke all on table public.access_events from public, anon, authenticated, service_role;
grant select on table public.access_events to service_role;
comment on table public.access_events is 'Time-limited access events: for the guides in persona_slugs every account has Premium access between starts_at and ends_at (status scheduled). Written only by the access event RPCs (audited).';

create function nilaza_private.access_event_max_days() returns integer
language sql stable security definer set search_path = '' as $$
  select coalesce((select max_days from public.access_event_settings where singleton), 14);
$$;

-- Public view of one row, in the shape Admin and the tests use. state is derived from the clock, never stored:
-- draft | upcoming | running | finished | ended_early | cancelled.
create function nilaza_private.access_event_json(row_in public.access_events) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'id', row_in.id,
    'name', row_in.name,
    'status', row_in.status,
    'state', case
      when row_in.status = 'draft' then 'draft'
      when row_in.status = 'cancelled' then 'cancelled'
      when row_in.status = 'ended' then 'ended_early'
      when now() < row_in.starts_at then 'upcoming'
      when now() < row_in.ends_at then 'running'
      else 'finished' end,
    'startsAt', row_in.starts_at,
    'endsAt', row_in.ends_at,
    'originalEndsAt', row_in.original_ends_at,
    'personaSlugs', to_jsonb(row_in.persona_slugs),
    'premiumBonusNil', row_in.premium_bonus_nil,
    'note', row_in.note,
    'createdBy', row_in.created_by,
    'createdAt', row_in.created_at,
    'updatedAt', row_in.updated_at,
    'scheduledBy', row_in.scheduled_by,
    'scheduledAt', row_in.scheduled_at,
    'endedBy', row_in.ended_by,
    'endedAt', row_in.ended_at,
    'endReason', row_in.end_reason);
$$;

-- Validation shared by save (strict = false: draft, fields may be missing) and schedule (strict = true).
-- Returns the list of problem codes; empty means valid.
create function nilaza_private.access_event_errors(input jsonb, max_days integer, strict boolean) returns text[]
language plpgsql stable set search_path = '' as $$
declare
  problems text[] := '{}';
  v_name text;
  v_start timestamptz;
  v_end timestamptz;
  v_slugs jsonb := input -> 'personaSlugs';
  v_bonus jsonb := input -> 'premiumBonusNil';
  v_note jsonb := input -> 'note';
  v_slug text;
  seen text[] := '{}';
begin
  if input is null or jsonb_typeof(input) <> 'object' then return array['not_an_object']; end if;
  if exists (select 1 from jsonb_object_keys(input) k
    where k <> all(array['id','name','startsAt','endsAt','personaSlugs','premiumBonusNil','note'])) then
    problems := array_append(problems, 'unknown_field');
  end if;
  v_name := btrim(coalesce(input ->> 'name', ''));
  if char_length(v_name) not between 3 and 80 then problems := array_append(problems, 'name_length'); end if;
  begin
    v_start := nullif(input ->> 'startsAt', '')::timestamptz;
    v_end := nullif(input ->> 'endsAt', '')::timestamptz;
  exception when others then
    problems := array_append(problems, 'bad_time');
    v_start := null; v_end := null;
  end;
  if strict and (v_start is null or v_end is null) then problems := array_append(problems, 'times_required'); end if;
  if v_start is not null and v_end is not null then
    if v_end <= v_start then problems := array_append(problems, 'end_before_start');
    elsif v_end - v_start > make_interval(days => max_days) then problems := array_append(problems, 'too_long'); end if;
  end if;
  if v_slugs is null or jsonb_typeof(v_slugs) <> 'array' then
    if strict or v_slugs is not null then problems := array_append(problems, 'scope_required'); end if;
  else
    if jsonb_array_length(v_slugs) > 30 then problems := array_append(problems, 'scope_too_large'); end if;
    if strict and jsonb_array_length(v_slugs) = 0 then problems := array_append(problems, 'scope_required'); end if;
    for v_slug in select jsonb_array_elements_text(v_slugs) loop
      if v_slug !~ '^[a-z0-9][a-z0-9-]{1,59}$' then problems := array_append(problems, 'bad_slug'); continue; end if;
      if v_slug = any(seen) then problems := array_append(problems, 'duplicate_slug'); continue; end if;
      seen := seen || v_slug;
      if not exists (select 1 from public.personas p where p.slug = v_slug) then problems := array_append(problems, 'unknown_persona'); end if;
    end loop;
  end if;
  if v_bonus is not null and (jsonb_typeof(v_bonus) <> 'number' or (v_bonus #>> '{}')::numeric <> trunc((v_bonus #>> '{}')::numeric)
    or (v_bonus #>> '{}')::numeric not between 0 and 100) then
    problems := array_append(problems, 'bonus_range');
  end if;
  if v_note is not null and v_note <> 'null'::jsonb and (jsonb_typeof(v_note) <> 'string' or char_length(v_note #>> '{}') > 500) then
    problems := array_append(problems, 'note_length');
  end if;
  return (select coalesce(array_agg(distinct p), '{}') from unnest(problems) p);
end;
$$;

-- Admin list: settings, every event (newest first, at most 200) and the server clock so the screen never trusts the
-- browser's. Needs ai.read.
create function public.get_access_events() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null or not nilaza_private.has_capability('ai.read') then raise exception 'Not authorized' using errcode='42501'; end if;
  return jsonb_build_object(
    'maxDays', nilaza_private.access_event_max_days(),
    'serverNow', now(),
    'events', coalesce((select jsonb_agg(nilaza_private.access_event_json(e) order by coalesce(e.starts_at, e.created_at) desc)
      from (select * from public.access_events order by coalesce(starts_at, created_at) desc limit 200) e), '[]'::jsonb));
end;
$$;

-- Creates or updates a draft (id absent = create). A scheduled event that has not started may also be edited, by Owner
-- only, and must still pass every schedule rule. Drafts: ai.manage or ai.read + content.draft.
create function public.save_access_event(event_input jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  is_owner boolean := nilaza_private.has_capability('ai.manage');
  can_draft boolean := nilaza_private.has_capability('ai.manage') or (nilaza_private.has_capability('ai.read') and nilaza_private.has_capability('content.draft'));
  existing public.access_events;
  result public.access_events;
  event_id uuid;
  problems text[];
  v_slugs text[];
begin
  if actor is null or not can_draft then raise exception 'Not authorized' using errcode='42501'; end if;
  begin
    event_id := nullif(event_input ->> 'id', '')::uuid;
  exception when others then
    raise exception 'invalid_access_event' using errcode='22023', detail = 'bad_id';
  end;
  if event_id is not null then
    select * into existing from public.access_events where id = event_id for update;
    if not found then raise exception 'access_event_not_found' using errcode='22023'; end if;
    if existing.status = 'scheduled' and existing.starts_at > now() then
      if not is_owner then raise exception 'Not authorized' using errcode='42501'; end if;
    elsif existing.status <> 'draft' then
      raise exception 'access_event_not_editable' using errcode='22023';
    end if;
  end if;
  problems := nilaza_private.access_event_errors(event_input, nilaza_private.access_event_max_days(),
    coalesce(existing.status = 'scheduled', false));
  -- An upcoming event that is edited must still start now or later and end in the future.
  if existing.status = 'scheduled' then
    if nullif(event_input ->> 'startsAt', '')::timestamptz < now() - interval '5 minutes' then problems := array_append(problems, 'start_in_past'); end if;
    if nullif(event_input ->> 'endsAt', '')::timestamptz <= now() then problems := array_append(problems, 'end_in_past'); end if;
  end if;
  if cardinality(problems) > 0 then
    raise exception 'invalid_access_event' using errcode='22023', detail = left(array_to_string(problems, ', '), 1000);
  end if;
  select coalesce(array_agg(s), '{}') into v_slugs from jsonb_array_elements_text(coalesce(event_input -> 'personaSlugs', '[]'::jsonb)) s;
  begin
    if event_id is null then
      insert into public.access_events(name, status, starts_at, ends_at, persona_slugs, premium_bonus_nil, note, created_by)
        values (btrim(event_input ->> 'name'), 'draft',
          nullif(event_input ->> 'startsAt', '')::timestamptz, nullif(event_input ->> 'endsAt', '')::timestamptz,
          v_slugs, coalesce((event_input ->> 'premiumBonusNil')::integer, 0), nullif(btrim(coalesce(event_input ->> 'note', '')), ''), actor)
        returning * into result;
    else
      update public.access_events set
        name = btrim(event_input ->> 'name'),
        starts_at = nullif(event_input ->> 'startsAt', '')::timestamptz,
        ends_at = nullif(event_input ->> 'endsAt', '')::timestamptz,
        persona_slugs = v_slugs,
        premium_bonus_nil = coalesce((event_input ->> 'premiumBonusNil')::integer, 0),
        note = nullif(btrim(coalesce(event_input ->> 'note', '')), ''),
        updated_at = now()
        where id = event_id returning * into result;
    end if;
  exception when exclusion_violation then
    raise exception 'access_event_overlap' using errcode='22023';
  end;
  insert into public.admin_audit_logs(admin_user_id, action, target_table, target_id, metadata)
    values (actor, case when event_id is null then 'access_event.draft' else 'access_event.update' end, 'access_events', result.id,
      jsonb_build_object('event', nilaza_private.access_event_json(result), 'previous',
        case when event_id is null then null else nilaza_private.access_event_json(existing) end));
  return nilaza_private.access_event_json(result);
end;
$$;

-- Turns a draft into a scheduled event (Owner only). Every field is required and the length, overlap and start rules
-- are checked again. A start up to 5 minutes in the past is allowed ("start now"); the end must be in the future.
create function public.schedule_access_event(event_id_input uuid, note_input text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  existing public.access_events;
  result public.access_events;
  problems text[];
  clean_note text := nullif(btrim(coalesce(note_input, '')), '');
begin
  if actor is null or not nilaza_private.has_capability('ai.manage') then raise exception 'Not authorized' using errcode='42501'; end if;
  if clean_note is not null and char_length(clean_note) > 500 then raise exception 'invalid_access_event' using errcode='22023', detail='note_length'; end if;
  select * into existing from public.access_events where id = event_id_input for update;
  if not found then raise exception 'access_event_not_found' using errcode='22023'; end if;
  if existing.status <> 'draft' then raise exception 'access_event_not_draft' using errcode='22023'; end if;
  problems := nilaza_private.access_event_errors(
    jsonb_build_object('name', existing.name, 'startsAt', existing.starts_at, 'endsAt', existing.ends_at,
      'personaSlugs', to_jsonb(existing.persona_slugs), 'premiumBonusNil', existing.premium_bonus_nil),
    nilaza_private.access_event_max_days(), true);
  if existing.starts_at is not null and existing.starts_at < now() - interval '5 minutes' then problems := array_append(problems, 'start_in_past'); end if;
  if existing.ends_at is not null and existing.ends_at <= now() then problems := array_append(problems, 'end_in_past'); end if;
  if cardinality(problems) > 0 then
    raise exception 'invalid_access_event' using errcode='22023', detail = left(array_to_string(problems, ', '), 1000);
  end if;
  begin
    update public.access_events set status = 'scheduled', scheduled_by = actor, scheduled_at = now(),
      note = coalesce(clean_note, note), updated_at = now()
      where id = existing.id returning * into result;
  exception when exclusion_violation then
    raise exception 'access_event_overlap' using errcode='22023';
  end;
  insert into public.admin_audit_logs(admin_user_id, action, target_table, target_id, metadata)
    values (actor, 'access_event.schedule', 'access_events', result.id, jsonb_build_object('event', nilaza_private.access_event_json(result)));
  return nilaza_private.access_event_json(result);
end;
$$;

-- Ends a running event now (Owner only). The reply in progress still finishes in the server; from the next turn the event
-- no longer applies. The original end time is kept in original_ends_at. Reason: 10..500 characters.
create function public.end_access_event_early(event_id_input uuid, reason_input text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  clean_reason text := btrim(coalesce(reason_input, ''));
  existing public.access_events;
  result public.access_events;
begin
  if actor is null or not nilaza_private.has_capability('ai.manage') then raise exception 'Not authorized' using errcode='42501'; end if;
  if char_length(clean_reason) not between 10 and 500 then raise exception 'invalid_access_event' using errcode='22023', detail='reason_length'; end if;
  select * into existing from public.access_events where id = event_id_input for update;
  if not found then raise exception 'access_event_not_found' using errcode='22023'; end if;
  if existing.status <> 'scheduled' or now() < existing.starts_at or now() >= existing.ends_at then
    raise exception 'access_event_not_running' using errcode='22023';
  end if;
  update public.access_events set status = 'ended', original_ends_at = existing.ends_at, ends_at = now(),
    ended_by = actor, ended_at = now(), end_reason = clean_reason, updated_at = now()
    where id = existing.id returning * into result;
  insert into public.admin_audit_logs(admin_user_id, action, target_table, target_id, metadata)
    values (actor, 'access_event.end_early', 'access_events', result.id,
      jsonb_build_object('event', nilaza_private.access_event_json(result), 'reason', clean_reason));
  return nilaza_private.access_event_json(result);
end;
$$;

-- Cancels a scheduled event that has not started (Owner only). The row stays as history.
create function public.cancel_access_event(event_id_input uuid, reason_input text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  clean_reason text := btrim(coalesce(reason_input, ''));
  existing public.access_events;
  result public.access_events;
begin
  if actor is null or not nilaza_private.has_capability('ai.manage') then raise exception 'Not authorized' using errcode='42501'; end if;
  if char_length(clean_reason) not between 10 and 500 then raise exception 'invalid_access_event' using errcode='22023', detail='reason_length'; end if;
  select * into existing from public.access_events where id = event_id_input for update;
  if not found then raise exception 'access_event_not_found' using errcode='22023'; end if;
  if existing.status <> 'scheduled' or now() >= existing.starts_at then
    raise exception 'access_event_not_upcoming' using errcode='22023';
  end if;
  update public.access_events set status = 'cancelled', ended_by = actor, ended_at = now(), end_reason = clean_reason, updated_at = now()
    where id = existing.id returning * into result;
  insert into public.admin_audit_logs(admin_user_id, action, target_table, target_id, metadata)
    values (actor, 'access_event.cancel', 'access_events', result.id,
      jsonb_build_object('event', nilaza_private.access_event_json(result), 'reason', clean_reason));
  return nilaza_private.access_event_json(result);
end;
$$;

-- Deletes a draft (drafts only; nothing that was ever scheduled is deleted). Same rights as saving a draft.
create function public.delete_access_event_draft(event_id_input uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  existing public.access_events;
begin
  if actor is null or not (nilaza_private.has_capability('ai.manage')
    or (nilaza_private.has_capability('ai.read') and nilaza_private.has_capability('content.draft'))) then
    raise exception 'Not authorized' using errcode='42501';
  end if;
  select * into existing from public.access_events where id = event_id_input for update;
  if not found then raise exception 'access_event_not_found' using errcode='22023'; end if;
  if existing.status <> 'draft' then raise exception 'access_event_not_draft' using errcode='22023'; end if;
  delete from public.access_events where id = existing.id;
  insert into public.admin_audit_logs(admin_user_id, action, target_table, target_id, metadata)
    values (actor, 'access_event.delete_draft', 'access_events', existing.id, jsonb_build_object('event', nilaza_private.access_event_json(existing)));
  return jsonb_build_object('deleted', true, 'id', existing.id);
end;
$$;

-- The longest an event may run (days, 1..30). Owner only, reason 10..500 characters. Existing scheduled events keep
-- the length they were checked with.
create function public.set_access_event_max_days(days_input integer, reason_input text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  clean_reason text := btrim(coalesce(reason_input, ''));
  previous integer := nilaza_private.access_event_max_days();
begin
  if actor is null or not nilaza_private.has_capability('ai.manage') then raise exception 'Not authorized' using errcode='42501'; end if;
  if days_input is null or days_input not between 1 and 30 or char_length(clean_reason) not between 10 and 500 then
    raise exception 'invalid_access_event' using errcode='22023', detail='max_days_or_reason';
  end if;
  update public.access_event_settings set max_days = days_input, updated_by = actor, updated_at = now() where singleton;
  insert into public.admin_audit_logs(admin_user_id, action, target_table, target_id, metadata)
    values (actor, 'access_event.max_days', 'access_event_settings', null,
      jsonb_build_object('previous', previous, 'maxDays', days_input, 'reason', clean_reason));
  return jsonb_build_object('maxDays', days_input);
end;
$$;

-- For the app (anon and authenticated, no user data): the running event, if any, as the end time and the guide slugs.
-- No Nil numbers and no event name. Null when nothing runs.
create function public.get_current_access_event() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('endsAt', e.ends_at, 'personaSlugs', to_jsonb(e.persona_slugs))
  from public.access_events e
  where e.status = 'scheduled' and now() >= e.starts_at and now() < e.ends_at
  order by e.starts_at desc limit 1;
$$;

comment on function public.get_access_events() is 'Admin list of access events with the maximum length setting and the server clock. ai.read.';
comment on function public.save_access_event(jsonb) is 'Creates or updates a draft access event; Owner may also edit one that is scheduled but not started. Audited as access_event.draft / access_event.update.';
comment on function public.schedule_access_event(uuid,text) is 'Schedules a complete draft (Owner only): length, overlap and time rules enforced. Audited as access_event.schedule.';
comment on function public.end_access_event_early(uuid,text) is 'Ends a running event now (Owner only, reason 10-500 characters). Audited as access_event.end_early.';
comment on function public.cancel_access_event(uuid,text) is 'Cancels an upcoming scheduled event (Owner only, reason 10-500 characters). Audited as access_event.cancel.';
comment on function public.delete_access_event_draft(uuid) is 'Deletes a draft access event. Audited as access_event.delete_draft.';
comment on function public.set_access_event_max_days(integer,text) is 'Sets the longest event length in days (1-30). Owner only. Audited as access_event.max_days.';
comment on function public.get_current_access_event() is 'The running access event as endsAt and personaSlugs for the app (anon and authenticated); null when none.';

revoke all on function nilaza_private.access_event_max_days(), nilaza_private.access_event_json(public.access_events),
  nilaza_private.access_event_errors(jsonb,integer,boolean) from public, anon, authenticated;
revoke all on function public.get_access_events(), public.save_access_event(jsonb), public.schedule_access_event(uuid,text),
  public.end_access_event_early(uuid,text), public.cancel_access_event(uuid,text), public.delete_access_event_draft(uuid),
  public.set_access_event_max_days(integer,text), public.get_current_access_event() from public, anon, authenticated;
grant execute on function public.get_access_events(), public.save_access_event(jsonb), public.schedule_access_event(uuid,text),
  public.end_access_event_early(uuid,text), public.cancel_access_event(uuid,text), public.delete_access_event_draft(uuid),
  public.set_access_event_max_days(integer,text) to authenticated;
grant execute on function public.get_current_access_event() to anon, authenticated;
