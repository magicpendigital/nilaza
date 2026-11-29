// "Lời người xưa" from the server (record docs/feature-plans/book-quote-server-2026-11-29.json).
// The server (SQL get_book_quote_of_day) picks the line of the Vietnam day; the app only shows what it was given.
//
// loadBookQuoteOfDay({ book? }) always asks the server first:
//   - good answer           -> "fresh"; the line is cached on this device for its (Vietnam date, book | library).
//   - null answer           -> "unavailable" reason "empty" (nothing published / book hidden); that scope's cached line is dropped.
//   - error / timeout / malformed answer -> the cached line of the same scope if it is inside the offline window
//     ("cached"), otherwise "unavailable" with reason "offline" (no connection, timeout) or "error" (the server
//     answered with an error, or an answer that does not parse). A malformed answer is never cached.
// Offline window (24 hours, like the start-up check's OFFLINE_GRACE_MS): a cached line is served only when BOTH
//   1. it was fetched less than 24 hours ago by the device clock (fetchedAt <= now + 5 min skew, now - fetchedAt < 24 h), and
//   2. its server date (dateKey) is today's or yesterday's date in Vietnam (UTC+7, computed on the device).
// So a line fetched at 21:00 is served offline until 20:59 the next day, and never on the day after that.
// The cache is device level (AsyncStorage key BOOK_QUOTE_DAILY_STORAGE_KEY, shared by guests and accounts): it holds
// public content only, at most one line per scope and BOOK_QUOTE_DAILY_MAX_ENTRIES scopes.
import { getBookQuoteOfDay } from "../../backendClient";
import { supabaseAnonKey, supabaseUrl, nilazaBackendBaseUrl } from "../../runtimeConfig";
import { loadJson, saveJson } from "../../storage";
import { bookQuoteBookOrder, type BookQuoteBookId, type BookQuoteFile, type BookQuoteItem, type BookQuoteOfDay } from "./content";
import type { BookQuoteStorage } from "./savedQuotes";

export const BOOK_QUOTE_DAILY_STORAGE_KEY = "nilaza.bookQuotes.daily.v1";
export const BOOK_QUOTE_OFFLINE_WINDOW_MS = 24 * 60 * 60 * 1000;
export const BOOK_QUOTE_DAILY_MAX_ENTRIES = 6;
const CLOCK_SKEW_MS = 5 * 60 * 1000;
const VIETNAM_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

type Text2 = { vi: string; en: string };

/** One line as the server returns it (get_book_quote_of_day). */
export type ServerBookQuote = {
  dateKey: string;
  book: BookQuoteBookId;
  personaId: string;
  bookTitle: Text2;
  source: { original: string; englishBase: string; vietnamese: string };
  item: { id: string; ref: Text2; quote: Text2; gloss: Text2; question: Text2 };
};

export type BookQuoteLoadResult =
  | { status: "fresh" | "cached"; quote: ServerBookQuote }
  | { status: "unavailable"; quote?: undefined; reason: BookQuoteUnavailableReason };

/** Why no line: nothing published ("empty"), no connection or timeout ("offline"), server error or bad answer ("error"). */
export type BookQuoteUnavailableReason = "empty" | "offline" | "error";

export type BookQuoteFetcher = (book?: BookQuoteBookId) => Promise<unknown>;

type CacheEntry = { scope: string; dateKey: string; fetchedAt: number; quote: ServerBookQuote };
type CacheEnvelope = { schemaVersion: 1; entries: CacheEntry[] };

/** Vietnam calendar date (UTC+7, Vietnam has no daylight saving) as YYYY-MM-DD. Used only for cache validity. */
export function vietnamDateKey(at: Date | number = Date.now()): string {
  const ms = typeof at === "number" ? at : at.getTime();
  return new Date(ms + VIETNAM_OFFSET_MS).toISOString().slice(0, 10);
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value);
const isText = (value: unknown, max: number): value is string =>
  typeof value === "string" && value.trim().length > 0 && value.length <= max;
const isText2 = (value: unknown, max: number): value is Text2 =>
  isRecord(value) && isText(value.vi, max) && isText(value.en, max);
const isDateKey = (value: unknown): value is string => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const ms = Date.parse(`${value}T00:00:00.000Z`);
  return Number.isFinite(ms) && new Date(ms).toISOString().slice(0, 10) === value;
};
const isBook = (value: unknown): value is BookQuoteBookId =>
  typeof value === "string" && (bookQuoteBookOrder as string[]).includes(value);

/**
 * Strict check of a server answer. Anything unexpected (missing or empty text, unknown book, another book than the
 * one asked for, bad date) is null and is treated like no answer.
 */
export function parseServerBookQuote(value: unknown, book?: BookQuoteBookId): ServerBookQuote | null {
  if (!isRecord(value)) return null;
  const { dateKey, personaId, bookTitle, source, item } = value;
  if (!isDateKey(dateKey) || !isBook(value.book) || (book && value.book !== book)) return null;
  if (!isText(personaId, 120) || !isText2(bookTitle, 300)) return null;
  if (!isRecord(source) || !["original", "englishBase", "vietnamese"].every((key) => typeof source[key] === "string" && (source[key] as string).length <= 1000)) return null;
  if (!isRecord(item) || !isText(item.id, 120) || !isText2(item.ref, 300)) return null;
  if (!isText2(item.quote, 4000) || !isText2(item.gloss, 4000) || !isText2(item.question, 4000)) return null;
  const pick = (text: Text2): Text2 => ({ vi: text.vi, en: text.en });
  return {
    dateKey,
    book: value.book,
    personaId,
    bookTitle: pick(bookTitle),
    source: { original: source.original as string, englishBase: source.englishBase as string, vietnamese: source.vietnamese as string },
    item: { id: item.id, ref: pick(item.ref), quote: pick(item.quote), gloss: pick(item.gloss), question: pick(item.question) }
  };
}

/**
 * The shape BookQuoteScreen uses today (content.ts BookQuoteOfDay), built from one server line, so phase B can swap the
 * source without touching the screen's helpers. The file holds only this line and counts as approved.
 */
export function toBookQuoteOfDay(quote: ServerBookQuote): BookQuoteOfDay {
  const item: BookQuoteItem = { ...quote.item };
  const file: BookQuoteFile = {
    schemaVersion: 1,
    book: quote.book,
    personaId: quote.personaId,
    title: quote.bookTitle,
    source: quote.source,
    review: { status: "approved", reviewer: null, reviewedAt: null },
    items: [item]
  };
  return { book: quote.book, dateKey: quote.dateKey, item, file };
}

const scopeOf = (book?: BookQuoteBookId) => book ?? "library";

async function readCache(storage: BookQuoteStorage): Promise<CacheEntry[]> {
  try {
    const stored = await storage.loadJson<Partial<CacheEnvelope> | null>(BOOK_QUOTE_DAILY_STORAGE_KEY, null);
    if (!stored || stored.schemaVersion !== 1 || !Array.isArray(stored.entries)) return [];
    return stored.entries.filter((entry): entry is CacheEntry => {
      if (!isRecord(entry) || typeof entry.scope !== "string" || typeof entry.fetchedAt !== "number" || !Number.isFinite(entry.fetchedAt)) return false;
      const scopeBook = entry.scope === "library" ? undefined : entry.scope;
      if (scopeBook !== undefined && !isBook(scopeBook)) return false;
      const quote = parseServerBookQuote(entry.quote, scopeBook);
      return quote !== null && quote.dateKey === entry.dateKey;
    });
  } catch {
    return [];
  }
}

async function writeCache(storage: BookQuoteStorage, entries: CacheEntry[]): Promise<void> {
  try {
    await storage.saveJson<CacheEnvelope>(BOOK_QUOTE_DAILY_STORAGE_KEY, { schemaVersion: 1, entries: entries.slice(0, BOOK_QUOTE_DAILY_MAX_ENTRIES) });
  } catch {
    // A failed cache write only costs the offline copy.
  }
}

/** True when a cached line may be shown offline at `now` (see the offline window at the top of this file). */
export function isWithinOfflineWindow(entry: { dateKey: string; fetchedAt: number }, now: number): boolean {
  const age = now - entry.fetchedAt;
  if (age < -CLOCK_SKEW_MS || age >= BOOK_QUOTE_OFFLINE_WINDOW_MS) return false;
  return entry.dateKey === vietnamDateKey(now) || entry.dateKey === vietnamDateKey(now - DAY_MS);
}

const defaultStorage: BookQuoteStorage = { loadJson, saveJson };
const defaultFetcher: BookQuoteFetcher = (book) =>
  getBookQuoteOfDay(book, { apiKey: supabaseAnonKey, supabaseUrl, baseUrl: nilazaBackendBaseUrl });

export async function loadBookQuoteOfDay(options: {
  book?: BookQuoteBookId;
  now?: () => number;
  storage?: BookQuoteStorage;
  fetcher?: BookQuoteFetcher;
} = {}): Promise<BookQuoteLoadResult> {
  const { book, now = Date.now, storage = defaultStorage, fetcher = defaultFetcher } = options;
  const scope = scopeOf(book);
  let answer: unknown;
  let reached = false;
  let failure: BookQuoteUnavailableReason = "offline";
  try {
    answer = await fetcher(book);
    reached = true;
  } catch (error) {
    reached = false;
    failure = (error as { reason?: unknown } | null)?.reason === "error" ? "error" : "offline";
  }

  if (reached && answer === null) {
    const entries = await readCache(storage);
    if (entries.some((entry) => entry.scope === scope)) await writeCache(storage, entries.filter((entry) => entry.scope !== scope));
    return { status: "unavailable", reason: "empty" };
  }

  const fresh = reached ? parseServerBookQuote(answer, book) : null;
  if (fresh) {
    const entries = await readCache(storage);
    const entry: CacheEntry = { scope, dateKey: fresh.dateKey, fetchedAt: now(), quote: fresh };
    await writeCache(storage, [entry, ...entries.filter((item) => item.scope !== scope)]);
    return { status: "fresh", quote: fresh };
  }

  const cached = (await readCache(storage)).find((entry) => entry.scope === scope);
  if (cached && isWithinOfflineWindow(cached, now())) return { status: "cached", quote: cached.quote };
  return { status: "unavailable", reason: reached ? "error" : failure };
}
