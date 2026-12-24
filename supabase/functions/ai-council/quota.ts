// Lô 2.1 (2026-12-18): AI Council claims its daily allowance atomically BEFORE any model work.
//
// Before: the function counted today's ai_council_turn_generated rows and wrote one more only after the model had
// answered, so simultaneous requests all passed the count and each one paid for a model call. Now every turn is
// claimed through public.nilaza_claim_daily_attempt (migration 20261201090000, already used by chat, Oracle, Tarot,
// daily insight and numerology): count and insert run in one transaction under a per-(account, event) advisory lock.
//
// Allowance (unchanged meaning, packages/agent-config/account-tier-policy.json + Admin ai_feature_configs):
//   - openings: at most dailyCouncils per Vietnam day (a council opens with a question that has no history);
//   - all turns (openings + follow-ups): at most dailyCouncils * (1 + followUpsPerCouncil) per Vietnam day.
// An opening claims the opening counter first, then the turn counter; if the turn counter refuses, the opening claim
// is released at once. Refusals answer with the same codes as before (daily_council_limit, daily_followup_limit).
//
// Refund ("hoàn lượt"): the claim RPC only counts and inserts. A claim whose turn produced no usable AI answer (the
// router's canned fallback, unreadable output, or an error after the claim) is released by writing one
// ai_council_turn_released row; the next claim's limit grows by the number of released rows, capped at
// COUNCIL_DAILY_REFUND_CAP per counter per day so a refund can never become unlimited model spend. Releases are read
// before the claim: a release written by a concurrent request is at worst missed, which only makes that claim stricter.
//
// Day of deployment: rows written by the previous build (ai_council_turn_generated without metadata.quotaClaim) still
// count, so a council used earlier today is not handed out again.

import type { DailyAttemptResult } from "../_shared/daily-attempts.ts";

export const COUNCIL_EVENTS = Object.freeze({
  /** Written by the claim RPC (service role) for every opening question. */
  openingClaim: "ai_council_opening_claimed",
  /** Written by the claim RPC (service role) for every question, opening or follow-up. */
  turnClaim: "ai_council_turn_claimed",
  /** Written by this function when a claim is given back (scope "opening" or "turn", reason code only). */
  released: "ai_council_turn_released",
  /** Written after a council turn is stored (analytics, unchanged); legacy rows without quotaClaim still count today. */
  generated: "ai_council_turn_generated"
});

/** Refunds per counter per Vietnam day. Bounds extra model spend from failures (or from rows a user writes itself). */
export const COUNCIL_DAILY_REFUND_CAP = 2;
/** The claim RPC accepts limits up to 100 000. */
const RPC_LIMIT_MAX = 100_000;

export type CouncilLimits = { dailyCouncils: number; followUpsPerCouncil: number };
export type CouncilQuotaScope = "opening" | "turn";
export type CouncilReleaseReason = "model_unavailable" | "turn_limit" | "usage_unavailable" | "error";

export type CouncilUsageRow = { event_name?: unknown; metadata?: unknown };

export type CouncilQuotaDeps = {
  /** Today's rows of COUNCIL_EVENTS.generated and COUNCIL_EVENTS.released for this account; null when unreadable. */
  readToday: () => Promise<CouncilUsageRow[] | null>;
  /**
   * nilaza_claim_daily_attempt for one event. A plain result is enough; claimDailyAttemptDetailed also gives the
   * `remaining` count the RPC reports, which the allowed claim passes on as `quota` for the app's subtitle.
   */
  claim: (eventName: string, limit: number) => Promise<DailyAttemptResult | { result: DailyAttemptResult; remaining?: number }>;
  /** Writes one COUNCIL_EVENTS.released row; may throw (then the claim simply stays counted). */
  release: (scope: CouncilQuotaScope, reason: CouncilReleaseReason) => Promise<void>;
};

/** What is left today after this claim, as the claim RPC counted it. councilsLeftToday only on an opening. */
export type CouncilQuota = { turnsLeftToday: number; councilsLeftToday?: number };

export type CouncilClaim =
  | { status: "allowed"; release: (reason: CouncilReleaseReason) => Promise<void>; quota?: CouncilQuota }
  | { status: "limit_reached"; reason: "daily_council_limit" | "daily_followup_limit" }
  | { status: "unavailable" };

const meta = (row: CouncilUsageRow) =>
  row.metadata && typeof row.metadata === "object" && !Array.isArray(row.metadata) ? row.metadata as Record<string, unknown> : {};

const wholeCount = (value: number) => Number.isFinite(value) ? Math.max(0, Math.trunc(value)) : 0;

/** Legacy usage (previous build) and capped refunds read from today's rows. */
export function councilUsageSummary(rows: CouncilUsageRow[]) {
  let legacyOpenings = 0, legacyTurns = 0, releasedOpenings = 0, releasedTurns = 0;
  for (const row of rows) {
    const metadata = meta(row);
    if (row.event_name === COUNCIL_EVENTS.generated) {
      if (metadata.quotaClaim === true) continue;
      legacyTurns += 1;
      // Same rule as councilAllowance: rows logged before the opening flag count as openings.
      if (metadata.opening !== false) legacyOpenings += 1;
    } else if (row.event_name === COUNCIL_EVENTS.released) {
      if (metadata.scope === "opening") releasedOpenings += 1;
      else if (metadata.scope === "turn") releasedTurns += 1;
    }
  }
  return {
    legacyOpenings,
    legacyTurns,
    refundedOpenings: Math.min(releasedOpenings, COUNCIL_DAILY_REFUND_CAP),
    refundedTurns: Math.min(releasedTurns, COUNCIL_DAILY_REFUND_CAP)
  };
}

/** Limits passed to the claim RPC for the opening and the turn counters. */
export function councilClaimLimits(limits: CouncilLimits, summary: ReturnType<typeof councilUsageSummary>) {
  const dailyCouncils = wholeCount(limits.dailyCouncils);
  const turnsPerDay = dailyCouncils * (1 + wholeCount(limits.followUpsPerCouncil));
  const bound = (value: number) => Math.min(RPC_LIMIT_MAX, Math.max(0, value));
  return {
    opening: bound(dailyCouncils - summary.legacyOpenings + summary.refundedOpenings),
    turn: bound(turnsPerDay - summary.legacyTurns + summary.refundedTurns)
  };
}

function settleClaim(answer: DailyAttemptResult | { result: DailyAttemptResult; remaining?: number }): { result: DailyAttemptResult; remaining?: number } {
  return typeof answer === "string" ? { result: answer } : answer;
}

async function safeRelease(deps: CouncilQuotaDeps, scope: CouncilQuotaScope, reason: CouncilReleaseReason) {
  try { await deps.release(scope, reason); }
  catch { console.warn("ai-council: a claim could not be released; it stays counted"); }
}

/**
 * Claims one council turn before any model work. "allowed" carries release(reason) for a turn that ends without a
 * usable AI answer; it releases every counter this call claimed, at most once.
 */
export async function claimCouncilTurn(isOpening: boolean, limits: CouncilLimits, deps: CouncilQuotaDeps): Promise<CouncilClaim> {
  const rows = await deps.readToday().catch(() => null);
  if (!rows) return { status: "unavailable" };
  const claimLimits = councilClaimLimits(limits, councilUsageSummary(rows));

  let councilsLeftToday: number | undefined;
  if (isOpening) {
    const openingClaim = settleClaim(await deps.claim(COUNCIL_EVENTS.openingClaim, claimLimits.opening));
    if (openingClaim.result === "limit_reached") return { status: "limit_reached", reason: "daily_council_limit" };
    if (openingClaim.result !== "allowed") return { status: "unavailable" };
    councilsLeftToday = openingClaim.remaining;
  }
  const turnClaim = settleClaim(await deps.claim(COUNCIL_EVENTS.turnClaim, claimLimits.turn));
  const turn = turnClaim.result;
  if (turn !== "allowed") {
    if (isOpening) await safeRelease(deps, "opening", turn === "limit_reached" ? "turn_limit" : "usage_unavailable");
    return turn === "limit_reached" ? { status: "limit_reached", reason: "daily_followup_limit" } : { status: "unavailable" };
  }

  let released = false;
  // Only a count the RPC really reported is passed on; a missing count means the app shows no number.
  const quota: CouncilQuota | undefined = turnClaim.remaining === undefined ? undefined
    : councilsLeftToday === undefined ? { turnsLeftToday: turnClaim.remaining }
    : { turnsLeftToday: turnClaim.remaining, councilsLeftToday };
  return {
    status: "allowed",
    ...(quota ? { quota } : {}),
    release: async (reason) => {
      if (released) return;
      released = true;
      await safeRelease(deps, "turn", reason);
      if (isOpening) await safeRelease(deps, "opening", reason);
    }
  };
}

/** True when the turn has no usable AI answer, so its claim is given back. */
export function councilTurnNeedsRefund(generation: { provider?: unknown }, parsed: boolean) {
  return generation.provider === "local_fallback" || !parsed;
}
