// Oracle output check through the real router and the real handler. Provider calls are faked; no network, no secrets.
// A reply with a foreign script or a wrong guide name is rejected inside the router, so the fallback model gets one try.
import { ModelRoute } from "./model-provider.ts";
import { generateWithModelRoute } from "./model-router.ts";
import { createOracleRuntimeHandler } from "../ai-oracle-turn/handler.ts";

function assert(value: unknown, label: string) { if (!value) throw new Error(label); }
function equal(actual: unknown, expected: unknown, label: string) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`${label}: ${JSON.stringify(actual)} !== ${JSON.stringify(expected)}`);
}

function fakeOpenRouter(answers: string[]) {
  const models: string[] = [];
  const original = globalThis.fetch;
  globalThis.fetch = ((_url: string | URL, init?: RequestInit) => {
    const body = JSON.parse(String(init?.body));
    models.push(body.model);
    const text = answers.shift();
    if (text === undefined) return Promise.reject(new TypeError("unexpected fetch"));
    return Promise.resolve(new Response(JSON.stringify({
      id: "gen-1", model: body.model, choices: [{ message: { content: text }, finish_reason: "stop" }], usage: { prompt_tokens: 10, completion_tokens: 5 }
    }), { status: 200, headers: { "Content-Type": "application/json" } }));
  }) as typeof fetch;
  return { models, restore: () => { globalThis.fetch = original; } };
}

const route = (extra: Partial<ModelRoute> = {}): ModelRoute => ({
  feature: "oracle_router", version: "oracle-router-test", status: "active",
  primaryProvider: "openrouter", primaryModel: "primary-model", fallbackProvider: "openrouter", fallbackModel: "fallback-model",
  temperature: 0.2, maxOutputTokens: 300, responseSchema: "oracle_router_v1",
  fallbackWhen: ["provider_timeout", "rate_limit", "provider_5xx", "malformed_response"], safetyPolicy: {}, ...extra
});
const env = { OPENROUTER_API_KEY: "or-test" };

function handlerFor(testRoute: ModelRoute) {
  const checks: string[] = [];
  const handler = createOracleRuntimeHandler({
    configured: true,
    authenticate: async () => ({ id: "11111111-1111-4111-8111-111111111111", isAnonymous: false }),
    recordUsage: async () => true,
    paused: async () => false,
    claimAttempt: async () => "allowed",
    generate: async input => {
      const generation = await generateWithModelRoute({
        feature: "oracle_router", route: testRoute, system: input.system, messages: input.messages as never, fallbackText: "",
        safetyText: input.safetyText, env, costCapMicro: 20_000,
        acceptOutput: (text, finishReason) => { const reason = input.acceptOutput(text, finishReason); if (reason) checks.push(reason); return reason; }
      });
      return { text: generation.text, moderationStatus: generation.moderationStatus as "passed" | "blocked" | "fallback", finishReason: generation.finishReason, model: undefined };
    }
  });
  return { handler, checks };
}
const ask = (userMessage = "Mình đang rối chuyện tình cảm, nên hỏi ai?") => new Request("https://fixture.invalid/ai-oracle-turn", {
  method: "POST", headers: { Authorization: "Bearer synthetic-token", "Content-Type": "application/json" },
  body: JSON.stringify({ language: "vi", userMessage })
});
const answer = (reply: string, tools: unknown[] = []) => JSON.stringify({ reply, tools });

Deno.test("the primary model answers with Chinese characters, the fallback model answers correctly", async () => {
  const fake = fakeOpenRouter([
    answer("Bạn nên hỏi 老子 về chuyện này.", [{ tool: "ask_guide", guide: "laozi" }]),
    answer("Lão Tử hợp với chuyện chậm lại và buông bớt.", [{ tool: "ask_guide", guide: "laozi" }])
  ]);
  try {
    const { handler, checks } = handlerFor(route());
    const response = await handler(ask());
    equal(response.status, 200, "status");
    const body = await response.json();
    equal(body.reply, "Lão Tử hợp với chuyện chậm lại và buông bớt.", "the correct answer reaches the app");
    equal(fake.models, ["primary-model", "fallback-model"], "the fallback model got one try");
    equal(checks, ["script:han"], "content-free rejection code");
    equal(body.actionCards.map((card: { kind: string }) => card.kind), ["ask_guide"], "one guide card");
    equal(body.handoffContext.suggestedPersonaSlug, "laozi", "card guide = named guide");
  } finally { fake.restore(); }
});

Deno.test("both models answer with a foreign script: 503 oracle_unavailable, as for any unusable answer", async () => {
  const fake = fakeOpenRouter([answer("Hỏi 孔子 nhé."), answer("こんにちは, bạn ơi.")]);
  try {
    const { handler } = handlerFor(route());
    const response = await handler(ask());
    equal(response.status, 503, "status");
    equal((await response.json()).error, "oracle_unavailable", "code");
    equal(fake.models.length, 2, "both models tried, no more");
  } finally { fake.restore(); }
});

Deno.test("a route with no fallback model still refuses a foreign script (the last candidate is checked after the router)", async () => {
  const fake = fakeOpenRouter([answer("Thử hỏi 老子 xem.")]);
  try {
    const { handler } = handlerFor(route({ fallbackProvider: undefined, fallbackModel: undefined }));
    const response = await handler(ask());
    equal(response.status, 503, "status");
    equal(fake.models, ["primary-model"], "one call");
  } finally { fake.restore(); }
});

Deno.test("the reply names Rowan but the card asks Ines: the fallback model gets one try", async () => {
  const fake = fakeOpenRouter([
    answer("Rowan hợp với chuyện chọn lựa.", [{ tool: "ask_guide", guide: "the-love-oracle" }]),
    answer("Ines hợp với chuyện tình cảm và ranh giới.", [{ tool: "ask_guide", guide: "the-love-oracle" }])
  ]);
  try {
    const { handler, checks } = handlerFor(route());
    const body = await (await handler(ask())).json();
    equal(body.reply, "Ines hợp với chuyện tình cảm và ranh giới.", "matching answer");
    equal(checks, ["guide_mismatch"], "code");
  } finally { fake.restore(); }
});

Deno.test("the reply names a hidden guide: rejected inside the router, fallback answers", async () => {
  const fake = fakeOpenRouter([
    answer("Communication Mentor sẽ giúp bạn nói điều khó nói.", [{ tool: "ask_guide", guide: "communication-mentor" }]),
    answer("Ines giúp bạn nói điều khó nói.", [{ tool: "ask_guide", guide: "communication-mentor" }])
  ]);
  try {
    const { handler, checks } = handlerFor(route());
    const body = await (await handler(ask())).json();
    equal(checks, ["guide_hidden"], "code");
    // The second answer is fine: the old slug is replaced by Ines.
    equal(body.handoffContext.suggestedPersonaSlug, "the-love-oracle", "replacement guide");
  } finally { fake.restore(); }
});

Deno.test("the last candidate keeps a mismatch: the card follows the single guide the reply names", async () => {
  const fake = fakeOpenRouter([
    answer("Rowan hợp với chuyện chọn lựa.", [{ tool: "ask_guide", guide: "the-love-oracle" }]),
    answer("Rowan hợp với chuyện chọn lựa.", [{ tool: "ask_guide", guide: "the-love-oracle" }])
  ]);
  try {
    const { handler, checks } = handlerFor(route());
    const response = await handler(ask());
    equal(response.status, 200, "the turn survives");
    const body = await response.json();
    equal(checks, ["guide_mismatch"], "only the first candidate is checked by the router");
    equal(body.handoffContext.suggestedPersonaSlug, "the-clear-strategist", "card guide = the named guide");
  } finally { fake.restore(); }
});

Deno.test("a clean answer needs one call and no rejection", async () => {
  const fake = fakeOpenRouter([answer("Mình nghe bạn. Bắt đầu từ chuyện nhỏ nhất nhé?", [{ tool: "draw_tarot", topic: "self" }])]);
  try {
    const { handler, checks } = handlerFor(route());
    const response = await handler(ask("Mình đang rối, nên bắt đầu từ đâu?"));
    equal(response.status, 200, "status");
    equal(fake.models, ["primary-model"], "one call");
    equal(checks, [], "no rejection");
  } finally { fake.restore(); }
});
