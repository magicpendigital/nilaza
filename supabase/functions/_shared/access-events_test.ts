// Access events (Owner 06/12): a running event adds access for the guides it names; every failure means "no event".
import { assert, assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { ACCESS_EVENT_CACHE_MS, CRISIS_WINDOW_MS, eventCoversPersonas, eventsRecentlyEndedCover, parseAccessEventRow, readAccessEvents, resetAccessEventCache } from "./access-events.ts";

const env = (values: Record<string, string> = { SUPABASE_URL: "https://example.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "service-test" }) => ({ get: (name: string) => values[name] });
function fakeFetch(respond: () => Response | Promise<Response>) {
  const calls: string[] = [];
  const fn = ((url: URL | string) => { calls.push(String(url)); return Promise.resolve(respond()); }) as typeof fetch;
  return { fn, calls };
}
const rows = (body: unknown, status = 200) => () => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
const row = (over: Record<string, unknown> = {}) => ({ starts_at: "2026-12-21T01:00:00Z", ends_at: "2026-12-28T01:00:00Z", persona_slugs: ["marcus-aurelius", "sun-tzu"], ...over });

Deno.test("row parser: complete rows only, bad slugs dropped, empty scope refused", () => {
  assertEquals(parseAccessEventRow(row()), { startsAt: "2026-12-21T01:00:00Z", endsAt: "2026-12-28T01:00:00Z", personaSlugs: ["marcus-aurelius", "sun-tzu"] });
  assertEquals(parseAccessEventRow(row({ persona_slugs: ["marcus-aurelius", "Bad Slug", 7] }))?.personaSlugs, ["marcus-aurelius"]);
  for (const bad of [null, "x", row({ persona_slugs: [] }), row({ persona_slugs: ["Bad Slug"] }), row({ ends_at: "2026-12-20T00:00:00Z" }), row({ starts_at: "no" }), row({ persona_slugs: "i-ching" })]) {
    assertEquals(parseAccessEventRow(bad), undefined);
  }
});

Deno.test("covers: only inside the window, only for named guides, every guide must be named", () => {
  const events = [parseAccessEventRow(row())!];
  const inside = Date.parse("2026-12-22T00:00:00Z");
  assert(eventCoversPersonas(events, ["marcus-aurelius"], inside));
  assert(eventCoversPersonas(events, ["marcus-aurelius", "sun-tzu"], inside));
  assert(!eventCoversPersonas(events, ["marcus-aurelius", "i-ching"], inside), "one guide outside the scope");
  assert(!eventCoversPersonas(events, ["i-ching"], inside));
  assert(!eventCoversPersonas(events, [], inside), "nothing to cover");
  assert(!eventCoversPersonas(events, ["marcus-aurelius"], Date.parse("2026-12-21T00:59:59Z")), "before the start");
  assert(eventCoversPersonas(events, ["marcus-aurelius"], Date.parse("2026-12-21T01:00:00Z")), "start is included");
  assert(!eventCoversPersonas(events, ["marcus-aurelius"], Date.parse("2026-12-28T01:00:00Z")), "end is excluded");
  const two = [parseAccessEventRow(row())!, parseAccessEventRow(row({ starts_at: "2026-12-28T01:00:00Z", ends_at: "2026-12-30T01:00:00Z", persona_slugs: ["i-ching"] }))!];
  assert(!eventCoversPersonas(two, ["marcus-aurelius", "i-ching"], Date.parse("2026-12-29T00:00:00Z")), "scopes of different events are not merged across time");
});

Deno.test("reader: scheduled or recently ended (24h) query, cached for a few seconds", async () => {
  resetAccessEventCache();
  let clock = Date.parse("2026-12-22T00:00:00Z");
  const { fn, calls } = fakeFetch(rows([row()]));
  const deps = { env: env(), fetch: fn, now: () => clock };
  assertEquals((await readAccessEvents(deps)).length, 1);
  await readAccessEvents(deps);
  assertEquals(calls.length, 1, "one read inside the cache window");
  assert(calls[0].includes("access_events") && decodeURIComponent(calls[0]).includes("status=in.(scheduled,ended)") && calls[0].includes("ends_at=gt."), calls[0]);
  clock += ACCESS_EVENT_CACHE_MS + 1;
  await readAccessEvents(deps);
  assertEquals(calls.length, 2, "re-read after the cache");
});

Deno.test("reader: any failure means no event (the real plan applies)", async () => {
  for (const deps of [
    { env: env({}), fetch: fakeFetch(rows([row()])).fn },
    { env: env({ SUPABASE_URL: "http://evil.example", SUPABASE_SERVICE_ROLE_KEY: "k" }), fetch: fakeFetch(rows([row()])).fn },
    { env: env(), fetch: fakeFetch(rows([row()], 500)).fn },
    { env: env(), fetch: fakeFetch(rows({ not: "an array" })).fn },
    { env: env(), fetch: (() => Promise.reject(new Error("down"))) as typeof fetch }
  ]) {
    resetAccessEventCache();
    assertEquals(await readAccessEvents(deps), []);
  }
});

Deno.test("recently ended: only events that already ended within the 24h window, every guide must be named", () => {
  const ended = [parseAccessEventRow(row())!]; // ends 2026-12-28T01:00:00Z
  const end = Date.parse("2026-12-28T01:00:00Z");
  assert(CRISIS_WINDOW_MS === 24 * 60 * 60 * 1000);
  assert(eventsRecentlyEndedCover(ended, ["marcus-aurelius"], end + 1000));
  assert(eventsRecentlyEndedCover(ended, ["marcus-aurelius"], end), "the end moment itself counts as ended");
  assert(eventsRecentlyEndedCover(ended, ["marcus-aurelius", "sun-tzu"], end + CRISIS_WINDOW_MS), "last moment of the window");
  assert(!eventsRecentlyEndedCover(ended, ["marcus-aurelius"], end + CRISIS_WINDOW_MS + 1), "after the window");
  assert(!eventsRecentlyEndedCover(ended, ["marcus-aurelius"], end - 1), "still running is not 'ended'");
  assert(!eventsRecentlyEndedCover(ended, ["marcus-aurelius", "i-ching"], end + 1000), "one guide outside the scope");
  assert(!eventsRecentlyEndedCover(ended, [], end + 1000), "nothing to cover");
  assert(!eventsRecentlyEndedCover([], ["marcus-aurelius"], end + 1000));
});
