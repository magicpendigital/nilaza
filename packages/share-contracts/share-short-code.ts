/**
 * Short share codes for Tarot links (shortlink option A, Owner 29/11/2026): /c/<code> for a card of the day, /r/<code>
 * for a reading. The website imports this file too, so app and page read the same list.
 *
 * Code: per card, two base-36 characters for its place in SHARE_CARD_ORDER and one character for orientation
 * (0 upright, 1 reversed); then "m" when the sharer included the meaning and "q" when the link sits in the QR on the image.
 * Example: the Fool reversed with its meaning is "001m".
 *
 * The code holds only public card positions and two yes/no flags. It says nothing about the sender.
 */

/**
 * Fixed card order. APPEND ONLY: a link already sent must keep pointing at the same card, so never reorder or remove an
 * entry. A test pins this order and checks it against packages/content/data/tarot-cards.json.
 */
export const SHARE_CARD_ORDER: readonly string[] = [
  "major-00-fool", "major-01-magician", "major-02-high-priestess", "major-03-empress", "major-04-emperor",
  "major-05-hierophant", "major-06-lovers", "major-07-chariot", "major-08-strength", "major-09-hermit", "major-10-wheel",
  "major-11-justice", "major-12-hanged-man", "major-13-death", "major-14-temperance", "major-15-devil", "major-16-tower",
  "major-17-star", "major-18-moon", "major-19-sun", "major-20-judgement", "major-21-world", "minor-wands-ace",
  "minor-wands-two", "minor-wands-three", "minor-wands-four", "minor-wands-five", "minor-wands-six", "minor-wands-seven",
  "minor-wands-eight", "minor-wands-nine", "minor-wands-ten", "minor-wands-page", "minor-wands-knight",
  "minor-wands-queen", "minor-wands-king", "minor-cups-ace", "minor-cups-two", "minor-cups-three", "minor-cups-four",
  "minor-cups-five", "minor-cups-six", "minor-cups-seven", "minor-cups-eight", "minor-cups-nine", "minor-cups-ten",
  "minor-cups-page", "minor-cups-knight", "minor-cups-queen", "minor-cups-king", "minor-swords-ace", "minor-swords-two",
  "minor-swords-three", "minor-swords-four", "minor-swords-five", "minor-swords-six", "minor-swords-seven",
  "minor-swords-eight", "minor-swords-nine", "minor-swords-ten", "minor-swords-page", "minor-swords-knight",
  "minor-swords-queen", "minor-swords-king", "minor-pentacles-ace", "minor-pentacles-two", "minor-pentacles-three",
  "minor-pentacles-four", "minor-pentacles-five", "minor-pentacles-six", "minor-pentacles-seven", "minor-pentacles-eight",
  "minor-pentacles-nine", "minor-pentacles-ten", "minor-pentacles-page", "minor-pentacles-knight", "minor-pentacles-queen",
  "minor-pentacles-king"
];

/** The largest spread in the app has four cards. */
const MAX_CODE_CARDS = 4;
const codePattern = /^(?:[0-9a-z]{2}[01]){1,4}m?q?$/;

export type ShareCodeCard = { id: string; reversed: boolean };
export type ShareCode = { cards: ShareCodeCard[]; withMeaning: boolean; fromQr: boolean };

/** Code for up to four cards, or null when a card is not in the fixed list (the caller then keeps the long link). */
export function encodeShareCode(cards: readonly ShareCodeCard[], flags: { withMeaning?: boolean; fromQr?: boolean } = {}): string | null {
  const picked = cards.slice(0, MAX_CODE_CARDS);
  if (!picked.length) return null;
  let code = "";
  for (const card of picked) {
    const index = SHARE_CARD_ORDER.indexOf(card.id);
    if (index < 0) return null;
    code += index.toString(36).padStart(2, "0") + (card.reversed ? "1" : "0");
  }
  return `${code}${flags.withMeaning ? "m" : ""}${flags.fromQr ? "q" : ""}`;
}

/** Strict reading of a code: anything malformed, out of the list or repeated gives null, and the page shows its plain state. */
export function decodeShareCode(code: string): ShareCode | null {
  if (typeof code !== "string" || !codePattern.test(code)) return null;
  let body = code;
  const fromQr = body.endsWith("q");
  if (fromQr) body = body.slice(0, -1);
  const withMeaning = body.endsWith("m");
  if (withMeaning) body = body.slice(0, -1);
  const cards: ShareCodeCard[] = [];
  for (let offset = 0; offset < body.length; offset += 3) {
    const index = parseInt(body.slice(offset, offset + 2), 36);
    const id = SHARE_CARD_ORDER[index];
    if (!id || cards.some((card) => card.id === id)) return null;
    cards.push({ id, reversed: body[offset + 2] === "1" });
  }
  return { cards, withMeaning, fromQr };
}
