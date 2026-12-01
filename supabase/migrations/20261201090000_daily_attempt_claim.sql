-- D3 "Đếm lượt trong ngày nguyên tử" (2026-12-01). Owner review pending; nothing is applied by this file on its own.
-- Forward-only and safe to re-run (create or replace / grant / revoke).
--
-- Purpose: claimDailyAttempt and claimDeliveredAttempt (supabase/functions/_shared/daily-attempts.ts) used to count
-- today's usage_events rows and then insert one more in two separate requests, so two simultaneous requests could both
-- pass the limit. public.nilaza_claim_daily_attempt does the count and the insert in one transaction under a
-- per-(user, event) advisory lock, following public.tarot_interpret_claim (20261115100000_tarot_reading_lock.sql).
-- Callers: daily insight, persona chat and Oracle (they share persona_message_attempted), the Tarot reader router,
-- numerology private message and numerology report. usage_events keeps today's columns and metadata
-- ({attemptNumber, limit}); no table changes.
--
-- Access: security invoker with an empty search_path; execute for service_role only (the Edge Functions call it over
-- REST with the service key). The user id comes from the verified JWT in each function, never from the request body.
--
-- Deploy order (each step Owner-approved): 1) apply this SQL; 2) probe it (supabase/tests/daily_attempt_claim_test.sql
-- on an isolated database, or one service-role call per feature); 3) deploy ai-daily-insight, ai-persona-chat,
-- ai-oracle-turn, ai-tarot-reading, ai-numerology-message and ai-numerology-report. A function deployed before this SQL
-- answers 503 usage_check_unavailable (the helper fails closed; there is no count-then-insert fallback).
--
-- Rollback (Owner-approved, after redeploying the previous function builds):
--   drop function if exists public.nilaza_claim_daily_attempt(uuid, text, text, integer, timestamptz, text, integer);
-- The usage_events rows it wrote look exactly like the rows the previous code wrote; no data migration.
begin;

grant select, insert on table public.usage_events to service_role;

create or replace function public.nilaza_claim_daily_attempt(
  p_user_id uuid, p_event_name text, p_feature text, p_limit integer, p_day_start timestamptz,
  p_delivered_event text default null, p_delivered_limit integer default null
) returns jsonb
language plpgsql volatile security invoker set search_path = '' as $$
declare
  delivered integer;
  attempts integer;
begin
  if p_user_id is null
     or p_event_name is null or p_event_name !~ '^[a-z][a-z0-9_]{0,63}$'
     or p_feature is null or p_feature !~ '^[a-z][a-z0-9_]{0,63}$'
     or p_limit is null or p_limit < 0 or p_limit > 100000
     or p_day_start is null or p_day_start < now() - interval '2 days' or p_day_start > now() + interval '5 minutes'
     or (p_delivered_event is null) <> (p_delivered_limit is null)
     or (p_delivered_event is not null and (p_delivered_event !~ '^[a-z][a-z0-9_]{0,63}$' or p_delivered_event = p_event_name
         or p_delivered_limit < 0 or p_delivered_limit > 100000)) then
    raise exception 'invalid_daily_attempt_claim' using errcode = '22023';
  end if;
  -- One claim at a time per account and attempt event (Chat and Oracle share persona_message_attempted, so one lock).
  perform pg_advisory_xact_lock(hashtextextended('nilaza.daily_attempt:' || p_user_id::text || ':' || p_event_name, 0));
  if p_delivered_event is not null then
    select count(*) into delivered from public.usage_events
      where user_id = p_user_id and event_name = p_delivered_event and created_at >= p_day_start;
    if delivered >= p_delivered_limit then
      return jsonb_build_object('status', 'limit_reached', 'reason', 'delivered');
    end if;
  end if;
  select count(*) into attempts from public.usage_events
    where user_id = p_user_id and event_name = p_event_name and created_at >= p_day_start;
  if attempts >= p_limit then
    return jsonb_build_object('status', 'limit_reached', 'reason', 'attempts', 'limit', p_limit, 'remaining', 0);
  end if;
  insert into public.usage_events(user_id, event_name, feature, metadata)
  values (p_user_id, p_event_name, p_feature, jsonb_build_object('attemptNumber', attempts + 1, 'limit', p_limit));
  return jsonb_build_object('status', 'allowed', 'attemptNumber', attempts + 1, 'limit', p_limit,
    'remaining', p_limit - attempts - 1);
end $$;

revoke all on function public.nilaza_claim_daily_attempt(uuid, text, text, integer, timestamptz, text, integer) from public, anon, authenticated;
grant execute on function public.nilaza_claim_daily_attempt(uuid, text, text, integer, timestamptz, text, integer) to service_role;

commit;
