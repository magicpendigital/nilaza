import fs from "node:fs";
import path from "node:path";
import { collectBillingEnvErrors, collectStaticBillingErrors, parseBillingOptions } from "./mobile-billing-config.mjs";

const root = process.cwd();
const app = JSON.parse(fs.readFileSync(path.join(root, "apps", "mobile", "app.json"), "utf8")).expo;
const gradlePath = path.join(root, "apps", "mobile", "android", "app", "build.gradle");
const gradle = fs.readFileSync(gradlePath, "utf8");
const versionCode = gradle.match(/\bversionCode\s+(\d+)/)?.[1];
const versionName = gradle.match(/\bversionName\s+"([^"]+)"/)?.[1];
const eas = JSON.parse(fs.readFileSync(path.join(root, "apps", "mobile", "eas.json"), "utf8"));
const errors = [];

if (!Number.isInteger(app.android?.versionCode) || app.android.versionCode < 1) errors.push("app.json Android versionCode must be a positive integer");
if (versionCode !== String(app.android?.versionCode)) errors.push(`Android Gradle versionCode (${versionCode || "missing"}) must match app.json (${app.android?.versionCode})`);
if (versionName !== app.version) errors.push(`Android Gradle versionName (${versionName || "missing"}) must match app.json (${app.version})`);
if (app.ios?.buildNumber !== String(app.android?.versionCode)) errors.push("iOS buildNumber must match the current Android versionCode for the shared internal release line");
if (app.ios?.bundleIdentifier !== app.android?.package) errors.push(`iOS bundleIdentifier (${app.ios?.bundleIdentifier || "missing"}) must match the Android package (${app.android?.package || "missing"})`);
if (app.ios?.config?.usesNonExemptEncryption !== false) errors.push("app.json ios.config.usesNonExemptEncryption must be false (the app uses only standard HTTPS)");

// Billing (RevenueCat + Google Play). Static checks always run. Add --billing (or NILAZA_REQUIRE_BILLING_ENV=1)
// to a build machine that must produce a build with billing: it then requires EXPO_PUBLIC_REVENUECAT_ANDROID_KEY
// (a goog_ public key). Add --production to reject EXPO_PUBLIC_BILLING_TEST=true. Variable values are never printed.
// EAS cloud builds read their variables from the EAS environment, which this script cannot see.
errors.push(...collectStaticBillingErrors({ app, eas }));
errors.push(...collectBillingEnvErrors(process.env, parseBillingOptions(process.argv.slice(2), process.env)));

if (errors.length) {
  console.error("Mobile release configuration validation failed:");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`Mobile release configuration passed: ${app.version} (Android ${app.android.versionCode}, iOS ${app.ios.buildNumber}).`);
