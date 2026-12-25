import Ionicons from "@expo/vector-icons/Ionicons";
import { useEffect, useRef, useState } from "react";
import { Image, ImageSourcePropType, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import personaShortNamesData from "../../../../../packages/content/data/persona-short-names.json";

import {
  ChatActionRow,
  ChatComposer,
  ChatLimitBox,
  ChatMessageBubble,
  ChatPortrait,
  ChatParticipant,
  ChatRoomHeader,
  ChatThinkingIndicator,
  QuickReplyRail
} from "../../a2ui";
import { ChatKeyboardView } from "../../a2ui/keyboard";
import { localizedText } from "../../i18n";
import { alpha, layout, radius, spacing, typography, type Palette } from "../../theme";
import { useTheme, useThemedStyles } from "../../themeContext";
import { CrisisSupportCard, crisisSupportCopy } from "../safety/CrisisSupportCard";
import { chatV5Copy } from "../chat/chatV5Copy";
import { shareChatExcerpt } from "../chat/chatShare";
import { firstSentence } from "../tarot/shareText";
import { councilLibraryCopy } from "./libraryCopy";
import { AiCouncilTemplate, Language, Persona } from "../../types";

export type AiCouncilTurn = {
  id: string;
  role: "user" | "guide";
  text: string;
  persona?: Persona;
  lens?: string;
  kind?: "opening" | "perspective" | "response" | "synthesis";
  replyToPersonaId?: string;
  sequence?: number;
  promptVersionId?: string;
  /** Canned turn shown when the model is unavailable; labelled in the room. */
  fallback?: boolean;
};

export type AiCouncilGuideDetail = {
  persona: Persona;
  role: string;
  purpose: string;
};

export type AiCouncilQuickReply = {
  id: string;
  label: string;
};

export type AiCouncilSynthesis = {
  consensus: string;
  tensions: string[];
  assumptions: string[];
  nextStep: string;
  reflectionQuestion: string;
};

export type AiCouncilSessionSummary = {
  id: string;
  guideCount: number;
  templateName: string;
  title: string;
  turnCount: number;
  updatedAt: string;
};

export type AiCouncilRoomProps = {
  activeTemplates: AiCouncilTemplate[];
  activeSessionId: string;
  councilFlow: string[];
  customCouncilName: string;
  customCouncilSavedAt?: string;
  customCouncilTone: string;
  customToneOptions: Array<{ id: string; label: string }>;
  generating: boolean;
  synthesis: AiCouncilSynthesis | null;
  getModeLabel: (value: string, language: Language) => string;
  getPersonaThumbnail: (persona: Persona) => ImageSourcePropType;
  getSynthesisLabel: (value: string, language: Language) => string;
  guestPersonaIds: string[];
  guideDetails: AiCouncilGuideDetail[];
  inviteCandidates: Persona[];
  language: Language;
  onAddGuide: () => void;
  onBack: () => void;
  onCustomCouncilNameChange: (value: string) => void;
  onCustomCouncilToneChange: (value: string) => void;
  onOpenGuideChat: (turn: AiCouncilTurn) => void;
  onQuestionChange: (value: string) => void;
  onResumeSession: (sessionId: string) => void;
  onSaveCustomCouncil: () => void;
  onSaveTranscript: () => void;
  onSelectQuickReply: (reply: AiCouncilQuickReply) => void;
  onSelectTemplate: (template: AiCouncilTemplate) => void;
  onSend: () => void;
  onStartNewSession: () => void;
  onToggleGuest: (persona: Persona) => void;
  onToggleSetup: () => void;
  participants: ChatParticipant[];
  personas: Persona[];
  question: string;
  quickReplies: AiCouncilQuickReply[];
  sessionSummaries: AiCouncilSessionSummary[];
  setupExpanded: boolean;
  template: AiCouncilTemplate;
  thread: AiCouncilTurn[];
  /** Shared safety reply for the last message, shown instead of council turns. */
  safetyNotice?: { text: string; crisis: boolean } | null;
  /** Why the last turn did not arrive (CO-03); the question is back in the box. */
  roomNotice?: string | null;
  /** Opens the shared feedback panel for one guide turn (analysis CH-02). */
  onReportTurn?: (turnId: string) => void;
  /** Today's council turn is used (the server said so). Replaces the composer with the out-of-turns box. */
  limitReached?: boolean;
  /** Turns the server says are left today after the last answer; undefined until it says (then no number is shown). */
  turnsLeftToday?: number;
  /** Leaves the council for the guide list, offered when no turn is left today. */
  onChatWithGuide?: () => void;
  /**
   * Opens the privacy page «Ai đọc được chuyện bạn kể» from the ⓘ sheet (S30). Pass it only for a signed-in person: with it the
   * sheet also says that the AI reads the message; without it the sheet stays as it was.
   */
  onOpenWhoReads?: () => void;
  /** «Hội đồng mẫu» in the ⋮ menu (Thư viện Hội đồng). */
  onOpenLibrary?: () => void;
  /** The library has not been opened yet: the menu row carries «MỚI». */
  libraryIsNew?: boolean;
};

export function AiCouncilRoom({
  activeTemplates,
  activeSessionId,
  councilFlow,
  customCouncilName,
  customCouncilSavedAt,
  customCouncilTone,
  customToneOptions,
  generating,
  synthesis,
  getModeLabel,
  getPersonaThumbnail,
  getSynthesisLabel,
  guestPersonaIds,
  guideDetails,
  inviteCandidates,
  language,
  onAddGuide,
  onBack,
  onCustomCouncilNameChange,
  onCustomCouncilToneChange,
  onOpenGuideChat,
  onQuestionChange,
  onResumeSession,
  onSaveCustomCouncil,
  onSaveTranscript,
  onSelectQuickReply,
  onSelectTemplate,
  onSend,
  onStartNewSession,
  onToggleGuest,
  onToggleSetup,
  participants,
  personas,
  question,
  quickReplies,
  safetyNotice,
  roomNotice,
  onReportTurn,
  limitReached,
  turnsLeftToday,
  onChatWithGuide,
  onOpenWhoReads,
  onOpenLibrary,
  libraryIsNew,
  sessionSummaries,
  setupExpanded,
  template,
  thread
}: AiCouncilRoomProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const vi = language === "vi";
  const v5 = chatV5Copy(language);
  const [expandedTurns, setExpandedTurns] = useState<Set<string>>(new Set());
  const [synthesisOpen, setSynthesisOpen] = useState(false);
  const toggleTurn = (id: string) => setExpandedTurns((current) => {
    const next = new Set(current);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });
  const roleByPersonaId = new Map(guideDetails.map((detail) => [detail.persona.id, detail.role]));
  const lastGuideTurn = [...thread].reverse().find((turn) => turn.role === "guide" && turn.persona);
  const shareSynthesisText = synthesis ? `${synthesis.nextStep}\n${synthesis.reflectionQuestion}`.trim() : "";
  // Keep the newest turn in view as the council answers, like persona chat.
  const scrollRef = useRef<ScrollView | null>(null);
  useEffect(() => {
    if (thread.length === 0 && !generating && !safetyNotice && !roomNotice) return;
    const timer = setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 50);
    return () => clearTimeout(timer);
  }, [thread.length, generating, safetyNotice, roomNotice]);
  const selectedPersonaIds = new Set(personas.map((persona) => persona.id));
  const councilTitle = customCouncilName.trim() || (vi ? "Hội đồng" : "Council");
  const guideCountWord = vi ? ["Hai", "Ba", "Bốn"][personas.length - 2] ?? String(personas.length) : String(personas.length);
  const councilHistory = sessionSummaries.map((session) => ({
    id: session.id,
    meta: `${session.templateName} / ${session.guideCount} ${language === "vi" ? "người dẫn đường" : "guides"} / ${session.turnCount} ${language === "vi" ? "lượt" : "turns"}`,
    title: session.title
  }));
  const councilNotice = language === "vi"
    ? "Hội đồng là AI mô phỏng nhiều người dẫn cùng suy nghĩ với bạn, để tự phản chiếu."
    : "AI Council simulates several guides thinking with you. Responses are for self-reflection.";
  const gatherGuideOptions = [
    ...guideDetails.map(({ persona, role, purpose }) => ({
      disabled: personas.length <= 2,
      persona,
      purpose,
      role,
      selected: true
    })),
    ...inviteCandidates.map((persona) => ({
      disabled: false,
      persona,
      purpose: localizedText(persona.shortDescription, language),
      role: localizedText(persona.displayRole ?? persona.sourceInspiration, language, persona.type),
      selected: selectedPersonaIds.has(persona.id)
    }))
  ].slice(0, 8);

  return (
    <ChatKeyboardView style={styles.screen}>
      {/* The screen already has side padding; the header spans it as in the other rooms, so long names are not cut. */}
      <ChatRoomHeader
        activeSessionId={activeSessionId}
        hideAvatar
        style={styles.headerBleed}
        subtitleBelow
        backLabel={v5.menu.back}
        menuLabel={v5.menu.open}
        emptyHistoryLabel={language === "vi" ? "Chưa có hội đồng nào trước đó." : "No previous council yet."}
        historyLabel={v5.menu.history}
        historyTitle={language === "vi" ? "Tiếp tục hội đồng" : "Continue a council"}
        info={{
          closeLabel: v5.info.close,
          link: onOpenWhoReads ? { label: v5.info.privacyLink, onPress: onOpenWhoReads } : undefined,
          paragraphs: [
            councilNotice,
            ...(onOpenWhoReads ? [v5.info.aiReadsA, v5.info.aiReadsB] : []),
            vi
              ? "Mỗi người dẫn là AI được thiết kế theo một góc nhìn riêng, không phải người thật hay đại diện chính thức cho bất kỳ nhân vật, tác giả hoặc tổ chức nào."
              : "Each guide is a designed AI persona with a distinct lens, not a real person or an official representative of any figure, author, or organization.",
            v5.info.limitCouncil,
            v5.info.notReal,
            crisisSupportCopy(language).body
          ],
          title: v5.info.title
        }}
        menuActions={[
          {
            icon: "person-add-outline",
            id: "add-guide",
            label: language === "vi" ? "Tự chọn người dẫn" : "Choose guides yourself",
            onPress: onAddGuide
          },
          {
            cancelLabel: language === "vi" ? "Tiếp tục hội đồng" : "Keep council",
            confirmBody: language === "vi"
              ? "Biên bản hiện tại vẫn được lưu trong lịch sử."
              : "Your current transcript will stay in history.",
            confirmLabel: language === "vi" ? "Hội đồng mới" : "New council",
            confirmTitle: language === "vi" ? "Bắt đầu hội đồng mới?" : "Start a new council?",
            icon: "add-circle-outline",
            id: "new-council",
            label: language === "vi" ? "Hội đồng mới" : "New council",
            onPress: onStartNewSession
          },
          ...(onOpenLibrary ? [{
            badge: libraryIsNew ? councilLibraryCopy(language).newBadge : undefined,
            hint: councilLibraryCopy(language).entryHint,
            icon: "albums-outline",
            id: "library",
            label: councilLibraryCopy(language).menuLabel,
            onPress: onOpenLibrary
          }] : []),
          {
            disabled: thread.length === 0,
            icon: "bookmark-outline",
            id: "save-transcript",
            label: v5.menu.saveToJournal,
            onPress: onSaveTranscript
          },
          {
            disabled: !lastGuideTurn || !onReportTurn,
            icon: "flag-outline",
            id: "report",
            label: v5.menu.report,
            onPress: () => { if (lastGuideTurn) onReportTurn?.(lastGuideTurn.id); },
            tone: "danger"
          }
        ]}
        onBack={onBack}
        onResumeSession={onResumeSession}
        sessions={councilHistory}
        subtitle={limitReached || turnsLeftToday === 0 ? v5.council.subtitleDone : turnsLeftToday && turnsLeftToday > 0 ? v5.council.subtitleLeft(turnsLeftToday) : v5.council.subtitleOpen}
        title={customCouncilName.trim() || (thread.length > 0 ? localizedText(template.name, language) : councilTitle)}
      />

      {/* Owner 21/12/2026 (Bản 4): once the council talks, no participant strip; each voice card names its guide, and «Tự chọn người dẫn» lives in the ⋮ menu. */}
      {thread.length > 0 ? null : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[styles.templateScroller, styles.topicScroller]} accessibilityRole="radiogroup">
          <View style={[styles.templateRail, styles.topicRail]}>
            {activeTemplates.map((item) => {
              const active = item.id === template.id;
              return (
                <Pressable
                  hitSlop={{ bottom: 4, top: 4 }}
                  key={`top-template-${item.id}`}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: active }}
                  onPress={() => onSelectTemplate(item)}
                  style={[styles.topicChip, active && styles.topicChipActive]}
                >
                  <Text numberOfLines={1} style={[styles.topicChipText, active && styles.topicChipTextActive]}>{councilTopicLabel(item, language)}</Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
      )}

      {setupExpanded ? (
        <View style={styles.gatherPanel}>
          <View style={styles.gatherHeader}>
            <View style={styles.flex}>
              <Text style={styles.kicker}>{language === "vi" ? "Tự chọn người dẫn" : "Custom Council"}</Text>
              <Text style={styles.gatherTitle}>{language === "vi" ? "Tạo hội đồng của riêng bạn" : "Shape your own council"}</Text>
              <Text style={styles.gatherSubtitle}>
                {language === "vi"
                  ? "Đặt tên, chọn giọng trả lời và giữ 2–4 người dẫn."
                  : "Rename it, choose a tone, and keep 2-4 guides. Nilaza keeps prompts structured for safety."}
              </Text>
            </View>
            <Pressable accessibilityLabel={language === "vi" ? "Đóng" : "Close"} accessibilityRole="button" onPress={onToggleSetup} style={styles.gatherCloseButton}>
              <Ionicons name="close-outline" size={18} color={colors.ivory} />
            </Pressable>
          </View>

          <View style={styles.customPanel}>
            <Text style={styles.customLabel}>{language === "vi" ? "Tên hội đồng" : "Council name"}</Text>
            <TextInput
              accessibilityLabel={language === "vi" ? "Tên hội đồng của bạn" : "Custom Council name"}
              onChangeText={onCustomCouncilNameChange}
              placeholder={language === "vi" ? "VD: Hội đồng quyết định sáng suốt" : "e.g. Wise Decision Council"}
              placeholderTextColor={colors.moon}
              style={styles.customInput}
              value={customCouncilName}
            />
            <Text style={styles.customLabel}>{language === "vi" ? "Giọng trả lời" : "Response tone"}</Text>
            <View style={styles.toneRail}>
              {customToneOptions.map((tone) => {
                const active = tone.id === customCouncilTone;
                return (
                  <Pressable
                    key={tone.id}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    onPress={() => onCustomCouncilToneChange(tone.id)}
                    style={[styles.toneChip, active && styles.toneChipActive]}
                  >
                    <Text style={[styles.toneChipText, active && styles.toneChipTextActive]}>{tone.label}</Text>
                  </Pressable>
                );
              })}
            </View>
            {customCouncilSavedAt ? (
              <Text style={styles.customSavedText}>{language === "vi" ? "Đã lưu hội đồng của bạn." : "Custom Council saved."}</Text>
            ) : null}
          </View>

          {thread.length === 0 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[styles.templateScroller, styles.gatherTemplateScroller]}>
            <View style={[styles.templateRail, styles.gatherTemplateRail]}>
              {activeTemplates.map((item) => {
                const active = item.id === template.id;
                return (
                  <Pressable
                    hitSlop={{ bottom: 11, top: 11 }}
                    key={`gather-template-${item.id}`}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    onPress={() => onSelectTemplate(item)}
                    style={[styles.gatherTemplateChip, active && styles.gatherTemplateChipActive]}
                  >
                    <Text style={[styles.gatherTemplateText, active && styles.gatherTemplateTextActive]}>{localizedText(item.name, language)}</Text>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>
          ) : null}

          <ScrollView nestedScrollEnabled showsVerticalScrollIndicator={false} style={styles.gatherList}>
            {gatherGuideOptions.map(({ disabled, persona, purpose, role, selected }) => (
              <Pressable
                key={`gather-${persona.id}`}
                accessibilityRole="button"
                accessibilityState={{ disabled, selected }}
                disabled={disabled}
                onPress={() => onToggleGuest(persona)}
                style={[styles.gatherGuideCard, selected && styles.gatherGuideCardSelected, disabled && styles.gatherGuideCardLocked]}
              >
                <Image resizeMode="cover" source={getPersonaThumbnail(persona)} style={styles.gatherGuideImage} />
                <View style={styles.gatherGuideCopy}>
                  <Text numberOfLines={1} style={styles.gatherGuideName}>{localizedText(persona.name, language)}</Text>
                  <Text numberOfLines={2} style={styles.gatherGuidePurpose}>{purpose}</Text>
                  <View style={styles.gatherGuideTag}>
                    <Text numberOfLines={1} style={styles.gatherGuideTagText}>{role}</Text>
                  </View>
                </View>
                <View style={[styles.gatherCheck, selected && styles.gatherCheckSelected]}>
                  {selected ? <Ionicons name="checkmark-outline" size={15} color={colors.charcoal} /> : null}
                </View>
              </Pressable>
            ))}
          </ScrollView>

          <View style={styles.gatherFooter}>
            <Text style={styles.gatherCount}>
              <Text style={styles.gatherCountStrong}>{personas.length}</Text>
              {language === "vi" ? " / 4 người dẫn đã chọn" : " / 4 guides selected"}
            </Text>
            <View style={styles.gatherFooterActions}>
              <Pressable hitSlop={{ bottom: 5, top: 5 }} accessibilityRole="button" onPress={onSaveCustomCouncil} style={styles.gatherSaveButton}>
                <Text style={styles.gatherSaveText}>{language === "vi" ? "Lưu hội đồng" : "Save Council"}</Text>
              </Pressable>
              <Pressable hitSlop={{ bottom: 5, top: 5 }} accessibilityRole="button" onPress={onToggleSetup} style={styles.gatherDoneButton}>
                <Text style={styles.gatherDoneText}>{language === "vi" ? "Xong" : "Done"}</Text>
                <Ionicons name="sparkles-outline" size={16} color={colors.charcoal} />
              </Pressable>
            </View>
          </View>
        </View>
      ) : null}

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        style={styles.scroll}
      >
        {thread.length === 0 ? (
          <View style={styles.startPanel}>
            <View style={styles.trio}>
              {guideDetails.map(({ persona, role }) => (
                <View key={`start-${persona.id}`} style={styles.trioGuide}>
                  <Image resizeMode="cover" source={getPersonaThumbnail(persona)} style={styles.trioAvatar} />
                  <Text numberOfLines={2} style={styles.trioName}>{guideShortName(persona, language)}</Text>
                  <Text numberOfLines={2} style={styles.trioRole}>{role}</Text>
                </View>
              ))}
            </View>
            <Text style={styles.startHeadline}>
              {vi
                ? `Kể một tình huống thật. ${guideCountWord} người dẫn trả lời từ ${guideCountWord.toLowerCase()} góc, rồi bạn hỏi tiếp.`
                : `Tell a real situation. ${personas.length} guides answer from ${personas.length} angles, then you can keep asking.`}
            </Text>
            <View style={styles.starters}>
              {quickReplies.slice(0, 3).map((reply) => (
                <Pressable key={reply.id} accessibilityRole="button" onPress={() => onSelectQuickReply(reply)} style={styles.starter}>
                  <Text style={styles.starterText}>{reply.label}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}

        {thread.length === 0 ? null : (
          <View style={styles.transcript}>
            {thread.map((turn) => turn.role === "user" ? (
              <ChatMessageBubble key={turn.id} author={v5.council.you} tone="user">
                {turn.text}
              </ChatMessageBubble>
            ) : (() => {
              const replyTo = turn.replyToPersonaId ? personas.find((persona) => persona.id === turn.replyToPersonaId) : undefined;
              const interactionMeta = replyTo
                ? (language === "vi" ? `Phản hồi góc nhìn của ${localizedText(replyTo.name, language)}` : `Responding to ${localizedText(replyTo.name, language)}`)
                : turn.kind === "opening"
                  ? (language === "vi" ? "Mở vòng thảo luận" : "Opening the round")
                  : turn.lens;
              const expanded = expandedTurns.has(turn.id);
              const excerpt = firstSentence(turn.text) || turn.text.slice(0, 160).trim();
              const hasMore = excerpt.length < turn.text.trim().length;
              const role = turn.persona ? roleByPersonaId.get(turn.persona.id) : undefined;
              const guideName = localizedText(turn.persona?.name, language, "Guide");
              return (
                <View key={turn.id} style={styles.guideCard}>
                  <View style={styles.guideCardHead}>
                    {turn.persona ? <ChatPortrait name={guideName} size={22} source={getPersonaThumbnail(turn.persona)} ring={colors.gold} /> : null}
                    <Text numberOfLines={1} style={styles.guideCardName}>{role ? `${guideName} · ${role}` : guideName}</Text>
                    {turn.persona ? (
                      <Pressable accessibilityRole="button" accessibilityLabel={vi ? "Trò chuyện riêng với người dẫn này" : "Chat with this guide"} hitSlop={8} onPress={() => onOpenGuideChat(turn)} style={styles.bubbleAction}>
                        <Ionicons name="chatbubble-outline" size={17} color={colors.gold} />
                      </Pressable>
                    ) : null}
                  </View>
                  {interactionMeta ? <Text style={styles.guideCardMeta}>{turn.fallback ? (vi ? "Câu trả lời dự phòng — AI chưa kết nối được." : "Fallback reply — AI is not connected.") : interactionMeta}</Text> : null}
                  <Text style={styles.guideCardText}>
                    {expanded || !hasMore ? turn.text : excerpt}
                    {hasMore ? (
                      <Text accessibilityRole="button" accessibilityState={{ expanded }} onPress={() => toggleTurn(turn.id)} style={styles.readMoreText}>
                        {` ${expanded ? (vi ? "Thu gọn" : "Show less") : v5.council.readMore}`}
                      </Text>
                    ) : null}
                  </Text>
                </View>
              );
            })())}
            {synthesis ? (
              <View style={styles.synthesisPanel}>
                <Text accessibilityRole="header" style={styles.synthesisTitle}>{v5.council.synthesisLabel}</Text>
                <Text style={styles.synthesisBody}>
                  <Text style={styles.synthesisLead}>{vi ? "Bước nhỏ tiếp theo: " : "Next small step: "}</Text>
                  {synthesis.nextStep}
                </Text>
                {synthesisOpen ? (
                  <>
                    <Text style={styles.synthesisLabel}>{vi ? "Điểm chung" : "Consensus"}</Text>
                    <Text style={styles.synthesisBody}>{synthesis.consensus}</Text>
                    {synthesis.tensions.length > 0 ? (
                      <>
                        <Text style={styles.synthesisLabel}>{vi ? "Điểm còn căng" : "Tensions"}</Text>
                        {synthesis.tensions.map((item, index) => <Text key={`tension-${index}`} style={styles.synthesisBullet}>• {item}</Text>)}
                      </>
                    ) : null}
                    {synthesis.assumptions.length > 0 ? (
                      <>
                        <Text style={styles.synthesisLabel}>{vi ? "Giả định cần kiểm tra" : "Assumptions to check"}</Text>
                        {synthesis.assumptions.map((item, index) => <Text key={`assumption-${index}`} style={styles.synthesisBullet}>• {item}</Text>)}
                      </>
                    ) : null}
                    <Text style={styles.synthesisLabel}>{vi ? "Câu hỏi mở" : "Open question"}</Text>
                    <Text style={styles.synthesisBody}>{synthesis.reflectionQuestion}</Text>
                  </>
                ) : null}
                <ChatActionRow
                  saveLabel={v5.actions.save}
                  shareLabel={v5.actions.share}
                  onSave={onSaveTranscript}
                  onShare={() => { void shareChatExcerpt(shareSynthesisText, v5.share.footerCouncil); }}
                >
                  <Pressable hitSlop={{ bottom: 4, top: 4 }} accessibilityRole="button" accessibilityState={{ expanded: synthesisOpen }} onPress={() => setSynthesisOpen((open) => !open)} style={styles.readMore}>
                    <Text style={styles.readMoreText}>{synthesisOpen ? (vi ? "Thu gọn" : "Show less") : v5.council.openAll}</Text>
                  </Pressable>
                </ChatActionRow>
              </View>
            ) : null}
          </View>
        )}

        {safetyNotice ? (
          <View>
            <ChatMessageBubble tone="system">{safetyNotice.text}</ChatMessageBubble>
            {safetyNotice.crisis ? <CrisisSupportCard language={language} /> : null}
          </View>
        ) : null}

        {roomNotice && !generating ? (
          <View accessibilityLiveRegion="polite">
            <ChatMessageBubble tone="system">{roomNotice}</ChatMessageBubble>
          </View>
        ) : null}

        {generating ? (
          <ChatMessageBubble tone="system">
            <ChatThinkingIndicator label={language === "vi"
              ? "Hội đồng đang lắng nghe. Các người dẫn đang chuẩn bị góc nhìn tiếp theo…"
              : "The council is listening. Guides are preparing the next perspectives..."} />
          </ChatMessageBubble>
        ) : null}
      </ScrollView>

      {limitReached ? (
        <ChatLimitBox
          actionLabel={onChatWithGuide ? v5.council.limitAction : undefined}
          body={v5.council.limitBody}
          onAction={onChatWithGuide}
          title={v5.council.limitTitle}
        />
      ) : (
        <View style={styles.composerPanel}>
          {thread.length > 0 && !question.trim() ? <QuickReplyRail prompts={quickReplies.slice(0, 1)} onSelect={onSelectQuickReply} /> : null}
          <ChatComposer
            sendLabel={language === "vi" ? "Gửi" : "Send"}
            disabled={generating}
            onChangeText={onQuestionChange}
            onSend={onSend}
            placeholder={vi ? (thread.length ? "Hỏi tiếp hội đồng…" : "Viết tình huống của bạn…") : thread.length ? "Ask the council more…" : "Write your situation…"}
            sendIcon={generating ? "hourglass-outline" : "send-outline"}
            value={question}
          />
        </View>
      )}
    </ChatKeyboardView>
  );
}

// Short topic labels for the four council templates (Council design).
export function councilTopicLabel(template: AiCouncilTemplate, language: Language) {
  const labels: Record<string, { vi: string; en: string }> = {
    love_confusion: { vi: "Tình cảm", en: "Love" },
    career_fog: { vi: "Công việc", en: "Work" },
    overthinking: { vi: "Nghĩ quá nhiều", en: "Overthinking" },
    big_decision: { vi: "Quyết định lớn", en: "Big decision" }
  };
  return labels[template.id]?.[language === "vi" ? "vi" : "en"] ?? localizedText(template.name, language);
}

const shortNames = personaShortNamesData.personas as Record<string, { short: { vi: string; en: string } }>;
const guideShortName = (persona: Persona, language: Language) =>
  shortNames[persona.id] ? (language === "vi" ? shortNames[persona.id].short.vi : shortNames[persona.id].short.en) : localizedText(persona.name, language);

const makeStyles = (colors: Palette) => StyleSheet.create({
  topicChip: { minHeight: 40, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1, borderColor: colors.outline, alignItems: "center", justifyContent: "center" },
  topicChipActive: { backgroundColor: colors.gold, borderColor: colors.gold },
  topicChipText: { color: colors.textBody, fontFamily: typography.bodyFontFamily, fontSize: 13.5 },
  topicChipTextActive: { color: colors.charcoal, fontFamily: typography.bodySemiBoldFontFamily },
  startPanel: { gap: 22, paddingTop: 20 },
  trio: { flexDirection: "row", gap: 10 },
  trioGuide: { flex: 1, minWidth: 0, alignItems: "center", gap: 6 },
  trioAvatar: { width: 72, height: 72, borderRadius: 36 },
  trioName: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 13.5, textAlign: "center" },
  trioRole: { color: colors.textSoft, fontFamily: typography.bodyFontFamily, fontSize: 12, textAlign: "center" },
  startHeadline: { color: colors.ivory, fontFamily: typography.headlineRegularFontFamily, fontSize: 22, lineHeight: 29, textAlign: "center", paddingHorizontal: 12 },
  starters: { gap: 8 },
  starter: { minHeight: 48, paddingHorizontal: 14, paddingVertical: 12, borderRadius: 8, borderWidth: 1, borderColor: alpha(colors.ivory, 0.16), backgroundColor: colors.cardDark, justifyContent: "center" },
  starterText: { color: colors.textBody, fontFamily: typography.bodyFontFamily, fontSize: 14.5, lineHeight: 20 },
  footerNote: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 11.5, textAlign: "center" },
  screen: {
    backgroundColor: colors.surface,
    flex: 1,
    minHeight: 0,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    position: "relative"
  },
  headerBleed: { marginHorizontal: -spacing.md },
  guideCard: { backgroundColor: colors.panel, borderColor: colors.border, borderRadius: radius.card, borderWidth: 1, gap: 6, marginTop: spacing.xs, padding: spacing.md },
  guideCardHead: { alignItems: "center", flexDirection: "row", gap: 8 },
  guideCardName: { color: colors.ivory, flex: 1, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 13.5 },
  guideCardMeta: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 12 },
  guideCardText: { color: colors.textBody, fontFamily: typography.bodyFontFamily, fontSize: 15, lineHeight: 22 },
  readMore: { alignItems: "center", justifyContent: "center", minHeight: 40, paddingHorizontal: 4 },
  readMoreText: { color: colors.gold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 13 },
  synthesisLead: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily },
  synthesisPanel: {
    backgroundColor: alpha(colors.teal, 0.2),
    borderColor: alpha(colors.gold, 0.3),
    borderRadius: radius.card,
    borderWidth: 1,
    gap: spacing.xs,
    marginTop: spacing.sm,
    padding: spacing.md
  },
  synthesisTitle: {
    color: colors.ivory,
    fontFamily: typography.bodySemiBoldFontFamily,
    fontSize: 15,
    marginBottom: spacing.xs
  },
  synthesisLabel: {
    color: colors.gold,
    fontFamily: typography.bodySemiBoldFontFamily,
    fontSize: 12,
    marginTop: spacing.xs
  },
  synthesisBody: {
    color: colors.ivory,
    fontFamily: typography.bodyFontFamily,
    lineHeight: 20
  },
  synthesisBullet: {
    color: colors.moon,
    fontFamily: typography.bodyFontFamily,
    lineHeight: 19
  },
  gatherPanel: {
    backgroundColor: colors.surface,
    borderRadius: 0,
    bottom: 0,
    elevation: 8,
    flex: 1,
    gap: spacing.sm,
    left: 0,
    maxHeight: "100%",
    padding: spacing.md,
    paddingTop: spacing.lg,
    position: "absolute",
    right: 0,
    top: 0,
    zIndex: 20
  },
  gatherHeader: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: spacing.sm,
    justifyContent: "space-between"
  },
  gatherTitle: {
    color: colors.ivory,
    fontFamily: typography.headlineFontFamily,
    fontSize: 23,
    fontWeight: "700",
    lineHeight: 28,
    marginTop: 2
  },
  gatherSubtitle: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 18,
    marginTop: spacing.xs
  },
  gatherCloseButton: {
    alignItems: "center",
    backgroundColor: colors.panel,
    borderColor: colors.border,
    borderRadius: radius.control,
    borderWidth: 1,
    height: layout.minimumTouchTarget,
    justifyContent: "center",
    width: layout.minimumTouchTarget
  },
  customPanel: {
    backgroundColor: colors.surfaceLow,
    borderColor: colors.border,
    borderRadius: radius.card,
    borderWidth: 1,
    gap: spacing.xs,
    padding: spacing.sm
  },
  customLabel: {
    color: colors.gold,
    fontSize: 11,
    fontWeight: "900",
    textTransform: "uppercase"
  },
  customInput: {
    backgroundColor: colors.panel,
    borderColor: colors.border,
    borderRadius: radius.control,
    borderWidth: 1,
    color: colors.ivory,
    fontFamily: typography.bodyFontFamily,
    fontSize: 14,
    minHeight: 44,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs
  },
  toneRail: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs
  },
  toneChip: {
    borderColor: colors.border,
    borderRadius: radius.control,
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs
  },
  toneChipActive: {
    backgroundColor: alpha(colors.gold, 0.14),
    borderColor: colors.gold
  },
  toneChipText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "800"
  },
  toneChipTextActive: {
    color: colors.ivory
  },
  customSavedText: {
    color: colors.textSmall,
    fontSize: 12,
    lineHeight: 17
  },
  templateScroller: {
    flexGrow: 0,
    flexShrink: 0
  },
  // The row clips presses at its edge: this room, taken back by the margin, lets a chip be pressed 48 high without moving anything.
  topicScroller: { marginVertical: -4 },
  topicRail: { paddingVertical: 4 },
  gatherTemplateScroller: { marginVertical: -11 },
  gatherTemplateRail: { paddingVertical: 11 },
  templateRail: {
    flexDirection: "row",
    gap: spacing.xs
  },
  gatherTemplateChip: {
    borderColor: colors.border,
    borderRadius: radius.control,
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs
  },
  gatherTemplateChipActive: {
    backgroundColor: alpha(colors.gold, 0.16),
    borderColor: colors.gold
  },
  gatherTemplateText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "800"
  },
  gatherTemplateTextActive: {
    color: colors.ivory
  },
  gatherList: {
    flex: 1,
    minHeight: 0
  },
  gatherGuideCard: {
    alignItems: "center",
    backgroundColor: colors.panel,
    borderColor: colors.border,
    borderRadius: radius.card,
    borderWidth: 1,
    flexDirection: "row",
    gap: spacing.sm,
    marginBottom: spacing.sm,
    minHeight: 96,
    overflow: "hidden",
    padding: spacing.sm
  },
  gatherGuideCardSelected: {
    backgroundColor: alpha(colors.gold, 0.1),
    borderColor: colors.gold
  },
  gatherGuideCardLocked: {
    opacity: 0.78
  },
  gatherGuideImage: {
    borderRadius: radius.control,
    height: 68,
    width: 68
  },
  gatherGuideCopy: {
    flex: 1,
    minWidth: 0
  },
  gatherGuideName: {
    color: colors.ivory,
    fontFamily: typography.headlineFontFamily,
    fontSize: 22,
    fontWeight: "700"
  },
  gatherGuidePurpose: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 2
  },
  gatherGuideTag: {
    alignSelf: "flex-start",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.control,
    borderWidth: 1,
    marginTop: spacing.xs,
    maxWidth: "100%",
    paddingHorizontal: spacing.sm,
    paddingVertical: 4
  },
  gatherGuideTagText: {
    color: colors.gold,
    fontSize: 10,
    fontWeight: "900",
    textTransform: "uppercase"
  },
  gatherCheck: {
    alignItems: "center",
    borderColor: colors.border,
    borderRadius: radius.control,
    borderWidth: 1,
    height: 30,
    justifyContent: "center",
    width: 30
  },
  gatherCheckSelected: {
    backgroundColor: colors.gold,
    borderColor: colors.gold
  },
  gatherFooter: {
    alignItems: "center",
    borderTopColor: colors.border,
    borderTopWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: spacing.sm
  },
  gatherFooterActions: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.xs
  },
  gatherSaveButton: {
    alignItems: "center",
    borderColor: alpha(colors.gold, 0.38),
    borderRadius: radius.control,
    borderWidth: 1,
    minHeight: 38,
    justifyContent: "center",
    paddingHorizontal: spacing.sm
  },
  gatherSaveText: {
    color: colors.gold,
    fontSize: 12,
    fontWeight: "900"
  },
  gatherCount: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "800"
  },
  gatherCountStrong: {
    color: colors.gold,
    fontSize: 16,
    fontWeight: "900"
  },
  gatherDoneButton: {
    alignItems: "center",
    backgroundColor: colors.gold,
    borderRadius: radius.control,
    flexDirection: "row",
    gap: spacing.xs,
    minHeight: 38,
    paddingHorizontal: spacing.md
  },
  gatherDoneText: {
    color: colors.charcoal,
    fontSize: 13,
    fontWeight: "900"
  },
  scroll: {
    flex: 1,
    minHeight: 0
  },
  content: {
    flexGrow: 1,
    gap: spacing.sm,
    paddingBottom: spacing.sm
  },
  flex: {
    flex: 1
  },
  kicker: {
    color: colors.gold,
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1,
    textTransform: "uppercase"
  },
  sectionKicker: {
    color: colors.gold,
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1,
    textTransform: "uppercase"
  },
  transcript: {
    gap: spacing.md
  },
  transcriptSaveAction: {
    alignItems: "center",
    alignSelf: "center",
    borderColor: alpha(colors.gold, 0.28),
    borderRadius: radius.control,
    borderWidth: 1,
    flexDirection: "row",
    gap: spacing.xs,
    minHeight: 36,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs
  },
  transcriptSaveText: {
    color: colors.gold,
    fontSize: 12,
    fontWeight: "800"
  },
  turnActions: {
    flexDirection: "row",
    gap: 8
  },
  bubbleAction: {
    alignItems: "center",
    borderColor: alpha(colors.gold, 0.28),
    borderRadius: radius.control,
    borderWidth: 1,
    height: 34,
    justifyContent: "center",
    width: 34
  },
  composerPanel: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.card,
    borderWidth: 1,
    marginBottom: spacing.sm,
    padding: spacing.xs
  }
});
