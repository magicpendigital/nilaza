import { StyleSheet, Text, View } from "react-native";
import { StatusChip } from "../../a2ui";
import { radius, typography, type Palette } from "../../theme";
import { useThemedStyles } from "../../themeContext";
import type { Language } from "../../types";
import { buildWhoReadsModel, whoReadsLanguage, type WhoReadsBlock, type WhoReadsLine } from "./whoReadsCopy";

/**
 * «Ai đọc được chuyện bạn kể» (Tôi › Riêng tư & dữ liệu, C4 trimmed for signed-in users).
 * Owner design 14/12/2026, copy 17/12/2026, trimmed version 18/12/2026. Presentational only: the parent scrolls.
 * No buy button, countdown or promotion; 115 is the only urgent-help line.
 */
export function WhoReadsScreen({ language, providerNames, supportEmail, showHeader = true }: {
  language: Language;
  /** Defaults to packages/agent-config/ai-provider-disclosure.json. */
  providerNames?: string[];
  /** Public support address from the build configuration; missing or empty shows the shorter fallback sentence. */
  supportEmail?: string;
  /** False when the sub-screen top bar already shows the title. Kicker and heading are always shown. */
  showHeader?: boolean;
}) {
  const s = useThemedStyles(makeStyles);
  const model = buildWhoReadsModel(whoReadsLanguage(language), { providerNames, supportEmail });

  // Status chips are words, not colour only; TalkBack reads the same words.
  const chip = (line: WhoReadsLine) => (
    <View key={`chip-${line.k}`} style={s.chipWrap} accessible accessibilityLabel={line.text}>
      <StatusChip label={line.text} />
    </View>
  );

  const block = (item: WhoReadsBlock, index: number) => {
    switch (item.kind) {
      case "text":
        return (
          <View key={`${item.line.k}-${index}`} style={s.textBlock}>
            {item.chip ? chip(item.chip) : null}
            {item.line.text.split("\n\n").map((paragraph, i) => (
              <Text key={i} style={s.body}>{paragraph}</Text>
            ))}
          </View>
        );
      case "bullets":
        return (
          <View key={`bullets-${index}`} style={s.bullets}>
            {item.items.map((line) => (
              <View key={line.k} style={s.bulletRow}>
                <Text style={s.bulletDot} importantForAccessibility="no" accessibilityElementsHidden>{"•"}</Text>
                <Text style={[s.body, s.flex]}>{line.text}</Text>
              </View>
            ))}
          </View>
        );
      case "row":
        return (
          <View key={`${item.label.k}-${index}`} style={s.row}>
            <Text style={s.rowLabel}>{item.label.text}</Text>
            {chip(item.chip)}
            <Text style={s.body}>{item.body.text}</Text>
          </View>
        );
    }
  };

  return (
    <View style={s.root} testID="who-reads-screen">
      {showHeader ? <Text style={s.header} accessibilityRole="header">{model.title.text}</Text> : null}

      <View style={s.intro}>
        <Text style={s.kicker}>{model.kicker.text}</Text>
        <Text style={s.heading} accessibilityRole="header">{model.heading.text}</Text>
        <Text style={s.body}>{model.summary.text}</Text>
      </View>

      {model.sections.map((section) => (
        <View key={section.name} style={s.card} testID={`who-reads-section-${section.name}`}>
          <Text style={s.title} accessibilityRole="header">{section.title.text}</Text>
          {section.chip ? chip(section.chip) : null}
          {section.blocks.map(block)}
        </View>
      ))}
    </View>
  );
}

// No fixed heights and no line limits: every line wraps at large font sizes.
const makeStyles = (colors: Palette) => StyleSheet.create({
  root: { gap: 12, marginBottom: 16 },
  flex: { flex: 1, minWidth: 0 },
  header: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 28, lineHeight: 34 },
  intro: { gap: 8 },
  kicker: { color: colors.labelGold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 12, lineHeight: 16, letterSpacing: 1 },
  heading: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 24, lineHeight: 30 },
  card: { borderRadius: radius.card, backgroundColor: colors.cardDark, padding: 14, gap: 10 },
  title: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 19, lineHeight: 25 },
  chipWrap: { flexDirection: "row", flexWrap: "wrap" },
  textBlock: { gap: 8 },
  body: { color: colors.textBody, fontFamily: typography.bodyFontFamily, fontSize: 14, lineHeight: 20 },
  bullets: { gap: 6 },
  bulletRow: { flexDirection: "row", gap: 8 },
  bulletDot: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 14, lineHeight: 20 },
  row: { gap: 6, paddingTop: 10, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.hairline },
  rowLabel: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14.5, lineHeight: 20 },
});
