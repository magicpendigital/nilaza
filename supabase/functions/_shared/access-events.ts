// Access events (Owner 06/12/2026, supabase/migrations/20261206090000_access_events.sql): for a limited time every
// account may use the Premium guides an event names. Effective access = account tier OR a running event whose scope
// names the guide. An event only adds access, never removes it.
// The table is read with the service key, one active window cached for a few seconds. A read error, a missing table, a
// malformed row or an unusable URL means "no event": the account gets exactly the plan it has. Never throws.
// The reply that is already being written when an event ends is not cut: the check runs once, at the start of a turn.

export type AccessEvent = { startsAt: string; endsAt: string; personaSlugs: string[] };

type Dependencies = { env?: { get(key: string): string | undefined }; fetch?: typeof fetch; now?: () => number };

export const ACCESS_EVENT_CACHE_MS = 10_000;
/** Owner 07/12: after an event closes, a person who just got the safety (115) reply keeps chatting for this long. */
export const CRISIS_WINDOW_MS = 24 * 60 * 60 * 1000;
export const ACCESS_EVENT_READ_TIMEOUT_MS = 2_000;
const SLUG = /^[a-z0-9][a-z0-9-]{1,59}$/;

let cache: { events: AccessEvent[]; expiresAt: number } | null = null;
let inflight: Promise<AccessEvent[]> | null = null;

/** Test hook: forget the cached window. */
export function resetAccessEventCache(): void {
  cache = null;
  inflight = null;
}

export function parseAccessEventRow(row: unknown): AccessEvent | undefined {
  if (!row || typeof row !== "object") return undefined;
  const value = row as Record<string, unknown>;
  const startsAt = value.starts_at, endsAt = value.ends_at, slugs = value.persona_slugs;
  if (typeof startsAt !== "string" || typeof endsAt !== "string" || !Array.isArray(slugs)) return undefined;
  const start = Date.parse(startsAt), end = Date.parse(endsAt);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return undefined;
  const personaSlugs = slugs.filter((slug): slug is string => typeof slug === "string" && SLUG.test(slug));
  if (personaSlugs.length === 0) return undefined;
  return { startsAt, endsAt, personaSlugs };
}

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

async function loadEvents(deps: Dependencies, nowMs: number): Promise<AccessEvent[] | null> {
  const get = (key: string) => deps.env?.get ? deps.env.get(key) : typeof Deno === "undefined" ? undefined : Deno.env.get(key);
  const target = restBase(get);
  if (!target) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ACCESS_EVENT_READ_TIMEOUT_MS);
  try {
    // Scheduled events that have not ended yet, plus events that ended (on time or early) within the crisis window; the
    // running one is picked per request from this small list. An early end sets ends_at to the moment of the end.
    const url = new URL("rest/v1/access_events", target.url);
    url.searchParams.set("select", "starts_at,ends_at,persona_slugs");
    url.searchParams.set("status", "in.(scheduled,ended)");
    url.searchParams.set("ends_at", `gt.${new Date(nowMs - CRISIS_WINDOW_MS).toISOString()}`);
    url.searchParams.set("order", "starts_at.asc");
    url.searchParams.set("limit", "20");
    const response = await (deps.fetch ?? fetch)(url, {
      method: "GET", redirect: "error", signal: controller.signal,
      headers: { apikey: target.key, Authorization: `Bearer ${target.key}`, Accept: "application/json" }
    });
    if (!response.ok) return null;
    const body = await response.json();
    if (!Array.isArray(body)) return null;
    return body.map(parseAccessEventRow).filter((event): event is AccessEvent => Boolean(event));
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** Events that are scheduled and not over yet, or that ended within the crisis window. Cached; [] on any problem. */
export async function readAccessEvents(deps: Dependencies = {}): Promise<AccessEvent[]> {
  const now = deps.now ?? Date.now;
  try {
    if (!cache || cache.expiresAt <= now()) {
      inflight ??= loadEvents(deps, now()).then((events) => {
        cache = { events: events ?? [], expiresAt: now() + ACCESS_EVENT_CACHE_MS };
        return cache.events;
      }).finally(() => { inflight = null; });
      await inflight;
    }
    return cache?.events ?? [];
  } catch {
    return [];
  }
}

/** True when a running event (start <= now < end) names every one of these guide slugs. */
export function eventCoversPersonas(events: readonly AccessEvent[], slugs: readonly string[], nowMs: number): boolean {
  if (slugs.length === 0) return false;
  const running = events.filter((event) => Date.parse(event.startsAt) <= nowMs && nowMs < Date.parse(event.endsAt));
  return slugs.every((slug) => running.some((event) => event.personaSlugs.includes(slug)));
}

/**
 * Owner 07/12 (crisis exception): true when every one of these guide slugs belongs to an event that ended no more than
 * `windowMs` ago. It says nothing about the person; the caller also needs a recent safety reply.
 */
export function eventsRecentlyEndedCover(
  events: readonly AccessEvent[], slugs: readonly string[], nowMs: number, windowMs: number = CRISIS_WINDOW_MS
): boolean {
  if (slugs.length === 0) return false;
  const recent = events.filter((event) => {
    const end = Date.parse(event.endsAt);
    return end <= nowMs && nowMs - end <= windowMs;
  });
  return slugs.every((slug) => recent.some((event) => event.personaSlugs.includes(slug)));
}
