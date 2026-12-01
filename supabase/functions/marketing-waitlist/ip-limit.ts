import { sha256 } from "./helpers.ts";

// Per-network limit for the public waitlist form. Generous on purpose: families, offices and phone carriers share one
// address, and Turnstile already stops most automated traffic. The limit only slows a single source that keeps posting.
export const WAITLIST_IP_LIMIT = 10;
export const WAITLIST_IP_WINDOW_SECONDS = 60 * 60;
// Name of the Edge Function secret that holds the salt. Without it the limit is off (fail-open) and the form still works.
export const WAITLIST_IP_HASH_SALT_ENV = "WAITLIST_IP_HASH_SALT";

// Counts one request for a hashed address and answers whether it is still within the limit.
export type IpQuotaStore = (ipHash: string, limit: number, windowSeconds: number) => Promise<boolean>;
// Returns "allowed" or "limited". Never throws: a store failure lets the request through (logged without the address).
export type IpLimiter = (req: Request) => Promise<"allowed" | "limited">;

// The client address as seen by the Supabase edge: Cloudflare's header first, then the first X-Forwarded-For hop.
export function clientIp(req: Request): string | null {
  const direct = req.headers.get("cf-connecting-ip")?.trim();
  if (direct) return direct.slice(0, 64);
  const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded ? forwarded.slice(0, 64) : null;
}

// The address is never stored or logged in clear: only SHA-256 of the server-side salt and the address.
export function hashIp(salt: string, ip: string) {
  return sha256(`${salt}:${ip}`);
}

export function createIpLimiter(
  salt: string | undefined,
  store: IpQuotaStore | null,
  warn: (message: string) => void = message => console.warn(message)
): IpLimiter | undefined {
  if (!salt?.trim() || !store) {
    // One generic line at start-up; no address, no secret value.
    warn("marketing_waitlist_ip_limit_disabled");
    return undefined;
  }
  const secretSalt = salt.trim();
  return async req => {
    const ip = clientIp(req);
    if (!ip) return "allowed";
    try {
      const withinLimit = await store(await hashIp(secretSalt, ip), WAITLIST_IP_LIMIT, WAITLIST_IP_WINDOW_SECONDS);
      return withinLimit ? "allowed" : "limited";
    } catch {
      warn("marketing_waitlist_ip_limit_unavailable");
      return "allowed";
    }
  };
}
