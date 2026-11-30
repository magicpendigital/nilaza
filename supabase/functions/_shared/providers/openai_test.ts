import { classifyProviderError, ModelProviderError, type ModelProviderRequest } from "../model-provider.ts";
import { invokeOpenAI, openAIReasoningFields } from "./openai.ts";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

const base: ModelProviderRequest = {
  feature: "tarot_reading", provider: "openai", model: "gpt-5-mini", system: "system",
  messages: [{ role: "user", content: "hi" }], temperature: 0.6, maxOutputTokens: 600
};

async function call(body: unknown, request: Partial<ModelProviderRequest> = {}) {
  const originalFetch = globalThis.fetch;
  let sent: Record<string, any> = {};
  globalThis.fetch = ((_url: string, init?: RequestInit) => {
    sent = JSON.parse(String(init?.body ?? "{}"));
    return Promise.resolve(new Response(JSON.stringify(body), { status: 200 }));
  }) as typeof fetch;
  try {
    const result = await invokeOpenAI({ ...base, ...request }, "key").then((value) => ({ value }), (error) => ({ error }));
    return { ...result, sent };
  } finally {
    globalThis.fetch = originalFetch;
  }
}

const reply = (content: string | null, finish = "stop", extra: Record<string, unknown> = {}) => ({ choices: [{ message: { content, ...extra }, finish_reason: finish }] });

Deno.test("OpenAI: reasoning models get reasoning_effort and no temperature; older models keep temperature", () => {
  const f = (model: string, reasoning?: ModelProviderRequest["reasoning"], feature = "tarot_reading") =>
    openAIReasoningFields({ model, reasoning, feature, temperature: 0.6, maxOutputTokens: 600 }) as Record<string, any>;
  const off = f("gpt-5-mini", { mode: "off" });
  assert(off.reasoning_effort === "low" && !("temperature" in off) && off.max_completion_tokens === 600, JSON.stringify(off));
  assert(f("o4-mini", { mode: "high", maxTokens: 2000 }).max_completion_tokens === 2600, "reasoning budget added");
  assert(!("reasoning_effort" in f("gpt-5-mini")), "no setting keeps the default effort");
  assert(f("gpt-5-mini", undefined, "persona_chat").reasoning_effort === "low", "persona chat default off");
  const old = f("gpt-4.1-mini", { mode: "high" });
  assert(old.temperature === 0.6 && !("reasoning_effort" in old) && old.max_completion_tokens === 600, JSON.stringify(old));
});

Deno.test("OpenAI: request never sends deprecated max_tokens", async () => {
  const { sent } = await call(reply("ok"), { jsonMode: true });
  assert(!("max_tokens" in sent) && sent.max_completion_tokens === 600 && sent.response_format?.type === "json_object", JSON.stringify(sent));
});

Deno.test("OpenAI: content filter and refusal are safety blocks; cut and empty replies move on", async () => {
  for (const body of [reply(null, "content_filter"), reply(null, "stop", { refusal: "Cannot help with that." })]) {
    const { error } = await call(body) as { error: ModelProviderError };
    assert(error?.safetyBlocked === true && classifyProviderError(error).moveOn === false, JSON.stringify(body));
  }
  const cut = await call(reply("{\"a\":", "length")) as { error: ModelProviderError };
  assert(cut.error?.code === "malformed_response" && classifyProviderError(cut.error).moveOn === true, "cut moves on");
  const empty = await call(reply("", "length")) as { error: ModelProviderError };
  assert(empty.error?.code === "malformed_response", "reasoning used the whole budget");
  const chat = await call(reply("Xin chào", "length"), { feature: "persona_chat" }) as { value: { text: string } };
  assert(chat.value?.text === "Xin chào", "persona chat keeps partial text");
});
