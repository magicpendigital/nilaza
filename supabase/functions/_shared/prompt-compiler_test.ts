import { compactLines, compilePromptSections, describePromptSections } from "./prompt-compiler.ts";

function assert(value: unknown, label: string) { if (!value) throw new Error(label); }

Deno.test("compiler: blank, whitespace-only and falsy lines are dropped; order is kept", () => {
  assert(compactLines(["a", "", "  ", undefined, null, false, "b"]) === "a\nb", "compact");
});

Deno.test("compiler: header then lines per section, sections in the given order", () => {
  const text = compilePromptSections([
    { id: "one", header: "[One]", lines: ["x", ""] },
    { id: "two", lines: ["y"] },
    { id: "three", header: "[Three]", lines: [false, "z"] }
  ]);
  assert(text === "[One]\nx\ny\n[Three]\nz", `unexpected text ${JSON.stringify(text)}`);
});

Deno.test("compiler: describe gives one entry per section with the same text the model gets", () => {
  const sections = [{ id: "a", header: "[A]", lines: ["1", ""] }, { id: "b", lines: ["2"] }];
  const parts = describePromptSections(sections);
  assert(parts.length === 2 && parts[0].id === "a" && parts[0].text === "[A]\n1" && parts[0].chars === 5 && parts[1].header === undefined, "parts");
  assert(parts.map((part) => part.text).join("\n") === compilePromptSections(sections), "parts join to the compiled prompt");
});
