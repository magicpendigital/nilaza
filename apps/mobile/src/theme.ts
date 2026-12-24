export const colors = {
  charcoal: "#151416",
  ink: "#2A2525",
  ivory: "#F7F1E6",
  gold: "#C9A45C",
  teal: "#0E5A5A",
  // Teal text and icons on dark surfaces (Owner 03/12/2026: one palette; was #9FD3CF in screen files).
  tealOnDark: "#9FD3CF",
  rose: "#C9828D",
  // Warm neutrals used across screens (Lot 1b 03/12/2026: named, same values as before, no visual change).
  textBody: "#E9E2D6",
  textMid: "#D8D0C4",
  textSoft: "#B8B0A4",
  // Secondary text on dark (05/12/2026 contrast fix: was #8F877C, 4.07:1 on raised cards; now 5.59:1).
  textFaint: "#A8A096",
  textDim: "#6E675F",
  cardDark: "#1F1C1E",
  crimson: "#C9282D",
  starYellow: "#F8D34A",
  tealDeep: "#102222",
  moon: "#A8A3A0",
  surface: "#151416",
  surfaceLowest: "#100E0C",
  surfaceLow: "#1D1B19",
  surfaceContainer: "#211F1D",
  surfaceHigh: "#2C2927",
  surfaceHighest: "#373432",
  onSurface: "#E7E1DE",
  onSurfaceVariant: "#CAC5CA",
  outline: "#938F94",
  outlineVariant: "#48464A",
  glass: "rgba(42, 37, 37, 0.72)",
  panel: "#211F22",
  panelSoft: "#2A2525",
  border: "rgba(247, 241, 230, 0.14)",
  muted: "rgba(247, 241, 230, 0.68)",
  // Role tokens added with the theme switch (05/12/2026). Same keys exist in lightColors below.
  // Text below 14px (7:1 target, Owner decision 05/12/2026).
  textSmall: "#B8B0A4",
  // Error and destructive TEXT (crimson stays for fills and icons).
  errorText: "#F08A8D",
  // Section labels in the brand gold.
  labelGold: "#C9A45C",
  // Links and teal-tinted text.
  link: "#9FD3CF",
  // Text on a teal fill; the same in both themes.
  onTeal: "#F7F1E6",
  // Text on a crimson fill; the same in both themes.
  onCrimson: "#F7F1E6",
  // Background of the selected option in a list.
  selection: "rgba(247, 241, 230, 0.12)",
  // Scrim behind sheets and dialogs.
  scrim: "rgba(0, 0, 0, 0.6)",
  // Tint behind the selected tab, avatars and other accent-washed areas.
  accentSoft: "rgba(201, 164, 92, 0.14)",
  // Thin separators inside cards.
  hairline: "rgba(247, 241, 230, 0.08)",
  // Track of a switch that is off.
  trackOff: "#3A3533",
  // Accent-tinted border of featured cards and outlined accent buttons.
  accentBorder: "rgba(201, 164, 92, 0.38)",
  // Placeholder text inside a filled (ivory-role) input.
  onFillMuted: "#655F59",
  // Well behind card art and illustrations; dark in both themes (cards always sit on dark).
  artWell: "#100E0C",
  // The person's own chat bubble and the text on it.
  bubbleUser: "#F7F1E6",
  onBubbleUser: "#151416",
  onBubbleUserAccent: "#0E5A5A",
  onBubbleUserMeta: "#2A2525",
  // Body text and accent icon on a filled (ivory-role) card.
  onFillBody: "#3A3530",
  onFillAccent: "#8A6A2E"
};

export type Palette = typeof colors;

/**
 * Light palette (Owner-approved design theme-switch-2026-12-05). Keys keep the names of the dark
 * palette and carry the same ROLE, not the same hue: "charcoal" is the page background, "ivory" the
 * primary text and the fill of the main button, "gold" the accent (teal on paper, because gold text
 * fails contrast on ivory), "rose" a quiet text tone (no rose text on paper). Only screens converted
 * to useTheme() read this palette; every other screen still imports "colors" above and stays dark.
 * No colour outside the approved contrast board is introduced here.
 */
export const lightColors: Palette = {
  charcoal: "#F7F1E6",
  ink: "#EEE4D2",
  ivory: "#151416",
  gold: "#0E5A5A",
  teal: "#0E5A5A",
  tealOnDark: "#0E5A5A",
  rose: "#55504C",
  textBody: "#151416",
  textMid: "#4A4648",
  textSoft: "#4A4648",
  textFaint: "#655F59",
  textDim: "#655F59",
  cardDark: "#FFFAF1",
  crimson: "#A81F24",
  starYellow: "#75531C",
  tealDeep: "#EEE4D2",
  moon: "#55504C",
  surface: "#F7F1E6",
  surfaceLowest: "#EEE4D2",
  surfaceLow: "#FFFAF1",
  surfaceContainer: "#FFFAF1",
  surfaceHigh: "#EEE4D2",
  surfaceHighest: "#EEE4D2",
  onSurface: "#151416",
  onSurfaceVariant: "#4A4648",
  outline: "#655F59",
  outlineVariant: "rgba(21, 19, 17, 0.14)",
  glass: "rgba(255, 250, 241, 0.9)",
  panel: "#FFFAF1",
  panelSoft: "#EEE4D2",
  border: "rgba(21, 19, 17, 0.14)",
  muted: "#4A4648",
  textSmall: "#55504C",
  errorText: "#A81F24",
  labelGold: "#75531C",
  link: "#0E5A5A",
  onTeal: "#F7F1E6",
  onCrimson: "#F7F1E6",
  selection: "rgba(21, 19, 17, 0.08)",
  scrim: "rgba(21, 19, 17, 0.5)",
  accentSoft: "rgba(14, 90, 90, 0.1)",
  hairline: "rgba(21, 19, 17, 0.1)",
  trackOff: "#655F59",
  accentBorder: "rgba(14, 90, 90, 0.4)",
  onFillMuted: "#B8B0A4",
  artWell: "#100E0C",
  bubbleUser: "#0E5A5A",
  onBubbleUser: "#F7F1E6",
  onBubbleUserAccent: "#F7F1E6",
  onBubbleUserMeta: "#F7F1E6",
  onFillBody: "#EEE4D2",
  onFillAccent: "#F7F1E6"
};

export type ThemeScheme = "light" | "dark";

const alphaCache = new Map<string, string>();

/**
 * A palette colour at the given opacity, for washes and soft borders. Takes a "#RRGGBB" token so the
 * tint follows the theme (ivory at 12% on dark becomes ink at 12% on paper); any other value is returned as is.
 */
export function alpha(color: string, opacity: number): string {
  const key = `${color}|${opacity}`;
  const cached = alphaCache.get(key);
  if (cached) return cached;
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(color);
  const value = match ? `rgba(${parseInt(match[1], 16)}, ${parseInt(match[2], 16)}, ${parseInt(match[3], 16)}, ${opacity})` : color;
  alphaCache.set(key, value);
  return value;
}

export const spacing = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 24,
  xl: 32,
  screen: 24,
  section: 40,
  stackSm: 8,
  stackMd: 16,
  stackLg: 24
};

export const layout = {
  tabletShortSide: 600,
  expandedWidth: 900,
  compactHeight: 700,
  phoneNarrowWidth: 360,
  gutterNarrow: 16,
  gutterCompact: 20,
  gutterMedium: 32,
  gutterExpanded: 40,
  contentCompactMax: 560,
  contentLandscapePhoneMax: 840,
  contentMediumMax: 840,
  contentExpandedMax: 1180,
  focusedContentMax: 720,
  bottomNavigationMinHeight: 72,
  navigationRailWidth: 96,
  minimumTouchTarget: 48
} as const;

export const radius = {
  card: 8,
  control: 8,
  // Buttons, single-line inputs and chips (Owner decision 2026-10-30); cards stay at 8.
  pill: 999,
  // Top corners of a bottom sheet only (board dot1-Components, Owner 24/12/2026).
  sheet: 24
};

export const typography = {
  bodyFontFamily: "HankenGrotesk_400Regular",
  bodyItalicFontFamily: "HankenGrotesk_400Regular_Italic",
  bodyMediumFontFamily: "HankenGrotesk_500Medium",
  bodySemiBoldFontFamily: "HankenGrotesk_600SemiBold",
  headlineFontFamily: "EBGaramond_500Medium",
  headlineRegularFontFamily: "EBGaramond_400Regular",
  display: {
    fontSize: 40,
    fontWeight: "500" as const,
    lineHeight: 48,
    letterSpacing: 0
  },
  headlineLg: {
    fontSize: 32,
    fontWeight: "500" as const,
    lineHeight: 40
  },
  headlineMd: {
    fontSize: 24,
    fontWeight: "500" as const,
    lineHeight: 32
  },
  body: {
    fontSize: 16,
    lineHeight: 24
  },
  labelCaps: {
    fontSize: 12,
    fontWeight: "600" as const,
    letterSpacing: 0.8
  }
};

/**
 * The eight text styles of the app (board dot1-Components, Owner 24/12/2026: one scale, nothing under 12).
 * New and migrated screens take their text from here; "typography" above stays for screens not migrated yet.
 * No fontWeight: the weight is in the font file, and Android draws a second, false bold when both are set.
 */
export const textStyles = {
  /** Screen name. */
  screenTitle: { fontFamily: typography.headlineFontFamily, fontSize: 32, lineHeight: 40 },
  /** Large section and sheet title. */
  sectionTitle: { fontFamily: typography.headlineFontFamily, fontSize: 24, lineHeight: 31 },
  /** Card title and the title of a screen opened from another one. */
  cardTitle: { fontFamily: typography.headlineFontFamily, fontSize: 20, lineHeight: 26 },
  /** The person's question or a quotation. The italic font file is not loaded by the app, so the slant is drawn by the phone. */
  quote: { fontFamily: typography.headlineRegularFontFamily, fontStyle: "italic" as const, fontSize: 20, lineHeight: 28 },
  body: { fontFamily: typography.bodyFontFamily, fontSize: 16, lineHeight: 24 },
  /** Buttons and strong labels. */
  label: { fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: typography.bodyFontFamily, fontSize: 13, lineHeight: 19 },
  /** Small capitals above a section. */
  overline: { fontFamily: typography.bodySemiBoldFontFamily, fontSize: 12, lineHeight: 17, letterSpacing: 0.8, textTransform: "uppercase" as const }
} as const;

export const motion = {
  fast: 180,
  calm: 360,
  ritual: 650
};
