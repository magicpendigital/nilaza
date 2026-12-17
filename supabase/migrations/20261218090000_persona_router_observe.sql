-- Lô 1a (Owner approved the design 16/12/2026 and the lot 17/12/2026): Admin setting and read-only results for the persona
-- tier router in its observation stage (docs/proposals/PERSONA_TIER_ROUTER_OBSERVE_2026-12-15.vi.md, design record
-- docs/design/ux-analysis/persona-tier-router-observe-2026-12-15.md).
-- The setting is one small versioned config {enabled, samplePercent, policyNoted}, Draft -> Publish like
-- ai_persona_model_tiers (20261125100000). ai-persona-chat reads only the active row with the service key (one-minute cache,
-- supabase/functions/_shared/persona-router-observe.ts). No row, no table, a read error or enabled=false means OFF, so this
-- migration changes nothing until a version is published, and publishing "off" is the kill switch.
-- The observation only labels a sample of turns and writes codes and numbers to usage_events (event persona_router_observed,
-- user_id null, no message text). It never changes a tier, a prompt or a reply. Publishing is ai.manage (Owner) and audited.
-- The results RPC reads those rows as aggregates only: groups under 10 are hidden, nothing per account, no message text.
-- Nothing is applied by this file on its own: it needs Owner approval to run.
create table public.ai_persona_router_observe (
  id uuid primary key default gen_random_uuid(),
  version integer not null unique check (version >= 1),
  status text not null default 'draft' check (status in ('draft','active','archived')),
  config jsonb not null check (jsonb_typeof(config) = 'object'),
  note text check (note is null or char_length(note) <= 500),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_by uuid references auth.users(id) on delete set null,
  published_at timestamptz,
  constraint ai_persona_router_observe_published check (status = 'draft' or (published_at is not null and published_by is not null))
);
create unique index ai_persona_router_observe_one_active on public.ai_persona_router_observe((true)) where status = 'active';
create unique index ai_persona_router_observe_one_draft on public.ai_persona_router_observe((true)) where status = 'draft';
alter table public.ai_persona_router_observe enable row level security;
-- No policies: clients never read or write the table directly; Admin goes through the RPCs below and the Edge Function reads
-- the active row with the service key.
revoke all on table public.ai_persona_router_observe from public, anon, authenticated, service_role;
grant select on table public.ai_persona_router_observe to service_role;
comment on table public.ai_persona_router_observe is 'Versioned setting of the persona tier router observation stage (draft/active/archived, one active). Read by ai-persona-chat with the service key; written only by save_ai_persona_router_observe_draft and publish_ai_persona_router_observe (audited).';

-- Every problem in an Admin payload, as short codes; empty means valid. Must equal apps/admin/router-observe.js validate().
create function nilaza_private.ai_persona_router_observe_errors(config_input jsonb) returns text[]
language plpgsql immutable set search_path = '' as $$
declare
  errors text[] := '{}';
  key text;
  percent numeric;
begin
  if config_input is null or jsonb_typeof(config_input) <> 'object' then return array['config_not_object']; end if;
  for key in select jsonb_object_keys(config_input) loop
    if key not in ('enabled', 'samplePercent', 'policyNoted') then errors := errors || ('unknown_key:' || left(key, 40)); end if;
  end loop;
  if jsonb_typeof(config_input -> 'enabled') is distinct from 'boolean' then errors := errors || 'enabled'::text; end if;
  if jsonb_typeof(config_input -> 'samplePercent') is distinct from 'number' then
    errors := errors || 'samplePercent'::text;
  else
    percent := (config_input ->> 'samplePercent')::numeric;
    if percent <> trunc(percent) or percent < 0 or percent > 100 then errors := errors || 'samplePercent'::text;
    elsif jsonb_typeof(config_input -> 'enabled') = 'boolean' and (config_input ->> 'enabled')::boolean and percent < 1 then
      errors := errors || 'samplePercent_when_enabled'::text;
    end if;
  end if;
  if config_input ? 'policyNoted' and jsonb_typeof(config_input -> 'policyNoted') <> 'boolean' then errors := errors || 'policyNoted'::text; end if;
  return errors;
end;
$$;

create function nilaza_private.ai_persona_router_observe_json(row_input public.ai_persona_router_observe) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'id', row_input.id, 'version', row_input.version, 'status', row_input.status, 'config', row_input.config,
    'note', row_input.note, 'createdBy', row_input.created_by, 'createdAt', row_input.created_at,
    'updatedAt', row_input.updated_at, 'publishedBy', row_input.published_by, 'publishedAt', row_input.published_at);
$$;

-- Every version, newest first. Needs ai.read.
create function public.get_ai_persona_router_observe() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null or not nilaza_private.has_capability('ai.read') then raise exception 'Not authorized' using errcode='42501'; end if;
  return coalesce((select jsonb_agg(nilaza_private.ai_persona_router_observe_json(t) order by t.version desc)
    from public.ai_persona_router_observe t), '[]'::jsonb);
end;
$$;

-- Creates or replaces the single draft. Needs ai.manage, or ai.read plus content.draft (editor); publishing stays ai.manage.
create function public.save_ai_persona_router_observe_draft(config_input jsonb, note_input text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  clean_note text := nullif(btrim(coalesce(note_input, '')), '');
  problems text[];
  result public.ai_persona_router_observe;
  next_version integer;
begin
  if actor is null or not (nilaza_private.has_capability('ai.manage')
    or (nilaza_private.has_capability('ai.read') and nilaza_private.has_capability('content.draft'))) then
    raise exception 'Not authorized' using errcode='42501';
  end if;
  if clean_note is not null and char_length(clean_note) > 500 then raise exception 'invalid_persona_router_observe' using errcode='22023'; end if;
  problems := nilaza_private.ai_persona_router_observe_errors(config_input);
  if cardinality(problems) > 0 then
    raise exception 'invalid_persona_router_observe' using errcode='22023', detail = left(array_to_string(problems, ', '), 1000);
  end if;

  perform pg_advisory_xact_lock(hashtext('ai_persona_router_observe')::bigint);
  update public.ai_persona_router_observe set config=config_input, note=clean_note, created_by=actor, updated_at=now()
    where status='draft' returning * into result;
  if not found then
    select coalesce(max(version), 0) + 1 into next_version from public.ai_persona_router_observe;
    insert into public.ai_persona_router_observe(version, status, config, note, created_by)
      values(next_version, 'draft', config_input, clean_note, actor)
      returning * into result;
  end if;
  insert into public.admin_audit_logs(admin_user_id,action,target_table,target_id,metadata)
    values(actor,'ai.persona_router_observe.draft','ai_persona_router_observe',result.id,
      jsonb_build_object('version',result.version,'config',result.config));
  return nilaza_private.ai_persona_router_observe_json(result);
end;
$$;

-- Publishes the draft with this version number: the previous active version becomes archived, the draft becomes active, in
-- one transaction. The draft is validated again. note: 10-500 characters. Needs ai.manage (Owner).
create function public.publish_ai_persona_router_observe(version_input integer, note_input text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  clean_note text := btrim(coalesce(note_input, ''));
  draft public.ai_persona_router_observe;
  result public.ai_persona_router_observe;
  previous public.ai_persona_router_observe;
begin
  if actor is null or not nilaza_private.has_capability('ai.manage') then raise exception 'Not authorized' using errcode='42501'; end if;
  if version_input is null or char_length(clean_note) not between 10 and 500 then
    raise exception 'invalid_persona_router_observe' using errcode='22023';
  end if;
  perform pg_advisory_xact_lock(hashtext('ai_persona_router_observe')::bigint);
  select * into draft from public.ai_persona_router_observe where version=version_input for update;
  if not found or draft.status <> 'draft' then raise exception 'persona_router_observe_not_draft' using errcode='22023'; end if;
  if cardinality(nilaza_private.ai_persona_router_observe_errors(draft.config)) > 0 then
    raise exception 'invalid_persona_router_observe' using errcode='22023';
  end if;
  update public.ai_persona_router_observe set status='archived', updated_at=now()
    where status='active' returning * into previous;
  update public.ai_persona_router_observe set status='active', note=clean_note, published_by=actor, published_at=now(), updated_at=now()
    where id=draft.id returning * into result;
  insert into public.admin_audit_logs(admin_user_id,action,target_table,target_id,metadata)
    values(actor,'ai.persona_router_observe.publish','ai_persona_router_observe',result.id,
      jsonb_build_object('version',result.version,'archivedVersion',previous.version,'note',clean_note,
        'config',result.config,'previousConfig',previous.config));
  return nilaza_private.ai_persona_router_observe_json(result) || jsonb_build_object('archivedVersion', previous.version);
end;
$$;

-- Aggregates of the observation rows for the last days_input days (1..30). Needs ai.read. Counts only: no account, no
-- message text. A total under 10 hides every number; a persona group under 10 is returned as hidden without its count.
create function public.get_ai_persona_router_observe_results(days_input integer default 7) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  days integer := least(30, greatest(1, coalesce(days_input, 7)));
  since timestamptz := now() - make_interval(days => least(30, greatest(1, coalesce(days_input, 7))));
  measured integer;
  turns integer;
  groups jsonb;
begin
  if auth.uid() is null or not nilaza_private.has_capability('ai.read') then raise exception 'Not authorized' using errcode='42501'; end if;
  select count(*) into turns from public.usage_events
    where event_name = 'persona_message_generated' and feature = 'persona_chat' and created_at >= since;
  select count(*) into measured from public.usage_events
    where event_name = 'persona_router_observed' and feature = 'persona_chat' and created_at >= since;
  if measured < 10 then
    return jsonb_build_object('windowDays', days, 'hiddenBelow', 10, 'hidden', true, 'turns', null, 'measured', null, 'byPersona', '[]'::jsonb);
  end if;
  select coalesce(jsonb_agg(g order by (g ->> 'n')::integer desc nulls last, g ->> 'slug'), '[]'::jsonb) into groups from (
    select case when count(*) < 10
        then jsonb_build_object('slug', coalesce(metadata ->> 'personaSlug', 'unknown'), 'appliedTier', coalesce(metadata ->> 'appliedTier', 'standard'), 'hidden', true)
        else jsonb_build_object('slug', coalesce(metadata ->> 'personaSlug', 'unknown'), 'appliedTier', coalesce(metadata ->> 'appliedTier', 'standard'), 'hidden', false,
          'n', count(*),
          'raisePct', round(100.0 * count(*) filter (where metadata ->> 'difference' = 'would_raise') / count(*)),
          'lowerPct', round(100.0 * count(*) filter (where metadata ->> 'difference' = 'would_lower') / count(*)))
      end as g
    from public.usage_events
    where event_name = 'persona_router_observed' and feature = 'persona_chat' and created_at >= since
    group by coalesce(metadata ->> 'personaSlug', 'unknown'), coalesce(metadata ->> 'appliedTier', 'standard')
  ) grouped;
  return jsonb_build_object(
    'windowDays', days, 'hiddenBelow', 10, 'hidden', false, 'turns', turns, 'measured', measured,
    'needsDepth', (select count(*) from public.usage_events where event_name = 'persona_router_observed' and feature = 'persona_chat' and created_at >= since and metadata ->> 'ruleLabel' = 'needs_depth'),
    'appliedDeep', (select count(*) from public.usage_events where event_name = 'persona_router_observed' and feature = 'persona_chat' and created_at >= since and metadata ->> 'appliedTier' in ('deep_knowledge', 'premium')),
    'differs', (select count(*) from public.usage_events where event_name = 'persona_router_observed' and feature = 'persona_chat' and created_at >= since and metadata ->> 'difference' in ('would_raise', 'would_lower')),
    'byPersona', groups);
end;
$$;

comment on function public.save_ai_persona_router_observe_draft(jsonb,text) is 'Saves the single draft of the router observation setting. ai.manage or ai.read+content.draft; publishing stays ai.manage only. Audited as ai.persona_router_observe.draft.';
comment on function public.publish_ai_persona_router_observe(integer,text) is 'Publishes the router observation draft and archives the previous active version. ai.manage only; note 10-500 characters. Audited as ai.persona_router_observe.publish.';
comment on function public.get_ai_persona_router_observe_results(integer) is 'Aggregates of persona_router_observed rows for 1-30 days. ai.read. Counts only; totals and groups under 10 are hidden.';

revoke all on function nilaza_private.ai_persona_router_observe_errors(jsonb), nilaza_private.ai_persona_router_observe_json(public.ai_persona_router_observe)
  from public, anon, authenticated;
revoke all on function public.get_ai_persona_router_observe(), public.save_ai_persona_router_observe_draft(jsonb,text),
  public.publish_ai_persona_router_observe(integer,text), public.get_ai_persona_router_observe_results(integer) from public, anon, authenticated;
grant execute on function public.get_ai_persona_router_observe(), public.save_ai_persona_router_observe_draft(jsonb,text),
  public.publish_ai_persona_router_observe(integer,text), public.get_ai_persona_router_observe_results(integer) to authenticated;
