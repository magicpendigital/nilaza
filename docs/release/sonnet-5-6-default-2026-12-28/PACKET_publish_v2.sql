-- M5 (Owner 28/12/2026): default Anthropic model moves from Claude Sonnet 5.5 to Claude Sonnet 5.6.
-- v2 (28/12 sau khi Owner phát hành lại oracle_router và persona_chat trong Admin 09:57-09:58 UTC, cùng bước 5.5): nine active routes switch: seven written by packet M2 (version <feature>-sonnet55-20261226), oracle_router-chain-20261228095803-k1qj, persona_chat-chain-20261228095730-pi94 and tarot_reading
-- (version tarot_reading-chain-20261130064510-6f4b). reader_router and every other feature are untouched.
-- Each feature: the current active row must be exactly the version listed, else the whole packet stops and nothing changes.
-- That row is archived and a new active row is inserted that copies everything from it (fallback step, timeouts, max tokens,
-- temperature, reasoning, JSON mode, deadline, response_schema, fallback_when, safety_policy) and changes only the Anthropic
-- model code claude-sonnet-5-5 -> claude-sonnet-5-6. Same effect as the Admin publish RPC (archive old active, insert new active
-- with supersedes_version_id, one audit row), written directly because the RPC needs a signed-in session.
-- created_by and admin_user_id stay null; the audit row says why.
begin;

do $m5$
declare
  cfg record;
  old_row public.model_route_versions;
  new_row public.model_route_versions;
  new_steps jsonb;
  step jsonb;
  active_count integer;
  swapped integer;
  note_text constant text := 'Owner 28/12/2026: mặc định Anthropic Claude Sonnet 5.6 thay Sonnet 5.5 (gói M5).';
begin
  for cfg in
    select * from (values
      ('oracle_router',              'oracle_router-chain-20261228095803-k1qj',     'oracle_router-sonnet56-20261228'),
      ('persona_chat',               'persona_chat-chain-20261228095730-pi94',      'persona_chat-sonnet56-20261228'),
      ('ai_council',                 'ai_council-sonnet55-20261226',                 'ai_council-sonnet56-20261228'),
      ('daily_insight',              'daily_insight-sonnet55-20261226',              'daily_insight-sonnet56-20261228'),
      ('astrology_report',           'astrology_report-sonnet55-20261226',           'astrology_report-sonnet56-20261228'),
      ('tarot_note',                 'tarot_note-sonnet55-20261226',                 'tarot_note-sonnet56-20261228'),
      ('numerology_private_message', 'numerology_private_message-sonnet55-20261226', 'numerology_private_message-sonnet56-20261228'),
      ('numerology_report',          'numerology_report-sonnet55-20261226',          'numerology_report-sonnet56-20261228'),
      ('tarot_reading',              'tarot_reading-chain-20261130064510-6f4b',      'tarot_reading-sonnet56-20261228')
    ) as t(feature, expected_version, new_version)
  loop
    select count(*) into active_count from public.model_route_versions where feature = cfg.feature and status = 'active';
    if active_count <> 1 then
      raise exception 'M5 stop: % has % active rows, expected 1', cfg.feature, active_count;
    end if;
    select * into old_row from public.model_route_versions where feature = cfg.feature and status = 'active' for update;
    if old_row.version <> cfg.expected_version then
      raise exception 'M5 stop: % active version is %, expected %', cfg.feature, old_row.version, cfg.expected_version;
    end if;
    if exists (select 1 from public.model_route_versions where feature = cfg.feature and version = cfg.new_version) then
      raise exception 'M5 stop: % already has version %', cfg.feature, cfg.new_version;
    end if;
    if old_row.steps is null or jsonb_typeof(old_row.steps) <> 'array' then
      raise exception 'M5 stop: % has no step chain to copy', cfg.feature;
    end if;

    -- Copy the chain; only an Anthropic step on claude-sonnet-5-5 changes.
    new_steps := '[]'::jsonb;
    swapped := 0;
    for step in select value from jsonb_array_elements(old_row.steps) loop
      if step->>'provider' = 'anthropic' and step->>'model' = 'claude-sonnet-5-5' then
        step := jsonb_set(step, '{model}', to_jsonb('claude-sonnet-5-6'::text));
        swapped := swapped + 1;
      end if;
      new_steps := new_steps || jsonb_build_array(step);
    end loop;
    if swapped <> 1 then
      raise exception 'M5 stop: % has % Anthropic Sonnet 5.5 steps, expected exactly 1', cfg.feature, swapped;
    end if;
    if not nilaza_private.model_route_steps_valid(new_steps) then
      raise exception 'M5 stop: steps for % are not valid', cfg.feature;
    end if;

    update public.model_route_versions set status = 'archived', updated_at = now() where id = old_row.id;

    insert into public.model_route_versions(feature, version, status, primary_provider, primary_model, fallback_provider, fallback_model,
      temperature, max_output_tokens, response_schema, fallback_when, safety_policy, published_at, supersedes_version_id,
      steps, total_deadline_ms, publish_note)
    values(cfg.feature, cfg.new_version, 'active', old_row.primary_provider,
      case when old_row.primary_provider = 'anthropic' and old_row.primary_model = 'claude-sonnet-5-5' then 'claude-sonnet-5-6' else old_row.primary_model end,
      old_row.fallback_provider, old_row.fallback_model,
      old_row.temperature, old_row.max_output_tokens, old_row.response_schema, old_row.fallback_when, old_row.safety_policy, now(), old_row.id,
      new_steps, old_row.total_deadline_ms, note_text)
    returning * into new_row;

    insert into public.admin_audit_logs(admin_user_id, action, target_table, target_id, metadata)
    values(null, 'ai.model_route.publish', 'model_route_versions', new_row.id,
      jsonb_build_object('contractVersion','model_route_publish_v2','feature',cfg.feature,'version',cfg.new_version,'status','active',
        'supersedesVersionId',old_row.id,'primary_provider',new_row.primary_provider,'primary_model',new_row.primary_model,
        'fallback_provider',new_row.fallback_provider,'fallback_model',new_row.fallback_model,'response_schema',new_row.response_schema,
        'temperature',new_row.temperature,'max_output_tokens',new_row.max_output_tokens,'stepCount',jsonb_array_length(new_steps),
        'steps',new_steps,'totalDeadlineMs',new_row.total_deadline_ms,
        'note',note_text,'source','owner_approved_sql_packet_m5_2026_12_28','actor','owner_approved_packet_no_session'));
  end loop;

  -- Post-check: nine new active rows, each with exactly one Anthropic step and it is Sonnet 5.6; one active row per feature.
  if (select count(*) from public.model_route_versions
        where status = 'active' and version like '%-sonnet56-20261228'
          and (select count(*) from jsonb_array_elements(steps) s where s->>'provider' = 'anthropic' and s->>'model' = 'claude-sonnet-5-6') = 1
          and not exists (select 1 from jsonb_array_elements(steps) s where s->>'model' = 'claude-sonnet-5-5')) <> 9 then
    raise exception 'M5 stop: post-check found a different number of new active chains than 9';
  end if;
  if exists (select 1 from public.model_route_versions where status = 'active' group by feature having count(*) > 1) then
    raise exception 'M5 stop: a feature has more than one active row';
  end if;
end
$m5$;

commit;
