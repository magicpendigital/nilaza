import Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps } from "react";
import { StyleSheet, Text, View } from "react-native";

import { radius, textStyles, type Palette } from "../theme";
import { useTheme, useThemedStyles } from "../themeContext";

import { Button, type ButtonProps } from "./Button";

type StateAction = Omit<ButtonProps, "kind" | "full" | "style">;

/** The call for help can never be switched off, so it has no "disabled" and no "busy". */
type SafetyAction = Omit<StateAction, "disabled" | "busy" | "busyLabel">;

export type StateFrameProps = { testID?: string } & (
  | { kind: "loading"; label: string }
  | { kind: "empty"; title: string; body: string; icon?: ComponentProps<typeof Ionicons>["name"]; action?: StateAction }
  /** The action is the retry. Say what is still safe («Những gì bạn đã lưu vẫn còn nguyên»). */
  | { kind: "error"; title: string; body: string; action?: StateAction }
  /** A strip above content that still works. */
  | { kind: "offline"; body: string }
  /** Out of turns for today. The 115 line is required: someone in danger may be stopped by the limit. */
  | { kind: "limit"; title: string; body: string; safetyLine: string; action?: StateAction }
  /** Crisis support. No lock, no offer, no countdown: there is no slot for them. Words come from features/safety. */
  | { kind: "safety"; title: string; body: string; action: SafetyAction; note?: string }
);

/** One look for the moments without normal content (board dot1-Components). The words always come from the screen. */
export function StateFrame(props: StateFrameProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);

  if (props.kind === "loading") {
    return (
      <View accessible accessibilityLabel={props.label} accessibilityLiveRegion="polite" accessibilityRole="progressbar" accessibilityState={{ busy: true }} style={styles.card} testID={props.testID}>
        <Text style={styles.caption}>{props.label}</Text>
        {/* Still shapes: nothing pulses, so reduced motion needs no second version. */}
        <View style={[styles.bone, styles.boneTitle]} />
        <View style={styles.bone} />
        <View style={[styles.bone, styles.boneShort]} />
      </View>
    );
  }

  if (props.kind === "offline") {
    return (
      <View accessibilityLiveRegion="polite" style={styles.banner} testID={props.testID}>
        <Ionicons name="cloud-offline-outline" size={18} color={colors.onSurface} />
        <Text style={styles.bannerText}>{props.body}</Text>
      </View>
    );
  }

  if (props.kind === "empty") {
    return (
      <View style={[styles.card, styles.centered]} testID={props.testID}>
        <Ionicons name={props.icon ?? "book-outline"} size={22} color={colors.onSurface} />
        <Text accessibilityRole="header" style={[styles.title, styles.centeredText]}>{props.title}</Text>
        <Text style={[styles.caption, styles.centeredText]}>{props.body}</Text>
        {props.action ? <Button {...props.action} kind="secondary" /> : null}
      </View>
    );
  }

  if (props.kind === "safety") {
    return (
      <View accessibilityRole="summary" style={[styles.card, styles.safety]} testID={props.testID}>
        <Text accessibilityRole="header" style={styles.title}>{props.title}</Text>
        <Text style={styles.body}>{props.body}</Text>
        <Button {...props.action} busy={false} disabled={false} full kind="primary" />
        {props.note ? <Text style={styles.caption}>{props.note}</Text> : null}
      </View>
    );
  }

  const isError = props.kind === "error";
  return (
    <View accessibilityLiveRegion={isError ? "assertive" : "polite"} accessibilityRole={isError ? "alert" : undefined} style={styles.card} testID={props.testID}>
      <Text accessibilityRole="header" style={styles.title}>{props.title}</Text>
      <Text style={styles.caption}>{props.body}</Text>
      {props.action ? <Button icon={isError ? "refresh-outline" : undefined} {...props.action} full kind="secondary" /> : null}
      {props.kind === "limit" ? <Text style={styles.caption}>{props.safetyLine}</Text> : null}
    </View>
  );
}

/**
 * Words of the approved board (Owner 24/12/2026) for states that read the same on every screen. Vietnamese only: no
 * English wording is approved yet, so a screen passes its own. A screen with something truer to say should say that.
 */
export const boardStateCopyVi = {
  loading: "Đang tải…",
  emptyTitle: "Chưa có gì ở đây",
  emptyBody: "Những điều bạn lưu sẽ xuất hiện ở đây.",
  errorTitle: "Chưa tải được",
  errorBody: "Kiểm tra mạng rồi thử lại. Những gì bạn đã lưu vẫn còn nguyên.",
  retry: "Thử lại",
  offline: "Đang không có mạng. Bạn vẫn xem được những gì đã lưu trên máy.",
  limitTitle: "Hôm nay bạn đã dùng hết lượt AI",
  limitSafetyLine: "Nếu bạn đang gặp nguy hiểm, hãy gọi 115 ngay."
} as const;

const makeStyles = (colors: Palette) => StyleSheet.create({
  card: { backgroundColor: colors.surfaceContainer, borderColor: colors.border, borderRadius: radius.card, borderWidth: 1, gap: 8, padding: 16 },
  centered: { alignItems: "center", gap: 12, paddingHorizontal: 24, paddingVertical: 40 },
  centeredText: { textAlign: "center" },
  safety: { borderColor: colors.errorText },
  title: { ...textStyles.cardTitle, color: colors.onSurface },
  body: { ...textStyles.body, color: colors.onSurface },
  caption: { ...textStyles.caption, color: colors.onSurfaceVariant },
  bone: { backgroundColor: colors.surfaceHigh, borderRadius: radius.card, height: 16 },
  boneTitle: { height: 20, width: "70%" },
  boneShort: { width: "85%" },
  banner: { alignItems: "flex-start", backgroundColor: colors.surfaceHigh, borderColor: colors.outline, borderRadius: radius.card, borderWidth: 1, flexDirection: "row", gap: 10, paddingHorizontal: 14, paddingVertical: 12 },
  bannerText: { ...textStyles.caption, color: colors.onSurface, flex: 1 }
});
