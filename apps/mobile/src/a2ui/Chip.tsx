import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, StyleSheet, Text } from "react-native";

import { layout, textStyles, type Palette } from "../theme";
import { useTheme, useThemedStyles } from "../themeContext";

/**
 * Pressable chip (board dot1-Components). With "active" it is a choice: the chosen one has a tick and a filled ground, so
 * the choice never rests on colour alone, and it is announced. Without "active" it is a suggestion that acts when pressed.
 * For a label that cannot be pressed («AI») use StatusChip.
 */
export function Chip({ active, label, onPress, testID }: { active?: boolean; label: string; onPress: () => void; testID?: string }) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={active === undefined ? undefined : { selected: active }}
      onPress={onPress}
      style={({ pressed }) => [styles.chip, active && styles.chosen, pressed && styles.pressed]}
      testID={testID}
    >
      {active ? <Ionicons name="checkmark" size={18} color={colors.onSurface} /> : null}
      <Text style={[styles.text, active && styles.chosenText]}>{label}</Text>
    </Pressable>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  chip: {
    alignItems: "center",
    borderColor: colors.outline,
    // As on Button: a pill on one line, corners clear of the words when a long suggestion wraps.
    borderRadius: layout.minimumTouchTarget / 2,
    borderWidth: 1,
    flexDirection: "row",
    gap: 6,
    // A long suggestion wraps inside the chip instead of pushing past a narrow screen.
    maxWidth: "100%",
    minHeight: layout.minimumTouchTarget,
    minWidth: layout.minimumTouchTarget,
    paddingHorizontal: 16,
    paddingVertical: 8
  },
  chosen: { backgroundColor: colors.surfaceHigh, borderColor: colors.gold },
  pressed: { opacity: 0.85 },
  text: { ...textStyles.label, color: colors.onSurface, flexShrink: 1, fontFamily: textStyles.body.fontFamily },
  chosenText: { fontFamily: textStyles.label.fontFamily }
});
