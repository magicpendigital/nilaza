// «Thư viện Hội đồng»: xem trước mọi Hội đồng mẫu, không tốn lượt (bản vẽ duyệt 24/12/2026).
// Không nhãn gói, không khóa: Premium chưa bán.
import Ionicons from "@expo/vector-icons/Ionicons";
import { useEffect, useRef } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import type { ImageSourcePropType } from "react-native";

import { ChatRoomHeader } from "../../a2ui";
import { localizedText } from "../../i18n";
import { alpha, layout, radius, spacing, typography, type Palette } from "../../theme";
import { useTheme, useThemedStyles } from "../../themeContext";
import { AiCouncilTemplate, Language } from "../../types";
import { chatV5Copy } from "../chat/chatV5Copy";
import { councilLibraryCopy, councilSamples, councilTemplateCopy } from "./libraryCopy";

export type CouncilLibraryGuide = { name: string; portrait?: ImageSourcePropType };

export const libraryTemplates = (templates: AiCouncilTemplate[]) =>
  templates.filter((template) => template.status === "ready_for_beta" && councilTemplateCopy[template.id] && councilSamples[template.id]);

export function CouncilLibraryScreen({
  guideFor,
  language,
  noneLeft,
  onBack,
  onChatWithGuide,
  onOpenEmptyRoom,
  onOpenPreview,
  onOpenRoom,
  onOpenWhoReads,
  previewId,
  templates
}: {
  guideFor: (slug: string) => CouncilLibraryGuide;
  language: Language;
  /** Today's Council is used: browsing stays open, opening a room waits until 00:00. */
  noneLeft: boolean;
  onBack: () => void;
  onChatWithGuide: () => void;
  onOpenEmptyRoom: () => void;
  onOpenPreview: (templateId: string) => void;
  onOpenRoom: (templateId: string, question?: string) => void;
  onOpenWhoReads?: () => void;
  previewId: string | null;
  templates: AiCouncilTemplate[];
}) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const scrollRef = useRef<ScrollView>(null);
  const v5 = chatV5Copy(language);
  const copy = councilLibraryCopy(language);
  const listed = libraryTemplates(templates);
  const preview = previewId ? listed.find((template) => template.id === previewId) : undefined;
  const lang = language === "vi" ? "vi" : "en";

  // The list and a preview share one screen: a preview starts at its top.
  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [previewId]);

  const info = {
    title: v5.info.title,
    closeLabel: v5.info.close,
    paragraphs: [copy.infoAi, v5.info.limitCouncil, copy.infoBrowse, copy.infoSummary],
    link: onOpenWhoReads ? { label: v5.info.privacyLink, onPress: onOpenWhoReads } : undefined
  };

  const guideRow = (slug: string, roleLabel: string) => {
    const guide = guideFor(slug);
    return (
      <View key={slug} style={styles.guide}>
        {guide.portrait ? (
          <Image accessibilityIgnoresInvertColors resizeMode="cover" source={guide.portrait} style={styles.portrait} />
        ) : (
          <View style={styles.portrait} />
        )}
        <View style={styles.guideCopy}>
          <Text style={styles.guideName}>{guide.name}</Text>
          <Text style={styles.guideRole}>{roleLabel}</Text>
        </View>
      </View>
    );
  };

  const renderList = () => (
    <>
      {noneLeft ? (
        <View style={styles.banner}>
          <Text style={styles.bannerTitle}>{copy.doneTitle}</Text>
          <Text style={styles.body}>{copy.doneBody}</Text>
          <Pressable accessibilityRole="button" onPress={onChatWithGuide} style={styles.textButton}>
            <Text style={styles.textButtonLabel}>{copy.doneLink}</Text>
          </Pressable>
        </View>
      ) : null}
      {listed.length === 0 ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{copy.emptyTitle}</Text>
          <Text style={styles.body}>{copy.emptyBody}</Text>
          <Pressable accessibilityRole="button" onPress={onOpenEmptyRoom} style={styles.primary}>
            <Text style={styles.primaryText}>{copy.openRoom}</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <Text style={styles.body}>{copy.intro}</Text>
          <Text style={styles.note}>{copy.introGuides}</Text>
          {listed.map((template) => {
            const text = councilTemplateCopy[template.id];
            const name = localizedText(template.name, language);
            return (
              <Pressable
                key={template.id}
                accessibilityLabel={name}
                accessibilityRole="button"
                onPress={() => onOpenPreview(template.id)}
                style={({ pressed }) => [styles.card, pressed && styles.pressed]}
              >
                <Text style={styles.chip}>{text.chip[lang]}</Text>
                <Text style={styles.cardTitle}>{name}</Text>
                <Text style={styles.body}>{text.use[lang]}</Text>
                {councilSamples[template.id].guides.map((guide) => guideRow(guide.slug, guide.roleLabel[lang]))}
                <View style={[styles.primary, noneLeft && styles.dimmed]}>
                  <Text style={styles.primaryText}>{noneLeft ? copy.reopens : copy.open}</Text>
                </View>
              </Pressable>
            );
          })}
          <Text style={styles.note}>{copy.notReal}</Text>
        </>
      )}
    </>
  );

  const renderPreview = (template: AiCouncilTemplate) => {
    const text = councilTemplateCopy[template.id];
    const sample = councilSamples[template.id];
    return (
      <>
        <Text style={styles.chip}>{text.chip[lang]}</Text>
        <Text accessibilityRole="header" style={styles.heading}>{localizedText(template.name, language)}</Text>
        <Text style={styles.body}>{text.use[lang]}</Text>

        <Text accessibilityRole="header" style={styles.section}>{copy.who}</Text>
        <View style={styles.card}>
          {sample.guides.map((guide) => guideRow(guide.slug, guide.roleLabel[lang]))}
          <Text style={styles.note}>{copy.whoNote}</Text>
        </View>

        <Text accessibilityRole="header" style={styles.section}>{copy.how}</Text>
        <View style={styles.card}>
          {text.steps.map((step, index) => (
            <View key={step.vi} style={styles.stepRow}>
              <Text style={styles.stepNumber}>{index + 1}</Text>
              <Text style={[styles.body, styles.flex]}>{step[lang]}</Text>
            </View>
          ))}
        </View>

        <Text accessibilityRole="header" style={styles.section}>{copy.diffTitle}</Text>
        <Text style={styles.body}>{copy.diffBody}</Text>

        <Text accessibilityRole="header" style={styles.section}>{copy.example}</Text>
        <View style={styles.card}>
          <Text style={styles.question}>{sample.userQuestion[lang]}</Text>
          {sample.guides.map((guide) => (
            <View key={guide.slug} style={styles.say}>
              <Text style={styles.guideName}>{guideFor(guide.slug).name}</Text>
              <Text style={styles.body}>{guide.say[lang]}</Text>
            </View>
          ))}
          <View style={styles.nextStep}>
            <Text style={styles.nextStepTitle}>{copy.step}</Text>
            <Text style={styles.body}>{sample.nextStep[lang]}</Text>
          </View>
          <Text style={styles.note}>{copy.exampleFoot}</Text>
        </View>

        <Text accessibilityRole="header" style={styles.section}>{copy.asks}</Text>
        {text.asks.map((ask) => (
          <Pressable
            key={ask.vi}
            accessibilityRole="button"
            accessibilityState={{ disabled: noneLeft }}
            disabled={noneLeft}
            onPress={() => onOpenRoom(template.id, ask[lang])}
            style={({ pressed }) => [styles.ask, pressed && styles.pressed, noneLeft && styles.dimmed]}
          >
            <Text style={[styles.body, styles.flex]}>{ask[lang]}</Text>
            <Ionicons name="create-outline" size={20} color={colors.gold} />
          </Pressable>
        ))}
      </>
    );
  };

  return (
    <View style={styles.screen}>
      <View style={styles.column}>
        <ChatRoomHeader
          hideAvatar
          hideMenu
          subtitleBelow
          backLabel={v5.menu.back}
          info={info}
          onBack={onBack}
          subtitle={preview ? copy.previewSubtitle : noneLeft ? copy.subtitleDone : copy.subtitle}
          title={preview ? copy.previewTitle : copy.listTitle}
        />
        <ScrollView ref={scrollRef} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} style={styles.flex}>
          {preview ? renderPreview(preview) : renderList()}
        </ScrollView>
        {preview ? (
          <View style={styles.footer}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: noneLeft }}
              disabled={noneLeft}
              onPress={() => onOpenRoom(preview.id)}
              style={[styles.primary, noneLeft && styles.dimmed]}
            >
              <Text style={styles.primaryText}>{noneLeft ? copy.reopens : copy.openRoom}</Text>
            </Pressable>
            <Text style={styles.footerHint}>{noneLeft ? copy.doneTitle : copy.openRoomHint}</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  screen: { alignItems: "center", backgroundColor: colors.surface, flex: 1 },
  column: { flex: 1, maxWidth: 760, width: "100%" },
  flex: { flex: 1 },
  content: { gap: spacing.sm, padding: spacing.md, paddingBottom: spacing.lg },
  heading: { color: colors.ivory, fontFamily: typography.headlineFontFamily, fontSize: 24, fontWeight: "700" },
  section: { color: colors.labelGold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 13, marginTop: spacing.sm },
  body: { color: colors.textBody, fontFamily: typography.bodyFontFamily, fontSize: 14, lineHeight: 21 },
  note: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 12, lineHeight: 18 },
  card: { backgroundColor: colors.panel, borderColor: colors.border, borderRadius: radius.card, borderWidth: 1, gap: spacing.sm, padding: spacing.md },
  cardTitle: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 17, lineHeight: 23 },
  chip: { alignSelf: "flex-start", borderColor: alpha(colors.gold, 0.4), borderRadius: 999, borderWidth: 1, color: colors.gold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 12, paddingHorizontal: spacing.sm, paddingVertical: 3 },
  guide: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
  portrait: { backgroundColor: colors.ink, borderColor: alpha(colors.gold, 0.26), borderRadius: radius.control, borderWidth: 1, height: 40, width: 40 },
  guideCopy: { flex: 1, minWidth: 0 },
  guideName: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14 },
  guideRole: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 12, lineHeight: 17 },
  stepRow: { alignItems: "flex-start", flexDirection: "row", gap: spacing.sm },
  stepNumber: { color: colors.gold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14, lineHeight: 21, minWidth: 14 },
  question: { alignSelf: "flex-end", backgroundColor: colors.surfaceHigh, borderColor: colors.accentBorder, borderRadius: radius.card, borderWidth: 1, color: colors.ivory, fontFamily: typography.bodyFontFamily, fontSize: 14, lineHeight: 21, maxWidth: "92%", paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  say: { gap: 2 },
  nextStep: { backgroundColor: colors.accentSoft, borderLeftColor: colors.gold, borderLeftWidth: 3, borderRadius: radius.control, gap: 2, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  nextStepTitle: { color: colors.labelGold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 12 },
  ask: { alignItems: "center", backgroundColor: colors.panel, borderColor: colors.border, borderRadius: radius.card, borderWidth: 1, flexDirection: "row", gap: spacing.sm, minHeight: 48, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  banner: { backgroundColor: alpha(colors.gold, 0.1), borderColor: alpha(colors.gold, 0.28), borderRadius: radius.card, borderWidth: 1, gap: spacing.xs, padding: spacing.md },
  bannerTitle: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 15, lineHeight: 22 },
  textButton: { alignSelf: "flex-start", justifyContent: "center", minHeight: layout.minimumTouchTarget },
  textButtonLabel: { color: colors.tealOnDark, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14 },
  primary: { alignItems: "center", backgroundColor: colors.gold, borderRadius: radius.control, justifyContent: "center", minHeight: layout.minimumTouchTarget, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  primaryText: { color: colors.charcoal, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14, textAlign: "center" },
  dimmed: { opacity: 0.45 },
  pressed: { opacity: 0.8 },
  footer: { borderTopColor: colors.hairline, borderTopWidth: 1, gap: spacing.xs, padding: spacing.md },
  footerHint: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 12, lineHeight: 17, textAlign: "center" }
});
