import { useState, type ReactNode } from "react";
import { Image, type ImageSourcePropType, Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { layout, radius, typography, type Palette } from "../../theme";
import { useTheme, useThemedStyles } from "../../themeContext";
import type { Language } from "../../types";
import type { GuideProfile } from "../chat/guideRoster";

// Guide detail page, persona roster v4 (Owner-approved boards persona-v4-Detail and Detail-2, 10/12/2026): hero with back button,
// role · voice, name + "AI" chip + ⓘ, nickname, promise, Thử hỏi, three steps, voice sample, source, related guides,
// and the row that opens the "Về {Name} AI" sheet. A section is drawn only when the approved data has text for it.
export type GuideDetailRelated = {
  id: string;
  name: string;
  role: string;
  voice: string;
  tagline: string;
  accent: string;
  thumbnail: ImageSourcePropType;
  onPress: () => void;
};

export function GuideDetail({ language, name, profile, cover, coverTint, locked, related, showCouncil, onOpenCouncil, onBack, onAsk, children }: {
  language: Language;
  name: string;
  profile: GuideProfile;
  cover: ImageSourcePropType;
  coverTint?: string;
  /** Needs a plan the viewer does not have: the hero is shorter and "Thử hỏi" is shown as examples only. */
  locked: boolean;
  related: GuideDetailRelated[];
  /** A topic page for decisions also offers the Council. */
  showCouncil: boolean;
  onOpenCouncil: () => void;
  onBack: () => void;
  /** A "Thử hỏi" tap: the chat opens with the sentence already in the box (never sent for the reader). */
  onAsk: (prompt: string) => void;
  /** Extra rows kept from the old page (for example the book-quote link), drawn after the source. */
  children?: ReactNode;
}) {
  const { colors } = useTheme();
  const s = useThemedStyles(makeStyles);
  const vi = language === "vi";
  const [infoOpen, setInfoOpen] = useState(false);
  const detail = profile.detail;
  const basisLabel = detail?.alsoFits.basis ? needBasis(detail.alsoFits.basis, language) : "";

  return (
    <View style={s.root}>
      <View style={[s.hero, locked && s.heroLocked]}>
        <Image source={cover} style={s.heroImage} resizeMode="cover" />
        {coverTint ? <View style={[s.heroFill, { backgroundColor: coverTint, opacity: 0.32 }]} /> : null}
        <Pressable accessibilityRole="button" accessibilityLabel={vi ? "Quay lại" : "Back"} onPress={onBack} style={s.back}>
          <Ionicons name="arrow-back-outline" size={22} color={colors.gold} />
        </Pressable>
      </View>

      <View style={s.vtagRow}>
        <View style={[s.dot, { backgroundColor: profile.accent }]} />
        <Text style={s.vtag}>{profile.role} · {profile.voice}</Text>
      </View>
      <View style={s.nameRow}>
        <Text accessibilityRole="header" style={s.name}>{name}</Text>
        <View style={s.aiChip}><Text style={s.aiChipText}>AI</Text></View>
        <Pressable testID="guide-info-button" accessibilityRole="button" accessibilityLabel={profile.info.title} onPress={() => setInfoOpen(true)} style={s.infoButton}>
          <Ionicons name="information-circle-outline" size={22} color={colors.gold} />
        </Pressable>
      </View>
      <Text style={s.tagline}>{profile.tagline}</Text>

      {detail?.promise ? <Text style={s.promise}>{detail.promise}</Text> : null}
      {detail?.promiseNote ? <Text style={s.meta}>{detail.promiseNote}</Text> : null}

      {detail && detail.tryAsking.length ? (
        <View style={s.section}>
          <Text accessibilityRole="header" style={s.sectionTitle}>{vi ? "Thử hỏi" : "Try asking"}</Text>
          {detail.tryAsking.map((prompt) => (locked ? (
            <View key={prompt} style={s.ask}><Ionicons name="chatbubble-outline" size={16} color={colors.textFaint} /><Text style={s.askText}>{prompt}</Text></View>
          ) : (
            <Pressable key={prompt} accessibilityRole="button"
              accessibilityLabel={vi ? `Thử hỏi: ${prompt}. Câu sẽ được điền sẵn vào ô chat.` : `Try asking: ${prompt}. The sentence will be filled into the chat box.`}
              onPress={() => onAsk(prompt)} style={s.ask}>
              <Ionicons name="chatbubble-outline" size={16} color={colors.gold} />
              <Text style={s.askText}>{prompt}</Text>
            </Pressable>
          )))}
        </View>
      ) : null}

      {detail && detail.steps.length ? (
        <View style={s.section}>
          <Text accessibilityRole="header" style={s.sectionTitle}>{detail.stepsTitle ?? (vi ? `Cách ${name} cùng bạn đi` : `How ${name} works with you`)}</Text>
          {detail.steps.map((step, index) => (
            <View key={step.label} style={s.step}>
              <View style={s.stepNumber}><Text style={s.stepNumberText}>{index + 1}</Text></View>
              <Text style={s.stepText}><Text style={s.stepLabel}>{step.label}. </Text>{step.text}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {detail?.voiceSample ? (
        <View style={s.section}>
          <Text accessibilityRole="header" style={s.sectionTitle}>{vi ? "Nghe thử giọng" : "Hear the voice"}</Text>
          <View style={s.quote}>
            <Text style={s.quoteText}>“{detail.voiceSample.text}”</Text>
            <Text style={s.meta}>{detail.voiceSample.note ?? (vi ? "Câu mẫu do Nilaza viết." : "A sample line written by Nilaza.")}</Text>
          </View>
        </View>
      ) : null}

      {detail?.source ? (
        <View style={s.section}>
          <Text accessibilityRole="header" style={s.sectionTitle}>{vi ? "Lấy cảm hứng từ" : "Inspired by"}</Text>
          <Text style={s.body}>{detail.source.lead}</Text>
          <View style={s.work}>
            <Text style={s.workTitle}>{detail.source.title}</Text>
            <Text style={s.meta}>{detail.source.note}</Text>
          </View>
        </View>
      ) : null}

      {children}

      {related.length || showCouncil ? (
        <View style={s.section}>
          <Text accessibilityRole="header" style={s.sectionTitle}>{vi ? "Cũng có thể hợp" : "May also fit"}</Text>
          {basisLabel ? <Text style={s.meta}>{vi ? `Cùng chuyện «${basisLabel}», giọng khác.` : `Same topic “${basisLabel}”, a different voice.`}</Text> : null}
          {related.map((item) => (
            <Pressable key={item.id} accessibilityRole="button" accessibilityLabel={`${item.name} AI. ${item.role}, ${item.voice}. ${item.tagline}`} onPress={item.onPress} style={s.related}>
              <Image source={item.thumbnail} style={s.relatedThumb} />
              <View style={s.flex}>
                <View style={s.vtagRow}>
                  <View style={[s.dot, { backgroundColor: item.accent }]} />
                  <Text style={s.vtag}>{item.role} · {item.voice}</Text>
                </View>
                <Text style={s.relatedName}>{item.name}</Text>
                <Text style={s.meta}>{item.tagline}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
            </Pressable>
          ))}
          {showCouncil ? (
            <Pressable accessibilityRole="button" onPress={onOpenCouncil} style={s.related}>
              <Ionicons name="people-outline" size={26} color={colors.gold} />
              <View style={s.flex}>
                <Text style={s.relatedName}>{vi ? "Hội đồng" : "Council"}</Text>
                <Text style={s.meta}>{vi ? "Nhiều người dẫn cùng soi một quyết định của bạn" : "Several guides look at one decision with you"}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
            </Pressable>
          ) : null}
        </View>
      ) : null}

      <Pressable testID="guide-about-row" accessibilityRole="button" onPress={() => setInfoOpen(true)} style={s.about}>
        <Ionicons name="shield-checkmark-outline" size={20} color={colors.gold} />
        <Text style={[s.aboutText, s.flex]}>{vi ? "Về người dẫn AI này, riêng tư và cách báo cáo" : "About this AI guide, privacy and how to report"}</Text>
        <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
      </Pressable>

      <Modal visible={infoOpen} transparent animationType="fade" onRequestClose={() => setInfoOpen(false)}>
        <View style={s.sheetScrim}>
          <View testID="guide-info-sheet" accessibilityViewIsModal style={s.sheet}>
            <Text accessibilityRole="header" style={s.sheetTitle}>{profile.info.title}</Text>
            <ScrollView style={s.sheetScroll} contentContainerStyle={s.sheetBody}>
              {profile.info.lines.map((line) => (
                <Text key={line.key} style={[s.body, line.key === "emergency" && s.emergency]}>{line.text}</Text>
              ))}
            </ScrollView>
            <Pressable accessibilityRole="button" onPress={() => setInfoOpen(false)} style={s.sheetButton}>
              <Text style={s.sheetButtonText}>{profile.info.dismiss}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function needBasis(id: string, language: Language) {
  const vi = language === "vi";
  const labels: Record<string, [string, string]> = {
    love: ["Tình cảm", "Love"], work: ["Công việc", "Work"], decision: ["Quyết định", "Decisions"], tired: ["Mệt mỏi", "Worn out"],
    calm: ["Bình tâm", "Calm"], self: ["Hiểu mình", "Know yourself"], family: ["Gia đình", "Family"], astrology: ["Chiêm tinh", "Astrology"]
  };
  const entry = labels[id];
  return entry ? entry[vi ? 0 : 1] : "";
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  root: { gap: 10, paddingBottom: 110 },
  flex: { flex: 1, minWidth: 0 },
  hero: { height: 300, borderRadius: radius.card, overflow: "hidden", backgroundColor: colors.cardDark },
  heroLocked: { height: 216 },
  heroImage: { width: "100%", height: "100%" },
  heroFill: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
  back: { position: "absolute", top: 12, left: 12, width: layout.minimumTouchTarget, height: layout.minimumTouchTarget, borderRadius: radius.pill, backgroundColor: colors.charcoal, borderWidth: 1, borderColor: colors.accentBorder, alignItems: "center", justifyContent: "center" },
  vtagRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  vtag: { flexShrink: 1, color: colors.textSmall, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 11, lineHeight: 15, letterSpacing: 0.8, textTransform: "uppercase" },
  nameRow: { flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" },
  name: { flexShrink: 1, color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 32, lineHeight: 38 },
  aiChip: { paddingHorizontal: 8, minHeight: 22, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.accentBorder, alignItems: "center", justifyContent: "center" },
  aiChipText: { color: colors.labelGold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 12, lineHeight: 16 },
  infoButton: { width: layout.minimumTouchTarget, height: layout.minimumTouchTarget, alignItems: "center", justifyContent: "center" },
  tagline: { color: colors.textBody, fontFamily: typography.headlineRegularFontFamily, fontStyle: "italic", fontSize: 18, lineHeight: 25 },
  promise: { color: colors.ivory, fontFamily: typography.bodyFontFamily, fontSize: 16, lineHeight: 24, marginTop: 4 },
  meta: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 12.5, lineHeight: 18 },
  body: { color: colors.textBody, fontFamily: typography.bodyFontFamily, fontSize: 14.5, lineHeight: 22 },
  section: { gap: 8, marginTop: 14 },
  sectionTitle: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 21, lineHeight: 27 },
  ask: { minHeight: layout.minimumTouchTarget, flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 10, paddingHorizontal: 14, borderRadius: radius.card, borderWidth: 1, borderColor: colors.outline, backgroundColor: colors.cardDark },
  askText: { flex: 1, color: colors.ivory, fontFamily: typography.bodyFontFamily, fontSize: 14.5, lineHeight: 21 },
  step: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  stepNumber: { width: 26, height: 26, borderRadius: 13, borderWidth: 1, borderColor: colors.accentBorder, alignItems: "center", justifyContent: "center", marginTop: 1 },
  stepNumberText: { color: colors.labelGold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 13 },
  stepText: { flex: 1, color: colors.textBody, fontFamily: typography.bodyFontFamily, fontSize: 14.5, lineHeight: 22 },
  stepLabel: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily },
  quote: { gap: 6, padding: 14, borderRadius: radius.card, borderLeftWidth: 3, borderLeftColor: colors.gold, backgroundColor: colors.cardDark },
  quoteText: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontStyle: "italic", fontSize: 17, lineHeight: 25 },
  work: { gap: 2, padding: 12, borderRadius: radius.card, borderWidth: 1, borderColor: colors.hairline },
  workTitle: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14.5 },
  related: { flexDirection: "row", alignItems: "center", gap: 12, padding: 10, borderRadius: radius.card, borderWidth: 1, borderColor: colors.hairline, backgroundColor: colors.cardDark, minHeight: layout.minimumTouchTarget },
  relatedThumb: { width: 48, height: 48, borderRadius: 24 },
  relatedName: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 15 },
  about: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: layout.minimumTouchTarget, padding: 14, borderRadius: radius.card, borderWidth: 1, borderColor: colors.accentBorder, marginTop: 14 },
  aboutText: { color: colors.ivory, fontFamily: typography.bodyFontFamily, fontSize: 14.5, lineHeight: 21 },
  sheetScrim: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "flex-end" },
  sheet: { maxHeight: "86%", borderTopLeftRadius: 20, borderTopRightRadius: 20, backgroundColor: colors.charcoal, borderWidth: 1, borderColor: colors.accentBorder, padding: 20, gap: 12 },
  sheetTitle: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 24, lineHeight: 30 },
  sheetScroll: { flexGrow: 0 },
  sheetBody: { gap: 12 },
  emergency: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily },
  sheetButton: { minHeight: 48, borderRadius: radius.pill, backgroundColor: colors.gold, alignItems: "center", justifyContent: "center" },
  sheetButtonText: { color: colors.charcoal, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 15 }
});
