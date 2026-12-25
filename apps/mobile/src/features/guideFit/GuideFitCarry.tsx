import { Pressable, StyleSheet, Switch, Text, View } from "react-native";
import { alpha, radius, typography, type Palette } from "../../theme";
import { useTheme, useThemedStyles } from "../../themeContext";
import type { Language } from "../../types";
import { guideFitText } from "./text";

// GR1 (2026-12-08): what travels from the old chat into the new room. The row sits right above the composer and is ON by
// default; unticking it means the new room is clean and nothing at all leaves the old chat. The line says what was carried
// and lets the person read it ("Xem") or drop it ("Bỏ"). No motion, no sound.

export type GuideFitCarryRowProps = {
  language: Language;
  ticked: boolean;
  onToggle: (next: boolean) => void;
  /** "Back to the previous chat" (GF-17); the old chat is untouched. */
  onBack: () => void;
};

export function GuideFitCarryRow({ language, ticked, onToggle, onBack }: GuideFitCarryRowProps) {
  const { colors } = useTheme();
  const s = useThemedStyles(makeStyles);
  const label = guideFitText("GF-45", language);
  return (
    <View style={s.box} testID="guide-fit-carry-row">
      <View style={s.row}>
        <View style={s.flex}>
          <Text style={s.title}>{label}</Text>
          <Text style={s.help}>{guideFitText("GF-46", language)}</Text>
        </View>
        <Switch
          accessibilityLabel={label}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: ticked }}
          value={ticked}
          onValueChange={onToggle}
          trackColor={{ true: colors.gold, false: colors.trackOff }}
          thumbColor={colors.onTeal}
          testID="guide-fit-carry-switch"
        />
      </View>
      <Pressable hitSlop={2} accessibilityRole="link" onPress={onBack} style={s.back} testID="guide-fit-back">
        <Text style={s.backText}>{guideFitText("GF-17", language)}</Text>
      </Pressable>
    </View>
  );
}

export type GuideFitCarryLineProps = { language: Language; onView: () => void; onRemove: () => void };

export function GuideFitCarryLine({ language, onView, onRemove }: GuideFitCarryLineProps) {
  const s = useThemedStyles(makeStyles);
  return (
    <View style={s.line} testID="guide-fit-carry-line">
      <Text style={s.lineText}>{guideFitText("GF-47", language)}</Text>
      <View style={s.lineButtons}>
        <Pressable hitSlop={2} accessibilityRole="button" onPress={onView} style={s.textButton} testID="guide-fit-carry-view">
          <Text style={s.textButtonLabel}>{guideFitText("GF-50", language)}</Text>
        </Pressable>
        <Pressable hitSlop={2} accessibilityRole="button" onPress={onRemove} style={s.textButton} testID="guide-fit-carry-remove">
          <Text style={s.textButtonLabel}>{guideFitText("GF-51", language)}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  box: { gap: 6, padding: 12, borderRadius: radius.card, backgroundColor: colors.cardDark, borderWidth: 1, borderColor: alpha(colors.gold, 0.25) },
  row: { minHeight: 48, flexDirection: "row", alignItems: "center", gap: 12 },
  title: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14, lineHeight: 20 },
  help: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 12.5, lineHeight: 18 },
  back: { minHeight: 44, justifyContent: "center" },
  backText: { color: colors.link, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 13.5, textDecorationLine: "underline" },
  line: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 4, paddingVertical: 4 },
  lineText: { flexShrink: 1, color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 12.5, lineHeight: 18 },
  lineButtons: { flexDirection: "row", gap: 4 },
  textButton: { minHeight: 44, minWidth: 44, paddingHorizontal: 10, alignItems: "center", justifyContent: "center" },
  textButtonLabel: { color: colors.link, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 13.5, textDecorationLine: "underline" }
});
