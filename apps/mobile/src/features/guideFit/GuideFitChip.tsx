import { Image, Pressable, StyleSheet, Text, View, type ImageSourcePropType } from "react-native";
import { alpha, radius, typography, type Palette } from "../../theme";
import { useThemedStyles } from "../../themeContext";
import type { Language } from "../../types";
import type { GuideFitCopyId } from "./copy";
import { guideFitText } from "./text";

// GR1 (2026-12-08), board gf-Chip-Guide: one quiet line under the guide's reply. It is Nilaza speaking, not the guide:
// the label says so. No sound, no haptics, no motion. The two buttons are the same size and stack when the row is narrow.

export type GuideFitChipProps = {
  language: Language;
  /** "topic" names the topic (GF-02); "name" names only the guide (GF-26), used for every sensitive topic. */
  variant: "topic" | "name";
  /** Fixed label text for the topic variant (GF-18..GF-25), already in the reader's language. */
  topicLabel?: string;
  guideName: string;
  /** One line about the guide the chip points to. */
  guideLine: string;
  avatar: ImageSourcePropType;
  /** The one-time line "to turn these off, tap Why?" (GF-34). */
  showHint: boolean;
  onOpen: () => void;
  onStay: () => void;
  onWhy: () => void;
};

export function GuideFitChip({ language, variant, topicLabel, guideName, guideLine, avatar, showHint, onOpen, onStay, onWhy }: GuideFitChipProps) {
  const s = useThemedStyles(makeStyles);
  const copy = (id: GuideFitCopyId) => guideFitText(id, language);
  const body = variant === "topic" && topicLabel
    ? copy("GF-02").replace("{chủ đề}", topicLabel).replace("{topic}", topicLabel).replace("{tên}", guideName).replace("{name}", guideName)
    : copy("GF-26").replace("{tên}", guideName).replace("{name}", guideName);
  return (
    <View style={s.chip} testID="guide-fit-chip" accessibilityLabel={copy("GF-01")}>
      <View style={s.head}>
        <Text style={s.label} accessibilityRole="header">{copy("GF-01")}</Text>
        <Pressable hitSlop={2} accessibilityRole="button" accessibilityLabel={copy("GF-27")} onPress={onWhy} style={s.why} testID="guide-fit-why">
          <Text style={s.whyText}>{copy("GF-27")}</Text>
        </Pressable>
      </View>
      <Text style={s.body}>{body}</Text>
      <View style={s.guide}>
        <Image source={avatar} style={s.avatar} accessibilityIgnoresInvertColors />
        <Text style={s.guideLine} numberOfLines={3}>{guideLine}</Text>
      </View>
      <View style={s.buttons}>
        <Pressable accessibilityRole="button" onPress={onOpen} style={s.button} testID="guide-fit-open">
          <Text style={s.buttonText}>{copy("GF-03")}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={onStay} style={s.button} testID="guide-fit-stay">
          <Text style={s.buttonText}>{copy("GF-04")}</Text>
        </Pressable>
      </View>
      {showHint ? <Text style={s.hint}>{copy("GF-34")}</Text> : null}
    </View>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  chip: { marginTop: 8, padding: 12, gap: 8, borderRadius: radius.card, borderWidth: 1, borderColor: alpha(colors.gold, 0.35), backgroundColor: colors.cardDark },
  head: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  label: { flexShrink: 1, color: colors.labelGold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 12, letterSpacing: 0.4 },
  why: { minHeight: 44, minWidth: 44, paddingHorizontal: 12, alignItems: "center", justifyContent: "center" },
  whyText: { color: colors.link, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 13.5, textDecorationLine: "underline" },
  body: { color: colors.textBody, fontFamily: typography.bodyFontFamily, fontSize: 14, lineHeight: 21 },
  guide: { flexDirection: "row", alignItems: "center", gap: 10 },
  avatar: { width: 36, height: 36, borderRadius: 18 },
  guideLine: { flex: 1, minWidth: 0, color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 12.5, lineHeight: 18 },
  // Both buttons share one style, so they are always the same size; they wrap under each other on a narrow row.
  buttons: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  button: { flexGrow: 1, flexBasis: 140, minHeight: 48, paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.outline, alignItems: "center", justifyContent: "center" },
  buttonText: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14, textAlign: "center" },
  hint: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 12, lineHeight: 17 }
});
