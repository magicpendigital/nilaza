import { closestModelIds, createProviderModelReader, LIST_PROVIDERS, type ListProvider, requestedListProviders } from "./provider-models.ts";

function assert(value: unknown, label: string) { if (!value) throw new Error(label); }
function same(actual: unknown, expected: unknown, label: string) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`${label}: ${JSON.stringify(actual)}`);
}
const SECRET = "sk-fake-list-key-1234567890";
const START = Date.parse("2026-12-24T08:00:00Z");
const daysAgo = (days: number) => START / 1000 - days * 86_400;

type Step = { status: number; body?: unknown } | "down";
function setup(steps: Step[], secret: string | undefined = SECRET) {
  const calls: Array<{ url: string; headers: Record<string, string> }> = [];
  const clock = { time: START };
  const read = createProviderModelReader({
    getSecret: () => secret, now: () => clock.time,
    fetch: ((url: string, init: RequestInit) => {
      calls.push({ url, headers: init.headers as Record<string, string> });
      const step = steps.shift();
      if (!step || step === "down") return Promise.reject(new TypeError("network down " + SECRET));
      return Promise.resolve(new Response(typeof step.body === "string" ? step.body : JSON.stringify(step.body ?? null), { status: step.status }));
    }) as unknown as typeof fetch
  });
  return { calls, clock, read };
}
const ok = (body: unknown): Step => ({ status: 200, body });
const ids = (list: { models: Array<{ id: string }> }) => list.models.map(({ id }) => id);

Deno.test("models: OpenRouter parses price, dates and context, drops routers and non-text, sends no key", async () => {
  const text = { output_modalities: ["text"] };
  const { read, calls } = setup([ok({ data: [
    { id: "z/old", name: "Zed", context_length: 8000, pricing: { prompt: "abc", completion: "" }, created: daysAgo(61), expiration_date: "2027-01-31", architecture: text },
    { id: "deepseek/deepseek-v4.1-flash", name: "DeepSeek V4.1 Flash", context_length: 131072, pricing: { prompt: "0.00000014", completion: "0.00000028" }, created: daysAgo(59), expiration_date: null, architecture: text },
    { id: "x/free:free", name: "Free", pricing: { prompt: "0", completion: "0" }, architecture: text },
    { id: "openrouter/auto", name: "Auto", pricing: { prompt: "-1", completion: "-1" }, architecture: text },
    { id: "x/painter", name: "Painter", pricing: {}, architecture: { output_modalities: ["image"] } },
    { id: "bad id", name: "Bad", architecture: text }, null
  ] })]);
  const list = await read("openrouter");
  same(list, { provider: "openrouter", state: "ok", fetchedAt: "2026-12-24T08:00:00.000Z", models: [
    { id: "deepseek/deepseek-v4.1-flash", name: "DeepSeek V4.1 Flash", contextWindow: 131072, inputPerMillion: 0.14, outputPerMillion: 0.28, isNew: true, retiresOn: null },
    { id: "x/free:free", name: "Free", contextWindow: null, inputPerMillion: 0, outputPerMillion: 0, isNew: false, retiresOn: null },
    { id: "z/old", name: "Zed", contextWindow: 8000, inputPerMillion: null, outputPerMillion: null, isNew: false, retiresOn: "2027-01-31" }
  ], suggested: ["deepseek/deepseek-v4.1-flash"] }, "list");
  same(calls.map(({ headers }) => headers), [{}], "one call, no key");
});

Deno.test("models: OpenRouter pages by offset and marks a capped list", async () => {
  const page = (from: number, count: number) => Array.from({ length: count }, (_, i) => ({ id: `m/${from + i}` }));
  const paged = setup([ok({ data: page(0, 2), total_count: 3 }), ok({ data: page(2, 1), total_count: 3 })]);
  const list = await paged.read("openrouter");
  assert(list.models.length === 3 && list.truncated === undefined, "both pages");
  assert(paged.calls[1].url.endsWith("offset=2"), "second offset");
  const capped = setup([ok({ data: page(0, 1000), total_count: 1500 })]);
  const cut = await capped.read("openrouter");
  assert(cut.models.length === 1000 && cut.truncated === true && capped.calls.length === 1, "capped");
});

Deno.test("models: Anthropic pages with after_id, drops retired, reads dates", async () => {
  const { read, calls } = setup([
    ok({ data: [{ id: "claude-sonnet-5-5", display_name: "Claude Sonnet 5.5", created_at: "2026-12-01T00:00:00Z", lifecycle: "active", retires_at: null, max_input_tokens: 1000000 }], has_more: true, last_id: "claude-sonnet-5-5" }),
    ok({ data: [{ id: "claude-old", display_name: "Claude Old", lifecycle: "retired" }, { id: "claude-haiku-4-5", display_name: "Claude Haiku 4.5", created_at: "2025-10-01T00:00:00Z", retires_at: "2027-02-01T00:00:00Z" }], has_more: false, last_id: "x" })
  ]);
  const list = await read("anthropic");
  same(ids(list), ["claude-haiku-4-5", "claude-sonnet-5-5"], "ids");
  same(list.models[0], { id: "claude-haiku-4-5", name: "Claude Haiku 4.5", contextWindow: null, inputPerMillion: null, outputPerMillion: null, isNew: false, retiresOn: "2027-02-01" }, "haiku");
  assert(list.models[1].isNew && list.models[1].contextWindow === 1000000, "sonnet");
  same(list.suggested, ["claude-sonnet-5-5"], "suggested only when listed");
  assert(calls[1].url.endsWith("&after_id=claude-sonnet-5-5"), "cursor");
  same(calls[0].headers, { "x-api-key": SECRET, "anthropic-version": "2023-06-01" }, "headers");
});

Deno.test("models: at most 5 pages, then the list is marked truncated", async () => {
  const { read, calls } = setup(Array.from({ length: 9 }, (_, i) => ok({ data: [{ id: `claude-${i}` }], has_more: true, last_id: `claude-${i}` })));
  const list = await read("anthropic");
  assert(calls.length === 5 && list.models.length === 5 && list.truncated === true, "5 pages");
});

Deno.test("models: Gemini strips models/, follows pageToken, keeps generateContent text models", async () => {
  const gen = ["generateContent"];
  const { read, calls } = setup([
    ok({ models: [{ name: "models/gemini-3-flash", displayName: "Gemini 3 Flash", inputTokenLimit: 1048576, supportedGenerationMethods: gen },
      { name: "models/gemini-embedding-001", supportedGenerationMethods: ["embedContent"] }, { name: "models/aqa", supportedGenerationMethods: ["generateAnswer"] }], nextPageToken: "p 2" }),
    ok({ models: ["gemini-3-flash-tts", "gemini-3-live", "gemini-3-flash-image", "veo-4", "imagen-5"].map((id) => ({ name: "models/" + id, supportedGenerationMethods: gen })) })
  ]);
  const list = await read("gemini");
  same(list.models, [{ id: "gemini-3-flash", name: "Gemini 3 Flash", contextWindow: 1048576, inputPerMillion: null, outputPerMillion: null, isNew: false, retiresOn: null }], "models");
  assert(calls[1].url.endsWith("&pageToken=p%202") && calls[0].headers["x-goog-api-key"] === SECRET && !calls[0].url.includes(SECRET), "token and key header");
});

Deno.test("models: OpenAI keeps chat text models only", async () => {
  const listed = ["gpt-5.5", "o3", "o4-mini", "chatgpt-4o-latest", "gpt-image-2", "gpt-4o-audio-preview", "gpt-realtime", "gpt-4o-transcribe", "gpt-4o-mini-tts", "gpt-4o-search-preview",
    "gpt-3.5-turbo-instruct", "text-embedding-3-small", "whisper-1", "dall-e-3", "omni-moderation-latest", "davinci-002", "babbage-002", "ft:gpt-4o:my-org::abc"];
  const { read, calls } = setup([ok({ data: listed.map((id) => ({ id, created: daysAgo(id === "o3" ? 400 : 5), shutdown_date: id === "o3" ? "2027-03-01" : undefined })) })]);
  const list = await read("openai");
  same(ids(list), ["chatgpt-4o-latest", "gpt-5.5", "o3", "o4-mini"], "ids");
  same(list.models[2], { id: "o3", name: "o3", contextWindow: null, inputPerMillion: null, outputPerMillion: null, isNew: false, retiresOn: "2027-03-01" }, "o3");
  assert(list.models[1].isNew && calls[0].headers.Authorization === `Bearer ${SECRET}`, "new, bearer");
});

Deno.test("models: DeepSeek reads name and context_window", async () => {
  const { read } = setup([ok({ data: [{ id: "deepseek-flash", name: "DeepSeek Flash", context_window: 128000 }, { id: "deepseek-draw", output_modalities: ["image"] }] })]);
  const list = await read("deepseek");
  same(ids(list), ["deepseek-flash"], "ids");
  assert(list.models[0].contextWindow === 128000 && list.suggested[0] === "deepseek-flash", "fields");
});

Deno.test("models: a list is reused for 10 minutes; refresh calls at most once every 30 seconds", async () => {
  const body = ok({ data: [{ id: "deepseek-flash" }] });
  const { read, calls, clock } = setup([body, body, body]);
  await Promise.all([read("deepseek"), read("deepseek")]);
  assert(calls.length === 1, "concurrent reads share one call");
  clock.time = START + 29_999; await read("deepseek", { refresh: true });
  assert(calls.length === 1, "refresh too soon");
  clock.time = START + 30_000; const fresh = await read("deepseek", { refresh: true });
  assert(calls.length === 2 && fresh.fetchedAt === "2026-12-24T08:00:30.000Z", "refresh");
  clock.time = START + 30_000 + 599_999; await read("deepseek");
  assert(calls.length === 2, "still cached");
  clock.time += 1; await read("deepseek");
  assert(calls.length === 3, "expired");
});

Deno.test("models: a failure returns the old list as stale, waits 30 seconds, then recovers", async () => {
  const body = ok({ data: [{ id: "deepseek-flash" }] });
  const { read, calls, clock } = setup([body, { status: 401, body: { error: { message: SECRET } } }, body]);
  await read("deepseek");
  clock.time += 60_000;
  const stale = await read("deepseek", { refresh: true });
  same([stale.state, stale.fetchedAt, ids(stale)], ["stale", "2026-12-24T08:00:00.000Z", ["deepseek-flash"]], "stale");
  assert((await read("deepseek", { refresh: true })).state === "stale" && calls.length === 2, "no second call at once");
  clock.time += 30_000;
  assert((await read("deepseek")).state === "ok" && calls.length === 3, "recovers");
});

Deno.test("models: failure states carry no key or provider message", async () => {
  const error = (status: number, value: Record<string, unknown>): Step => ({ status, body: { error: { message: "secret " + SECRET, ...value } } });
  const cases: Array<[ListProvider, Step, string]> = [
    ["anthropic", error(401, { type: "authentication_error" }), "bad_key"],
    ["gemini", error(400, { message: "API key not valid " + SECRET }), "bad_key"],
    ["gemini", error(403, { message: "billing disabled" }), "no_credit"],
    ["openai", error(403, {}), "bad_key"],
    ["openai", error(429, { code: "insufficient_quota" }), "no_credit"],
    ["openai", error(429, { code: "rate_limited" }), "unreachable"],
    ["deepseek", error(402, {}), "no_credit"],
    ["deepseek", error(500, {}), "unreachable"],
    ["deepseek", "down", "unreachable"],
    ["deepseek", ok("<html>not json"), "unreachable"],
    ["deepseek", ok({ data: [] }), "unreachable"],
    ["openrouter", error(401, {}), "unreachable"]
  ];
  for (const [provider, step, state] of cases) {
    const list = await setup([step]).read(provider);
    same(list, { provider, state, fetchedAt: null, models: [], suggested: [] }, `${provider} ${state}`);
    assert(!JSON.stringify(list).includes(SECRET), "no key");
  }
});

Deno.test("models: no key means not_configured without a call, except OpenRouter", async () => {
  for (const provider of LIST_PROVIDERS) {
    const { read, calls } = setup([ok({ data: [{ id: "a/b" }] })], "  ");
    const list = await read(provider);
    if (provider === "openrouter") assert(list.state === "ok", "public list");
    else assert(list.state === "not_configured" && calls.length === 0, provider);
  }
});

Deno.test("models: providers query and closest ids", () => {
  assert(requestedListProviders(null)?.length === 5, "all by default");
  same(requestedListProviders("openai,gemini,openai"), ["openai", "gemini"], "unique");
  assert(requestedListProviders("openai,groq") === null && requestedListProviders("") === null, "unknown or empty");
  const models = ["claude-opus-5-5", "claude-haiku-5-5", "claude-sonnet-5-5", "claude-sonnet-4-5", "gpt-5.5"].map((id) => ({ id }));
  same(closestModelIds("Claude-Sonet-5-5", models), ["claude-sonnet-5-5", "claude-sonnet-4-5", "claude-opus-5-5"], "typo");
  same(closestModelIds("onnet-zzzzzzz", models), [], "nothing near");
  same(closestModelIds("claude-sonnet-5-5x", models, 1), ["claude-sonnet-5-5"], "n");
});
