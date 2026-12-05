// The one place that names what the store dashboards must contain for Premium to work.
// Dashboard setup (Owner) and code must agree on these ids; docs/release/REVENUECAT_CONNECT_2026-12-05.vi.md
// lists the steps. Only the entitlement and the package ids are read by the app at run time: Google Play
// product ids are listed so a test can pin them and the guide can point at one source.

/** Entitlement id in the RevenueCat dashboard; equal to PREMIUM_ENTITLEMENT in supabase/functions/_shared/premium-entitlement.ts. */
export const BILLING_PREMIUM_ENTITLEMENT = "premium";

/** The offering the app reads is the one marked Default (`current`); this is the identifier the Owner creates for it. */
export const BILLING_OFFERING_ID = "default";

export type BillingPlanKind = "monthly" | "annual";

/** RevenueCat package identifiers inside the default offering. */
export const BILLING_PACKAGE_IDS: Record<BillingPlanKind, string> = {
  monthly: "$rc_monthly",
  annual: "$rc_annual",
};

/** RevenueCat package types, used as a fallback when a package was given another identifier. */
export const BILLING_PACKAGE_TYPES: Record<BillingPlanKind, string> = {
  monthly: "MONTHLY",
  annual: "ANNUAL",
};

/** Google Play subscription id and base plan ids (Play Console, Monetize with Play, Products, Subscriptions). */
export const BILLING_PLAY_SUBSCRIPTION_ID = "nilaza_premium";
export const BILLING_PLAY_BASE_PLAN_IDS: Record<BillingPlanKind, string> = {
  monthly: "monthly",
  annual: "annual",
};

/** RevenueCat product identifier for a Google Play base plan: `<subscription_id>:<base-plan-id>`. */
export const BILLING_PLAY_PRODUCT_IDS: Record<BillingPlanKind, string> = {
  monthly: `${BILLING_PLAY_SUBSCRIPTION_ID}:${BILLING_PLAY_BASE_PLAN_IDS.monthly}`,
  annual: `${BILLING_PLAY_SUBSCRIPTION_ID}:${BILLING_PLAY_BASE_PLAN_IDS.annual}`,
};
