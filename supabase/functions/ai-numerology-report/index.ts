import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.7.1";
import { generateWithModelRoute, resolveFeatureRoute } from "../_shared/model-router.ts";
import { claimDeliveredAttempt } from "../_shared/daily-attempts.ts";
import { insertServerEvent } from "../_shared/server-events.ts";
import { aiAuthUserOrUnavailable } from "../_shared/ai-request-guard.ts";
import { featureEnabledStrict } from "../_shared/feature-switch.ts";
import { resolveGlobalPrompt } from "../_shared/global-prompt.ts";
import { numerologyReportDailyLimits } from "../_shared/account-tier-policy.ts";
import { PREMIUM_ENTITLEMENTS, resolveServerTier } from "../_shared/premium-entitlement.ts";
import { judgeReportShadow, reportJudgeMode } from "../_shared/report-judge.ts";
import { ATTEMPT_EVENT, createNumerologyReportHandler, DELIVERED_EVENT, FEATURE } from "./handler.ts";

// Bản đồ số "Báo cáo tổng hợp" (Owner decisions 2026-11-28). Reads run with the caller's own client (user JWT) under
// RLS: the switch, the prompt and the subscription rows. Two writes use the function's service key for the user id
// verified from the JWT: the daily attempt claim (D3, 2026-12-01, the atomic RPC nilaza_claim_daily_attempt via
// claimDeliveredAttempt) and, since lô 2.3 (18/12/2026, migration 20261218120000), the delivered usage_events row and
// safety_events via insertServerEvent. No model campaign applies to this feature. The switch row is seeded
// enabled=false, so the function answers 503 feature_paused until the Owner turns it on in Admin. The report itself is
// returned to the phone and saved there only.
const handler = createNumerologyReportHandler(req => {
  const url = Deno.env.get("SUPABASE_URL"), anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!url || !anonKey) return null;
  const supabase = createClient(url, anonKey, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
    auth: { persistSession: false, autoRefreshToken: false }
  });
  let userCreatedAt: string | null = null;
  const limits = numerologyReportDailyLimits();
  return {
    authenticate: async token => {
      const { data, error } = await supabase.auth.getUser(token);
      userCreatedAt = data?.user?.created_at ?? null;
      return aiAuthUserOrUnavailable(data?.user, error);
    },
    featureEnabled: () => featureEnabledStrict(supabase as never, FEATURE),
    // A paid entitlement or the shared tier switch grants Premium; an unreadable subscription row refuses the call.
    readTier: async userId => {
      const { data, error } = await (supabase as unknown as { from(table: string): { select(columns: string): { eq(column: string, value: string): { in(column: string, values: readonly string[]): PromiseLike<{ data: unknown; error: unknown }> } } } })
        .from("subscriptions").select("entitlement,status,current_period_end").eq("user_id", userId).in("entitlement", PREMIUM_ENTITLEMENTS);
      if (error) throw new Error("tier_unavailable");
      return resolveServerTier({ subscriptions: Array.isArray(data) ? data : [], user: { created_at: userCreatedAt } });
    },
    claimAttempt: userId => claimDeliveredAttempt(supabase as never, {
      userId, feature: FEATURE, deliveredEvent: DELIVERED_EVENT, attemptEvent: ATTEMPT_EVENT,
      deliveredLimit: limits.delivered, attemptLimit: limits.attempts
    }),
    resolvePrompt: language => resolveGlobalPrompt(supabase, FEATURE, language),
    // Active route only: no campaign client is passed, so no model campaign is read for this feature.
    resolveRoute: (userId, language) => resolveFeatureRoute(supabase, FEATURE, userId, { locale: language }),
    generate: input => generateWithModelRoute({ ...input, supabase }),
    // Shadow AI judge: only when the secret REPORT_JUDGE_MODE is exactly "shadow"; otherwise undefined and nothing is sent to Google.
    judgeShadow: reportJudgeMode(name => Deno.env.get(name)) === "shadow" ? report => judgeReportShadow(report) : undefined,
    recordUsage: async row => {
      // Lô 2.3 (18/12/2026): usage_events and safety_events are written only by the server (migration 20261218120000),
      // through insertServerEvent; the rows carry the user id the handler verified from the JWT.
      const { error } = await insertServerEvent("usage_events", row);
      return !error;
    },
    recordSafetyEvent: async row => {
      await insertServerEvent("safety_events", row); // Best effort.
    }
  };
});
// CORS Access-Control-Allow-Origin is provided by the shared tested handler.
serve(async (req) => await handler(req));
