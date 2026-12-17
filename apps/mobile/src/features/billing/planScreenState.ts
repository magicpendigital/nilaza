import { accountTierPolicy, resolveAccountTier, type AccountTierPolicy } from "../owner/accountTierPolicy";

/**
 * Which «Gói của bạn» frame (C3, Owner design 14/12/2026, copy 17/12/2026) the account sees while
 * Premium is not on sale:
 * - guest: not signed in (P7)
 * - closedTest: policy mode all_premium (P1)
 * - trial: new_account_trial and still inside the trial window (P2)
 * - afterTrial: new_account_trial and the window has passed (P4 / S26)
 * - free: policy mode free, or a trial that cannot be measured (P5); fails closed like resolveAccountTier
 */
export type PlanScreenStateId = "guest" | "closedTest" | "trial" | "afterTrial" | "free";

export type PlanScreenState = {
  id: PlanScreenStateId;
  /** Account creation time; only for trial. */
  trialStartsAt?: Date;
  /** Account creation time + trialHours; for trial and afterTrial. */
  trialEndsAt?: Date;
  /** policy.trialHours; for trial. */
  trialHours?: number;
};

/**
 * Pure: derives the frame from the live tier policy. Returns null while Premium is on sale, because this
 * lot only covers the not-on-sale frames; callers keep the purchase screen then.
 */
export function resolvePlanScreenState(input: {
  policy?: AccountTierPolicy;
  signedIn: boolean;
  accountCreatedAt?: string;
  now?: Date;
  /** Defaults to policy.premiumOnSale. */
  premiumOnSale?: boolean;
}): PlanScreenState | null {
  const policy = input.policy ?? accountTierPolicy;
  if (input.premiumOnSale ?? policy.premiumOnSale) return null;
  if (!input.signedIn) return { id: "guest" };
  if (policy.mode === "all_premium") return { id: "closedTest" };
  if (policy.mode !== "new_account_trial") return { id: "free" };

  const now = input.now ?? new Date();
  // Same time math as the app tier: Premium here means "inside the trial window".
  const tier = resolveAccountTier({ policy, signedIn: true, accountCreatedAt: input.accountCreatedAt, now });
  const createdMs = input.accountCreatedAt ? Date.parse(input.accountCreatedAt) : Number.NaN;
  const endMs = createdMs + policy.trialHours * 60 * 60 * 1000;
  if (tier === "premium") {
    return { id: "trial", trialStartsAt: new Date(createdMs), trialEndsAt: new Date(endMs), trialHours: policy.trialHours };
  }
  // Unknown creation time or a creation time in the future: no end time to show, so the plain Free frame.
  if (!Number.isFinite(endMs) || now.getTime() < endMs) return { id: "free" };
  return { id: "afterTrial", trialEndsAt: new Date(endMs) };
}
