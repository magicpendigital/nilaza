/**
 * Flexible card: the one place for its numbers (Owner-approved direction 03/12/2026, boards lo0-Flex-Rules v2).
 * Numbers only: no React, no feature data. The design system artifact and the web copy are checked against this file.
 * Thresholds marked "proposal" come from the board and are fixed after the phone test (see docs/proposals/FLEX_CARD_COMPONENT_PROPOSAL_2026-12-14.vi.md).
 */

/** The five card kinds, plus the invitation card shown when required data is missing. */
export type CardKind = "vertical" | "horizontal" | "compact" | "data" | "expanded" | "invite";

/** Card width in dp for the kinds the board measured. "compact" lives in a vertical list and takes the list width, or COMPACT_PAIR_WIDTH inside a rail. "invite" has its own INVITE_CARD_WIDTH. */
export const CARD_WIDTH = {
  vertical: 144,
  horizontal: 280,
  data: 200,
  expanded: 280
} as const;
/** Width of the invitation card, measured on board flex0-Invite (17/12/2026). Kept apart from CARD_WIDTH, whose four measured kinds are locked by a test. */
export const INVITE_CARD_WIDTH = 280;

/** Picture frames, width / height. A landscape picture sits on top of a vertical card in 3:2; a portrait picture sits left of a horizontal card in 2:3. Always whole picture, never cropped (rule A1). */
export const FRAME_RATIO = {
  vertical: 3 / 2,
  horizontal: 2 / 3
} as const;

/** Picture frame in dp for a given card kind. Computed from the fixed card width, never from a percent width (aspectRatio on a percent-width Image rendered about 600 high on the phone, 13/12/2026). */
export const VERTICAL_FRAME = { width: CARD_WIDTH.vertical, height: CARD_WIDTH.vertical / FRAME_RATIO.vertical } as const;
/** Portrait picture shown whole at about 138 x 207 inside the 280 card. */
export const HORIZONTAL_FRAME = { width: 138, height: 138 / FRAME_RATIO.horizontal } as const;
/** Same card at large text (font scale from LARGE_FONT_SCALE): the picture shrinks to 96 x 144 so the text column gets wider (Owner 17/12/2026, proposal B on board flex0-Zodiac). */
export const HORIZONTAL_FRAME_LARGE = { width: 96, height: 96 / FRAME_RATIO.horizontal } as const;
/** Square or icon picture on the compact card. */
export const COMPACT_IMAGE_SIZE = 48;
/** Two compact cards stack in one rail column of this width, icon 32 (board flex0-Rail, 17/12/2026). A lone compact card keeps the same width. */
export const COMPACT_PAIR_WIDTH = 174;
export const COMPACT_ICON_SIZE = 32;
/** Gap between cards in a rail and between the two stacked compact cards. */
export const RAIL_GAP = 12;
/** Fade at the right edge of a rail while more cards remain to the right: tells people there is more when the peek is 0 (a 360 dp phone). */
export const RAIL_FADE_WIDTH = 36;
/** From this system font scale the horizontal card uses the large frame and the invite card drops its explanatory sentence (board flex0-Zodiac and flex0-Invite, "chữ 150%"). A proposal, to be confirmed on a phone. */
export const LARGE_FONT_SCALE = 1.3;
/** Smallest tap target of any button on a card, in dp. */
export const CARD_MIN_TOUCH = 48;
/** Lines of text kept on the horizontal card: title 3, description 4 (board flex0-Zodiac). */
export const HORIZONTAL_TITLE_LINES = 3;
export const HORIZONTAL_BODY_LINES = 4;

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
