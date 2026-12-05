import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import {
  ANDROID_KEY_VARIABLE,
  BILLING_PERMISSION,
  collectBillingEnvErrors,
  collectStaticBillingErrors,
  parseBillingOptions,
} from "./mobile-billing-config.mjs";

const app = JSON.parse(fs.readFileSync("apps/mobile/app.json", "utf8")).expo;
const eas = JSON.parse(fs.readFileSync("apps/mobile/eas.json", "utf8"));

test("the repository's own app.json and eas.json pass the static billing checks", () => {
  assert.deepEqual(collectStaticBillingErrors({ app, eas }), []);
});

test("static checks name each missing piece", () => {
  const withoutPermission = { android: { permissions: [] } };
  assert.match(collectStaticBillingErrors({ app: withoutPermission, eas })[0], new RegExp(BILLING_PERMISSION.replaceAll(".", "\\.")));
  assert.match(collectStaticBillingErrors({ app, eas: { build: {} } })[0], /play-internal/);
  const broken = { build: { "play-internal": { distribution: "internal", android: { buildType: "apk" } } } };
  const messages = collectStaticBillingErrors({ app, eas: broken }).join("\n");
  assert.match(messages, /distribution/);
  assert.match(messages, /app-bundle/);
  assert.match(messages, /environment/);
});

test("without --billing a missing key is not an error (local and CI checks stay green)", () => {
  assert.deepEqual(collectBillingEnvErrors({}), []);
  assert.deepEqual(collectBillingEnvErrors({ EXPO_PUBLIC_SUPABASE_ANON_KEY: "sb_publishable_abc" }), []);
});

test("--billing requires the public Google Play key and never echoes a value", () => {
  assert.match(collectBillingEnvErrors({}, { requireBilling: true })[0], /missing/);
  assert.match(collectBillingEnvErrors({ [ANDROID_KEY_VARIABLE]: "   " }, { requireBilling: true })[0], /missing/);
  const wrong = collectBillingEnvErrors({ [ANDROID_KEY_VARIABLE]: "appl_abcdef123456" }, { requireBilling: true });
  assert.equal(wrong.length, 1);
  assert.match(wrong[0], /does not start with goog_/);
  assert.ok(!wrong[0].includes("abcdef123456"));
  assert.deepEqual(collectBillingEnvErrors({ [ANDROID_KEY_VARIABLE]: " goog_publicKey123 " }, { requireBilling: true }), []);
});

test("a secret in an EXPO_PUBLIC_* variable is always rejected, by value or by name, without printing it", () => {
  const byValue = collectBillingEnvErrors({ [ANDROID_KEY_VARIABLE]: "sk_secretValue999" });
  assert.equal(byValue.length, 1);
  assert.ok(!byValue[0].includes("secretValue999"));
  const byName = collectBillingEnvErrors({ EXPO_PUBLIC_REVENUECAT_WEBHOOK_AUTH: "x".repeat(40) });
  assert.match(byName[0], /EXPO_PUBLIC_REVENUECAT_WEBHOOK_AUTH/);
  assert.ok(!byName[0].includes("xxxxxxxx"));
  assert.match(collectBillingEnvErrors({ EXPO_PUBLIC_SUPABASE_URL: "sb_secret_abc" })[0], /EXPO_PUBLIC_SUPABASE_URL/);
  assert.deepEqual(collectBillingEnvErrors({ NOT_PUBLIC_SECRET: "sk_abc" }), []);
});

test("--production rejects the closed-test purchase flag", () => {
  assert.match(collectBillingEnvErrors({ EXPO_PUBLIC_BILLING_TEST: "true" }, { production: true })[0], /BILLING_TEST/);
  assert.match(collectBillingEnvErrors({ EXPO_PUBLIC_BILLING_TEST: " TRUE " }, { production: true })[0], /BILLING_TEST/);
  assert.deepEqual(collectBillingEnvErrors({ EXPO_PUBLIC_BILLING_TEST: "true" }), []);
  assert.deepEqual(collectBillingEnvErrors({ EXPO_PUBLIC_BILLING_TEST: "false" }, { production: true }), []);
});

test("options come from flags or NILAZA_REQUIRE_BILLING_ENV=1", () => {
  assert.deepEqual(parseBillingOptions([], {}), { requireBilling: false, production: false });
  assert.deepEqual(parseBillingOptions(["--billing", "--production"], {}), { requireBilling: true, production: true });
  assert.equal(parseBillingOptions([], { NILAZA_REQUIRE_BILLING_ENV: "1" }).requireBilling, true);
  assert.equal(parseBillingOptions([], { NILAZA_REQUIRE_BILLING_ENV: "0" }).requireBilling, false);
});
