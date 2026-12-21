// One source of guide names for Oracle: the names the app shows (ORACLE_GUIDE_NAMES, generated from the persona
// data and the roster v4 file) drive both the list sent to the model and the check of what the model wrote.
// The check only reports slugs and content-free facts; it never returns the reply text.
import {
  ORACLE_GUIDES, ORACLE_GUIDE_ALIASES, ORACLE_GUIDE_NAMES, ORACLE_HIDDEN_GUIDE_NAMES
} from "./oracle-guides.generated.ts";

export type GuideLocale = "vi" | "en";

/** The name the app shows for a visible guide, in the user's language. */
export function oracleGuideName(slug: string, locale: GuideLocale): string {
  const names = ORACLE_GUIDE_NAMES[slug];
  return names ? names[locale] : slug;
}

const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// A name counts only as a whole word, so "Noa" does not match inside another word.
const wholeWord = (names: string[]) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${names.map(escape).join("|")})(?![\\p{L}\\p{N}])`, "iu");

const visibleMatchers = Object.keys(ORACLE_GUIDES).map(slug => {
  const names = ORACLE_GUIDE_NAMES[slug];
  const all = [...new Set([names.vi, names.en, ...(ORACLE_GUIDE_ALIASES[slug] ?? [])])];
  // Longest first so "I Ching Guide" is read as one name, not "I Ching" plus a stray word.
  return { slug, names: all, matcher: wholeWord([...all].sort((a, b) => b.length - a.length)) };
});
const hiddenNames = Object.values(ORACLE_HIDDEN_GUIDE_NAMES).flat();
const hiddenMatcher = hiddenNames.length ? wholeWord([...hiddenNames].sort((a, b) => b.length - a.length)) : undefined;
const everyKnownName = [...visibleMatchers.flatMap(entry => entry.names), ...hiddenNames].sort((a, b) => b.length - a.length);
const knownNamesMatcher = new RegExp(`(?<![\\p{L}\\p{N}])(?:${everyKnownName.map(escape).join("|")})(?![\\p{L}\\p{N}])`, "giu");

/** Visible guides named in the text, in order of the guide list. */
export function guidesNamedIn(text: string): string[] {
  return visibleMatchers.filter(entry => entry.matcher.test(text)).map(entry => entry.slug);
}

/** True when the text names a guide that roster v4 hides (full old names only: short ones collide with ordinary words). */
export function hiddenGuideNamedIn(text: string): boolean {
  return hiddenMatcher ? hiddenMatcher.test(text) : false;
}

// Words that follow "người dẫn" / "guide" without being a guide's name.
const NOT_A_GUIDE_NAME = new Set([
  "nilaza", "oracle", "ai", "tarot", "hội", "council", "chiêm", "nhật", "journal", "bản", "soi", "của", "mình", "bạn",
  "phù", "nào", "này", "khác", "riêng", "cho", "để", "hợp", "ở", "trong", "the", "your", "for", "that", "who", "which", "app"
]);
const GUIDE_CUE = /(?:người dẫn|guide)\s+(?:(?:tên|là|named|called)\s+)?([\p{L}][\p{L}'’-]*)/giu;

/**
 * True when the text introduces a capitalised name after "người dẫn" / "guide" that is not on the guide list,
 * for example "người dẫn Mira". Known names are removed first so "người dẫn Lão Tử" is not read as unknown.
 */
export function unknownGuideNamedIn(text: string): boolean {
  const rest = text.replace(knownNamesMatcher, " ");
  for (const match of rest.matchAll(GUIDE_CUE)) {
    const word = match[1];
    const first = word[0];
    if (first !== first.toUpperCase() || first === first.toLowerCase()) continue;
    if (!NOT_A_GUIDE_NAME.has(word.toLowerCase())) return true;
  }
  return false;
}
