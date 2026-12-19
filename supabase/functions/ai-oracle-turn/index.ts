import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.7.1";
import { aiAuthUserOrUnavailable } from "../_shared/ai-request-guard.ts";
import { createOracleRuntimeHandler, oracleCorsHeaders } from "./handler.ts";
import { generateWithModelRoute } from "../_shared/model-router.ts";
import { sanitizeProviderMetadata } from "../_shared/model-provider.ts";
import { featurePaused } from "../_shared/feature-switch.ts";
import { claimDailyAttempt } from "../_shared/daily-attempts.ts";
import { accountTierPolicy } from "../_shared/account-tier-policy.ts";
import { configuredDailyLimit, readActiveFeatureConfig } from "../_shared/feature-config.ts";

// Access-Control-Allow-Origin is defined once in handler.ts with OPTIONS handling.
export { oracleCorsHeaders };
export function createOracleHandler(runtime: {
  env: (key: string) => string | undefined;
  createClient: typeof createClient;
} = { env: key => Deno.env.get(key), createClient }) {
  return async (req: Request): Promise<Response> => {
    const supabaseUrl = runtime.env("SUPABASE_URL");
    const supabaseAnonKey = runtime.env("SUPABASE_ANON_KEY");
    const supabase = supabaseUrl && supabaseAnonKey ? runtime.createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
      auth: { persistSession: false, autoRefreshToken: false }
    }) : null;
    // Lô 2.3 (18/12/2026): usage_events and safety_events are written only with the service role (migration
    // 20261218120000), always for the user id verified from the JWT.
    const serviceRoleKey = runtime.env("SUPABASE_SERVICE_ROLE_KEY");
    const serverEvents = supabaseUrl && serviceRoleKey ? runtime.createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false }
    }) : null;
    return await createOracleRuntimeHandler({
      configured: Boolean(supabase),
      authenticate: async token => {
        if (!supabase) return null;
        const { data, error } = await supabase.auth.getUser(token);
        return aiAuthUserOrUnavailable(data?.user, error);
      },
      recordUsage: async (userId, metadata) => {
        if (!supabase || !serverEvents) return false;
        const { error } = await serverEvents.from("usage_events").insert({
          user_id: userId, event_name: "oracle_turn_created", feature: "oracle_router", metadata
        });
        return !error;
      },
      // oracle-ai-tools-2026-11-11: Oracle shares the guide chat switch and its 5 daily attempts (Owner: Chat+Oracle 5/day).
      // Admin A4: Oracle also has its own switch (oracle_router); its active ai_feature_configs row may set the limit
      // applied to the shared Chat+Oracle counter and a total model deadline.
      ...(supabase ? {
        paused: async () => await featurePaused(supabase, "persona_chat") || await featurePaused(supabase, "oracle_router"),
        claimAttempt: async (userId: string) => claimDailyAttempt(supabase as never, {
          userId, eventName: "persona_message_attempted", feature: "oracle_router",
          limit: configuredDailyLimit(await readActiveFeatureConfig("oracle_router"), accountTierPolicy.personaChat?.dailyLimit ?? 5)
        }),
        generate: async (input: { userId: string; system: string; messages: Array<{ role: string; content: string }>; safetyText: string; acceptOutput: (text: string, finishReason?: string) => string | undefined }) => {
          const generation = await generateWithModelRoute({
            feature: "oracle_router",
            deadlineMs: (await readActiveFeatureConfig("oracle_router"))?.deadlineMs,
            supabase,
            traceContext: { userId: input.userId, request: req, metadata: { promptContract: "oracle-tools-2026-11-11" } },
            system: input.system,
            messages: input.messages as never,
            fallbackText: "",
            safetyText: input.safetyText,
            acceptOutput: input.acceptOutput
          });
          return { text: generation.text, moderationStatus: generation.moderationStatus as "passed" | "blocked" | "fallback", finishReason: generation.finishReason, model: sanitizeProviderMetadata(generation) };
        }
      } : {}),
      recordSafety: async (userId, reason) => {
        if (!supabase || !serverEvents) return false;
        const { error } = await serverEvents.from("safety_events").insert({
          user_id: userId, feature: "oracle", reason,
          summary: `oracle safety support: ${reason}`, status: "open"
        });
        return !error;
      }
    })(req);
  };
}

if (import.meta.main) serve(createOracleHandler());
