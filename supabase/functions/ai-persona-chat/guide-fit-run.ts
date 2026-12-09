// GR1 (2026-12-08): glue between ai-persona-chat and the guide-fit scorer / handoff summary, kept out of index.ts so the
// safety gates can be tested with fakes. Gates 1-3 of the design (crisis, 24 h after a safety reply, heavy distress) live
// here and in _shared/guide-fit.ts. Nothing here reads or stores message text; telemetry carries codes and numbers only.
import { safetyRedirectFor } from "../_shared/crisis-safety.ts";
import {
  type GuideFitDeps, type GuideFitOptions, type GuideFitResult, GUIDE_FIT_BUDGET_MS, guideFitMessages, guideFitRoute, scoreGuideFit
} from "../_shared/guide-fit.ts";
import {
  type HandoffSummaryDeps, HANDOFF_SUMMARY_BUDGET_MS, handoffSummaryRoute, summarizeHandoff
} from "../_shared/guide-fit-summary.ts";
import type { ModelRoute } from "../_shared/model-provider.ts";

export type GuideFitRunDeps = GuideFitDeps & {
  /** True when this account got a safety reply in the last 24 h; a read error is thrown and counts as "unknown". */
  recentSafetyReply: () => Promise<boolean>;
  /** Content-free telemetry (usage_events guide_fit_evaluated). Failures are ignored. */
  record: (metadata: Record<string, unknown>) => Promise<void> | void;
};

/** What `done.guide_fit` carries when the app asked and no suggestion came back in time or at all. */
export const GUIDE_FIT_NONE: GuideFitResult = Object.freeze({ status: "none", reason: "timeout" } as GuideFitResult);

/**
 * Runs the whole guide-fit check for one turn. Never throws. Order: crisis (no model call), safety reply within 24 h
 * (no model call; a read that fails counts as unsafe to suggest), then the scorer, which applies the distress gate.
 */
export async function runGuideFit(
  input: { baseRoute: ModelRoute; currentMessage: string; language: string; history: Array<{ role?: string; text?: string }> | undefined; options: GuideFitOptions },
  deps: GuideFitRunDeps
): Promise<GuideFitResult> {
  const finish = (result: GuideFitResult, extra: Record<string, unknown> = {}) => {
    try {
      void Promise.resolve(deps.record({
        status: result.status, reason: result.reason, topic: result.topic ?? null, sensitive: result.sensitive ?? null,
        target: result.target ?? null, template: result.template ?? null, memberCount: result.members?.length ?? 0, quiet: result.quiet === true, ...extra
      })).catch(() => undefined);
    } catch { /* telemetry never changes the answer */ }
    return result;
  };
  try {
    // Gate 1: a crisis message never reaches the scorer (index.ts has already answered it with the 115 card).
    if (safetyRedirectFor(input.currentMessage, input.language)) return finish({ status: "none", reason: "crisis", quiet: true });
    // Gate 2: 24 hours after any safety reply, this account sees no suggestion in any chat.
    let recent = true;
    try { recent = await deps.recentSafetyReply(); } catch { recent = true; }
    if (recent) return finish({ status: "none", reason: "recent_safety", quiet: true });
    const outcome = await scoreGuideFit({
      route: guideFitRoute(input.baseRoute),
      messages: guideFitMessages(input.history, input.currentMessage),
      options: input.options
    }, deps);
    return finish(outcome.result, {
      latencyMs: outcome.latencyMs, attempts: outcome.attempts, routeVersion: guideFitRoute(input.baseRoute).version,
      model: outcome.model, confidence: outcome.confidence === null ? null : Math.round(outcome.confidence * 100) / 100,
      budgetMs: GUIDE_FIT_BUDGET_MS
    });
  } catch {
    return finish({ status: "none", reason: "error" });
  }
}

/** The one suggestion a done event may carry: only for a reply that passed, otherwise none. */
export function guideFitForReply(result: GuideFitResult | null, moderationStatus: string): GuideFitResult {
  if (moderationStatus === "blocked") return { status: "none", reason: "blocked_output", quiet: true };
  if (moderationStatus !== "passed") return { status: "none", reason: "error" };
  return result ?? GUIDE_FIT_NONE;
}

export type HandoffSummaryRunDeps = HandoffSummaryDeps & { record: (metadata: Record<string, unknown>) => Promise<void> | void };

/** The summary action: null summary means "use the fallback of the last three messages" on the app. Never throws. */
export async function runHandoffSummary(
  input: { baseRoute: ModelRoute; history: Array<{ role?: string; text?: string }> | undefined; language: string },
  deps: HandoffSummaryRunDeps
): Promise<{ summary: string | null; reason: string }> {
  const lastUser = [...(input.history ?? [])].reverse().find(turn => turn?.role === "user" && typeof turn.text === "string")?.text ?? "";
  // A crisis message in the old chat is never carried; the app falls back and shows no suggestion anyway.
  if (lastUser && safetyRedirectFor(lastUser, input.language)) return { summary: null, reason: "safety" };
  const outcome = await summarizeHandoff({ route: handoffSummaryRoute(input.baseRoute), history: input.history, language: input.language, budgetMs: HANDOFF_SUMMARY_BUDGET_MS }, deps);
  try { void Promise.resolve(deps.record({ reason: outcome.reason, latencyMs: outcome.latencyMs, length: outcome.summary?.length ?? 0 })).catch(() => undefined); } catch { /* ignore */ }
  return { summary: outcome.summary, reason: outcome.reason };
}
