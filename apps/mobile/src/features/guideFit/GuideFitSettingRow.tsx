import { Pressable, StyleSheet, Switch, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { layout, typography, type Palette } from "../../theme";
import { useTheme, useThemedStyles } from "../../themeContext";
import type { Language } from "../../types";
import { GUIDE_FIT_MESSAGE_COUNT } from "./gates";
import { splitDataLink } from "./GuideFitSheets";
import { guideFitText } from "./text";

// GR1 (2026-12-08), board gf-Sheet-Settings: Tôi → Cá nhân hóa → "Gợi ý người dẫn và hội đồng". The same switch as the one
// in the "Why?" sheet. While it is off the app sends no scoring request at all, and the line under it says so (GF-40).

export type GuideFitSettingRowProps = {
  language: Language;
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
  onOpenData: () => void;
};

export function GuideFitSettingRow({ language, enabled, onToggle, onOpenData }: GuideFitSettingRowProps) {
  const { colors } = useTheme();
  const s = useThemedStyles(makeStyles);
  const title = guideFitText("GF-13", language);
  const detail = enabled ? guideFitText("GF-14", language).replace("{N}", String(GUIDE_FIT_MESSAGE_COUNT)) : guideFitText("GF-40", language);
  const { lead, link } = splitDataLink(detail, language);
  return (
    <View style={s.row} testID="profile-guide-fit-row">
      <Ionicons name="compass-outline" size={19} color={colors.gold} />
      <View style={s.flex}>
        <Text style={s.title}>{title}</Text>
        <Text style={s.detail}>{lead}</Text>
        {link ? (
          <Pressable hitSlop={2} accessibilityRole="link" onPress={onOpenData} style={s.link} testID="profile-guide-fit-link">
            <Text style={s.linkText}>{link}</Text>
          </Pressable>
        ) : null}
      </View>
      <Switch
        accessibilityLabel={title}
        value={enabled}
        onValueChange={onToggle}
        trackColor={{ true: colors.gold, false: colors.trackOff }}
        thumbColor={colors.onTeal}
        testID="profile-guide-fit-switch"
      />
    </View>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  row: { minHeight: layout.minimumTouchTarget + 12, paddingHorizontal: 14, paddingVertical: 10, flexDirection: "row", alignItems: "center", gap: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.hairline },
  title: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14.5 },
  detail: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 12.5, lineHeight: 18 },
  link: { minHeight: 44, justifyContent: "center" },
  linkText: { color: colors.link, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 13, textDecorationLine: "underline" }
});
