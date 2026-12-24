// Lô 2.1: AI Council claims its allowance atomically before any model work, and refunds a turn with no usable answer.
// No remote imports, so it runs where deno.land is unreachable: npx --yes deno@2 test --no-lock supabase/functions/ai-council
import { claimDailyAttemptDetailed, type DailyAttemptClaimArgs } from "../_shared/daily-attempts.ts";
import {
  claimCouncilTurn,
  COUNCIL_DAILY_REFUND_CAP,
  COUNCIL_EVENTS,
  councilClaimLimits,
  councilTurnNeedsRefund,
  councilUsageSummary,
  type CouncilQuotaDeps
} from "./quota.ts";

function assertEquals(actual: unknown, expected: unknown, label = "") {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`${label} expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
}

type Row = { user_id: string; event_name: string; metadata: Record<string, unknown>; created_at: string };

const NOW = new Date("2026-12-18T03:00:00.000Z");
const TODAY = "2026-12-18T01:00:00.000Z";
const YESTERDAY = "2026-12-17T10:00:00.000Z"; // before 00:00 in Vietnam (2026-12-17T17:00Z)
const LIMITS = { dailyCouncils: 1, followUpsPerCouncil: 4 };

/**
 * In-memory usage_events plus a stand-in for public.nilaza_claim_daily_attempt: claims for one (user, event) run one
 * after another like pg_advisory_xact_lock, and each claim yields a macrotask between its count and its insert, so a
 * burst without the lock would really race. modelCalls counts the requests that reached "model work".
 */
function fakeCouncilDb(seed: Row[] = []) {
  const rows: Row[] = [...seed];
  const queues = new Map<string, Promise<void>>();
  const tick = () => new Promise<void>((resolve) => setTimeout(resolve, 0));
  let rpcDown = false;
  let releaseDown = false;

  async function rpcBody(args: DailyAttemptClaimArgs) {
    const attempts = rows.filter((row) => row.user_id === args.p_user_id && row.event_name === args.p_event_name && row.created_at >= args.p_day_start).length;
    await tick();
    if (attempts >= args.p_limit) return { status: "limit_reached", reason: "attempts", limit: args.p_limit, remaining: 0 };
    rows.push({ user_id: args.p_user_id, event_name: args.p_event_name, metadata: { attemptNumber: attempts + 1, limit: args.p_limit }, created_at: TODAY });
    return { status: "allowed", attemptNumber: attempts + 1, limit: args.p_limit, remaining: args.p_limit - attempts - 1 };
  }
  async function rpc(args: DailyAttemptClaimArgs): Promise<unknown> {
    if (rpcDown) throw new Error("rpc down");
    const key = `${args.p_user_id}:${args.p_event_name}`;
    const previous = queues.get(key) ?? Promise.resolve();
    let done!: () => void;
    const current = new Promise<void>((resolve) => { done = resolve; });
    queues.set(key, previous.then(() => current));
    await previous;
    try { return await rpcBody(args); } finally { done(); }
  }
  const deps = (userId = "u1"): CouncilQuotaDeps => ({
    readToday: async () => {
      await tick();
      return rows.filter((row) => row.user_id === userId && row.created_at >= "2026-12-17T17:00:00.000Z"
        && (row.event_name === COUNCIL_EVENTS.generated || row.event_name === COUNCIL_EVENTS.released));
    },
    claim: (eventName, limit) => claimDailyAttemptDetailed(null, { userId, eventName, feature: "ai_council", limit, now: NOW }, { rpc }),
    release: async (scope, reason) => {
      await tick();
      if (releaseDown) throw new Error("insert failed");
      rows.push({ user_id: userId, event_name: COUNCIL_EVENTS.released, metadata: { scope, reason }, created_at: TODAY });
    }
  });
  const count = (event: string, userId = "u1") => rows.filter((row) => row.user_id === userId && row.event_name === event).length;
  return {
    rows, deps, count,
    setRpcDown: (value: boolean) => { rpcDown = value; },
    setReleaseDown: (value: boolean) => { releaseDown = value; }
  };
}

/** One request through the quota: returns the claim status, and "model" when it would reach the model. */
async function request(db: ReturnType<typeof fakeCouncilDb>, isOpening: boolean, outcome: "ok" | "fail" = "ok") {
  const claim = await claimCouncilTurn(isOpening, LIMITS, db.deps());
  if (claim.status !== "allowed") return claim.status === "limit_reached" ? claim.reason : claim.status;
  if (outcome === "fail") await claim.release("model_unavailable");
  return "model";
}

Deno.test("two simultaneous openings: exactly one reaches the model, the other gets daily_council_limit", async () => {
  const db = fakeCouncilDb();
  const results = await Promise.all([request(db, true), request(db, true)]);
  assertEquals(results.filter((r) => r === "model").length, 1, "model calls");
  assertEquals(results.filter((r) => r === "daily_council_limit").length, 1, "refusals");
  assertEquals(db.count(COUNCIL_EVENTS.openingClaim), 1, "opening claims");
  assertEquals(db.count(COUNCIL_EVENTS.turnClaim), 1, "turn claims");
});

Deno.test("a burst of ten follow-ups: never more than the day's five turns reach the model", async () => {
  const db = fakeCouncilDb();
  assertEquals(await request(db, true), "model");
  const results = await Promise.all(Array.from({ length: 10 }, () => request(db, false)));
  assertEquals(results.filter((r) => r === "model").length, 4, "follow-ups allowed");
  assertEquals(results.filter((r) => r === "daily_followup_limit").length, 6, "follow-ups refused");
  assertEquals(db.count(COUNCIL_EVENTS.turnClaim), 5, "turn claims");
});

Deno.test("two simultaneous follow-ups with one turn left: only one passes", async () => {
  const db = fakeCouncilDb();
  assertEquals(await request(db, true), "model");
  for (let i = 0; i < 3; i += 1) assertEquals(await request(db, false), "model");
  const results = await Promise.all([request(db, false), request(db, false)]);
  assertEquals(results.sort(), ["daily_followup_limit", "model"]);
});

Deno.test("an AI failure gives the turn back: the person can open the council again", async () => {
  const db = fakeCouncilDb();
  assertEquals(await request(db, true, "fail"), "model");
  assertEquals(db.count(COUNCIL_EVENTS.released), 2, "turn and opening released");
  assertEquals(await request(db, true), "model", "retry after the refund");
  assertEquals(await request(db, true), "daily_council_limit", "the delivered council still counts");
});

Deno.test("refunds stop at the daily cap so failures cannot become unlimited model calls", async () => {
  const db = fakeCouncilDb();
  let modelCalls = 0;
  for (let i = 0; i < 10; i += 1) {
    const result = await request(db, true, "fail");
    if (result === "model") modelCalls += 1;
  }
  assertEquals(modelCalls, 1 + COUNCIL_DAILY_REFUND_CAP, "1 council + capped refunds");
});

Deno.test("release runs once per claim even if called twice", async () => {
  const db = fakeCouncilDb();
  const claim = await claimCouncilTurn(false, LIMITS, db.deps());
  if (claim.status !== "allowed") throw new Error("expected allowed");
  await claim.release("model_unavailable");
  await claim.release("error");
  assertEquals(db.count(COUNCIL_EVENTS.released), 1);
});

Deno.test("an opening refused by the turn counter gives its opening claim back and answers daily_followup_limit", async () => {
  // Five follow-ups today on a council opened yesterday (no opening today).
  const db = fakeCouncilDb();
  for (let i = 0; i < 5; i += 1) assertEquals(await request(db, false), "model");
  assertEquals(await request(db, true), "daily_followup_limit");
  assertEquals(db.rows.filter((row) => row.event_name === COUNCIL_EVENTS.released).map((row) => row.metadata), [{ scope: "opening", reason: "turn_limit" }]);
});

Deno.test("claim RPC unavailable: the call is refused (no model), and a claimed opening is given back", async () => {
  const db = fakeCouncilDb();
  db.setRpcDown(true);
  assertEquals(await request(db, true), "unavailable");
  db.setRpcDown(false);
  // Turn counter down after the opening claim succeeded.
  const deps = db.deps();
  let calls = 0;
  const flaky: CouncilQuotaDeps = { ...deps, claim: (event, limit) => (calls += 1) === 1 ? deps.claim(event, limit) : Promise.resolve("unavailable") };
  assertEquals((await claimCouncilTurn(true, LIMITS, flaky)).status, "unavailable");
  assertEquals(db.rows.filter((row) => row.event_name === COUNCIL_EVENTS.released).map((row) => row.metadata), [{ scope: "opening", reason: "usage_unavailable" }]);
});

Deno.test("usage read failure refuses before any claim", async () => {
  const db = fakeCouncilDb();
  const deps = { ...db.deps(), readToday: async () => null };
  assertEquals((await claimCouncilTurn(true, LIMITS, deps)).status, "unavailable");
  assertEquals(db.rows.length, 0);
});

Deno.test("a failed release insert keeps the claim counted (fails closed) and does not throw", async () => {
  const db = fakeCouncilDb();
  db.setReleaseDown(true);
  assertEquals(await request(db, true, "fail"), "model");
  db.setReleaseDown(false);
  assertEquals(await request(db, true), "daily_council_limit");
});

Deno.test("day of deployment: today's rows from the previous build still count", async () => {
  const legacy = (opening: boolean | undefined, createdAt = TODAY): Row => ({
    user_id: "u1", event_name: COUNCIL_EVENTS.generated, metadata: opening === undefined ? {} : { opening }, created_at: createdAt
  });
  // Previous build: an opening this morning (and one yesterday, which no longer counts).
  const db = fakeCouncilDb([legacy(true), legacy(true, YESTERDAY)]);
  assertEquals(await request(db, true), "daily_council_limit");
  for (let i = 0; i < 4; i += 1) assertEquals(await request(db, false), "model");
  assertEquals(await request(db, false), "daily_followup_limit");
  // Rows written by this build carry quotaClaim and are not counted twice.
  assertEquals(councilUsageSummary([{ event_name: COUNCIL_EVENTS.generated, metadata: { opening: true, quotaClaim: true } }]).legacyTurns, 0);
});

Deno.test("Admin limits keep their meaning: openings = councils per day, turns = councils x (1 + follow-ups)", () => {
  const none = councilUsageSummary([]);
  assertEquals(councilClaimLimits({ dailyCouncils: 1, followUpsPerCouncil: 4 }, none), { opening: 1, turn: 5 });
  assertEquals(councilClaimLimits({ dailyCouncils: 3, followUpsPerCouncil: 0 }, none), { opening: 3, turn: 3 });
  assertEquals(councilClaimLimits({ dailyCouncils: 100, followUpsPerCouncil: 10 }, none), { opening: 100, turn: 1100 });
  // Forged or repeated release rows never raise a limit by more than the cap; legacy rows never go below zero.
  const forged = Array.from({ length: 50 }, () => ({ event_name: COUNCIL_EVENTS.released, metadata: { scope: "turn" } }));
  assertEquals(councilClaimLimits(LIMITS, councilUsageSummary(forged)).turn, 5 + COUNCIL_DAILY_REFUND_CAP);
  const many = Array.from({ length: 9 }, () => ({ event_name: COUNCIL_EVENTS.generated, metadata: { opening: false } }));
  assertEquals(councilClaimLimits(LIMITS, councilUsageSummary(many)), { opening: 1, turn: 0 });
});

Deno.test("refund rule: canned fallback or unreadable output is refunded, a parsed model answer is not", () => {
  assertEquals(councilTurnNeedsRefund({ provider: "local_fallback" }, true), true);
  assertEquals(councilTurnNeedsRefund({ provider: "openrouter" }, false), true);
  assertEquals(councilTurnNeedsRefund({ provider: "openrouter" }, true), false);
});

Deno.test("an allowed claim reports what is left today (opening: turns and councils; follow-up: turns only)", async () => {
  const db = fakeCouncilDb();
  const opening = await claimCouncilTurn(true, LIMITS, db.deps());
  if (opening.status !== "allowed") throw new Error("expected allowed");
  assertEquals(opening.quota, { turnsLeftToday: 4, councilsLeftToday: 0 }, "after the opening");
  const followUp = await claimCouncilTurn(false, LIMITS, db.deps());
  if (followUp.status !== "allowed") throw new Error("expected allowed");
  assertEquals(followUp.quota, { turnsLeftToday: 3 }, "after one follow-up");
  assertEquals("councilsLeftToday" in (followUp.quota ?? {}), false, "no council count on a follow-up");
});

Deno.test("the last turn of the day reports zero left", async () => {
  const db = fakeCouncilDb();
  assertEquals(await request(db, true), "model");
  for (let i = 0; i < 3; i += 1) assertEquals(await request(db, false), "model");
  const last = await claimCouncilTurn(false, LIMITS, db.deps());
  if (last.status !== "allowed") throw new Error("expected allowed");
  assertEquals(last.quota, { turnsLeftToday: 0 });
});

Deno.test("a claim that reports no count gives no quota (the app then shows no number)", async () => {
  const db = fakeCouncilDb();
  const plain: CouncilQuotaDeps = { ...db.deps(), claim: async () => "allowed" };
  const claim = await claimCouncilTurn(true, LIMITS, plain);
  if (claim.status !== "allowed") throw new Error("expected allowed");
  assertEquals("quota" in claim, false, "quota key absent");
});
