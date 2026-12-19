// Lô 2.3 (18/12/2026): only the server writes public.safety_events and public.usage_events
// (supabase/migrations/20261218120000_lock_safety_usage_events_writes.sql).
// 1. Migration text: one transaction, the two self-insert policies dropped, client writes revoked, rollback block.
// 2. Source guard: every Edge Function writes these tables with a service-role client, never the caller's JWT client,
//    and the Premium guide crisis window reads safety_events with the service-role client.
// 3. PGlite (runs when @electric-sql/pglite resolves or NILAZA_PGLITE_MODULE names its dist/index.js; otherwise skipped):
//    the MVP policies as they stand today, the forgery that works before, refused after; service_role still writes;
//    a person still reads their own rows; a future-dated row is moved back to now; the file can run twice.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import test from "node:test";

const read = (file) => fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const migrationPath = "supabase/migrations/20261218120000_lock_safety_usage_events_writes.sql";
const migration = read(migrationPath);
const mvpSchema = read("supabase/migrations/202606120001_mvp_schema.sql");

async function loadPglite() {
  const target = process.env.NILAZA_PGLITE_MODULE;
  try { return (await import(target ? pathToFileURL(target).href : "@electric-sql/pglite")).PGlite; } catch { return null; }
}

test("migration text: one transaction, policies dropped, client writes revoked, service role granted, rollback noted", () => {
  const body = migration.replace(/^--.*$/gm, "");
  assert.match(body, /^\s*begin;/m);
  assert.match(body, /commit;\s*$/);
  assert.match(body, /drop policy if exists "users create own usage events" on public\.usage_events;/);
  assert.match(body, /drop policy if exists "users create own safety reports" on public\.safety_events;/);
  assert.match(body, /revoke insert, update, delete on table public\.usage_events, public\.safety_events from public, anon, authenticated;/);
  assert.match(body, /grant select, insert, delete on table public\.usage_events to service_role;/);
  assert.match(body, /grant select, insert, update on table public\.safety_events to service_role;/);
  assert.ok(!/grant[^;]*to[^;]*\b(anon|authenticated)\b/i.test(body), "no grant to a client role");
  assert.ok(!/delete from public\.(usage_events|safety_events)/i.test(body), "no row is deleted");
  assert.ok(!/drop policy[^;]*users read own/i.test(body), "the read-own policies stay");
  assert.match(migration, /Rollback \(do not run unless the Owner asks\):/);
});

// Every insert/update/delete/upsert on the two tables in Edge Function source, with the client it is called on, plus the
// calls of the service-role REST writer insertServerEvent (_shared/server-events.ts, client "insertServerEvent").
function eventWrites() {
  const root = "supabase/functions";
  const files = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(ts|mjs|js)$/.test(entry.name) && !/(_test|\.test)\.(ts|mjs|js)$/.test(entry.name)) files.push(full);
    }
  };
  walk(root);
  const writes = [];
  for (const file of files) {
    const source = read(file);
    const pattern = /(\w+)\??\s*\.\s*from\(\s*["'](usage_events|safety_events)["']\s*\)\s*\.\s*(insert|update|delete|upsert)\b/g;
    for (const match of source.matchAll(pattern)) writes.push({ file, client: match[1], table: match[2], op: match[3] });
    for (const match of source.matchAll(/insertServerEvent\(\s*["'](usage_events|safety_events)["']/g)) {
      writes.push({ file, client: "insertServerEvent", table: match[1], op: "insert" });
    }
  }
  return writes;
}

test("source guard: Edge Functions write usage_events and safety_events only with a service-role client", () => {
  const writes = eventWrites();
  assert.ok(writes.length >= 20, `expected the known writers, found ${writes.length}`);
  const serviceClients = new Set(["serverEvents", "admin", "service", "insertServerEvent"]);
  const offenders = writes.filter((write) => !serviceClients.has(write.client));
  assert.deepEqual(offenders, [], "a function writes events with the caller's client");
  for (const fn of ["ai-persona-chat", "ai-council", "ai-daily-insight", "ai-daily-zodiac-pulse", "ai-numerology-message",
    "ai-numerology-report", "ai-oracle-turn", "ai-astrology-insight", "ai-tarot-reading", "admin-ai-council-config", "share-events"]) {
    assert.ok(writes.some((write) => write.file.includes(`${path.sep}${fn}${path.sep}`)), `${fn} still records its events`);
  }
  const chat = read("supabase/functions/ai-persona-chat/index.ts");
  assert.match(chat, /hadRecentSafetyReply\(serverEvents as never, userId, nowMs\)/, "the crisis window reads with the service role");
  assert.match(chat, /createClient\(supabaseUrl, serviceRoleKey, \{/);
  const access = read("supabase/functions/_shared/persona-access.ts");
  assert.match(access, /if \(!client\) return false;/);
  assert.match(access, /\.lte\("created_at", new Date\(nowMs\)\.toISOString\(\)\)/);
  const writer = read("supabase/functions/_shared/server-events.ts");
  assert.match(writer, /get\("SUPABASE_SERVICE_ROLE_KEY"\)/, "the REST writer uses the service key");
  assert.match(writer, /const TABLES: readonly ServerEventTable\[\] = \["usage_events", "safety_events"\];/, "and only for the two tables");
});

// The two tables exactly as the MVP schema creates them.
const tableDefinition = (name) => {
  const start = mvpSchema.indexOf(`create table if not exists public.${name} (`);
  assert.ok(start >= 0, name);
  return mvpSchema.slice(start, mvpSchema.indexOf("\n);", start) + 3);
};

// Supabase-like base: client roles, auth.uid(), the tables with the MVP policies as they stand after
// 20260902131408_owner_capability_boundary (TO authenticated, is_admin() replaced by false), Supabase's default grants.
const baseSchema = `
create role anon; create role authenticated; create role service_role bypassrls;
create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth to anon, authenticated, service_role;
grant execute on function auth.uid() to anon, authenticated, service_role;
grant usage on schema public to anon, authenticated, service_role;
${tableDefinition("usage_events")}
${tableDefinition("safety_events")}
alter table public.usage_events enable row level security;
alter table public.safety_events enable row level security;
create policy "users create own usage events" on public.usage_events for insert to authenticated with check (user_id = auth.uid() or false);
create policy "users read own usage events" on public.usage_events for select to authenticated using (user_id = auth.uid() or false);
create policy "users create own safety reports" on public.safety_events for insert to authenticated with check (user_id = auth.uid() or false);
create policy "users read own safety reports" on public.safety_events for select to authenticated using (user_id = auth.uid() or false);
create policy "admins review safety events" on public.safety_events for update to authenticated using (false) with check (false);
grant select, insert, update, delete on public.usage_events, public.safety_events to anon, authenticated, service_role;
`;

// Runs one statement as a role inside its own transaction; returns rows or the error.
async function as(db, role, userId, sql, params = []) {
  await db.exec("begin");
  try {
    await db.query(`select set_config('request.jwt.claim.sub', $1, true)`, [userId ?? ""]);
    await db.exec(`set local role ${role}`);
    const result = await db.query(sql, params);
    await db.exec("commit");
    return { rows: result.rows, affected: result.affectedRows ?? 0 };
  } catch (error) {
    await db.exec("rollback");
    return { error };
  }
}

const forgedSafety = `insert into public.safety_events(user_id, feature, reason, summary, status, created_at)
  values ($1, 'chat', 'blocked_topic', 'persona_chat safety redirect: crisis', 'open', $2::timestamptz) returning id`;
const forgedUsage = `insert into public.usage_events(user_id, event_name, feature, metadata, created_at)
  values ($1, 'persona_router_observed', 'persona_chat', '{"ruleLabel":"needs_depth"}'::jsonb, $2::timestamptz) returning id`;
// The query the crisis window runs (persona-access.ts hadRecentSafetyReply), as the service role.
const windowQuery = `select id from public.safety_events where user_id = $1 and feature = 'chat' and reason = 'blocked_topic'
  and summary like 'persona_chat safety redirect:%' and created_at >= now() - interval '24 hours' and created_at <= now() limit 1`;

test("PGlite: client writes refused after the migration; service role writes; own rows still readable", async (t) => {
  const PGlite = await loadPglite();
  if (!PGlite) { t.skip("PGlite not installed; set NILAZA_PGLITE_MODULE to @electric-sql/pglite/dist/index.js"); return; }
  const db = new PGlite();
  await db.exec(baseSchema);
  const alice = randomUUID(), bob = randomUUID();
  await db.query("insert into auth.users(id) values ($1), ($2)", [alice, bob]);

  // Before: the hole. A signed-in person adds a far-future "safety redirect" row and a made-up usage row.
  const before = await as(db, "authenticated", alice, forgedSafety, [alice, "2099-01-01T00:00:00Z"]);
  assert.equal(before.error, undefined, "today a client can forge a safety row");
  assert.equal((await as(db, "authenticated", alice, forgedUsage, [alice, "2099-01-01T00:00:00Z"])).error, undefined);
  assert.ok((await as(db, "authenticated", alice, forgedSafety, [bob, "2026-12-18T00:00:00Z"])).error, "never for another account");

  await db.exec(migration);
  await db.exec(migration); // a second run changes nothing and still passes its own checks

  // After: every client write is refused, on both tables.
  for (const [sql, label] of [[forgedSafety, "safety insert"], [forgedUsage, "usage insert"]]) {
    const result = await as(db, "authenticated", alice, sql, [alice, new Date().toISOString()]);
    assert.match(String(result.error?.message), /permission denied/, `authenticated ${label}`);
    const anon = await as(db, "anon", null, sql, [alice, new Date().toISOString()]);
    assert.match(String(anon.error?.message), /permission denied/, `anon ${label}`);
  }
  for (const sql of ["update public.safety_events set status = 'dismissed'", "delete from public.safety_events",
    "update public.usage_events set metadata = '{}'::jsonb", "delete from public.usage_events"]) {
    assert.match(String((await as(db, "authenticated", alice, sql)).error?.message), /permission denied/, sql);
  }
  assert.match(String((await as(db, "anon", null, "select id from public.usage_events")).error?.message), /permission denied/);

  // The future-dated forged rows were moved back to now: they can no longer hold a window open for years.
  const stamps = await db.query("select count(*)::int as n from public.safety_events where created_at > now()");
  assert.equal(stamps.rows[0].n, 0);
  assert.equal((await db.query("select count(*)::int as n from public.usage_events where created_at > now()")).rows[0].n, 0);

  // The server still writes (persona chat redirect, usage rows, account deletion and the review status update).
  const serverRow = await as(db, "service_role", null, `insert into public.safety_events(user_id, feature, reason, summary, status)
    values ($1, 'chat', 'blocked_topic', 'persona_chat safety redirect: crisis', 'open')`, [bob]);
  assert.equal(serverRow.error, undefined, "service_role inserts safety_events");
  assert.equal((await as(db, "service_role", null, "insert into public.usage_events(user_id, event_name, feature) values ($1, 'persona_message_generated', 'persona_chat')", [bob])).error, undefined);
  assert.equal((await as(db, "service_role", null, "insert into public.usage_events(user_id, event_name, feature) values (null, 'persona_router_observed', 'persona_chat')")).error, undefined,
    "a row without an account id (router observation) is written by the server");
  assert.equal((await as(db, "service_role", null, "update public.safety_events set status = 'reviewed' where user_id = $1", [bob])).error, undefined);
  assert.equal((await as(db, "service_role", null, "delete from public.usage_events where user_id = $1 and event_name = 'persona_message_generated'", [bob])).error, undefined);

  // People still read only their own rows.
  const aliceSees = await as(db, "authenticated", alice, "select user_id from public.safety_events");
  assert.deepEqual(aliceSees.rows.map((row) => row.user_id), [alice]);
  const bobSees = await as(db, "authenticated", bob, "select user_id from public.safety_events");
  assert.deepEqual(bobSees.rows.map((row) => row.user_id), [bob]);

  // The crisis window query (service role) finds the server row for bob. Alice's pre-migration forged row now carries
  // the apply time, so it ages out 24 hours after the migration: turn premiumOnSale on no earlier than that.
  assert.equal((await as(db, "service_role", null, windowQuery, [bob])).rows.length, 1);
  const policies = await db.query("select policyname from pg_policies where schemaname = 'public' and tablename in ('usage_events','safety_events') order by 1");
  assert.deepEqual(policies.rows.map((row) => row.policyname), ["admins review safety events", "users read own safety reports", "users read own usage events"]);
  await db.close();
});
