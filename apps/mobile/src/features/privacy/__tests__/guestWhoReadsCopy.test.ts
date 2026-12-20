import { readFileSync } from "fs";
import { join } from "path";
import { guestWhoReadsCopy, type GuestWhoReadsKey, type GuestWhoReadsLanguage } from "../guestWhoReadsCopy";

// apps/mobile/src/features/privacy/__tests__ -> repo root
const repoRoot = join(__dirname, "..", "..", "..", "..", "..", "..");
const readJson = (relativePath: string) => JSON.parse(readFileSync(join(repoRoot, relativePath), "utf8"));

type CopyString = { k: string; vi: string; en: string };
const copyFile = readJson("docs/design/ux-analysis/customer-privacy-c4-guest-2026-12-19.copy.json");
const copyStrings = copyFile.strings as CopyString[];
const approved = readJson("docs/design/ux-analysis/customer-privacy-plan-screens-2026-12-15.copy.json");
const approvedFrame = (approved.frames as { rid: string; strings: CopyString[] }[]).find((frame) => frame.rid === "Pri-V2-35")!;

const languages: GuestWhoReadsLanguage[] = ["vi", "en"];
const emailPattern = /[^\s@]+@[^\s@]+\.[^\s@]+/;

describe("guest who-reads copy matches the copy file", () => {
  it.each(languages)("has exactly the file's keys, character for character (%s)", (language) => {
    const table = guestWhoReadsCopy[language];
    expect(Object.keys(table).sort()).toEqual(copyStrings.map((entry) => entry.k).sort());
    for (const entry of copyStrings) expect([entry.k, table[entry.k as GuestWhoReadsKey]]).toEqual([entry.k, entry[language]]);
  });

  it("differs from the approved 17/12 frame Pri-V2-35 only in the three revised strings", () => {
    expect(copyStrings.map((entry) => entry.k)).toEqual(approvedFrame.strings.map((entry) => entry.k));
    const changed = copyStrings.filter((entry, i) => entry.vi !== approvedFrame.strings[i].vi || entry.en !== approvedFrame.strings[i].en).map((entry) => entry.k);
    const revised = ["c4.v2.summary", "c4.v2.ai.body", "c4.v2.draw.body"];
    expect(changed).toEqual(revised);
    expect(copyFile.changedKeys).toEqual(revised);
  });

  it.each(languages)("says the topic is sent with the draw (%s) and keeps the crisis line to 115 only", (language) => {
    const table = guestWhoReadsCopy[language];
    expect(table["c4.v2.draw.body"]).toMatch(language === "vi" ? /kiểu trải bài \(một lá\) và chủ đề chung/ : /type of spread \(one card\) and a general topic/);
    expect(table["c4.help.body"]).toMatch(/115/);
    const numbers = (table["c4.help.body"].match(/\d{3,}/g) ?? []);
    expect(numbers).toEqual(["115"]);
  });

  it.each(languages)("has no email address, price or promotion (%s)", (language) => {
    for (const text of Object.values(guestWhoReadsCopy[language])) {
      expect(text).not.toMatch(emailPattern);
      expect(text).not.toMatch(/₫|VND|\$\d|giảm giá|discount|Premium/i);
    }
  });

  it.each(languages)("has no placeholder left (%s)", (language) => {
    for (const text of Object.values(guestWhoReadsCopy[language])) expect(text).not.toMatch(/\{[A-Za-z]+\}/);
  });
});

test.each(languages)("the page no longer says nothing of the guest leaves the phone (%s)", (language) => {
  const table = guestWhoReadsCopy[language];
  expect(table["c4.v2.summary"]).not.toMatch(/của bạn cho AI|of yours to the AI/);
  expect(table["c4.v2.ai.body"]).not.toMatch(/của bạn cho AI|of yours to the AI/);
});
