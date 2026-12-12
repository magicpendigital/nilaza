import rosterV4 from "../../../../../packages/content/data/persona-roster-v4.json";
import classicsV4 from "../../../../../packages/content/data/persona-roster-v4-classics.json";
import type { Language } from "../../types";

// Persona roster v4 (Owner-approved boards, 10/12/2026): pure helpers for the Trò chuyện hub and the guide detail page.
// Everything here reads bundled data; nothing writes anywhere.

type Bi = { vi: string; en: string };
type BiOptional = { vi: string; en?: string };
type NeedTag = { id: string; source: "board" | "inferred" };
type DetailStep = { label: BiOptional; text: BiOptional };

type RosterGuide = {
  slug: string;
  name: string;
  role: Bi;
  voice: { id: string; vi: string; en: string };
  tagline: Bi;
  fitWhen: Bi;
  promise: Bi;
  needTags: NeedTag[];
  tryAsking: { vi: string[]; en: string[] };
  steps: { title: Bi; items: { label: Bi; text: Bi }[] };
  voiceSample: Bi & { note: Bi };
  alsoFits: { basis: string; ids: string[] };
  chatHeaderSubtitle: Bi;
  infoSheet: { title: Bi; lines: { key: string; vi: string; en: string }[]; dismiss: Bi };
};

type ClassicDetail = {
  promise: BiOptional;
  promiseNote?: BiOptional;
  tryAsking: { vi: string[]; en?: string[] };
  steps: DetailStep[];
  voiceSample: BiOptional;
  sourceLead: BiOptional;
  source: { title: BiOptional; note: BiOptional };
  alsoFits: { basis: string; ids: string[]; council: boolean };
  infoLines: Record<string, BiOptional & { derived?: boolean }>;
};

type ClassicGuide = {
  name: Bi;
  role: Bi;
  voice: { id: string; vi: string; en: string };
  tagline: Bi;
  fitWhen: Bi;
  needTags: NeedTag[];
  detail?: ClassicDetail;
};

const roster = rosterV4 as unknown as {
  needTagCatalog: { id: string; vi: string; en: string }[];
  guides: Record<string, RosterGuide>;
};
const classics = classicsV4 as unknown as {
  hiddenGuides: { id: string; slug: string; replacedBy: { id: string; slug: string; name: string } }[];
  accents: Record<string, string>;
  guides: Record<string, ClassicGuide>;
};

export type NeedId = "love" | "work" | "decision" | "tired" | "calm" | "self" | "family" | "astrology";
/** First row of chips (always visible) and the four behind "Thêm 4". The first five are on the approved board; the last four are inferred. */
export const primaryNeedIds: NeedId[] = ["love", "work", "decision", "tired"];
export const moreNeedIds: NeedId[] = ["calm", "self", "family", "astrology"];

export function needLabel(id: string, language: Language) {
  const entry = roster.needTagCatalog.find((tag) => tag.id === id);
  return entry ? entry[language === "vi" ? "vi" : "en"] : id;
}

/** True when the chip sits behind "Thêm 4" (the row then opens by itself when that chip is chosen). */
export function isMoreNeed(id: string) {
  return (moreNeedIds as string[]).includes(id);
}

// --- Hidden guides -----------------------------------------------------------------------------------------------------------
const hiddenById = new Map(classics.hiddenGuides.map((entry) => [entry.id, entry]));
const hiddenBySlug = new Map(classics.hiddenGuides.map((entry) => [entry.slug, entry]));

export const hiddenGuideIds: string[] = classics.hiddenGuides.map((entry) => entry.id);
export const hiddenGuideSlugs: string[] = classics.hiddenGuides.map((entry) => entry.slug);

/** A hidden guide never shows in the grid, search, suggestions or guide-fit; an old chat with it still opens by id. */
export function isHiddenGuide(idOrSlug: string) {
  return hiddenById.has(idOrSlug) || hiddenBySlug.has(idOrSlug);
}

/** Slug to suggest instead of an old one (an old guide's replacement per roster v2, section 2d); other slugs pass through. */
export function replacementSlug(slug: string) {
  return hiddenBySlug.get(slug)?.replacedBy.slug ?? slug;
}

export function replacementFor(idOrSlug: string) {
  return (hiddenById.get(idOrSlug) ?? hiddenBySlug.get(idOrSlug))?.replacedBy;
}

// --- Per-guide profile -------------------------------------------------------------------------------------------------------
export type GuideInfoLine = { key: string; text: string };
export type GuideDetailView = {
  promise: string;
  promiseNote?: string;
  tryAsking: string[];
  stepsTitle?: string;
  steps: { label: string; text: string }[];
  voiceSample?: { text: string; note?: string };
  source?: { lead: string; title: string; note: string };
  alsoFits: { basis: string; ids: string[]; council: boolean };
};
export type GuideProfile = {
  id: string;
  role: string;
  voice: string;
  tagline: string;
  fitWhen: string;
  needTags: string[];
  accent: string;
  kind: "nilaza" | "classic";
  chatHeaderSubtitle: string;
  detail?: GuideDetailView;
  info: { title: string; lines: GuideInfoLine[]; dismiss: string };
};

const pick = (value: Bi, language: Language) => (language === "vi" ? value.vi : value.en);
const pickOptional = (value: BiOptional | undefined, language: Language) => (value ? (language === "vi" ? value.vi : value.en) : undefined);
const pickList = (value: { vi: string[]; en?: string[] } | undefined, language: Language) => (value ? (language === "vi" ? value.vi : value.en) : undefined);

const COMMON_INFO_KEYS = ["limits", "privacy", "report", "emergency"] as const;

/** Info sheet lines shared by every guide (limits, privacy, report, emergency), taken from the approved Nilaza guide wording. */
function commonInfoLines(language: Language): GuideInfoLine[] {
  const source = roster.guides["archetype-the-love-oracle"].infoSheet.lines;
  return COMMON_INFO_KEYS.map((key) => {
    const line = source.find((item) => item.key === key);
    return { key, text: line ? (language === "vi" ? line.vi : line.en) : "" };
  }).filter((line) => line.text);
}

function nilazaProfile(id: string, guide: RosterGuide, language: Language): GuideProfile {
  const steps = guide.steps.items.map((item) => ({ label: pick(item.label, language), text: pick(item.text, language) }));
  return {
    id,
    role: pick(guide.role, language),
    voice: language === "vi" ? guide.voice.vi : guide.voice.en,
    tagline: pick(guide.tagline, language),
    fitWhen: pick(guide.fitWhen, language),
    needTags: guide.needTags.map((tag) => tag.id),
    accent: classics.accents[id] ?? "#C9A45C",
    kind: "nilaza",
    chatHeaderSubtitle: pick(guide.chatHeaderSubtitle, language),
    detail: {
      promise: pick(guide.promise, language),
      tryAsking: language === "vi" ? guide.tryAsking.vi : guide.tryAsking.en,
      stepsTitle: pick(guide.steps.title, language),
      steps,
      voiceSample: { text: pick(guide.voiceSample, language), note: pick(guide.voiceSample.note, language) },
      alsoFits: { basis: guide.alsoFits.basis, ids: guide.alsoFits.ids, council: guide.needTags.some((tag) => tag.id === "decision") }
    },
    info: {
      title: pick(guide.infoSheet.title, language),
      lines: guide.infoSheet.lines.map((line) => ({ key: line.key, text: language === "vi" ? line.vi : line.en })),
      dismiss: pick(guide.infoSheet.dismiss, language)
    }
  };
}

function classicProfile(id: string, guide: ClassicGuide, language: Language): GuideProfile {
  const detail = guide.detail;
  const promise = pickOptional(detail?.promise, language);
  const tryAsking = pickList(detail?.tryAsking, language);
  const steps = detail
    ? detail.steps.flatMap((step) => {
        const label = pickOptional(step.label, language);
        const text = pickOptional(step.text, language);
        return label && text ? [{ label, text }] : [];
      })
    : [];
  const sourceLead = pickOptional(detail?.sourceLead, language);
  const sourceTitle = pickOptional(detail?.source.title, language);
  const sourceNote = pickOptional(detail?.source.note, language);
  const voiceSampleText = pickOptional(detail?.voiceSample, language);
  const name = pick(guide.name, language);
  const vi = language === "vi";
  const infoLines: GuideInfoLine[] = [];
  const aiLine = pickOptional(detail?.infoLines.ai, language);
  const artLine = pickOptional(detail?.infoLines.art, language);
  infoLines.push({
    key: "ai",
    text: aiLine ?? (vi
      ? `${name} ở đây là người dẫn AI lấy cảm hứng từ ${id.startsWith("book-") ? "một cuốn sách" : "một nhân vật xưa"}. Lời trong chat là diễn giải của AI, không phải người thật hay đại diện chính thức.`
      : `${name} here is an AI guide inspired by ${id.startsWith("book-") ? "a book" : "a figure from the past"}. What it says is the AI's own reading, not a real person or an official representative.`)
  });
  infoLines.push({
    key: "art",
    text: artLine ?? (vi ? "Ảnh đại diện là tranh minh hoạ của Nilaza, không phải ảnh người thật." : "The portrait is an illustration by Nilaza, not a photo of a real person.")
  });
  infoLines.push(...commonInfoLines(language));
  return {
    id,
    role: pick(guide.role, language),
    voice: language === "vi" ? guide.voice.vi : guide.voice.en,
    tagline: pick(guide.tagline, language),
    fitWhen: pick(guide.fitWhen, language),
    needTags: guide.needTags.map((tag) => tag.id),
    accent: classics.accents[id] ?? "#C9A45C",
    kind: "classic",
    chatHeaderSubtitle: vi ? `AI lấy cảm hứng từ ${name}` : `AI inspired by ${name}`,
    detail: detail
      ? {
          promise: promise ?? "",
          promiseNote: pickOptional(detail.promiseNote, language),
          tryAsking: tryAsking ?? [],
          steps,
          voiceSample: voiceSampleText ? { text: voiceSampleText } : undefined,
          source: sourceLead && sourceTitle && sourceNote ? { lead: sourceLead, title: sourceTitle, note: sourceNote } : undefined,
          alsoFits: detail.alsoFits
        }
      : undefined,
    info: {
      title: vi ? `Về ${name} AI` : `About ${name} AI`,
      lines: infoLines,
      dismiss: vi ? "Đã hiểu" : "Got it"
    }
  };
}

/** Roster v4 profile of a persona, or undefined for a persona that is not on the approved boards (an old guide, a future one). */
export function guideProfile(personaId: string, language: Language): GuideProfile | undefined {
  const nilaza = roster.guides[personaId];
  if (nilaza) return nilazaProfile(personaId, nilaza, language);
  const classic = classics.guides[personaId];
  if (classic) return classicProfile(personaId, classic, language);
  return undefined;
}

/** Colour of the dot in front of a card's first line. */
export function guideAccent(personaId: string): string {
  return classics.accents[personaId] ?? "#C9A45C";
}

/** A guide fits a need when the approved boards (or, for the four behind "Thêm 4", our inference) tag it with it. */
export function guideMatchesNeed(personaId: string, need: string): boolean {
  const tags = roster.guides[personaId]?.needTags ?? classics.guides[personaId]?.needTags;
  return !!tags && tags.some((tag) => tag.id === need);
}

// --- "Dành cho bạn lúc này" strip ---------------------------------------------------------------------------------------------
export type ForYouItem = { personaId: string; line: Bi; continueChat: boolean };

const fixedSuggestions: { personaId: string; line: Bi }[] = [
  { personaId: "archetype-inner-child-healer", line: { vi: "Khi cần nghỉ một chút", en: "When you need a pause" } },
  { personaId: "figure-aristotle", line: { vi: "Khi cần một hướng đi", en: "When you need direction" } },
  { personaId: "archetype-the-love-oracle", line: { vi: "Khi vướng chuyện tình cảm", en: "When love is tangled" } }
];

/**
 * Three picks: the persona the reader last chatted with first (labelled "Tiếp tục"), then the fixed suggestions
 * (Noa, Aristotle, Ines) for a new or guest reader. A persona already shown is not repeated and a hidden or missing
 * guide is never offered.
 */
export function forYouItems(options: { lastPersonaId?: string; isAvailable: (personaId: string) => boolean }): ForYouItem[] {
  const items: ForYouItem[] = [];
  const used = new Set<string>();
  const last = options.lastPersonaId;
  if (last && !isHiddenGuide(last) && options.isAvailable(last)) {
    items.push({ personaId: last, line: { vi: "Tiếp tục", en: "Continue" }, continueChat: true });
    used.add(last);
  }
  for (const suggestion of fixedSuggestions) {
    if (items.length >= 3) break;
    if (used.has(suggestion.personaId) || !options.isAvailable(suggestion.personaId)) continue;
    items.push({ ...suggestion, continueChat: false });
    used.add(suggestion.personaId);
  }
  return items;
}

// --- Counters and search copy ------------------------------------------------------------------------------------------------
export function needResultCount(count: number, language: Language) {
  return language === "vi" ? `${count} người hợp với điều này` : `${count} ${count === 1 ? "guide fits" : "guides fit"} this`;
}

export function searchResultCount(count: number, query: string, language: Language) {
  return language === "vi" ? `${count} người dẫn khớp «${query}»` : `${count} ${count === 1 ? "guide matches" : "guides match"} “${query}”`;
}
