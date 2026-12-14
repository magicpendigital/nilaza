// 2026-12-14: an AI answer must have a home that outlives the Astrology screen. The request is never cancelled by
// leaving the screen, so a reading that finishes while the person is elsewhere is handed to the always-mounted App
// through these events and given back when Astrology opens again. Memory only: a server replay covers an app restart.
import type { AnswerCorrelation } from "../../../../../packages/ai-contracts/answer-provenance";
import type { AstrologyAiInsightResult, AstrologyAiInvocation } from "./astrologyAiInsight";
import type { SavedChart } from "./persistence";

export type AstrologyAiAway =
  | { state: "working"; report: SavedChart; question: string; factIds: readonly string[] }
  | { state: "ready"; report: SavedChart; question: string; factIds: readonly string[]; invocation: AstrologyAiInvocation; correlation: AnswerCorrelation; result: AstrologyAiInsightResult }
  | { state: "failed"; report: SavedChart; question: string; factIds: readonly string[]; code?: string };

export type AstrologyAiAwayEvent =
  | { type: "started"; report: SavedChart; question: string; factIds: readonly string[] }
  /** The screen is still open and took the answer (or the person moved on): nothing is left to hand back. */
  | { type: "settled"; ok: boolean }
  | { type: "ready"; invocation: AstrologyAiInvocation; correlation: AnswerCorrelation; result: AstrologyAiInsightResult }
  | { type: "failed"; code?: string }
  /** The reopened screen has shown the handed-back answer. */
  | { type: "consumed" };

/** Pure reducer so the hand-over rules are testable without rendering the app. */
export function reduceAstrologyAiAway(current: AstrologyAiAway | null, event: AstrologyAiAwayEvent): AstrologyAiAway | null {
  switch (event.type) {
    case "started":
      return { state: "working", report: event.report, question: event.question, factIds: event.factIds };
    case "settled":
    case "consumed":
      return null;
    case "ready":
      return current ? { ...current, state: "ready", invocation: event.invocation, correlation: event.correlation, result: event.result } : null;
    case "failed":
      return current ? { state: "failed", report: current.report, question: current.question, factIds: current.factIds, code: event.code } : null;
  }
}
