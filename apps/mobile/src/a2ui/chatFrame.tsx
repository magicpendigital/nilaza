import Ionicons from "@expo/vector-icons/Ionicons";
import { ReactNode } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import type { ImageSourcePropType } from "react-native";

import { alpha, layout, radius, spacing, typography, type Palette } from "../theme";
import { useTheme, useThemedStyles } from "../themeContext";

type IconName = any;

/**
 * Pieces of the shared chat-room frame (Phòng chat v5, Lô 1) that sit under the header:
 * labelled Lưu / Chia sẻ buttons, the Oracle door card, the toast and the "out of turns" box.
 * Design: canvas «Phòng chat v5 (15/12)», contract rows chat5-*.
 */

/** Small square portrait of a guide (22px in Hội đồng cards, larger for door cards). Falls back to the initial letter. */
export function ChatPortrait({ name, source, size = 22, ring }: { name: string; source?: ImageSourcePropType; size?: number; ring?: string }) {
  const s = useThemedStyles(makeStyles);
  const box = { height: size, width: size, borderRadius: Math.max(6, Math.round(size / 4)) };
  const ringStyle = ring ? { borderColor: ring, borderWidth: 1.5 } : null;
  if (source) {
    return <Image accessibilityIgnoresInvertColors resizeMode="cover" source={source} style={[box, ringStyle]} />;
  }
  return (
    <View style={[s.portraitFallback, box, ringStyle]}>
      <Text style={[s.portraitLetter, { fontSize: Math.max(10, Math.round(size * 0.45)) }]}>{name.slice(0, 1)}</Text>
    </View>
  );
}

/** «Lưu» and «Chia sẻ» are buttons with words, never icon-only (Owner 15/12/2026). */
export function ChatActionRow({
  children,
  onSave,
  onShare,
  saveLabel,
  shareLabel,
  saved
}: {
  /** Extra controls on the right (feedback thumbs, «Mở tất cả»…). */
  children?: ReactNode;
  onSave?: () => void;
  onShare?: () => void;
  saveLabel: string;
  /** Only read when onShare is set (the Oracle room has no Share button, CV1). */
  shareLabel?: string;
  saved?: boolean;
}) {
  const { colors } = useTheme();
  const s = useThemedStyles(makeStyles);
  return (
    <View style={s.actionRow}>
      {onSave ? (
        <Pressable hitSlop={{ bottom: 4, top: 4 }} accessibilityRole="button" accessibilityState={{ selected: Boolean(saved) }} onPress={onSave} style={s.actionButton}>
          <Ionicons name={saved ? "bookmark" : "bookmark-outline"} size={16} color={colors.gold} />
          <Text style={s.actionText}>{saveLabel}</Text>
        </Pressable>
      ) : null}
      {onShare ? (
        <Pressable hitSlop={{ bottom: 4, top: 4 }} accessibilityRole="button" onPress={onShare} style={s.actionButton}>
          <Ionicons name="share-outline" size={16} color={colors.gold} />
          <Text style={s.actionText}>{shareLabel}</Text>
        </Pressable>
      ) : null}
      <View style={s.actionSpacer} />
      {children}
    </View>
  );
}

/**
 * One Oracle door: what opens, what travels with it, what it costs. All doors share the same neutral
 * background (Owner 15/12/2026: no gold fill or border, not even for «Hỏi Ines»).
 * Lô 1.2: the guide door may carry an «AI» chip and one reason line (CV2); every door may carry one price line (CV3).
 */
export function ChatDoorCard({
  a11yTitle,
  aiBadge,
  dimmed,
  goLabel,
  icon,
  onPress,
  portrait,
  portraitName,
  price,
  reason,
  text,
  title
}: {
  /** Replaces the title in the screen reader label, e.g. «Hỏi Ines, người dẫn AI». */
  a11yTitle?: string;
  /** Small chip next to the title that says the guide is an AI. */
  aiBadge?: string;
  /** Doors of an older turn fade but stay pressable. */
  dimmed?: boolean;
  /** Replaces the chevron, e.g. «Mở lại» after the door was used. */
  goLabel?: string;
  icon?: IconName;
  onPress: () => void;
  portrait?: ImageSourcePropType;
  portraitName?: string;
  /** One line in the mold «{kích hoạt} · {mức dùng}». */
  price?: string;
  /** Why this guide is suggested; one line, never pressure. */
  reason?: string;
  text: string;
  title: string;
}) {
  const { colors } = useTheme();
  const s = useThemedStyles(makeStyles);
  const spoken = [a11yTitle ?? title, reason, text, price, goLabel].filter(Boolean).join(". ");
  return (
    <Pressable
      accessibilityLabel={spoken}
      accessibilityRole="button"
      onPress={onPress}
      style={[s.door, dimmed && s.doorDimmed]}
    >
      <View style={s.doorIcon}>
        {portrait || portraitName ? (
          <ChatPortrait name={portraitName ?? title} size={36} source={portrait} />
        ) : (
          <Ionicons name={icon ?? "compass-outline"} size={18} color={colors.gold} />
        )}
      </View>
      <View style={s.doorCopy}>
        <View style={s.doorTitleRow}>
          <Text style={s.doorTitle}>{title}</Text>
          {aiBadge ? <Text accessibilityElementsHidden importantForAccessibility="no" style={s.doorBadge}>{aiBadge}</Text> : null}
        </View>
        {reason ? <Text style={s.doorText}>{reason}</Text> : null}
        <Text style={s.doorText}>{text}</Text>
        {price ? <Text style={s.doorPrice}>{price}</Text> : null}
      </View>
      {goLabel ? <Text style={s.doorGo}>{goLabel}</Text> : <Ionicons name="chevron-forward-outline" size={18} color={colors.moon} />}
    </Pressable>
  );
}

/** Label above a block of doors or starter questions. */
export function ChatSectionLabel({ children }: { children: string }) {
  const s = useThemedStyles(makeStyles);
  return <Text accessibilityRole="header" style={s.sectionLabel}>{children}</Text>;
}

/** Bottom toast such as «Đã lưu vào Nhật ký · Xem». It stays on the page and never moves the reading position. */
export function ChatToast({ actionLabel, onAction, text }: { actionLabel?: string; onAction?: () => void; text: string }) {
  const s = useThemedStyles(makeStyles);
  return (
    <View accessibilityLiveRegion="polite" accessibilityRole="alert" style={s.toast}>
      <Text style={s.toastText}>{text}</Text>
      {actionLabel && onAction ? (
        <Pressable accessibilityRole="button" hitSlop={11} onPress={onAction}>
          <Text style={s.toastLink}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/** Replaces the composer when the day's turns are used: what happened, when it reopens, where to go next. No countdown. */
export function ChatLimitBox({
  actionLabel,
  body,
  onAction,
  title
}: {
  actionLabel?: string;
  body: string;
  onAction?: () => void;
  title: string;
}) {
  const s = useThemedStyles(makeStyles);
  return (
    <View accessibilityRole="summary" style={s.limit}>
      <Text style={s.limitTitle}>{title}</Text>
      <Text style={s.limitBody}>{body}</Text>
      {actionLabel && onAction ? (
        <Pressable hitSlop={{ bottom: 4, top: 4 }} accessibilityRole="button" onPress={onAction} style={s.limitButton}>
          <Text style={s.limitButtonText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  portraitFallback: {
    alignItems: "center",
    backgroundColor: colors.ink,
    borderColor: colors.border,
    borderWidth: 1,
    justifyContent: "center"
  },
  portraitLetter: { color: colors.gold, fontFamily: typography.bodySemiBoldFontFamily },
  // rowGap 8: Save and Share are pressed 4 above and below, so a wrapped pair must not overlap.
  actionRow: { alignItems: "center", flexDirection: "row", flexWrap: "wrap", columnGap: spacing.xs, rowGap: 8, marginTop: spacing.xs },
  actionButton: {
    alignItems: "center",
    borderColor: colors.accentBorder,
    borderRadius: radius.control,
    borderWidth: 1,
    flexDirection: "row",
    gap: 6,
    minHeight: 40,
    paddingHorizontal: spacing.sm
  },
  actionText: { color: colors.gold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 13 },
  actionSpacer: { flex: 1 },
  sectionLabel: {
    color: colors.textSmall,
    fontFamily: typography.bodySemiBoldFontFamily,
    fontSize: 12,
    marginTop: spacing.sm
  },
  door: {
    alignItems: "center",
    backgroundColor: colors.panel,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    gap: spacing.sm,
    minHeight: 56,
    padding: spacing.sm
  },
  doorDimmed: { opacity: 0.6 },
  doorIcon: {
    alignItems: "center",
    backgroundColor: alpha(colors.gold, 0.1),
    borderRadius: 8,
    height: 36,
    justifyContent: "center",
    overflow: "hidden",
    width: 36
  },
  doorCopy: { flex: 1, gap: 2, minWidth: 0 },
  doorTitleRow: { alignItems: "center", flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
  doorBadge: {
    borderColor: colors.accentBorder,
    borderRadius: 6,
    borderWidth: 1,
    color: colors.gold,
    fontFamily: typography.bodySemiBoldFontFamily,
    fontSize: 11,
    lineHeight: 15,
    overflow: "hidden",
    paddingHorizontal: 6
  },
  doorPrice: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 12, lineHeight: 17 },
  doorTitle: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14, lineHeight: 19 },
  doorText: { color: colors.textBody, fontFamily: typography.bodyFontFamily, fontSize: 12.5, lineHeight: 18 },
  doorGo: { color: colors.tealOnDark, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 12.5 },
  toast: {
    alignItems: "center",
    alignSelf: "stretch",
    backgroundColor: colors.surfaceHigh,
    borderColor: colors.accentBorder,
    borderRadius: radius.control,
    borderWidth: 1,
    flexDirection: "row",
    gap: spacing.md,
    justifyContent: "space-between",
    minHeight: layout.minimumTouchTarget,
    paddingHorizontal: spacing.md
  },
  toastText: { color: colors.ivory, flexShrink: 1, fontFamily: typography.bodyFontFamily, fontSize: 13.5 },
  toastLink: { color: colors.tealOnDark, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 13.5, padding: spacing.xs },
  limit: {
    backgroundColor: colors.panel,
    borderColor: colors.border,
    borderRadius: radius.card,
    borderWidth: 1,
    gap: spacing.xs,
    margin: spacing.md,
    padding: spacing.md
  },
  limitTitle: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14.5, lineHeight: 20 },
  limitBody: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 13, lineHeight: 19 },
  limitButton: {
    alignItems: "center",
    alignSelf: "flex-start",
    borderColor: colors.accentBorder,
    borderRadius: radius.control,
    borderWidth: 1,
    justifyContent: "center",
    marginTop: spacing.xs,
    minHeight: 40,
    paddingHorizontal: spacing.md
  },
  limitButtonText: { color: colors.gold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 13 }
});
