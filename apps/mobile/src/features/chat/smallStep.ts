// Display only (Owner 24/12/2026, option B): when a guide's reply already labels a small step («Một bước nhỏ: …»),
// that part is shown as its own block (Bản 4). The stored reply is never changed.

export type SmallStepParts = { before: string; step: string; after: string };

const LABEL = "Một bước nhỏ|Bước nhỏ|One small step|A small step|Small step";
// Lead (line start, bullet or end of a sentence), optional bold, label, short tail, then a required colon.
const PATTERN = new RegExp(
  `(^\\s*(?:(?:[-*•]|\\d+\\.)\\s+)?|[.!?…]["”»)]?\\s+)(\\*\\*)?(?:${LABEL})((?:[ ,][^:：.!?…*\\n]{0,30})?)(\\*\\*)?\\s*[:：](\\*\\*)?\\s*`,
  "iu"
);
// Tails that add nothing to the block title; any other tail («cho tối nay») stays in front of the step.
const FILLER_TAILS = new Set(["", "thôi", "nhé", "nếu bạn muốn", "tiếp theo", "if you like", "to try", "next"]);
const SENTENCE = /[^.!?…]+(?:[.!?…]+["”»)]*\s*|$)|[.!?…]+["”»)]*\s*/g;

const capitalize = (value: string) => value.charAt(0).toLocaleUpperCase("vi") + value.slice(1);

export function splitSmallStep(text: string): SmallStepParts | null {
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  for (let index = 0; index < lines.length; index += 1) {
    const match = PATTERN.exec(lines[index]);
    if (!match) continue;
    const [whole, lead, openBold, rawTail, closeBeforeColon, closeAfterColon] = match;
    let rest = lines[index].slice(match.index + whole.length).trim();
    // The whole sentence was bold: drop the closing mark that is left without its opener.
    if (openBold && !closeBeforeColon && !closeAfterColon) rest = rest.replace("**", "");

    // A closing question invites a reply, so it stays outside the block.
    const sentences = rest.match(SENTENCE) ?? [];
    const questions: string[] = [];
    while (sentences.length && /\?["”»)*]*\s*$/.test(sentences[sentences.length - 1])) {
      questions.unshift(sentences.pop() as string);
    }
    const body = sentences.join("").trim();
    if (!body) return null;

    const tail = rawTail.replace(/^[\s,]+/, "").trim();
    const step = FILLER_TAILS.has(tail.toLocaleLowerCase("vi")) ? capitalize(body) : `${capitalize(tail)}: ${body}`;
    const sentenceLead = /^[.!?…]/.test(lead) ? lead.trimEnd() : "";
    const prefix = sentenceLead ? lines[index].slice(0, match.index) + sentenceLead : "";
    const before = [...lines.slice(0, index), prefix].join("\n").trim();
    const after = [questions.join("").trim(), ...lines.slice(index + 1)].join("\n").trim();
    return { before, step, after };
  }
  return null;
}
