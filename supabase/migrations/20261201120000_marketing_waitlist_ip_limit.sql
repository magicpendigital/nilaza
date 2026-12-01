-- W0 (docs/feature-plans/w0-web-form-on-2026-12-01.json): per-address limit for the public waitlist form.
-- - public.marketing_waitlist_ip_limits: one row per (salted address hash, hour window) with a request count.
--   The address is never stored in clear: marketing-waitlist sends SHA-256 of a server-side salt
--   (Edge Function secret WAITLIST_IP_HASH_SALT) and the address. No email, no other data.
-- - consume_marketing_waitlist_ip_quota(hash, limit, window_seconds): atomic upsert that counts one request and
--   returns true while the count is within the limit. Service role only. Each call also deletes rows older than one
--   day, so the table never keeps more than a day of hashes.
-- Without the salt secret the function does not call this RPC (limit off, form still works).
-- Nothing is applied by this file on its own: it needs Owner approval to run.
-- Rollback (Owner-approved; marketing-waitlist then logs a generic warning and lets requests through):
--   drop function if exists public.consume_marketing_waitlist_ip_quota(text, integer, integer);
--   drop table if exists public.marketing_waitlist_ip_limits;
begin;

create table public.marketing_waitlist_ip_limits (
  ip_hash text not null check (ip_hash ~ '^[a-f0-9]{64}$'),
  window_start timestamptz not null,
  request_count integer not null default 1 check (request_count >= 1),
  primary key (ip_hash, window_start)
);
create index marketing_waitlist_ip_limits_window_start on public.marketing_waitlist_ip_limits (window_start);

alter table public.marketing_waitlist_ip_limits enable row level security;
-- No policies: no client reads or writes this table; only marketing-waitlist (service role) through the RPC below.
revoke all on table public.marketing_waitlist_ip_limits from public, anon, authenticated;
grant select, insert, update, delete on table public.marketing_waitlist_ip_limits to service_role;
comment on table public.marketing_waitlist_ip_limits is
  'Per-address request counts for the public waitlist form. Salted SHA-256 hash only, kept at most one day.';

create or replace function public.consume_marketing_waitlist_ip_quota(
  p_ip_hash text,
  p_limit integer,
  p_window_seconds integer
)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  window_begin timestamptz;
  current_count integer;
begin
  if p_ip_hash is null or p_ip_hash !~ '^[a-f0-9]{64}$' then
    raise exception 'invalid_ip_hash' using errcode = '22023';
  end if;
  if p_limit is null or p_limit < 1 or p_window_seconds is null or p_window_seconds < 60 or p_window_seconds > 86400 then
    raise exception 'invalid_ip_quota' using errcode = '22023';
  end if;

  window_begin := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);

  insert into public.marketing_waitlist_ip_limits as limits (ip_hash, window_start, request_count)
  values (p_ip_hash, window_begin, 1)
  on conflict (ip_hash, window_start)
  do update set request_count = limits.request_count + 1
  returning limits.request_count into current_count;

  delete from public.marketing_waitlist_ip_limits
  where window_start < now() - interval '1 day';

  return current_count <= p_limit;
end;
$$;

comment on function public.consume_marketing_waitlist_ip_quota(text, integer, integer) is
  'Service-only: counts one waitlist request for a salted address hash and returns true while within the limit.';

revoke all on function public.consume_marketing_waitlist_ip_quota(text, integer, integer)
  from public, anon, authenticated;
grant execute on function public.consume_marketing_waitlist_ip_quota(text, integer, integer)
  to service_role;

commit;
