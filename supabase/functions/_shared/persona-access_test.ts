// Guide access (Owner 06/12): tier looked up by slug on the server, effective access = plan OR a running event.
import { assert, assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { CRISIS_WINDOW_MS, parseAccessEventRow } from "./access-events.ts";
import { bundledPersonaTier, hadRecentSafetyReply, personaAccess, personaAccessOpen, personaCrisisWindow, personaKeys, personaTiers, readPersonaTierFromDatabase } from "./persona-access.ts";

const env = { get: (name: string) => ({ SUPABASE_URL: "https://example.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "service-test" } as Record<string, string>)[name] };
const json = (body: unknown, status = 200) => () => Promise.resolve(new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }));
const event = parseAccessEventRow({ starts_at: "2026-12-21T01:00:00Z", ends_at: "2026-12-28T01:00:00Z", persona_slugs: ["marcus-aurelius", "sun-tzu"] })!;
const inside = Date.parse("2026-12-22T00:00:00Z");
const tiers = (entries: Array<[string, "free" | "premium"]>) => new Map(entries);

Deno.test("bundled content: the five Xem thử guides are Premium, the rest free (Kinh Pháp Cú is free since 12/2026), unknown free", () => {
  for (const slug of ["marcus-aurelius", "sun-tzu", "i-ching", "stoic-journal", "harmony-guide"]) assertEquals(bundledPersonaTier(slug), "premium", slug);
  for (const slug of ["aristotle", "confucius", "laozi", "dhammapada", "communication-mentor", "calm-living-mentor", "strategic-thinker", "never-heard-of"]) assertEquals(bundledPersonaTier(slug), "free", slug);
});

Deno.test("keys: slug and id without prefix, both checked; junk dropped", () => {
  assertEquals(personaKeys({ id: "figure-aristotle", slug: "aristotle" }), ["aristotle"]);
  assertEquals(personaKeys({ id: "figure-marcus-aurelius", slug: "aristotle" }).sort(), ["aristotle", "marcus-aurelius"], "a mismatched id cannot hide a Premium guide");
  assertEquals(personaKeys({ id: 7, slug: "Bad Slug" }), []);
  assertEquals(personaKeys(undefined), []);
});

Deno.test("tier: the database wins over the bundled content, failures fall back to it", async () => {
  assertEquals(await readPersonaTierFromDatabase("i-ching", { env, fetch: json([{ access_tier: "free" }]) as unknown as typeof fetch }), "free");
  assertEquals(await readPersonaTierFromDatabase("aristotle", { env, fetch: json([{ access_tier: "premium-preview" }]) as unknown as typeof fetch }), "premium");
  assertEquals(await readPersonaTierFromDatabase("i-ching", { env, fetch: json([]) as unknown as typeof fetch }), null);
  assertEquals(await readPersonaTierFromDatabase("i-ching", { env, fetch: json({}, 500) as unknown as typeof fetch }), null);
  assertEquals(await readPersonaTierFromDatabase("i-ching", { env, fetch: (() => Promise.reject(new Error("down"))) as typeof fetch }), null);
  assertEquals(await readPersonaTierFromDatabase("i-ching", { env: { get: () => undefined }, fetch: json([]) as unknown as typeof fetch }), null);
  const down = { env, fetch: (() => Promise.reject(new Error("down"))) as typeof fetch };
  assertEquals([...(await personaTiers(["i-ching", "aristotle"], down))], [["i-ching", "premium"], ["aristotle", "free"]], "a failed read never turns a Premium guide free");
});

Deno.test("open: not on sale or only free guides need no account lookup", () => {
  assertEquals(personaAccessOpen({ tiers: tiers([["i-ching", "premium"]]), onSale: false }), { status: "allowed", via: "not_on_sale" });
  assertEquals(personaAccessOpen({ tiers: tiers([["aristotle", "free"]]), onSale: true }), { status: "allowed", via: "free" });
  assertEquals(personaAccessOpen({ tiers: tiers([]), onSale: true }), { status: "allowed", via: "free" });
  assertEquals(personaAccessOpen({ tiers: tiers([["i-ching", "premium"]]), onSale: true }), null);
});

Deno.test("effective access: plan OR running event; the plan is counted first; an event never locks anyone out", () => {
  const premiumGuide = tiers([["marcus-aurelius", "premium"]]);
  assertEquals(personaAccess({ tiers: premiumGuide, accountTier: "premium", events: [event], nowMs: inside }), { status: "allowed", via: "plan" });
  assertEquals(personaAccess({ tiers: premiumGuide, accountTier: "free", events: [event], nowMs: inside }), { status: "allowed", via: "event" });
  assertEquals(personaAccess({ tiers: premiumGuide, accountTier: "free", events: [event], nowMs: Date.parse("2026-12-28T01:00:00Z") }), { status: "denied" }, "the end of the event");
  assertEquals(personaAccess({ tiers: premiumGuide, accountTier: "free", events: [], nowMs: inside }), { status: "denied" });
  assertEquals(personaAccess({ tiers: premiumGuide, accountTier: "premium", events: [], nowMs: inside }), { status: "allowed", via: "plan" }, "no event, Premium account unchanged");
  assertEquals(personaAccess({ tiers: tiers([["i-ching", "premium"]]), accountTier: "free", events: [event], nowMs: inside }), { status: "denied" }, "a guide outside the scope stays Premium");
  assertEquals(personaAccess({ tiers: tiers([["marcus-aurelius", "premium"], ["i-ching", "premium"]]), accountTier: "free", events: [event], nowMs: inside }), { status: "denied" }, "every Premium key must be covered");
  assert(true);
});

const afterEnd = Date.parse("2026-12-28T05:00:00Z");
Deno.test("crisis window: only after a recent safety reply and only for the guides of the event that just closed", () => {
  const premiumGuide = tiers([["marcus-aurelius", "premium"]]);
  assertEquals(personaAccess({ tiers: premiumGuide, accountTier: "free", events: [event], nowMs: afterEnd }), { status: "denied" }, "the normal check stays closed");
  assertEquals(personaCrisisWindow({ tiers: premiumGuide, events: [event], nowMs: afterEnd, hadRecentSafetyReply: true }), { status: "allowed", via: "safety_window" });
  assertEquals(personaCrisisWindow({ tiers: premiumGuide, events: [event], nowMs: afterEnd, hadRecentSafetyReply: false }), { status: "denied" }, "no safety reply, no window");
  assertEquals(personaCrisisWindow({ tiers: premiumGuide, events: [event], nowMs: Date.parse("2026-12-29T02:00:00Z"), hadRecentSafetyReply: true }), { status: "denied" }, "after 24h");
  assertEquals(personaCrisisWindow({ tiers: tiers([["i-ching", "premium"]]), events: [event], nowMs: afterEnd, hadRecentSafetyReply: true }), { status: "denied" }, "a guide the event never covered");
  assertEquals(personaCrisisWindow({ tiers: premiumGuide, events: [], nowMs: afterEnd, hadRecentSafetyReply: true }), { status: "denied" }, "no event ended");
});

function fakeSafetyClient(result: { data?: unknown; error?: unknown } | "throw") {
  const calls: Array<[string, ...unknown[]]> = [];
  const chain: any = new Proxy({}, {
    get: (_t, name: string) => (...args: unknown[]) => {
      calls.push([name, ...args]);
      if (name === "limit") return result === "throw" ? Promise.reject(new Error("down")) : Promise.resolve({ data: null, error: null, ...result });
      return chain;
    }
  });
  return { client: { from: (table: string) => { calls.push(["from", table]); return chain; } } as never, calls };
}

Deno.test("safety reply lookup: asks for this account's redirect rows in the window; any failure means no", async () => {
  const hit = fakeSafetyClient({ data: [{ id: "1" }] });
  assertEquals(await hadRecentSafetyReply(hit.client, "user-1", afterEnd), true);
  const names = hit.calls.map((c) => c[0]);
  assert(names.includes("eq") && names.includes("like") && names.includes("gte"));
  assertEquals(hit.calls.find((c) => c[0] === "from")?.[1], "safety_events");
  assertEquals(hit.calls.find((c) => c[0] === "gte")?.[2], new Date(afterEnd - CRISIS_WINDOW_MS).toISOString());
  assertEquals(await hadRecentSafetyReply(fakeSafetyClient({ data: [] }).client, "user-1", afterEnd), false);
  assertEquals(await hadRecentSafetyReply(fakeSafetyClient({ data: [{ id: "1" }], error: { message: "x" } }).client, "user-1", afterEnd), false);
  assertEquals(await hadRecentSafetyReply(fakeSafetyClient("throw").client, "user-1", afterEnd), false);
});

// Lô 2.3 (18/12/2026): only rows the server wrote count. The service-role client is the only one passed in; without it
// the answer is "no", and a row stamped later than now (made up before migration 20261218120000) never counts.
function rowsSafetyClient(rows: Array<{ id: string; user_id: string; feature: string; reason: string; summary: string; created_at: string }>) {
  const query = (filters: Array<(row: (typeof rows)[number]) => boolean>): any => ({
    select: () => query(filters),
    eq: (column: string, value: string) => query([...filters, (row) => (row as Record<string, string>)[column] === value]),
    like: (column: string, pattern: string) => query([...filters, (row) => (row as Record<string, string>)[column].startsWith(pattern.replace(/%$/, ""))]),
    gte: (column: string, value: string) => query([...filters, (row) => Date.parse((row as Record<string, string>)[column]) >= Date.parse(value)]),
    lte: (column: string, value: string) => query([...filters, (row) => Date.parse((row as Record<string, string>)[column]) <= Date.parse(value)]),
    limit: (n: number) => Promise.resolve({ data: rows.filter((row) => filters.every((keep) => keep(row))).slice(0, n), error: null })
  });
  return { from: (table: string) => (table === "safety_events" ? query([]) : query([() => false])) } as never;
}

Deno.test("safety reply lookup: no service client means no window; a future-dated row is not trusted", async () => {
  const row = { id: "1", user_id: "user-1", feature: "chat", reason: "blocked_topic", summary: "persona_chat safety redirect: crisis" };
  assertEquals(await hadRecentSafetyReply(null, "user-1", afterEnd), false, "service key missing: fail closed");
  assertEquals(await hadRecentSafetyReply(rowsSafetyClient([{ ...row, created_at: new Date(afterEnd - 3_600_000).toISOString() }]), "user-1", afterEnd), true, "a server row from an hour ago counts");
  assertEquals(await hadRecentSafetyReply(rowsSafetyClient([{ ...row, created_at: new Date(afterEnd + 3_600_000).toISOString() }]), "user-1", afterEnd), false, "a row stamped in the future never counts");
  assertEquals(await hadRecentSafetyReply(rowsSafetyClient([{ ...row, created_at: "2099-01-01T00:00:00.000Z" }]), "user-1", afterEnd), false, "a far-future row never counts");
  assertEquals(await hadRecentSafetyReply(rowsSafetyClient([{ ...row, user_id: "user-2", created_at: new Date(afterEnd - 60_000).toISOString() }]), "user-1", afterEnd), false, "another account's row never counts");
  assertEquals(await hadRecentSafetyReply(rowsSafetyClient([{ ...row, summary: "ai_council safety redirect: crisis", created_at: new Date(afterEnd - 60_000).toISOString() }]), "user-1", afterEnd), false, "only the persona chat redirect counts");
  const hit = fakeSafetyClient({ data: [{ id: "1" }] });
  await hadRecentSafetyReply(hit.client, "user-1", afterEnd);
  assertEquals(hit.calls.find((c) => c[0] === "lte")?.[2], new Date(afterEnd).toISOString(), "upper bound is now");
});
