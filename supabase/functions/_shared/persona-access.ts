import books from "../../../packages/content/data/personas-books.json" with { type: "json" };
import figures from "../../../packages/content/data/personas-figures.json" with { type: "json" };
import { type AccessEvent, CRISIS_WINDOW_MS, eventCoversPersonas, eventsRecentlyEndedCover } from "./access-events.ts";

// Who may chat with a guide (Owner 06/12/2026). The guide's tier is a server-side fact looked up by slug, never a value
// the client sends: the content database (Admin "Gói truy cập") first, the bundled content as the fallback when the row
// or the read is missing. Unknown guides count as free, like Tarot decks (tarot-deck-tier.ts).
// Effective access = account tier OR a running access event that names the guide. The lock only applies once Premium is
// on sale; today (closed test) every guide stays open, exactly as before.
export type PersonaTier = "free" | "premium";
export type PersonaAccessVia = "free" | "not_on_sale" | "plan" | "event" | "safety_window";
export type PersonaAccessDecision =
  | { status: "allowed"; via: PersonaAccessVia }
  | { status: "denied" };

const bundled = new Map<string, PersonaTier>();
for (const item of [...books, ...figures] as Array<{ slug?: string; accessTier?: string }>) {
  if (typeof item.slug === "string") bundled.set(item.slug, item.accessTier === "free" ? "free" : "premium");
}

export function bundledPersonaTier(slug: string): PersonaTier {
  return bundled.get(slug) ?? "free";
}

const PERSONA_KEY = /^[a-z0-9][a-z0-9-]{1,59}$/;

/** The catalog keys a chat request can point at: the slug and the id without its book- / figure- prefix. */
export function personaKeys(persona: { id?: unknown; slug?: unknown } | null | undefined): string[] {
  const keys = new Set<string>();
  if (typeof persona?.slug === "string" && PERSONA_KEY.test(persona.slug)) keys.add(persona.slug);
  if (typeof persona?.id === "string") {
    const bare = persona.id.replace(/^(book|figure)-/, "");
    if (PERSONA_KEY.test(bare)) keys.add(bare);
  }
  return [...keys];
}

type Dependencies = { env?: { get(key: string): string | undefined }; fetch?: typeof fetch };

/** Tier from the content database for one slug; null when unreadable or absent. Never throws. */
export async function readPersonaTierFromDatabase(slug: string, deps: Dependencies = {}): Promise<PersonaTier | null> {
  const get = (key: string) => deps.env?.get ? deps.env.get(key) : typeof Deno === "undefined" ? undefined : Deno.env.get(key);
  const base = get("SUPABASE_URL"), key = get("SUPABASE_SERVICE_ROLE_KEY");
  if (!base || !key) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2000);
  try {
    const url = new URL("rest/v1/personas", base);
    if (url.protocol !== "https:" && !(url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname))) return null;
    url.searchParams.set("select", "access_tier");
    url.searchParams.set("slug", `eq.${slug}`);
    url.searchParams.set("limit", "1");
    const response = await (deps.fetch ?? fetch)(url, {
      method: "GET", redirect: "error", signal: controller.signal,
      headers: { apikey: key, Authorization: `Bearer ${key}`, Accept: "application/json" }
    });
    if (!response.ok) return null;
    const body = await response.json();
    const tier = Array.isArray(body) ? (body[0] as { access_tier?: unknown } | undefined)?.access_tier : undefined;
    if (typeof tier !== "string") return null;
    return tier === "free" ? "free" : "premium";
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** The tier of every key; the database wins, the bundled content fills the gaps. */
export async function personaTiers(keys: readonly string[], deps: Dependencies = {}): Promise<Map<string, PersonaTier>> {
  const result = new Map<string, PersonaTier>();
  await Promise.all(keys.map(async (key) => {
    result.set(key, await readPersonaTierFromDatabase(key, deps) ?? bundledPersonaTier(key));
  }));
  return result;
}

/** Premium keys among these tiers. */
export function premiumPersonaKeys(tiers: ReadonlyMap<string, PersonaTier>): string[] {
  return [...tiers].filter(([, tier]) => tier === "premium").map(([key]) => key);
}

/**
 * Does this request need the account's plan at all? Not on sale, or only free guides: no (open). Otherwise the plan and
 * the running events decide, so the caller reads the account tier and the events.
 */
export function personaAccessOpen(input: { tiers: ReadonlyMap<string, PersonaTier>; onSale: boolean }): PersonaAccessDecision | null {
  if (!input.onSale) return { status: "allowed", via: "not_on_sale" };
  if (premiumPersonaKeys(input.tiers).length === 0) return { status: "allowed", via: "free" };
  return null;
}

/**
 * Effective access = account tier OR a running event naming every Premium guide of the request. The plan is checked
 * first so a Premium account is never counted as an event user (the cost report reads `via`).
 */
export function personaAccess(input: {
  tiers: ReadonlyMap<string, PersonaTier>; accountTier: "free" | "premium"; events: readonly AccessEvent[]; nowMs: number;
}): PersonaAccessDecision {
  if (input.accountTier === "premium") return { status: "allowed", via: "plan" };
  if (eventCoversPersonas(input.events, premiumPersonaKeys(input.tiers), input.nowMs)) return { status: "allowed", via: "event" };
  return { status: "denied" };
}

/**
 * Crisis exception (Owner 07/12): a denied person who got the safety (115) reply in the last 24 hours keeps chatting
 * with the Premium guides of an event that ended in that window. Per account (the server has no conversation id), no
 * energy charge, no purchase prompt. It only ever turns a denial into an allowance.
 */
export function personaCrisisWindow(input: {
  tiers: ReadonlyMap<string, PersonaTier>; events: readonly AccessEvent[]; nowMs: number; hadRecentSafetyReply: boolean;
}): PersonaAccessDecision {
  if (!input.hadRecentSafetyReply) return { status: "denied" };
  if (eventsRecentlyEndedCover(input.events, premiumPersonaKeys(input.tiers), input.nowMs, CRISIS_WINDOW_MS)) {
    return { status: "allowed", via: "safety_window" };
  }
  return { status: "denied" };
}

type SafetyClient = {
  from(table: string): {
    select(columns: string): {
      eq(column: string, value: string): any;
    };
  };
};

/**
 * Did this person get the safety redirect of the persona chat in the last `windowMs`? The redirect writes a
 * safety_events row (feature chat, reason blocked_topic, summary "persona_chat safety redirect: ..."). A failed read
 * counts as "no", so a problem never widens access.
 *
 * Lô 2.3 (18/12/2026): `client` must be the service-role client. Since migration
 * 20261218120000_lock_safety_usage_events_writes.sql only the server can write safety_events, so a row found here was
 * written by an Edge Function, never by the person. No client (service key missing) means "no". Rows stamped later
 * than now are ignored, so an old row with a made-up future time cannot hold the window open.
 */
export async function hadRecentSafetyReply(client: SafetyClient | null, userId: string, nowMs: number, windowMs: number = CRISIS_WINDOW_MS): Promise<boolean> {
  if (!client) return false;
  try {
    const { data, error } = await client.from("safety_events").select("id").eq("user_id", userId).eq("feature", "chat")
      .eq("reason", "blocked_topic").like("summary", "persona_chat safety redirect:%")
      .gte("created_at", new Date(nowMs - windowMs).toISOString()).lte("created_at", new Date(nowMs).toISOString()).limit(1);
    return !error && Array.isArray(data) && data.length > 0;
  } catch {
    return false;
  }
}
