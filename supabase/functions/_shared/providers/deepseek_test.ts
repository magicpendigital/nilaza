import { classifyProviderError, ModelProviderError, type ModelProviderRequest } from "../model-provider.ts";
import { deepSeekReasoningFields, invokeDeepSeek } from "./deepseek.ts";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

const base: ModelProviderRequest = {
  feature: "tarot_reading", provider: "deepseek", model: "deepseek-v4-flash", system: "system",
  messages: [{ role: "user", content: "hi" }], temperature: 0.6, maxOutputTokens: 600
};

Deno.test("DeepSeek: route reasoning switches thinking", () => {
  const f = (reasoning?: ModelProviderRequest["reasoning"], feature = "tarot_reading") =>
    deepSeekReasoningFields({ reasoning, feature, temperature: 0.6, maxOutputTokens: 600 }) as Record<string, any>;
  const off = f({ mode: "off" });
  assert(off.thinking?.type === "disabled" && off.temperature === 0.6 && !("reasoning_effort" in off), JSON.stringify(off));
  assert(f(undefined, "persona_chat").thinking?.type === "disabled", "persona chat default off");
  assert(!("thinking" in f()), "no setting keeps the model default");
  const medium = f({ mode: "medium", maxTokens: 1000 });
  assert(medium.thinking?.type === "enabled" && medium.reasoning_effort === "high" && medium.max_tokens === 1600 && !("temperature" in medium), JSON.stringify(medium));
  assert(f({ mode: "minimal" }).reasoning_effort === "low", "minimal maps to low");
});

Deno.test("DeepSeek: content_filter is a safety block", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (() => Promise.resolve(new Response(JSON.stringify({ choices: [{ message: { content: "" }, finish_reason: "content_filter" }] }), { status: 200 }))) as typeof fetch;
  try {
    const error = await invokeDeepSeek(base, "key").then(() => undefined, (e) => e) as ModelProviderError;
    assert(error?.safetyBlocked === true && classifyProviderError(error).moveOn === false, `got ${error?.code}`);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
