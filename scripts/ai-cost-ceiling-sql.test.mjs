// Lô 2.2 (18/12/2026): system-wide daily AI cost ceiling, migration 20261218100000_ai_daily_cost_ceiling.sql (NOT applied
// anywhere; design docs/proposals/AI_DAILY_COST_CEILING_DESIGN_2026-12-18.vi.md).
// The static checks always run. The PGlite replay runs when @electric-sql/pglite resolves, or when NILAZA_PGLITE_MODULE
// names its dist/index.js; otherwise it is skipped. PGlite has one connection, so true concurrent reservations are NOT
// exercised here: atomicity rests on the FOR UPDATE lock of today's row and must still be tried on a real Postgres.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import test from "node:test";

const read = (file) => fs.readFileSync(file, "utf8").replaceAll("\r\n", "\n");
const MIGRATION = "20261218100000_ai_daily_cost_ceiling.sql";
const sql = read(`supabase/migrations/${MIGRATION}`);
const code = sql.split("\n").filter((line) => !line.trimStart().startsWith("--")).join("\n");

test("migration: forward only, closed grants, Vietnam day, fail-safe default", () => {
  assert.match(code, /^begin;/m);
  assert.match(code, /^commit;/m);
  assert.doesNotMatch(code, /\bdrop\s+(table|function|view|policy|schema)\b/i, "no drop outside the rollback comment");
  assert.doesNotMatch(code, /\balter\s+table\s+public\.(?!ai_cost_ceiling_versions)/i, "no existing public table is altered");
  assert.doesNotMatch(code, /nilaza_ai_usage_|ai_budget_campaigns|ai_eval_budget/, "the QA campaign and eval budget stay untouched");
  assert.match(code, /select 5000000::bigint/, "default 5 USD");
  assert.match(code, /select 1000000::bigint/, "min 1 USD");
  assert.match(code, /at time zone 'Asia\/Ho_Chi_Minh'/);
  for (const name of ["nilaza_ai_cost_ceiling_check", "nilaza_ai_cost_ceiling_reserve", "nilaza_ai_cost_ceiling_settle"]) {
    assert.match(code, new RegExp(`function public\\.${name}\\([^)]*\\) returns jsonb\\nlanguage plpgsql (stable|volatile) security invoker`), `${name} runs as the caller`);
  }
  for (const name of ["get_ai_cost_ceiling_status", "save_ai_cost_ceiling_draft", "publish_ai_cost_ceiling"]) {
    assert.match(code, new RegExp(`function public\\.${name}\\([^)]*\\) returns jsonb\\nlanguage plpgsql (stable )?security definer`), `${name} checks capabilities itself`);
  }
  assert.match(code, /revoke all on function public\.nilaza_ai_cost_ceiling_check\(bigint\), public\.nilaza_ai_cost_ceiling_reserve\(uuid, text, bigint\),\n  public\.nilaza_ai_cost_ceiling_settle\(uuid, bigint\) from public, anon, authenticated;/);
  assert.match(code, /grant execute on function public\.nilaza_ai_cost_ceiling_check\(bigint\), public\.nilaza_ai_cost_ceiling_reserve\(uuid, text, bigint\),\n  public\.nilaza_ai_cost_ceiling_settle\(uuid, bigint\) to service_role;/);
  assert.match(code, /has_capability\('ai\.manage'\)[\s\S]*has_capability\('ai\.manage'\)/, "draft and publish need ai.manage");
  assert.doesNotMatch(code, /\buser_id\b/, "the ledger stores no account id (admin_user_id is the audit actor)");
});

test("Edge helper mirrors the SQL bounds and RPC names", () => {
  const edge = read("supabase/functions/_shared/ai-cost-ceiling.ts");
  const constant = (name) => Number(new RegExp(`export const ${name} = ([0-9_]+);`).exec(edge)?.[1].replaceAll("_", ""));
  assert.equal(constant("COST_CEILING_DEFAULT_MICRO"), 5_000_000);
  assert.equal(constant("COST_CEILING_MIN_MICRO"), 1_000_000);
  assert.equal(constant("COST_CEILING_MAX_MICRO"), Number(/ai_cost_ceiling_max_micro\(\) returns bigint\nlanguage sql immutable set search_path = '' as \$\$ select (\d+)::bigint/.exec(code)?.[1]));
  assert.equal(constant("COST_CEILING_MAX_ESTIMATE_MICRO"), 2_000_000);
  assert.match(code, /p_estimate_micro > 2000000/);
  assert.equal(constant("COST_CEILING_PRECHECK_ROOM_MICRO"), 20_000);
  assert.match(code, /p_need_micro bigint default 20000/);
  for (const name of ["check", "reserve", "settle"]) assert.ok(edge.includes(`nilaza_ai_cost_ceiling_${name}`), `edge calls ${name}`);
});

async function loadPglite() {
  const target = process.env.NILAZA_PGLITE_MODULE;
  try { return (await import(target ? pathToFileURL(target).href : "@electric-sql/pglite")).PGlite; } catch { return null; }
}

test("PGlite: reserve, settle, expiry, ceiling, Draft -> Publish, permissions, Vietnam day, re-run", async (t) => {
  const PGlite = await loadPglite();
  if (!PGlite) { t.skip("PGlite not installed; set NILAZA_PGLITE_MODULE to @electric-sql/pglite/dist/index.js"); return; }
  const mig = (name) => read(`supabase/migrations/${name}`);
  const db = await PGlite.create();
  try {
    await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
      create schema auth;
      create table auth.users(id uuid primary key, email varchar(255), encrypted_password text, raw_user_meta_data jsonb,
        created_at timestamptz default now(), invited_at timestamptz, email_confirmed_at timestamptz, last_sign_in_at timestamptz);
      create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
      grant usage on schema auth to authenticated, anon, service_role;
      grant execute on function auth.uid() to authenticated, anon, service_role;
      create table public.admin_role_assignments (id uuid primary key default gen_random_uuid(),
        user_id uuid not null references auth.users(id) on delete cascade,
        role text not null check (role in ('owner', 'admin', 'editor', 'safety_reviewer')),
        status text not null default 'active' check (status in ('active', 'revoked')),
        created_at timestamptz not null default now(), unique (user_id, role));
      create table public.admin_audit_logs(id uuid primary key default gen_random_uuid(), admin_user_id uuid references auth.users(id) on delete set null,
        action text not null, target_table text, target_id uuid, metadata jsonb not null default '{}'::jsonb, created_at timestamptz not null default now());
      alter table public.admin_role_assignments enable row level security;
      create function public.is_admin() returns boolean language sql stable security definer set search_path = public as $$ select false $$;
      create policy "admins can manage admin role assignments" on public.admin_role_assignments for all using (public.is_admin()) with check (public.is_admin());
      grant select, insert, update, delete on public.admin_role_assignments to authenticated;`);
    const owner = randomUUID(), admin = randomUUID(), editor = randomUUID(), plain = randomUUID();
    for (const id of [owner, admin, editor, plain]) await db.query("insert into auth.users(id, email) values ($1, $2)", [id, `${id.slice(0, 8)}@example.test`]);
    await db.query("insert into public.admin_role_assignments(user_id, role) values ($1, 'owner'), ($2, 'admin'), ($3, 'editor')", [owner, admin, editor]);
    const boundary = mig("20260902131408_owner_capability_boundary.sql");
    await db.exec(boundary.slice(0, boundary.indexOf("-- Preserve each table's existing own-user operations")));
    await db.exec(mig("20261114090000_admin_team_roles.sql"));
    await db.exec(mig("20261115090000_owner_only_publish.sql"));
    await db.exec(mig(MIGRATION));

    const as = (actor, text, params = [], { role = "authenticated" } = {}) => db.transaction(async (tx) => {
      await tx.exec(`set local role ${role}`);
      await tx.query("select set_config('request.jwt.claim.sub',$1,true)", [actor ?? ""]);
      return (await tx.query(text, params)).rows;
    });
    const svc = async (text, params = []) => (await as(null, text, params, { role: "service_role" }))[0].v;
    const check = (need = 20000) => svc("select public.nilaza_ai_cost_ceiling_check($1) as v", [need]);
    const reserve = (id, estimate, feature = "persona_chat") => svc("select public.nilaza_ai_cost_ceiling_reserve($1, $2, $3) as v", [id, feature, estimate]);
    const settle = (id, cost) => svc("select public.nilaza_ai_cost_ceiling_settle($1, $2) as v", [id, cost]);
    const status = async (actor = owner) => (await as(actor, "select public.get_ai_cost_ceiling_status() as v"))[0].v;
    const saveDraft = async (actor, cap, note = null) => (await as(actor, "select public.save_ai_cost_ceiling_draft($1, $2) as v", [cap, note]))[0].v;
    const publish = async (actor, version, reason) => (await as(actor, "select public.publish_ai_cost_ceiling($1, $2) as v", [version, reason]))[0].v;
    const day = async () => (await db.query("select * from nilaza_private.ai_cost_days where usage_day = nilaza_private.ai_cost_vn_day(now())")).rows[0];

    // Vietnam day = UTC+7: 16:59:59 UTC is still the same day, 17:00 UTC is the next one.
    const vnDay = async (moment) => (await db.query("select nilaza_private.ai_cost_vn_day($1::timestamptz)::text as d", [moment])).rows[0].d;
    assert.equal(await vnDay("2026-12-18T16:59:59Z"), "2026-12-18");
    assert.equal(await vnDay("2026-12-18T17:00:00Z"), "2026-12-19");
    assert.equal(await vnDay("2026-12-31T23:30:00+07:00"), "2026-12-31");

    // No version published: the default 5 USD applies (fail-safe, never "no ceiling").
    let state = await check();
    assert.equal(state.status, "open");
    assert.equal(state.capMicro, 5_000_000);
    assert.equal(state.capSource, "default");

    // Holds of 2 USD: 2 + 2 fit (80 %), a third would make 6 > 5 and is refused without a hold.
    const a = randomUUID(), b = randomUUID(), c = randomUUID();
    assert.equal((await reserve(a, 2_000_000)).status, "reserved");
    let row = await day();
    assert.equal(Number(row.reserved_micro), 2_000_000);
    assert.equal(row.first_warn50_at, null, "40 % is below the first warning");
    const second = await reserve(b, 2_000_000, "tarot_reading");
    assert.equal(second.status, "reserved");
    assert.equal(second.reservedMicro, 4_000_000);
    row = await day();
    assert.ok(row.first_warn50_at && row.first_warn80_at, "50 % and 80 % reached");
    assert.equal(row.first_reached_at, null);
    const refused = await reserve(c, 2_000_000);
    assert.deepEqual([refused.status, refused.code, refused.capMicro], ["blocked", "ceiling_reached", 5_000_000]);
    row = await day();
    assert.equal(Number(row.reserved_micro), 4_000_000, "a refused call holds nothing");
    assert.equal(row.blocked_count, 1);
    assert.ok(row.first_reached_at, "the first refusal marks 100 %");
    assert.equal((await check()).status, "open", "1 USD of room is still open for a small call");
    assert.equal((await check(1_500_000)).status, "reached", "not enough room for 1.5 USD");

    // Retried request with the same id: no second hold; a different estimate for the same id is a conflict.
    assert.equal((await reserve(a, 2_000_000)).status, "replay");
    assert.equal((await reserve(a, 1_000_000)).code, "request_conflict");
    assert.equal(Number((await day()).reserved_micro), 4_000_000);
    // Invalid requests are refused, never held.
    for (const [feature, estimate] of [["X", 100], ["persona_chat", 0], ["persona_chat", 2_000_001], ["a", 100]]) {
      assert.equal((await reserve(randomUUID(), estimate, feature)).code, "invalid_request", `${feature} ${estimate}`);
    }

    // Settle: the real cost replaces the hold and frees room.
    let settled = await settle(a, 300_000);
    assert.deepEqual([settled.ok, settled.chargedMicro], [true, 300_000]);
    row = await day();
    assert.deepEqual([Number(row.used_micro), Number(row.reserved_micro)], [300_000, 2_000_000]);
    assert.equal((await settle(a, 300_000)).ok, true, "the same settle again is ok");
    assert.equal((await settle(a, 400_000)).ok, false, "a different cost for a settled call is refused");
    assert.equal((await settle(randomUUID(), 1)).code, "not_found");
    assert.equal((await settle(b, -1)).code, "invalid_request");
    // Unknown cost (null): the estimate is charged, never zero.
    settled = await settle(b, null);
    assert.equal(settled.chargedMicro, 2_000_000);
    row = await day();
    assert.deepEqual([Number(row.used_micro), Number(row.reserved_micro)], [2_300_000, 0]);

    // A cost above the estimate is charged in full and recorded as overrun.
    const over = randomUUID();
    assert.equal((await reserve(over, 100_000, "ai_council")).status, "reserved");
    assert.equal((await settle(over, 250_000)).chargedMicro, 250_000);
    row = await day();
    assert.deepEqual([Number(row.used_micro), Number(row.overrun_micro)], [2_550_000, 150_000]);

    // A hold older than 15 minutes (crashed function) is charged at its estimate at the next reserve; a late settle corrects it.
    const stale = randomUUID();
    assert.equal((await reserve(stale, 500_000, "oracle_router")).status, "reserved");
    await db.query("update nilaza_private.ai_cost_reservations set created_at = now() - interval '20 minutes' where id = $1", [stale]);
    assert.equal((await reserve(randomUUID(), 10_000, "daily_insight")).status, "reserved");
    const expired = (await db.query("select status, charged_micro from nilaza_private.ai_cost_reservations where id = $1", [stale])).rows[0];
    assert.deepEqual([expired.status, Number(expired.charged_micro)], ["expired", 500_000]);
    row = await day();
    assert.deepEqual([Number(row.used_micro), Number(row.reserved_micro)], [3_050_000, 10_000]);
    assert.equal((await settle(stale, 100_000)).chargedMicro, 100_000);
    assert.equal(Number((await day()).used_micro), 2_650_000, "late settle replaces the estimate by the real cost");

    // Permissions: the engine RPCs and the ledger are closed to app accounts and anon.
    for (const role of ["authenticated", "anon"]) {
      await assert.rejects(as(plain, "select public.nilaza_ai_cost_ceiling_reserve(gen_random_uuid(), 'persona_chat', 1) as v", [], { role }), /permission denied/);
      await assert.rejects(as(plain, "select public.nilaza_ai_cost_ceiling_settle(gen_random_uuid(), 1) as v", [], { role }), /permission denied/);
      await assert.rejects(as(plain, "select public.nilaza_ai_cost_ceiling_check(1) as v", [], { role }), /permission denied/);
      await assert.rejects(as(owner, "select count(*) from nilaza_private.ai_cost_days", [], { role }), /permission denied/);
      await assert.rejects(as(owner, "select count(*) from public.ai_cost_ceiling_versions", [], { role }), /permission denied/);
    }
    await assert.rejects(as(null, "select public.get_ai_cost_ceiling_status() as v", [], { role: "anon" }), /permission denied/);

    // Admin status: ai.read reads, a plain account does not. Default cap until a version is published.
    let view = await status(editor);
    assert.deepEqual([view.capMicro, view.capSource, view.activeVersion, view.timezone], [5_000_000, "default", null, "Asia/Ho_Chi_Minh"]);
    assert.deepEqual([view.usedMicro, view.reservedMicro, view.blockedCount, view.level], [2_650_000, 10_000, 1, "warn50"]);
    assert.equal(Number(view.percent), 53.2);
    assert.deepEqual(view.thresholds, [50, 80, 100]);
    assert.deepEqual([view.minMicro, view.maxMicro, view.defaultMicro], [1_000_000, 100_000_000, 5_000_000]);
    assert.ok(view.byFeature.some((f) => f.feature === "tarot_reading" && f.chargedMicro === 2_000_000));
    assert.equal(view.recentDays.length, 1);
    assert.equal(view.recentDays[0].reached, true);
    assert.ok(new Date(view.resetsAt).getUTCHours() === 17, "the day resets at 00:00 Vietnam time = 17:00 UTC");
    assert.equal(view.draft, null);
    await assert.rejects(status(plain), /Not authorized/);
    for (const name of [owner, admin, editor, plain]) assert.ok(!JSON.stringify(await status(owner)).includes(`${name.slice(0, 8)}@`), "no e-mail in the answer");

    // Draft -> Publish: Owner (ai.manage) only; bounds checked with the same codes the Admin page will show.
    await assert.rejects(saveDraft(admin, 10_000_000), /Not authorized/, "admin role has no ai.manage since 15/11");
    await assert.rejects(saveDraft(editor, 10_000_000), /Not authorized/);
    await assert.rejects(saveDraft(plain, 10_000_000), /Not authorized/);
    const detail = async (cap) => { try { await saveDraft(owner, cap); return "saved"; } catch (error) { return `${error.message}|${error.detail ?? ""}`; } };
    assert.equal(await detail(500_000), "invalid_ai_cost_ceiling|cap_below_min");
    assert.equal(await detail(150_000_000), "invalid_ai_cost_ceiling|cap_above_max");
    assert.equal(await detail(5_000_001), "invalid_ai_cost_ceiling|cap_not_whole_cents");
    assert.equal(await detail(null), "invalid_ai_cost_ceiling|cap_required");
    const draft = await saveDraft(owner, 2_000_000, "Thử hạ trần để xem chặn");
    assert.deepEqual([draft.version, draft.status, draft.dailyCapMicro], [1, "draft", 2_000_000]);
    assert.equal((await check()).capMicro, 5_000_000, "a draft changes nothing");
    assert.equal((await saveDraft(owner, 1_500_000)).version, 1, "one draft, saved again in place");
    await assert.rejects(publish(owner, 1, "ngắn"), /invalid_ai_cost_ceiling/, "reason under 10 characters");
    await assert.rejects(publish(admin, 1, "Lý do đủ dài để phát hành"), /Not authorized/);
    await assert.rejects(publish(owner, 99, "Lý do đủ dài để phát hành"), /ai_cost_ceiling_not_draft/);

    // Lowering mid-day below what is already used pauses AI at once; calls already holding room still settle.
    const inflight = randomUUID();
    assert.equal((await reserve(inflight, 20_000)).status, "reserved");
    const published = await publish(owner, 1, "Hạ trần thử nghiệm giữa ngày");
    assert.deepEqual([published.status, published.dailyCapMicro, published.previousCapMicro, published.previousCapSource], ["active", 1_500_000, 5_000_000, "default"]);
    assert.equal((await reserve(randomUUID(), 1_000)).code, "ceiling_reached", "used 2.65 USD > new cap 1.5 USD");
    assert.equal((await check()).status, "reached");
    assert.equal((await settle(inflight, 5_000)).ok, true, "the in-flight call settles after the change");
    view = await status(owner);
    assert.deepEqual([view.capMicro, view.capSource, view.activeVersion, view.level], [1_500_000, "active", 1, "reached"]);
    const audit = (await db.query("select action, admin_user_id, metadata from public.admin_audit_logs order by created_at, action")).rows;
    const publishLog = audit.find((entry) => entry.action === "ai.cost_ceiling.publish");
    assert.equal(publishLog.admin_user_id, owner);
    assert.deepEqual([publishLog.metadata.previousCapMicro, publishLog.metadata.newCapMicro, publishLog.metadata.reason, publishLog.metadata.version],
      [5_000_000, 1_500_000, "Hạ trần thử nghiệm giữa ngày", 1]);
    assert.ok(audit.filter((entry) => entry.action === "ai.cost_ceiling.draft").length >= 2, "every draft save is logged");

    // Raising again reopens at once (marketing day); the previous active version is archived with its history.
    await saveDraft(owner, 20_000_000, "Chiến dịch quảng cáo");
    const raised = await publish(owner, 2, "Nâng trần cho chiến dịch quảng cáo");
    assert.deepEqual([raised.version, raised.previousCapMicro, raised.archivedVersion], [2, 1_500_000, 1]);
    assert.equal((await reserve(randomUUID(), 1_000)).status, "reserved");
    view = await status(editor);
    assert.deepEqual(view.versions.map((v) => [v.version, v.status, v.dailyCapMicro, v.previousCapMicro]),
      [[2, "active", 20_000_000, 1_500_000], [1, "archived", 1_500_000, 5_000_000]]);

    // An out-of-range active row (written around the RPCs) is clamped to the bounds, never unlimited.
    await db.exec("update public.ai_cost_ceiling_versions set daily_cap_micro = 900000000 where status = 'active'");
    assert.equal((await check()).capMicro, 100_000_000);
    // No active row at all (deleted by hand): back to the 5 USD default.
    await db.exec("update public.ai_cost_ceiling_versions set status = 'archived' where status = 'active'");
    state = await check();
    assert.deepEqual([state.capMicro, state.capSource], [5_000_000, "default"]);

    // Re-run: the file applies again without error and keeps the data.
    const before = await status(owner);
    await db.exec(mig(MIGRATION));
    assert.deepEqual(await status(owner), before);
  } finally {
    await db.close();
  }
});
