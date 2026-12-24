import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, Image, ImageSourcePropType, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import Ionicons from "@expo/vector-icons/Ionicons";
import { alpha, layout, radius, typography, type Palette } from "../../theme";
import { useTheme, useThemedStyles } from "../../themeContext";
import type { Language } from "../../types";
import { useMotionPreference } from "../../a2ui/useMotionPreference";
import { oracleSafetySignal } from "../../../../../packages/ai-contracts/oracle-safety.mjs";
import { detectTarotTopic, isFarSpanQuestion, nearerTarotQuestion, suggestTarotQuestion, type AskTopic } from "./askHelpers";

export type AskSpreadOption = { id: string; cards: number; title: string; detail: string };

export type TarotAskStepProps = {
  language: Language;
  question: string;
  onQuestionChange: (question: string) => void;
  topic: string;
  topics: Array<{ id: AskTopic; label: string }>;
  onTopicChange: (topic: AskTopic) => void;
  examples: string[];
  spreads: AskSpreadOption[];
  spreadId: string;
  onSpreadChange: (spreadId: string) => void;
  deck: { name: string; detail: string; cover: ImageSourcePropType; comingSoon?: boolean };
  onChangeDeck: () => void;
  /** TG2a: opens Bản đồ số on the Nhịp tab; Back returns here with the question kept. */
  onOpenRhythm?: () => void;
  /** Local usage events only: the choice id, never the question text. */
  onNudgeEvent?: (name: "time_span_nudge_shown" | "time_span_nudge_choice", metadata: Record<string, string>) => void;
  /** Premium account (Owner 10/12): the «Miễn phí» label and hint are not shown. */
  hideFreeLabels?: boolean;
};

export type NudgeChoice = "open_rhythm" | "ask_nearer" | "keep" | "undo";

// The far-span card waits until typing pauses, so it never jumps in mid-word.
export const NUDGE_DELAY_MS = 600;
export const UNDO_VISIBLE_MS = 5000;

const askTopics: AskTopic[] = ["love", "career", "self", "decision"];

export function TarotAskStep({ language, question, onQuestionChange, topic, topics, onTopicChange, examples, spreads, spreadId, onSpreadChange, deck, onChangeDeck, onOpenRhythm, onNudgeEvent, hideFreeLabels = false }: TarotAskStepProps) {
  const { colors } = useTheme();
  const s = useThemedStyles(makeStyles);
  const vi = language === "vi";
  // Once the person picks a topic themselves, typing no longer overrides it.
  const [topicChosen, setTopicChosen] = useState(false);
  const [keptQuestion, setKeptQuestion] = useState<string | null>(null);
  const suggestionTopic: AskTopic = askTopics.includes(topic as AskTopic) ? (topic as AskTopic) : "self";
  // TG2a far-span card. A crisis or regulated signal never gets it (the safety path wins).
  const farSpan = isFarSpanQuestion(question) && !oracleSafetySignal(question);
  const [settled, setSettled] = useState(question);
  const [farKept, setFarKept] = useState<string | null>(null);
  const [undo, setUndo] = useState<{ previous: string; applied: string } | null>(null);
  const [screenReader, setScreenReader] = useState(false);
  const reduceMotion = useMotionPreference();
  const fade = useRef(new Animated.Value(1)).current;
  const shownFor = useRef<string | null>(null);
  const inputRef = useRef<TextInput>(null);
  const farVisible = farSpan && settled === question && farKept !== question;
  // Only one card at a time: a far-span question (also one kept by the user) holds back the older suggestion.
  const suggestion = keptQuestion === question || farSpan ? null : suggestTarotQuestion(question, suggestionTopic, language);
  const nearer = nearerTarotQuestion(suggestionTopic, language);
  const nudgeHeading = vi ? "Một cách khác để nhìn chuyện này" : "Another way to look at this";

  useEffect(() => {
    if (settled === question) return;
    const timer = setTimeout(() => setSettled(question), NUDGE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [question, settled]);

  useEffect(() => {
    let active = true;
    const subscription = AccessibilityInfo?.addEventListener?.("screenReaderChanged", (value) => { if (active) setScreenReader(value); });
    void AccessibilityInfo?.isScreenReaderEnabled?.()?.then((value) => { if (active) setScreenReader(value); }).catch(() => undefined);
    return () => { active = false; subscription?.remove(); };
  }, []);

  useEffect(() => {
    if (!farVisible || shownFor.current === question) return;
    shownFor.current = question;
    onNudgeEvent?.("time_span_nudge_shown", { where: "tarot_ask" });
    AccessibilityInfo?.announceForAccessibility?.(nudgeHeading);
    if (reduceMotion) { fade.setValue(1); return; }
    fade.setValue(0);
    Animated.timing(fade, { toValue: 1, duration: 220, useNativeDriver: true }).start();
  }, [farVisible, question, reduceMotion, fade, onNudgeEvent, nudgeHeading]);

  // The undo note stays 5 s; with a screen reader on it stays until the field is left (5 s is too short to hear and tap).
  useEffect(() => {
    if (!undo || screenReader) return;
    const timer = setTimeout(() => setUndo(null), UNDO_VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [undo, screenReader]);

  const choose = (choice: NudgeChoice) => onNudgeEvent?.("time_span_nudge_choice", { choice });
  const keepFar = () => { setFarKept(question); setKeptQuestion(question); choose("keep"); };
  const openRhythm = () => { choose("open_rhythm"); onOpenRhythm?.(); };
  const askNearer = () => {
    const previous = question;
    changeQuestion(nearer);
    setSettled(nearer);
    setUndo({ previous, applied: nearer });
    choose("ask_nearer");
    requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.setSelection?.(nearer.length, nearer.length);
    });
  };
  const undoNearer = () => {
    if (!undo) return;
    // The restored text must not reopen the card.
    setFarKept(undo.previous);
    setKeptQuestion(undo.previous);
    onQuestionChange(undo.previous);
    setSettled(undo.previous);
    setUndo(null);
    choose("undo");
  };

  const changeQuestion = (text: string) => {
    onQuestionChange(text);
    if (topicChosen) return;
    const detected = detectTarotTopic(text);
    if (detected && detected !== topic) onTopicChange(detected);
  };

  return (
    <View style={s.root}>
      <Text style={s.title} accessibilityRole="header">{vi ? "Bạn muốn hỏi điều gì?" : "What would you like to ask?"}</Text>
      <Text style={s.label}>{vi ? "Viết theo cách bạn nghĩ, không cần chuẩn" : "Write it the way you think it, no need to be perfect"}</Text>
      <TextInput
        ref={inputRef}
        onBlur={() => { if (screenReader) setUndo(null); }}
        accessibilityLabel={vi ? "Câu hỏi của bạn" : "Your question"}
        value={question}
        onChangeText={changeQuestion}
        placeholder={vi ? "Ví dụ: Mình cần chú ý điều gì trong tuần này?" : "For example: What should I pay attention to this week?"}
        placeholderTextColor={colors.textFaint}
        multiline
        textAlignVertical="top"
        style={s.input}
      />

      {undo ? (
        <View testID="tarot-nudge-undo" accessibilityLiveRegion="polite" style={s.undo}>
          <Text style={s.undoText}>{vi ? "Đã đổi câu hỏi" : "Question changed"}</Text>
          <Pressable accessibilityRole="button" onPress={undoNearer} style={s.undoButton}>
            <Text style={s.undoButtonText}>{vi ? "Hoàn tác" : "Undo"}</Text>
          </Pressable>
        </View>
      ) : null}

      {farVisible ? (
        <Animated.View testID="tarot-far-span-nudge" style={[s.nudge, { opacity: fade }]}>
          <View style={s.nudgeHead}>
            <View style={s.nudgeIcon} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={colors.gold} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
                <Path d="M3 18h18" /><Path d="M7 18a5 5 0 0 1 10 0" /><Path d="M12 7v2" /><Path d="M5.6 10.6l1.4 1.4" /><Path d="M18.4 10.6L17 12" />
              </Svg>
            </View>
            <Text accessibilityRole="header" style={s.nudgeHeading}>{nudgeHeading}</Text>
          </View>
          <Text style={s.nudgeWhy}>{vi
            ? "Câu hỏi về nhiều năm thường chứa nhiều điều đáng suy nghĩ. Tarot hợp để soi một tình huống gần, trong vài ngày đến vài tuần. Nhịp thời gian trong Bản đồ số cho bạn một khung dài hơn để ngẫm. Không công cụ nào ở đây báo trước được tương lai."
            : "A question about many years often holds a lot worth thinking about. Tarot works best for a situation close at hand, over a few days to a few weeks. Time rhythms in the Number map give you a longer frame to reflect on. No tool here can tell the future."}</Text>
          {onOpenRhythm ? (
            <View style={s.nudgeOption}>
              <Pressable testID="tarot-nudge-rhythm" accessibilityRole="button" accessibilityHint={hideFreeLabels ? undefined : vi ? "Miễn phí" : "Free"} onPress={openRhythm} style={s.nudgeButton}>
                <Text style={s.nudgeButtonText}>{vi ? "Xem Nhịp thời gian" : "See time rhythms"}</Text>
                <Ionicons name="arrow-forward" size={18} color={colors.ivory} />
              </Pressable>
              {hideFreeLabels ? null : <Text style={s.nudgeFree} importantForAccessibility="no" accessibilityElementsHidden>{vi ? "Miễn phí" : "Free"}</Text>}
            </View>
          ) : null}
          <Pressable testID="tarot-nudge-keep" accessibilityRole="button" onPress={keepFar} style={s.nudgeButton}>
            <Text style={s.nudgeButtonText}>{vi ? "Giữ câu của mình" : "Keep my question"}</Text>
          </Pressable>
          <View style={s.nudgeAlt}>
            <Text style={s.nudgeAltLead}>{vi ? "Hoặc hỏi Tarot về quãng gần hơn:" : "Or ask Tarot about something closer in time:"}</Text>
            <Text style={s.nudgeAltQuestion}>“{nearer}”</Text>
            <Pressable testID="tarot-nudge-nearer" accessibilityRole="button" onPress={askNearer} style={s.nudgeButton}>
              <Text style={s.nudgeButtonText}>{vi ? "Hỏi gần hơn" : "Ask this instead"}</Text>
            </Pressable>
          </View>
        </Animated.View>
      ) : suggestion ? (
        <View style={s.suggestion}>
          <View style={s.row}>
            <Ionicons name="sparkles-outline" size={16} color={colors.rose} />
            <Text style={s.suggestionKicker}>{vi ? "Gợi ý cách hỏi để thấy rõ hơn" : "A way to ask that shows more"}</Text>
          </View>
          <Text style={s.suggestionText}>“{suggestion.question}”</Text>
          <View style={s.suggestionActions}>
            <Pressable accessibilityRole="button" onPress={() => changeQuestion(suggestion.question)} style={s.useButton}>
              <Text style={s.useText}>{vi ? "Dùng câu này" : "Use this"}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => setKeptQuestion(question)} style={s.keepButton}>
              <Text style={s.keepText}>{vi ? "Giữ câu của mình" : "Keep mine"}</Text>
            </Pressable>
          </View>
          <Text style={s.note}>{suggestion.note}</Text>
        </View>
      ) : !question.trim() && examples.length ? (
        <View style={s.examples}>
          {examples.map((example) => (
            <Pressable key={example} accessibilityRole="button" onPress={() => changeQuestion(example)} style={s.example}>
              <Text style={s.exampleText}>{example}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      <View style={s.section}>
        <View style={s.sectionHead}>
          <Text style={s.kicker}>{vi ? "Chủ đề" : "Topic"}</Text>
          <Text style={s.sectionHint}>{vi ? "Nilaza tự nhận ra, bạn có thể đổi" : "Nilaza picks it up; you can change it"}</Text>
        </View>
        <View style={s.chips}>
          {topics.map((item) => {
            const selected = item.id === topic;
            return (
              <Pressable key={item.id} accessibilityRole="button" accessibilityState={{ selected }} hitSlop={4}
                onPress={() => { setTopicChosen(true); onTopicChange(item.id); }}
                style={[s.chip, selected && s.chipSelected]}>
                <Text style={[s.chipText, selected && s.chipTextSelected]}>{item.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={s.section}>
        <Text style={s.kicker}>{vi ? "Cách trải" : "Spread"}</Text>
        <View style={s.spreads}>
          {spreads.map((spread) => {
            const selected = spread.id === spreadId;
            return (
              <Pressable key={spread.id} accessibilityRole="button" accessibilityState={{ selected }}
                accessibilityLabel={`${spread.title}. ${spread.detail}`}
                onPress={() => onSpreadChange(spread.id)} style={[s.spread, selected && s.spreadSelected]}>
                <View style={s.glyph} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
                  {Array.from({ length: spread.cards }, (_, index) => (
                    <View key={index} style={[spread.cards === 1 ? s.glyphCardLarge : s.glyphCard, selected && s.glyphCardSelected]} />
                  ))}
                </View>
                <Text style={s.spreadTitle}>{spread.title}</Text>
                <Text style={[s.spreadDetail, selected && s.spreadDetailSelected]}>{spread.detail}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={s.section}>
        <Text style={s.kicker}>{vi ? "Bộ bài" : "Deck"}</Text>
        <View style={s.deck}>
          <Image source={deck.cover} style={s.deckCover} resizeMode="cover" />
          <View style={s.deckCopy}>
            <Text style={s.deckName}>{deck.name}</Text>
            <Text style={s.deckDetail} numberOfLines={2}>{deck.comingSoon ? (vi ? "Sắp ra mắt" : "Coming soon") : deck.detail}</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={vi ? `Đổi bộ bài, đang chọn ${deck.name}` : `Change deck, ${deck.name} selected`} onPress={onChangeDeck} style={s.deckChange}>
            <Text style={s.deckChangeText}>{vi ? "Đổi" : "Change"}</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  root: { paddingTop: 8 },
  title: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 32, lineHeight: 36 },
  label: { color: colors.textSoft, fontFamily: typography.bodyFontFamily, fontSize: 13, marginTop: 16 },
  input: { marginTop: 8, minHeight: 96, borderRadius: radius.card, borderWidth: 1, borderColor: alpha(colors.gold, 0.5), backgroundColor: colors.cardDark, color: colors.ivory, fontFamily: typography.bodyFontFamily, fontSize: 16, lineHeight: 24, paddingHorizontal: 16, paddingVertical: 14 },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  suggestion: { marginTop: 12, padding: 16, borderRadius: radius.card, backgroundColor: alpha(colors.rose, 0.12), borderWidth: 1, borderColor: alpha(colors.rose, 0.35) },
  suggestionKicker: { color: colors.rose, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 12.5 },
  suggestionText: { color: colors.ivory, fontFamily: typography.bodyFontFamily, fontSize: 15, lineHeight: 22, marginTop: 8 },
  suggestionActions: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 },
  useButton: { minHeight: layout.minimumTouchTarget, paddingHorizontal: 16, borderRadius: radius.pill, backgroundColor: colors.rose, justifyContent: "center" },
  useText: { color: colors.charcoal, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 13.5 },
  keepButton: { minHeight: layout.minimumTouchTarget, paddingHorizontal: 16, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.outline, justifyContent: "center" },
  keepText: { color: colors.ivory, fontFamily: typography.bodyFontFamily, fontSize: 13.5 },
  undo: { marginTop: 10, minHeight: layout.minimumTouchTarget, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8, paddingLeft: 14, paddingRight: 4, borderRadius: radius.card, borderWidth: 1, borderColor: alpha(colors.ivory, 0.14), backgroundColor: colors.surfaceHigh },
  undoText: { flex: 1, color: colors.ivory, fontFamily: typography.bodyFontFamily, fontSize: 14, lineHeight: 20 },
  undoButton: { minHeight: layout.minimumTouchTarget, minWidth: layout.minimumTouchTarget, paddingHorizontal: 12, justifyContent: "center", alignItems: "center" },
  undoButtonText: { color: colors.gold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14 },
  nudge: { marginTop: 12, padding: 16, gap: 12, borderRadius: radius.card, borderWidth: 1, borderColor: alpha(colors.gold, 0.35), backgroundColor: colors.surfaceContainer },
  nudgeHead: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  nudgeIcon: { marginTop: 2 },
  nudgeHeading: { flex: 1, color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 15, lineHeight: 22 },
  nudgeWhy: { color: colors.textBody, fontFamily: typography.bodyFontFamily, fontSize: 14, lineHeight: 21 },
  nudgeOption: { gap: 6 },
  nudgeButton: { minHeight: layout.minimumTouchTarget, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingHorizontal: 16, paddingVertical: 10, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.outline },
  nudgeButtonText: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14, textAlign: "center", flexShrink: 1 },
  nudgeFree: { color: colors.muted, fontFamily: typography.bodyFontFamily, fontSize: 12.5, lineHeight: 18, textAlign: "center" },
  nudgeAlt: { gap: 8, paddingTop: 12, borderTopWidth: 1, borderTopColor: alpha(colors.ivory, 0.1) },
  nudgeAltLead: { color: colors.muted, fontFamily: typography.bodyFontFamily, fontSize: 13, lineHeight: 20 },
  nudgeAltQuestion: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontStyle: "italic", fontSize: 17, lineHeight: 25 },
  note: { color: colors.textSoft, fontFamily: typography.bodyFontFamily, fontSize: 12, lineHeight: 18, marginTop: 10 },
  examples: { marginTop: 12, gap: 8 },
  example: { minHeight: layout.minimumTouchTarget, paddingHorizontal: 14, paddingVertical: 10, borderRadius: radius.card, borderWidth: 1, borderColor: alpha(colors.ivory, 0.14), justifyContent: "center" },
  exampleText: { color: colors.textBody, fontFamily: typography.bodyFontFamily, fontSize: 14, lineHeight: 20 },
  section: { marginTop: 22 },
  sectionHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", gap: 8, flexWrap: "wrap" },
  kicker: { color: colors.gold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 11, letterSpacing: 1.5, textTransform: "uppercase" },
  sectionHint: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 12 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 },
  chip: { minHeight: 40, paddingHorizontal: 16, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.outline, justifyContent: "center" },
  chipSelected: { backgroundColor: colors.gold, borderColor: colors.gold },
  chipText: { color: colors.textBody, fontFamily: typography.bodyFontFamily, fontSize: 13.5 },
  chipTextSelected: { color: colors.charcoal, fontFamily: typography.bodySemiBoldFontFamily },
  // Five spreads wrap into rows of three; every tile keeps the same width.
  spreads: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 10 },
  spread: { flexBasis: "31%", flexGrow: 0, flexShrink: 0, minWidth: 0, minHeight: 132, borderRadius: radius.card, borderWidth: 1, borderColor: alpha(colors.ivory, 0.14), backgroundColor: colors.cardDark, paddingHorizontal: 8, paddingVertical: 12, alignItems: "center", gap: 8 },
  spreadSelected: { borderWidth: 1.5, borderColor: colors.gold, backgroundColor: alpha(colors.gold, 0.14) },
  glyph: { height: 46, flexDirection: "row", alignItems: "center", gap: 4 },
  glyphCard: { width: 16, height: 28, borderRadius: 3, borderWidth: 1.5, borderColor: colors.textFaint },
  glyphCardLarge: { width: 24, height: 40, borderRadius: 4, borderWidth: 1.5, borderColor: colors.textFaint },
  glyphCardSelected: { backgroundColor: colors.gold, borderColor: colors.gold },
  spreadTitle: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14, textAlign: "center" },
  spreadDetail: { color: colors.textSoft, fontFamily: typography.bodyFontFamily, fontSize: 11.5, lineHeight: 15, textAlign: "center" },
  spreadDetailSelected: { color: colors.textBody },
  deck: { marginTop: 10, flexDirection: "row", alignItems: "center", gap: 14, padding: 10, borderRadius: radius.card, backgroundColor: colors.cardDark },
  deckCover: { width: 56, height: 72, borderRadius: radius.card },
  deckCopy: { flex: 1, minWidth: 0 },
  deckName: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 19 },
  deckDetail: { color: colors.rose, fontFamily: typography.bodyFontFamily, fontSize: 12.5, marginTop: 2 },
  deckChange: { minHeight: layout.minimumTouchTarget, minWidth: layout.minimumTouchTarget, paddingHorizontal: 12, justifyContent: "center", alignItems: "center" },
  deckChangeText: { color: colors.gold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 13.5 }
});
