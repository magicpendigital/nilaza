import { readFileSync } from "fs";
import { join } from "path";
import { resolvePlanScreenState, type PlanScreenState } from "../planScreenState";
import { buildPlanScreenModel, formatPlanMoment, planLimits, planRowDetail, planScreenModelLines, type PlanCopyLanguage } from "../planScreenCopy";
import type { AccountTierPolicy } from "../../owner/accountTierPolicy";

// apps/mobile/src/features/billing/__tests__ -> repo root
const repoRoot = join(__dirname, "..", "..", "..", "..", "..", "..");
const readJson = (relativePath: string) => JSON.parse(readFileSync(join(repoRoot, relativePath), "utf8"));

const allPremium: AccountTierPolicy = { mode: "all_premium", trialHours: 24, premiumOnSale: false };
const trialPolicy: AccountTierPolicy = { mode: "new_account_trial", trialHours: 24, premiumOnSale: false };
const freePolicy: AccountTierPolicy = { mode: "free", trialHours: 24, premiumOnSale: false };

describe("resolvePlanScreenState", () => {
  const created = new Date(2026, 11, 14, 21, 30);
  const createdAt = created.toISOString();
  const hour = 60 * 60 * 1000;

  it("maps a visitor without an account to the guest frame (P7)", () => {
    expect(resolvePlanScreenState({ policy: allPremium, signedIn: false })).toEqual({ id: "guest" });
    expect(resolvePlanScreenState({ policy: freePolicy, signedIn: false })).toEqual({ id: "guest" });
  });

  it("maps all_premium to the closed test frame (P1)", () => {
    expect(resolvePlanScreenState({ policy: allPremium, signedIn: true, accountCreatedAt: createdAt })).toEqual({ id: "closedTest" });
  });

  it("maps free to the Free frame (P5)", () => {
    expect(resolvePlanScreenState({ policy: freePolicy, signedIn: true, accountCreatedAt: createdAt })).toEqual({ id: "free" });
  });

  it("shows the trial (P2) inside the window and after-trial (P4) once it has passed", () => {
    const inside = resolvePlanScreenState({ policy: trialPolicy, signedIn: true, accountCreatedAt: createdAt, now: new Date(created.getTime() + 23 * hour) });
    expect(inside).toEqual({ id: "trial", trialStartsAt: created, trialEndsAt: new Date(created.getTime() + 24 * hour), trialHours: 24 });
    const atEnd = resolvePlanScreenState({ policy: trialPolicy, signedIn: true, accountCreatedAt: createdAt, now: new Date(created.getTime() + 24 * hour) });
    expect(atEnd).toEqual({ id: "afterTrial", trialEndsAt: new Date(created.getTime() + 24 * hour) });
  });

  it("fails closed to the plain Free frame when the trial cannot be measured", () => {
    expect(resolvePlanScreenState({ policy: trialPolicy, signedIn: true })?.id).toBe("free");
    expect(resolvePlanScreenState({ policy: trialPolicy, signedIn: true, accountCreatedAt: "not a date" })?.id).toBe("free");
    // A creation time in the future (clock skew) never opens a trial.
    expect(resolvePlanScreenState({ policy: trialPolicy, signedIn: true, accountCreatedAt: createdAt, now: new Date(created.getTime() - hour) })?.id).toBe("free");
  });

  it("returns nothing while Premium is on sale, so the purchase screen stays as it was", () => {
    expect(resolvePlanScreenState({ policy: { ...allPremium, premiumOnSale: true }, signedIn: true })).toBeNull();
    expect(resolvePlanScreenState({ policy: allPremium, signedIn: true, premiumOnSale: true })).toBeNull();
  });
});

describe("formatPlanMoment", () => {
  it("writes the phone-local time the way the copy file shows it", () => {
    const moment = new Date(2026, 11, 15, 21, 30);
    expect(formatPlanMoment(moment, "vi")).toBe("21:30 15/12");
    expect(formatPlanMoment(moment, "en")).toBe("9:30 pm, 15 Dec");
    expect(formatPlanMoment(new Date(2026, 0, 3, 0, 5), "vi")).toBe("00:05 03/01");
    expect(formatPlanMoment(new Date(2026, 0, 3, 0, 5), "en")).toBe("12:05 am, 3 Jan");
    expect(formatPlanMoment(new Date(2026, 0, 3, 12, 0), "en")).toBe("12:00 pm, 3 Jan");
  });
});

describe("plan screen copy matches the Owner-approved copy file", () => {
  const copyFile = readJson("docs/design/ux-analysis/customer-privacy-plan-screens-2026-12-15.copy.json");
  type CopyString = { k: string; vi: string; en: string };
  type Frame = { rid: string; strings: CopyString[]; variants?: Array<CopyString & { label: string }> };
  const frame = (rid: string): Frame => {
    const found = (copyFile.frames as Frame[]).find((item) => item.rid === rid);
    if (!found) throw new Error(`missing frame ${rid}`);
    return found;
  };

  const start = new Date(2026, 11, 14, 21, 30);
  const end = new Date(2026, 11, 15, 21, 30);
  const states: Record<string, PlanScreenState> = {
    "Pla-P1-26": { id: "closedTest" },
    "Pla-P2-27": { id: "trial", trialStartsAt: start, trialEndsAt: end, trialHours: 24 },
    "Pla-P4-29": { id: "afterTrial", trialEndsAt: end },
    "Pla-P5-30": { id: "free" },
    "Pla-P7-33": { id: "guest" },
  };

  // The copy file's expected text for one frame: main strings, except trial.keepData which uses the
  // «memoryNotebook is not open yet» variant (the notebook is not open), and placeholders filled like the app.
  const expected = (rid: string, language: PlanCopyLanguage) => {
    const { strings, variants = [] } = frame(rid);
    const noNotebook = variants.find((variant) => variant.k === "trial.keepData" && variant.label === "when memoryNotebook is not open yet");
    return strings.map(({ k, ...text }) => {
      const raw = k === "trial.keepData" ? noNotebook![language] : text[language];
      const filled = raw
        .replace("{hours}", "24")
        .replace("{startTime}", formatPlanMoment(start, language))
        .replace("{endTime}", formatPlanMoment(end, language));
      return { k, text: filled };
    });
  };

  it("the shared policy numbers still produce the approved Free-plan sentences", () => {
    const policy = readJson("packages/agent-config/account-tier-policy.json");
    expect(planLimits).toEqual({
      tarotDailyLimit: policy.tarotAi.dailyLimit,
      tarotRetries: policy.tarotAi.failedAttemptAllowance,
      chatDailyLimit: policy.personaChat.dailyLimit,
    });
    expect(states["Pla-P2-27"].trialHours).toBe(policy.trialHours);
  });

  for (const rid of Object.keys(states)) {
    for (const language of ["vi", "en"] as const) {
      it(`${rid} (${language}) is identical, string by string and in order`, () => {
        const model = buildPlanScreenModel(states[rid], language);
        expect(planScreenModelLines(model)).toEqual(expected(rid, language));
      });
    }
  }

  it("S26 (trial ended) shares the after-trial strings", () => {
    for (const language of ["vi", "en"] as const) {
      const lines = planScreenModelLines(buildPlanScreenModel(states["Pla-P4-29"], language));
      for (const line of expected("Sta-S26-61", language)) expect(lines).toContainEqual(line);
    }
  });

  it("never uses the B labels while Premium is not on sale", () => {
    const text = JSON.stringify(Object.values(states).map((state) => ["vi", "en"].map((language) => planScreenModelLines(buildPlanScreenModel(state, language as PlanCopyLanguage)))));
    for (const banned of ["Dùng được", "Có trong Premium", "Premium gồm", "Available", "Included in Premium", "Premium includes"]) {
      expect(text).not.toContain(banned);
    }
  });

  it("the Tôi row detail reuses approved strings", () => {
    const strings = (rid: string, k: string) => frame(rid).strings.find((item) => item.k === k)!;
    expect(planRowDetail(states["Pla-P1-26"], "vi")).toBe(strings("Pla-P1-26", "closed.chip").vi);
    expect(planRowDetail(states["Pla-P5-30"], "en")).toBe(strings("Pla-P5-30", "plan.status.free").en);
    expect(planRowDetail(states["Pla-P4-29"], "vi")).toBe(strings("Pla-P4-29", "plan.status.free").vi);
    expect(planRowDetail(states["Pla-P2-27"], "vi")).toBe(strings("Pla-P2-27", "trial.title").vi.replace("{hours}", "24"));
    expect(planRowDetail(states["Pla-P7-33"], "vi")).toBeUndefined();
  });
});
