// 2026-11-28 (R0/R1): copy of the Number Map "Báo cáo tổng hợp" from packages/content/data/numerology-report.json.
// The file is a draft until the Owner review block says approved with a named reviewer; while it is a draft the screen
// shows a draft note and the server refuses the AI call (content_not_approved → "Sắp có").
import pageStore from "../../../../../packages/content/data/numerology-page.json";
import reportCopy from "../../../../../packages/content/data/numerology-report.json";
import type { Language } from "../../types";
import type { ReportSectionId } from "./aiPayload";

type Text = { vi: string; en: string };
const pick = (text: Text, language: Language) => (language === "vi" ? text.vi : text.en);

const review = reportCopy.review as { status: unknown; reviewer: unknown };
export const numerologyReportReviewed = review.status === "approved" && typeof review.reviewer === "string" && review.reviewer.trim().length > 0;

export type ReportCopyKey = keyof typeof reportCopy.report;
export type ReportCopy = Record<ReportCopyKey, string>;

export function reportCopyText(language: Language): ReportCopy {
  return Object.fromEntries(Object.entries(reportCopy.report).map(([key, text]) => [key, pick(text as Text, language)])) as ReportCopy;
}

export const reportSectionTitle = (id: ReportSectionId, language: Language) => pick(reportCopy.sections[id].title, language);
export const reportSectionHint = (id: ReportSectionId, language: Language) => pick(reportCopy.sections[id].hint, language);

// 2026-12-24 (Lot 1): the strings of the Number Map page and the Home shortcut, in their own file so the approved
// report copy above stays untouched. It carries its own review block.
type Localized<T> = T extends Text ? string : { [K in keyof T]: Localized<T[K]> };
type PageStore = Omit<typeof pageStore, "version" | "review">;

const localize = (value: unknown, language: Language): unknown => {
  const node = value as Record<string, unknown>;
  if (typeof node.vi === "string" && typeof node.en === "string") return pick(node as unknown as Text, language);
  return Object.fromEntries(Object.entries(node).map(([key, child]) => [key, localize(child, language)]));
};

export function pageCopy(language: Language): Localized<PageStore> {
  const { version: _version, review: _review, ...copy } = pageStore;
  return localize(copy, language) as Localized<PageStore>;
}

const pageReview = pageStore.review as { status: unknown; reviewer: unknown };
export const numerologyPageReviewed = pageReview.status === "approved" && typeof pageReview.reviewer === "string" && pageReview.reviewer.trim().length > 0;

/** Every user-facing string of the report copy, for the banned-word test. */
export const allReportText = (): string[] => {
  const page: string[] = [];
  const walk = (value: unknown) => {
    if (typeof value === "string") page.push(value);
    else if (value && typeof value === "object") Object.values(value).forEach(walk);
  };
  const { version: _version, review: _review, ...copy } = pageStore;
  walk(copy);
  return [
    ...Object.values(reportCopy.sections).flatMap((section) => [section.title.vi, section.title.en, section.hint.vi, section.hint.en]),
    ...Object.values(reportCopy.report).flatMap((text) => [(text as Text).vi, (text as Text).en]),
    ...page
  ];
};
