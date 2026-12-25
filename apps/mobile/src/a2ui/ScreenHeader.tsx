import Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps } from "react";
import { Pressable, type StyleProp, StyleSheet, Text, View, type ViewStyle } from "react-native";

import { layout, radius, textStyles, type Palette } from "../theme";
import { useTheme, useThemedStyles } from "../themeContext";

type IconName = ComponentProps<typeof Ionicons>["name"];

export type HeaderAction = {
  icon: IconName;
  /** Spoken name in the app language. An icon alone says nothing to a screen reader. */
  label: string;
  onPress: () => void;
};

export type ScreenHeaderProps = { style?: StyleProp<ViewStyle> } & (
  /** Screen of the bottom bar: large name, no back button. */
  | { kind: "root"; title: string; action?: HeaderAction }
  /** Screen opened from another one: one back button, title 20, line below. */
  | { kind: "stack"; title?: string; backLabel: string; onBack: () => void; action?: HeaderAction }
  /** Bottom sheet: close button on the right. */
  | { kind: "sheet"; title: string; closeLabel: string; onClose: () => void }
);

function HeaderButton({ icon, label, onPress }: HeaderAction) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  return (
    <Pressable accessibilityLabel={label} accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <Ionicons name={icon} size={24} color={colors.onSurface} />
    </Pressable>
  );
}

/** The three page headers of the app (board dot1-Components). The title wraps and the bar grows; nothing is cut. */
export function ScreenHeader(props: ScreenHeaderProps) {
  const styles = useThemedStyles(makeStyles);
  const right: HeaderAction | undefined = props.kind === "sheet"
    ? { icon: "close", label: props.closeLabel, onPress: props.onClose }
    : props.action;
  return (
    <View style={[styles.bar, props.kind === "stack" && styles.stack, props.style]}>
      {props.kind === "stack" ? <HeaderButton icon="chevron-back" label={props.backLabel} onPress={props.onBack} /> : null}
      <View style={styles.titleBox}>
        {props.title ? <Text accessibilityRole="header" style={props.kind === "root" ? styles.rootTitle : styles.title}>{props.title}</Text> : null}
      </View>
      {right ? <HeaderButton {...right} /> : null}
    </View>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  bar: {
    alignItems: "center",
    flexDirection: "row",
    gap: 4,
    minHeight: 56,
    paddingLeft: 16,
    paddingRight: 8,
    paddingVertical: 4
  },
  stack: { borderBottomColor: colors.border, borderBottomWidth: 1, paddingLeft: 4 },
  titleBox: { flex: 1, minWidth: 0 },
  rootTitle: { ...textStyles.screenTitle, color: colors.onSurface },
  title: { ...textStyles.cardTitle, color: colors.onSurface },
  button: {
    alignItems: "center",
    borderRadius: radius.pill,
    flexShrink: 0,
    height: layout.minimumTouchTarget,
    justifyContent: "center",
    width: layout.minimumTouchTarget
  },
  pressed: { opacity: 0.85 }
});
