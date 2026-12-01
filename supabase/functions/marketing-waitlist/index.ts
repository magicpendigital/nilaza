import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";
import { createWaitlistHandler } from "./handler.ts";
import { createIpLimiter, WAITLIST_IP_HASH_SALT_ENV } from "./ip-limit.ts";
const url = Deno.env.get("SUPABASE_URL") || "";
const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const secret = Deno.env.get("TURNSTILE_SECRET_KEY") || "";
const supabase = url && key ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
// Per-address limit: on only when the salt secret is set; otherwise off with one generic warning.
const ipLimiter = createIpLimiter(Deno.env.get(WAITLIST_IP_HASH_SALT_ENV), supabase ? async (ipHash, limit, windowSeconds) => {
  const { data, error } = await supabase.rpc("consume_marketing_waitlist_ip_quota", { p_ip_hash: ipHash, p_limit: limit, p_window_seconds: windowSeconds });
  if (error) throw new Error("ip_quota_unavailable");
  return data === true;
} : null);
serve(createWaitlistHandler({
  allowedOrigins: (Deno.env.get("WAITLIST_ALLOWED_ORIGINS") || "https://nilaza.magicpendigital.com").split(",").map(value => value.trim()).filter(Boolean),
  turnstileSecret: /^[123]x0{10,}/.test(secret) ? undefined : secret,
  ipLimiter,
  backendConfigured: Boolean(supabase) && url.replace(/\/$/, "") === "https://etfajmrwyywokgafzxsb.supabase.co",
  register: async input => {
    if (!supabase) throw new Error("waitlist_unavailable");
    const { error } = await supabase.rpc("register_marketing_waitlist_request", input);
    if (error) { console.error("marketing_waitlist_request_failed", error.code); throw new Error("waitlist_unavailable"); }
  }
}));
