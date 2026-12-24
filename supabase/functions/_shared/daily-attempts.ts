import { localDayStart } from "./account-tier-policy.ts";

export type DailyAttemptResult = "allowed" | "limit_reached" | "unavailable";

/**
 * P1-A Tarot result lock (2026-11-15): one event (account, spread, topic, Vietnam day) has one draw and one answer.
 * - dailySpreadSoftCap: at most this many different spreads/topics may be drawn per account per Vietnam day, and never
 *   more than the delivered AI readings allowed that day, so switching topic cannot become an endless redraw.
 * - clarifiersPerReading: one server-drawn clarifier card per reading (library meaning, no model).
 * - claimStaleSeconds: an interpretation claim older than this may be taken over; it is longer than the 150 s Edge
 *   Function limit, so a live model call is never interpreted twice.
 * Delivered readings and failed attempts per day still come from account-tier-policy (tarotDailyLimits).
 */
export const TAROT_LOCK_POLICY = Object.freeze({ dailySpreadSoftCap: 3, clarifiersPerReading: 1, claimStaleSeconds: 180 });

/** Named arguments of public.nilaza_claim_daily_attempt (migration 20261201090000_daily_attempt_claim.sql). */
export type DailyAttemptClaimArgs = {
  p_user_id: string;
  p_event_name: string;
  p_feature: string;
  p_limit: number;
  p_day_start: string;
  p_delivered_event?: string;
  p_delivered_limit?: number;
};

/** Test seams. By default the claim RPC is called over REST with the function's service key. */
export type DailyAttemptDeps = {
  /** Runs the claim and resolves with the RPC's JSON body; throws on any transport or HTTP failure. */
  rpc?: (args: DailyAttemptClaimArgs) => Promise<unknown>;
  env?: { get?: (name: string) => string | undefined };
  fetch?: typeof fetch;
};

export const DAILY_ATTEMPT_CLAIM_TIMEOUT_MS = 5_000;
const RPC_PATH = "rest/v1/rpc/nilaza_claim_daily_attempt";

function restBase(get: (key: string) => string | undefined): { url: URL; key: string } | null {
  const base = get("SUPABASE_URL"), key = get("SUPABASE_SERVICE_ROLE_KEY");
  if (!base || !key) return null;
  try {
    const url = new URL(base);
    if (url.username || url.password || url.search || url.hash || url.pathname !== "/"
      || url.protocol !== "https:" && !(url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname))) return null;
    return { url, key };
  } catch {
    return null;
  }
}

/** POST /rest/v1/rpc/nilaza_claim_daily_attempt with the service key (same request shape as feature-config.ts). */
async function restRpc(args: DailyAttemptClaimArgs, deps: DailyAttemptDeps): Promise<unknown> {
  const get = (key: string) => deps.env?.get ? deps.env.get(key) : typeof Deno === "undefined" ? undefined : Deno.env.get(key);
  const target = restBase(get);
  if (!target) throw new Error("daily_attempt_claim_not_configured");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), DAILY_ATTEMPT_CLAIM_TIMEOUT_MS);
  try {
    const response = await (deps.fetch ?? fetch)(new URL(RPC_PATH, target.url), {
      method: "POST", redirect: "error", signal: controller.signal,
      headers: { apikey: target.key, Authorization: `Bearer ${target.key}`, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(args)
    });
    if (!response.ok) {
      await response.body?.cancel().catch(() => undefined);
      throw new Error(`daily_attempt_claim_http_${response.status}`);
    }
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

type ClaimOutcome = { result: "allowed"; remaining: number; limit: number } | { result: "limit_reached"; reason: "delivered" | "attempts" };

const isCount = (value: unknown) => typeof value === "number" && Number.isInteger(value) && value >= 0;

/** The RPC body to a result; anything else is unexpected and refuses the call. */
function parseClaim(body: unknown, deliveredExpected: boolean): ClaimOutcome | null {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const value = body as Record<string, unknown>;
  if (value.status === "allowed") {
    return isCount(value.attemptNumber) && (value.attemptNumber as number) >= 1 && isCount(value.limit) && isCount(value.remaining)
      ? { result: "allowed", remaining: value.remaining as number, limit: value.limit as number }
      : null;
  }
  if (value.status === "limit_reached") {
    if (value.reason === "attempts") return { result: "limit_reached", reason: "attempts" };
    if (value.reason === "delivered" && deliveredExpected) return { result: "limit_reached", reason: "delivered" };
  }
  return null;
}

async function claim(args: DailyAttemptClaimArgs, deps: DailyAttemptDeps): Promise<ClaimOutcome | null> {
  try {
    const body = await (deps.rpc ? deps.rpc(args) : restRpc(args, deps));
    const outcome = parseClaim(body, args.p_delivered_event !== undefined);
    if (!outcome) console.warn("daily attempt claim returned an unexpected body; refusing the call");
    return outcome;
  } catch {
    // Never log the key, the user id or the raw error (it may echo request details).
    console.warn("daily attempt claim unavailable; refusing the call");
    return null;
  }
}

/**
 * Counts this account's attempts for one event since local midnight (UTC+7) and, when under the limit, records one
 * more before any model work (Owner decision 2026-11-10: 3 per day for Daily Insight and the legacy Astrology
 * preview). D3 (2026-12-01): the count and the insert run in one service-role RPC under a per-(account, event)
 * advisory lock, so simultaneous requests can never pass the limit together. Any failure (missing RPC or key, HTTP
 * error, timeout, unexpected body) refuses the call as "unavailable"; there is no count-then-insert fallback.
 * The first parameter (the caller's Supabase client) is kept for call-site compatibility and is not used.
 */
export async function claimDailyAttempt(
  _supabase: unknown,
  input: { userId: string; eventName: string; feature: string; limit: number; now?: Date },
  deps: DailyAttemptDeps = {}
): Promise<DailyAttemptResult> {
  return (await claimDailyAttemptDetailed(_supabase, input, deps)).result;
}

/**
 * Same claim as claimDailyAttempt, and an "allowed" answer also carries the count the RPC reports after this claim:
 * `remaining` attempts left today under `limit` (public.nilaza_claim_daily_attempt returns both, no SQL change).
 */
export async function claimDailyAttemptDetailed(
  _supabase: unknown,
  input: { userId: string; eventName: string; feature: string; limit: number; now?: Date },
  deps: DailyAttemptDeps = {}
): Promise<{ result: DailyAttemptResult; remaining?: number; limit?: number }> {
  const now = input.now ?? new Date();
  const outcome = await claim({
    p_user_id: input.userId, p_event_name: input.eventName, p_feature: input.feature, p_limit: input.limit,
    p_day_start: localDayStart(now).toISOString()
  }, deps);
  if (!outcome) return { result: "unavailable" };
  return outcome.result === "allowed" ? { result: "allowed", remaining: outcome.remaining, limit: outcome.limit } : { result: outcome.result };
}

/**
 * Numerology private message (Owner 2026-11-25): one delivered message per account per Vietnam day, plus a capped number
 * of failed attempts. A delivered message today ("delivered") refuses first; otherwise the attempt is claimed as in
 * claimDailyAttempt (attemptLimit = delivered + failed allowance). Both checks and the insert run in the same atomic
 * RPC; any failure refuses the call.
 */
export async function claimDeliveredAttempt(
  _supabase: unknown,
  input: { userId: string; feature: string; deliveredEvent: string; attemptEvent: string; deliveredLimit: number; attemptLimit: number; now?: Date },
  deps: DailyAttemptDeps = {}
): Promise<{ result: DailyAttemptResult; reason?: "delivered" | "attempts" }> {
  const now = input.now ?? new Date();
  const outcome = await claim({
    p_user_id: input.userId, p_event_name: input.attemptEvent, p_feature: input.feature, p_limit: input.attemptLimit,
    p_day_start: localDayStart(now).toISOString(), p_delivered_event: input.deliveredEvent, p_delivered_limit: input.deliveredLimit
  }, deps);
  if (!outcome) return { result: "unavailable" };
  return outcome.result === "limit_reached" ? { result: "limit_reached", reason: outcome.reason } : { result: "allowed" };
}
