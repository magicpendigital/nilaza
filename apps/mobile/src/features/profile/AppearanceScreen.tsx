import { Pressable, StyleSheet, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { appearanceCopy, appearanceOptionOrder, appearanceStatus, type AppearanceOption } from "../../i18n";
import { layout, typography, type Palette, type ThemeScheme } from "../../theme";
import { useTheme, useThemedStyles } from "../../themeContext";
import type { Language } from "../../types";

// Me > Appearance (design theme-switch-2026-12-05, board theme-sw-App-Settings).
// Three choices as one radio group; the choice applies at once and is kept on this phone only.
export type AppearanceScreenProps = {
  language: Language;
  value: AppearanceOption;
  /** Scheme currently shown for the choice (what "follow the phone" resolves to). */
  shownScheme: ThemeScheme;
  onChange: (value: AppearanceOption) => void;
  onBack: () => void;
};

const optionIcons: Record<AppearanceOption, keyof typeof Ionicons.glyphMap> = {
  light: "sunny-outline",
  dark: "moon-outline",
  system: "phone-portrait-outline"
};

export function AppearanceScreen({ language, value, shownScheme, onChange, onBack }: AppearanceScreenProps) {
  const { colors } = useTheme();
  const s = useThemedStyles(makeStyles);
  const copy = appearanceCopy(language);
  return (
    <View style={s.root}>
      <Pressable accessibilityRole="button" accessibilityLabel={copy.back} onPress={onBack} style={s.back} testID="appearance-back">
        <Ionicons name="chevron-back" size={20} color={colors.link} />
        <Text style={s.backText}>{copy.back}</Text>
      </Pressable>
      <Text style={s.title} accessibilityRole="header">{copy.title}</Text>
      <View accessibilityRole="radiogroup" accessibilityLabel={copy.groupLabel} style={s.group}>
        {appearanceOptionOrder.map((option) => {
          const selected = option === value;
          const text = copy.options[option];
          return (
            <Pressable
              key={option}
              testID={`appearance-option-${option}`}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              accessibilityLabel={`${text.title}. ${text.description}`}
              onPress={() => { if (!selected) onChange(option); }}
              style={[s.option, selected && s.optionSelected]}
            >
              <View style={[s.dot, selected && s.dotSelected]}>{selected ? <View style={s.dotInner} /> : null}</View>
              <View style={s.optionCopy}>
                <Text style={s.optionTitle}>{text.title}</Text>
                <Text style={s.optionDescription}>{text.description}</Text>
              </View>
              <Ionicons name={optionIcons[option]} size={22} color={colors.gold} />
            </Pressable>
          );
        })}
      </View>
      <Text style={s.status} accessibilityLiveRegion="polite" testID="appearance-status">{appearanceStatus(value, shownScheme, language)}</Text>
      <Text style={s.note}>{copy.alwaysDarkNote}</Text>
      <Text style={s.note}>{copy.deviceOnlyNote}</Text>
    </View>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  root: { gap: 12, paddingTop: 8 },
  back: { minHeight: layout.minimumTouchTarget, flexDirection: "row", alignItems: "center", gap: 4, alignSelf: "flex-start", paddingRight: 12 },
  backText: { color: colors.link, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 15 },
  title: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 32, lineHeight: 38 },
  group: { gap: 10, marginTop: 4 },
  option: {
    minHeight: 64, flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 15, paddingVertical: 11,
    borderRadius: 16, borderWidth: 1, borderColor: colors.outline, backgroundColor: colors.surfaceContainer
  },
  // Selected keeps the same size: 2px border with 1px less padding.
  optionSelected: { borderWidth: 2, borderColor: colors.gold, backgroundColor: colors.selection, paddingHorizontal: 14, paddingVertical: 10 },
  dot: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.outline, alignItems: "center", justifyContent: "center" },
  dotSelected: { borderColor: colors.gold },
  dotInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.gold },
  optionCopy: { flex: 1, minWidth: 0 },
  optionTitle: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 16, lineHeight: 22 },
  optionDescription: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 13.5, lineHeight: 19, marginTop: 2 },
  status: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 15, lineHeight: 22, marginTop: 6 },
  note: { color: colors.textMid, fontFamily: typography.bodyFontFamily, fontSize: 15, lineHeight: 22 }
});
