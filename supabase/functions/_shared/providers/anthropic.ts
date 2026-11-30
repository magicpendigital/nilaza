import {
  ModelProviderError,
  ModelProviderRequest,
  ModelProviderResponse,
  normalizeUsage,
  providerErrorFromResponse,
  providerTimeoutMs,
  readJsonResponse
} from "../model-provider.ts";

type AnthropicGeneration = "adaptive_fixed_sampling" | "adaptive" | "legacy";

/**
 * Model generations by request shape (Claude API docs checked 30/11/2026):
 * - 4.7 and later, every 5.x model, Fable and Mythos: adaptive thinking only, and temperature/top_p/top_k return 400.
 * - 4.6: adaptive thinking; sampling parameters still accepted.
 * - Older (4.5, 4.1, 4, 3.x): thinking {type: "enabled", budget_tokens >= 1024}; no effort parameter on Sonnet/Haiku 4.5.
 */
export function anthropicGeneration(model: string): AnthropicGeneration {
  const name = model.toLowerCase();
  if (/fable|mythos/.test(name)) return "adaptive_fixed_sampling";
  const match = name.match(/^claude-(?:opus|sonnet|haiku)-(\d+)(?:-(\d)(?!\d))?/);
  if (!match) return "legacy";
  const major = Number(match[1]);
  const minor = Number(match[2] ?? 0);
  if (major >= 5 || (major === 4 && minor >= 7)) return "adaptive_fixed_sampling";
  if (major === 4 && minor === 6) return "adaptive";
  return "legacy";
}

const EFFORT = { off: "low", minimal: "low", low: "low", medium: "medium", high: "high" } as const;
const THINKING_HEADROOM = { minimal: 1024, low: 1024, medium: 4096, high: 8192 } as const;

/**
 * Route reasoning → Anthropic request fields. No setting keeps the model default, except persona_chat where it means
 * off (same rule as the Gemini and OpenRouter adapters). Thinking tokens count toward max_tokens, so the visible
 * budget is raised by the thinking headroom instead of being eaten by it.
 */
export function anthropicReasoningFields(request: Pick<ModelProviderRequest, "model" | "reasoning" | "feature" | "temperature" | "maxOutputTokens">) {
  const generation = anthropicGeneration(request.model);
  const setting = request.reasoning ?? (request.feature === "persona_chat" ? { mode: "off" as const } : undefined);
  const thinkingOn = Boolean(setting && setting.mode !== "off");
  const headroom = thinkingOn && setting && setting.mode !== "off" ? setting.maxTokens ?? THINKING_HEADROOM[setting.mode] : 0;
  const fields: Record<string, unknown> = {};
  if (generation === "legacy") {
    if (thinkingOn) {
      const budget = Math.max(1024, headroom);
      fields.thinking = { type: "enabled", budget_tokens: budget };
      fields.max_tokens = request.maxOutputTokens + budget;
    } else {
      fields.max_tokens = request.maxOutputTokens;
      fields.temperature = request.temperature;
    }
    return fields;
  }
  fields.max_tokens = request.maxOutputTokens + headroom;
  if (setting) {
    // "off" omits thinking ({type: "disabled"} is rejected on some 5.x models) and asks for the lowest effort.
    if (thinkingOn) fields.thinking = { type: "adaptive" };
    fields.output_config = { effort: EFFORT[setting.mode] };
  }
  if (generation === "adaptive" && !thinkingOn) fields.temperature = request.temperature;
  return fields;
}

/** Newer Claude models have no JSON mode and no prefill; ask in the system prompt and strip a code fence if present. */
const JSON_ONLY_INSTRUCTION = "Return only one JSON object. Do not wrap it in a code block and do not add text before or after it.";

export function stripJsonFence(text: string) {
  const fenced = text.match(/^```(?:json)?\s*\n?([\s\S]*?)\n?```$/i);
  return fenced ? fenced[1].trim() : text;
}

export async function invokeAnthropic(request: ModelProviderRequest, apiKey: string): Promise<ModelProviderResponse> {
  if (!apiKey) {
    throw new ModelProviderError({
      provider: "anthropic",
      code: "missing_api_key",
      message: "ANTHROPIC_API_KEY is not configured.",
      retryable: true
    });
  }

  const startedAt = Date.now();
  const requestBody = {
    model: request.model,
    system: request.jsonMode ? `${request.system}\n\n${JSON_ONLY_INSTRUCTION}` : request.system,
    messages: request.messages.map((message) => ({ role: message.role, content: message.content })),
    ...anthropicReasoningFields(request)
  };
  request.traceHooks?.onRequest?.({
    url: "https://api.anthropic.com/v1/messages",
    method: "POST",
    body: requestBody
  });
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    signal: AbortSignal.timeout(providerTimeoutMs(request.feature, request.timeoutMs)),
    headers: {
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "Content-Type": "application/json"
    },
    body: JSON.stringify(requestBody)
  });
  const latencyMs = Date.now() - startedAt;
  const { text, json } = await readJsonResponse(response);
  request.traceHooks?.onResponse?.({
    status: response.status,
    body: json ?? { text: text.slice(0, 500) },
    latencyMs,
    requestId: response.headers.get("request-id") ?? json?.id
  });
  if (!response.ok) throw providerErrorFromResponse("anthropic", response.status, text);

  const stopReason = typeof json?.stop_reason === "string" ? json.stop_reason : undefined;
  // A refusal is the model's safety decision: never try another model with the same request (30/11/2026).
  if (stopReason === "refusal") {
    throw new ModelProviderError({
      provider: "anthropic",
      code: "provider_safety_block",
      message: "Anthropic declined the request (stop_reason refusal).",
      retryable: false,
      safetyBlocked: true
    });
  }
  // Only text blocks reach the user; thinking blocks stay hidden.
  const joined = (Array.isArray(json?.content) ? json.content : [])
    .filter((item: { type?: string }) => item?.type === "text")
    .map((item: { text?: string }) => (typeof item.text === "string" ? item.text : ""))
    .join("")
    .trim();
  const outputText = request.jsonMode ? stripJsonFence(joined) : joined;
  if (!outputText) {
    throw new ModelProviderError({
      provider: "anthropic",
      code: "malformed_response",
      message: `Anthropic response did not contain text content${stopReason ? ` (stop_reason ${stopReason})` : ""}.`,
      retryable: true
    });
  }
  if (stopReason === "max_tokens" && request.feature !== "persona_chat") {
    throw new ModelProviderError({
      provider: "anthropic",
      code: "malformed_response",
      message: "Anthropic response was cut off by the output token limit.",
      retryable: true
    });
  }

  return {
    text: outputText,
    provider: "anthropic",
    model: request.model,
    requestId: response.headers.get("request-id") ?? json?.id,
    latencyMs,
    usage: normalizeUsage({
      inputTokens: json?.usage?.input_tokens,
      outputTokens: json?.usage?.output_tokens
    }),
    finishReason: stopReason
  };
}
