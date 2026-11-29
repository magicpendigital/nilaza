import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  BOOK_QUOTE_DAILY_MAX_ENTRIES, BOOK_QUOTE_DAILY_STORAGE_KEY, isWithinOfflineWindow, loadBookQuoteOfDay, parseServerBookQuote,
  toBookQuoteOfDay, vietnamDateKey, type ServerBookQuote
} from "../bookQuoteService";
import { bookQuoteHandoff, bookQuoteText } from "../content";

jest.mock("@react-native-async-storage/async-storage", () => require("@react-native-async-storage/async-storage/jest/async-storage-mock"));

const HOUR = 60 * 60 * 1000;
// 2026-11-29 10:00 in Vietnam.
const T0 = Date.parse("2026-11-29T03:00:00.000Z");

const line = (overrides: Partial<ServerBookQuote> = {}, id = "kd-01"): ServerBookQuote => ({
  dateKey: "2026-11-29",
  book: "kinh-dich",
  personaId: "book-i-ching",
  bookTitle: { vi: "Kinh Dịch", en: "I Ching" },
  source: { original: "Chu Dịch", englishBase: "Legge 1882", vietnamese: "Nilaza dịch từ nguyên văn" },
  item: {
    id,
    ref: { vi: "Quẻ 1", en: "Hexagram 1" },
    quote: { vi: "Càn: nguyên, hanh, lợi, trinh.", en: "Qian: origin, success, benefit, constancy." },
    gloss: { vi: "Lời bình.", en: "Commentary." },
    question: { vi: "Câu hỏi?", en: "Question?" }
  },
  ...overrides
});

const memoryStorage = (initial: Record<string, unknown> = {}) => {
  const data: Record<string, unknown> = { ...initial };
  return {
    data,
    loadJson: jest.fn(async (key: string, fallback: unknown) => (key in data ? data[key] : fallback)) as any,
    saveJson: jest.fn(async (key: string, value: unknown) => { data[key] = value; }) as any
  };
};
const offline = jest.fn(async () => { throw new Error("Network request failed"); });
const entries = (storage: ReturnType<typeof memoryStorage>) =>
  ((storage.data[BOOK_QUOTE_DAILY_STORAGE_KEY] as { entries?: { scope: string; dateKey: string }[] } | undefined)?.entries ?? []);

test("Vietnam date uses a fixed UTC+7 offset", () => {
  expect(vietnamDateKey(Date.parse("2026-11-29T16:59:59.000Z"))).toBe("2026-11-29");
  expect(vietnamDateKey(Date.parse("2026-11-29T17:00:00.000Z"))).toBe("2026-11-30");
  expect(vietnamDateKey(Date.parse("2026-12-31T17:00:00.000Z"))).toBe("2027-01-01");
});

test("fresh fetch returns the line and caches it for its date and scope", async () => {
  const storage = memoryStorage();
  const fetcher = jest.fn(async () => line());
  const result = await loadBookQuoteOfDay({ now: () => T0, storage, fetcher });
  expect(fetcher).toHaveBeenCalledWith(undefined);
  expect(result).toEqual({ status: "fresh", quote: line() });
  expect(storage.data[BOOK_QUOTE_DAILY_STORAGE_KEY]).toEqual({
    schemaVersion: 1,
    entries: [{ scope: "library", dateKey: "2026-11-29", fetchedAt: T0, quote: line() }]
  });
});

test("offline the same day serves the cached line", async () => {
  const storage = memoryStorage();
  await loadBookQuoteOfDay({ now: () => T0, storage, fetcher: async () => line() });
  const result = await loadBookQuoteOfDay({ now: () => T0 + 10 * HOUR, storage, fetcher: offline });
  expect(result).toEqual({ status: "cached", quote: line() });
});

test("offline the next day serves yesterday's line inside 24 hours, not after", async () => {
  const storage = memoryStorage();
  await loadBookQuoteOfDay({ now: () => T0, storage, fetcher: async () => line() });
  // Next Vietnam day, 23 h 59 min after the fetch.
  const nextDay = await loadBookQuoteOfDay({ now: () => T0 + 24 * HOUR - 60_000, storage, fetcher: offline });
  expect(vietnamDateKey(T0 + 24 * HOUR - 60_000)).toBe("2026-11-30");
  expect(nextDay).toEqual({ status: "cached", quote: line() });
  // Exactly 24 hours: outside the window.
  expect(await loadBookQuoteOfDay({ now: () => T0 + 24 * HOUR, storage, fetcher: offline })).toEqual({ status: "unavailable", reason: "offline" });
});

test("offline window needs both the 24 hours and today's or yesterday's Vietnam date", () => {
  expect(isWithinOfflineWindow({ dateKey: "2026-11-29", fetchedAt: T0 }, T0 + HOUR)).toBe(true);
  // Fetched recently but the line is two days old (device clock moved): refused.
  expect(isWithinOfflineWindow({ dateKey: "2026-11-27", fetchedAt: T0 }, T0 + HOUR)).toBe(false);
  // Fetch time far in the future (clock moved back): refused; small skew allowed.
  expect(isWithinOfflineWindow({ dateKey: "2026-11-29", fetchedAt: T0 + 2 * HOUR }, T0)).toBe(false);
  expect(isWithinOfflineWindow({ dateKey: "2026-11-29", fetchedAt: T0 + 60_000 }, T0)).toBe(true);
});

test("offline with no cache is unavailable", async () => {
  const storage = memoryStorage();
  expect(await loadBookQuoteOfDay({ now: () => T0, storage, fetcher: offline })).toEqual({ status: "unavailable", reason: "offline" });
  expect(storage.saveJson).not.toHaveBeenCalled();
});

test("malformed payloads are failures, never cached; an older good line can still serve", async () => {
  const storage = memoryStorage();
  const bad: unknown[] = [
    undefined, "text", [], {}, { ...line(), dateKey: "29/11/2026" }, { ...line(), dateKey: "2026-02-30" }, { ...line(), book: "unknown-book" },
    { ...line(), personaId: "" }, { ...line(), bookTitle: { vi: "Kinh Dịch" } }, { ...line(), source: null },
    { ...line(), item: { ...line().item, quote: { vi: "", en: "x" } } }, { ...line(), item: { ...line().item, id: 7 } },
    { ...line(), item: { ...line().item, question: { vi: "x".repeat(4001), en: "x" } } }
  ];
  for (const payload of bad) {
    expect(await loadBookQuoteOfDay({ now: () => T0, storage, fetcher: async () => payload })).toEqual({ status: "unavailable", reason: "error" });
  }
  expect(storage.saveJson).not.toHaveBeenCalled();
  await loadBookQuoteOfDay({ now: () => T0, storage, fetcher: async () => line() });
  expect(await loadBookQuoteOfDay({ now: () => T0 + HOUR, storage, fetcher: async () => ({ broken: true }) }))
    .toEqual({ status: "cached", quote: line() });
  expect(entries(storage)).toHaveLength(1);
});

test("a book's line and the library line are cached separately; a line for another book is refused", async () => {
  const storage = memoryStorage();
  const library = line({ book: "suy-tuong", personaId: "book-stoic-journal" }, "st-01-07");
  const kinhDich = line({}, "kd-02");
  await loadBookQuoteOfDay({ now: () => T0, storage, fetcher: async () => library });
  const fetcher = jest.fn(async () => kinhDich);
  await loadBookQuoteOfDay({ book: "kinh-dich", now: () => T0, storage, fetcher });
  expect(fetcher).toHaveBeenCalledWith("kinh-dich");
  expect(entries(storage).map((entry) => entry.scope).sort()).toEqual(["kinh-dich", "library"]);
  expect(await loadBookQuoteOfDay({ now: () => T0 + HOUR, storage, fetcher: offline })).toEqual({ status: "cached", quote: library });
  expect(await loadBookQuoteOfDay({ book: "kinh-dich", now: () => T0 + HOUR, storage, fetcher: offline })).toEqual({ status: "cached", quote: kinhDich });
  // Never cached: no line for that book offline.
  expect(await loadBookQuoteOfDay({ book: "dao-duc-kinh", now: () => T0 + HOUR, storage, fetcher: offline })).toEqual({ status: "unavailable", reason: "offline" });
  // Asked for one book, got another: malformed.
  expect(await loadBookQuoteOfDay({ book: "dao-duc-kinh", now: () => T0, storage, fetcher: async () => kinhDich })).toEqual({ status: "unavailable", reason: "error" });
});

test("a newer line replaces the scope's older one and the cache keeps only a few entries", async () => {
  const storage = memoryStorage();
  await loadBookQuoteOfDay({ now: () => T0, storage, fetcher: async () => line() });
  const tomorrow = line({ dateKey: "2026-11-30" }, "kd-03");
  await loadBookQuoteOfDay({ now: () => T0 + 24 * HOUR, storage, fetcher: async () => tomorrow });
  expect(entries(storage)).toEqual([expect.objectContaining({ scope: "library", dateKey: "2026-11-30" })]);
  for (const book of ["dao-duc-kinh", "suy-tuong", "kinh-phap-cu", "binh-phap-ton-tu", "kinh-dich"] as const) {
    await loadBookQuoteOfDay({ book, now: () => T0 + 24 * HOUR, storage, fetcher: async () => line({ dateKey: "2026-11-30", book }) });
  }
  expect(entries(storage).length).toBeLessThanOrEqual(BOOK_QUOTE_DAILY_MAX_ENTRIES);
  expect(entries(storage)[0].scope).toBe("kinh-dich");
});

test("null from the server is unavailable, not cached, and drops that scope's old line", async () => {
  const storage = memoryStorage();
  expect(await loadBookQuoteOfDay({ now: () => T0, storage, fetcher: async () => null })).toEqual({ status: "unavailable", reason: "empty" });
  expect(storage.saveJson).not.toHaveBeenCalled();
  await loadBookQuoteOfDay({ now: () => T0, storage, fetcher: async () => line() });
  expect(await loadBookQuoteOfDay({ now: () => T0 + HOUR, storage, fetcher: async () => null })).toEqual({ status: "unavailable", reason: "empty" });
  expect(await loadBookQuoteOfDay({ now: () => T0 + 2 * HOUR, storage, fetcher: offline })).toEqual({ status: "unavailable", reason: "offline" });
});

test("a corrupt or foreign cache is ignored", async () => {
  const storage = memoryStorage({
    [BOOK_QUOTE_DAILY_STORAGE_KEY]: { schemaVersion: 1, entries: [
      { scope: "library", dateKey: "2026-11-28", fetchedAt: T0, quote: line() },
      { scope: "library", dateKey: "2026-11-29", fetchedAt: "now", quote: line() },
      { scope: "library", dateKey: "2026-11-29", fetchedAt: T0, quote: { ...line(), item: null } }
    ] }
  });
  expect(await loadBookQuoteOfDay({ now: () => T0, storage, fetcher: offline })).toEqual({ status: "unavailable", reason: "offline" });
  const wrongVersion = memoryStorage({ [BOOK_QUOTE_DAILY_STORAGE_KEY]: { schemaVersion: 2, entries: [] } });
  expect(await loadBookQuoteOfDay({ now: () => T0, storage: wrongVersion, fetcher: offline })).toEqual({ status: "unavailable", reason: "offline" });
});

test("a server error is told apart from no connection", async () => {
  const storage = memoryStorage();
  const serverError = async () => { throw Object.assign(new Error("Book quote unavailable"), { reason: "error" }); };
  expect(await loadBookQuoteOfDay({ now: () => T0, storage, fetcher: serverError })).toEqual({ status: "unavailable", reason: "error" });
  expect(await loadBookQuoteOfDay({ now: () => T0, storage, fetcher: offline })).toEqual({ status: "unavailable", reason: "offline" });
  await loadBookQuoteOfDay({ now: () => T0, storage, fetcher: async () => line() });
  expect(await loadBookQuoteOfDay({ now: () => T0 + HOUR, storage, fetcher: serverError })).toEqual({ status: "cached", quote: line() });
});

test("default storage is device-level AsyncStorage under the versioned key", async () => {
  await AsyncStorage.clear();
  await loadBookQuoteOfDay({ now: () => T0, fetcher: async () => line() });
  const stored = JSON.parse((await AsyncStorage.getItem(BOOK_QUOTE_DAILY_STORAGE_KEY)) ?? "null");
  expect(stored.entries[0].quote.item.id).toBe("kd-01");
  expect(await loadBookQuoteOfDay({ now: () => T0 + HOUR, fetcher: offline })).toEqual({ status: "cached", quote: line() });
});

test("parser drops extra fields and the adapter fits the screen's BookQuoteOfDay helpers", () => {
  const parsed = parseServerBookQuote({ ...line(), extra: "x", item: { ...line().item, tags: ["a"], secret: 1 } });
  expect(parsed).toEqual(line());
  const ofDay = toBookQuoteOfDay(parsed!);
  expect(ofDay.book).toBe("kinh-dich");
  expect(ofDay.dateKey).toBe("2026-11-29");
  expect(ofDay.file.personaId).toBe("book-i-ching");
  expect(ofDay.file.source.vietnamese).toBe("Nilaza dịch từ nguyên văn");
  expect(bookQuoteText(ofDay.item, "quote", "vi")).toBe("Càn: nguyên, hanh, lợi, trinh.");
  expect(bookQuoteHandoff(ofDay, "en").sourceId).toBe("kinh-dich:kd-01:2026-11-29");
});
