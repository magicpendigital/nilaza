// Roster v4: six old guides are hidden from the app and replaced by newer ones. The single source of the pairs is
// packages/content/data/persona-roster-v4-classics.json (hiddenGuides); the mobile app and the Oracle list generator read the same file.
// The old personas keep status "active" (old chats still open), so the server must never offer or name them again:
// anything that carries an old slug is mapped here to its replacement.
import classics from "../../../packages/content/data/persona-roster-v4-classics.json" with { type: "json" };

type HiddenGuide = { id: string; slug: string; replacedBy: { id: string; slug: string; name: string } };
const hidden = (classics as { hiddenGuides: HiddenGuide[] }).hiddenGuides;
const replacementBySlug = new Map(hidden.map(entry => [entry.slug, entry.replacedBy.slug]));

export const HIDDEN_GUIDE_SLUGS: readonly string[] = hidden.map(entry => entry.slug);

export function isHiddenGuideSlug(slug: unknown): boolean {
  return typeof slug === "string" && replacementBySlug.has(slug);
}

/** The replacement slug of a hidden guide, or the slug itself when it is not hidden. */
export function replacementSlug(slug: string): string {
  return replacementBySlug.get(slug) ?? slug;
}

/** Maps every old slug to its replacement and removes duplicates, keeping the first position. */
export function replaceHiddenSlugs(slugs: readonly string[]): string[] {
  return [...new Set(slugs.map(slug => replacementBySlug.get(slug) ?? slug))];
}
