// Lô 0 (11/12/2026): locks the exact bytes of the persona-chat system prompt assembled from the code defaults
// (no database), for every persona in the repo, in vi and en, in both output styles. The shared compiler refactor
// must keep every hash unchanged. A deliberate prompt change (a later lot) updates persona-prompt-golden.json in
// the same PR, with the reason in the PR text.
import { assemblePersonaPromptStack } from "./persona-prompt-assembler.ts";
import books from "../../../packages/content/data/personas-books.json" with { type: "json" };
import figures from "../../../packages/content/data/personas-figures.json" with { type: "json" };
import archetypes from "../../../packages/content/data/personas-archetypes.json" with { type: "json" };
import golden from "./persona-prompt-golden.json" with { type: "json" };

const ALL_PERSONAS = [...books, ...figures, ...archetypes] as Array<Record<string, unknown> & { id: string; slug: string }>;

async function sha256(text: string) {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function currentHashes() {
  const result: Record<string, string> = {};
  for (const persona of ALL_PERSONAS) {
    for (const language of ["vi", "en"]) {
      for (const outputStyle of ["concise", "knowledge"] as const) {
        const stack = await assemblePersonaPromptStack({ language, persona: persona as never, outputStyle });
        result[`${persona.id}|${language}|${outputStyle}`] = await sha256(stack.assembledSystemPrompt);
      }
    }
  }
  return result;
}

Deno.test("golden: the persona-chat system prompt is byte-identical for every persona, language and style", async () => {
  const now = await currentHashes();
  const expected = golden as Record<string, string>;
  const keys = Object.keys(now);
  if (Deno.env.get("WRITE_GOLDEN") === "1") {
    await Deno.writeTextFile(new URL("./persona-prompt-golden.json", import.meta.url), JSON.stringify(now, null, 2) + "\n");
    return;
  }
  const missing = keys.filter((key) => !(key in expected));
  const extra = Object.keys(expected).filter((key) => !(key in now));
  const changed = keys.filter((key) => key in expected && expected[key] !== now[key]);
  if (missing.length || extra.length || changed.length) {
    throw new Error(`prompt bytes changed: changed=${JSON.stringify(changed)} missing=${JSON.stringify(missing)} extra=${JSON.stringify(extra)}`);
  }
  if (keys.length < 40) throw new Error(`expected at least 40 golden cases, got ${keys.length}`);
});
