import { Pressable, StyleSheet, Text, View } from "react-native";
import { appearanceCopy } from "../../i18n";
import { layout, radius, typography, type Palette } from "../../theme";
import { useThemedStyles } from "../../themeContext";
import type { Language } from "../../types";

// One-time notice on Today (design theme-switch-2026-12-05): tells existing users that a Light
// appearance exists. Either button ends it for good on this phone.
export function ThemeNotice({ language, onTry, onLater }: { language: Language; onTry: () => void; onLater: () => void }) {
  const s = useThemedStyles(makeStyles);
  const copy = appearanceCopy(language);
  return (
    <View style={s.root} testID="theme-notice">
      <Text style={s.body}><Text style={s.lead}>{copy.noticeLead} </Text>{copy.noticeBody}</Text>
      <View style={s.actions}>
        <Pressable accessibilityRole="button" onPress={onTry} style={[s.button, s.primary]} testID="theme-notice-try">
          <Text style={s.primaryText}>{copy.noticeTry}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={onLater} style={s.button} testID="theme-notice-later">
          <Text style={s.secondaryText}>{copy.noticeLater}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  root: { gap: 10, padding: 14, marginBottom: 16, borderRadius: radius.card, borderWidth: 1, borderColor: colors.accentBorder, backgroundColor: colors.surfaceContainer },
  body: { color: colors.textBody, fontFamily: typography.bodyFontFamily, fontSize: 15, lineHeight: 22 },
  lead: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  button: { minHeight: layout.minimumTouchTarget, paddingHorizontal: 18, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.outline, alignItems: "center", justifyContent: "center" },
  primary: { backgroundColor: colors.ivory, borderColor: colors.ivory },
  primaryText: { color: colors.charcoal, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 15 },
  secondaryText: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 15 }
});
