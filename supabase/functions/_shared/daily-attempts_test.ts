import { assert, assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { claimDailyAttempt, claimDailyAttemptDetailed, claimDeliveredAttempt, type DailyAttemptClaimArgs } from "./daily-attempts.ts";

// In-memory stand-in for public.nilaza_claim_daily_attempt. With `lock` (the default) claims for the same
// (user, event) run one after another, like pg_advisory_xact_lock; without it they interleave. Every claim yields a
// macrotask between its count and its insert, so an unlocked burst really races.
type Row = { user_id: string; event_name: string; feature: string; metadata: Record<string, unknown>; created_at: string };

function fakeClaimDb(nowIso: string, options: { lock?: boolean; rows?: Row[] } = {}) {
  const rows: Row[] = options.rows ?? [];
  const calls: DailyAttemptClaimArgs[] = [];
  const queues = new Map<string, Promise<void>>();
  const yieldMacrotask = () => new Promise<void>((resolve) => setTimeout(resolve, 0));
  const count = (args: DailyAttemptClaimArgs, event: string) =>
    rows.filter((row) => row.user_id === args.p_user_id && row.event_name === event && row.created_at >= args.p_day_start).length;

  async function body(args: DailyAttemptClaimArgs) {
    if (args.p_delivered_event !== undefined && count(args, args.p_delivered_event) >= (args.p_delivered_limit ?? 0)) {
      return { status: "limit_reached", reason: "delivered" };
    }
    const attempts = count(args, args.p_event_name);
    await yieldMacrotask();
    if (attempts >= args.p_limit) return { status: "limit_reached", reason: "attempts", limit: args.p_limit, remaining: 0 };
    rows.push({
      user_id: args.p_user_id, event_name: args.p_event_name, feature: args.p_feature,
      metadata: { attemptNumber: attempts + 1, limit: args.p_limit }, created_at: nowIso
    });
    return { status: "allowed", attemptNumber: attempts + 1, limit: args.p_limit, remaining: args.p_limit - attempts - 1 };
  }

  async function rpc(args: DailyAttemptClaimArgs): Promise<unknown> {
    calls.push(args);
    if (options.lock === false) return await body(args);
    const key = `${args.p_user_id}:${args.p_event_name}`;
    const previous = queues.get(key) ?? Promise.resolve();
    let release!: () => void;
    const current = new Promise<void>((resolve) => { release = resolve; });
    queues.set(key, previous.then(() => current));
    await previous;
    try {
      return await body(args);
    } finally {
      release();
    }
  }
  return { rows, calls, rpc };
}

const NOW = "2026-11-10T03:00:00.000Z";
const DAY_START = "2026-11-09T17:00:00.000Z"; // 00:00 in Vietnam (UTC+7)
const input = { userId: "u1", eventName: "daily_insight_attempted", feature: "daily_insight", limit: 3, now: new Date(NOW) };
const seeded = (n: number, event = input.eventName, createdAt = "2026-11-10T01:00:00.000Z"): Row[] =>
  Array.from({ length: n }, (_, index) => ({ user_id: "u1", event_name: event, feature: "daily_insight", metadata: { attemptNumber: index + 1, limit: 3 }, created_at: createdAt }));

Deno.test("under the limit records one attempt with today's metadata and passes the Vietnam day start", async () => {
  const db = fakeClaimDb(NOW, { rows: seeded(2) });
  assertEquals(await claimDailyAttempt(null, input, { rpc: db.rpc }), "allowed");
  assertEquals(db.rows.length, 3);
  assertEquals(db.rows[2].metadata, { attemptNumber: 3, limit: 3 });
  assertEquals(db.rows[2].feature, "daily_insight");
  assertEquals(db.calls[0], {
    p_user_id: "u1", p_event_name: "daily_insight_attempted", p_feature: "daily_insight", p_limit: 3, p_day_start: DAY_START
  });
});

Deno.test("at the limit refuses without recording; rows before the day start do not count", async () => {
  const full = fakeClaimDb(NOW, { rows: seeded(3) });
  assertEquals(await claimDailyAttempt(null, input, { rpc: full.rpc }), "limit_reached");
  assertEquals(full.rows.length, 3);
  const yesterday = fakeClaimDb(NOW, { rows: seeded(3, input.eventName, "2026-11-09T16:59:59.000Z") });
  assertEquals(await claimDailyAttempt(null, input, { rpc: yesterday.rpc }), "allowed");
});

Deno.test("a burst of 20 simultaneous claims admits exactly the remaining one (2 used, limit 3)", async () => {
  const db = fakeClaimDb(NOW, { rows: seeded(2) });
  const results = await Promise.all(Array.from({ length: 20 }, () => claimDailyAttempt(null, input, { rpc: db.rpc })));
  assertEquals(results.filter((result) => result === "allowed").length, 1);
  assertEquals(results.filter((result) => result === "limit_reached").length, 19);
  assertEquals(db.rows.length, 3);
  assertEquals(db.rows.map((row) => row.metadata.attemptNumber), [1, 2, 3]);
});

Deno.test("control: the same burst without the lock over-admits (the race the RPC closes)", async () => {
  const db = fakeClaimDb(NOW, { lock: false, rows: seeded(2) });
  const results = await Promise.all(Array.from({ length: 20 }, () => claimDailyAttempt(null, input, { rpc: db.rpc })));
  assert(results.filter((result) => result === "allowed").length > 1, "an unlocked count-then-insert lets several through");
  assert(db.rows.length > 3);
});

Deno.test("Chat and Oracle share persona_message_attempted: 5 in total across both features", async () => {
  const db = fakeClaimDb(NOW);
  const claim = (feature: string) => claimDailyAttempt(null, { userId: "u1", eventName: "persona_message_attempted", feature, limit: 5, now: new Date(NOW) }, { rpc: db.rpc });
  const results = await Promise.all(Array.from({ length: 12 }, (_, index) => claim(index % 2 ? "oracle_router" : "persona_chat")));
  assertEquals(results.filter((result) => result === "allowed").length, 5);
  assertEquals(db.rows.length, 5);
  assert(db.rows.some((row) => row.feature === "persona_chat") && db.rows.some((row) => row.feature === "oracle_router"));
  // Another event of the same account is not blocked by this one.
  assertEquals(await claimDailyAttempt(null, input, { rpc: db.rpc }), "allowed");
});

Deno.test("an RPC error, a throw or an unexpected body refuses the call", async () => {
  const reject = { rpc: () => Promise.reject(new Error("down")) };
  assertEquals(await claimDailyAttempt(null, input, reject), "unavailable");
  for (const body of [null, [], "allowed", {}, { status: "allowed" }, { status: "allowed", attemptNumber: 0, limit: 3, remaining: 2 },
    { status: "limit_reached" }, { status: "limit_reached", reason: "delivered" }, { status: "maybe" }]) {
    assertEquals(await claimDailyAttempt(null, input, { rpc: () => Promise.resolve(body) }), "unavailable", JSON.stringify(body));
  }
});

// The default path: POST to PostgREST with the service key from the function environment.
function fakeFetch(respond: () => Response | Promise<Response>) {
  const requests: Array<{ url: string; init: RequestInit }> = [];
  const fetchFn = ((url: URL | string, init?: RequestInit) => {
    requests.push({ url: String(url), init: init ?? {} });
    return Promise.resolve().then(respond);
  }) as typeof fetch;
  return { requests, fetchFn };
}
const env = (values: Record<string, string>) => ({ get: (name: string) => values[name] });
const goodEnv = env({ SUPABASE_URL: "https://project.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "service-key-synthetic" });
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

Deno.test("fetch path: service-role POST to the claim RPC with the named arguments", async () => {
  const f = fakeFetch(() => json({ status: "allowed", attemptNumber: 1, limit: 3, remaining: 2 }));
  assertEquals(await claimDailyAttempt(null, input, { env: goodEnv, fetch: f.fetchFn }), "allowed");
  assertEquals(f.requests.length, 1);
  const { url, init } = f.requests[0];
  assertEquals(url, "https://project.supabase.co/rest/v1/rpc/nilaza_claim_daily_attempt");
  assertEquals(init.method, "POST");
  assertEquals(init.redirect, "error");
  assert(init.signal instanceof AbortSignal, "timeout signal");
  const headers = init.headers as Record<string, string>;
  assertEquals(headers.Authorization, "Bearer service-key-synthetic");
  assertEquals(headers.apikey, "service-key-synthetic");
  assertEquals(headers["Content-Type"], "application/json");
  assertEquals(JSON.parse(String(init.body)), {
    p_user_id: "u1", p_event_name: "daily_insight_attempted", p_feature: "daily_insight", p_limit: 3, p_day_start: DAY_START
  });
  const limited = fakeFetch(() => json({ status: "limit_reached", reason: "attempts", limit: 3, remaining: 0 }));
  assertEquals(await claimDailyAttempt(null, input, { env: goodEnv, fetch: limited.fetchFn }), "limit_reached");
});

Deno.test("fetch path fails closed: 404 (SQL not applied), 500, network error, malformed body, missing or unsafe env", async () => {
  for (const respond of [
    () => json({ code: "PGRST202", message: "Could not find the function" }, 404),
    () => json({ code: "22023", message: "invalid_daily_attempt_claim" }, 400),
    () => json({}, 500),
    () => { throw new TypeError("network"); },
    () => new Response("not json", { status: 200 }),
    () => json([{ status: "allowed" }])
  ]) {
    const f = fakeFetch(respond);
    assertEquals(await claimDailyAttempt(null, input, { env: goodEnv, fetch: f.fetchFn }), "unavailable");
    assertEquals(f.requests.length, 1);
  }
  for (const values of [
    {},
    { SUPABASE_URL: "https://project.supabase.co" },
    { SUPABASE_SERVICE_ROLE_KEY: "service-key-synthetic" },
    { SUPABASE_URL: "http://project.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "k" },
    { SUPABASE_URL: "https://project.supabase.co/rest", SUPABASE_SERVICE_ROLE_KEY: "k" },
    { SUPABASE_URL: "not a url", SUPABASE_SERVICE_ROLE_KEY: "k" }
  ]) {
    const f = fakeFetch(() => json({ status: "allowed", attemptNumber: 1, limit: 3, remaining: 2 }));
    assertEquals(await claimDailyAttempt(null, input, { env: env(values), fetch: f.fetchFn }), "unavailable", JSON.stringify(values));
    assertEquals(f.requests.length, 0, "no request without a safe base URL and key");
  }
  const delivered = fakeFetch(() => { throw new TypeError("network"); });
  assertEquals(await claimDeliveredAttempt(null, deliveredInput, { env: goodEnv, fetch: delivered.fetchFn }), { result: "unavailable" });
});

// claimDeliveredAttempt: the delivered pair travels with the same atomic claim.
const deliveredInput = {
  userId: "u1", feature: "numerology_private_message", deliveredEvent: "numerology_message_generated",
  attemptEvent: "numerology_message_attempted", deliveredLimit: 1, attemptLimit: 3, now: new Date(NOW)
};

Deno.test("claimDeliveredAttempt passes the delivered pair and returns a reason only when refused", async () => {
  const db = fakeClaimDb(NOW);
  const first = await claimDeliveredAttempt(null, deliveredInput, { rpc: db.rpc });
  assertEquals(first, { result: "allowed" });
  assertEquals(Object.keys(first), ["result"]);
  assertEquals(db.calls[0], {
    p_user_id: "u1", p_event_name: "numerology_message_attempted", p_feature: "numerology_private_message", p_limit: 3,
    p_day_start: DAY_START, p_delivered_event: "numerology_message_generated", p_delivered_limit: 1
  });
  assertEquals(await claimDeliveredAttempt(null, deliveredInput, { rpc: db.rpc }), { result: "allowed" });
  assertEquals(await claimDeliveredAttempt(null, deliveredInput, { rpc: db.rpc }), { result: "allowed" });
  assertEquals(await claimDeliveredAttempt(null, deliveredInput, { rpc: db.rpc }), { result: "limit_reached", reason: "attempts" });
  assertEquals(db.rows.length, 3);
});

Deno.test("claimDeliveredAttempt: a delivered message today refuses first; yesterday's does not count", async () => {
  const today = fakeClaimDb(NOW, { rows: seeded(1, "numerology_message_generated") });
  assertEquals(await claimDeliveredAttempt(null, deliveredInput, { rpc: today.rpc }), { result: "limit_reached", reason: "delivered" });
  assertEquals(today.rows.length, 1, "no attempt written");
  const yesterday = fakeClaimDb(NOW, { rows: seeded(1, "numerology_message_generated", "2026-11-09T16:59:00.000Z") });
  assertEquals(await claimDeliveredAttempt(null, deliveredInput, { rpc: yesterday.rpc }), { result: "allowed" });
  const burst = fakeClaimDb(NOW);
  const results = await Promise.all(Array.from({ length: 10 }, () => claimDeliveredAttempt(null, deliveredInput, { rpc: burst.rpc })));
  assertEquals(results.filter((r) => r.result === "allowed").length, 3);
  assertEquals(burst.rows.length, 3);
  assertEquals(await claimDeliveredAttempt(null, deliveredInput, { rpc: () => Promise.resolve({ status: "nope" }) }), { result: "unavailable" });
});

Deno.test("claimDailyAttemptDetailed passes on the remaining count the RPC reports", async () => {
  const db = fakeClaimDb(NOW);
  const first = await claimDailyAttemptDetailed(null, { ...input, limit: 3 }, { rpc: db.rpc });
  assertEquals(first, { result: "allowed", remaining: 2, limit: 3 });
  await claimDailyAttemptDetailed(null, { ...input, limit: 3 }, { rpc: db.rpc });
  const third = await claimDailyAttemptDetailed(null, { ...input, limit: 3 }, { rpc: db.rpc });
  assertEquals(third, { result: "allowed", remaining: 0, limit: 3 });
  assertEquals(await claimDailyAttemptDetailed(null, { ...input, limit: 3 }, { rpc: db.rpc }), { result: "limit_reached" });
});
