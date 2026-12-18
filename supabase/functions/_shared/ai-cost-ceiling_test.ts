// Lô 2.2 (18/12/2026): Edge helper of the daily AI cost ceiling. No network: the RPC and fetch are faked.
import {
  COST_CEILING_MAX_ESTIMATE_MICRO,
  COST_CEILING_UNKNOWN_PRICE_MICRO,
  ceilingEstimateMicro,
  checkCostCeiling,
  costCeilingGate,
  costCeilingPausedBody,
  reserveCostCeiling,
  settleCostCeiling,
  settlementCostMicro
} from "./ai-cost-ceiling.ts";
import { projectCallCostMicro, referencePrice } from "./provider-registry.ts";

function assert(value: unknown, label: string) { if (!value) throw new Error(label); }
function equal(actual: unknown, expected: unknown, label: string) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`${label}: ${JSON.stringify(actual)} !== ${JSON.stringify(expected)}`);
}
const ID = "00000000-0000-4000-8000-0000000000aa";
const recorder = (answer: (name: string, args: Record<string, unknown>) => unknown) => {
  const calls: Array<{ name: string; args: Record<string, unknown> }> = [];
  return { calls, rpc: async (name: string, args: Record<string, unknown>) => { calls.push({ name, args }); return answer(name, args); } };
};

Deno.test("2.2: the estimate uses the router's projection, 0.02 USD without a price, and stays within 1..2 USD", () => {
  const price = referencePrice("openrouter", "deepseek/deepseek-v4.1-flash");
  assert(price, "reference price exists");
  equal(ceilingEstimateMicro(price, 6000, 2000), projectCallCostMicro(price, 6000, 2000), "same formula as the per-turn cap");
  equal(ceilingEstimateMicro(undefined, 6000, 2000), COST_CEILING_UNKNOWN_PRICE_MICRO, "no price");
  equal(ceilingEstimateMicro([3, 15], 0, 0), COST_CEILING_UNKNOWN_PRICE_MICRO, "a zero projection is not a free call");
  equal(ceilingEstimateMicro([3, 75], 3_000_000, 100_000), COST_CEILING_MAX_ESTIMATE_MICRO, "clamped to the SQL maximum");
  equal(ceilingEstimateMicro([0.0001, 0.0001], 3, 1), 1, "at least 1 micro-USD");
});

Deno.test("2.2: settlement cost: known wins, refused-before-generation is 0, anything else unknown", () => {
  equal(settlementCostMicro({ costMicro: 153 }), 153, "known");
  equal(settlementCostMicro({ costMicro: 0 }, "transient"), 0, "a known zero stays zero");
  for (const errorClass of ["config", "rate_limit", "payment", "auth", "context_length"]) equal(settlementCostMicro({ costMicro: null }, errorClass), 0, errorClass);
  for (const errorClass of ["transient", "format", "safety", "other", undefined]) equal(settlementCostMicro({ costMicro: null }, errorClass), null, String(errorClass));
  equal(settlementCostMicro(undefined, "transient"), null, "no cost record");
  equal(settlementCostMicro({ costMicro: 1.5 }), null, "not a whole number");
  equal(settlementCostMicro({ costMicro: -3 }), null, "negative");
});

Deno.test("2.2: pre-check is open only on an explicit open; reached and every failure are closed", async () => {
  const open = recorder(() => ({ status: "open", capMicro: 5_000_000 }));
  equal(await checkCostCeiling({ rpc: open.rpc }), { open: true }, "open");
  equal(open.calls, [{ name: "nilaza_ai_cost_ceiling_check", args: { p_need_micro: 20_000 } }], "asks for one call of room");
  equal(await checkCostCeiling({ rpc: async () => ({ status: "reached" }) }), { open: false, reason: "ceiling_reached" }, "reached");
  for (const answer of [null, [], "open", { status: "OPEN" }, {}]) {
    equal(await checkCostCeiling({ rpc: async () => answer }), { open: false, reason: "ceiling_unavailable" }, `odd body ${JSON.stringify(answer)}`);
  }
  equal(await checkCostCeiling({ rpc: () => Promise.reject(new Error("down")) }), { open: false, reason: "ceiling_unavailable" }, "rpc error");
  equal(await checkCostCeiling({ env: { get: () => undefined } }), { open: false, reason: "ceiling_unavailable" }, "not configured = closed");
});

Deno.test("2.2: reserve sends id, feature and estimate; only reserved/replay hold, only ceiling_reached says reached", async () => {
  const ok = recorder(() => ({ status: "reserved" }));
  equal(await reserveCostCeiling({ feature: "persona_chat", estimateMicro: 1234 }, { rpc: ok.rpc, newId: () => ID }),
    { status: "reserved", reservationId: ID, estimateMicro: 1234 }, "reserved");
  equal(ok.calls, [{ name: "nilaza_ai_cost_ceiling_reserve", args: { p_id: ID, p_feature: "persona_chat", p_estimate_micro: 1234 } }], "rpc args");
  equal((await reserveCostCeiling({ feature: "persona_chat", estimateMicro: 1 }, { rpc: async () => ({ status: "replay" }), newId: () => ID })).status, "reserved", "replay");
  equal(await reserveCostCeiling({ feature: "persona_chat", estimateMicro: 1 }, { rpc: async () => ({ status: "blocked", code: "ceiling_reached" }) }),
    { status: "blocked", reason: "ceiling_reached" }, "reached");
  for (const answer of [{ status: "blocked", code: "invalid_request" }, { status: "blocked", code: "request_conflict" }, { status: "busy" }, null]) {
    equal(await reserveCostCeiling({ feature: "persona_chat", estimateMicro: 1 }, { rpc: async () => answer }), { status: "blocked", reason: "ceiling_unavailable" }, JSON.stringify(answer));
  }
  const never = recorder(() => ({ status: "reserved" }));
  for (const [feature, estimateMicro] of [["X", 10], ["persona-chat", 10], ["persona_chat", 0], ["persona_chat", 2_000_001], ["persona_chat", Number.NaN]] as Array<[string, number]>) {
    equal((await reserveCostCeiling({ feature, estimateMicro }, { rpc: never.rpc })).status, "blocked", `${feature} ${estimateMicro}`);
  }
  equal(never.calls.length, 0, "invalid input never reaches the database");
  equal((await reserveCostCeiling({ feature: "persona_chat", estimateMicro: 10 }, { rpc: never.rpc, newId: () => "not-a-uuid" })).status, "blocked", "bad id");
});

Deno.test("2.2: settle reports the cost (null = unknown) and answers true only on ok", async () => {
  const seen = recorder(() => ({ ok: true }));
  equal(await settleCostCeiling(ID, 153, { rpc: seen.rpc }), true, "ok");
  equal(await settleCostCeiling(ID, null, { rpc: seen.rpc }), true, "unknown");
  equal(await settleCostCeiling(ID, -1, { rpc: seen.rpc }), true, "a bad number is sent as unknown");
  equal(seen.calls.map((call) => call.args.p_cost_micro), [153, null, null], "costs sent");
  equal(await settleCostCeiling(ID, 1, { rpc: async () => ({ ok: false }) }), false, "refused");
  equal(await settleCostCeiling(ID, 1, { rpc: () => Promise.reject(new Error("down")) }), false, "rpc error");
  equal(await settleCostCeiling("nope", 1, { rpc: seen.rpc }), false, "bad id");
  equal(seen.calls.length, 3, "a bad id never reaches the database");
});

Deno.test("2.2: REST path posts to the RPC with the service key and fails closed on HTTP errors", async () => {
  const requests: Array<{ url: string; init: RequestInit }> = [];
  const env = { get: (key: string) => ({ SUPABASE_URL: "https://project.example.test", SUPABASE_SERVICE_ROLE_KEY: "service-test-key" } as Record<string, string>)[key] };
  const fetchOk = ((url: string | URL, init?: RequestInit) => {
    requests.push({ url: String(url), init: init ?? {} });
    return Promise.resolve(new Response(JSON.stringify({ status: "reserved" }), { status: 200 }));
  }) as typeof fetch;
  equal((await reserveCostCeiling({ feature: "ai_council", estimateMicro: 500 }, { env, fetch: fetchOk, newId: () => ID })).status, "reserved", "reserved over REST");
  equal(requests[0].url, "https://project.example.test/rest/v1/rpc/nilaza_ai_cost_ceiling_reserve", "rpc url");
  const headers = requests[0].init.headers as Record<string, string>;
  equal([requests[0].init.method, requests[0].init.redirect, headers.apikey, headers.Authorization], ["POST", "error", "service-test-key", "Bearer service-test-key"], "request shape");
  equal(JSON.parse(String(requests[0].init.body)), { p_id: ID, p_feature: "ai_council", p_estimate_micro: 500 }, "body");
  const fetch500 = (() => Promise.resolve(new Response("{}", { status: 500 }))) as typeof fetch;
  equal((await reserveCostCeiling({ feature: "ai_council", estimateMicro: 500 }, { env, fetch: fetch500 })).status, "blocked", "HTTP 500 = closed");
  equal(await checkCostCeiling({ env, fetch: fetch500 }), { open: false, reason: "ceiling_unavailable" }, "HTTP 500 pre-check = closed");
  const insecure = { get: (key: string) => ({ SUPABASE_URL: "http://project.example.test", SUPABASE_SERVICE_ROLE_KEY: "k" } as Record<string, string>)[key] };
  equal((await reserveCostCeiling({ feature: "ai_council", estimateMicro: 500 }, { env: insecure, fetch: fetchOk })).status, "blocked", "plain http refused");
  equal(requests.length, 1, "no request for the insecure URL");
});

Deno.test("2.2: the gate holds the reference estimate and settles once only", async () => {
  const seen = recorder((name) => name.endsWith("_reserve") ? { status: "reserved" } : { ok: true });
  const gate = costCeilingGate("oracle_router", { rpc: seen.rpc, newId: () => ID });
  const reservation = await gate.reserve({ provider: "openrouter", model: "unknown/model", inputChars: 300, maxOutputTokens: 1000 });
  assert(reservation.ok === true, "held");
  if (reservation.ok !== true) return;
  equal(reservation.hold.estimateMicro, COST_CEILING_UNKNOWN_PRICE_MICRO, "unknown model held at 0.02 USD");
  equal(await reservation.hold.settle(42), true, "first settle");
  equal(await reservation.hold.settle(43), false, "second settle ignored");
  equal(seen.calls.map((call) => call.name), ["nilaza_ai_cost_ceiling_reserve", "nilaza_ai_cost_ceiling_settle"], "one reserve, one settle");
  const refused = await costCeilingGate("oracle_router", { rpc: async () => ({ status: "blocked", code: "ceiling_reached" }) })
    .reserve({ provider: "openrouter", model: "unknown/model", inputChars: 1, maxOutputTokens: 1 });
  equal(refused, { ok: false, reason: "ceiling_reached" }, "refusal passed on");
});

Deno.test("2.2: the paused answer reuses the app's feature_paused contract", () => {
  const body = costCeilingPausedBody();
  equal([body.error, body.reason], ["feature_paused", "cost_ceiling"], "feature_paused + reason");
  assert(typeof body.message === "string" && body.message.length > 10, "message kept");
});
