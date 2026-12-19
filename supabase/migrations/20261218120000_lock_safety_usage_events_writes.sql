-- Lô 2.3 (18/12/2026): only the server writes public.safety_events and public.usage_events.
--
-- Why: the MVP schema let any signed-in person INSERT rows for their own user id (policies "users create own usage
-- events" and "users create own safety reports"), with any created_at they chose. The Premium guide crisis window
-- (supabase/functions/_shared/persona-access.ts, hadRecentSafetyReply) trusts a recent "persona_chat safety redirect"
-- row, so a Free account could add such a row itself and keep chatting with Premium guides at no energy cost once
-- Premium is on sale. usage_events rows also feed daily counters and Admin numbers (model campaigns, persona router
-- observation), which a person could pad with made-up rows.
--
-- What:
--   * drop the two self-insert policies and revoke INSERT, UPDATE and DELETE on both tables from public, anon and
--     authenticated; anon also loses SELECT (it never had a read policy). The "users read own ..." SELECT policies stay:
--     the app still reads its own history (apps/mobile/src/backendClient.ts getUsageEvents / getSafetyEvents).
--   * grant service_role exactly what the Edge Functions and account deletion use. The SECURITY DEFINER functions
--     (Admin safety queue and review, owner overview, router observation numbers) run as their owner and are unchanged.
--   * a row stamped with a future created_at is moved back to now(), so a row written before this change cannot keep a
--     24-hour window open for longer than one day after this file is applied. No row is deleted.
--
-- Order: deploy the Edge Functions that write these rows with the service role FIRST, then apply this file. Applied
-- before them, the old functions would lose their usage and safety rows (see
-- docs/release/safety-events-forgery-2026-12-18/OWNER_PACKAGE.vi.md). Turn premiumOnSale on no earlier than 24 hours
-- after this file is applied. Rollback (do not run unless the Owner asks):
--   grant insert on table public.usage_events, public.safety_events to authenticated;
--   create policy "users create own usage events" on public.usage_events for insert to authenticated
--     with check (user_id = (select auth.uid()));
--   create policy "users create own safety reports" on public.safety_events for insert to authenticated
--     with check (user_id = (select auth.uid()));
begin;

do $$
begin
  if to_regclass('public.safety_events') is null or to_regclass('public.usage_events') is null then
    raise exception 'Nilaza events lock prerequisite missing: public.safety_events and public.usage_events';
  end if;
end $$;

drop policy if exists "users create own usage events" on public.usage_events;
drop policy if exists "users create own safety reports" on public.safety_events;

revoke insert, update, delete on table public.usage_events, public.safety_events from public, anon, authenticated;
revoke select on table public.usage_events, public.safety_events from public, anon;

grant select, insert, delete on table public.usage_events to service_role;
grant select, insert, update on table public.safety_events to service_role;

update public.safety_events set created_at = now() where created_at > now();
update public.usage_events set created_at = now() where created_at > now();

do $$
begin
  if exists (
    select 1
    from unnest(array['anon', 'authenticated']) as client_role(name)
    cross join unnest(array['public.usage_events', 'public.safety_events']) as target(name)
    cross join unnest(array['INSERT', 'UPDATE', 'DELETE']) as privilege(name)
    where has_table_privilege(client_role.name, target.name, privilege.name)
  ) then
    raise exception 'Nilaza events lock: a client role can still write usage_events or safety_events';
  end if;
  if not has_table_privilege('service_role', 'public.usage_events', 'INSERT')
     or not has_table_privilege('service_role', 'public.safety_events', 'INSERT') then
    raise exception 'Nilaza events lock: service_role cannot write usage_events or safety_events';
  end if;
  if exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename in ('usage_events', 'safety_events') and cmd in ('INSERT', 'ALL')
  ) then
    raise exception 'Nilaza events lock: an insert policy remains on usage_events or safety_events';
  end if;
end $$;

commit;
