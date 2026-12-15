// Lot P0: twenty deterministic SYNTHETIC numerology requests. This is the only input the bench accepts, on purpose: it has
// no option to read a file or a name, so no real person's data can reach a model through it.
import {
  arrowsFromDigits, checkNumerologyReportRequest, expectedReportBlockIds, resolveReportSections,
  type NumerologyReportRequest, type ReportSectionBlocks
} from "../../supabase/functions/_shared/numerology-payload.ts";

export type Language = "vi" | "en";
export type Fixture = { id: string; request: NumerologyReportRequest; sections: ReportSectionBlocks[] };

const CORE = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "11/2", "22/4"] as const;
const CYCLE = ["1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;
const CHALLENGE = ["0", "1", "2", "3", "4", "5", "6", "7", "8"] as const;

/** Small seeded generator (mulberry32): the same index always gives the same fixture. */
function seeded(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function candidate(index: number, attempt: number, language: Language): unknown {
  const random = seeded(index * 7919 + attempt * 104729 + 13);
  const pick = <T,>(items: readonly T[]): T => items[Math.floor(random() * items.length)];
  const digitCount = 3 + Math.floor(random() * 6);
  const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  const digits: number[] = [];
  while (digits.length < digitCount) digits.push(pool.splice(Math.floor(random() * pool.length), 1)[0]);
  digits.sort((a, b) => a - b);
  const { fullArrows, emptyArrows } = arrowsFromDigits(digits);
  // Every seventh request (from the fourth) has no name numbers, as when the reader skipped the name field.
  const withName = index % 7 !== 3;
  const numbers: Record<string, unknown> = {
    lifePath: pick(CORE), birthday: pick(CORE),
    ...(withName ? { expression: pick(CORE), soulUrge: pick(CORE), personality: pick(CORE) } : {}),
    personalYear: pick(CYCLE), personalMonth: pick(CYCLE),
    pinnacle: { stage: 1 + Math.floor(random() * 4), number: pick(CORE) },
    ...(random() < 0.8 ? { challenge: pick(CHALLENGE) } : {})
  };
  const chart = { digits, fullArrows, emptyArrows };
  // The block ids must be exactly what the numbers lead to; build them from the same function the server uses.
  const blockIds = expectedReportBlockIds(numbers as never, chart as never);
  return { version: 1, feature: "numerology_report", language, numbers, chart, blockIds };
}

/** `count` valid synthetic requests (default 20), in a fixed order. */
export function buildFixtures(count = 20, language: Language = "vi"): Fixture[] {
  if (!Number.isInteger(count) || count < 1 || count > 60) throw new Error("fixture count must be an integer from 1 to 60");
  const fixtures: Fixture[] = [];
  for (let index = 0; index < count; index += 1) {
    let made: Fixture | null = null;
    for (let attempt = 0; attempt < 40 && !made; attempt += 1) {
      const result = checkNumerologyReportRequest(candidate(index, attempt, language));
      if ("error" in result) continue;
      const sections = resolveReportSections(result.request);
      if (sections) made = { id: `syn-${String(index + 1).padStart(2, "0")}`, request: result.request, sections };
    }
    if (!made) throw new Error(`could not build a valid synthetic request for index ${index}`);
    fixtures.push(made);
  }
  return fixtures;
}
