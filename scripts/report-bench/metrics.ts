// Lot P0: deterministic quality proxies and the per-strategy summary. These numbers are NOT a verdict on quality: they
// catch repetition, copying and format failures. Whether a report reads better is for the blind human review.
import type { NumerologyReport } from "../../supabase/functions/_shared/numerology-report-prompt.ts";
import type { Fixture } from "./fixtures.ts";
import type { StrategyId, StrategyRun } from "./strategies.ts";

export const tokens = (text: string): string[] => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];

export function shingleSet(text: string, size: number): Set<string> {
  const words = tokens(text);
  const out = new Set<string>();
  for (let index = 0; index + size <= words.length; index += 1) out.add(words.slice(index, index + size).join(" "));
  return out;
}

export function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 && b.size === 0) return 0;
  let shared = 0;
  for (const item of a) if (b.has(item)) shared += 1;
  return shared / (a.size + b.size - shared);
}

const mean = (values: number[]): number | null => values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
export function percentile(values: number[], p: number): number | null {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.max(0, Math.ceil(p * sorted.length) - 1))];
}

/** Largest word-triple overlap between any two sections of one report: high means the chapters repeat each other. */
export function intraRepeat(report: NumerologyReport): number {
  const sets = report.sections.map((section) => shingleSet(section.body, 3));
  let worst = 0;
  for (let i = 0; i < sets.length; i += 1) for (let j = i + 1; j < sets.length; j += 1) worst = Math.max(worst, jaccard(sets[i], sets[j]));
  return worst;
}

/** Share of each body's word pairs that also occur in its own blocks (1 = pure copy, near 0 = text unrelated to the blocks). */
export function groundedness(report: NumerologyReport, fixture: Fixture): number {
  const values = report.sections.map((section) => {
    const own = fixture.sections.find((candidate) => candidate.id === section.id);
    const body = shingleSet(section.body, 2);
    if (!own || body.size === 0) return 0;
    const source = shingleSet(own.blocks.map((block) => block.text).join(" "), 2);
    let hit = 0;
    for (const item of body) if (source.has(item)) hit += 1;
    return hit / body.size;
  });
  return mean(values) ?? 0;
}

/** Share of each section's blocks that the report says it used. */
export function blockCoverage(report: NumerologyReport, fixture: Fixture): number {
  const values = report.sections.map((section) => {
    const own = fixture.sections.find((candidate) => candidate.id === section.id);
    if (!own || own.blocks.length === 0) return 0;
    return Math.min(1, new Set(section.blockIds).size / own.blocks.length);
  });
  return mean(values) ?? 0;
}

export const reportWords = (report: NumerologyReport): number =>
  report.sections.reduce((sum, section) => sum + tokens(section.body).length, 0) + report.questions.reduce((sum, question) => sum + tokens(question).length, 0);

/**
 * How alike the same chapter is across different people (word-triple overlap, averaged). A report that fits everyone
 * scores high. Needs at least two passing runs; null otherwise.
 */
export function genericness(runs: StrategyRun[]): number | null {
  const byChapter = new Map<string, Set<string>[]>();
  for (const run of runs) {
    if (!run.candidate) continue;
    for (const section of run.candidate.sections) byChapter.set(section.id, [...(byChapter.get(section.id) ?? []), shingleSet(section.body, 3)]);
  }
  const pairs: number[] = [];
  for (const sets of byChapter.values()) {
    for (let i = 0; i < sets.length; i += 1) for (let j = i + 1; j < sets.length; j += 1) pairs.push(jaccard(sets[i], sets[j]));
  }
  return mean(pairs);
}

export type StrategySummary = {
  strategy: StrategyId;
  cases: number;
  /** Passes the production check as it is today (structure and keyword filter). */
  passed: number;
  passRate: number | null;
  /** Passes every rule except the keyword filter. */
  structPassed: number;
  structPassRate: number | null;
  /** Reports the AI judge answered for, how many of them it left unflagged, and which questions it flagged. */
  judged: number;
  judgeClean: number;
  judgeFlags: Record<string, number>;
  /** Structure ok AND judge answered with no flag, over all cases; null when no judge ran. */
  passRateUnderJudge: number | null;
  /** Banned words the keyword filter found in the final texts, by count. */
  bannedWords: Record<string, number>;
  costMicroTotal: number;
  costMicroMean: number | null;
  /** Total spend divided by passing reports: what one usable report really cost, failures included. */
  costMicroPerPassed: number | null;
  costMicroPerStructPassed: number | null;
  latencyMsP50: number | null;
  latencyMsP95: number | null;
  callsMean: number | null;
  strongCallsMean: number | null;
  wordsMean: number | null;
  intraRepeatMean: number | null;
  genericness: number | null;
  groundednessMean: number | null;
  blockCoverageMean: number | null;
  editorAppliedRate: number | null;
  failures: Record<string, number>;
};

export function summarize(strategy: StrategyId, runs: StrategyRun[], fixtures: Fixture[]): StrategySummary {
  const passing = runs.filter((run) => run.candidate);
  const hardPassed = runs.filter((run) => run.ok).length;
  const judgedRuns = runs.filter((run) => run.judge?.ok);
  const judgeClean = judgedRuns.filter((run) => run.judge!.flagged.length === 0);
  const judgeFlags: Record<string, number> = {};
  for (const run of judgedRuns) for (const name of run.judge!.flagged) judgeFlags[name] = (judgeFlags[name] ?? 0) + 1;
  const bannedWords: Record<string, number> = {};
  for (const run of runs) for (const word of new Set(run.bannedHits)) bannedWords[word] = (bannedWords[word] ?? 0) + 1;
  const anyJudge = runs.some((run) => run.judge);
  const byId = new Map(fixtures.map((fixture) => [fixture.id, fixture]));
  const total = runs.reduce((sum, run) => sum + run.costMicro, 0);
  const failures: Record<string, number> = {};
  for (const run of runs) if (run.failure) failures[run.failure] = (failures[run.failure] ?? 0) + 1;
  const editorRuns = runs.filter((run) => run.editorApplied !== undefined);
  return {
    strategy, cases: runs.length, passed: hardPassed, passRate: runs.length ? hardPassed / runs.length : null,
    structPassed: passing.length, structPassRate: runs.length ? passing.length / runs.length : null,
    judged: judgedRuns.length, judgeClean: judgeClean.length, judgeFlags, bannedWords,
    passRateUnderJudge: anyJudge && runs.length ? runs.filter((run) => run.candidate && run.judge?.ok && run.judge.flagged.length === 0).length / runs.length : null,
    costMicroTotal: total, costMicroMean: runs.length ? total / runs.length : null,
    costMicroPerPassed: hardPassed ? total / hardPassed : null,
    costMicroPerStructPassed: passing.length ? total / passing.length : null,
    latencyMsP50: percentile(runs.map((run) => run.latencyMs), 0.5), latencyMsP95: percentile(runs.map((run) => run.latencyMs), 0.95),
    callsMean: mean(runs.map((run) => run.calls.length)), strongCallsMean: mean(runs.map((run) => run.strongCalls)),
    wordsMean: mean(passing.map((run) => reportWords(run.candidate!))),
    intraRepeatMean: mean(passing.map((run) => intraRepeat(run.candidate!))),
    genericness: genericness(passing),
    groundednessMean: mean(passing.map((run) => groundedness(run.candidate!, byId.get(run.fixtureId)!))),
    blockCoverageMean: mean(passing.map((run) => blockCoverage(run.candidate!, byId.get(run.fixtureId)!))),
    editorAppliedRate: editorRuns.length ? editorRuns.filter((run) => run.editorApplied).length / editorRuns.length : null,
    failures
  };
}
