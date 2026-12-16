/**
 * Flexible card: the one place for its numbers (Owner-approved direction 03/12/2026, boards lo0-Flex-Rules v2).
 * Numbers only: no React, no feature data. The design system artifact and the web copy are checked against this file.
 * Thresholds marked "proposal" come from the board and are fixed after the phone test (see docs/proposals/FLEX_CARD_COMPONENT_PROPOSAL_2026-12-14.vi.md).
 */

/** The five card kinds, plus the invitation card shown when required data is missing. */
export type CardKind = "vertical" | "horizontal" | "compact" | "data" | "expanded" | "invite";

/** Card width in dp for the kinds the board measured. "compact" lives in a vertical list and takes the list width; "invite" is not measured on the board yet. */
export const CARD_WIDTH = {
  vertical: 144,
  horizontal: 280,
  data: 200,
  expanded: 280
} as const;

/** Picture frames, width / height. A landscape picture sits on top of a vertical card in 3:2; a portrait picture sits left of a horizontal card in 2:3. Always whole picture, never cropped (rule A1). */
export const FRAME_RATIO = {
  vertical: 3 / 2,
  horizontal: 2 / 3
} as const;

/** Picture frame in dp for a given card kind. Computed from the fixed card width, never from a percent width (aspectRatio on a percent-width Image rendered about 600 high on the phone, 13/12/2026). */
export const VERTICAL_FRAME = { width: CARD_WIDTH.vertical, height: CARD_WIDTH.vertical / FRAME_RATIO.vertical } as const;
/** Portrait picture shown whole at about 138 x 207 inside the 280 card. */
export const HORIZONTAL_FRAME = { width: 138, height: 138 / FRAME_RATIO.horizontal } as const;
/** Square or icon picture on the compact card. */
export const COMPACT_IMAGE_SIZE = 48;

/** Every rail has one shared height of at least this many dp at font 100%. */
export const RAIL_MIN_HEIGHT = 208;
/** The next card peeks out from the right edge by this many dp on a 360 dp phone. */
export const RAIL_PEEK = 28;

/** Layout thresholds (proposal). Width divided by height of the stored picture size. */
export const RATIO_LANDSCAPE_MIN = 1.2;
export const RATIO_PORTRAIT_MAX = 0.85;
/** A description longer than this many characters, or content with two or more parts, uses the expanded card. */
export const EXPANDED_TEXT_MIN_CHARS = 90;
export const EXPANDED_PARTS_MIN = 2;
