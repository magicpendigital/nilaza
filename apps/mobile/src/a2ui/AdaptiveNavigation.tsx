import Ionicons from "@expo/vector-icons/Ionicons";
import { useEffect, useRef } from "react";
import { Animated, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { NavMode } from "../responsive";
import { layout, spacing, typography, type Palette } from "../theme";
import { useTheme, useThemedStyles } from "../themeContext";
import { useMotionPreference } from "./useMotionPreference";

export type NavigationItem<T extends string> = {
  id: T;
  label: string;
  icon: React.ComponentProps<typeof Ionicons>["name"];
};

export type NavigationChrome = "expanded" | "compact" | "hidden";

// Approved boards (24/12/2026): a 12 label that grows to 13 at most, on one line. The screen reader has the full name.
// The longest label (Trò chuyện) is 60 wide at 12 and 65 at 13: narrower phones keep 12, and under 350 the old 11.
const LABEL_BOX_HEIGHT = 18;
function barLabelSize(width: number): { fontSize: number; maxScale: number } {
  if (width < 350) return { fontSize: 11, maxScale: 1 };
  return { fontSize: 12, maxScale: width < 358 ? 1 : 13 / 12 };
}

export function AdaptiveNavigation<T extends string>({ items, selected, mode, onSelect, chrome = "expanded" }: {
  items: NavigationItem<T>[];
  selected: string;
  mode: NavMode;
  onSelect: (id: T) => void;
  chrome?: NavigationChrome;
}) {
  const insets = useSafeAreaInsets();
  const barLabel = barLabelSize(useWindowDimensions().width);
  const { colors, scheme } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const rail = mode === "rail";
  const reduceMotion = useMotionPreference();
  const labelVisibility = useRef(new Animated.Value(1)).current;
  const barHeight = useRef(new Animated.Value(72 + Math.max(insets.bottom, spacing.xs))).current;

  useEffect(() => {
    if (rail) return;
    const duration = reduceMotion ? 0 : 180;
    const labelAnimation = Animated.timing(labelVisibility, { toValue: chrome === "expanded" ? 1 : 0, duration, useNativeDriver: false });
    const heightAnimation = Animated.timing(barHeight, {
      toValue: chrome === "hidden" ? 0 : (chrome === "compact" ? 56 + Math.max(insets.bottom, spacing.xs) : 72 + Math.max(insets.bottom, spacing.xs)),
      duration,
      useNativeDriver: false
    });
    labelAnimation.start();
    heightAnimation.start();
    return () => { labelAnimation.stop(); heightAnimation.stop(); };
  }, [barHeight, chrome, insets.bottom, labelVisibility, rail, reduceMotion]);

  const actions = items.map(item => (
    <Pressable
      key={item.id}
      accessibilityRole="tab"
      accessibilityLabel={item.label}
      accessibilityState={{ selected: item.id === selected }}
      onPress={() => onSelect(item.id)}
      style={[styles.item, rail && styles.railItem, item.id === selected && styles.selected]}
    >
      <Ionicons name={item.icon} size={22} color={item.id === selected ? colors.gold : colors.textSmall} />
      {rail ? (
        <Text style={[styles.label, item.id === selected && styles.selectedLabel, item.id === selected && scheme === "light" && styles.selectedLabelOnPaper]}>{item.label}</Text>
      ) : (
        <Animated.View style={[styles.labelWrap, { height: labelVisibility.interpolate({ inputRange: [0, 1], outputRange: [0, LABEL_BOX_HEIGHT] }), opacity: labelVisibility }]}>
          <Text maxFontSizeMultiplier={barLabel.maxScale} numberOfLines={1} style={[styles.label, styles.barLabel, { fontSize: barLabel.fontSize }, item.id === selected && styles.selectedLabel, item.id === selected && scheme === "light" && styles.selectedLabelOnPaper]}>{item.label}</Text>
        </Animated.View>
      )}
    </Pressable>
  ));
  return rail ? (
    <ScrollView accessibilityRole="tablist" style={styles.rail} contentContainerStyle={styles.railContent}>
      {actions}
    </ScrollView>
  ) : (
    <Animated.View accessibilityRole="tablist" style={[styles.bottom, { height: barHeight, paddingBottom: Math.max(insets.bottom, spacing.xs) }]}>
      {actions}
    </Animated.View>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  bottom: { backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border, flexDirection: "row", overflow: "hidden", paddingTop: spacing.xs, paddingHorizontal: 6, width: "100%" },
  rail: { backgroundColor: colors.surface, borderRightWidth: 1, borderRightColor: colors.border, width: layout.navigationRailWidth, flexGrow: 0, flexShrink: 0 },
  railContent: { gap: spacing.sm, padding: spacing.xs },
  item: { flex: 1, minWidth: layout.minimumTouchTarget, minHeight: layout.minimumTouchTarget, alignItems: "center", justifyContent: "center", paddingVertical: spacing.xs, paddingHorizontal: 2, borderRadius: 14 },
  railItem: { flex: 0, minHeight: 72 },
  selected: { backgroundColor: colors.accentSoft },
  label: { fontFamily: typography.bodySemiBoldFontFamily, fontSize: 12, color: colors.textSmall, textAlign: "center", flexShrink: 1 },
  // The box around it opens and closes; the label keeps its own height and is clipped, never resized.
  barLabel: { flexShrink: 0 },
  labelWrap: { alignItems: "center", justifyContent: "flex-end", overflow: "hidden", width: "100%" },
  selectedLabel: { color: colors.gold, fontFamily: typography.bodySemiBoldFontFamily, textDecorationLine: "underline" },
  // 12px label on the tinted selected pill: teal reaches only 6.1:1 on paper, ink keeps it above 7:1.
  selectedLabelOnPaper: { color: colors.ivory }
});
