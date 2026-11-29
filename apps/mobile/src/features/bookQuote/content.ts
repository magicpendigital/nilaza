// "Lời người xưa" (book_quote; Admin label "Một câu cho hôm nay"): one line a day from the whole library.
// Since the server phase (record docs/feature-plans/book-quote-server-2026-11-29.json) the lines live on the server
// (SQL get_book_quote_of_day, fed by the approved files in packages/content/data/book-quotes/ through a reviewed packet)
// and reach the app through bookQuoteService.ts. This file keeps only the metadata the app needs without a line:
// ids, book order, titles, authors, the persona of each book and how the Vietnamese was translated. No line text and
// no item file is imported here, so the library is not shipped inside the app bundle.
import { localizedText } from "../../i18n";
import type { Language } from "../../types";

// The single feature id for analytics, entitlement and future gating. Kept here only.
export const BOOK_QUOTE_FEATURE_ID = "book_quote" as const;

export type BookQuoteBookId = "dao-duc-kinh" | "suy-tuong" | "kinh-phap-cu" | "binh-phap-ton-tu" | "kinh-dich";
type Text2 = { vi: string; en: string };

export type BookQuoteItem = {
  id: string;
  ref: Text2;
  quote: Text2;
  gloss: Text2;
  question: Text2;
  tags?: string[];
};

export type BookQuoteReviewStatus = "draft" | "reviewed" | "approved";

/** One book with the lines the app holds for it. Built by bookQuoteService.toBookQuoteOfDay from one server line. */
export type BookQuoteFile = {
  schemaVersion: 1;
  book: BookQuoteBookId;
  personaId: string;
  title: Text2;
  source: { original: string; englishBase: string; vietnamese: string };
  review: { status: BookQuoteReviewStatus | string; reviewer: string | null; reviewedAt: string | null; note?: string };
  sample?: boolean;
  sampleNote?: string;
  items: BookQuoteItem[];
};

// Book order (the server's sort_order comes from this line: scripts/build-book-quote-packet.mjs reads it).
export const bookQuoteBookOrder: BookQuoteBookId[] = ["dao-duc-kinh", "suy-tuong", "kinh-phap-cu", "binh-phap-ton-tu", "kinh-dich"];

// Short tab labels.
const tabLabels: Record<BookQuoteBookId, Text2> = {
  "dao-duc-kinh": { vi: "Đạo Đức Kinh", en: "Tao Te Ching" },
  "suy-tuong": { vi: "Suy tưởng", en: "Meditations" },
  "kinh-phap-cu": { vi: "Pháp Cú", en: "Dhammapada" },
  "binh-phap-ton-tu": { vi: "Binh pháp", en: "Art of War" },
  "kinh-dich": { vi: "Kinh Dịch", en: "I Ching" }
};

// Full titles, as in the content files (title.vi / title.en). The saved list uses them without a server line.
const titles: Record<BookQuoteBookId, Text2> = {
  "dao-duc-kinh": { vi: "Đạo Đức Kinh", en: "Tao Te Ching" },
  "suy-tuong": { vi: "Suy tưởng", en: "Meditations" },
  "kinh-phap-cu": { vi: "Kinh Pháp Cú", en: "Dhammapada" },
  "binh-phap-ton-tu": { vi: "Binh pháp Tôn Tử", en: "The Art of War" },
  "kinh-dich": { vi: "Kinh Dịch", en: "I Ching" }
};

// Author line under the quote. The Vietnamese is always Nilaza's own translation.
const authors: Record<BookQuoteBookId, Text2> = {
  "dao-duc-kinh": { vi: "Lão Tử", en: "Laozi" },
  "suy-tuong": { vi: "Marcus Aurelius", en: "Marcus Aurelius" },
  "kinh-phap-cu": { vi: "Kinh Pháp Cú", en: "The Dhammapada" },
  "binh-phap-ton-tu": { vi: "Tôn Tử", en: "Sunzi" },
  "kinh-dich": { vi: "Kinh Dịch", en: "The I Ching" }
};

// The book guide persona of each book (personaId in the content files).
const personas: Record<BookQuoteBookId, string> = {
  "dao-duc-kinh": "book-harmony-guide",
  "suy-tuong": "book-stoic-journal",
  "kinh-phap-cu": "book-dhammapada",
  "binh-phap-ton-tu": "book-strategic-thinker",
  "kinh-dich": "book-i-ching"
};

// What Nilaza's Vietnamese was translated from (source line "Bản dịch: Nilaza, từ …", prototype v4).
const translatedFrom: Record<BookQuoteBookId, string> = {
  "dao-duc-kinh": "nguyên văn chữ Hán",
  "suy-tuong": "bản tiếng Anh của George Long (1862)",
  "kinh-phap-cu": "bản tiếng Anh của F. Max Müller (1881)",
  "binh-phap-ton-tu": "bản tiếng Anh của Lionel Giles (1910)",
  "kinh-dich": "nguyên văn chữ Hán"
};

// English base (source.englishBase in the content files), used when the screen has no server line at hand.
const englishBase: Record<BookQuoteBookId, string> = {
  "dao-duc-kinh": "James Legge 1891 (public domain)",
  "suy-tuong": "George Long 1862 (public domain)",
  "kinh-phap-cu": "F. Max Müller 1881 (public domain)",
  "binh-phap-ton-tu": "Lionel Giles 1910 (public domain)",
  "kinh-dich": "Nilaza's own English rendering from the Chinese, checked against James Legge 1882 (public domain)"
};

export const isBookQuoteBook = (value: unknown): value is BookQuoteBookId =>
  typeof value === "string" && (bookQuoteBookOrder as string[]).includes(value);

/**
 * Books the entry points may open. Which books really have lines is decided by the server (an unpublished book answers
 * null and the screen shows its empty state), so every known book is listed.
 */
export function availableBookQuoteBooks(): BookQuoteBookId[] {
  return [...bookQuoteBookOrder];
}

// The book whose guide this persona is.
export function bookQuoteBookForPersona(personaId: string | undefined): BookQuoteBookId | undefined {
  if (!personaId) return undefined;
  return bookQuoteBookOrder.find((id) => personas[id] === personaId);
}

export const bookQuotePersonaId = (book: BookQuoteBookId) => personas[book];
export const bookQuoteTabLabel = (book: BookQuoteBookId, language: Language) => localizedText(tabLabels[book], language);
export const bookQuoteTitle = (book: BookQuoteBookId, language: Language) => localizedText(titles[book], language);
export const bookQuoteAuthor = (book: BookQuoteBookId, language: Language) => localizedText(authors[book], language);

/** "Lão Tử · Đạo Đức Kinh", or only the title when the author is the book (Kinh Pháp Cú, Kinh Dịch). */
export function bookQuoteAttribution(book: BookQuoteBookId, language: Language): string {
  const title = bookQuoteTitle(book, language);
  const author = bookQuoteAuthor(book, language);
  return author === title ? title : `${author} · ${title}`;
}

export type BookQuoteCut = "start" | "middle" | "end" | "several";

/** Where the quote was shortened ("…"), or null when it is whole. */
export function bookQuoteCut(text: string): BookQuoteCut | null {
  const trimmed = text.trim();
  const places = new Set<BookQuoteCut>();
  let index = trimmed.indexOf("…");
  let count = 0;
  while (index >= 0) {
    count += 1;
    if (index === 0) places.add("start");
    else if (index === trimmed.length - 1) places.add("end");
    else places.add("middle");
    index = trimmed.indexOf("…", index + 1);
  }
  if (!count) return null;
  if (count > 1) return "several";
  return [...places][0];
}

const cutText: Record<BookQuoteCut, Text2> = {
  start: { vi: "có lược phần đầu (…)", en: "abridged at the start (…)" },
  middle: { vi: "có lược một đoạn giữa (…)", en: "abridged in the middle (…)" },
  end: { vi: "có lược phần cuối (…)", en: "abridged at the end (…)" },
  several: { vi: "có lược vài đoạn (…)", en: "abridged in several places (…)" }
};

/**
 * Source line under the attribution (prototype v4): "Bản dịch: Nilaza, từ nguyên văn chữ Hán · có lược một đoạn giữa (…)".
 * English: "English: James Legge 1891 (public domain) · abridged in the middle (…)".
 */
export function bookQuoteSourceLine(book: BookQuoteBookId, quoteText: string, language: Language, base?: string): string {
  const vi = language === "vi";
  const head = vi ? `Bản dịch: Nilaza, từ ${translatedFrom[book]}` : `English: ${base || englishBase[book]}`;
  const cut = bookQuoteCut(quoteText);
  return cut ? `${head} · ${localizedText(cutText[cut], language)}` : head;
}

/** The first whole sentence of the quote (Home card). A quote with no sentence end is returned whole. */
export function bookQuoteExcerpt(text: string): string {
  const trimmed = text.trim();
  for (let index = 1; index < trimmed.length; index += 1) {
    const char = trimmed[index];
    if ((char === "." || char === "!" || char === "?") && (index === trimmed.length - 1 || /\s/.test(trimmed[index + 1]))) {
      return trimmed.slice(0, index + 1);
    }
  }
  return trimmed;
}

export type BookQuoteOfDay = { book: BookQuoteBookId; dateKey: string; item: BookQuoteItem; file: BookQuoteFile };

/** Name of the daily line across the app (Home, Explore, the screen). Admin keeps the internal label "Một câu cho hôm nay". */
export const bookQuoteFeatureTitle = (language: Language) => (language === "vi" ? "Lời người xưa" : "Words of the ancients");

export const bookQuoteText = (item: BookQuoteItem, field: "ref" | "quote" | "gloss" | "question", language: Language) =>
  localizedText(item[field], language);

// Hand-off to the existing persona chat. The server only reads sourceLabel (<=80), userQuestion (<=300) and
// safeSummary (<=600), so the quote and gloss go into safeSummary, trimmed here before they leave the device.
export function bookQuoteHandoff(quote: BookQuoteOfDay, language: Language) {
  const clip = (value: string, max: number) => (value.length > max ? `${value.slice(0, max - 1).trimEnd()}…` : value);
  const title = bookQuoteTitle(quote.book, language);
  const ref = bookQuoteText(quote.item, "ref", language);
  const text = bookQuoteText(quote.item, "quote", language);
  const gloss = bookQuoteText(quote.item, "gloss", language);
  const question = bookQuoteText(quote.item, "question", language);
  return {
    sourceType: "book_quote" as const,
    sourceId: `${quote.book}:${quote.item.id}:${quote.dateKey}`,
    sourceLabel: clip(`${title} · ${ref}`, 80),
    userQuestion: clip(question, 300),
    safeSummary: clip(`"${text}" ${gloss}`, 600)
  };
}
