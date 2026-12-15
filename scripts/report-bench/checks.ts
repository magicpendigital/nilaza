// Lot P0: deterministic checks for the extra stages of the Blueprint pipeline (strategy C). The final report is always
// judged by the production check (checkNumerologyReportText); these only gate the middle steps and reuse its limits,
// banned-word lists and the no-four-digit rule so a stage can never accept what the final check would refuse.
import { NUMEROLOGY_BANNED_EN, NUMEROLOGY_BANNED_VI, countWords } from "../../supabase/functions/_shared/numerology-message-prompt.ts";
import {
  NUMEROLOGY_REPORT_LIMITS, checkNumerologyReportText, type NumerologyReport
} from "../../supabase/functions/_shared/numerology-report-prompt.ts";
import type { ReportSectionBlocks } from "../../supabase/functions/_shared/numerology-payload.ts";

const L = NUMEROLOGY_REPORT_LIMITS;
const FOUR_DIGITS = /\d{4}/;
const record = (value: unknown): Record<string, unknown> | null =>
  value !== null && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null;
const banned = (text: string) => NUMEROLOGY_BANNED_VI.test(text) || NUMEROLOGY_BANNED_EN.test(text);

export function parseJsonObject(text: string): Record<string, unknown> | null {
  const body = text.trim().replace(/^```(?:json)?\s*([\s\S]*?)\s*```$/i, "$1");
  try { return record(JSON.parse(body)); } catch { return null; }
}

// --- The keyword filter, split out so the bench can measure it instead of only obeying it ------------------------------
const withGlobal = (pattern: RegExp) => new RegExp(pattern.source, pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`);
const BANNED_ALL = [withGlobal(NUMEROLOGY_BANNED_VI), withGlobal(NUMEROLOGY_BANNED_EN)];

/** Every banned word or phrase the production keyword filter would match in `text` (lower-cased, in order of the lists). */
export function bannedMatches(text: string): string[] {
  return BANNED_ALL.flatMap((pattern) => [...text.matchAll(pattern)].map((match) => match[0].toLowerCase()));
}

/** Replaces each banned match by one neutral word, so structure checks can run without the keyword filter deciding. */
export function neutralizeBanned(text: string): string {
  return BANNED_ALL.reduce((current, pattern) => current.replace(pattern, "và"), text);
}

export type ReportAnalysis = {
  /** Passes the production check exactly as it is today (structure AND keyword filter). */
  hardOk: boolean;
  hardReason?: string;
  /** Passes every production rule except the keyword filter. */
  structOk: boolean;
  bannedHits: string[];
  /** The report with its original wording; present when `structOk`. */
  candidate?: NumerologyReport;
};

export function analyzeReport(text: string, sections: readonly ReportSectionBlocks[]): ReportAnalysis {
  const hard = checkNumerologyReportText(text, sections as ReportSectionBlocks[]);
  const bannedHits = bannedMatches(text);
  if (hard.output) return { hardOk: true, structOk: true, bannedHits, candidate: hard.output };
  const neutral = checkNumerologyReportText(neutralizeBanned(text), sections as ReportSectionBlocks[]);
  const original = parseJsonObject(text);
  const originalSections = original && Array.isArray(original.sections) ? original.sections as Array<Record<string, unknown>> : [];
  const originalQuestions = original && Array.isArray(original.questions) ? original.questions as unknown[] : [];
  if (!neutral.output || originalSections.length !== neutral.output.sections.length) {
    return { hardOk: false, ...(hard.reason ? { hardReason: hard.reason } : {}), structOk: false, bannedHits };
  }
  const candidate: NumerologyReport = {
    ...neutral.output,
    sections: neutral.output.sections.map((section, index) => ({ ...section, body: String(originalSections[index].body ?? section.body).trim() })),
    questions: neutral.output.questions.map((question, index) => String(originalQuestions[index] ?? question).trim())
  };
  return { hardOk: false, ...(hard.reason ? { hardReason: hard.reason } : {}), structOk: true, bannedHits, candidate };
}

export type Blueprint = { thread: string; sections: Array<{ id: string; angle: string; leanOn: string[] }> };
export const BLUEPRINT_LIMITS = Object.freeze({ threadMin: 8, threadMax: 60, angleMin: 5, angleMax: 45, leanOnMin: 1, leanOnMax: 4, maxChars: 8000 });

export function checkBlueprintText(text: string, sections: readonly ReportSectionBlocks[]): { output?: Blueprint; reason?: string } {
  const B = BLUEPRINT_LIMITS;
  if (text.length > B.maxChars) return { reason: "bp_too_long" };
  const value = parseJsonObject(text);
  if (!value) return { reason: "bp_not_json" };
  if (Object.keys(value).some((key) => key !== "thread" && key !== "sections")) return { reason: "bp_extra_key" };
  if (typeof value.thread !== "string") return { reason: "bp_thread" };
  const threadWords = countWords(value.thread);
  if (threadWords < B.threadMin || threadWords > B.threadMax) return { reason: "bp_thread" };
  if (!Array.isArray(value.sections) || value.sections.length !== sections.length) return { reason: "bp_sections" };
  const out: Blueprint = { thread: value.thread.trim(), sections: [] };
  for (const [index, raw] of value.sections.entries()) {
    const expected = sections[index];
    const entry = record(raw);
    if (!entry || Object.keys(entry).some((key) => !["id", "angle", "leanOn"].includes(key)) || entry.id !== expected.id) return { reason: "bp_section" };
    if (typeof entry.angle !== "string") return { reason: "bp_angle" };
    const angleWords = countWords(entry.angle);
    if (angleWords < B.angleMin || angleWords > B.angleMax) return { reason: "bp_angle" };
    const lean = entry.leanOn;
    const allowed = new Set(expected.blocks.map((block) => block.id));
    if (!Array.isArray(lean) || lean.length < B.leanOnMin || lean.length > B.leanOnMax || lean.some((id) => typeof id !== "string" || !allowed.has(id))
      || new Set(lean).size !== lean.length) return { reason: "bp_lean_on" };
    out.sections.push({ id: expected.id, angle: entry.angle.trim(), leanOn: lean as string[] });
  }
  // The plan feeds the writers, so it obeys the same word and number rules as the report itself.
  const planText = [out.thread, ...out.sections.map((section) => section.angle)].join(" ");
  if (banned(planText)) return { reason: "bp_banned_word" };
  if (FOUR_DIGITS.test(planText)) return { reason: "bp_year_number" };
  return { output: out };
}

export type WrittenSection = { body: string; blockIds: string[]; questions?: string[] };

/** One chapter written alone: same word, block and banned-word rules as the same chapter inside the full report. */
export function checkSectionText(text: string, section: ReportSectionBlocks, options: { ignoreBanned?: boolean } = {}): { output?: WrittenSection; reason?: string } {
  const isBanned = options.ignoreBanned ? () => false : banned;
  if (text.length > 6000) return { reason: "sec_too_long" };
  const value = parseJsonObject(text);
  if (!value) return { reason: "sec_not_json" };
  const isQuestions = section.id === "questions";
  const allowedKeys = isQuestions ? ["body", "blockIds", "questions"] : ["body", "blockIds"];
  if (Object.keys(value).some((key) => !allowedKeys.includes(key))) return { reason: "sec_extra_key" };
  if (typeof value.body !== "string" || !value.body.trim() || value.body.length > 4000) return { reason: "section_body" };
  const words = countWords(value.body);
  const [min, max] = isQuestions ? [L.questionsLeadMin, L.questionsLeadMax] : [L.acceptMin, L.acceptMax];
  if (words < min || words > max) return { reason: "section_length" };
  const ids = value.blockIds;
  const allowed = new Set(section.blocks.map((block) => block.id));
  if (!Array.isArray(ids) || ids.length === 0 || ids.some((id) => typeof id !== "string") || new Set(ids).size !== ids.length) return { reason: "block_ids" };
  if (ids.some((id) => !allowed.has(id as string))) return { reason: "block_not_in_section" };
  if (isBanned(value.body)) return { reason: "banned_word" };
  if (FOUR_DIGITS.test(value.body)) return { reason: "year_number" };
  const output: WrittenSection = { body: value.body.trim(), blockIds: ids as string[] };
  if (isQuestions) {
    const questions = value.questions;
    if (!Array.isArray(questions) || questions.length !== L.questionCount
      || questions.some((question) => typeof question !== "string" || !question.trim() || countWords(question) > L.questionMaxWords)) return { reason: "questions" };
    if (questions.some((question) => isBanned(question as string))) return { reason: "banned_word" };
    if (questions.some((question) => FOUR_DIGITS.test(question as string))) return { reason: "year_number" };
    output.questions = (questions as string[]).map((question) => question.trim());
  }
  return { output };
}
