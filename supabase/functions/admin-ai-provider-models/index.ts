// Admin model picker (2026-12-24). GET ?providers=a,b&refresh=1 with an Admin session that has ai.read: the text models
// each AI provider lists. Read-only: no database write, no generation call, no user data sent. Key values and provider
// error text are never returned or logged.
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.7.1";
import { createProviderModelReader, PROVIDER_MODELS_CONTRACT, requestedListProviders } from "../_shared/provider-models.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, OPTIONS"
};
// One reader per instance, so its 10-minute cache is shared by every request the instance serves.
const readProviderModels = createProviderModelReader({ getSecret: (name) => Deno.env.get(name) });

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
    status
  });
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  // Before the method check: scripts/probe-edge-auth.mjs expects 401 for a POST without a token.
  const authHeader = req.headers.get("Authorization");
  if (!authHeader || !/^Bearer\s+\S+$/i.test(authHeader)) return jsonResponse({ error: "Unauthorized" }, 401);
  if (req.method !== "GET") return jsonResponse({ error: "Method not allowed" }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!supabaseUrl || !supabaseAnonKey) return jsonResponse({ error: "Supabase env is not configured" }, 503);

  try {
    const supabase = createClient(supabaseUrl, supabaseAnonKey, { global: { headers: { Authorization: authHeader } } });
    const [{ data: userData, error: userError }, { data: allowed, error: capabilityError }] = await Promise.all([
      supabase.auth.getUser(authHeader.replace(/^Bearer\s+/i, "")),
      supabase.rpc("has_admin_capability", { capability: "ai.read" })
    ]);
    if (userError || !userData.user) return jsonResponse({ error: "Unauthorized" }, 401);
    if (capabilityError || allowed !== true) return jsonResponse({ error: "Admin role required" }, 403);

    const query = new URL(req.url).searchParams;
    const requested = requestedListProviders(query.get("providers"));
    if (!requested) return jsonResponse({ error: "Unknown provider" }, 400);
    const refresh = query.get("refresh") === "1";
    const providers = await Promise.all(requested.map((provider) => readProviderModels(provider, { refresh })));
    return jsonResponse({ status: "ok", contractVersion: PROVIDER_MODELS_CONTRACT, checkedAt: new Date().toISOString(), providers });
  } catch {
    return jsonResponse({ error: "Provider list failed" }, 500);
  }
});
