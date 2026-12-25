// 2026-12-25 (board numfix-Main): display helpers of the report. The text itself is never changed.
import type { ReportSectionId } from "./aiPayload";

const longParagraph = 280;

/** The model often answers with one block: a long one is shown two sentences at a time. */
export function readingParagraphs(body: string): string[] {
  return body.split(/\n+/).map((line) => line.trim()).filter(Boolean).flatMap((paragraph) => {
    if (paragraph.length <= longParagraph) return [paragraph];
    // A sentence ends with its mark followed by a space, so "1.5" stays whole. No lookbehind (Hermes).
    const pieces = paragraph.split(/([.!?…]+["»”’)]*)\s+/);
    const sentences: string[] = [];
    for (let i = 0; i < pieces.length; i += 2) {
      const sentence = `${pieces[i]}${pieces[i + 1] ?? ""}`.trim();
      if (sentence) sentences.push(sentence);
    }
    if (sentences.length < 3) return [paragraph];
    const groups: string[] = [];
    for (let i = 0; i < sentences.length; i += 2) groups.push(sentences.slice(i, i + 2).join(" "));
    return groups;
  });
}

/** The part being read: the last one whose top is at or above the reading line. */
export function sectionAt(tops: { id: ReportSectionId; top: number }[], line: number): ReportSectionId | null {
  let found: ReportSectionId | null = null;
  for (const part of tops) if (part.top <= line) found = part.id;
  return found ?? tops[0]?.id ?? null;
}
