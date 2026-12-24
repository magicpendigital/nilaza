import Ionicons from "@expo/vector-icons/Ionicons";
import { type ComponentProps, useRef } from "react";
import { Pressable, type StyleProp, StyleSheet, Text, type ViewStyle } from "react-native";

import { layout, radius, textStyles, type Palette } from "../theme";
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

/** The one button of the app (board dot1-Components). It grows with the text: no fixed height, no line limit. */
export function Button({ accessibilityHint, accessibilityLabel, busy = false, busyLabel, disabled = false, full = false, icon, kind = "primary", label, onPress, style, testID }: ButtonProps) {
  const styles = useThemedStyles(makeStyles);
  const restingWidth = useRef(0);
  const blocked = disabled || busy;
  const textStyle = styles[`${kind}Text`];
  return (
    <Pressable
      accessibilityHint={accessibilityHint}
      // A custom label describes the resting action, so it gives way to the busy text.
      accessibilityLabel={busy && busyLabel ? busyLabel : accessibilityLabel}
      accessibilityLiveRegion={busy ? "polite" : "none"}
      accessibilityRole="button"
      accessibilityState={{ disabled: blocked, busy: busy || undefined }}
      disabled={blocked}
      onLayout={(event) => { if (!busy) restingWidth.current = event.nativeEvent.layout.width; }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        styles[kind],
        full && styles.full,
        busy && restingWidth.current > 0 && { minWidth: restingWidth.current },
        blocked && styles.blocked,
        pressed && styles.pressed,
        style
      ]}
      testID={testID}
    >
      {icon && !busy ? <Ionicons name={icon} size={18} style={[styles.icon, textStyle]} /> : null}
      <Text style={[styles.text, textStyle]}>{busy && busyLabel ? busyLabel : label}</Text>
    </Pressable>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  base: {
    alignItems: "center",
    borderColor: "transparent",
    borderRadius: radius.pill,
    borderWidth: 1,
    flexDirection: "row",
    gap: 8,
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
  icon: { flexShrink: 0 },
  text: { ...textStyles.label, flexShrink: 1, textAlign: "center" },
  primaryText: { color: colors.charcoal },
  secondaryText: { color: colors.gold },
  quietText: { color: colors.gold },
  dangerText: { color: colors.errorText }
});
