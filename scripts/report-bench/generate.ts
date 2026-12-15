// Lot P0: one model call through the production router path (generateWithModelRoute with an explicit route and no
// database client), guarded by the spend cap. Strategies only see the small `Generate` type, so tests can fake it.
import { generateWithModelRoute } from "../../supabase/functions/_shared/model-router.ts";
import type { ModelRoute, ModelRouteStep } from "../../supabase/functions/_shared/model-provider.ts";
import { callCost, defaultProviderRegistry, type ProviderRegistry } from "../../supabase/functions/_shared/provider-registry.ts";
import { isIncompleteAnswerFinishReason } from "../../packages/ai-contracts/answer-provenance.ts";
import { BudgetGuard, projectStepMicro } from "./budget.ts";

export type ProviderId = "openrouter" | "anthropic";
export type ModelRef = { provider: ProviderId; model: string };
export type Role = "single" | "blueprint" | "writer" | "writer_retry" | "editor";

export function parseModelRef(text: string): ModelRef {
  const at = text.indexOf(":");
  const provider = text.slice(0, at);
  const model = text.slice(at + 1);
  if (at <= 0 || (provider !== "openrouter" && provider !== "anthropic") || !/^[A-Za-z0-9._\/-]{3,80}$/.test(model)) {
    throw new Error(`model reference must look like openrouter:vendor/model or anthropic:model, got "${text}"`);
  }
  return { provider, model };
}

export type CallSpec = {
  label: string;
  role: Role;
  /** The first step answers; a later step is tried only when the first fails or its answer is rejected. */
  steps: ModelRef[];
  system: string;
  user: string;
  maxTokens: number;
  temperature: number;
  jsonMode: boolean;
  timeoutMs: number;
  /** Returns a content-free rejection code, or undefined when the answer is usable. Runs inside the router. */
  accept?: (text: string) => string | undefined;
};

export type CallResult = {
  label: string;
  role: Role;
  ok: boolean;
  text: string;
  reason?: string;
  costMicro: number;
  costSource: "reported" | "estimated" | "projected";
  latencyMs: number;
  provider: string;
  model: string;
  attempts: number;
};

export type Generate = (spec: CallSpec) => Promise<CallResult>;

/** The only environment variables the bench lets the router read. */
export const BENCH_ENV_KEYS = ["OPENROUTER_API_KEY", "ANTHROPIC_API_KEY"] as const;

/** Production's own provider table, except that direct Anthropic is allowed for this experiment (synthetic data only). */
export function benchProviderRegistry(): ProviderRegistry {
  const registry = defaultProviderRegistry();
  const anthropic = registry.get("anthropic");
  if (anthropic) registry.set("anthropic", { ...anthropic, enabled: true, allowedDataClass: "sensitive" });
  return registry;
}

export function buildRoute(spec: CallSpec): ModelRoute {
  const steps: ModelRouteStep[] = spec.steps.map((ref) => ({
    provider: ref.provider, model: ref.model, timeoutMs: spec.timeoutMs, maxTokens: spec.maxTokens,
    temperature: spec.temperature, jsonMode: spec.jsonMode, reasoning: { mode: "off" }
  }));
  const [first, second] = spec.steps;
  return {
    feature: "numerology_report", version: `report-bench-${spec.label}`, status: "experimental",
    primaryProvider: first.provider, primaryModel: first.model,
    ...(second ? { fallbackProvider: second.provider, fallbackModel: second.model } : {}),
    temperature: spec.temperature, maxOutputTokens: spec.maxTokens, responseSchema: "numerology_report_v1",
    fallbackWhen: ["missing_api_key", "provider_timeout", "rate_limit", "provider_5xx", "malformed_response"],
    safetyPolicy: { approvedBlocksOnly: true, blockDeterministicPredictions: true, reasoning: { mode: "off" } },
    steps, totalDeadlineMs: Math.min(140_000, Math.max(5_000, spec.timeoutMs * steps.length))
  };
}

export function projectCallMicro(spec: CallSpec): number {
  const chars = spec.system.length + spec.user.length;
  return spec.steps.reduce((sum, ref) => sum + projectStepMicro(ref.provider, ref.model, chars, spec.maxTokens), 0);
}

type Attempt = { provider: string; model: string; ok: boolean; resolvedModel?: string; billingReceipt?: { costUsd?: number | null } };

/** Receipts when every attempt has one; else tokens x book price for a single attempt; else the projection (never less). */
export function costOfGeneration(
  result: { attempts?: Attempt[]; usage?: { inputTokens?: number; outputTokens?: number } },
  projectedMicro: number
): { micro: number; source: CallResult["costSource"] } {
  const attempts = result.attempts ?? [];
  if (attempts.length && attempts.every((attempt) => typeof attempt.billingReceipt?.costUsd === "number" && Number.isFinite(attempt.billingReceipt.costUsd))) {
    return { micro: attempts.reduce((sum, attempt) => sum + Math.round((attempt.billingReceipt!.costUsd as number) * 1_000_000), 0), source: "reported" };
  }
  if (attempts.length === 1) {
    const [only] = attempts;
    const cost = callCost({
      provider: only.provider as never, model: only.model, resolvedModel: only.resolvedModel,
      inputTokens: result.usage?.inputTokens ?? null, outputTokens: result.usage?.outputTokens ?? null
    });
    if (cost.costMicro !== null) return { micro: Math.min(cost.costMicro, projectedMicro), source: "estimated" };
  }
  return { micro: projectedMicro, source: "projected" };
}

export function createGenerate(guard: BudgetGuard, deps: { env?: (key: string) => string | undefined; registry?: ProviderRegistry } = {}): Generate {
  const readEnv = deps.env ?? ((key: string) => (typeof Deno !== "undefined" ? Deno.env.get(key) : undefined));
  // Any other name answers "" (not set) instead of undefined: shared helpers fall back to Deno.env.get on undefined, which a
  // narrow --allow-env would refuse and which would let them read variables the bench never meant to expose.
  const env = { get: (key: string) => (BENCH_ENV_KEYS as readonly string[]).includes(key) ? readEnv(key) : "" };
  const registry = deps.registry ?? benchProviderRegistry();
  return async (spec) => {
    const projected = projectCallMicro(spec);
    const ticket = guard.reserve(projected);
    const started = performance.now();
    try {
      const result = await generateWithModelRoute({
        feature: "numerology_report", route: buildRoute(spec), supabase: null, env, providerRegistry: registry,
        costCapMicro: projected, strictTraceRedaction: true,
        system: spec.system, messages: [{ role: "user", content: spec.user }], fallbackText: "",
        acceptOutput: (text, finishReason) => isIncompleteAnswerFinishReason(finishReason) ? "incomplete" : spec.accept?.(text)
      });
      const latencyMs = Math.round(performance.now() - started);
      const cost = costOfGeneration(result as never, projected);
      guard.settle(ticket, cost.source === "projected" ? null : cost.micro);
      const reason = result.moderationStatus !== "passed" ? `moderation_${result.moderationStatus}`
        : isIncompleteAnswerFinishReason(result.finishReason) ? "incomplete"
        : result.outcome === "canned" || !result.text.trim() ? "no_answer"
        : spec.accept?.(result.text);
      const last = result.attempts?.[result.attempts.length - 1];
      return {
        label: spec.label, role: spec.role, ok: reason === undefined, text: result.text, ...(reason ? { reason } : {}),
        costMicro: cost.micro, costSource: cost.source, latencyMs,
        provider: String(result.provider), model: last?.resolvedModel ?? result.model, attempts: result.attempts?.length ?? 1
      };
    } catch {
      // The call may have been paid for before it failed: keep the projection counted.
      guard.settle(ticket, null);
      return {
        label: spec.label, role: spec.role, ok: false, text: "", reason: "call_failed", costMicro: projected, costSource: "projected",
        latencyMs: Math.round(performance.now() - started), provider: spec.steps[0].provider, model: spec.steps[0].model, attempts: 1
      };
    }
  };
}
