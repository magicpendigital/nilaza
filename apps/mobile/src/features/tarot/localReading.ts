import guide from "../../../../../packages/content/data/tarot-card-guide.json";
import layers from "../../../../../packages/content/data/tarot-reading-layers.json";
import type { Language } from "../../types";

// Value report batch A (Owner 2026-11-21): the free reading reads *this* question, with no meta text about the AI.
// Batch B (Owner 2026-11-21): the reading is composed from the five-layer library in tarot-reading-layers.json.
// Owner feedback 21/11: every sentence names the drawn cards and their keywords (story thread, position voice,
// the one tension worth noticing) instead of generic reading advice or disclaimers. Still local and reflective:
// nothing predicts an outcome or claims to know what another person thinks.

type Text = { vi: string; en: string };
type Suit = "wands" | "cups" | "swords" | "pentacles";
type GuideTopic = "love" | "career" | "self";
type StepTopic = GuideTopic | "decision" | "open";
type Theme = "major" | Suit;

export type LocalReadingCard = {
  id?: string;
  name: { vi?: string; en?: string };
  arcana: string;
  suit?: string | null;
  number?: number;
  rank?: string | null;
  element?: string;
  keywords: { vi?: string[]; en?: string[] };
  intro?: { vi?: string; en?: string };
  uprightMeaning?: { vi?: string; en?: string };
  reversedMeaning?: { vi?: string; en?: string };
  reversed: boolean;
  spread?: string;
};

export type LocalReadingPosition = { vi?: string; en?: string };

export type LocalReading = {
  summary: string;
  reflection: string;
  cardInterpretations: Text[];
  sections: Array<{ key: string; title: Text; body: Text }>;
};

type Layers = {
  version: string;
  positionRoles: Record<string, string[]>;
  roles: Record<string, { upright: Text; reversed: Text }>;
  threads: Record<string, Text>;
  reversedMark: Text;
  focus: Record<string, { cards: [number, number]; text: Text }>;
  deepHook: Text;
  combinations: {
    majorsMajority: Text;
    majorsAll: Text;
    majorsHalf: Text;
    suit: Record<Suit, Text>;
    suitTwo: Record<Suit, Text>;
    mixed: Text;
    single: Text;
    reversedMajority: Text;
    elementTension: Record<string, Text>;
    elementHarmony: Record<string, Text>;
    courtsMany: Text;
    acesMany: Text;
    repeatedNumber: Text;
  };
  stepTitle: Text;
  steps: Record<StepTopic, Record<Theme, Text>>;
  journal: Record<StepTopic, Record<Theme, Text>>;
  reversedTopics: Record<string, Partial<Record<GuideTopic, Text>>>;
};

const library = layers as unknown as Layers;
const guideCards = guide.cards as unknown as Record<string, { topics: Record<GuideTopic, Text> }>;
export const tarotReadingLayersVersion = library.version;

const suits: Suit[] = ["wands", "cups", "swords", "pentacles"];
const courtRanks = new Set(["page", "knight", "queen", "king"]);

const pick = (text: Text | undefined, vi: boolean) => (text ? (vi ? text.vi : text.en) : "");
const isSuit = (value: unknown): value is Suit => typeof value === "string" && (suits as string[]).includes(value);
const guideTopic = (topic: string): GuideTopic | null => (topic === "love" || topic === "career" || topic === "self" ? topic : null);
// Small step and journal question: each topic has its own set; an unknown topic reads as an open question.
const stepTopic = (topic: string): StepTopic => (topic === "decision" ? "decision" : guideTopic(topic) ?? "open");

function capitalize(text: string): string {
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : text;
}

function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? values[key] : match));
}

/** Card intros were written with the English card name; a Vietnamese reading shows the approved Vietnamese name instead. */
function localizeCardName(text: string, card: LocalReadingCard, vi: boolean): string {
  if (!vi || !card.name.en || !card.name.vi) return text;
  return text.split(card.name.en).join(card.name.vi);
}

/** The card's name in the reading language (approved Vietnamese name in Vietnamese). */
function cardName(card: LocalReadingCard, vi: boolean): string {
  return (vi ? card.name.vi : card.name.en) || card.name.en || card.name.vi || "";
}

function keywords(card: LocalReadingCard, vi: boolean): string[] {
  const list = (vi ? card.keywords.vi : card.keywords.en) ?? card.keywords.en ?? card.keywords.vi ?? [];
  return list.map((word) => word.trim()).filter(Boolean);
}

/** The card's leading keyword; marked as held back when the card is reversed. */
function leadKeyword(card: LocalReadingCard, vi: boolean): string {
  const word = keywords(card, vi)[0] ?? cardName(card, vi);
  return card.reversed ? fill(pick(library.reversedMark, vi), { kw: word }) : word;
}

/** The card's leading keyword as written, without the "held back" mark. */
function plainKeyword(card: LocalReadingCard, vi: boolean): string {
  return keywords(card, vi)[0] ?? cardName(card, vi);
}

function keywordPair(card: LocalReadingCard, vi: boolean): string {
  const words = keywords(card, vi).slice(0, 2);
  if (words.length === 0) return cardName(card, vi);
  if (words.length === 1) return words[0];
  return `${words[0]} ${vi ? "và" : "and"} ${words[1]}`;
}

/**
 * The energy that leads the spread: Major Arcana when they are at least half (Major leads on a tie), otherwise the
 * one dominant suit. When the suits are evenly matched and Majors are under half, the first suited card decides and
 * `byFirstCard` is true, so the screen can say so instead of claiming a leading energy.
 */
export function readingThemeBasis(cards: LocalReadingCard[]): { theme: Theme; byFirstCard: boolean } {
  if (cards.length === 0) return { theme: "major", byFirstCard: false };
  const majors = cards.filter((card) => card.arcana === "major").length;
  if (majors >= cards.length / 2) return { theme: "major", byFirstCard: false };
  const counts = new Map<Suit, number>();
  for (const card of cards) if (isSuit(card.suit)) counts.set(card.suit, (counts.get(card.suit) ?? 0) + 1);
  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  const [topSuit, topCount] = sorted[0] ?? [undefined, 0];
  const tie = sorted.filter(([, count]) => count === topCount).length > 1;
  if (topSuit && !tie) return { theme: topSuit, byFirstCard: false };
  const first = cards.find((card) => isSuit(card.suit));
  return first && isSuit(first.suit) ? { theme: first.suit, byFirstCard: true } : { theme: "major", byFirstCard: false };
}

export function readingTheme(cards: LocalReadingCard[]): Theme {
  return readingThemeBasis(cards).theme;
}

function patternSentence(cards: LocalReadingCard[], vi: boolean): string {
  const c = library.combinations;
  if (cards.length < 2) return "";
  const majors = cards.filter((card) => card.arcana === "major").length;
  // "Most" only when Major Arcana are more than half but not all; all Major and exactly half have their own wording
  // (Major still leads the theme on a tie).
  if (majors === cards.length) return pick(c.majorsAll, vi);
  if (majors > cards.length / 2) return pick(c.majorsMajority, vi);
  if (majors === cards.length / 2) return pick(c.majorsHalf, vi);
  const counts = new Map<Suit, number>();
  for (const card of cards) if (isSuit(card.suit)) counts.set(card.suit, (counts.get(card.suit) ?? 0) + 1);
  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  const [topSuit, topCount] = sorted[0] ?? [undefined, 0];
  const tie = sorted.filter(([, count]) => count === topCount).length > 1;
  // "Several" from three cards up; exactly two cards of one suit read "two … appear together".
  if (topSuit && topCount >= 2 && !tie) return pick(topCount === 2 ? c.suitTwo[topSuit] : c.suit[topSuit], vi);
  return pick(c.mixed, vi);
}

/** L3: up to two combination facts beyond the leading energy (elements, court cards, aces, repeated numbers). */
function combinationFacts(cards: LocalReadingCard[], vi: boolean, elementNote?: (a: string, b: string) => string): string[] {
  if (cards.length < 2) return [];
  const c = library.combinations;
  const facts: string[] = [];
  const elements = new Set(cards.map((card) => card.element).filter(Boolean));
  const withNote = (text: string, a: string, b: string) => (elementNote ? `${text} ${elementNote(a, b)}` : text);
  for (const pair of ["fire-water", "air-earth"]) {
    const [a, b] = pair.split("-");
    if (elements.has(a) && elements.has(b)) facts.push(withNote(pick(c.elementTension[pair], vi), a, b));
  }
  if (facts.length === 0) {
    for (const pair of ["fire-air", "water-earth"]) {
      const [a, b] = pair.split("-");
      if (elements.has(a) && elements.has(b)) facts.push(withNote(pick(c.elementHarmony[pair], vi), a, b));
    }
  }
  const minors = cards.filter((card) => card.arcana === "minor");
  if (minors.filter((card) => card.rank && courtRanks.has(card.rank)).length >= 2) facts.push(pick(c.courtsMany, vi));
  if (minors.filter((card) => card.rank === "ace").length >= 2) facts.push(pick(c.acesMany, vi));
  else {
    const numberCounts = new Map<number, number>();
    for (const card of minors) {
      if (typeof card.number === "number" && card.number >= 2 && card.number <= 10) numberCounts.set(card.number, (numberCounts.get(card.number) ?? 0) + 1);
    }
    const repeated = [...numberCounts.entries()].find(([, count]) => count >= 2);
    if (repeated) facts.push(fill(pick(c.repeatedNumber, vi), { number: String(repeated[0]) }));
  }
  return facts.filter(Boolean).slice(0, 2);
}

/** The story thread: every drawn card by name and leading keyword, in the spread's own logic. */
function threadSentence(cards: LocalReadingCard[], spread: string, vi: boolean): string {
  const template = pick(library.threads[spread], vi);
  if (!template || (library.positionRoles[spread]?.length ?? 0) !== cards.length) {
    const parts = cards.map((card) => `${leadKeyword(card, vi)} (${cardName(card, vi)})`);
    return vi ? `các lá nói về ${parts.join(", ")}.` : `the cards speak of ${parts.join(", ")}.`;
  }
  const values: Record<string, string> = {};
  cards.forEach((card, index) => {
    values[`card${index + 1}`] = cardName(card, vi);
    values[`kw${index + 1}`] = leadKeyword(card, vi);
  });
  return fill(template, values);
}

/** The one tension worth noticing between two cards of the spread. */
function focusSentence(cards: LocalReadingCard[], spread: string, vi: boolean): string {
  const focus = library.focus[spread];
  if (!focus) return "";
  const [a, b] = focus.cards.map((index) => cards[index]);
  if (!a || !b) return "";
  return fill(pick(focus.text, vi), { kwA: leadKeyword(a, vi), kwB: leadKeyword(b, vi), cardA: cardName(a, vi), cardB: cardName(b, vi) });
}

/** L1: the card's meaning for this topic and orientation; general meaning when no topic text exists yet. */
function cardMeaning(card: LocalReadingCard, topic: string, role: string | undefined, vi: boolean): string {
  // The other person's position reads the card's own portrait, which is not written to "you".
  if (role === "other") return localizeCardName(pick(card.intro as Text | undefined, vi) || "", card, vi);
  const key = guideTopic(topic);
  const general = (card.reversed ? card.reversedMeaning : card.uprightMeaning) ?? {};
  const fallback = (vi ? general.vi : general.en) || general.en || general.vi || "";
  if (!key || !card.id) return localizeCardName(fallback, card, vi);
  const text = card.reversed ? library.reversedTopics[card.id]?.[key] : guideCards[card.id]?.topics?.[key];
  return localizeCardName(pick(text, vi) || fallback, card, vi);
}

/** L2: the position voice built on the card's own keywords, e.g. "The friction sits in revelation and collapse." */
function positionVoice(role: string | undefined, card: LocalReadingCard, vi: boolean): string {
  const frame = role ? library.roles[role] : undefined;
  if (!frame) return "";
  return capitalize(fill(pick(card.reversed ? frame.reversed : frame.upright, vi), { kw: keywordPair(card, vi) }));
}

function cardBody(spread: string, topic: string, card: LocalReadingCard, index: number, vi: boolean): string {
  const role = library.positionRoles[spread]?.[index];
  return [positionVoice(role, card, vi), cardMeaning(card, topic, role, vi)].filter(Boolean).join(" ");
}

function summaryText(cards: LocalReadingCard[], spread: string, question: string, topicLabel: string, language: Language): string {
  const vi = language === "vi";
  const trimmed = question.trim();
  const opening = trimmed
    ? vi ? `Với câu hỏi “${trimmed}”, ` : `For your question “${trimmed}”, `
    : vi ? `Với chủ đề ${topicLabel.toLowerCase()}, ` : `On ${topicLabel.toLowerCase()}, `;
  const reversedCount = cards.filter((card) => card.reversed).length;
  const parts = [
    `${opening}${threadSentence(cards, spread, vi)}`,
    capitalize(patternSentence(cards, vi)),
    reversedCount >= 2 && reversedCount >= cards.length / 2 ? pick(library.combinations.reversedMajority, vi) : "",
    ...combinationFacts(cards, vi).map(capitalize),
    focusSentence(cards, spread, vi)
  ];
  return parts.filter(Boolean).join(" ");
}

/**
 * The free Nilaza reading for a draw. Card bodies are given in both languages so a saved reading keeps them;
 * the summary, step and journal question follow the display language.
 */
export function composeLocalReading(input: {
  cards: LocalReadingCard[];
  positions?: LocalReadingPosition[];
  spread: string;
  topic: string;
  topicLabel: string;
  question: string;
  language: Language;
}): LocalReading {
  const { cards, spread, topic, topicLabel, question, language } = input;
  const theme = readingTheme(cards);
  const vi = language === "vi";
  return {
    summary: summaryText(cards, spread, question, topicLabel, language),
    reflection: pick(library.journal[stepTopic(topic)][theme], vi),
    cardInterpretations: cards.map((card, index) => ({
      vi: cardBody(spread, topic, card, index, true),
      en: cardBody(spread, topic, card, index, false)
    })),
    sections: [{ key: "small_step", title: library.stepTitle, body: library.steps[stepTopic(topic)][theme] }]
  };
}

// Lô 2a (Owner approved the redrawn result screen 2026-12-03): the three free blocks after "Lời nhắn riêng".
// The four rules are counted from the drawn cards (Major or Minor, suit, orientation, elements) and the existing
// layers. Only the rule labels, the suit names, the short definitions and a few pre-chosen library sentences are
// fixed text (review record: docs/content-reviews/tarot-lot2a-free-blocks-2026-12-03.json; round 3 and Owner
// decision pending). Nothing here predicts an outcome.
const blockCopy = {
  label: {
    weight: { vi: "Trọng lượng", en: "Weight" },
    suit: { vi: "Bộ", en: "Suit" },
    orientation: { vi: "Chiều lá", en: "Orientation" },
    notice: { vi: "Điểm đáng chú ý", en: "Worth noticing" }
  },
  suitName: {
    wands: { vi: "Gậy", en: "Wands" },
    cups: { vi: "Cốc", en: "Cups" },
    swords: { vi: "Kiếm", en: "Swords" },
    pentacles: { vi: "Tiền", en: "Pentacles" }
  } satisfies Record<Suit, Text>,
  suitDomain: {
    wands: { vi: "thường nói về hành động, đam mê và sáng tạo (nguyên tố Lửa)", en: "usually speaks of action, passion and creativity (the element Fire)" },
    cups: { vi: "thường nói về cảm xúc và các mối quan hệ (nguyên tố Nước)", en: "usually speaks of feelings and relationships (the element Water)" },
    swords: { vi: "thường nói về suy nghĩ, lời nói, quyết định và cả xung đột (nguyên tố Khí)", en: "usually speaks of thoughts, words, decisions and sometimes conflict (the element Air)" },
    pentacles: { vi: "thường nói về tiền bạc, công việc, cơ thể và những điều cụ thể (nguyên tố Đất)", en: "usually speaks of money, work, the body and concrete matters (the element Earth)" }
  } satisfies Record<Suit, Text>,
  suitLead: { vi: "Bộ này", en: "This suit" },
  elementName: {
    fire: { vi: "Lửa", en: "Fire" },
    water: { vi: "Nước", en: "Water" },
    air: { vi: "Khí", en: "Air" },
    earth: { vi: "Đất", en: "Earth" }
  } as Record<string, Text>,
  elementNote: { vi: "Nguyên tố theo quy ước phổ biến nhất", en: "Elements by the most common attribution" },
  majorsDefinition: { vi: "Ẩn chính thường được đọc như những chủ đề lớn trong đời.", en: "Major Arcana are usually read as the big themes in a life." },
  minorsDefinition: { vi: "thường được đọc như chuyện thường ngày", en: "are usually read as everyday matters" },
  reversedLabel: { vi: "Lá ngược", en: "Reversed" },
  reversedGloss: { vi: "Khi ngược, chủ đề của lá thường được đọc là quay vào trong, chậm lại hoặc chưa bộc lộ trọn vẹn.", en: "Reversed, a card's theme is often read as turned inward, slowed down or not fully expressed." },
  reversedConvention: { vi: "Đọc lá ngược là một quy ước không phải người đọc bài nào cũng dùng.", en: "Reversals are a reading convention not every reader uses." }
};

export type PairingRule = { key: "weight" | "suit" | "orientation" | "notice"; label: string; text: string };
export type FreeBlocks = {
  /** "Các lá nói gì với nhau": null when there is nothing to pair (a single card). */
  pairing: { headline: string; rules: PairingRule[] } | null;
  /** "Một bước nhỏ, nếu bạn muốn": the prepared step for the topic and the leading energy. */
  step: string;
  /** True when the suits are evenly matched and Major Arcana are under half, so the step follows the first card, not a leading energy. */
  stepByFirstCard: boolean;
  /** "Câu hỏi để viết": the prepared journal question. */
  question: string;
};

function joinList(items: string[], vi: boolean): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} ${vi ? "và" : "and"} ${items[items.length - 1]}`;
}

export function composeFreeBlocks(input: { cards: LocalReadingCard[]; positions?: string[]; topic: string; language: Language }): FreeBlocks {
  const { cards, topic, language } = input;
  const vi = language === "vi";
  const { theme, byFirstCard } = readingThemeBasis(cards);
  const step = pick(library.steps[stepTopic(topic)][theme], vi);
  const question = pick(library.journal[stepTopic(topic)][theme], vi);
  if (cards.length < 2) return { pairing: null, step, stepByFirstCard: false, question };

  const total = cards.length;
  const positions = input.positions ?? [];
  const name = (index: number) => cardName(cards[index], vi);
  const names = (indexes: number[]) => joinList(indexes.map(name), vi);
  // Positions in curly quotes, joined with "và"/"and"; empty when the spread has no position label.
  const where = (indexes: number[]) => {
    const labels = indexes.map((index) => positions[index]).filter(Boolean).map((label) => `“${label}”`);
    if (!labels.length) return "";
    return vi ? `, ở ${labels.length > 1 ? "các " : ""}vị trí ${joinList(labels, vi)}` : `, in the position${labels.length > 1 ? "s" : ""} ${joinList(labels, vi)}`;
  };
  const rules: PairingRule[] = [];

  // 1. Weight: Major against Minor Arcana (digits in both languages).
  const majorIdx = cards.map((card, index) => (card.arcana === "major" ? index : -1)).filter((index) => index >= 0);
  const m = majorIdx.length;
  let weight: string;
  if (m === 0) {
    weight = vi ? `Không lá nào thuộc Ẩn chính; ${total === 2 ? "cả hai lá" : `cả ${total} lá`} là Ẩn phụ, ${pick(blockCopy.minorsDefinition, vi)}.` : `None of the cards is Major Arcana; ${total === 2 ? "both cards" : `all ${total} cards`} are Minor Arcana, which ${pick(blockCopy.minorsDefinition, vi)}.`;
  } else if (m === total) {
    weight = vi
      ? `${total === 2 ? "Cả hai lá" : `Cả ${total} lá`} đều là Ẩn chính (${names(majorIdx)}). ${pick(blockCopy.majorsDefinition, vi)}`
      : `${total === 2 ? "Both cards are" : `All ${total} cards are`} Major Arcana (${names(majorIdx)}). ${pick(blockCopy.majorsDefinition, vi)}`;
  } else if (m >= total / 2) {
    weight = vi ? `Có ${m} trong ${total} lá là Ẩn chính (${names(majorIdx)}). ${pick(blockCopy.majorsDefinition, vi)}` : `${m} of the ${total} cards ${m === 1 ? "is" : "are"} Major Arcana (${names(majorIdx)}). ${pick(blockCopy.majorsDefinition, vi)}`;
  } else {
    weight = vi ? `Có ${m} trong ${total} lá là Ẩn chính (${names(majorIdx)}); các lá còn lại là Ẩn phụ, ${pick(blockCopy.minorsDefinition, vi)}.` : `${m} of the ${total} cards ${m === 1 ? "is" : "are"} Major Arcana (${names(majorIdx)}); the rest are Minor Arcana, which ${pick(blockCopy.minorsDefinition, vi)}.`;
  }
  rules.push({ key: "weight", label: pick(blockCopy.label.weight, vi), text: weight });

  // 2. Suit: every suit present, in the order of its first card in the spread, with the positions it sits in.
  const groups = suits
    .map((suit) => ({ suit, indexes: cards.map((card, index) => (isSuit(card.suit) && card.suit === suit ? index : -1)).filter((index) => index >= 0) }))
    .filter((group) => group.indexes.length > 0)
    .sort((a, b) => a.indexes[0] - b.indexes[0]);
  if (groups.length) {
    const text = groups.map((group) => {
      const count = group.indexes.length;
      const suitLabel = pick(blockCopy.suitName[group.suit], vi);
      const head = vi ? `Bộ ${suitLabel} — ${count} lá` : `${suitLabel} — ${count} ${count === 1 ? "card" : "cards"}`;
      return `${head} (${names(group.indexes)})${where(group.indexes)}. ${pick(blockCopy.suitLead, vi)} ${pick(blockCopy.suitDomain[group.suit], vi)}.`;
    }).join(" ");
    rules.push({ key: "suit", label: pick(blockCopy.label.suit, vi), text });
  }

  // 3. Orientation: how many are upright or reversed, and which cards are reversed (a reading convention, not a fact).
  const reversedIdx = cards.map((card, index) => (card.reversed ? index : -1)).filter((index) => index >= 0);
  const r = reversedIdx.length;
  const manyReversed = r >= 2 && r >= total / 2;
  let orientation: string;
  if (r === 0) orientation = vi ? `${total === 2 ? "Cả hai lá" : `Cả ${total} lá`} đều xuôi.` : (total === 2 ? "Both cards are upright." : `All ${total} cards are upright.`);
  else if (r === total) orientation = vi ? `${total === 2 ? "Cả hai lá" : `Cả ${total} lá`} đều ngược.` : (total === 2 ? "Both cards are reversed." : `All ${total} cards are reversed.`);
  else orientation = vi ? `${total - r} lá xuôi, ${r} lá ngược.` : `${total - r} upright, ${r} reversed.`;
  if (r > 0 && r < total) {
    const themeOf = (index: number) => (vi ? `chủ đề “${plainKeyword(cards[index], vi)}”` : `the theme of “${plainKeyword(cards[index], vi)}”`);
    const items = reversedIdx.map((index) => `${name(index)}${where([index])} (${themeOf(index)})`);
    orientation += ` ${pick(blockCopy.reversedLabel, vi)}: ${items.join("; ")}.`;
    // The "many reversed" sentence says the same thing in the same register, so the gloss is shown only without it.
    if (!manyReversed) orientation += ` ${pick(blockCopy.reversedGloss, vi)}`;
  }
  if (r >= 1) orientation += ` ${pick(blockCopy.reversedConvention, vi)}`;
  if (manyReversed) orientation += ` ${pick(library.combinations.reversedMajority, vi)}`;
  rules.push({ key: "orientation", label: pick(blockCopy.label.orientation, vi), text: orientation });

  // 4. Anything else the existing library notices (element tension, court cards, aces, a repeated number);
  // an element sentence also names the cards that carry the two elements.
  const elementNote = (a: string, b: string) => {
    const carriers = (element: string) => cards.map((card, index) => (card.element === element ? index : -1)).filter((index) => index >= 0);
    const part = (element: string) => `${pick(blockCopy.elementName[element], vi)} — ${names(carriers(element))}`;
    return `(${pick(blockCopy.elementNote, vi)}: ${part(a)}; ${part(b)}.)`;
  };
  const facts = combinationFacts(cards, vi, elementNote).map(capitalize);
  if (facts.length) rules.push({ key: "notice", label: pick(blockCopy.label.notice, vi), text: facts.join(" ") });

  return { pairing: { headline: capitalize(patternSentence(cards, vi)), rules }, step, stepByFirstCard: byFirstCard, question };
}

/**
 * The line above the deep-reading button: it names the two cards whose meeting point is particular to this
 * question, so the invitation is about value already visible on screen rather than about what is withheld.
 */
export function deepReadingHook(cards: LocalReadingCard[], spread: string, language: Language): string {
  if (cards.length < 2) return "";
  const vi = language === "vi";
  const [ia, ib] = library.focus[spread]?.cards ?? [0, cards.length - 1];
  const a = cards[ia];
  const b = cards[ib];
  if (!a || !b) return "";
  return fill(pick(library.deepHook, vi), { cardA: cardName(a, vi), cardB: cardName(b, vi) });
}
