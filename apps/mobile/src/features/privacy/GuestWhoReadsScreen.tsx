import { Pressable, StyleSheet, Text, View } from "react-native";
import { radius, typography, type Palette } from "../../theme";
import { useThemedStyles } from "../../themeContext";
import type { Language } from "../../types";
import { guestWhoReadsCopy, guestWhoReadsLanguage, type GuestWhoReadsKey } from "./guestWhoReadsCopy";

/**
 * «Ai đọc được chuyện bạn kể» for guests (C4 frame Pri-V2-35, opened from the «Xem thử Nilaza» top bar).
 * Owner design 14/12/2026, copy 17/12/2026, entry point and preview 19/12/2026. Presentational only: the parent scrolls
 * and owns Back. No buy button, countdown or promotion; 115 is the only urgent-help line. The only action is the
 * create-account button the guest dock already offers.
 */
const sections: { name: string; title: GuestWhoReadsKey; body: GuestWhoReadsKey }[] = [
  { name: "can", title: "c4.v2.can.title", body: "c4.v2.can.body" },
  { name: "ai", title: "c4.ai.title", body: "c4.v2.ai.body" },
  { name: "draw", title: "c4.v2.draw.title", body: "c4.v2.draw.body" },
  { name: "where", title: "c4.v2.where.title", body: "c4.v2.where.body" },
  { name: "delete", title: "c4.delete.title", body: "c4.v2.delete.body" },
  { name: "help", title: "c4.help.title", body: "c4.help.body" }
];

export function GuestWhoReadsScreen({ language, onCreateAccount }: { language: Language; onCreateAccount: () => void }) {
  const s = useThemedStyles(makeStyles);
  const t = guestWhoReadsCopy[guestWhoReadsLanguage(language)];
  const paragraphs = (text: string) => text.split("\n\n").map((paragraph, i) => <Text key={i} style={s.body}>{paragraph}</Text>);

  return (
    <View style={s.root} testID="guest-who-reads-screen">
      <View style={s.intro}>
        <Text style={s.kicker}>{t["c4.kicker"]}</Text>
        <Text style={s.heading} accessibilityRole="header">{t["c4.heading"]}</Text>
        {paragraphs(t["c4.v2.summary"])}
      </View>

      {sections.map((section) => (
        <View key={section.name} style={s.card} testID={`guest-who-reads-section-${section.name}`}>
          <Text style={s.title} accessibilityRole="header">{t[section.title]}</Text>
          {paragraphs(t[section.body])}
        </View>
      ))}

      <Pressable accessibilityRole="button" onPress={onCreateAccount} style={s.button} testID="guest-who-reads-create-account">
        <Text style={s.buttonText}>{t["c4.link.createAccount"]}</Text>
      </Pressable>
    </View>
  );
}

// No fixed heights and no line limits: every line wraps at large font sizes.
const makeStyles = (colors: Palette) => StyleSheet.create({
  root: { gap: 12, marginBottom: 16 },
  intro: { gap: 8 },
  kicker: { color: colors.labelGold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 12, lineHeight: 16, letterSpacing: 1 },
  heading: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 24, lineHeight: 30 },
  card: { borderRadius: radius.card, backgroundColor: colors.cardDark, padding: 14, gap: 8 },
  title: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 19, lineHeight: 25 },
  body: { color: colors.textBody, fontFamily: typography.bodyFontFamily, fontSize: 14, lineHeight: 20 },
  button: { minHeight: 52, borderRadius: radius.pill, backgroundColor: colors.ivory, alignItems: "center", justifyContent: "center", marginTop: 4 },
  buttonText: { color: colors.charcoal, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 15.5 }
});
