import classics from "../../../packages/content/data/persona-roster-v4-classics.json" with { type: "json" };
import councilConfig from "../../../packages/agent-config/ai-council.json" with { type: "json" };
import { councilMembers, guideFitOptions } from "./guide-fit.ts";
import { HIDDEN_GUIDE_SLUGS, isHiddenGuideSlug, replaceHiddenSlugs, replacementSlug } from "./guide-replacements.ts";

function equal(a: unknown, b: unknown) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`mismatch: ${JSON.stringify(a)} != ${JSON.stringify(b)}`); }
function assert(value: unknown, reason: string) { if (!value) throw new Error(reason); }

type Hidden = { slug: string; replacedBy: { slug: string } };
const table = (classics as { hiddenGuides: Hidden[] }).hiddenGuides;

Deno.test("every hidden guide maps to its replacement from the roster v4 table", () => {
  equal(HIDDEN_GUIDE_SLUGS.length, 6);
  for (const entry of table) {
    assert(isHiddenGuideSlug(entry.slug), `${entry.slug} should be hidden`);
    equal(replacementSlug(entry.slug), entry.replacedBy.slug);
    assert(!isHiddenGuideSlug(entry.replacedBy.slug), `${entry.replacedBy.slug} must stay visible`);
  }
  equal(replacementSlug("aristotle"), "aristotle");
  equal(isHiddenGuideSlug(42), false);
});

Deno.test("replaceHiddenSlugs maps and removes duplicates, keeping the first position", () => {
  equal(replaceHiddenSlugs(["communication-mentor", "laozi", "the-love-oracle", "harmony-guide"]), ["the-love-oracle", "laozi"]);
});

Deno.test("Council templates and defaults name no hidden guide and repeat no guide", () => {
  const config = councilConfig as unknown as {
    defaultPersonaSlugs: string[]; fallbackPersonaSlugs: string[];
    councilTemplates: Array<{ id: string; roster: Array<{ personaSlug: string }> }>;
  };
  const lists = [config.defaultPersonaSlugs, config.fallbackPersonaSlugs, ...config.councilTemplates.map(template => template.roster.map(member => member.personaSlug))];
  for (const list of lists) {
    assert(list.every(slug => !isHiddenGuideSlug(slug)), `hidden guide in ${JSON.stringify(list)}`);
    equal(new Set(list).size, list.length);
  }
});

Deno.test("guide-fit treats an old slug as its replacement and Council members never include an old guide", () => {
  const options = guideFitOptions(
    { guide_fit_ok: true, guide_fit_candidates: ["communication-mentor", "the-clear-strategist", "the-shadow-mirror"], guide_fit_council: false },
    "the-shadow-mirror"
  );
  equal(options, { candidates: ["the-love-oracle", "the-clear-strategist"], current: "the-mystic", council: false });
  for (const template of ["love_confusion", "career_fog", "overthinking", "big_decision"]) {
    for (const current of [null, "stoic-journal", "calm-living-mentor"]) {
      const members = councilMembers(template, current);
      assert(members.every(slug => !isHiddenGuideSlug(slug)), `${template}/${current}: ${members.join(",")}`);
      equal(new Set(members).size, members.length);
    }
  }
});
