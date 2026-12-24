import type { ReactNode } from "react";
import { useState } from "react";
import { Image, ImageSourcePropType, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { LARGE_FONT_SCALE } from "../../a2ui/cardSpec";
import { ReadingDetails } from "../../a2ui/ReadingDetails";
import { layout, radius, typography, type Palette } from "../../theme";
import { useTheme, useThemedStyles } from "../../themeContext";
import type { Language } from "../../types";
import type { FreeBlocks } from "./localReading";
import { CardsDarkHint } from "./CardsDarkHint";

export type ResultCard = {
  id: string;
  position: string;
  /** Original (English) card name, the title (Owner decision 2026-11-02). */
  name: string;
  /** Vietnamese name shown under the title; empty in English. */
  originalName: string;
  reversed: boolean;
  image: ImageSourcePropType;
  body: string;
  /** "reading": the AI paragraph tied to this card; "library": the general card meaning (analysis TA-08). */
  bodySource?: "reading" | "library";
  keywords: string[];
  onOpenImage: () => void;
  onLearn: () => void;
};

export type TarotResultViewProps = {
  language: Language;
  question: string;
  cards: ResultCard[];
  summary: string;
  sourceLabel: string;
  extraSections: Array<{ id: string; title: string; body: string }>;
  reflection: string;
  /** The reflection was written by the AI for this question (otherwise it is the prepared library question). */
  reflectionIsAi?: boolean;
  /** A reopened saved reading with no recorded moderation status (or a blocked one): who wrote the question is unknown, so the source line claims nothing. */
  reflectionSourceUnknown?: boolean;
  /** Lô 2a: the three free blocks computed from the drawn cards, shown right after the personal note. */
  freeBlocks?: FreeBlocks;
  /** Safety state (crisis note or blocked reading): the three free blocks are not rendered at all, so the safety card stands alone. */
  hideFreeBlocks?: boolean;
  /** The personal note ("Lời nhắn riêng"); sits before the three free blocks. */
  freeNote?: ReactNode;
  onWriteJournal?: (prompt: string) => void;
  /** Premium account (Owner 10/12): the «Miễn phí» tags are not shown. Free accounts keep them. */
  hideFreeLabels?: boolean;
  /** Rendered after the free blocks: the place where the paid parts hook in (full report, clarifying card). */
  children?: ReactNode;
};

// "Heading sentence. Rest of the summary" → a short title over the paragraph, as in the design.
export function splitSummary(summary: string): { title?: string; body: string } {
  const match = summary.trim().match(/^(.{12,140}?[.!?…])\s+([\s\S]{20,})$/);
  return match ? { title: match[1], body: match[2] } : { body: summary.trim() };
}

function FreeBadge({ vi }: { vi: boolean }) {
  const s = useThemedStyles(makeStyles);
  return <Text style={s.badge}>{vi ? "Miễn phí" : "Free"}</Text>;
}

export function TarotResultView({ language, question, cards, summary, sourceLabel, extraSections, reflection, reflectionIsAi, reflectionSourceUnknown, freeBlocks, hideFreeBlocks, freeNote, onWriteJournal, hideFreeLabels = false, children }: TarotResultViewProps) {
  const { colors } = useTheme();
  const s = useThemedStyles(makeStyles);
  const vi = language === "vi";
  const writePrompt = hideFreeBlocks ? "" : reflection.trim() || freeBlocks?.question.trim() || "";
  const [open, setOpen] = useState<string | null>(cards[0]?.id ?? null);
  const { title, body } = splitSummary(summary);
  const orientation = (reversed: boolean) => (reversed ? (vi ? "Ngược" : "Reversed") : vi ? "Xuôi" : "Upright");

  return (
    <View style={s.root}>
      {question.trim() ? <Text style={s.question}>“{question.trim()}”</Text> : null}

      <View style={s.cards}>
        {cards.map((card) => (
          <View key={card.id} style={s.cardCol}>
            <Pressable accessibilityRole="imagebutton" accessibilityLabel={`${card.position}: ${card.name}${card.originalName && card.originalName !== card.name ? `, ${card.originalName}` : ""}, ${orientation(card.reversed)}. ${vi ? "Xem hình lá bài toàn màn hình" : "View full-screen card artwork"}`}
              onPress={card.onOpenImage} style={s.cardArt}>
              <Image source={card.image} style={[s.cardImage, card.reversed && s.reversed]} resizeMode="cover" />
            </Pressable>
            <Text style={s.position}>{card.position}</Text>
            <Text style={s.cardName}>{card.name}</Text>
            {card.originalName && card.originalName !== card.name ? <Text style={s.cardSubName}>{card.originalName}</Text> : null}
          </View>
        ))}
      </View>
      <CardsDarkHint language={language} />

      <View style={s.summary}>
        <Text style={s.kicker}>{vi ? "Tóm lại" : "In short"}</Text>
        {title ? <Text style={s.summaryTitle} accessibilityRole="header">{title}</Text> : null}
        <Text style={s.summaryBody}>{body}</Text>
        <Text style={s.source}>{sourceLabel}</Text>
      </View>
      {freeNote}

      {!hideFreeBlocks && freeBlocks?.pairing ? (
        <View style={s.block} accessibilityLabel={vi ? "Các lá nói gì với nhau" : "What the cards say to each other"}>
          <View style={s.blockHead}>
            <Text style={s.kicker}>{vi ? "Các lá nói gì với nhau" : "What the cards say to each other"}</Text>
            {hideFreeLabels ? null : <FreeBadge vi={vi} />}
          </View>
          <Text style={s.blockTitle} accessibilityRole="header">{freeBlocks.pairing.headline}</Text>
          <View style={s.rules}>
            {freeBlocks.pairing.rules.map((rule) => (
              <View key={rule.key} style={s.rule}>
                <Text style={s.ruleLabel}>{rule.label}</Text>
                <Text style={s.body}>{rule.text}</Text>
              </View>
            ))}
          </View>
          <Text style={s.source}>{vi ? "Ghép theo quy tắc cố định từ Ẩn chính hay Ẩn phụ, bộ, chiều lá và nguyên tố của từng lá. Câu chữ soạn sẵn, không phải AI viết riêng cho lượt bài này. Gợi ý để soi chiếu, không phải lời phán." : "Put together by fixed rules from each card's arcana, suit, orientation and element. Prepared wording, not written by AI for this reading. A prompt to reflect with, not a verdict."}</Text>
        </View>
      ) : null}

      {!hideFreeBlocks && freeBlocks?.step.trim() ? (
        <View style={s.block} accessibilityLabel={vi ? "Một bước nhỏ, nếu bạn muốn" : "One small step, if you like"}>
          <View style={s.blockHead}>
            <Text style={s.kicker}>{vi ? "Một bước nhỏ, nếu bạn muốn" : "One small step, if you like"}</Text>
            {hideFreeLabels ? null : <FreeBadge vi={vi} />}
          </View>
          <Text style={[s.body, s.blockText]}>{freeBlocks.step.trim()}</Text>
          <Text style={s.source}>{freeBlocks.stepByFirstCard
            ? (vi ? "Soạn sẵn theo chủ đề bạn chọn và lá Ẩn phụ đầu tiên của trải bài này (các bộ đang ngang nhau)." : "Prepared for the topic you chose and the first Minor Arcana card of this spread (the suits are evenly matched).")
            : (vi ? "Soạn sẵn theo chủ đề bạn chọn và năng lượng nổi bật của trải bài này." : "Prepared for the topic you chose and the leading energy of this spread.")}</Text>
        </View>
      ) : null}

      {writePrompt ? (
        <View style={s.block} accessibilityLabel={vi ? "Câu hỏi để viết" : "A question to write about"}>
          <View style={s.blockHead}>
            <Text style={s.kicker}>{vi ? "Câu hỏi để viết" : "A question to write about"}</Text>
            {hideFreeLabels ? null : <FreeBadge vi={vi} />}
          </View>
          <Text style={s.reflectionText}>“{writePrompt}”</Text>
          {onWriteJournal ? (
            <Pressable accessibilityRole="button" onPress={() => onWriteJournal(writePrompt)} style={s.writeButton}>
              <Text style={s.learnText}>{vi ? "Viết vào Nhật ký" : "Write in Journal"}</Text>
            </Pressable>
          ) : null}
          <Text style={s.source}>
            {reflectionIsAi
              ? (vi ? "AI viết riêng cho câu hỏi này · gợi ý để soi chiếu, không phải lời phán" : "Written by AI for this question · a prompt to reflect with, not a verdict")
              : reflectionSourceUnknown
                ? (vi ? "Gợi ý để soi chiếu, không phải lời phán." : "A prompt to reflect with, not a verdict.")
                : (vi ? "Câu hỏi soạn sẵn trong thư viện, không phải AI viết riêng cho lượt bài này." : "A prepared question from the library, not written by AI for this reading.")}
          </Text>
        </View>
      ) : null}

      {/* Paid parts hook in here (Lô 2b): the full report and the "Lá làm rõ" block render as children. */}
      {children}

      <View style={s.accordions}>
        {cards.map((card) => {
          const expanded = open === card.id;
          return (
            <View key={card.id} style={s.accordion}>
              <Pressable accessibilityRole="button" accessibilityState={{ expanded }} onPress={() => setOpen(expanded ? null : card.id)} style={s.accordionHead}>
                <Image source={card.image} style={[s.thumb, card.reversed && s.reversed]} resizeMode="cover" />
                <View style={s.flex}>
                  <Text style={s.accordionKicker}>{card.position} · {orientation(card.reversed)}</Text>
                  <Text style={s.accordionTitle}>{card.name}</Text>
                  {card.originalName && card.originalName !== card.name ? <Text style={s.accordionSubtitle}>{card.originalName}</Text> : null}
                </View>
                <Ionicons name={expanded ? "chevron-up" : "chevron-down"} size={18} color={colors.textSoft} />
              </Pressable>
              {expanded ? (
                <View style={s.accordionBody}>
                  <Text style={s.bodyKicker}>
                    {card.bodySource === "library"
                      ? (vi ? "Ý nghĩa truyền thống của lá" : "Traditional meaning of the card")
                      : (vi ? `Vì sao lá này ở vị trí ${card.position}` : `Why this card sits in ${card.position}`)}
                  </Text>
                  <Text style={s.body}>{card.body}</Text>
                  {card.keywords.length ? (
                    <View style={s.keywords}>
                      {card.keywords.map((keyword) => <Text key={keyword} style={s.keyword}>{keyword}</Text>)}
                    </View>
                  ) : null}
                  <Pressable accessibilityRole="link" onPress={card.onLearn} style={s.learn}>
                    <Text style={s.learnText}>{vi ? "Học thêm về lá này →" : "Learn more about this card →"}</Text>
                  </Pressable>
                </View>
              ) : null}
            </View>
          );
        })}
      </View>

      {extraSections.length ? (
        <ReadingDetails label={vi ? "Đọc thêm diễn giải" : "Read more of the interpretation"} collapseLabel={vi ? "Thu gọn" : "Collapse"} sections={extraSections} />
      ) : null}
    </View>
  );
}

/** Height the second row adds to the dock; the screen below leaves this much more room. */
export const TAROT_DOCK_SECOND_ROW = 62;

/** Large text or a narrow phone: Save takes its own row, as on the approved board. */
export function useTarotDockWraps(): boolean {
  const { fontScale, width } = useWindowDimensions();
  return fontScale >= LARGE_FONT_SCALE || width < 350;
}

export type TarotResultDockProps = {
  language: Language;
  onSave: () => void;
  onAskFurther: () => void;
  onShare: () => void;
  onReport: () => void;
};

export function TarotResultDock({ language, onSave, onAskFurther, onShare, onReport }: TarotResultDockProps) {
  const { colors } = useTheme();
  const s = useThemedStyles(makeStyles);
  const vi = language === "vi";
  const wraps = useTarotDockWraps();
  const [menu, setMenu] = useState(false);
  return (
    <View style={s.dock}>
      {menu ? (
        <View style={s.menu}>
          <Pressable accessibilityRole="button" onPress={() => { setMenu(false); onShare(); }} style={s.menuItem}>
            <Ionicons name="share-social-outline" size={18} color={colors.ivory} />
            <Text style={s.menuText}>{vi ? "Chia sẻ ảnh trải bài" : "Share reading image"}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => { setMenu(false); onReport(); }} style={s.menuItem}>
            <Ionicons name="flag-outline" size={18} color={colors.ivory} />
            <Text style={s.menuText}>{vi ? "Báo cáo nội dung" : "Report content"}</Text>
          </Pressable>
        </View>
      ) : null}
      <View style={[s.dockRow, wraps && s.dockRowWraps]}>
        <Pressable accessibilityRole="button" onPress={onSave} style={[s.dockButton, wraps && s.dockButtonWhole, s.dockPrimary]}>
          <Text style={s.dockPrimaryText}>{vi ? "Lưu trải bài" : "Save reading"}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={onAskFurther} style={[s.dockButton, s.dockSecondary]}>
          <Text style={s.dockSecondaryText}>{vi ? "Hỏi tiếp" : "Ask further"}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityState={{ expanded: menu }} accessibilityLabel={vi ? "Thêm: chia sẻ ảnh, báo cáo nội dung" : "More: share image, report content"}
          onPress={() => setMenu((shown) => !shown)} style={s.dockMore}>
          <Ionicons name="ellipsis-horizontal" size={20} color={colors.ivory} />
        </Pressable>
      </View>
    </View>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  root: { paddingTop: 4, gap: 0 },
  flex: { flex: 1, minWidth: 0 },
  center: { textAlign: "center" },
  question: { color: colors.textBody, fontFamily: typography.bodyFontFamily, fontSize: 15, lineHeight: 22, textAlign: "center", marginHorizontal: 8 },
  cards: { flexDirection: "row", justifyContent: "center", gap: 12, marginTop: 20 },
  cardCol: { flex: 1, maxWidth: 120, alignItems: "center", gap: 6 },
  cardArt: { width: "100%", aspectRatio: 100 / 172, borderRadius: 10, overflow: "hidden", backgroundColor: colors.artWell },
  cardImage: { width: "100%", height: "100%" },
  reversed: { transform: [{ rotate: "180deg" }] },
  position: { color: colors.textSmall, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 12, letterSpacing: 1.1, textTransform: "uppercase", textAlign: "center" },
  cardName: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 17, lineHeight: 19, textAlign: "center" },
  cardSubName: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 12, textAlign: "center" },
  summary: { marginTop: 22, padding: 20, borderRadius: radius.card, backgroundColor: colors.cardDark, borderWidth: 1, borderColor: colors.accentBorder },
  kicker: { color: colors.labelGold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 12, letterSpacing: 1.5, textTransform: "uppercase" },
  summaryTitle: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 24, lineHeight: 29, marginTop: 10 },
  summaryBody: { color: colors.textBody, fontFamily: typography.bodyFontFamily, fontSize: 15, lineHeight: 24, marginTop: 12 },
  source: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 12, lineHeight: 17, marginTop: 12 },
  accordions: { gap: 10, marginTop: 14 },
  accordion: { borderRadius: radius.card, backgroundColor: colors.cardDark, overflow: "hidden" },
  accordionHead: { minHeight: 60, paddingHorizontal: 18, paddingVertical: 14, flexDirection: "row", alignItems: "center", gap: 12 },
  thumb: { width: 30, height: 50, borderRadius: 4 },
  accordionKicker: { color: colors.labelGold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 12, letterSpacing: 1.3, textTransform: "uppercase" },
  accordionTitle: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 16, marginTop: 2 },
  accordionSubtitle: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 12.5, marginTop: 1 },
  accordionBody: { paddingHorizontal: 18, paddingBottom: 18 },
  body: { color: colors.textBody, fontFamily: typography.bodyFontFamily, fontSize: 15, lineHeight: 24 },
  bodyKicker: { color: colors.labelGold, fontFamily: typography.bodyFontFamily, fontSize: 12, fontWeight: "700", letterSpacing: 0.4 },
  keywords: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 },
  keyword: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.pill, backgroundColor: colors.panelSoft, color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 12, overflow: "hidden" },
  learn: { minHeight: layout.minimumTouchTarget, justifyContent: "center", alignSelf: "flex-start" },
  learnText: { color: colors.gold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 13.5 },
  block: { marginTop: 14, padding: 20, borderRadius: radius.card, backgroundColor: colors.cardDark, borderWidth: 1, borderColor: colors.hairline },
  blockHead: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill, backgroundColor: colors.panelSoft, color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 12, overflow: "hidden" },
  blockTitle: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 21, lineHeight: 27, marginTop: 10 },
  blockText: { marginTop: 10 },
  rules: { marginTop: 12, gap: 10 },
  rule: { gap: 3, paddingTop: 10, borderTopWidth: 1, borderTopColor: colors.hairline },
  ruleLabel: { color: colors.labelGold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 12, letterSpacing: 1.3, textTransform: "uppercase" },
  reflectionText: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontStyle: "italic", fontSize: 20, lineHeight: 28, marginTop: 10 },
  writeButton: { minHeight: layout.minimumTouchTarget, marginTop: 12, paddingHorizontal: 16, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.gold, alignItems: "center", justifyContent: "center" },
  dock: { position: "absolute", left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingTop: 14, paddingBottom: 24, backgroundColor: colors.charcoal, borderTopWidth: 1, borderTopColor: colors.hairline },
  dockRow: { flexDirection: "row", gap: 10, alignItems: "center" },
  dockButton: { flex: 1, minHeight: 52, paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill, alignItems: "center", justifyContent: "center" },
  dockRowWraps: { flexWrap: "wrap" },
  dockButtonWhole: { flexBasis: "100%" },
  dockPrimary: { backgroundColor: colors.ivory },
  dockPrimaryText: { color: colors.charcoal, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 15 },
  dockSecondary: { borderWidth: 1, borderColor: colors.gold },
  dockSecondaryText: { color: colors.gold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 15 },
  dockMore: { width: 52, height: 52, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.outline, alignItems: "center", justifyContent: "center" },
  menu: { marginBottom: 10, borderRadius: radius.card, backgroundColor: colors.cardDark, borderWidth: 1, borderColor: colors.hairline },
  menuItem: { minHeight: layout.minimumTouchTarget, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", gap: 12 },
  menuText: { color: colors.ivory, fontFamily: typography.bodyFontFamily, fontSize: 14.5 }
});
