import {
  ModelProviderError,
  ModelProviderRequest,
  ModelProviderResponse,
  normalizeUsage,
  providerErrorFromResponse,
  PROVIDER_TIMEOUT_MS,
  providerTimeoutMs,
  readJsonResponse
} from "../model-provider.ts";

function geminiRole(role: "user" | "assistant") {
  return role === "assistant" ? "model" : "user";
}

// Finish reasons that mean Google refused the content. Anything else with no text (MAX_TOKENS when thinking used the
// whole output budget, STOP, OTHER, RECITATION…) is a format failure the route may try the next step on (30/11/2026).
const GEMINI_SAFETY_FINISH = new Set(["SAFETY", "BLOCKLIST", "PROHIBITED_CONTENT", "SPII", "IMAGE_SAFETY"]);

const REASONING_BUDGET = { minimal: 512, low: 1024, medium: 4096, high: 8192 } as const;

/**
 * Route reasoning → Gemini thinkingConfig (docs checked 30/11/2026, ai.google.dev/gemini-api/docs/generate-content/thinking):
 * 2.5 models take thinkingBudget (Pro 128–32768 and cannot turn off; Flash 0–24576; Flash-Lite 512–24576, 0 = off);
 * Gemini 3 and later take thinkingLevel (Pro has no "minimal"). The two fields together are a 400 error.
 * No setting on persona_chat means off, the same rule the OpenRouter adapter applies.
 */
export function geminiThinkingConfig(request: Pick<ModelProviderRequest, "model" | "reasoning" | "feature">) {
  const setting = request.reasoning ?? (request.feature === "persona_chat" ? { mode: "off" as const } : undefined);
  if (!setting) return undefined;
  const model = request.model.toLowerCase();
  const pro = model.includes("pro");
  if (/^gemini-(1\.|2\.)/.test(model)) {
    const lite = model.includes("lite");
    const [min, max] = pro ? [128, 32768] : lite ? [512, 24576] : [1, 24576];
    if (setting.mode === "off") return { thinkingBudget: pro ? 128 : 0 };
    const wanted = setting.maxTokens ?? REASONING_BUDGET[setting.mode];
    return { thinkingBudget: Math.min(max, Math.max(min, wanted)) };
  }
  const level = setting.mode === "off" || setting.mode === "minimal" ? (pro ? "low" : "minimal") : setting.mode;
  return { thinkingLevel: level };
}

export async function invokeGemini(request: ModelProviderRequest, apiKey: string): Promise<ModelProviderResponse> {
  if (!apiKey) {
    throw new ModelProviderError({
      provider: "gemini",
      code: "missing_api_key",
      message: "GEMINI_API_KEY is not configured.",
      retryable: true
    });
  }

  const startedAt = Date.now();
  const thinkingConfig = geminiThinkingConfig(request);
  // LLM phase 0: the key travels in a header, never in the URL (URLs end up in logs).
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(request.model)}:generateContent`;
  const requestBody = {
    systemInstruction: {
      parts: [{ text: request.system }]
    },
    contents: request.messages.map((message) => ({
      role: geminiRole(message.role),
      parts: [{ text: message.content }]
    })),
    generationConfig: {
      temperature: request.temperature,
      maxOutputTokens: request.maxOutputTokens,
      ...(request.jsonMode ? { responseMimeType: "application/json" } : {}),
      ...(thinkingConfig ? { thinkingConfig } : {})
    }
  };
  request.traceHooks?.onRequest?.({
    url,
    method: "POST",
    body: requestBody
  });
  const response = await fetch(url, {
    method: "POST",
    signal: AbortSignal.timeout(providerTimeoutMs(request.feature, request.timeoutMs)),
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey
    },
    body: JSON.stringify(requestBody)
  });
  const latencyMs = Date.now() - startedAt;
  const { text, json } = await readJsonResponse(response);
  request.traceHooks?.onResponse?.({
    status: response.status,
    body: json ?? { text: text.slice(0, 500) },
    latencyMs,
    requestId: response.headers.get("x-request-id") ?? undefined
  });
  if (!response.ok) throw providerErrorFromResponse("gemini", response.status, text);

  const finishReason = typeof json?.candidates?.[0]?.finishReason === "string" ? json.candidates[0].finishReason : undefined;
  const outputText = (json?.candidates?.[0]?.content?.parts ?? [])
    .filter((part: { thought?: boolean }) => part?.thought !== true)
    .map((part: { text?: string }) => part.text ?? "")
    .join("")
    .trim();
  if (!outputText) {
    const promptBlock = json?.promptFeedback?.blockReason;
    const blockReason = promptBlock ?? (finishReason && GEMINI_SAFETY_FINISH.has(finishReason) ? finishReason : undefined);
    throw new ModelProviderError({
      provider: "gemini",
      code: blockReason ? "provider_safety_block" : "malformed_response",
      message: blockReason ? `Gemini blocked generation: ${blockReason}`
        : `Gemini response did not contain text${finishReason ? ` (finishReason ${finishReason})` : ""}.`,
      retryable: !blockReason,
      safetyBlocked: Boolean(blockReason)
    });
  }
  // A reply cut off by the output limit cannot be parsed; let the route fall back (same rule as OpenRouter).
  if (finishReason === "MAX_TOKENS" && request.feature !== "persona_chat") {
    throw new ModelProviderError({
      provider: "gemini",
      code: "malformed_response",
      message: "Gemini response was cut off by the output token limit.",
      retryable: true
    });
  }

  return {
    text: outputText,
    provider: "gemini",
    model: request.model,
    requestId: response.headers.get("x-request-id") ?? undefined,
    latencyMs,
    usage: normalizeUsage({
      inputTokens: json?.usageMetadata?.promptTokenCount,
      outputTokens: json?.usageMetadata?.candidatesTokenCount,
      totalTokens: json?.usageMetadata?.totalTokenCount
    }),
    finishReason
  };
}
