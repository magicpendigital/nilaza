import Ionicons from "@expo/vector-icons/Ionicons";
import { type ComponentProps, useRef } from "react";
import { Pressable, type StyleProp, StyleSheet, Text, View, type ViewStyle } from "react-native";

import { layout, textStyles, type Palette } from "../theme";
import { useThemedStyles } from "../themeContext";

export type ButtonKind = "primary" | "secondary" | "quiet" | "danger";

export type ButtonProps = {
  label: string;
  onPress: () => void;
  /** "primary" (default) once per screen; "secondary" outlined; "quiet" text only; "danger" for deleting. */
  kind?: ButtonKind;
  icon?: ComponentProps<typeof Ionicons>["name"];
  /** Work is running: the button shows busyLabel, keeps its width and cannot be pressed again. */
  busy?: boolean;
  /** What is happening now («Đang lưu…»). Without it the label stays. */
  busyLabel?: string;
  disabled?: boolean;
  /** Fills the width even inside a centred or row parent. */
  full?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  /** Outer spacing only; colours, height and type belong to the kind. */
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

/**
 * Read when a label is drawn, not on import: expo-font brings native modules with it, and a button must not depend on
 * them (tests that replace react-native with a few stand-ins cannot load it). Without an answer the app font is assumed.
 */
function labelFontMissing(): boolean {
  try {
    return !(require("expo-font") as typeof import("expo-font")).isLoaded(textStyles.label.fontFamily);
  } catch {
    return false;
  }
}

/**
 * A screen shown before the app loads its fonts (password link opened cold) would draw the label in the phone's regular
 * weight: Android ignores fontWeight next to a family it does not know. There the label is the phone's own bold instead.
 */
const phoneBold = { fontFamily: undefined, fontWeight: "700" as const };

/** The one button of the app (board dot1-Components). It grows with the text: no fixed height, no line limit. */
export function Button({ accessibilityHint, accessibilityLabel, busy = false, busyLabel, disabled = false, full = false, icon, kind = "primary", label, onPress, style, testID }: ButtonProps) {
  const styles = useThemedStyles(makeStyles);
  const restingWidth = useRef(0);
  const blocked = disabled || busy;
  const textStyle = styles[`${kind}Text`];
  const text = <Text style={[styles.text, textStyle, labelFontMissing() && phoneBold]}>{busy && busyLabel ? busyLabel : label}</Text>;
  return (
    <Pressable
      accessibilityHint={accessibilityHint}
      // A custom label describes the resting action, so it gives way to the busy text.
      accessibilityLabel={busy && busyLabel ? busyLabel : accessibilityLabel}
      accessibilityLiveRegion={busy ? "polite" : "none"}
      accessibilityRole="button"
      accessibilityState={{ disabled: blocked, busy: busy || undefined }}
      disabled={blocked}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        styles[kind],
        full && styles.full,
        blocked && styles.blocked,
        pressed && styles.pressed,
        style
      ]}
      testID={testID}
    >
      {busy ? (
        <View style={styles.busyContent}>
          {/* Holds the resting width without forcing it: the button itself can still shrink when the phone turns. */}
          <View style={[styles.widthHolder, { width: restingWidth.current }]} />
          {text}
        </View>
      ) : (
        <View onLayout={(event) => { restingWidth.current = event.nativeEvent.layout.width; }} style={styles.content}>
          {icon ? <Ionicons name={icon} size={18} style={[styles.icon, textStyle]} /> : null}
          {text}
        </View>
      )}
    </Pressable>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  base: {
    alignItems: "center",
    borderColor: "transparent",
    // Half of the 48 height: a pill on one line, and corners that stay clear of the words when large text wraps.
    borderRadius: layout.minimumTouchTarget / 2,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "center",
    maxWidth: "100%",
    minHeight: layout.minimumTouchTarget,
    minWidth: layout.minimumTouchTarget,
    paddingHorizontal: 20,
    paddingVertical: 10
  },
  primary: { backgroundColor: colors.ivory },
  secondary: { borderColor: colors.accentBorder },
  quiet: { paddingHorizontal: 4 },
  danger: { borderColor: colors.errorText },
  full: { alignSelf: "stretch" },
  blocked: { opacity: 0.5 },
  pressed: { opacity: 0.85 },
  content: { alignItems: "center", flexDirection: "row", flexShrink: 1, gap: 8, justifyContent: "center" },
  busyContent: { alignItems: "center", flexShrink: 1 },
  widthHolder: { height: 0, maxWidth: "100%" },
  icon: { flexShrink: 0 },
  text: { ...textStyles.label, flexShrink: 1, textAlign: "center" },
  primaryText: { color: colors.charcoal },
  secondaryText: { color: colors.gold },
  quietText: { color: colors.gold },
  dangerText: { color: colors.errorText }
});
