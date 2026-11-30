import {
  ModelProviderError,
  ModelProviderRequest,
  ModelProviderResponse,
  firstText,
  normalizeUsage,
  providerErrorFromResponse,
  PROVIDER_TIMEOUT_MS,
  providerTimeoutMs,
  readJsonResponse
} from "../model-provider.ts";

function extractOutputText(json: any) {
  if (typeof json?.output_text === "string") return json.output_text;
  const output = Array.isArray(json?.output) ? json.output : [];
  const parts: string[] = [];
  for (const item of output) {
    const content = Array.isArray(item?.content) ? item.content : [];
    for (const contentItem of content) {
      const text = firstText(contentItem?.text, contentItem?.transcript);
      if (text) parts.push(text);
    }
  }
  return parts.join("\n").trim();
}

/** o-series and GPT-5 and later reason; older chat models (gpt-4*, gpt-3.5, chatgpt-4o) do not. */
export function openAIReasoningModel(model: string) {
  return !/^(gpt-3|gpt-4|chatgpt-4o)/i.test(model);
}

const OPENAI_EFFORT = { off: "low", minimal: "low", low: "low", medium: "medium", high: "high" } as const;

/**
 * Route reasoning → Chat Completions fields (docs checked 30/11/2026): max_completion_tokens replaces the deprecated
 * max_tokens and also counts reasoning tokens; reasoning models reject a non-default temperature. "none" and
 * "minimal" are not accepted by every model, so off/minimal map to "low", which all reasoning models take.
 * No setting outside persona_chat keeps the model default effort.
 */
export function openAIReasoningFields(request: Pick<ModelProviderRequest, "model" | "reasoning" | "feature" | "temperature" | "maxOutputTokens">) {
  if (!openAIReasoningModel(request.model)) {
    return { temperature: request.temperature, max_completion_tokens: request.maxOutputTokens };
  }
  const setting = request.reasoning ?? (request.feature === "persona_chat" ? { mode: "off" as const } : undefined);
  return {
    max_completion_tokens: request.maxOutputTokens + (setting?.maxTokens ?? 0),
    ...(setting ? { reasoning_effort: OPENAI_EFFORT[setting.mode] } : {})
  };
}

export async function invokeOpenAI(request: ModelProviderRequest, apiKey: string): Promise<ModelProviderResponse> {
  if (!apiKey) {
    throw new ModelProviderError({
      provider: "openai",
      code: "missing_api_key",
      message: "OPENAI_API_KEY is not configured.",
      retryable: true
    });
  }

  const startedAt = Date.now();
  const requestBody = {
    model: request.model,
    messages: [
      { role: "system", content: request.system },
      ...request.messages.map((message) => ({
        role: message.role,
        content: message.content
      }))
    ],
    ...openAIReasoningFields(request),
    ...(request.jsonMode ? { response_format: { type: "json_object" } } : {})
  };
  request.traceHooks?.onRequest?.({
    url: "https://api.openai.com/v1/chat/completions",
    method: "POST",
    body: requestBody
  });
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    signal: AbortSignal.timeout(providerTimeoutMs(request.feature, request.timeoutMs)),
    headers: {
      Authorization: `Bearer ${apiKey}`,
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
    requestId: response.headers.get("x-request-id") ?? json?.id
  });
  if (!response.ok) throw providerErrorFromResponse("openai", response.status, text);

  const choice = json?.choices?.[0];
  const finishReason = typeof choice?.finish_reason === "string" ? choice.finish_reason : undefined;
  if (finishReason === "content_filter" || typeof choice?.message?.refusal === "string" && choice.message.refusal) {
    throw new ModelProviderError({
      provider: "openai",
      code: "provider_safety_block",
      message: `OpenAI declined the request (${finishReason === "content_filter" ? "content_filter" : "refusal"}).`,
      retryable: false,
      safetyBlocked: true
    });
  }
  const outputText = typeof choice?.message?.content === "string" ? choice.message.content.trim() : "";
  if (!outputText) {
    throw new ModelProviderError({
      provider: "openai",
      code: "malformed_response",
      message: `OpenAI response did not contain output text${finishReason ? ` (finish_reason ${finishReason})` : ""}.`,
      retryable: true
    });
  }
  // Same rule as the other adapters: a cut reply cannot be parsed, so the route may try its next step.
  if (finishReason === "length" && request.feature !== "persona_chat") {
    throw new ModelProviderError({
      provider: "openai",
      code: "malformed_response",
      message: "OpenAI response was cut off by the output token limit.",
      retryable: true
    });
  }

  return {
    text: outputText,
    provider: "openai",
    model: request.model,
    requestId: response.headers.get("x-request-id") ?? json?.id,
    latencyMs,
    usage: normalizeUsage({
      inputTokens: json?.usage?.prompt_tokens,
      outputTokens: json?.usage?.completion_tokens,
      totalTokens: json?.usage?.total_tokens
    }),
    finishReason
  };
}
