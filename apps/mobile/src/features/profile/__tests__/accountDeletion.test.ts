import { accountDeleteLive, canOfferAccountDeletion } from "../accountDeletion";

// Lot 1.1 (2026-12-18): in-app account deletion is switched on (Google Play requirement).
describe("account deletion switch", () => {
  it("is on in this build", () => {
    expect(accountDeleteLive).toBe(true);
  });

  it("offers the Delete account row only to a signed-in account", () => {
    expect(canOfferAccountDeletion("a829c21f-1f03-41bf-991a-d49684c2e495")).toBe(true);
    expect(canOfferAccountDeletion(undefined)).toBe(false);
    expect(canOfferAccountDeletion(null)).toBe(false);
    expect(canOfferAccountDeletion("")).toBe(false);
  });

  it("hides the row everywhere when the switch is off", () => {
    expect(canOfferAccountDeletion("a829c21f-1f03-41bf-991a-d49684c2e495", false)).toBe(false);
  });
});
