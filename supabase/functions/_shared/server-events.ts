// Lô 2.3 (18/12/2026): only the server writes usage_events and safety_events (migration
// 20261218120000_lock_safety_usage_events_writes.sql revokes INSERT from anon and authenticated). Most functions write
// them with a service-role supabase-js client; this helper is for functions that keep only the caller's client
// (numerology): one POST /rest/v1/<table> with the function's service key, nothing else (same request shape as
// daily-attempts.ts). The row must carry the user id the function verified from the JWT. It never throws.
export type ServerEventTable = "usage_events" | "safety_events";
export type ServerEventDeps = {
  env?: { get?: (name: string) => string | undefined };
  fetch?: typeof fetch;
};

export const SERVER_EVENT_TIMEOUT_MS = 5_000;
const TABLES: readonly ServerEventTable[] = ["usage_events", "safety_events"];

function restTarget(get: (key: string) => string | undefined, table: ServerEventTable): { url: URL; key: string } | null {
  const base = get("SUPABASE_URL"), key = get("SUPABASE_SERVICE_ROLE_KEY");
  if (!base || !key || !TABLES.includes(table)) return null;
  try {
    const url = new URL(base);
    if (url.username || url.password || url.search || url.hash || url.pathname !== "/"
      || url.protocol !== "https:" && !(url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname))) return null;
    return { url: new URL(`rest/v1/${table}`, url), key };
  } catch {
    return null;
  }
}

/** Inserts one row (or several) with the service role; resolves `{ error: null }` only when the database accepted it. */
export async function insertServerEvent(
  table: ServerEventTable,
  row: Record<string, unknown> | Record<string, unknown>[],
  deps: ServerEventDeps = {}
): Promise<{ error: { message: string } | null }> {
  const get = (key: string) => deps.env?.get ? deps.env.get(key) : typeof Deno === "undefined" ? undefined : Deno.env.get(key);
  const target = restTarget(get, table);
  if (!target) return { error: { message: "server_events_not_configured" } };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SERVER_EVENT_TIMEOUT_MS);
  try {
    const response = await (deps.fetch ?? fetch)(target.url, {
      method: "POST", redirect: "error", signal: controller.signal,
      headers: {
        apikey: target.key, Authorization: `Bearer ${target.key}`, "Content-Type": "application/json", Prefer: "return=minimal"
      },
      body: JSON.stringify(row)
    });
    await response.body?.cancel().catch(() => undefined);
    return response.ok ? { error: null } : { error: { message: `server_events_http_${response.status}` } };
  } catch {
    return { error: { message: "server_events_unavailable" } };
  } finally {
    clearTimeout(timer);
  }
}
