// Canary chooser for the persona-chat prompt order (lô 1a, 11/12/2026).
// PERSONA_PROMPT_B2_PERCENT is an integer 0..100. Unset, empty, not a number or <= 0 means 0 (today's order for
// everyone). The bucket comes from the user id, so one person stays in the same group between turns.
import type { PromptOrder } from "./persona-prompt-assembler.ts";

export function parseB2Percent(raw: unknown): number {
  if (typeof raw !== "string" || !/^\s*\d{1,3}\s*$/.test(raw)) return 0;
  return Math.min(100, Math.max(0, Number.parseInt(raw, 10)));
}

/** A stable bucket 0..99 for an id (FNV-1a, 32 bit). */
export function bucketOf(id: string): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < id.length; index += 1) {
    hash ^= id.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash % 100;
}

export function promptOrderFor(userId: string | null | undefined, percentRaw: unknown): PromptOrder {
  const percent = parseB2Percent(percentRaw);
  if (percent <= 0 || !userId) return "legacy";
  return bucketOf(userId) < percent ? "b2" : "legacy";
}
