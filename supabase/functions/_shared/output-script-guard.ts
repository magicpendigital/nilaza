// Output script guard: a model reply for a Vietnamese or English user must be written in Latin letters.
// A stray Han, Kana, Hangul, Thai, Cyrillic or Arabic character is the typical sign of a model slipping into
// another language mid-sentence. The check returns a short, content-free rejection code ("script:han"), never
// the offending text, so the router can log it and try the fallback model.
//
// Allowed: Latin (including Vietnamese letters with marks), digits, punctuation, spaces, emoji and symbols
// (Unicode scripts Common and Inherited). Rejected: every other script, plus CJK and full-width punctuation,
// which Unicode files under Common but never appears in a Vietnamese or English reply.

export type OutputLocale = "vi" | "en";

const SCRIPTS: Array<[code: string, pattern: RegExp]> = [
  ["han", /\p{Script=Han}/u],
  ["kana", /[\p{Script=Hiragana}\p{Script=Katakana}]/u],
  ["hangul", /\p{Script=Hangul}/u],
  ["thai", /\p{Script=Thai}/u],
  ["cyrillic", /\p{Script=Cyrillic}/u],
  ["arabic", /\p{Script=Arabic}/u],
  ["greek", /\p{Script=Greek}/u],
  ["hebrew", /\p{Script=Hebrew}/u],
  ["devanagari", /\p{Script=Devanagari}/u],
  // CJK symbols and punctuation (U+3000 block) and full-width forms (U+FF00 block).
  ["cjk_punctuation", /[\u3000-\u303f\uff01-\uff60\uffe0-\uffee]/u]
];
const LATIN_OR_NEUTRAL = /^[\p{Script=Latin}\p{Script=Common}\p{Script=Inherited}]*$/u;

/**
 * Returns undefined when the text is acceptable, otherwise "script:<name>" (or "script:other").
 * Applies to "vi" and "en"; other locales are not checked.
 */
export function outputScriptViolation(text: string, locale: string): string | undefined {
  if (locale !== "vi" && locale !== "en") return undefined;
  for (const [code, pattern] of SCRIPTS) if (pattern.test(text)) return `script:${code}`;
  return LATIN_OR_NEUTRAL.test(text) ? undefined : "script:other";
}
