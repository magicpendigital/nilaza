import Ionicons from "@expo/vector-icons/Ionicons";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useFonts } from "expo-font";
import { EBGaramond_400Regular } from "@expo-google-fonts/eb-garamond";
import { HankenGrotesk_400Regular, HankenGrotesk_500Medium, HankenGrotesk_600SemiBold } from "@expo-google-fonts/hanken-grotesk";

import { FlexCard, FlexLargeTextOverride, FlexRail, type FlexCardItem } from "../../a2ui";
import type { Palette } from "../../theme";
import { ThemeProvider, useTheme, useThemedStyles } from "../../themeContext";
import { getFeatureVisual } from "../../visualAssets";

// Dev-only review page (/__preview/flex-card): the flexible card kinds and the rail of boards flex0-Zodiac, flex0-Invite and flex0-Rail.
// Sample strings only (the zodiac and invite wording is the draft of 17/12/2026, not approved app copy). No account, no storage, no backend.
// The "large text" switch forces the large-text LAYOUT (frame 96 x 144, invite without its sentence); text itself does not grow on the web, so real 150% needs a phone.
const NBSP_ARROW = "\u00a0→";
const zodiac = {
  label: "Từ ngày sinh bạn đã nhập, một góc nhìn",
  items: [
    { id: "capricorn", visual: "astrology-capricorn-v2" as const, title: "Ma Kết hôm nay", body: "Thường gắn với sự kiên trì. Hôm nay, bạn muốn giữ đều đặn việc gì?" },
    { id: "libra", visual: "astrology-libra-v2" as const, title: "Thiên Bình hôm nay", body: "Thường gắn với sự cân bằng. Hôm nay, điều gì giúp bạn thấy cân bằng?" },
    { id: "scorpio", visual: "astrology-scorpio-v2" as const, title: "Bọ Cạp hôm nay", body: "Thường gắn với chiều sâu. Hôm nay, bạn muốn nhìn kỹ điều gì?" }
  ]
};
const noop = () => undefined;

function contentCards(): FlexCardItem[] {
  return [
    { key: "tarot", card: { kind: "vertical", image: getFeatureVisual("tarot"), title: "Trải bài về bản thân", body: "Lắng nghe điều đang ở trong lòng", action: `Trải bài${NBSP_ARROW}`, onPress: noop } },
    { key: "ask", card: { kind: "compact", icon: <Ionicons name="chatbubble-ellipses-outline" size={20} color="#9FD3CF" />, title: "Nói điều trong lòng", action: `Hỏi Nilaza${NBSP_ARROW}`, onPress: noop } },
    { key: "write", card: { kind: "compact", icon: <Ionicons name="book-outline" size={20} color="#C9828D" />, title: "Viết cho chính mình", action: `Viết vào nhật ký${NBSP_ARROW}`, onPress: noop } }
  ];
}
const zodiacCard = (index = 0): FlexCardItem => ({ key: `zodiac-${zodiac.items[index].id}`, card: { kind: "horizontal", image: getFeatureVisual(zodiac.items[index].visual), label: zodiac.label, title: zodiac.items[index].title, body: zodiac.items[index].body, action: `Xem${NBSP_ARROW}`, onPress: noop } });
const inviteCard: FlexCardItem = { key: "invite", card: { kind: "invite", kicker: "Cung hoàng đạo", title: "Một câu hỏi nhẹ nhàng theo cung của bạn", explanation: "Nhập ngày sinh để Nilaza tính cung Mặt Trời của bạn. Ví dụ:", example: "«Hôm nay, bạn muốn giữ đều đặn việc gì?»", primaryLabel: "Thêm ngày sinh", onPrimary: noop, laterLabel: "Để sau", onLater: noop } };

function Switch<T extends string | number | boolean>({ label, value, options, onChange }: { label: string; value: T; options: Array<{ value: T; text: string }>; onChange: (value: T) => void }) {
  const s = useThemedStyles(makeStyles);
  return (
    <View style={s.switchRow}>
      <Text style={s.switchLabel}>{label}</Text>
      {options.map((option) => (
        <Pressable key={String(option.value)} accessibilityRole="button" accessibilityState={{ selected: option.value === value }} onPress={() => onChange(option.value)} style={[s.chip, option.value === value && s.chipOn]}>
          <Text style={[s.chipText, option.value === value && s.chipTextOn]}>{option.text}</Text>
        </Pressable>
      ))}
    </View>
  );
}

function Screen({ scheme, setScheme }: { scheme: "dark" | "light"; setScheme: (scheme: "dark" | "light") => void }) {
  const { colors } = useTheme();
  const s = useThemedStyles(makeStyles);
  const [phone, setPhone] = useState<360 | 390>(390);
  const [large, setLarge] = useState(false);
  return (
    <FlexLargeTextOverride.Provider value={large}>
      <View style={{ flex: 1, backgroundColor: colors.charcoal }}>
        <ScrollView contentContainerStyle={s.page}>
          <Text style={s.note}>XEM THỬ NỘI BỘ · thẻ linh hoạt bước 2 · chữ mẫu, chưa phải nội dung app</Text>
          <Switch label="Giao diện" value={scheme} options={[{ value: "dark", text: "Tối" }, { value: "light", text: "Sáng" }]} onChange={setScheme} />
          <Switch label="Khung máy" value={phone} options={[{ value: 360, text: "360" }, { value: 390, text: "390" }]} onChange={setPhone} />
          <Switch label="Bố cục chữ lớn" value={large} options={[{ value: false, text: "100%" }, { value: true, text: "150%" }]} onChange={setLarge} />
          <Text style={s.note}>«150%» chỉ đổi bố cục (ảnh 96×144, thẻ mời bỏ câu giải thích). Chữ chỉ to thật trên điện thoại có cỡ chữ lớn.</Text>

          <View style={[s.phone, { width: phone }]}>
            <Text style={s.kicker}>Có ngày sinh · hàng thẻ</Text>
            <FlexRail testID="rail-with-birth" items={[...contentCards(), zodiacCard(0)]} />
            <Text style={s.kicker}>Chưa có ngày sinh · hàng thẻ</Text>
            <FlexRail testID="rail-no-birth" items={[...contentCards(), inviteCard]} />
            <Text style={s.kicker}>Ba cung, thẻ Ngang đứng riêng</Text>
            <View style={s.stack}>{zodiac.items.map((_, index) => <FlexCard key={index} {...zodiacCard(index).card} />)}</View>
            <Text style={s.kicker}>Thẻ mời đứng riêng</Text>
            <FlexCard {...inviteCard.card} />
          </View>
        </ScrollView>
      </View>
    </FlexLargeTextOverride.Provider>
  );
}

export default function FlexCardPreview() {
  const [loaded, error] = useFonts({ EBGaramond_400Regular, HankenGrotesk_400Regular, HankenGrotesk_500Medium, HankenGrotesk_600SemiBold });
  const [scheme, setScheme] = useState<"dark" | "light">("dark");
  if (!loaded && !error) return <Text>Loading fonts…</Text>;
  return <ThemeProvider key={scheme} initialPreference={scheme}><Screen scheme={scheme} setScheme={setScheme} /></ThemeProvider>;
}

function makeStyles(colors: Palette) {
  return StyleSheet.create({
    page: { padding: 20, paddingBottom: 60, gap: 14 },
    note: { color: colors.textSmall, fontSize: 12.5, lineHeight: 17 },
    switchRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 8 },
    switchLabel: { color: colors.ivory, fontSize: 13, minWidth: 110 },
    chip: { minHeight: 44, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1, borderColor: colors.outline, justifyContent: "center" },
    chipOn: { backgroundColor: colors.ivory, borderColor: colors.ivory },
    chipText: { color: colors.textBody, fontSize: 13 },
    chipTextOn: { color: colors.charcoal },
    phone: { alignSelf: "flex-start", paddingHorizontal: 20, paddingVertical: 12, gap: 12, borderWidth: 1, borderColor: colors.border, borderStyle: "dashed", overflow: "hidden" },
    kicker: { color: colors.labelGold, fontSize: 11, letterSpacing: 1.5, textTransform: "uppercase" },
    stack: { gap: 12 }
  });
}
