// Oracle output check: one function used twice.
//  - strict, inside the router (acceptOutput): any problem returns a content-free code, so the router tries the
//    fallback model once ("output_check:<code>" in the attempt log).
//  - lenient, in the handler after the router, for the last candidate (the router does not check it): the same
//    problems that make the answer wrong (script, hidden or unknown guide) still reject it, but a card that
//    disagrees with the guide named in the reply is repaired instead of failing the turn.
// Codes never contain the model text.
import { outputScriptViolation } from "./output-script-guard.ts";
import { guidesNamedIn, hiddenGuideNamedIn, unknownGuideNamedIn } from "./oracle-guide-names.ts";
import { parseOracleToolOutput, type OracleLocale, type OracleToolOutput } from "./oracle-tools.ts";

export type OracleOutputMode = "strict" | "repair";

export function resolveOracleOutput(text: string, locale: OracleLocale, mode: OracleOutputMode): { output?: OracleToolOutput; reason?: string } {
  // 1. Script: checked on the raw text, tool parameters included.
  const script = outputScriptViolation(text, locale);
  if (script) return { reason: script };
  // 2. Shape and allowlisted tools.
  const parsed = parseOracleToolOutput(text);
  if (!parsed.output) return { reason: parsed.reason };
  const output = { reply: parsed.output.reply, tools: parsed.output.tools.map(tool => ({ ...tool })) };
  // 3. Guide names in the reply.
  if (hiddenGuideNamedIn(output.reply)) return { reason: "guide_hidden" };
  if (unknownGuideNamedIn(output.reply)) return { reason: "guide_unknown" };
  const named = guidesNamedIn(output.reply);
  const card = output.tools.find(tool => tool.tool === "ask_guide");
  if (!card) return { output };
  if (!card.guide) {
    // A guide card without a guide takes the one guide the reply names, so the card opens the guide the text speaks about.
    if (named.length === 1) card.guide = named[0];
    return { output };
  }
  const others = named.filter(slug => slug !== card.guide);
  if (!others.length) return { output };
  if (mode === "strict") return { reason: "guide_mismatch" };
  if (named.includes(card.guide)) return { output };
  if (named.length === 1) { card.guide = named[0]; return { output }; }
  output.tools = output.tools.filter(tool => tool.tool !== "ask_guide");
  return { output };
}
