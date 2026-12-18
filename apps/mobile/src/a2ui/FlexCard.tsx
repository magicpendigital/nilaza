import { createContext, ReactNode, useContext } from "react";
import { Image, type ImageSourcePropType, Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";

import { radius, typography, type Palette } from "../theme";
import { useThemedStyles } from "../themeContext";
import {
  CARD_MIN_TOUCH,
  CARD_WIDTH,
  INVITE_CARD_WIDTH,
  COMPACT_ICON_SIZE,
  COMPACT_PAIR_WIDTH,
  HORIZONTAL_BODY_LINES,
  HORIZONTAL_FRAME,
  HORIZONTAL_FRAME_LARGE,
  HORIZONTAL_TITLE_LINES,
  LARGE_FONT_SCALE,
  RAIL_MIN_HEIGHT,
  VERTICAL_FRAME
} from "./cardSpec";

/**
 * Flexible card, step 2 of the flexible card lot. Four kinds drawn on the Owner-approved boards flex0-Zodiac,
 * flex0-Invite and flex0-Rail (17/12/2026): vertical, horizontal, compact, invite. The "data" and "expanded"
 * kinds are not built: no approved board draws them for code yet.
 *
 * Generic on purpose (a2ui layer contract): it knows no tarot, astrology, storage or birth date. A screen
 * adapter turns its own data into these props, and may call chooseCardLayout() to pick the kind.
 * Every number comes from cardSpec.ts. Pictures sit in fixed number frames and are shown whole.
 */
export type FlexCardKind = "vertical" | "horizontal" | "compact" | "invite";

type Spoken = {
  /** Spoken name of the whole card. Default: label, title, description and action joined, without the arrow. */
  accessibilityLabel?: string;
  testID?: string;
};

export type VerticalCardProps = Spoken & {
  kind: "vertical";
  /** Landscape or square picture, shown whole in a 144 x 96 frame. */
  image: ImageSourcePropType;
  title: string;
  body?: string;
  /** Link text at the bottom, for example "Trải bài →". */
  action: string;
  onPress: () => void;
};

export type HorizontalCardProps = Spoken & {
  kind: "horizontal";
  /** Portrait 2:3 picture, shown whole at the left. */
  image: ImageSourcePropType;
  /** Small line above the title. */
  label?: string;
  title: string;
  body?: string;
  action: string;
  onPress: () => void;
};

export type CompactCardProps = Spoken & {
  kind: "compact";
  /** Small icon or square picture, drawn inside a 32 dp box. */
  icon: ReactNode;
  title: string;
  action: string;
  onPress: () => void;
  /** Grow to the height the parent gives it. FlexRail sets this on the two compact cards of a pair. */
  fill?: boolean;
};

export type InviteCardProps = Spoken & {
  kind: "invite";
  kicker?: string;
  title: string;
  /** Explains the benefit. Dropped at large text (board flex0-Invite, 150%). */
  explanation?: string;
  /** A sample question shown on the card; always kept. */
  example?: string;
  primaryLabel: string;
  onPrimary: () => void;
  laterLabel?: string;
  onLater?: () => void;
};

export type FlexCardProps = VerticalCardProps | HorizontalCardProps | CompactCardProps | InviteCardProps;

const END_PUNCTUATION = /[.!?…»"”)]$/;

/** Joins the parts into one spoken sentence run, dropping empty parts and the trailing arrow of link text. */
export function spokenCard(parts: Array<string | undefined>): string {
  return parts
    .map((part) => (part ?? "").replace(/\s*[→>]\s*$/u, "").replace(/\u00a0/g, " ").trim())
    .filter(Boolean)
    .map((part) => (END_PUNCTUATION.test(part) ? part : `${part}.`))
    .join(" ");
}

/** Lets the dev preview force the large-text layout (the web page cannot raise the system font scale). null = follow the phone. */
export const FlexLargeTextOverride = createContext<boolean | null>(null);

export function useLargeText(): boolean {
  const forced = useContext(FlexLargeTextOverride);
  const real = useWindowDimensions().fontScale >= LARGE_FONT_SCALE;
  return forced ?? real;
}

export function FlexCard(props: FlexCardProps) {
  const s = useThemedStyles(makeStyles);
  const large = useLargeText();

  if (props.kind === "vertical") {
    const label = props.accessibilityLabel ?? spokenCard([props.title, props.body, props.action]);
    return (
      <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={props.onPress} testID={props.testID} style={({ pressed }) => [s.vertical, pressed && s.pressed]}>
        <Image source={props.image} resizeMode="contain" accessible={false} style={s.verticalImage} />
        <View style={s.copy}>
          <Text style={s.title} numberOfLines={3}>{props.title}</Text>
          {props.body ? <Text style={s.body}>{props.body}</Text> : null}
          <Text style={s.link}>{props.action}</Text>
        </View>
      </Pressable>
    );
  }

  if (props.kind === "horizontal") {
    const frame = large ? HORIZONTAL_FRAME_LARGE : HORIZONTAL_FRAME;
    const label = props.accessibilityLabel ?? spokenCard([props.label, props.title, props.body, props.action]);
    return (
      <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={props.onPress} testID={props.testID} style={({ pressed }) => [s.horizontal, large && s.horizontalLarge, pressed && s.pressed]}>
        <View style={[s.horizontalArt, { width: frame.width }]}>
          <Image source={props.image} resizeMode="contain" accessible={false} style={{ width: frame.width, height: frame.height }} />
        </View>
        <View style={[s.copy, s.horizontalCopy]}>
          {props.label ? <Text style={s.label}>{props.label}</Text> : null}
          <Text style={s.title} numberOfLines={HORIZONTAL_TITLE_LINES}>{props.title}</Text>
          {props.body ? <Text style={s.body} numberOfLines={HORIZONTAL_BODY_LINES}>{props.body}</Text> : null}
          <Text style={s.link}>{props.action}</Text>
        </View>
      </Pressable>
    );
  }

  if (props.kind === "compact") {
    const label = props.accessibilityLabel ?? spokenCard([props.title, props.action]);
    return (
      <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={props.onPress} testID={props.testID} style={({ pressed }) => [s.compact, props.fill && s.fill, pressed && s.pressed]}>
        <View style={s.compactIcon} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>{props.icon}</View>
        <View style={s.compactText}>
          <Text style={s.compactTitle}>{props.title}</Text>
          <Text style={s.link}>{props.action}</Text>
        </View>
      </Pressable>
    );
  }

  // invite: a card with its own two buttons, so the card itself is not one big button.
  const showExplanation = Boolean(props.explanation) && !large;
  return (
    <View style={s.invite} testID={props.testID} accessibilityLabel={props.accessibilityLabel}>
      {props.kicker ? <Text style={s.kicker}>{props.kicker}</Text> : null}
      <Text accessibilityRole="header" style={s.title}>{props.title}</Text>
      {showExplanation || props.example ? (
        <Text style={s.body}>
          {showExplanation ? `${props.explanation}${props.example ? " " : ""}` : null}
          {props.example ? <Text style={s.example}>{props.example}</Text> : null}
        </Text>
      ) : null}
      <View style={s.inviteSpacer} />
      <View style={s.buttons}>
        <Pressable accessibilityRole="button" accessibilityLabel={props.primaryLabel} onPress={props.onPrimary} style={({ pressed }) => [s.primary, pressed && s.pressed]}>
          <Text style={s.primaryText}>{props.primaryLabel}</Text>
        </Pressable>
        {props.laterLabel && props.onLater ? (
          <Pressable accessibilityRole="button" accessibilityLabel={props.laterLabel} onPress={props.onLater} style={({ pressed }) => [s.later, pressed && s.pressed]}>
            <Text style={s.laterText}>{props.laterLabel}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

function makeStyles(colors: Palette) {
  const card = { borderRadius: radius.card, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surfaceContainer, overflow: "hidden" as const };
  return StyleSheet.create({
    pressed: { opacity: 0.85 },
    fill: { flex: 1 },
    // Vertical: picture frame in numbers (144 x 96), never aspectRatio on a percent width.
    vertical: { ...card, width: CARD_WIDTH.vertical },
    verticalImage: { width: VERTICAL_FRAME.width, height: VERTICAL_FRAME.height, backgroundColor: colors.artWell },
    horizontal: { ...card, width: CARD_WIDTH.horizontal, minHeight: RAIL_MIN_HEIGHT, flexDirection: "row" },
    horizontalLarge: { minHeight: 0 },
    horizontalArt: { alignItems: "center", justifyContent: "center", backgroundColor: colors.artWell },
    horizontalCopy: { flex: 1, minWidth: 0, justifyContent: "center", paddingVertical: 10, paddingHorizontal: 12 },
    copy: { paddingHorizontal: 12, paddingTop: 12, paddingBottom: 14, gap: 6 },
    label: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 11, lineHeight: 15 },
    kicker: { color: colors.labelGold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 10.5, letterSpacing: 1.4, textTransform: "uppercase" },
    title: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 19, lineHeight: 22 },
    body: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 12.5, lineHeight: 17 },
    link: { color: colors.gold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 13, lineHeight: 19 },
    // Compact: icon 32, text beside it. Used alone or two stacked in one rail column (FlexRail).
    compact: { ...card, width: COMPACT_PAIR_WIDTH, flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 12, paddingHorizontal: 10, minHeight: CARD_MIN_TOUCH },
    compactIcon: { width: COMPACT_ICON_SIZE, height: COMPACT_ICON_SIZE, borderRadius: radius.card, alignItems: "center", justifyContent: "center", backgroundColor: colors.surfaceHigh },
    compactText: { flex: 1, minWidth: 0, gap: 2 },
    compactTitle: { color: colors.ivory, fontFamily: typography.bodyFontFamily, fontSize: 14, lineHeight: 19 },
    // Invite: own height, not stretched to the rail row (board flex0-Invite).
    invite: { ...card, width: INVITE_CARD_WIDTH, minHeight: RAIL_MIN_HEIGHT, alignSelf: "flex-start", padding: 14, gap: 6 },
    inviteSpacer: { flexGrow: 1, minHeight: 8 },
    example: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 16, lineHeight: 21 },
    buttons: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", columnGap: 8, rowGap: 4 },
    primary: { minHeight: CARD_MIN_TOUCH, paddingHorizontal: 16, borderRadius: radius.pill, backgroundColor: colors.ivory, alignItems: "center", justifyContent: "center" },
    primaryText: { color: colors.charcoal, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14, lineHeight: 20, textAlign: "center" },
    later: { minHeight: CARD_MIN_TOUCH, paddingHorizontal: 12, alignItems: "center", justifyContent: "center" },
    laterText: { color: colors.onSurfaceVariant, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14, lineHeight: 20, textDecorationLine: "underline" }
  });
}
