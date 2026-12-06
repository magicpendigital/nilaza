import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { appearanceCopy } from "../../i18n";
import { layout, radius, typography, type Palette } from "../../theme";
import { useTheme, useThemedStyles } from "../../themeContext";
import type { Language } from "../../types";

/** "done" once the user answered the hint on this phone. Device-only, like the appearance choice. */
export const deviceCardsDarkHintKey = "nilaza.device.themeCardsHint";

// One-time hint under the drawn cards (design theme-switch-2026-12-05): in the Light appearance the
// card artwork still sits on a dark ground. Shown only in Light, until "Got it" is pressed once.
export function CardsDarkHint({ language }: { language: Language }) {
  const { scheme } = useTheme();
  const s = useThemedStyles(makeStyles);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (scheme !== "light") { setVisible(false); return; }
    let active = true;
    AsyncStorage.getItem(deviceCardsDarkHintKey)
      .then((value) => { if (active && value !== "done") setVisible(true); })
      .catch(() => undefined);
    return () => { active = false; };
  }, [scheme]);

  if (!visible) return null;
  const copy = appearanceCopy(language);
  const dismiss = () => {
    setVisible(false);
    AsyncStorage.setItem(deviceCardsDarkHintKey, "done").catch(() => undefined);
  };
  return (
    <View style={s.root} testID="cards-dark-hint">
      <Text style={s.body}>{copy.cardsDarkHint}</Text>
      <Pressable accessibilityRole="button" onPress={dismiss} style={s.button} testID="cards-dark-hint-ok">
        <Text style={s.buttonText}>{copy.understood}</Text>
      </Pressable>
    </View>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  root: { gap: 10, padding: 14, marginTop: 12, borderRadius: radius.card, borderWidth: 1, borderColor: colors.accentBorder, backgroundColor: colors.surfaceContainer },
  body: { color: colors.textBody, fontFamily: typography.bodyFontFamily, fontSize: 15, lineHeight: 22 },
  button: { alignSelf: "flex-start", minHeight: layout.minimumTouchTarget, paddingHorizontal: 18, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.outline, alignItems: "center", justifyContent: "center" },
  buttonText: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 15 }
});
