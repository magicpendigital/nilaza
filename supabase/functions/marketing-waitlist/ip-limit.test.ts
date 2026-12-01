import { assert, assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { createWaitlistHandler } from "./handler.ts";
import { clientIp, createIpLimiter, hashIp, type IpQuotaStore, WAITLIST_IP_LIMIT, WAITLIST_IP_WINDOW_SECONDS } from "./ip-limit.ts";

const origin = "https://nilaza.magicpendigital.com";
const valid = { email: "signup@fixture.example", locale: "vi", interest: "tarot", consent: true, website: "", turnstileToken: "qa-token" };
const request = (ip = "203.0.113.7", method = "POST") => new Request("https://fixture.example/functions/v1/marketing-waitlist", {
  method,
  headers: { origin, "content-type": "application/json", "cf-connecting-ip": ip },
  ...(method === "POST" ? { body: JSON.stringify(valid) } : {})
});

// In-memory copy of consume_marketing_waitlist_ip_quota: one counter per hash, true while within the limit.
function memoryStore() {
  const counts = new Map<string, number>();
  const calls: { ipHash: string; limit: number; windowSeconds: number }[] = [];
  const store: IpQuotaStore = async (ipHash, limit, windowSeconds) => {
    calls.push({ ipHash, limit, windowSeconds });
    const next = (counts.get(ipHash) ?? 0) + 1;
    counts.set(ipHash, next);
    return next <= limit;
  };
  return { store, counts, calls };
}

function fixture(limiter: ReturnType<typeof createIpLimiter>) {
  const state = { writes: 0, verifications: 0 };
  const handler = createWaitlistHandler({
    allowedOrigins: [origin],
    turnstileSecret: "server-only-fixture",
    backendConfigured: true,
    verify: async () => { state.verifications++; return true; },
    register: async () => { state.writes++; },
    ipLimiter: limiter
  });
  return { handler, state };
}

Deno.test("limit is generous and fixed in code", () => {
  assertEquals(WAITLIST_IP_LIMIT, 10);
  assertEquals(WAITLIST_IP_WINDOW_SECONDS, 3600);
});

Deno.test("address is hashed with the salt and never sent in clear", async () => {
  const { store, calls } = memoryStore();
  const limiter = createIpLimiter("fixture-salt", store, () => {});
  assertEquals(await limiter!(request()), "allowed");
  assertEquals(calls.length, 1);
  assertEquals(calls[0].ipHash, await hashIp("fixture-salt", "203.0.113.7"));
  assert(/^[a-f0-9]{64}$/.test(calls[0].ipHash));
  assert(!calls[0].ipHash.includes("203.0.113.7"));
  assert(calls[0].ipHash !== await hashIp("other-salt", "203.0.113.7"));
});

Deno.test("eleventh request from one address in the window gets 429 with the usual error shape", async () => {
  const { store } = memoryStore();
  const { handler, state } = fixture(createIpLimiter("fixture-salt", store, () => {}));
  for (let index = 0; index < WAITLIST_IP_LIMIT; index++) assertEquals((await handler(request())).status, 202);
  const limited = await handler(request());
  assertEquals(limited.status, 429);
  assertEquals(await limited.json(), { error: "rate_limited" });
  assertEquals(limited.headers.get("access-control-allow-origin"), origin);
  assertEquals(state.writes, WAITLIST_IP_LIMIT);
  assertEquals(state.verifications, WAITLIST_IP_LIMIT);
  // Another address is not affected.
  assertEquals((await handler(request("198.51.100.9"))).status, 202);
});

Deno.test("missing salt turns the limit off with one generic warning", async () => {
  const warnings: string[] = [];
  const { store, calls } = memoryStore();
  for (const salt of [undefined, "", "   "]) assertEquals(createIpLimiter(salt, store, message => warnings.push(message)), undefined);
  assertEquals(warnings, ["marketing_waitlist_ip_limit_disabled", "marketing_waitlist_ip_limit_disabled", "marketing_waitlist_ip_limit_disabled"]);
  const { handler } = fixture(undefined);
  for (let index = 0; index < WAITLIST_IP_LIMIT + 2; index++) assertEquals((await handler(request())).status, 202);
  assertEquals(calls.length, 0);
});

Deno.test("store failure lets the request through and logs no address", async () => {
  const warnings: string[] = [];
  const limiter = createIpLimiter("fixture-salt", async () => { throw new Error("database detail 203.0.113.7"); }, message => warnings.push(message));
  const { handler, state } = fixture(limiter);
  assertEquals((await handler(request())).status, 202);
  assertEquals(state.writes, 1);
  assertEquals(warnings, ["marketing_waitlist_ip_limit_unavailable"]);
  assert(warnings.every(message => !message.includes("203.0.113.7")));
});

Deno.test("preflight and foreign origins do not count toward the limit", async () => {
  const { store, calls } = memoryStore();
  const { handler } = fixture(createIpLimiter("fixture-salt", store, () => {}));
  assertEquals((await handler(request(undefined, "OPTIONS"))).status, 204);
  const foreign = new Request("https://fixture.example/functions/v1/marketing-waitlist", { method: "POST", headers: { origin: "https://evil.example", "content-type": "application/json", "cf-connecting-ip": "203.0.113.7" }, body: "{}" });
  assertEquals((await handler(foreign)).status, 403);
  assertEquals(calls.length, 0);
});

Deno.test("client address comes from cf-connecting-ip, then the first forwarded hop", () => {
  const make = (headers: Record<string, string>) => new Request("https://fixture.example", { headers });
  assertEquals(clientIp(make({ "cf-connecting-ip": " 203.0.113.7 ", "x-forwarded-for": "198.51.100.1" })), "203.0.113.7");
  assertEquals(clientIp(make({ "x-forwarded-for": "198.51.100.1, 10.0.0.1" })), "198.51.100.1");
  assertEquals(clientIp(make({})), null);
});

Deno.test("request without a known address is allowed and not counted", async () => {
  const { store, calls } = memoryStore();
  const limiter = createIpLimiter("fixture-salt", store, () => {});
  assertEquals(await limiter!(new Request("https://fixture.example", { method: "POST" })), "allowed");
  assertEquals(calls.length, 0);
});
