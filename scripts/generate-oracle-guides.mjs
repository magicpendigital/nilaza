// Generates supabase/functions/_shared/oracle-guides.generated.ts: the guides Oracle may suggest.
// The slug list comes from the persona data, so a new persona cannot be forgotten; --check fails on drift.
// Guides hidden by roster v4 (persona-roster-v4-classics.json hiddenGuides) stay active as personas but are not offered.
// The same step writes the display names (one source of names for the Oracle prompt and the output check): the name
// shown in the app is classics.guides[id].name when present, otherwise the persona name.
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const check = process.argv.includes("--check");
const dataDir = path.join(root, "packages", "content", "data");
const targetPath = path.join(root, "supabase", "functions", "_shared", "oracle-guides.generated.ts");
const read = (name) => JSON.parse(fs.readFileSync(path.join(dataDir, name), "utf8"));

const classics = read("persona-roster-v4-classics.json");
const hiddenSlugs = new Set(classics.hiddenGuides.map((entry) => entry.slug));
const personas = ["personas-archetypes.json", "personas-books.json", "personas-figures.json"].flatMap((name) => read(name));
const visible = personas.filter((persona) => persona.status === "active" && !hiddenSlugs.has(persona.slug));
const slugs = visible.map((persona) => persona.slug);
const reasons = read("oracle-guide-reasons.json").reasons;

const missing = slugs.filter((slug) => !reasons[slug]);
const extra = Object.keys(reasons).filter((slug) => !slugs.includes(slug));
if (missing.length || extra.length || new Set(slugs).size !== slugs.length) {
  throw new Error(`oracle-guide-reasons.json must match the active, not hidden personas exactly. Missing: [${missing.join(", ")}]. Unknown: [${extra.join(", ")}].`);
}

const guides = Object.fromEntries(slugs.map((slug) => [slug, reasons[slug]]));
const displayName = (persona) => {
  const shown = classics.guides?.[persona.id]?.name ?? persona.name;
  if (!shown?.vi || !shown?.en) throw new Error(`Guide ${persona.slug} has no display name in both languages.`);
  return { vi: shown.vi, en: shown.en };
};
const names = Object.fromEntries(visible.map((persona) => [persona.slug, displayName(persona)]));
// Longer persona names that differ from the display name: still recognised when the model writes them.
const aliases = Object.fromEntries(visible
  .map((persona) => [persona.slug, [...new Set([persona.name.vi, persona.name.en])].filter((alias) => alias !== names[persona.slug].vi && alias !== names[persona.slug].en)])
  .filter(([, list]) => list.length));
// Hidden guides keep their old persona names (never offered, never to be named): only full names, short ones would collide with ordinary words.
const hiddenNames = Object.fromEntries(classics.hiddenGuides.map((entry) => {
  const persona = personas.find((item) => item.slug === entry.slug);
  if (!persona) throw new Error(`Hidden guide ${entry.slug} has no persona.`);
  return [entry.slug, [...new Set([persona.name.vi, persona.name.en])]];
}));
const exported = (name, type, value) => `export const ${name}: ${type} = ${JSON.stringify(value, null, 2)};\n`;
const output = [
  "// Generated from packages/content/data/personas-*.json, persona-roster-v4-classics.json (display names, hidden guides) and oracle-guide-reasons.json. Do not edit by hand.\n",
  "// Regenerate with: npm run oracle:guides:generate (verify with oracle:guides:check, also run by validate:data).\n",
  exported("ORACLE_GUIDES", "Record<string, string>", guides),
  "/** Name shown in the app, per language: the one source for the Oracle prompt and the output check. */\n",
  exported("ORACLE_GUIDE_NAMES", "Record<string, { vi: string; en: string }>", names),
  "/** Other full names a visible guide is known by (the long persona name). */\n",
  exported("ORACLE_GUIDE_ALIASES", "Record<string, string[]>", aliases),
  "/** Full names of the guides roster v4 hides: Oracle must never name them. */\n",
  exported("ORACLE_HIDDEN_GUIDE_NAMES", "Record<string, string[]>", hiddenNames)
].join("");

const current = fs.existsSync(targetPath) ? fs.readFileSync(targetPath, "utf8").replace(/\r\n/g, "\n") : "";
if (check) {
  if (current !== output) throw new Error("Oracle guide list is stale. Run npm run oracle:guides:generate.");
  console.log("Oracle guide list matches the persona data.");
} else {
  fs.writeFileSync(targetPath, output, "utf8");
  console.log(`Generated ${path.relative(root, targetPath)} (${slugs.length} guides).`);
}
