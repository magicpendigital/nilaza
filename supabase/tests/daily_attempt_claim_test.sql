-- Synthetic integration test for public.nilaza_claim_daily_attempt (20261201090000_daily_attempt_claim.sql).
-- Run only on an isolated or staging database after the migration, never production. Every fixture and every row the
-- function writes is rolled back. Raises 'FAIL ...' on the first broken expectation.
begin;

insert into auth.users(id, email) values
  ('00000000-0000-4000-8000-0000000000d1', 'd3-limit@qa.invalid'),
  ('00000000-0000-4000-8000-0000000000d2', 'd3-shared@qa.invalid'),
  ('00000000-0000-4000-8000-0000000000d3', 'd3-delivered@qa.invalid'),
  ('00000000-0000-4000-8000-0000000000d4', 'd3-yesterday@qa.invalid');

-- Rows from before today's start (p_day_start = now() - 1 hour in every call below) must not count.
insert into public.usage_events(user_id, event_name, feature, metadata, created_at) values
  ('00000000-0000-4000-8000-0000000000d1', 'daily_insight_attempted', 'daily_insight', '{}', now() - interval '2 hours'),
  ('00000000-0000-4000-8000-0000000000d3', 'numerology_message_generated', 'numerology_private_message', '{}', now() - interval '10 minutes'),
  ('00000000-0000-4000-8000-0000000000d4', 'numerology_message_generated', 'numerology_private_message', '{}', now() - interval '2 hours');

-- Definition: security invoker with a fixed empty search_path; execute for service_role only.
do $$
declare
  fn constant regprocedure := 'public.nilaza_claim_daily_attempt(uuid, text, text, integer, timestamptz, text, integer)'::regprocedure;
begin
  if (select prosecdef from pg_proc where oid = fn) then raise exception 'FAIL function must be security invoker'; end if;
  if not exists (select 1 from pg_proc, unnest(proconfig) as setting where oid = fn and setting in ('search_path=""', 'search_path=''''')) then
    raise exception 'FAIL function must set an empty search_path';
  end if;
  if has_function_privilege('anon', fn, 'EXECUTE') then raise exception 'FAIL anon can execute'; end if;
  if has_function_privilege('authenticated', fn, 'EXECUTE') then raise exception 'FAIL authenticated can execute'; end if;
  if not has_function_privilege('service_role', fn, 'EXECUTE') then raise exception 'FAIL service_role cannot execute'; end if;
end $$;

set local role anon;
do $$
begin
  begin
    perform public.nilaza_claim_daily_attempt('00000000-0000-4000-8000-0000000000d1', 'daily_insight_attempted', 'daily_insight', 3, now() - interval '1 hour');
    raise exception 'FAIL anon call allowed';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;

set local role authenticated;
do $$
begin
  perform set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000d1', true);
  begin
    perform public.nilaza_claim_daily_attempt('00000000-0000-4000-8000-0000000000d1', 'daily_insight_attempted', 'daily_insight', 3, now() - interval '1 hour');
    raise exception 'FAIL authenticated call allowed';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;

set local role service_role;
do $$
declare
  u1 constant uuid := '00000000-0000-4000-8000-0000000000d1';
  u2 constant uuid := '00000000-0000-4000-8000-0000000000d2';
  u3 constant uuid := '00000000-0000-4000-8000-0000000000d3';
  u4 constant uuid := '00000000-0000-4000-8000-0000000000d4';
  day_start constant timestamptz := now() - interval '1 hour';
  result jsonb;
  i integer;
  bad_calls integer := 0;
begin
  -- Limit 3: three allowed with attempt numbers 1..3, then limit_reached; the row from before day_start is ignored.
  for i in 1..3 loop
    result := public.nilaza_claim_daily_attempt(u1, 'daily_insight_attempted', 'daily_insight', 3, day_start);
    if result <> jsonb_build_object('status', 'allowed', 'attemptNumber', i, 'limit', 3, 'remaining', 3 - i) then
      raise exception 'FAIL allowed claim %: %', i, result;
    end if;
  end loop;
  result := public.nilaza_claim_daily_attempt(u1, 'daily_insight_attempted', 'daily_insight', 3, day_start);
  if result <> '{"status":"limit_reached","reason":"attempts","limit":3,"remaining":0}'::jsonb then
    raise exception 'FAIL fourth claim: %', result;
  end if;
  if (select count(*) from public.usage_events where user_id = u1 and event_name = 'daily_insight_attempted' and created_at >= day_start) <> 3 then
    raise exception 'FAIL expected 3 rows today';
  end if;
  if (select count(*) from public.usage_events where user_id = u1) <> 4 then
    raise exception 'FAIL expected the old row plus 3 new rows';
  end if;
  -- Metadata and feature exactly as the previous code wrote them.
  if not exists (select 1 from public.usage_events where user_id = u1 and created_at >= day_start and feature = 'daily_insight'
                 and metadata = '{"attemptNumber":1,"limit":3}'::jsonb) then
    raise exception 'FAIL first row metadata';
  end if;
  if exists (select 1 from public.usage_events where user_id = u1 and created_at >= day_start
             and (feature <> 'daily_insight' or metadata - 'attemptNumber' <> '{"limit":3}'::jsonb)) then
    raise exception 'FAIL row metadata shape';
  end if;

  -- Chat and Oracle share persona_message_attempted: 5 in total across both features, then refused for either.
  for i in 1..3 loop
    result := public.nilaza_claim_daily_attempt(u2, 'persona_message_attempted', 'persona_chat', 5, day_start);
    if result->>'status' <> 'allowed' then raise exception 'FAIL chat claim %: %', i, result; end if;
  end loop;
  for i in 4..5 loop
    result := public.nilaza_claim_daily_attempt(u2, 'persona_message_attempted', 'oracle_router', 5, day_start);
    if result->>'status' <> 'allowed' or (result->>'attemptNumber')::integer <> i then raise exception 'FAIL oracle claim %: %', i, result; end if;
  end loop;
  result := public.nilaza_claim_daily_attempt(u2, 'persona_message_attempted', 'persona_chat', 5, day_start);
  if result->>'status' <> 'limit_reached' then raise exception 'FAIL shared limit chat: %', result; end if;
  result := public.nilaza_claim_daily_attempt(u2, 'persona_message_attempted', 'oracle_router', 5, day_start);
  if result->>'status' <> 'limit_reached' then raise exception 'FAIL shared limit oracle: %', result; end if;
  if (select count(*) from public.usage_events where user_id = u2 and feature = 'persona_chat') <> 3
     or (select count(*) from public.usage_events where user_id = u2 and feature = 'oracle_router') <> 2 then
    raise exception 'FAIL shared event rows per feature';
  end if;

  -- Delivered branch: a delivered message today refuses first and writes nothing.
  result := public.nilaza_claim_daily_attempt(u3, 'numerology_message_attempted', 'numerology_private_message', 3, day_start,
    'numerology_message_generated', 1);
  if result <> '{"status":"limit_reached","reason":"delivered"}'::jsonb then raise exception 'FAIL delivered refusal: %', result; end if;
  if exists (select 1 from public.usage_events where user_id = u3 and event_name = 'numerology_message_attempted') then
    raise exception 'FAIL delivered refusal wrote an attempt';
  end if;
  -- A delivered message from before day_start does not count; the attempt limit still applies.
  for i in 1..3 loop
    result := public.nilaza_claim_daily_attempt(u4, 'numerology_message_attempted', 'numerology_private_message', 3, day_start,
      'numerology_message_generated', 1);
    if result->>'status' <> 'allowed' then raise exception 'FAIL delivered-yesterday claim %: %', i, result; end if;
  end loop;
  result := public.nilaza_claim_daily_attempt(u4, 'numerology_message_attempted', 'numerology_private_message', 3, day_start,
    'numerology_message_generated', 1);
  if result->>'status' <> 'limit_reached' or result->>'reason' <> 'attempts' then raise exception 'FAIL attempts after delivered check: %', result; end if;

  -- Invalid arguments raise invalid_daily_attempt_claim (22023) and write nothing.
  begin perform public.nilaza_claim_daily_attempt(null, 'daily_insight_attempted', 'daily_insight', 3, day_start); exception when invalid_parameter_value then bad_calls := bad_calls + 1; end;
  begin perform public.nilaza_claim_daily_attempt(u1, 'Daily-Insight', 'daily_insight', 3, day_start); exception when invalid_parameter_value then bad_calls := bad_calls + 1; end;
  begin perform public.nilaza_claim_daily_attempt(u1, 'daily_insight_attempted', 'daily insight', 3, day_start); exception when invalid_parameter_value then bad_calls := bad_calls + 1; end;
  begin perform public.nilaza_claim_daily_attempt(u1, 'daily_insight_attempted', 'daily_insight', -1, day_start); exception when invalid_parameter_value then bad_calls := bad_calls + 1; end;
  begin perform public.nilaza_claim_daily_attempt(u1, 'daily_insight_attempted', 'daily_insight', 100001, day_start); exception when invalid_parameter_value then bad_calls := bad_calls + 1; end;
  begin perform public.nilaza_claim_daily_attempt(u1, 'daily_insight_attempted', 'daily_insight', 3, now() - interval '3 days'); exception when invalid_parameter_value then bad_calls := bad_calls + 1; end;
  begin perform public.nilaza_claim_daily_attempt(u1, 'daily_insight_attempted', 'daily_insight', 3, now() + interval '1 hour'); exception when invalid_parameter_value then bad_calls := bad_calls + 1; end;
  begin perform public.nilaza_claim_daily_attempt(u1, 'daily_insight_attempted', 'daily_insight', 3, day_start, 'numerology_message_generated', null); exception when invalid_parameter_value then bad_calls := bad_calls + 1; end;
  begin perform public.nilaza_claim_daily_attempt(u1, 'daily_insight_attempted', 'daily_insight', 3, day_start, null, 1); exception when invalid_parameter_value then bad_calls := bad_calls + 1; end;
  begin perform public.nilaza_claim_daily_attempt(u1, 'daily_insight_attempted', 'daily_insight', 3, day_start, 'daily_insight_attempted', 1); exception when invalid_parameter_value then bad_calls := bad_calls + 1; end;
  begin perform public.nilaza_claim_daily_attempt(u1, 'daily_insight_attempted', 'daily_insight', 3, day_start, 'numerology_message_generated', -1); exception when invalid_parameter_value then bad_calls := bad_calls + 1; end;
  if bad_calls <> 11 then raise exception 'FAIL invalid arguments: % of 11 refused', bad_calls; end if;
  if (select count(*) from public.usage_events where user_id = u1) <> 4 then raise exception 'FAIL invalid call wrote a row'; end if;
end $$;
reset role;

select 'PASS: invoker + search_path, anon/authenticated denied, limit 3, metadata, day boundary, shared Chat/Oracle event, delivered branch, invalid arguments' as result;
rollback;
