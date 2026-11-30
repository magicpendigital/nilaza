import { classifyProviderError, ModelProviderError, type ModelProviderRequest } from "../model-provider.ts";
import { geminiThinkingConfig, invokeGemini } from "./gemini.ts";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

const base: ModelProviderRequest = {
  feature: "tarot_reading", provider: "gemini", model: "gemini-2.5-flash", system: "system",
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
    const result = await invokeGemini({ ...base, ...request }, "key").then((value) => ({ value }), (error) => ({ error }));
    return { ...result, sent };
  } finally {
    globalThis.fetch = originalFetch;
  }
}

Deno.test("Gemini: empty text cut by MAX_TOKENS is a format error that moves on, not a safety block", async () => {
  const { error } = await call({ candidates: [{ content: { parts: [] }, finishReason: "MAX_TOKENS" }] }) as { error: ModelProviderError };
  assert(error instanceof ModelProviderError, "expected a provider error");
  assert(error.code === "malformed_response" && !error.safetyBlocked, `got ${error.code}`);
  assert(classifyProviderError(error).moveOn === true, "chain must move to the next step");
});

Deno.test("Gemini: real safety finish reasons and prompt blocks stay safety blocks", async () => {
  for (const body of [
    { candidates: [{ finishReason: "SAFETY" }] },
    { candidates: [{ finishReason: "PROHIBITED_CONTENT" }] },
    { promptFeedback: { blockReason: "OTHER" }, candidates: [] }
  ]) {
    const { error } = await call(body) as { error: ModelProviderError };
    assert(error?.safetyBlocked === true, `expected safety block for ${JSON.stringify(body)}`);
    assert(classifyProviderError(error).moveOn === false, "a safety block never moves on");
  }
});

Deno.test("Gemini: a JSON reply cut by MAX_TOKENS falls back; persona chat keeps its partial text", async () => {
  const body = { candidates: [{ content: { parts: [{ text: "{\"a\":" }] }, finishReason: "MAX_TOKENS" }] };
  const cut = await call(body) as { error: ModelProviderError };
  assert(cut.error?.code === "malformed_response", "non-chat cut reply must be a format error");
  const chat = await call({ candidates: [{ content: { parts: [{ text: "Xin chào" }] }, finishReason: "MAX_TOKENS" }] }, { feature: "persona_chat" }) as { value: { text: string } };
  assert(chat.value?.text === "Xin chào", "persona chat keeps partial text");
});

Deno.test("Gemini: thought parts are not shown to the user", async () => {
  const { value } = await call({ candidates: [{ content: { parts: [{ text: "hidden plan", thought: true }, { text: "Câu trả lời" }] }, finishReason: "STOP" }] }) as { value: { text: string } };
  assert(value.text === "Câu trả lời", `got ${value.text}`);
});

Deno.test("Gemini: route reasoning reaches generationConfig.thinkingConfig", async () => {
  const { sent } = await call({ candidates: [{ content: { parts: [{ text: "ok" }] }, finishReason: "STOP" }] }, { reasoning: { mode: "off" } });
  assert(sent.generationConfig?.thinkingConfig?.thinkingBudget === 0, JSON.stringify(sent.generationConfig));
  const none = await call({ candidates: [{ content: { parts: [{ text: "ok" }] }, finishReason: "STOP" }] });
  assert(none.sent.generationConfig?.thinkingConfig === undefined, "no setting outside persona chat keeps the model default");
});

Deno.test("Gemini thinking map follows the documented ranges", () => {
  const cfg = (model: string, reasoning?: ModelProviderRequest["reasoning"], feature = "tarot_reading") => geminiThinkingConfig({ model, reasoning, feature });
  assert(cfg("gemini-2.5-flash", { mode: "off" })?.thinkingBudget === 0, "flash off");
  assert(cfg("gemini-2.5-pro", { mode: "off" })?.thinkingBudget === 128, "pro cannot turn off: minimum 128");
  assert(cfg("gemini-2.5-flash-lite", { mode: "low", maxTokens: 100 })?.thinkingBudget === 512, "flash-lite minimum 512 when on");
  assert(cfg("gemini-2.5-flash", { mode: "high", maxTokens: 99999 })?.thinkingBudget === 24576, "flash maximum");
  assert(cfg("gemini-2.5-flash", undefined, "persona_chat")?.thinkingBudget === 0, "persona chat default off");
  assert(cfg("gemini-2.5-flash", undefined) === undefined, "no setting keeps the default");
  const three = cfg("gemini-3.5-flash", { mode: "off" }) as Record<string, unknown>;
  assert(three.thinkingLevel === "minimal" && !("thinkingBudget" in three), "Gemini 3+ uses thinkingLevel only");
  assert((cfg("gemini-3.1-pro", { mode: "minimal" }) as Record<string, unknown>).thinkingLevel === "low", "Gemini 3 Pro has no minimal");
  assert((cfg("gemini-3.5-flash", { mode: "high", maxTokens: 4000 }) as Record<string, unknown>).thinkingLevel === "high", "level from mode");
});
