import { classifyProviderError, ModelProviderError, type ModelProviderRequest } from "../model-provider.ts";
import { anthropicGeneration, anthropicReasoningFields, invokeAnthropic } from "./anthropic.ts";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

const base: ModelProviderRequest = {
  feature: "tarot_reading", provider: "anthropic", model: "claude-sonnet-5-5", system: "system",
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
    const result = await invokeAnthropic({ ...base, ...request }, "key").then((value) => ({ value }), (error) => ({ error }));
    return { ...result, sent };
  } finally {
    globalThis.fetch = originalFetch;
  }
}

const ok = (text: string, stop = "end_turn") => ({ content: [{ type: "text", text }], stop_reason: stop });

Deno.test("Anthropic: model generations follow the documented request shapes", () => {
  for (const m of ["claude-opus-5-5", "claude-sonnet-5", "claude-haiku-5-5", "claude-opus-4-7", "claude-opus-4-8", "claude-fable-5-2", "claude-mythos-1"]) {
    assert(anthropicGeneration(m) === "adaptive_fixed_sampling", m);
  }
  assert(anthropicGeneration("claude-sonnet-4-6") === "adaptive", "4.6");
  for (const m of ["claude-haiku-4-5", "claude-sonnet-4-5-20250929", "claude-sonnet-4-20250514", "claude-3-5-haiku-latest"]) {
    assert(anthropicGeneration(m) === "legacy", m);
  }
});

Deno.test("Anthropic: reasoning fields per generation", () => {
  const f = (model: string, reasoning?: ModelProviderRequest["reasoning"], feature = "tarot_reading") =>
    anthropicReasoningFields({ model, reasoning, feature, temperature: 0.6, maxOutputTokens: 600 }) as Record<string, any>;
  const offNew = f("claude-sonnet-5-5", { mode: "off" });
  assert(!("thinking" in offNew) && offNew.output_config?.effort === "low" && !("temperature" in offNew) && offNew.max_tokens === 600, JSON.stringify(offNew));
  const highNew = f("claude-opus-5-5", { mode: "high" });
  assert(highNew.thinking?.type === "adaptive" && highNew.output_config?.effort === "high" && highNew.max_tokens === 600 + 8192, JSON.stringify(highNew));
  assert(!("budget_tokens" in (highNew.thinking ?? {})), "no budget_tokens on new models");
  const defaultNew = f("claude-sonnet-5-5");
  assert(!("thinking" in defaultNew) && !("output_config" in defaultNew) && !("temperature" in defaultNew), "no setting keeps default, never temperature on 5.x");
  assert(f("claude-sonnet-4-6").temperature === 0.6, "4.6 keeps temperature without thinking");
  assert(!("temperature" in f("claude-sonnet-4-6", { mode: "medium" })), "4.6 drops temperature while thinking");
  const legacy = f("claude-haiku-4-5", { mode: "low", maxTokens: 200 });
  assert(legacy.thinking?.type === "enabled" && legacy.thinking.budget_tokens === 1024 && legacy.max_tokens === 1624 && !("temperature" in legacy) && !("output_config" in legacy), JSON.stringify(legacy));
  const legacyOff = f("claude-haiku-4-5", undefined, "persona_chat");
  assert(!("thinking" in legacyOff) && legacyOff.temperature === 0.6, "persona chat default off");
  assert(f("claude-sonnet-5-5", undefined, "persona_chat").output_config?.effort === "low", "persona chat default off on new models");
});

// Sonnet 5.6 (Claude docs checked 28/12/2026): thinking is always on and cannot be disabled; "disabled" and "between_tools"
// both return 400, so "off" must only lower the effort and never send a thinking field.
Deno.test("Anthropic: claude-sonnet-5-6 never sends a thinking switch-off and keeps the 5.x request shape", () => {
  const f = (reasoning?: ModelProviderRequest["reasoning"], feature = "persona_chat") =>
    anthropicReasoningFields({ model: "claude-sonnet-5-6", reasoning, feature, temperature: 0.6, maxOutputTokens: 600 }) as Record<string, any>;
  assert(anthropicGeneration("claude-sonnet-5-6") === "adaptive_fixed_sampling", "5.6 is a fixed-sampling adaptive model");
  const off = f({ mode: "off" });
  assert(!("thinking" in off) && off.output_config?.effort === "low" && !("temperature" in off) && off.max_tokens === 600, JSON.stringify(off));
  const chat = f(undefined);
  assert(!("thinking" in chat) && chat.output_config?.effort === "low", "persona chat default stays low effort: " + JSON.stringify(chat));
  const high = f({ mode: "high" }, "tarot_reading");
  assert(high.thinking?.type === "adaptive" && high.output_config?.effort === "high" && !("budget_tokens" in (high.thinking ?? {})), JSON.stringify(high));
  assert(!JSON.stringify([off, chat, high]).includes("between_tools") && !JSON.stringify([off, chat, high]).includes("disabled"), "no switch-off value is ever sent");
});

Deno.test("Anthropic: refusal is a safety block that never moves on", async () => {
  const { error } = await call({ content: [], stop_reason: "refusal" }) as { error: ModelProviderError };
  assert(error?.safetyBlocked === true && error.code === "provider_safety_block", `got ${error?.code}`);
  assert(classifyProviderError(error).moveOn === false, "a refusal never moves on");
});

Deno.test("Anthropic: cut reply falls back outside persona chat; thinking blocks hidden", async () => {
  const cut = await call(ok("{\"a\":", "max_tokens")) as { error: ModelProviderError };
  assert(cut.error?.code === "malformed_response" && classifyProviderError(cut.error).moveOn === true, "cut reply moves on");
  const chat = await call(ok("Xin chào", "max_tokens"), { feature: "persona_chat" }) as { value: { text: string } };
  assert(chat.value?.text === "Xin chào", "persona chat keeps partial text");
  const thought = await call({ content: [{ type: "thinking", thinking: "plan" }, { type: "text", text: "Câu trả lời" }], stop_reason: "end_turn" }) as { value: { text: string } };
  assert(thought.value?.text === "Câu trả lời", "only text blocks shown");
});

Deno.test("Anthropic: JSON mode asks in the system prompt and strips a code fence", async () => {
  const { value, sent } = await call(ok("```json\n{\"a\":1}\n```"), { jsonMode: true }) as { value: { text: string }; sent: Record<string, any> };
  assert(String(sent.system).includes("Return only one JSON object"), "instruction appended");
  assert(value.text === "{\"a\":1}", `got ${value.text}`);
  const plain = await call(ok("```json\n{}\n```")) as { value: { text: string } };
  assert(plain.value.text.startsWith("```"), "no stripping outside JSON mode");
});
