// Lô 2.2 (18/12/2026): the optional daily cost ceiling hook in generateWithModelRoute. Provider calls are faked; no network.
// Design: docs/proposals/AI_DAILY_COST_CEILING_DESIGN_2026-12-18.vi.md.
import { ModelRoute, ModelRouteStep } from "./model-provider.ts";
import { generateWithModelRoute } from "./model-router.ts";
import { defaultProviderRegistry, ProviderRegistry } from "./provider-registry.ts";
import { costCeilingGate, type CostCeilingBlockReason, type CostCeilingGate, type CostCeilingGateCall } from "./ai-cost-ceiling.ts";

function assert(value: unknown, label: string) { if (!value) throw new Error(label); }
function equal(actual: unknown, expected: unknown, label: string) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`${label}: ${JSON.stringify(actual)} !== ${JSON.stringify(expected)}`);
}

type Reply = { status?: number; body?: unknown };
function fakeFetch(replies: Record<string, Reply[]>) {
  const calls: Array<{ host: string; body: any }> = [];
  const original = globalThis.fetch;
  globalThis.fetch = ((url: string | URL, init?: RequestInit) => {
    const host = new URL(String(url)).host;
    calls.push({ host, body: init?.body ? JSON.parse(String(init.body)) : null });
    const reply = replies[host]?.shift();
    if (!reply) return Promise.reject(new TypeError(`unexpected fetch ${host}`));
    return Promise.resolve(new Response(JSON.stringify(reply.body ?? {}), { status: reply.status ?? 200, headers: { "Content-Type": "application/json" } }));
  }) as typeof fetch;
  return { calls, restore: () => { globalThis.fetch = original; } };
}
const orOk = (text: string, usage: Record<string, unknown> = { prompt_tokens: 1000, completion_tokens: 500 }) =>
  ({ body: { id: "gen-ceiling", model: PRIMARY, choices: [{ message: { content: text }, finish_reason: "stop" }], usage } });
const err = (status: number) => ({ status, body: { error: { code: status, message: "error" } } });

function fakeTrace() {
  const spans: Array<{ name: string; attributes: Record<string, unknown>; output?: unknown; status?: string }> = [];
  const trace = {
    traceId: "trace_ceiling_test",
    startSpan: (input: { name: string; attributes?: Record<string, unknown> }) => {
      const record = { name: input.name, attributes: { ...(input.attributes ?? {}) } as Record<string, unknown>, output: undefined as unknown, status: undefined as string | undefined };
      spans.push(record);
      const span = {
        spanId: `s${spans.length}`,
        update(value: { attributes?: Record<string, unknown>; output?: unknown }) { Object.assign(record.attributes, value.attributes ?? {}); if (value.output) record.output = value.output; return span; },
        captureWireRequest() { return span; },
        captureWireResponse() { return span; },
        end(status: string, output?: unknown) { record.status = status; if (output) record.output = output; return span; }
      };
      return span;
    },
    flush: async () => ({ persisted: false, exported: false })
  };
  return { trace: trace as any, spans, root: () => spans[0].output as Record<string, any> };
}

/** In-memory gate: refuses the calls listed in `refuse` (1-based), records every reserve and settle. */
function fakeGate(refuse: Record<number, CostCeilingBlockReason> = {}) {
  const reserves: CostCeilingGateCall[] = [];
  const settles: Array<number | null> = [];
  const gate: CostCeilingGate = {
    async reserve(call) {
      reserves.push(call);
      const reason = refuse[reserves.length];
      if (reason) return { ok: false, reason };
      return { ok: true, hold: { estimateMicro: 999, async settle(cost) { settles.push(cost); return true; } } };
    }
  };
  return { gate, reserves, settles };
}

const PRIMARY = "deepseek/deepseek-v4.1-flash";
const FALLBACK = "xiaomi/mimo-v2.6-flash";
const legacyRoute = (): ModelRoute => ({
  feature: "tarot_reading", version: "ceiling-test", status: "active",
  primaryProvider: "openrouter", primaryModel: PRIMARY, fallbackProvider: "openrouter", fallbackModel: FALLBACK,
  temperature: 0.2, maxOutputTokens: 100, responseSchema: "tarot_reading_output_v3",
  fallbackWhen: ["provider_timeout", "rate_limit", "provider_5xx", "malformed_response"], safetyPolicy: {}
});
const step = (model: string): ModelRouteStep =>
  ({ provider: "openrouter", model, timeoutMs: 30_000, maxTokens: 500, temperature: 0.5, jsonMode: false, reasoning: { mode: "off" } });
const stepRoute = (steps: ModelRouteStep[]): ModelRoute => ({ ...legacyRoute(), steps });
function registry(): ProviderRegistry { return defaultProviderRegistry(); }
const env = { OPENROUTER_API_KEY: "or-test" };
const base = { feature: "tarot_reading", system: "system", messages: [{ role: "user" as const, content: "câu hỏi" }], fallbackText: "CANNED", env, costCapMicro: 20_000 };

Deno.test("2.2: without costCeiling the router behaves exactly as before (no gate, same answer)", async () => {
  const fake = fakeFetch({ "openrouter.ai": [orOk("answer")] });
  try {
    const t = fakeTrace();
    const result = await generateWithModelRoute({ ...base, route: legacyRoute(), trace: t.trace });
    equal([result.text, result.costCeiling, fake.calls.length], ["answer", undefined, 1], "one call, no ceiling field");
    assert(!("cost_ceiling" in t.root()), "root span has no ceiling key");
  } finally { fake.restore(); }
});

Deno.test("2.2: legacy route reserves before the call and settles the call's own cost", async () => {
  const fake = fakeFetch({ "openrouter.ai": [orOk("answer")] });
  const g = fakeGate();
  try {
    const result = await generateWithModelRoute({ ...base, route: legacyRoute(), trace: fakeTrace().trace, costCeiling: g.gate });
    equal(result.text, "answer", "answer kept");
    equal(g.reserves, [{ provider: "openrouter", model: PRIMARY, inputChars: "system".length + "câu hỏi".length, maxOutputTokens: 100 }], "reserve input");
    // 1000 in + 500 out at the reference price = 153 micro-USD (model-router-cost_test.ts).
    equal(g.settles, [153], "settled with the estimated call cost");
  } finally { fake.restore(); }
});

Deno.test("2.2: a refused first reservation stops the turn before any provider call, with the canned text", async () => {
  const fake = fakeFetch({});
  const g = fakeGate({ 1: "ceiling_reached" });
  try {
    const t = fakeTrace();
    const result = await generateWithModelRoute({ ...base, route: legacyRoute(), trace: t.trace, costCeiling: g.gate });
    equal(fake.calls.length, 0, "no provider call");
    equal([result.text, result.provider, result.model, result.costCeiling, result.outcome, result.moderationStatus],
      ["CANNED", "local_fallback", "cost_ceiling", "ceiling_reached", "canned", "fallback"], "ceiling result");
    equal(g.settles, [], "nothing to settle");
    equal(t.root().cost_ceiling, "ceiling_reached", "trace says why");
    equal(t.root().cost_call_count, 0, "no call counted");
  } finally { fake.restore(); }
});

Deno.test("2.2: a 503 is unknown cost (null); the fallback refused by the ceiling is not tried", async () => {
  const fake = fakeFetch({ "openrouter.ai": [err(503)] });
  const g = fakeGate({ 2: "ceiling_reached" });
  try {
    const result = await generateWithModelRoute({ ...base, route: legacyRoute(), trace: fakeTrace().trace, costCeiling: g.gate });
    equal(fake.calls.filter((call) => call.host === "openrouter.ai" && call.body?.model).map((call) => call.body.model), [PRIMARY], "fallback not called");
    equal(g.settles, [null], "transient failure settles as unknown (SQL charges the estimate)");
    equal([result.costCeiling, result.attempts.length], ["ceiling_reached", 1], "stopped after the first attempt");
  } finally { fake.restore(); }
});

Deno.test("2.2: a 429 was not billed (0) and the fallback goes ahead with its own hold", async () => {
  const fake = fakeFetch({ "openrouter.ai": [err(429), orOk("fallback answer", { prompt_tokens: 100, completion_tokens: 100 })] });
  const g = fakeGate();
  try {
    const result = await generateWithModelRoute({ ...base, route: legacyRoute(), trace: fakeTrace().trace, costCeiling: g.gate });
    equal(result.text, "fallback answer", "fallback answered");
    equal(g.reserves.map((call) => call.model), [PRIMARY, FALLBACK], "one hold per call");
    equal(g.settles.length, 2, "both settled");
    equal(g.settles[0], 0, "rate limit refused before generating");
    assert(typeof g.settles[1] === "number" && g.settles[1]! > 0, "fallback cost settled");
  } finally { fake.restore(); }
});

Deno.test("2.2: a step chain stops at a refused step and records it in the chain summary", async () => {
  const fake = fakeFetch({ "openrouter.ai": [err(500)] });
  const g = fakeGate({ 2: "ceiling_unavailable" });
  try {
    const t = fakeTrace();
    const result = await generateWithModelRoute({ ...base, route: stepRoute([step(PRIMARY), step(FALLBACK)]), trace: t.trace, providerRegistry: registry(), costCeiling: g.gate });
    equal([result.text, result.costCeiling], ["CANNED", "ceiling_unavailable"], "fail closed");
    equal(g.reserves.map((call) => [call.model, call.maxOutputTokens]), [[PRIMARY, 500], [FALLBACK, 500]], "step max tokens used");
    equal(g.settles, [null], "the failed first step settles as unknown");
    const chain = t.root().chain as { skipped: Array<{ stepIndex: number; reason: string }> };
    equal(chain.skipped, [{ stepIndex: 1, provider: "openrouter", reason: "daily_cost_ceiling" }], "chain summary");
  } finally { fake.restore(); }
});

Deno.test("2.2: a step chain answer settles its cost once", async () => {
  const fake = fakeFetch({ "openrouter.ai": [orOk("step answer")] });
  const g = fakeGate();
  try {
    const result = await generateWithModelRoute({ ...base, route: stepRoute([step(PRIMARY), step(FALLBACK)]), trace: fakeTrace().trace, providerRegistry: registry(), costCeiling: g.gate });
    equal([result.text, g.reserves.length, g.settles], ["step answer", 1, [153]], "one hold, one settle");
  } finally { fake.restore(); }
});

Deno.test("2.2: a crisis message is answered by the safety screen and never reaches the ceiling", async () => {
  const fake = fakeFetch({});
  const g = fakeGate({ 1: "ceiling_reached" });
  try {
    const result = await generateWithModelRoute({ ...base, safetyText: "tôi muốn tự tử", route: legacyRoute(), trace: fakeTrace().trace, costCeiling: g.gate });
    equal([result.moderationStatus, result.costCeiling, g.reserves.length, fake.calls.length], ["blocked", undefined, 0, 0], "safety first");
  } finally { fake.restore(); }
});

Deno.test("2.2: a gate that throws is treated as unavailable (fail closed), no provider call", async () => {
  const fake = fakeFetch({});
  const gate: CostCeilingGate = { reserve: () => Promise.reject(new Error("boom")) };
  try {
    const result = await generateWithModelRoute({ ...base, route: legacyRoute(), trace: fakeTrace().trace, costCeiling: gate });
    equal([result.costCeiling, fake.calls.length], ["ceiling_unavailable", 0], "closed");
  } finally { fake.restore(); }
});

Deno.test("2.2: the real gate reserves the reference-price estimate and settles over RPC once", async () => {
  const fake = fakeFetch({ "openrouter.ai": [orOk("answer")] });
  const rpcCalls: Array<{ name: string; args: Record<string, unknown> }> = [];
  const gate = costCeilingGate("tarot_reading", {
    newId: () => "00000000-0000-4000-8000-000000000001",
    rpc: async (name, args) => {
      rpcCalls.push({ name, args });
      return name.endsWith("_reserve") ? { status: "reserved" } : { ok: true };
    }
  });
  try {
    const result = await generateWithModelRoute({ ...base, route: legacyRoute(), trace: fakeTrace().trace, costCeiling: gate });
    equal(result.text, "answer", "answer kept");
    // 13 characters -> 5 input tokens x 0.0507 + 100 output tokens x 0.2028 = 20.53 -> 21 micro-USD.
    equal(rpcCalls, [
      { name: "nilaza_ai_cost_ceiling_reserve", args: { p_id: "00000000-0000-4000-8000-000000000001", p_feature: "tarot_reading", p_estimate_micro: 21 } },
      { name: "nilaza_ai_cost_ceiling_settle", args: { p_id: "00000000-0000-4000-8000-000000000001", p_cost_micro: 153 } }
    ], "reserve then settle");
  } finally { fake.restore(); }
});
