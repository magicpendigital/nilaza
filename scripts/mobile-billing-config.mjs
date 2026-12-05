// Billing checks for the mobile release configuration (RevenueCat + Google Play, 2026-12-05).
// Pure functions: the validator script feeds them app.json, eas.json and process.env.
// Nothing here prints or returns a variable VALUE; messages name variables only.

export const BILLING_PERMISSION = "com.android.vending.BILLING";
export const ANDROID_KEY_VARIABLE = "EXPO_PUBLIC_REVENUECAT_ANDROID_KEY";
export const BILLING_TEST_VARIABLE = "EXPO_PUBLIC_BILLING_TEST";
export const PLAY_PROFILE = "play-internal";
// Public Google Play SDK keys start with goog_ (Owner, 2026-12-05; the RevenueCat pages read that day do not name the prefix).
export const ANDROID_PUBLIC_KEY_PREFIX = "goog_";

const SECRET_VALUE = /^(?:sk_|sb_secret_|sk-)/i;
const SECRET_NAME = /(?:SECRET|SERVICE_ROLE|PRIVATE|WEBHOOK)/i;

/** Static checks on app.json (expo section) and eas.json: always on. */
export function collectStaticBillingErrors({ app, eas }) {
  const errors = [];
  if (!Array.isArray(app?.android?.permissions) || !app.android.permissions.includes(BILLING_PERMISSION)) {
    errors.push(`app.json android.permissions must include ${BILLING_PERMISSION} (Google Play Billing; Play Console needs it in the uploaded bundle)`);
  }
  const profile = eas?.build?.[PLAY_PROFILE];
  if (!profile) {
    errors.push(`eas.json needs the build profile "${PLAY_PROFILE}" (the store bundle the billing guide uses)`);
  } else {
    if (profile.distribution !== "store") errors.push(`eas.json ${PLAY_PROFILE}.distribution must be "store"`);
    if (profile.android?.buildType !== "app-bundle") errors.push(`eas.json ${PLAY_PROFILE}.android.buildType must be "app-bundle" (Google Play takes an AAB)`);
    if (typeof profile.environment !== "string" || !profile.environment) {
      errors.push(`eas.json ${PLAY_PROFILE}.environment must name the EAS environment that holds ${ANDROID_KEY_VARIABLE}`);
    }
  }
  return errors;
}

/**
 * Environment checks.
 * - Always: no secret-looking value or name in an EXPO_PUBLIC_* variable (they are embedded in the app).
 * - requireBilling: the Android public SDK key must be present and start with goog_.
 * - production: the closed-test flag EXPO_PUBLIC_BILLING_TEST must not be true.
 */
export function collectBillingEnvErrors(env, { requireBilling = false, production = false } = {}) {
  const errors = [];
  const source = env ?? {};
  for (const [name, value] of Object.entries(source)) {
    if (!name.startsWith("EXPO_PUBLIC_") || typeof value !== "string" || !value.trim()) continue;
    if (SECRET_VALUE.test(value.trim())) errors.push(`${name} holds a secret-looking value (sk_ or sb_secret_): EXPO_PUBLIC_* variables are embedded in the app, so use the public key instead`);
    else if (SECRET_NAME.test(name)) errors.push(`${name} looks like a secret name: never put secrets, webhook values or service-role keys in EXPO_PUBLIC_*`);
  }
  if (requireBilling) {
    const key = typeof source[ANDROID_KEY_VARIABLE] === "string" ? source[ANDROID_KEY_VARIABLE].trim() : "";
    if (!key) {
      errors.push(`${ANDROID_KEY_VARIABLE} is missing: a build with billing needs the RevenueCat public SDK key of the Google Play app (starts with ${ANDROID_PUBLIC_KEY_PREFIX}); set it in the EAS environment of the build profile`);
    } else if (!key.startsWith(ANDROID_PUBLIC_KEY_PREFIX)) {
      errors.push(`${ANDROID_KEY_VARIABLE} does not start with ${ANDROID_PUBLIC_KEY_PREFIX}: use the public SDK key of the Google Play app, not a secret key, an iOS key or a Test Store key`);
    }
  }
  if (production && String(source[BILLING_TEST_VARIABLE] ?? "").trim().toLowerCase() === "true") {
    errors.push(`${BILLING_TEST_VARIABLE}=true must not be set for a production build (it shows the purchase screen before Premium is on sale)`);
  }
  return errors;
}

/** Parses --billing / --production and the NILAZA_REQUIRE_BILLING_ENV=1 switch. */
export function parseBillingOptions(argv, env) {
  return {
    requireBilling: argv.includes("--billing") || (env?.NILAZA_REQUIRE_BILLING_ENV ?? "").trim() === "1",
    production: argv.includes("--production"),
  };
}
