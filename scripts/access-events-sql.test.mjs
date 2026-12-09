// Access events (supabase/migrations/20261206090000_access_events.sql). The text checks always run; the PGlite replay runs
// when @electric-sql/pglite resolves or NILAZA_PGLITE_MODULE names its dist/index.js, and is skipped otherwise. Nothing
// here touches a remote database.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import test from "node:test";

const read = (file) => fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const migration = read("supabase/migrations/20261206090000_access_events.sql");

async function loadPglite() {
  const target = process.env.NILAZA_PGLITE_MODULE;
  try { return (await import(target ? pathToFileURL(target).href : "@electric-sql/pglite")).PGlite; } catch { return null; }
}

test("migration text: RLS on, no policies, Owner-only schedule/end/cancel/max days, anon reads only the running event", () => {
  for (const table of ["access_events", "access_event_settings"]) {
    assert.match(migration, new RegExp(`alter table public\\.${table} enable row level security;`));
    assert.match(migration, new RegExp(`revoke all on table public\\.${table} from public, anon, authenticated, service_role;`));
  }
  assert.ok(!/create policy/i.test(migration));
  assert.match(migration, /^-- Rollback \(Owner-approved/m);
  assert.match(migration, /needs Owner approval to run/);
  for (const name of ["schedule_access_event", "end_access_event_early", "cancel_access_event", "set_access_event_max_days"]) {
    const body = migration.slice(migration.indexOf(`create function public.${name}`));
    assert.match(body.slice(0, 700), /has_capability\('ai\.manage'\)/, name);
  }
  for (const name of ["end_access_event_early", "cancel_access_event", "set_access_event_max_days"]) {
    const body = migration.slice(migration.indexOf(`create function public.${name}`));
    assert.match(body.slice(0, 1100), /not between 10 and 500/, name);
  }
  const anonGrants = migration.match(/grant execute on function [^;]*to anon[^;]*;/g) ?? [];
  assert.equal(anonGrants.length, 1);
  assert.match(anonGrants[0], /get_current_access_event\(\)/);
  assert.match(migration, /exclude using gist \(tstzrange\(starts_at, ends_at\) with &&\) where \(status = 'scheduled'\)/);
  assert.ok(!/premium_bonus_nil[^\n]*get_current/.test(migration), "the app reader never carries Nil numbers");
  const reader = migration.slice(migration.indexOf("create function public.get_current_access_event"));
  assert.ok(!/premium_bonus_nil|e\.name/.test(reader.slice(0, 500)), "the app reader returns no Nil number and no event name");
});

const baseSchema = `
create role anon; create role authenticated; create role service_role bypassrls;
create schema auth; create schema nilaza_private;
create table auth.users(id uuid primary key, email text);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
create table nilaza_private.test_capabilities(user_id uuid, capability text);
create function nilaza_private.has_capability(capability_input text) returns boolean language sql stable as $$
  select exists (select 1 from nilaza_private.test_capabilities c where c.user_id = auth.uid() and c.capability = capability_input) $$;
create table public.admin_audit_logs(id uuid default gen_random_uuid(), admin_user_id uuid, action text, target_table text, target_id uuid, metadata jsonb);
create table public.personas(id uuid primary key default gen_random_uuid(), slug text unique not null, access_tier text not null default 'free');
grant usage on schema nilaza_private, auth to authenticated;
grant execute on function auth.uid() to authenticated;
`;

const hours = (n) => new Date(Date.now() + n * 3600_000).toISOString();

test("PGlite: drafts, rights, schedule rules, overlap, early end, cancel, max days, app reader", async (t) => {
  const PGlite = await loadPglite();
  if (!PGlite) { t.skip("PGlite not installed; set NILAZA_PGLITE_MODULE to @electric-sql/pglite/dist/index.js"); return; }
  const owner = randomUUID(), editor = randomUUID(), viewer = randomUUID();
  const db = await PGlite.create();
  try {
    await db.exec(baseSchema);
    await db.query("insert into auth.users values ($1,'owner@example.test'),($2,'editor@example.test'),($3,'viewer@example.test')", [owner, editor, viewer]);
    await db.query("insert into nilaza_private.test_capabilities values ($1,'ai.manage'),($1,'ai.read'),($2,'ai.read'),($2,'content.draft'),($3,'ai.read')", [owner, editor, viewer]);
    await db.query("insert into public.personas(slug, access_tier) values ('marcus-aurelius','premium-preview'),('sun-tzu','premium-preview'),('i-ching','premium'),('plain-guide','free')");
    await db.exec(migration);

    const asUser = (actor, sql, params = []) => db.transaction(async (tx) => {
      await tx.exec("set local role authenticated");
      await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [actor]);
      return (await tx.query(sql, params)).rows;
    });
    const asAnon = (sql) => db.transaction(async (tx) => {
      await tx.exec("set local role anon");
      return (await tx.query(sql)).rows;
    });
    const save = (actor, input) => asUser(actor, "select public.save_access_event($1::jsonb) as r", [JSON.stringify(input)]).then((rows) => rows[0].r);
    const invalid = (promise, code) => assert.rejects(promise, (error) => error.code === "22023" && (!code || new RegExp(code).test(`${error.message} ${error.detail ?? ""}`)));

    // Nothing running: the app gets null. Anonymous users cannot reach Admin.
    assert.equal((await asAnon("select public.get_current_access_event() as c"))[0].c, null);
    await assert.rejects(asAnon("select public.get_access_events()"), (error) => error.code === "42501");
    await assert.rejects(asAnon("select public.save_access_event('{}'::jsonb)"), (error) => error.code === "42501");
    const first = (await asUser(viewer, "select public.get_access_events() as r"))[0].r;
    assert.equal(first.maxDays, 14);
    assert.deepEqual(first.events, []);
    // A viewer (ai.read only) cannot write.
    await assert.rejects(save(viewer, { name: "Không được", personaSlugs: [] }), (error) => error.code === "42501");

    // Validation: shape, name, slugs that exist, length, bonus range.
    await invalid(save(editor, { name: "ab" }), "name_length");
    await invalid(save(editor, { name: "Tuần thử", colour: "red" }), "unknown_field");
    await invalid(save(editor, { name: "Tuần thử", personaSlugs: ["no-such-guide"] }), "unknown_persona");
    await invalid(save(editor, { name: "Tuần thử", personaSlugs: ["marcus-aurelius", "marcus-aurelius"] }), "duplicate_slug");
    await invalid(save(editor, { name: "Tuần thử", personaSlugs: ["Bad Slug"] }), "bad_slug");
    await invalid(save(editor, { name: "Tuần thử", premiumBonusNil: 101 }), "bonus_range");
    await invalid(save(editor, { name: "Tuần thử", premiumBonusNil: 1.5 }), "bonus_range");
    await invalid(save(editor, { name: "Tuần thử", startsAt: hours(2), endsAt: hours(1) }), "end_before_start");
    await invalid(save(editor, { name: "Tuần thử", startsAt: hours(1), endsAt: hours(1 + 15 * 24) }), "too_long");
    await invalid(save(editor, { name: "Tuần thử", startsAt: "not a time" }), "bad_time");

    // Editors may save drafts, even incomplete ones, but never schedule.
    const draftA = await save(editor, { name: "Tuần cuối năm", personaSlugs: ["marcus-aurelius", "sun-tzu"], premiumBonusNil: 30 });
    assert.equal(draftA.status, "draft");
    assert.equal(draftA.state, "draft");
    assert.equal(draftA.premiumBonusNil, 30);
    await assert.rejects(asUser(editor, "select public.schedule_access_event($1)", [draftA.id]), (error) => error.code === "42501");
    // Schedule needs every field; the error lists what is missing.
    await invalid(asUser(owner, "select public.schedule_access_event($1)", [draftA.id]), "times_required");

    // Editing a draft keeps the id and audits the change.
    const draftB = await save(editor, { id: draftA.id, name: "Tuần cuối năm", personaSlugs: ["marcus-aurelius", "sun-tzu"],
      premiumBonusNil: 30, startsAt: hours(1), endsAt: hours(1 + 7 * 24) });
    assert.equal(draftB.id, draftA.id);
    await invalid(asUser(owner, "select public.schedule_access_event($1, $2)", [draftA.id, "x".repeat(501)]), "note_length");

    // Owner schedules; the length limit follows the setting.
    const scheduled = (await asUser(owner, "select public.schedule_access_event($1, 'Owner duyệt') as r", [draftA.id]))[0].r;
    assert.equal(scheduled.status, "scheduled");
    assert.equal(scheduled.state, "upcoming");
    assert.equal(scheduled.scheduledBy, owner);
    await invalid(asUser(owner, "select public.schedule_access_event($1)", [draftA.id]), undefined); // not a draft any more
    // An editor cannot edit a scheduled event; the Owner can.
    await assert.rejects(save(editor, { id: draftA.id, name: "Đổi tên", personaSlugs: ["marcus-aurelius"], startsAt: hours(1), endsAt: hours(2) }), (error) => error.code === "42501");

    // Overlap: a second event touching the same time is refused, at draft-edit and at schedule time.
    const draftC = await save(editor, { name: "Chồng lịch", personaSlugs: ["i-ching"], startsAt: hours(24), endsAt: hours(48) });
    await invalid(asUser(owner, "select public.schedule_access_event($1)", [draftC.id]), "access_event_overlap");
    const draftD = await save(editor, { name: "Sau sự kiện", personaSlugs: ["i-ching"], startsAt: hours(1 + 7 * 24), endsAt: hours(2 + 7 * 24) });
    assert.equal((await asUser(owner, "select public.schedule_access_event($1) as r", [draftD.id]))[0].r.state, "upcoming");

    // Only an upcoming scheduled event can be cancelled; only a running one ends early.
    await invalid(asUser(owner, "select public.end_access_event_early($1, 'Không đang chạy')", [scheduled.id]), "access_event_not_running");
    await invalid(asUser(owner, "select public.cancel_access_event($1, 'ngắn')", [draftD.id]), "reason_length");
    const cancelled = (await asUser(owner, "select public.cancel_access_event($1, 'Hủy vì đổi kế hoạch') as r", [draftD.id]))[0].r;
    assert.equal(cancelled.state, "cancelled");
    // A cancelled slot is free again.
    const draftE = await save(editor, { name: "Thay thế", personaSlugs: ["i-ching"], startsAt: hours(1 + 7 * 24), endsAt: hours(2 + 7 * 24) });
    assert.equal((await asUser(owner, "select public.schedule_access_event($1) as r", [draftE.id]))[0].r.state, "upcoming");

    // Drafts only can be deleted.
    const trash = await save(editor, { name: "Nháp bỏ" });
    assert.equal((await asUser(editor, "select public.delete_access_event_draft($1) as r", [trash.id]))[0].r.deleted, true);
    await invalid(asUser(editor, "select public.delete_access_event_draft($1)", [scheduled.id]), "access_event_not_draft");

    // A running event: the app reader returns end time and slugs, no Nil number, no name; early end closes it.
    await db.query("update public.access_events set starts_at = now() - interval '1 hour', ends_at = now() + interval '5 days' where id = $1", [scheduled.id]);
    const current = (await asAnon("select public.get_current_access_event() as c"))[0].c;
    assert.deepEqual(Object.keys(current).sort(), ["endsAt", "personaSlugs"]);
    assert.deepEqual(current.personaSlugs, ["marcus-aurelius", "sun-tzu"]);
    assert.equal((await asUser(viewer, "select public.get_access_events() as r"))[0].r.events.find((e) => e.id === scheduled.id).state, "running");
    await assert.rejects(asUser(editor, "select public.end_access_event_early($1, 'Muốn kết thúc sớm')", [scheduled.id]), (error) => error.code === "42501");
    const ended = (await asUser(owner, "select public.end_access_event_early($1, 'Kết thúc sớm theo Owner') as r", [scheduled.id]))[0].r;
    assert.equal(ended.state, "ended_early");
    assert.ok(ended.originalEndsAt, "the planned end is kept");
    assert.equal((await asAnon("select public.get_current_access_event() as c"))[0].c, null);

    // Max days is Owner only, 1..30, with a reason; a shorter limit applies to the next schedule.
    await assert.rejects(asUser(editor, "select public.set_access_event_max_days(7, 'Ngắn hơn cho an toàn')"), (error) => error.code === "42501");
    await invalid(asUser(owner, "select public.set_access_event_max_days(31, 'Quá giới hạn cứng')"), "max_days_or_reason");
    assert.equal((await asUser(owner, "select public.set_access_event_max_days(3, 'Rút ngắn cho đợt thử') as r"))[0].r.maxDays, 3);
    await invalid(save(editor, { name: "Tuần dài", startsAt: hours(5000), endsAt: hours(5000 + 4 * 24) }), "too_long");

    // Everything is audited.
    const actions = (await db.query("select distinct action from public.admin_audit_logs order by action")).rows.map((row) => row.action);
    for (const action of ["access_event.draft", "access_event.update", "access_event.schedule", "access_event.cancel", "access_event.end_early",
      "access_event.delete_draft", "access_event.max_days"]) assert.ok(actions.includes(action), action);
  } finally {
    await db.close();
  }
});
