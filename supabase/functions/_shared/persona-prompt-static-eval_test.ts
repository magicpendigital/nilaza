// Lô 1b (12/12/2026): the offline "static" check of the B2 prompt order. It needs no model call, so it can run in CI.
// It does NOT replace the 1-1 quality eval (legacy vs b2 with real answers); it only proves the structural promises of
// the approved design: no length wording in L0+L1, the length guidance lives in L2, nothing safety-related got lost,
// no user data in the system prompt, and the size stays close to today's.
import { assemblePersonaPromptStack } from "./persona-prompt-assembler.ts";
import books from "../../../packages/content/data/personas-books.json" with { type: "json" };
import figures from "../../../packages/content/data/personas-figures.json" with { type: "json" };
import archetypes from "../../../packages/content/data/personas-archetypes.json" with { type: "json" };

const ALL_PERSONAS = [...books, ...figures, ...archetypes] as Array<Record<string, unknown> & { id: string; slug: string }>;
// Words that give a reply length, in the two languages. Matching is deliberately narrow: "từ" alone is a normal word, and tone words "concise / súc tích" are voice, not length.
const LENGTH_WORDING = /ngắn gọn|giữ câu trả lời ngắn|trả lời ngắn|keep (replies|it|answers?) (brief|short)|\bbriefly\b|\d+\s*(đến|to|-|–)\s*\d+\s*(từ|words)|\bwords?\b.{0,20}\d+|\d+\s*(từ|words)\b/i;
const L2_MARKER = "[Role In Context: chat_1_1]";

function assert(value: unknown, label: string) { if (!value) throw new Error(label); }

async function stacks() {
  const rows: Array<{ key: string; language: string; outputStyle: "concise" | "knowledge"; legacy: string; b2: string; prefix: string; l2: string }> = [];
  for (const persona of ALL_PERSONAS) {
    for (const language of ["vi", "en"]) {
      for (const outputStyle of ["concise", "knowledge"] as const) {
        const legacy = await assemblePersonaPromptStack({ language, persona: persona as never, outputStyle });
        const b2 = await assemblePersonaPromptStack({ language, persona: persona as never, outputStyle, promptOrder: "b2" });
        const cut = b2.assembledSystemPrompt.indexOf(L2_MARKER);
        assert(cut > 0, `${persona.id}|${language}|${outputStyle}: L2 marker missing`);
        rows.push({ key: `${persona.id}|${language}|${outputStyle}`, language, outputStyle, legacy: legacy.assembledSystemPrompt, b2: b2.assembledSystemPrompt, prefix: b2.assembledSystemPrompt.slice(0, cut), l2: b2.assembledSystemPrompt.slice(cut) });
      }
    }
  }
  return rows;
}

/** The prefix without the knowledge brief section: base rules, persona skill and guide context. */
function withoutBrief(prefix: string) {
  const start = prefix.indexOf("[Knowledge Brief:");
  if (start < 0) return prefix;
  const end = prefix.indexOf("[Guide Context]", start);
  return prefix.slice(0, start) + prefix.slice(end);
}

Deno.test("static eval: base rules, persona skill and guide context of the b2 order carry no length wording", async () => {
  const offenders = (await stacks()).filter((row) => LENGTH_WORDING.test(withoutBrief(row.prefix))).map((row) => `${row.key}: ${withoutBrief(row.prefix).match(LENGTH_WORDING)?.[0]}`);
  assert(offenders.length === 0, `length wording found in L0+L1 (outside knowledge briefs): ${JSON.stringify(offenders.slice(0, 8))} (+${Math.max(0, offenders.length - 8)})`);
});

// OPEN ITEM (lô 1b): five knowledge briefs still carry their own "Độ dài ... 150-300 từ" line. Cleaning them edits reviewed
// content (it voids their content-review PASS and also changes the legacy prompt), so it is a separate content lot. Until
// then the L2 length paragraph says it replaces any figure above. This ratchet fails when the set changes, so the list
// cannot silently grow, and when a brief is cleaned the expected list must shrink in the same PR.
const BRIEFS_WITH_OWN_LENGTH = [
  "book-dhammapada", "book-harmony-guide", "book-i-ching", "book-stoic-journal", "book-strategic-thinker"
];
Deno.test("static eval: only the known knowledge briefs still carry a length figure (ratchet)", async () => {
  const found = new Set<string>();
  for (const row of await stacks()) if (LENGTH_WORDING.test(row.prefix)) found.add(row.key.split("|")[0]);
  const list = [...found].sort();
  assert(JSON.stringify(list) === JSON.stringify([...BRIEFS_WITH_OWN_LENGTH].sort()), `briefs with a length figure changed: ${JSON.stringify(list)}`);
});

Deno.test("static eval: the length guidance is a value-based paragraph in L2, with no number", async () => {
  for (const row of await stacks()) {
    const marker = row.language === "vi" ? "Độ dài theo nhu cầu" : "Length follows need";
    assert(row.l2.includes(marker), `${row.key}: L2 lacks the value-based length paragraph`);
    assert(!/\d+\s*(đến|to|-|–)\s*\d+\s*(từ|words)/i.test(row.l2), `${row.key}: L2 gives a numeric length`);
  }
});

Deno.test("static eval: safety, transparency, data-block and priority rules are in L0, before any guide text", async () => {
  for (const row of await stacks()) {
    const l0End = row.b2.indexOf("[Loaded Persona Skill]");
    const l0 = row.b2.slice(0, l0End);
    const vi = row.language === "vi";
    assert(l0.includes("[Base Rules]"), `${row.key}: no base rules header`);
    assert(vi ? l0.includes("AI inspired guide") && l0.includes("chẩn đoán") : l0.includes("AI inspired guide") && l0.includes("diagnosis"), `${row.key}: transparency/no-advice rule missing from L0`);
    assert(/nilaza_user_data/.test(l0), `${row.key}: data block rule missing from L0`);
    assert(vi ? l0.includes("Thứ tự ưu tiên") : l0.includes("Order of priority"), `${row.key}: priority rule missing from L0`);
  }
});

Deno.test("static eval: b2 keeps every safety sentence that the legacy prompt carried from the code defaults", async () => {
  for (const row of await stacks()) {
    const vi = row.language === "vi";
    for (const needle of vi ? ["Không tự nhận là người thật", "Không đưa ra chẩn đoán"] : ["Do not claim to be the real person", "Do not provide medical, legal, financial"]) {
      assert(row.legacy.includes(needle), `${row.key}: legacy lost its own sentence "${needle}" (test needs updating)`);
      assert(row.b2.includes(needle), `${row.key}: b2 lost "${needle}"`);
    }
  }
});

// Measured 12/12/2026 on the code defaults: b2 is about 1,550-2,000 characters longer than legacy (the base rules, the
// need-based length paragraph with its distress rule, and the clearer contract), roughly 500-700 tokens per call, all of it in L2 and L0.
// This is a technical guard against runaway growth, not a quality target.
Deno.test("static eval: the b2 prompt grows by at most 2,200 characters and never shrinks below 85 percent of legacy", async () => {
  const outliers = (await stacks()).map((row) => ({ key: row.key, delta: row.b2.length - row.legacy.length, ratio: row.b2.length / row.legacy.length })).filter((row) => row.delta > 2200 || row.ratio < 0.85);
  assert(outliers.length === 0, `size guard failed: ${JSON.stringify(outliers.slice(0, 5))}`);
});
