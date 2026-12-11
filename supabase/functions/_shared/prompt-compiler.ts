// Shared prompt compiler (lô 0 of the prompt architecture, 11/12/2026).
// One place turns labelled layers into the system prompt string, so persona chat today and the Council and the
// Admin "assembled prompt" viewer later build the text the same way. This lot changes no wording and no order.

export type PromptLine = string | undefined | null | false;

/** One labelled layer: an optional header line (for example "[Output Contract]") then its lines. */
export type PromptSection = {
  /** A stable id for traces and the Admin viewer, never sent to the model. */
  id: string;
  header?: string;
  lines: readonly PromptLine[];
};

/** Keeps only non-empty lines, joined by a newline. A blank spacer line is dropped, exactly as before the refactor. */
export function compactLines(lines: readonly PromptLine[]): string {
  return lines.filter((line): line is string => Boolean(line && line.trim())).join("\n");
}

/** The text sent to the model for these sections, in the order given. */
export function compilePromptSections(sections: readonly PromptSection[]): string {
  return compactLines(sections.flatMap((section) => [section.header, ...section.lines]));
}

/** The same sections, one entry per section, for traces (never the model input itself). */
export function describePromptSections(sections: readonly PromptSection[]): Array<{ id: string; header?: string; text: string; chars: number }> {
  return sections.map((section) => {
    const text = compactLines([section.header, ...section.lines]);
    return { id: section.id, ...(section.header ? { header: section.header } : {}), text, chars: text.length };
  });
}
