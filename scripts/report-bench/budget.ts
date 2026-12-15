// Lot P0: the spend guard. The Owner approved a 3 USD test budget (question Q3, 15/12/2026); the code refuses anything
// above it, so a typo in a command line cannot raise the ceiling. Money is counted in micro-USD, like the router.
import { projectCallCostMicro, referencePrice } from "../../supabase/functions/_shared/provider-registry.ts";

export const OWNER_APPROVED_BUDGET_USD = 3;
export const MAX_BUDGET_MICRO = OWNER_APPROVED_BUDGET_USD * 1_000_000;
/** [input, output] micro-USD per token for a model the price book does not list: deliberately high. */
export const UNLISTED_MODEL_PRICE: [number, number] = [3, 15];
/** Vietnamese with accents tokenises worse than the router's 3 characters per token; project with 2 to stay on the safe side. */
const SAFETY_FACTOR_ON_INPUT = 1.5;

export class BudgetExceeded extends Error {
  constructor(readonly projectedMicro: number, readonly committedMicro: number, readonly capMicro: number) {
    super(`budget_exceeded: ${committedMicro} + ${projectedMicro} > ${capMicro} micro-USD`);
    this.name = "BudgetExceeded";
  }
}

export function usdToMicro(usd: number): number {
  if (!Number.isFinite(usd) || usd <= 0) throw new Error("budget must be a positive number of USD");
  if (usd > OWNER_APPROVED_BUDGET_USD) throw new Error(`budget above the approved ${OWNER_APPROVED_BUDGET_USD} USD is refused`);
  return Math.round(usd * 1_000_000);
}

export function priceOf(provider: string, model: string): { price: [number, number]; listed: boolean } {
  const listed = referencePrice(provider as never, model);
  return { price: listed ?? UNLISTED_MODEL_PRICE, listed: !!listed };
}

/** Worst case for one model step: every input character counted generously plus the whole output allowance. */
export function projectStepMicro(provider: string, model: string, inputChars: number, maxOutputTokens: number): number {
  return projectCallCostMicro(priceOf(provider, model).price, Math.ceil(inputChars * SAFETY_FACTOR_ON_INPUT), maxOutputTokens);
}

export type Ticket = { id: number; projectedMicro: number };

/**
 * Money already spent plus money reserved for calls in flight can never pass the cap. A call is reserved at its worst
 * case before it starts; when it ends the reservation is replaced by the real (or, when unknown, the projected) cost.
 */
export class BudgetGuard {
  private spent = 0;
  private open = new Map<number, number>();
  private next = 1;
  unknownCostCalls = 0;
  calls = 0;

  constructor(readonly capMicro: number) {
    if (!Number.isInteger(capMicro) || capMicro <= 0 || capMicro > MAX_BUDGET_MICRO) throw new Error("invalid budget cap");
  }

  get spentMicro() { return this.spent; }
  get committedMicro() { return this.spent + [...this.open.values()].reduce((sum, value) => sum + value, 0); }
  get remainingMicro() { return this.capMicro - this.committedMicro; }

  reserve(projectedMicro: number): Ticket {
    if (!Number.isFinite(projectedMicro) || projectedMicro < 0) throw new Error("invalid projection");
    if (this.committedMicro + projectedMicro > this.capMicro) throw new BudgetExceeded(projectedMicro, this.committedMicro, this.capMicro);
    const ticket = { id: this.next++, projectedMicro };
    this.open.set(ticket.id, projectedMicro);
    return ticket;
  }

  /** `actualMicro` null means the cost is unknown: the projection stays counted. */
  settle(ticket: Ticket, actualMicro: number | null): number {
    if (!this.open.delete(ticket.id)) throw new Error("unknown ticket");
    this.calls += 1;
    const counted = actualMicro === null ? ticket.projectedMicro : Math.max(0, Math.round(actualMicro));
    if (actualMicro === null) this.unknownCostCalls += 1;
    this.spent += counted;
    return counted;
  }
}
