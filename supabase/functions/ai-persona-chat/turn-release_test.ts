import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import {
  claimWithReturnedTurns, hasNoAiAnswer, PERSONA_DAILY_REFUND_CAP, PERSONA_RELEASED_EVENT, returnedTurnsToday, returnTurn
} from "./turn-release.ts";

type Row = { user_id: string; event_name: string; feature: string; created_at: string; metadata: unknown };

/** The parts of the supabase-js query builder turn-release.ts uses, over an in-memory usage_events table. */
function events(rows: Row[] = [], fail: "read" | "write" | null = null) {
  const now = "2026-12-24T03:00:00.000Z";
  const client = {
    from: () => ({
      select: () => {
        const filters: Array<(row: Row) => boolean> = [];
        const query = {
          eq: (column: keyof Row, value: unknown) => { filters.push((row) => row[column] === value); return query; },
          gte: (_column: string, since: string) => { filters.push((row) => row.created_at >= since); return query; },
          limit: (count: number) => Promise.resolve(fail === "read"
            ? { data: null, error: { message: "down" } }
            : { data: rows.filter((row) => filters.every((keep) => keep(row))).slice(0, count), error: null })
        };
        return query;
      },
      insert: (row: Omit<Row, "created_at">) => {
        if (fail === "write") return Promise.resolve({ error: { message: "down" } });
        rows.push({ ...row, created_at: now });
        return Promise.resolve({ error: null });
      }
    })
  };
  return { client, rows, now: new Date(now) };
}

/** A claim RPC that counts and inserts, like nilaza_claim_daily_attempt. */
function counter(used: number, limit: number) {
  const seen: number[] = [];
  return {
    seen,
    used: () => used,
    claim: (extra: number) => {
      seen.push(extra);
      if (used >= limit + extra) return Promise.resolve("limit_reached" as const);
      used += 1;
      return Promise.resolve("allowed" as const);
    }
  };
}

Deno.test("only the router's canned fallback counts as no answer; safety blocks are left alone", () => {
  assertEquals(hasNoAiAnswer({ provider: "local_fallback", moderationStatus: "fallback" }), true);
  assertEquals(hasNoAiAnswer({ provider: "local_fallback", moderationStatus: "blocked" }), false);
  assertEquals(hasNoAiAnswer({ provider: "openrouter", moderationStatus: "passed" }), false);
});

Deno.test("an ordinary turn never reads the returned rows", async () => {
  const day = counter(0, 5);
  let reads = 0;
  assertEquals(await claimWithReturnedTurns(day.claim, () => { reads += 1; return Promise.resolve(2); }), "allowed");
  assertEquals([reads, day.seen], [0, [0]]);
});

Deno.test("a failed turn is given back, at most twice a day, so retries stay bounded", async () => {
  const store = events();
  const day = counter(0, 5);
  const returned = () => returnedTurnsToday(store.client, "u1", store.now);
  const results: string[] = [];
  const back: boolean[] = [];
  // The model is down all day: every allowed turn fails.
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const result = await claimWithReturnedTurns(day.claim, returned);
    results.push(result);
    if (result === "allowed") back.push(await returnTurn(store.client, "u1", "c", store.now));
  }
  assertEquals(results.filter((result) => result === "allowed").length, 5 + PERSONA_DAILY_REFUND_CAP);
  assertEquals(back, [true, true, false, false, false, false, false]);
  assertEquals(store.rows.length, PERSONA_DAILY_REFUND_CAP);
  assertEquals(store.rows[0].event_name, PERSONA_RELEASED_EVENT);
});

Deno.test("one failure out of five leaves five real answers", async () => {
  const store = events();
  const day = counter(4, 5);
  const returned = () => returnedTurnsToday(store.client, "u1", store.now);
  assertEquals(await claimWithReturnedTurns(day.claim, returned), "allowed");
  assertEquals(await returnTurn(store.client, "u1", null, store.now), true);
  assertEquals(await claimWithReturnedTurns(day.claim, returned), "allowed");
  assertEquals(await claimWithReturnedTurns(day.claim, returned), "limit_reached");
});

Deno.test("yesterday's and other people's returned turns do not count", async () => {
  const row = (user_id: string, created_at: string): Row => ({ user_id, created_at, event_name: PERSONA_RELEASED_EVENT, feature: "persona_chat", metadata: {} });
  // The Vietnam day of 2026-12-24T03:00Z started at 2026-12-23T17:00Z.
  const store = events([row("u1", "2026-12-23T16:59:00.000Z"), row("u2", "2026-12-24T01:00:00.000Z"), row("u1", "2026-12-23T17:01:00.000Z")]);
  assertEquals(await returnedTurnsToday(store.client, "u1", store.now), 1);
});

Deno.test("when the rows cannot be read or written the turn simply stays counted", async () => {
  assertEquals(await returnTurn(null, "u1", null), false);
  assertEquals(await returnTurn(events([], "read").client, "u1", null), false);
  assertEquals(await returnTurn(events([], "write").client, "u1", null), false);
  assertEquals(await claimWithReturnedTurns(counter(5, 5).claim, () => returnedTurnsToday(events([], "read").client, "u1")), "limit_reached");
});
