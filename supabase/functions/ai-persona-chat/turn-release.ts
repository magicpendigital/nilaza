// A turn that got no AI answer is not the person's loss (Đợt 0, 2026-12-24).
//
// The daily turn is claimed before the model is called (AI-02) and the claim RPC only counts and inserts, so the turn is
// given back the way ai-council does it (quota.ts, no SQL): one persona_message_released row per unanswered turn, and
// the claim's limit grows by today's released rows, capped at PERSONA_DAILY_REFUND_CAP so that retrying during an
// outage can never become unlimited model spend. Past the cap a failed turn stays counted.
//
// Only this function reads the rows. persona_message_attempted is shared with ai-oracle-turn, whose limit does not
// grow: a returned turn can be used in guide chat, not in Oracle.
import { localDayStart } from "../_shared/account-tier-policy.ts";
import type { DailyAttemptResult } from "../_shared/daily-attempts.ts";

export const PERSONA_RELEASED_EVENT = "persona_message_released";
export const PERSONA_DAILY_REFUND_CAP = 2;

/** The router's canned text, not a model's answer. A safety block ("blocked") is a deliberate reply and stays as it is. */
export const hasNoAiAnswer = (generation: { provider?: string; moderationStatus?: string }) =>
  generation.provider === "local_fallback" && generation.moderationStatus === "fallback";

/** Service-role client for usage_events (only the server writes that table). */
// deno-lint-ignore no-explicit-any
type Events = { from: (table: string) => any } | null;

/** Today's (Vietnam day) returned turns, at most the cap; null when it cannot be read. */
export async function returnedTurnsToday(serverEvents: Events, userId: string, now = new Date()): Promise<number | null> {
  if (!serverEvents) return null;
  try {
    const { data, error } = await serverEvents.from("usage_events").select("id").eq("user_id", userId)
      .eq("event_name", PERSONA_RELEASED_EVENT).gte("created_at", localDayStart(now).toISOString())
      .limit(PERSONA_DAILY_REFUND_CAP);
    return error || !Array.isArray(data) ? null : Math.min(data.length, PERSONA_DAILY_REFUND_CAP);
  } catch {
    return null;
  }
}

/**
 * claim(extra) claims today's turn with the limit raised by `extra`. Returned turns are read only after the plain limit
 * refuses (a refusal inserts nothing), so an ordinary message costs no extra query.
 */
export async function claimWithReturnedTurns(
  claim: (extra: number) => Promise<DailyAttemptResult>,
  returned: () => Promise<number | null>
): Promise<DailyAttemptResult> {
  const first = await claim(0);
  if (first !== "limit_reached") return first;
  const extra = await returned();
  return extra ? claim(extra) : first;
}

/** Gives the claimed turn back. false = it stays counted (cap reached, or the rows cannot be read or written). */
export async function returnTurn(serverEvents: Events, userId: string, clientRequestId: string | null, now = new Date()): Promise<boolean> {
  const returned = await returnedTurnsToday(serverEvents, userId, now);
  if (!serverEvents || returned === null || returned >= PERSONA_DAILY_REFUND_CAP) return false;
  try {
    const { error } = await serverEvents.from("usage_events").insert({
      user_id: userId,
      event_name: PERSONA_RELEASED_EVENT,
      feature: "persona_chat",
      metadata: { reason: "model_unavailable", clientRequestId }
    });
    return !error;
  } catch {
    return false;
  }
}
