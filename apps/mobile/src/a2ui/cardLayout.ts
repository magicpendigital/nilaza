import { EXPANDED_PARTS_MIN, EXPANDED_TEXT_MIN_CHARS, RATIO_LANDSCAPE_MIN, RATIO_PORTRAIT_MAX, type CardKind } from "./cardSpec";

/** Stored picture size in pixels. It must come from data known before drawing (bundled asset size or saved width and height), never measured after the picture loads. */
export type CardImageSize = { width: number; height: number };

export type CardLayoutInput = {
  /** The picture, or null when the card has none (numerology, astrology and preference cards). */
  image: CardImageSize | null;
  /** Required data is missing (for example no birth date): the card invites the user to add it, with one button. */
  missingRequired?: boolean;
  /** Number of content parts; two or more means a long reading. */
  parts?: number;
  /** Length of the description in characters. */
  descriptionLength?: number;
};

const usable = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n) && n > 0;

/**
 * Pure choice of card kind, in the order of board lo0-Flex-Rules v2:
 * 1. required data missing -> invite;
 * 2. two or more parts, or a long description -> expanded;
 * 3. no picture -> data;
 * 4. picture: width / height >= 1.2 -> vertical, <= 0.85 -> horizontal, otherwise compact.
 * A picture whose size is not usable falls back to vertical: the 3:2 frame shows any picture whole, so nothing is cut.
 */
export function chooseCardLayout(input: CardLayoutInput): CardKind {
  if (input.missingRequired) return "invite";
  if ((input.parts ?? 1) >= EXPANDED_PARTS_MIN || (input.descriptionLength ?? 0) > EXPANDED_TEXT_MIN_CHARS) return "expanded";
  if (!input.image) return "data";
  const { width, height } = input.image;
  if (!usable(width) || !usable(height)) return "vertical";
  const ratio = width / height;
  if (ratio >= RATIO_LANDSCAPE_MIN) return "vertical";
  if (ratio <= RATIO_PORTRAIT_MAX) return "horizontal";
  return "compact";
}
