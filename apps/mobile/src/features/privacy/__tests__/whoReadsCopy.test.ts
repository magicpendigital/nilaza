import { readFileSync } from "fs";
import { join } from "path";
import {
  buildWhoReadsModel,
  disclosedProviderNames,
  fillWhoReadsPlaceholders,
  formatProviderList,
  normalizeSupportEmail,
  whoReadsCopy,
  whoReadsModelLines,
  type WhoReadsKey,
  type WhoReadsLanguage,
  type WhoReadsModel,
} from "../whoReadsCopy";

// apps/mobile/src/features/privacy/__tests__ -> repo root
const repoRoot = join(__dirname, "..", "..", "..", "..", "..", "..");
const readJson = (relativePath: string) => JSON.parse(readFileSync(join(repoRoot, relativePath), "utf8"));

type CopyString = { k: string; role: string; vi: string; en: string };
const copyFile = readJson("docs/design/ux-analysis/customer-privacy-c4-trimmed-2026-12-18.copy.json");
const copyStrings = copyFile.strings as CopyString[];
const copyByKey = new Map<string, CopyString>();
for (const entry of copyStrings) if (!copyByKey.has(entry.k)) copyByKey.set(entry.k, entry);

const languages: WhoReadsLanguage[] = ["vi", "en"];
const SUPPORT = "SUPPORT_ADDRESS_FOR_TEST";
const emailPattern = /[^\s@]+@[^\s@]+\.[^\s@]+/;
const allText = (model: WhoReadsModel) => [model.title, ...whoReadsModelLines(model)].map((line) => line.text);

describe("who-reads copy matches the copy file", () => {
  it("repeats keys in the file only with identical text", () => {
    for (const entry of copyStrings) {
      const first = copyByKey.get(entry.k)!;
      expect([entry.k, entry.vi, entry.en]).toEqual([entry.k, first.vi, first.en]);
    }
  });

  it.each(languages)("has exactly the file's keys, character for character (%s)", (language) => {
    const table = whoReadsCopy[language];
    expect(Object.keys(table).sort()).toEqual([...copyByKey.keys()].sort());
    for (const [k, entry] of copyByKey) expect([k, table[k as WhoReadsKey]]).toEqual([k, entry[language]]);
  });

  it("leaves out the dropped archive strings", () => {
    for (const dropped of ["c4.keep.archive.body", "c4.keep.notices.body", "c4.link.archived"]) {
      expect(copyByKey.has(dropped)).toBe(false);
      for (const language of languages) expect(Object.prototype.hasOwnProperty.call(whoReadsCopy[language], dropped)).toBe(false);
    }
  });

  it.each(languages.flatMap((language) => [[language, SUPPORT], [language, undefined]] as const))(
    "every line on screen is a file string with placeholders filled (%s, email %s)",
    (language, supportEmail) => {
      const model = buildWhoReadsModel(language, { supportEmail });
      const providerList = formatProviderList(disclosedProviderNames);
      for (const line of [model.title, ...whoReadsModelLines(model)]) {
        const source = copyByKey.get(line.k);
        expect(source).toBeDefined();
        expect(line.text).toBe(fillWhoReadsPlaceholders(source![language], { providerList, supportEmail }));
        expect(line.text).not.toMatch(/\{providerList\}|\{supportEmail\}/);
      }
      // Every file key reaches the screen except the one server-delete variant not chosen.
      const used = new Set([model.title, ...whoReadsModelLines(model)].map((line) => line.k));
      const unused = [...copyByKey.keys()].filter((k) => !used.has(k));
      expect(unused).toEqual([supportEmail ? "c4.delete.server.noEmail" : "c4.delete.server.body"]);
    }
  );

  it("fills the provider list from the public disclosure file", () => {
    expect(disclosedProviderNames).toEqual(["DeepSeek", "Anthropic", "Google (Gemini)", "OpenAI"]);
    const ai = buildWhoReadsModel("vi").sections.find((section) => section.name === "ai")!;
    const body = ai.blocks[0];
    expect(body.kind === "text" && body.line.text).toContain("hiện gồm DeepSeek, Anthropic, Google (Gemini), OpenAI;");
    const custom = buildWhoReadsModel("en", { providerNames: ["A", "B"] }).sections.find((section) => section.name === "ai")!;
    const customBody = custom.blocks[0];
    expect(customBody.kind === "text" && customBody.line.text).toContain("currently including A, B;");
  });

  it("uses the support address when configured and the shorter fallback otherwise", () => {
    const withEmail = buildWhoReadsModel("en", { supportEmail: `  ${SUPPORT}  ` });
    const deleteWith = withEmail.sections.find((section) => section.name === "delete")!;
    expect(allText(withEmail).some((text) => text.includes(`please email ${SUPPORT} from`))).toBe(true);

    for (const missing of [undefined, "", "   "]) {
      const model = buildWhoReadsModel("vi", { supportEmail: missing });
      const section = model.sections.find((item) => item.name === "delete")!;
      expect(section.blocks.every((block) => block.kind === "text")).toBe(true);
      expect(allText(model)).toContain(whoReadsCopy.vi["c4.delete.server.noEmail"]);
    }
    expect(normalizeSupportEmail(" x ")).toBe("x");
    expect(normalizeSupportEmail(null)).toBeUndefined();
  });

  it("never contains an email address, and names no archive other than Oracle «Đã lưu trữ» on this device", () => {
    // The only archive the app has is the Oracle history on the device; server-side archiving does not exist.
    const withoutOracleArchive = (text: string) =>
      text.toLowerCase().replace("cuộc trò chuyện oracle trong «đã lưu trữ»", "").replace("archived oracle chats", "");
    for (const language of languages) {
      for (const text of Object.values(whoReadsCopy[language])) {
        expect(text).not.toMatch(emailPattern);
        expect(withoutOracleArchive(text)).not.toContain("lưu trữ");
        expect(withoutOracleArchive(text)).not.toMatch(/\barchiv/);
      }
      for (const text of allText(buildWhoReadsModel(language))) {
        expect(text).not.toMatch(emailPattern);
        expect(withoutOracleArchive(text)).not.toContain("lưu trữ");
      }
    }
    for (const file of ["whoReadsCopy.ts", "WhoReadsScreen.tsx"]) {
      expect(readFileSync(join(__dirname, "..", file), "utf8")).not.toMatch(emailPattern);
    }
    expect(readFileSync(join(repoRoot, "packages/agent-config/ai-provider-disclosure.json"), "utf8")).not.toMatch(emailPattern);
  });

  it("puts the sections in the approved order with chips before body text", () => {
    const model = buildWhoReadsModel("vi");
    expect(model.sections.map((section) => section.name)).toEqual(["seen", "team", "ai", "sent", "retain", "notebook", "council", "where", "keep", "delete", "help"]);
    const chipOf = (name: string) => model.sections.find((section) => section.name === name)!.chip?.text;
    expect([chipOf("team"), chipOf("retain"), chipOf("notebook")]).toEqual(["Chờ xác nhận", "Chờ xác nhận", "Sắp ra mắt"]);
    const where = model.sections.find((section) => section.name === "where")!;
    expect(where.blocks.map((block) => (block.kind === "row" ? `${block.label.k}:${block.chip.k}` : block.kind))).toEqual([
      "c4.where.profile.label:c4.chip.both",
      "c4.where.journal.label:c4.chip.both",
      "c4.where.oracle.label:c4.chip.device",
      "c4.where.chat.label:c4.chip.both",
      "c4.where.ai.label:c4.chip.server",
      "c4.where.numerology.label:c4.chip.device",
      "c4.where.notebook.label:c4.tag.soon",
      "c4.where.backup.label:c4.tag.pending",
    ]);
    const lines = whoReadsModelLines(model).map((line) => line.k);
    expect(lines.indexOf("c4.delete.backup.body") - 1).toBe(lines.lastIndexOf("c4.tag.pending"));
  });
});
