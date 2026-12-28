-- M5 rollback: put the nine features back on the Sonnet 5.5 routes they had before M5 (the row each new chain superseded).
-- Only touches rows whose version ends in -sonnet56-20261228 and is still active. A new chain that was later replaced is left alone.
begin;

do $m5r$
declare
  cur public.model_route_versions;
  restored integer := 0;
begin
  for cur in
    select * from public.model_route_versions
    where status = 'active' and version like '%-sonnet56-20261228' and supersedes_version_id is not null
    for update
  loop
    update public.model_route_versions set status = 'archived', updated_at = now() where id = cur.id;
    update public.model_route_versions set status = 'active', updated_at = now() where id = cur.supersedes_version_id and status = 'archived';
    if not found then
      raise exception 'M5 rollback stop: previous row of % is not archived any more', cur.feature;
    end if;
    insert into public.admin_audit_logs(admin_user_id, action, target_table, target_id, metadata)
    values(null, 'ai.model_route.publish', 'model_route_versions', cur.supersedes_version_id,
      jsonb_build_object('feature', cur.feature, 'status', 'active', 'restoredFromVersion', cur.version,
        'source', 'owner_approved_sql_packet_m5_rollback', 'actor', 'owner_approved_packet_no_session'));
    restored := restored + 1;
  end loop;
  if exists (select 1 from public.model_route_versions where status = 'active' group by feature having count(*) > 1) then
    raise exception 'M5 rollback stop: a feature has more than one active row';
  end if;
  raise notice 'M5 rollback restored % features', restored;
end
$m5r$;

commit;
