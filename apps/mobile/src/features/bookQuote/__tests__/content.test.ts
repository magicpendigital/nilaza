import fs from "fs";
import path from "path";
import {
  BOOK_QUOTE_FEATURE_ID, availableBookQuoteBooks, bookQuoteAttribution, bookQuoteBookForPersona, bookQuoteBookOrder, bookQuoteCut,
  bookQuoteExcerpt, bookQuoteFeatureTitle, bookQuoteHandoff, bookQuotePersonaId, bookQuoteSourceLine, bookQuoteTitle
} from "../content";
import { toBookQuoteOfDay, type ServerBookQuote } from "../bookQuoteService";

jest.mock("@react-native-async-storage/async-storage", () => require("@react-native-async-storage/async-storage/jest/async-storage-mock"));

const dataDir = path.resolve(__dirname, "../../../../../../packages/content/data/book-quotes");
const readBook = (book: string) => JSON.parse(fs.readFileSync(path.join(dataDir, `${book}.json`), "utf8"));

test("feature id is one constant", () => {
  expect(BOOK_QUOTE_FEATURE_ID).toBe("book_quote");
  expect(bookQuoteFeatureTitle("vi")).toBe("Lời người xưa");
});

test("the app holds only metadata: no line text and no book file in the bundle", () => {
  const source = fs.readFileSync(path.resolve(__dirname, "../content.ts"), "utf8");
  expect(source).not.toMatch(/(from|require\()\s*["'][^"']*book-quotes/);
  expect(source).not.toMatch(/\.json["']/);
  // Every mobile source file: nothing imports the item files.
  const root = path.resolve(__dirname, "../../../..");
  const offenders: string[] = [];
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(ts|tsx|js)$/.test(entry.name) && !full.includes("__tests__") && /(from|require\()\s*["'][^"']*data\/book-quotes\//.test(fs.readFileSync(full, "utf8"))) offenders.push(full);
    }
  };
  walk(path.join(root, "src"));
  if (fs.existsSync(path.join(root, "App.tsx")) && /(from|require\()\s*["'][^"']*data\/book-quotes\//.test(fs.readFileSync(path.join(root, "App.tsx"), "utf8"))) offenders.push("App.tsx");
  expect(offenders).toEqual([]);
});

test("metadata matches the content files (ids, order, titles, personas)", () => {
  expect(bookQuoteBookOrder).toEqual(["dao-duc-kinh", "suy-tuong", "kinh-phap-cu", "binh-phap-ton-tu", "kinh-dich"]);
  for (const book of bookQuoteBookOrder) {
    const file = readBook(book);
    expect(file.book).toBe(book);
    expect(bookQuotePersonaId(book)).toBe(file.personaId);
    expect(bookQuoteTitle(book, "vi")).toBe(file.title.vi);
    expect(bookQuoteTitle(book, "en")).toBe(file.title.en);
    expect(bookQuoteBookForPersona(file.personaId)).toBe(book);
    expect(bookQuoteSourceLine(book, "x", "en")).toBe(`English: ${file.source.englishBase}`);
  }
  expect(bookQuoteBookForPersona("archetype-inner-child-healer")).toBeUndefined();
  expect(bookQuoteBookForPersona(undefined)).toBeUndefined();
  expect(availableBookQuoteBooks()).toEqual(bookQuoteBookOrder);
});

test("source line: Nilaza's translation, its base, and where the quote was shortened (prototype v4 wording)", () => {
  expect(bookQuoteSourceLine("dao-duc-kinh", "Cầm cho đầy mãi. … Công thành thì thân lui.", "vi"))
    .toBe("Bản dịch: Nilaza, từ nguyên văn chữ Hán · có lược một đoạn giữa (…)");
  expect(bookQuoteSourceLine("suy-tuong", "Giả sử ai đó khinh tôi, đó là việc của họ…", "vi"))
    .toBe("Bản dịch: Nilaza, từ bản tiếng Anh của George Long (1862) · có lược phần cuối (…)");
  expect(bookQuoteSourceLine("binh-phap-ton-tu", "… không để ý chí của đối phương bị áp đặt lên mình.", "vi"))
    .toBe("Bản dịch: Nilaza, từ bản tiếng Anh của Lionel Giles (1910) · có lược phần đầu (…)");
  expect(bookQuoteSourceLine("kinh-phap-cu", "Người trí, sau khi lắng nghe giáo pháp, trở nên thanh tịnh.", "vi"))
    .toBe("Bản dịch: Nilaza, từ bản tiếng Anh của F. Max Müller (1881)");
  expect(bookQuoteSourceLine("kinh-dich", "A… b … c", "vi")).toBe("Bản dịch: Nilaza, từ nguyên văn chữ Hán · có lược vài đoạn (…)");
  expect(bookQuoteSourceLine("dao-duc-kinh", "One. … Two.", "en")).toBe("English: James Legge 1891 (public domain) · abridged in the middle (…)");
  expect(bookQuoteSourceLine("dao-duc-kinh", "One.", "en", "Server base")).toBe("English: Server base");
  expect(bookQuoteCut("whole")).toBeNull();
});

test("every approved line gets a source line and a Home excerpt that is a whole sentence", () => {
  for (const book of bookQuoteBookOrder) {
    for (const item of readBook(book).items) {
      for (const language of ["vi", "en"] as const) {
        const text: string = item.quote[language];
        expect(bookQuoteSourceLine(book, text, language).includes("(…)")).toBe(text.includes("…"));
        const excerpt = bookQuoteExcerpt(text);
        expect(excerpt.length).toBeGreaterThan(0);
        expect(text.trim().startsWith(excerpt)).toBe(true);
        expect(excerpt === text.trim() || /[.!?]$/.test(excerpt)).toBe(true);
      }
    }
  }
  expect(bookQuoteExcerpt("Cầm cho đầy mãi, chẳng bằng dừng đúng lúc; mài cho nhọn mãi, không giữ được lâu. … Công thành thì thân lui."))
    .toBe("Cầm cho đầy mãi, chẳng bằng dừng đúng lúc; mài cho nhọn mãi, không giữ được lâu.");
  expect(bookQuoteExcerpt("Danh với thân, cái nào gần hơn? Thân với của cải, cái nào nặng hơn?")).toBe("Danh với thân, cái nào gần hơn?");
  expect(bookQuoteExcerpt("Dài là đêm với người thức; dài là dặm với người mệt…")).toBe("Dài là đêm với người thức; dài là dặm với người mệt…");
});

test("attribution drops the author when the book is its own author", () => {
  expect(bookQuoteAttribution("dao-duc-kinh", "vi")).toBe("Lão Tử · Đạo Đức Kinh");
  expect(bookQuoteAttribution("kinh-dich", "vi")).toBe("Kinh Dịch");
  expect(bookQuoteAttribution("suy-tuong", "en")).toBe("Marcus Aurelius · Meditations");
});

test("chat hand-off stays inside the server limits and carries the quote, not anything personal", () => {
  const file = readBook("kinh-phap-cu");
  const item = file.items[0];
  const server: ServerBookQuote = {
    dateKey: "2026-11-27", book: "kinh-phap-cu", personaId: file.personaId, bookTitle: file.title, source: file.source,
    item: { id: item.id, ref: item.ref, quote: item.quote, gloss: item.gloss, question: item.question }
  };
  const quote = toBookQuoteOfDay(server);
  const handoff = bookQuoteHandoff(quote, "vi");
  expect(handoff.sourceType).toBe("book_quote");
  expect(handoff.sourceLabel.length).toBeLessThanOrEqual(80);
  expect(handoff.userQuestion.length).toBeLessThanOrEqual(300);
  expect(handoff.safeSummary.length).toBeLessThanOrEqual(600);
  expect(handoff.sourceLabel).toContain("Kinh Pháp Cú");
  expect(handoff.safeSummary).toContain(item.quote.vi);
  expect(handoff.sourceId).toBe(`kinh-phap-cu:${item.id}:2026-11-27`);
  expect(bookQuoteHandoff(quote, "en").sourceLabel).toContain("Dhammapada");
});
