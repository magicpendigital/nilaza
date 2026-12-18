// Lô 2.2 (Owner Q5, 18/12/2026): system-wide daily AI cost ceiling, Edge side. Design:
// docs/proposals/AI_DAILY_COST_CEILING_DESIGN_2026-12-18.vi.md; SQL: supabase/migrations/20261218100000_ai_daily_cost_ceiling.sql
// (written, NOT applied).
//
// Two layers, both through service-role RPCs over REST (same request shape as daily-attempts.ts):
//   1. checkCostCeiling(): read-only "is there room", called by a function AFTER its safety screen and BEFORE it uses a
//      person's daily attempt, so a closed day answers feature_paused and the person keeps the turn.
//   2. costCeilingGate(feature): passed to generateWithModelRoute as `costCeiling`; every provider call then reserves
//      its worst-case estimate (atomic in SQL) and settles the real cost afterwards. This is the hard limit.
// Nothing here ever throws. Any transport, HTTP or shape problem means "no room" (fail closed): the ceiling is never
// silently skipped. Safety replies (crisis card with 115) never call a model, so they never reach this module.
import { featurePausedBody } from "./feature-switch.ts";
import type { ModelProviderName } from "./model-provider.ts";
import { type CallCost, projectCallCostMicro, referencePrice } from "./provider-registry.ts";

/** Mirrors of the SQL bounds (scripts/ai-cost-ceiling-sql.test.mjs checks they match). micro-USD: 1 USD = 1 000 000. */
export const COST_CEILING_DEFAULT_MICRO = 5_000_000;
export const COST_CEILING_MIN_MICRO = 1_000_000;
export const COST_CEILING_MAX_MICRO = 100_000_000;
export const COST_CEILING_TIMEZONE = "Asia/Ho_Chi_Minh";
/** Estimate for a model without a reference price: the per-turn cap of the router (Owner 04/11), 0.02 USD. */
export const COST_CEILING_UNKNOWN_PRICE_MICRO = 20_000;
/** Largest single hold the SQL accepts; a bigger projection is held at this and any excess is recorded as overrun. */
export const COST_CEILING_MAX_ESTIMATE_MICRO = 2_000_000;
/** Room the pre-check asks for: about one ordinary model call. */
export const COST_CEILING_PRECHECK_ROOM_MICRO = 20_000;
export const COST_CEILING_RPC_TIMEOUT_MS = 2_500;

export type CostCeilingBlockReason = "ceiling_reached" | "ceiling_unavailable";
export type CostCeilingCheck = { open: true } | { open: false; reason: CostCeilingBlockReason };
export type CostCeilingReservation =
  | { status: "reserved"; reservationId: string; estimateMicro: number }
  | { status: "blocked"; reason: CostCeilingBlockReason };

/** Test seams. By default the RPCs are called over REST with the function's service key. */
export type CostCeilingDeps = {
  /** Runs one RPC and resolves with its JSON body; throws on any transport or HTTP failure. */
  rpc?: (name: string, args: Record<string, unknown>) => Promise<unknown>;
  env?: { get?: (name: string) => string | undefined };
  fetch?: typeof fetch;
  newId?: () => string;
};

const FEATURE = /^[a-z][a-z0-9_]{2,39}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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

/** POST /rest/v1/rpc/<name> with the service key, bounded by COST_CEILING_RPC_TIMEOUT_MS. Throws on any failure. */
async function restRpc(name: string, args: Record<string, unknown>, deps: CostCeilingDeps): Promise<unknown> {
  const get = (key: string) => deps.env?.get ? deps.env.get(key) : typeof Deno === "undefined" ? undefined : Deno.env.get(key);
  const target = restBase(get);
  if (!target) throw new Error("cost_ceiling_not_configured");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), COST_CEILING_RPC_TIMEOUT_MS);
  try {
    const response = await (deps.fetch ?? fetch)(new URL(`rest/v1/rpc/${name}`, target.url), {
      method: "POST", redirect: "error", signal: controller.signal,
      headers: { apikey: target.key, Authorization: `Bearer ${target.key}`, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(args)
    });
    if (!response.ok) {
      await response.body?.cancel().catch(() => undefined);
      throw new Error(`cost_ceiling_http_${response.status}`);
    }
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

async function callRpc(name: string, args: Record<string, unknown>, deps: CostCeilingDeps): Promise<Record<string, unknown> | null> {
  try {
    const body = deps.rpc ? await deps.rpc(name, args) : await restRpc(name, args, deps);
    return body && typeof body === "object" && !Array.isArray(body) ? body as Record<string, unknown> : null;
  } catch {
    return null;
  }
}

/**
 * Worst-case hold for one call: about 3 characters per input token plus the full output budget at the reference price
 * (projectCallCostMicro, the same formula as the router's per-turn cap). No price = 0.02 USD. Always 1..2 000 000.
 */
export function ceilingEstimateMicro(price: [number, number] | undefined, inputChars: number, maxOutputTokens: number): number {
  const projected = price ? projectCallCostMicro(price, inputChars, maxOutputTokens) : 0;
  const value = Number.isFinite(projected) && projected > 0 ? Math.ceil(projected) : COST_CEILING_UNKNOWN_PRICE_MICRO;
  return Math.min(COST_CEILING_MAX_ESTIMATE_MICRO, Math.max(1, value));
}

/** Provider errors that are refused before any generation (no key, quota, payment, auth, wrong model, too long). */
const NOT_BILLED_ERROR_CLASSES = new Set(["config", "rate_limit", "payment", "auth", "context_length"]);

/**
 * The cost to settle for one finished call. A known cost (receipt or tokens x price) wins. A failure the provider
 * refused before generating is 0. Anything else is unknown (null), and the SQL then charges the full estimate.
 */
export function settlementCostMicro(cost: Pick<CallCost, "costMicro"> | null | undefined, errorClass?: string | null): number | null {
  const known = cost?.costMicro;
  if (typeof known === "number" && Number.isSafeInteger(known) && known >= 0) return known;
  if (errorClass && NOT_BILLED_ERROR_CLASSES.has(errorClass)) return 0;
  return null;
}

/** Pre-check before a daily attempt is used. Never throws; "unavailable" must be treated as closed by the caller. */
export async function checkCostCeiling(deps: CostCeilingDeps = {}, needMicro = COST_CEILING_PRECHECK_ROOM_MICRO): Promise<CostCeilingCheck> {
  const body = await callRpc("nilaza_ai_cost_ceiling_check", { p_need_micro: needMicro }, deps);
  if (body?.status === "open") return { open: true };
  if (body?.status === "reached") return { open: false, reason: "ceiling_reached" };
  return { open: false, reason: "ceiling_unavailable" };
}

/** Holds estimateMicro of today's ceiling for one model call. Never throws; anything unexpected is "blocked". */
export async function reserveCostCeiling(
  input: { feature: string; estimateMicro: number },
  deps: CostCeilingDeps = {}
): Promise<CostCeilingReservation> {
  const estimateMicro = Math.trunc(input.estimateMicro);
  if (!FEATURE.test(input.feature) || !Number.isSafeInteger(estimateMicro) || estimateMicro < 1 || estimateMicro > COST_CEILING_MAX_ESTIMATE_MICRO) {
    return { status: "blocked", reason: "ceiling_unavailable" };
  }
  const reservationId = deps.newId ? deps.newId() : crypto.randomUUID();
  if (!UUID.test(reservationId)) return { status: "blocked", reason: "ceiling_unavailable" };
  const body = await callRpc("nilaza_ai_cost_ceiling_reserve", { p_id: reservationId, p_feature: input.feature, p_estimate_micro: estimateMicro }, deps);
  if (body?.status === "reserved" || body?.status === "replay") return { status: "reserved", reservationId, estimateMicro };
  if (body?.status === "blocked" && body.code === "ceiling_reached") return { status: "blocked", reason: "ceiling_reached" };
  return { status: "blocked", reason: "ceiling_unavailable" };
}

/**
 * Replaces the hold by the real cost (null = unknown, the SQL charges the estimate). Never throws. false means it was
 * not recorded: the hold then expires after 15 minutes and is charged at its estimate (never released for free).
 */
export async function settleCostCeiling(reservationId: string, costMicro: number | null, deps: CostCeilingDeps = {}): Promise<boolean> {
  if (!UUID.test(reservationId)) return false;
  const cost = costMicro === null ? null : Number.isSafeInteger(costMicro) && costMicro >= 0 ? costMicro : null;
  const body = await callRpc("nilaza_ai_cost_ceiling_settle", { p_id: reservationId, p_cost_micro: cost }, deps);
  return body?.ok === true;
}

/** One held call; settle exactly once (the router guarantees it), never throws. */
export type CostCeilingHold = { readonly estimateMicro: number; settle(costMicro: number | null): Promise<boolean> };
export type CostCeilingGateCall = { provider: ModelProviderName; model: string; inputChars: number; maxOutputTokens: number };
export type CostCeilingGate = {
  reserve(call: CostCeilingGateCall): Promise<{ ok: true; hold: CostCeilingHold } | { ok: false; reason: CostCeilingBlockReason }>;
};

/** The gate generateWithModelRoute uses when a function passes `costCeiling: costCeilingGate("<feature>")`. */
export function costCeilingGate(feature: string, deps: CostCeilingDeps = {}): CostCeilingGate {
  return {
    async reserve(call) {
      const estimateMicro = ceilingEstimateMicro(referencePrice(call.provider, call.model), call.inputChars, call.maxOutputTokens);
      const reservation = await reserveCostCeiling({ feature, estimateMicro }, deps);
      if (reservation.status !== "reserved") return { ok: false, reason: reservation.reason };
      let settled = false;
      return {
        ok: true,
        hold: {
          estimateMicro,
          async settle(costMicro) {
            if (settled) return false;
            settled = true;
            return await settleCostCeiling(reservation.reservationId, costMicro, deps);
          }
        }
      };
    }
  };
}

/**
 * The answer a function returns when the day is closed (pre-check, or a gate refusal before any text was sent). The app
 * already shows its friendly "đang tạm nghỉ, lượt của bạn vẫn còn" copy for feature_paused; `reason` is extra and old
 * builds ignore it. Both "reached" and "unavailable" look the same to the person: AI rests, nothing technical is shown.
 */
export function costCeilingPausedBody() {
  return { ...featurePausedBody, reason: "cost_ceiling" };
}
