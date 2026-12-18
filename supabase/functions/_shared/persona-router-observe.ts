// Persona tier router, observation stage 1a (Owner approved design 16/12/2026, lot 17/12/2026).
// Rule-based, internal labelling of a sample of chat turns. It never changes the reply, the tier, the history or the
// prompt, sends nothing outside, and stores no message text: only codes and numbers (see routerObserveMetadata).
// A message that touches the crisis screen is never labelled (the caller screens first; skipRouterObserve repeats it).
import type { PersonaTierKey } from "./persona-model-tiers.ts";
import { bucketOf } from "./persona-prompt-order.ts";

export type RouterMessageKind = "greeting" | "share_feeling" | "ask_book" | "ask_advice" | "other";
export type RouterRuleLabel = "needs_depth" | "light" | "unclear";
export type RouterTierDifference = "same" | "would_raise" | "would_lower" | "not_compared";

export const ROUTER_OBSERVE_EVENT = "persona_router_observed";
export const ROUTER_OBSERVE_RULES_VERSION = "rules-1a-v1";
/** A message longer than this is cut before the rules look at it; the rules read the text only in memory. */
export const ROUTER_OBSERVE_MAX_CHARS = 1_500;

export type RouterObserveConfig = { enabled: boolean; samplePercent: number };

export type RouterObservation = {
  rulesVersion: string;
  messageKind: RouterMessageKind;
  ruleLabel: RouterRuleLabel;
  /** 1..5, evenly spaced; a rough form-based reading, not a diagnosis. */
  emotionalWeight: 1 | 2 | 3 | 4 | 5;
  /** True when the form suggests a heavy or vague inner state. Used only to measure and later to block a downgrade. */
  vulnerableHint: boolean;
  lengthBucket: "short" | "medium" | "long";
  wordCount: number;
};

export const OFF_ROUTER_CONFIG: RouterObserveConfig = { enabled: false, samplePercent: 0 };

/** Missing, malformed or out-of-range config means off. A percent above 100 is clamped, below 1 is off. */
export function parseRouterObserveConfig(raw: unknown): RouterObserveConfig {
  if (!raw || typeof raw !== "object") return OFF_ROUTER_CONFIG;
  const value = raw as Record<string, unknown>;
  if (value.enabled !== true) return OFF_ROUTER_CONFIG;
  const percent = typeof value.samplePercent === "number" && Number.isFinite(value.samplePercent) ? Math.floor(value.samplePercent) : 0;
  if (percent < 1) return OFF_ROUTER_CONFIG;
  return { enabled: true, samplePercent: Math.min(100, percent) };
}

/**
 * Sampling stays on one side per account and per client request, so a retry of the same turn is not counted twice
 * and one person is not sampled on every turn by chance of a fresh draw. The bucket is stable (FNV-1a, 0..99).
 */
export function sampledForRouterObserve(config: RouterObserveConfig, userId: string | null | undefined, clientRequestId: string | null | undefined): boolean {
  if (!config.enabled || config.samplePercent <= 0 || !userId) return false;
  return bucketOf(`${userId}:${clientRequestId ?? ""}`) < config.samplePercent;
}

function plain(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase();
}

const GREETING = /^(xin chao|chao|hello|hi|hey|alo|chao ban|chao ong|chao ba|good (morning|evening|afternoon))\b/;
const BOOK = /\b(sach|chuong|cau noi|trich dan|tac pham|theo (sach|quyen|ong|ba|ngai)|triet (ly|hoc|gia)|tu tuong|hoc thuyet|nguoi xua|co nhan|kinh dich|dao duc kinh|phap cu|binh phap|khac ky|stoic|nicomachean|dao|duc hanh|trung dung|nhan nghia|vo vi|tri thuc|chan (thien )?my|hanh phuc theo|aristotle|khong tu|lao tu|ton tu|marcus aurelius)\b/;
const ADVICE = /\b(nen|lam sao|lam the nao|lam gi|phai lam gi|giup (toi|minh|em|con)|cho (toi|minh|em) loi khuyen|loi khuyen|chon (a|b|giua)|quyet dinh|co nen|nhu the nao)\b/;
const FEELING = /\b(buon|met|chan|lo (lang|au)|so|gian|tuc|co don|that vong|ap luc|nho|thuong|yeu|ghet|hoi han|xau ho|toi te|day dut|kiet suc|trong rong|nang ne|bat an|stress)\b/;
const HEAVY = /\b(kiet suc|trong rong|tuyet vong|vo nghia|khong con y nghia|khong ai|bi bo roi|ngot ngat|nang ne|khong ngu duoc|mat ngu|khoc (mai|nhieu)|chiu khong noi|khong chiu noi|khong con gi|bao luc|bi danh|bi doa|sang chan)\b/;
const VAGUE = /\b(khong biet (nua|sao)|chang biet|mo ho|la lung|khong ro|cu the nao do|co gi do (sai|la))\b/;

function wordsOf(text: string): string[] {
  return text.split(/[^a-z0-9]+/).filter(Boolean);
}

/** Pure, deterministic and in-memory. The text is read, never returned or stored. */
export function labelRouterMessage(message: string): RouterObservation {
  const cut = message.slice(0, ROUTER_OBSERVE_MAX_CHARS);
  const text = plain(cut).trim();
  const words = wordsOf(text);
  const wordCount = words.length;
  const hasQuestion = cut.includes("?") || /\b(sao|the nao|vi sao|tai sao|co phai)\b/.test(text);
  const greeting = GREETING.test(text) && wordCount <= 6;
  const book = BOOK.test(text);
  const advice = ADVICE.test(text);
  const feeling = FEELING.test(text);
  const heavy = HEAVY.test(text);
  const vague = VAGUE.test(text);

  let messageKind: RouterMessageKind = "other";
  if (greeting) messageKind = "greeting";
  else if (book) messageKind = "ask_book";
  else if (advice && hasQuestion) messageKind = "ask_advice";
  else if (feeling || heavy) messageKind = "share_feeling";
  else if (advice) messageKind = "ask_advice";

  let weight = 1;
  if (feeling) weight = 3;
  if (heavy) weight = 5;
  else if (feeling && wordCount <= 8) weight = 4; // a short, feeling-only line often carries more than its length shows
  if (vague && weight < 3) weight = 3;
  if (messageKind === "greeting") weight = 1;

  const vulnerableHint = heavy || (vague && feeling) || (feeling && wordCount <= 4);
  // Depth is suggested only by form: a book or thinker named, or a considered question of some length.
  let ruleLabel: RouterRuleLabel = "unclear";
  const emotional = feeling || heavy || vague;
  if (messageKind === "greeting" || (wordCount <= 3 && !book && !emotional)) ruleLabel = "light";
  else if (book && (hasQuestion || wordCount >= 8)) ruleLabel = "needs_depth";
  else if (messageKind === "ask_advice" && wordCount >= 25) ruleLabel = "needs_depth";
  else if (messageKind === "share_feeling" && weight >= 4) ruleLabel = "unclear"; // never calls a heavy message "light"
  else if (messageKind === "other" && wordCount <= 6 && !emotional) ruleLabel = "light";

  return {
    rulesVersion: ROUTER_OBSERVE_RULES_VERSION,
    messageKind,
    ruleLabel,
    emotionalWeight: Math.max(1, Math.min(5, weight)) as 1 | 2 | 3 | 4 | 5,
    vulnerableHint,
    lengthBucket: wordCount <= 8 ? "short" : wordCount <= 30 ? "medium" : "long",
    wordCount
  };
}

const TIER_RANK: Record<PersonaTierKey, number> = { standard: 0, deep_knowledge: 1, premium: 2 };

/**
 * Compare what the rules suggest with the tier the guide really runs. "Lower" is never acted on here and a message with a
 * vulnerable hint is never counted as "would_lower"; both only feed the numbers the Owner reads.
 */
export function compareRouterTier(observation: RouterObservation, appliedTier: PersonaTierKey): RouterTierDifference {
  if (observation.ruleLabel === "unclear") return "not_compared";
  const suggested: PersonaTierKey = observation.ruleLabel === "needs_depth" ? "deep_knowledge" : "standard";
  const difference = TIER_RANK[suggested] - TIER_RANK[appliedTier];
  if (difference === 0) return "same";
  if (difference > 0) return "would_raise";
  return observation.vulnerableHint ? "not_compared" : "would_lower";
}

/** The only thing written to usage_events. No message text, no history, no name; codes and small numbers only. */
export function routerObserveMetadata(input: {
  observation: RouterObservation;
  appliedTier: PersonaTierKey;
  personaSlug: string | null;
  samplePercent: number;
}): Record<string, unknown> {
  return {
    rulesVersion: input.observation.rulesVersion,
    messageKind: input.observation.messageKind,
    ruleLabel: input.observation.ruleLabel,
    emotionalWeight: input.observation.emotionalWeight,
    vulnerableHint: input.observation.vulnerableHint,
    lengthBucket: input.observation.lengthBucket,
    wordCount: input.observation.wordCount,
    appliedTier: input.appliedTier,
    difference: compareRouterTier(input.observation, input.appliedTier),
    personaSlug: input.personaSlug,
    samplePercent: input.samplePercent,
    changedReply: false
  };
}

/**
 * Entry point for the chat function. Never throws; any problem means "write nothing". The caller has already run the crisis
 * screen, and this repeats it through the injected check so the rule holds even if the call order changes.
 */
export async function observePersonaRouter(input: {
  config: RouterObserveConfig;
  userId: string | null | undefined;
  clientRequestId: string | null | undefined;
  message: string;
  appliedTier: PersonaTierKey;
  personaSlug: string | null;
  crisisScreen: (message: string) => unknown;
  record: (eventName: string, metadata: Record<string, unknown>) => Promise<void>;
}): Promise<"recorded" | "skipped" | "error"> {
  try {
    if (!sampledForRouterObserve(input.config, input.userId, input.clientRequestId)) return "skipped";
    if (input.crisisScreen(input.message)) return "skipped";
    const observation = labelRouterMessage(input.message);
    await input.record(ROUTER_OBSERVE_EVENT, routerObserveMetadata({
      observation, appliedTier: input.appliedTier, personaSlug: input.personaSlug, samplePercent: input.config.samplePercent
    }));
    return "recorded";
  } catch {
    return "error";
  }
}

// ---- Config storage (migration 20261218090000_persona_router_observe.sql).
// The Admin tab "Bộ chọn hạng" publishes one active row of ai_persona_router_observe. The chat function reads it with the
// service key, caches it for a minute, and treats every problem (no env, no table, no row, two rows, error, timeout) as OFF,
// so a missing migration or an outage can never switch observation on or slow a reply for long.
export const ROUTER_OBSERVE_CACHE_MS = 60_000;
export const ROUTER_OBSERVE_ERROR_CACHE_MS = 15_000;
export const ROUTER_OBSERVE_READ_TIMEOUT_MS = 1_000;

type ReaderDeps = { fetch?: typeof fetch; now?: () => number; env?: { get(key: string): string | undefined } };
let cached: { at: number; ttl: number; config: RouterObserveConfig } | null = null;

export function resetRouterObserveCache() { cached = null; }

function restTarget(get: (key: string) => string | undefined): { url: URL; key: string } | null {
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

/** Never throws. Returns the active published config, or OFF. */
export async function readRouterObserveConfig(deps: ReaderDeps = {}): Promise<RouterObserveConfig> {
  const now = (deps.now ?? Date.now)();
  if (cached && now - cached.at < cached.ttl) return cached.config;
  let config = OFF_ROUTER_CONFIG, ok = false;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ROUTER_OBSERVE_READ_TIMEOUT_MS);
  try {
    const get = (key: string) => deps.env?.get ? deps.env.get(key) : typeof Deno === "undefined" ? undefined : Deno.env.get(key);
    const target = restTarget(get);
    if (target) {
      const url = new URL("rest/v1/ai_persona_router_observe?select=version,config&status=eq.active", target.url);
      const response = await (deps.fetch ?? fetch)(url, {
        method: "GET", redirect: "error", signal: controller.signal,
        headers: { apikey: target.key, Authorization: `Bearer ${target.key}`, Accept: "application/json" }
      });
      if (response.ok) {
        const body = await response.json();
        if (Array.isArray(body) && body.length === 1 && body[0] && typeof body[0] === "object") {
          config = parseRouterObserveConfig((body[0] as { config?: unknown }).config);
          ok = true;
        }
      }
    }
  } catch {
    config = OFF_ROUTER_CONFIG;
  } finally {
    clearTimeout(timer);
  }
  cached = { at: now, ttl: ok ? ROUTER_OBSERVE_CACHE_MS : ROUTER_OBSERVE_ERROR_CACHE_MS, config };
  return config;
}
