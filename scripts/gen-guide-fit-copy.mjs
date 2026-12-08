import fs from "node:fs";
const d = JSON.parse(fs.readFileSync("docs/design/guide-recommender/copy-drafts.json", "utf8"));
const lines = [
  "// GENERATED from docs/design/guide-recommender/copy-drafts.json (top-level vi/en of each item = latest text).",
  "// Do not edit by hand: change the JSON, then run `node scripts/gen-guide-fit-copy.mjs`. A Jest test fails when they drift.",
  "// Words here are the approved or still-under-review draft wording (see docs/content-reviews/guide-fit-gr1-copy-2026-12-08.json).",
  "export type GuideFitCopyId = " + d.items.map(i => JSON.stringify(i.id)).join(" | ") + ";",
  "export const guideFitCopy: Record<GuideFitCopyId, { vi: string; en: string }> = {"
];
for (const it of d.items) lines.push(`  ${JSON.stringify(it.id)}: { vi: ${JSON.stringify(it.vi)}, en: ${JSON.stringify(it.en)} },`);
lines.push("};", "");
fs.writeFileSync("apps/mobile/src/features/guideFit/copy.ts", lines.join("\n"));
console.log(d.items.length);
