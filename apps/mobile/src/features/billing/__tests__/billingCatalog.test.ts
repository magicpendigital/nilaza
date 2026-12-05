import { readFileSync } from "fs";
import { join } from "path";
import { BILLING_PREMIUM_ENTITLEMENT as clientExport } from "../billingClient";
import {
  BILLING_OFFERING_ID,
  BILLING_PACKAGE_IDS,
  BILLING_PACKAGE_TYPES,
  BILLING_PLAY_PRODUCT_IDS,
  BILLING_PREMIUM_ENTITLEMENT,
} from "../billingCatalog";
import { PREMIUM_ENTITLEMENT } from "../premiumEntitlement";
import { createBillingClient } from "../billingClient";
import { fakePurchases, pkg } from "../__fakes__/fakePurchases";

describe("billing catalog", () => {
  it("uses one entitlement id in the app and on the server", () => {
    const server = readFileSync(join(__dirname, "../../../../../../supabase/functions/_shared/premium-entitlement.ts"), "utf8");
    const serverId = /export const PREMIUM_ENTITLEMENT = "([^"]+)"/.exec(server)?.[1];
    expect(serverId).toBeDefined();
    expect(BILLING_PREMIUM_ENTITLEMENT).toBe(serverId);
    expect(PREMIUM_ENTITLEMENT).toBe(serverId);
    expect(clientExport).toBe(serverId);
  });

  it("pins the dashboard ids the Owner creates (guide docs/release/REVENUECAT_CONNECT_2026-12-05.vi.md)", () => {
    expect(BILLING_OFFERING_ID).toBe("default");
    expect(BILLING_PACKAGE_IDS).toEqual({ monthly: "$rc_monthly", annual: "$rc_annual" });
    expect(BILLING_PACKAGE_TYPES).toEqual({ monthly: "MONTHLY", annual: "ANNUAL" });
    expect(BILLING_PLAY_PRODUCT_IDS).toEqual({ monthly: "nilaza_premium:monthly", annual: "nilaza_premium:annual" });
  });

  it("finds each plan by its catalog package id when the SDK offers no direct monthly or annual field", async () => {
    const monthly = { ...pkg("monthly", 99_000, "99.000 ₫"), packageType: "CUSTOM" };
    const annual = { ...pkg("annual", 799_000, "799.000 ₫"), packageType: "CUSTOM" };
    const { module } = fakePurchases({
      getOfferings: jest.fn(async () => ({ current: { identifier: BILLING_OFFERING_ID, monthly: null, annual: null, availablePackages: [monthly, annual] } })),
    });
    const client = createBillingClient({ loadModule: () => module, apiKey: "goog_test" });
    await client.identify("11111111-1111-4111-8111-111111111111");
    const result = await client.getOffer();
    expect(result.status).toBe("ok");
    if (result.status === "ok") {
      expect(result.offer.monthly?.identifier).toBe(BILLING_PACKAGE_IDS.monthly);
      expect(result.offer.annual?.identifier).toBe(BILLING_PACKAGE_IDS.annual);
    }
  });
});
