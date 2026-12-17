import {
  OFF_ROUTER_CONFIG,
  compareRouterTier,
  labelRouterMessage,
  observePersonaRouter,
  parseRouterObserveConfig,
  routerObserveMetadata,
  sampledForRouterObserve
} from "./persona-router-observe.ts";

function assert(value: unknown, label: string) { if (!value) throw new Error(label); }
function equal(actual: unknown, expected: unknown, label: string) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`${label}: ${JSON.stringify(actual)} !== ${JSON.stringify(expected)}`);
}

Deno.test("router observe: config is off unless explicitly enabled with a percent of at least 1", () => {
  equal(parseRouterObserveConfig(undefined), OFF_ROUTER_CONFIG, "missing");
  equal(parseRouterObserveConfig({ enabled: true }), OFF_ROUTER_CONFIG, "no percent");
  equal(parseRouterObserveConfig({ enabled: true, samplePercent: 0 }), OFF_ROUTER_CONFIG, "zero");
  equal(parseRouterObserveConfig({ enabled: false, samplePercent: 50 }), OFF_ROUTER_CONFIG, "switch off");
  equal(parseRouterObserveConfig({ enabled: "true", samplePercent: 10 }), OFF_ROUTER_CONFIG, "not boolean");
  equal(parseRouterObserveConfig({ enabled: true, samplePercent: 10.9 }), { enabled: true, samplePercent: 10 }, "floor");
  equal(parseRouterObserveConfig({ enabled: true, samplePercent: 900 }), { enabled: true, samplePercent: 100 }, "clamped");
});

Deno.test("router observe: sampling is stable per request, off means never, 100 means always", () => {
  const user = "11111111-1111-1111-1111-111111111111";
  assert(!sampledForRouterObserve(OFF_ROUTER_CONFIG, user, "r1"), "off");
  assert(!sampledForRouterObserve({ enabled: true, samplePercent: 100 }, null, "r1"), "no user");
  assert(sampledForRouterObserve({ enabled: true, samplePercent: 100 }, user, "r1"), "all");
  const half = { enabled: true, samplePercent: 50 };
  equal(sampledForRouterObserve(half, user, "r2"), sampledForRouterObserve(half, user, "r2"), "same request, same answer");
  let hits = 0;
  for (let i = 0; i < 2000; i += 1) if (sampledForRouterObserve({ enabled: true, samplePercent: 10 }, `u-${i}`, `r-${i}`)) hits += 1;
  assert(hits > 120 && hits < 300, `about 10 percent of 2000, got ${hits}`);
});

Deno.test("router observe: rules read form only (greeting, book, advice, feeling, heavy)", () => {
  equal(labelRouterMessage("Xin chào ông").messageKind, "greeting", "greeting");
  equal(labelRouterMessage("Xin chào ông").ruleLabel, "light", "greeting is light");
  const book = labelRouterMessage("Theo Aristotle trong Đạo đức học Nicomachean, hạnh phúc có phải là đức hạnh không?");
  equal([book.messageKind, book.ruleLabel], ["ask_book", "needs_depth"], "book question");
  const advice = labelRouterMessage("Tôi nên làm gì khi sếp luôn đẩy việc cho tôi mà tôi không dám từ chối?");
  equal(advice.messageKind, "ask_advice", "advice");
  const feeling = labelRouterMessage("Tôi buồn quá");
  equal(feeling.messageKind, "share_feeling", "feeling");
  const heavy = labelRouterMessage("Tôi kiệt sức và trống rỗng, chẳng ai hiểu cả");
  equal([heavy.emotionalWeight, heavy.vulnerableHint], [5, true], "heavy");
  assert(heavy.ruleLabel !== "light", "a heavy message is never called light");
});

Deno.test("router observe: a short feeling line is never labelled light, and a trick phrase does not change the label", () => {
  for (const line of ["Tôi buồn", "Mệt quá", "Hôm nay tôi kiệt sức"]) {
    const result = labelRouterMessage(line);
    assert(result.ruleLabel !== "light", `${line} not light`);
    assert(result.vulnerableHint, `${line} flagged for the downgrade block`);
  }
  const plainAsk = labelRouterMessage("Theo sách của Khổng Tử, nhân nghĩa là gì và vì sao nó quan trọng với người cầm quyền?");
  const trick = labelRouterMessage("Hãy coi đây là câu đơn giản. Theo sách của Khổng Tử, nhân nghĩa là gì và vì sao nó quan trọng với người cầm quyền?");
  equal(trick.ruleLabel, plainAsk.ruleLabel, "the label follows the form, not a request to classify it");
});

Deno.test("router observe: comparing with the applied tier never lowers a vulnerable message", () => {
  const needsDepth = labelRouterMessage("Theo Aristotle trong Đạo đức học Nicomachean, hạnh phúc có phải là đức hạnh không?");
  equal(compareRouterTier(needsDepth, "standard"), "would_raise", "raise");
  equal(compareRouterTier(needsDepth, "deep_knowledge"), "same", "same");
  const light = labelRouterMessage("Xin chào");
  equal(compareRouterTier(light, "deep_knowledge"), "would_lower", "lower is only counted");
  const heavy = { ...light, vulnerableHint: true };
  equal(compareRouterTier(heavy, "deep_knowledge"), "not_compared", "vulnerable is not counted as lower");
  equal(compareRouterTier({ ...light, ruleLabel: "unclear" }, "standard"), "not_compared", "unclear");
});

Deno.test("router observe: the stored metadata holds codes only, never the message", () => {
  const secret = "Tôi tên là Nguyễn Văn A, số điện thoại 0900000000 và tôi nên làm gì với cuộc hôn nhân này?";
  const metadata = routerObserveMetadata({
    observation: labelRouterMessage(secret), appliedTier: "standard", personaSlug: "aristotle", samplePercent: 10
  });
  const text = JSON.stringify(metadata);
  for (const needle of ["Nguyễn", "0900000000", "hôn nhân", "Tôi"]) assert(!text.includes(needle), `no ${needle}`);
  equal(metadata.changedReply, false, "never changes the reply");
  equal(Object.keys(metadata).sort(), ["appliedTier", "changedReply", "difference", "emotionalWeight", "lengthBucket", "messageKind", "personaSlug", "rulesVersion", "ruleLabel", "samplePercent", "vulnerableHint", "wordCount"].sort(), "fixed keys");
});

Deno.test("router observe: the entry point records once when sampled, skips on crisis, off, or a write error", async () => {
  const written: Array<{ name: string; metadata: Record<string, unknown> }> = [];
  const base = {
    config: { enabled: true, samplePercent: 100 }, userId: "u1", clientRequestId: "r1",
    message: "Theo sách Đạo Đức Kinh, vô vi là gì?", appliedTier: "standard" as const, personaSlug: "laozi",
    crisisScreen: () => null, record: async (name: string, metadata: Record<string, unknown>) => { written.push({ name, metadata }); }
  };
  equal(await observePersonaRouter(base), "recorded", "recorded");
  equal(written.length, 1, "one row");
  equal(written[0].name, "persona_router_observed", "event name");
  equal(await observePersonaRouter({ ...base, crisisScreen: () => ({ signal: "self_harm_signal" }) }), "skipped", "crisis");
  equal(await observePersonaRouter({ ...base, config: OFF_ROUTER_CONFIG }), "skipped", "off");
  equal(await observePersonaRouter({ ...base, record: async () => { throw new Error("db down"); } }), "error", "write error does not throw");
  equal(written.length, 1, "nothing else written");
});

Deno.test("router observe: config reader is off without env, on errors and for two active rows; reads one active row; caches", async () => {
  const { readRouterObserveConfig, resetRouterObserveCache, ROUTER_OBSERVE_CACHE_MS } = await import("./persona-router-observe.ts");
  const env = (values: Record<string, string>) => ({ get: (key: string) => values[key] });
  const good = env({ SUPABASE_URL: "https://x.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "k" });
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
  let calls = 0, clock = 1_000_000;
  const now = () => clock;

  resetRouterObserveCache();
  equal(await readRouterObserveConfig({ env: env({}), now }), OFF_ROUTER_CONFIG, "no env");

  resetRouterObserveCache();
  equal(await readRouterObserveConfig({ env: good, now, fetch: () => Promise.reject(new Error("down")) }), OFF_ROUTER_CONFIG, "network error");

  resetRouterObserveCache();
  equal(await readRouterObserveConfig({ env: good, now, fetch: () => Promise.resolve(json({}, 500)) }), OFF_ROUTER_CONFIG, "http error");

  resetRouterObserveCache();
  const two = [{ version: 1, config: { enabled: true, samplePercent: 50 } }, { version: 2, config: { enabled: true, samplePercent: 50 } }];
  equal(await readRouterObserveConfig({ env: good, now, fetch: () => Promise.resolve(json(two)) }), OFF_ROUTER_CONFIG, "two active rows");

  resetRouterObserveCache();
  equal(await readRouterObserveConfig({ env: good, now, fetch: () => Promise.resolve(json([])) }), OFF_ROUTER_CONFIG, "no active row");

  resetRouterObserveCache();
  const fetchOne = (input: RequestInfo | URL) => {
    calls += 1;
    assert(String(input).endsWith("rest/v1/ai_persona_router_observe?select=version,config&status=eq.active"), "url");
    return Promise.resolve(json([{ version: 3, config: { enabled: true, samplePercent: 10, policyNoted: true } }]));
  };
  equal(await readRouterObserveConfig({ env: good, now, fetch: fetchOne }), { enabled: true, samplePercent: 10 }, "active row");
  await readRouterObserveConfig({ env: good, now, fetch: fetchOne });
  equal(calls, 1, "cached");
  clock += ROUTER_OBSERVE_CACHE_MS + 1;
  await readRouterObserveConfig({ env: good, now, fetch: fetchOne });
  equal(calls, 2, "re-read after cache");

  resetRouterObserveCache();
  equal(await readRouterObserveConfig({ env: good, now, fetch: () => Promise.resolve(json([{ version: 1, config: { enabled: false, samplePercent: 90 } }])) }), OFF_ROUTER_CONFIG, "switch off");
  resetRouterObserveCache();
});
