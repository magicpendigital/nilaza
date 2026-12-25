import Ionicons from "@expo/vector-icons/Ionicons";
import { useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import type { ImageSourcePropType } from "react-native";

import {
  ChatActionRow,
  ChatComposer,
  ChatDoorCard,
  ChatLimitBox,
  ChatMessageBubble,
  ChatRoomHeader,
  ChatSectionLabel,
  ChatSurface,
  ChatThinkingIndicator,
  ChatToast
} from "../../a2ui";
import { ChatKeyboardView } from "../../a2ui/keyboard";
import { chatV5Copy } from "../chat/chatV5Copy";
import { councilLibraryCopy } from "../council/libraryCopy";
import { radius, spacing, typography, type Palette } from "../../theme";
import { useTheme, useThemedStyles } from "../../themeContext";
import { Language, OracleActionCard, OracleTurn } from "../../types";
import { CrisisSupportCard, crisisSupportCopy } from "../safety/CrisisSupportCard";
import { historyCopy } from "./historyCopy";
import { buildOracleDoors, type OracleDoorContext } from "./oracleDoors";

const oracleAvatar = require("../../../assets/runtime/brand/open-reflection-v1/logo/symbol-ivory.png");

/** Oracle keeps the gold letter «O» in the header instead of a portrait (Owner 15/12/2026). */
const ORACLE_TINT = "#C9A45C";

type OracleRoomProps = {
  /** The server AI answers (signed in with a backend); otherwise the on-device router suggests a path. */
  aiEnabled?: boolean;
  /** What opens each door: the guide, the Council template, the birth-date state and the guide's real portrait. */
  doorContext: Omit<OracleDoorContext, "language"> & { portraitFor?: (slug: string) => ImageSourcePropType | undefined };
  error: string;
  generating: boolean;
  input: string;
  language: Language;
  /** The day's AI turns are used: the composer is replaced by an explanation. */
  limitReached?: boolean;
  onAction: (action: OracleActionCard, turn: OracleTurn) => void;
  onBack: () => void;
  onChangeInput: (text: string) => void;
  onNew: () => void;
  onOpenJournal?: () => void;
  /** «Lịch sử trò chuyện» in the ⋮ menu. */
  onOpenHistory?: () => void;
  /** «Xem các Hội đồng mẫu» under a Council door. */
  onOpenLibrary?: () => void;
  /** History has not been opened yet: the menu row carries «MỚI». */
  historyIsNew?: boolean;
  /** A line above the chat: an archived chat being read, or one that was just reopened. */
  banner?: { text: string; actionLabel?: string; onAction?: () => void };
  /** A short message over the composer, such as «Cuộc trước được giữ trong Lịch sử · Xem». */
  notice?: { text: string; actionLabel?: string; onAction?: () => void };
  onNoticeDone?: () => void;
  /**
   * Opens the privacy page «Ai đọc được chuyện bạn kể» from the ⓘ sheet (CV5). Pass it only for a signed-in person:
   * without it the sheet shows a line that asks to sign in instead of a link.
   */
  onOpenWhoReads?: () => void;
  onReport: () => void;
  /** 👍/👎 under a reply (Bản 4): one tap per rating, the app records it and thanks the person. */
  onRateTurn?: (turnId: string, rating: "useful" | "not_useful") => void;
  /** Saves one reply to the Journal; resolves true when it was saved (the room then shows its own toast). */
  onSaveTurn: (turnId: string) => boolean | Promise<boolean>;
  onSend: (preset?: string) => void;
  turns: OracleTurn[];
};

export function OracleRoom({
  aiEnabled = false,
  doorContext,
  error,
  generating,
  input,
  language,
  limitReached = false,
  onAction,
  onBack,
  onChangeInput,
  onNew,
  onOpenJournal,
  onOpenHistory,
  onOpenLibrary,
  historyIsNew = false,
  banner,
  notice,
  onNoticeDone,
  onOpenWhoReads,
  onRateTurn,
  onReport,
  onSaveTurn,
  onSend,
  turns
}: OracleRoomProps) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const scrollRef = useRef<ScrollView>(null);
  const inputRef = useRef<TextInput>(null);
  const v5 = chatV5Copy(language);
  const copy = v5.oracle;
  const history = historyCopy(language);
  const library = councilLibraryCopy(language);
  const typing = input.trim().length > 0;
  // CV4: a tapped starter only fills the box. While the box holds exactly a starter the list stays (that one is marked),
  // so the person can pick another; once they edit it, the list hides like any typing.
  const startersFilled = copy.starters.includes(input);
  const fillStarter = (starter: string) => {
    onChangeInput(starter);
    inputRef.current?.focus?.();
  };
  const [savedTurnIds, setSavedTurnIds] = useState<Set<string>>(() => new Set());
  const [usedDoors, setUsedDoors] = useState<Set<string>>(() => new Set());
  const [toastVisible, setToastVisible] = useState(false);

  useEffect(() => {
    if (!toastVisible) return undefined;
    const timer = setTimeout(() => setToastVisible(false), 4000);
    return () => clearTimeout(timer);
  }, [toastVisible]);

  const noticeText = notice?.text;
  useEffect(() => {
    if (!noticeText) return undefined;
    const timer = setTimeout(() => onNoticeDone?.(), 6000);
    return () => clearTimeout(timer);
  }, [noticeText]);

  const lastOracleTurn = [...turns].reverse().find((turn) => turn.role === "oracle");
  const lastSaveable = [...turns].reverse().find((turn) => turn.role === "oracle" && !turn.safety);
  const saveTurn = async (turnId: string) => {
    if (!(await onSaveTurn(turnId))) return;
    setSavedTurnIds((current) => new Set(current).add(turnId));
    setToastVisible(true);
  };

  const info = {
    title: v5.info.title,
    closeLabel: v5.info.close,
    paragraphs: [
      aiEnabled
        ? language === "vi"
          ? "Oracle là AI: đọc câu bạn kể rồi gợi ý chỗ mở tiếp theo trong Nilaza."
          : "Oracle is an AI: it reads what you share and suggests where to go next in Nilaza."
        : language === "vi"
          ? "Oracle đọc câu bạn kể ngay trên máy rồi gợi ý nên đi tiếp đâu. Không có AI trả lời và không gửi đi đâu."
          : "Oracle reads what you share on your device and suggests where to go next. No AI answers and nothing is sent.",
      // S30: say plainly that the AI reads the message, but only when it really goes to AI (same condition as the line above).
      ...(aiEnabled ? [v5.info.aiReadsA, v5.info.aiReadsB] : []),
      copy.infoLimit,
      v5.info.notReal,
      crisisSupportCopy(language).body,
      ...(onOpenWhoReads ? [] : [copy.infoPrivacyGuest])
    ],
    link: onOpenWhoReads ? { label: copy.infoPrivacyLink, onPress: onOpenWhoReads } : undefined
  };

  return (
    <ChatKeyboardView style={styles.shell}>
      <ChatSurface
        scrollRef={scrollRef}
        contentContainerStyle={turns.length === 0 ? styles.emptyMessages : undefined}
        header={
          <ChatRoomHeader
            avatarLetter="O"
            avatarTint={ORACLE_TINT}
            backLabel={v5.menu.back}
            emptyHistoryLabel={v5.menu.emptyHistory}
            info={info}
            menuActions={[
              {
                id: "new-oracle",
                label: history.menuNew,
                hint: onOpenHistory ? history.menuNewHint : undefined,
                icon: "add-circle-outline",
                onPress: onNew
              },
              ...(onOpenHistory ? [{
                id: "history",
                label: history.menuHistory,
                badge: historyIsNew ? history.newBadge : undefined,
                icon: "time-outline",
                onPress: onOpenHistory
              }] : []),
              {
                id: "save-journal",
                label: v5.menu.saveToJournal,
                icon: "bookmark-outline",
                disabled: !lastSaveable,
                onPress: () => { if (lastSaveable) saveTurn(lastSaveable.id); }
              },
              {
                id: "report",
                label: v5.menu.report,
                icon: "flag-outline",
                tone: "danger",
                onPress: onReport
              }
            ]}
            menuLabel={v5.menu.open}
            onBack={onBack}
            subtitle={copy.subtitle}
            title={copy.title}
          />
        }
        composer={
          <View style={styles.composerWrap}>
            {toastVisible ? <ChatToast actionLabel={onOpenJournal ? v5.toast.view : undefined} onAction={onOpenJournal} text={v5.toast.saved} /> : null}
            {notice && !toastVisible ? <ChatToast actionLabel={notice.actionLabel} onAction={notice.onAction} text={notice.text} /> : null}
            {limitReached ? (
              <ChatLimitBox body={copy.limitBody} title={copy.limitTitle} />
            ) : (
              <ChatComposer
                sendLabel={language === "vi" ? "Gửi" : "Send"}
                accessibilityLabel={language === "vi" ? "Tin nhắn gửi Oracle" : "Message to Oracle"}
                disabled={generating}
                inputRef={inputRef}
                onChangeText={onChangeInput}
                onSend={() => onSend()}
                placeholder={turns.length === 0 ? copy.placeholder : copy.placeholderFollowUp}
                sendIcon="sparkles-outline"
                value={input}
              />
            )}
          </View>
        }
        style={styles.surface}
      >
        {turns.length === 0 ? (
          <View style={styles.opening}>
            <ChatMessageBubble author={copy.name} avatar={oracleAvatar} tone="guide">
              {copy.intro}
            </ChatMessageBubble>
            <View style={styles.block}>
              <ChatSectionLabel>{copy.capabilitiesLabel}</ChatSectionLabel>
              {copy.capabilities.map((line) => (
                <View key={line} style={styles.capability}>
                  <Ionicons name="checkmark-outline" size={16} color={colors.gold} />
                  <Text style={styles.capabilityText}>{line}</Text>
                </View>
              ))}
            </View>
            {(!typing || startersFilled) && !limitReached ? (
              <View style={styles.block}>
                <ChatSectionLabel>{copy.startersLabel}</ChatSectionLabel>
                {copy.starters.map((starter) => (
                  <Pressable
                    key={starter}
                    accessibilityLabel={starter}
                    accessibilityRole="button"
                    accessibilityState={{ selected: input === starter }}
                    onPress={() => fillStarter(starter)}
                    style={({ pressed }) => [styles.starter, input === starter && styles.starterSelected, pressed && styles.starterPressed]}
                  >
                    <Text style={styles.starterText}>{starter}</Text>
                    <Ionicons name="create-outline" size={20} color={colors.gold} />
                  </Pressable>
                ))}
                <Text style={styles.hint}>{copy.startersHint}</Text>
              </View>
            ) : null}
          </View>
        ) : null}

        {banner ? (
          <View style={styles.banner}>
            <Text style={styles.bannerText}>{banner.text}</Text>
            {banner.actionLabel ? (
              <Pressable hitSlop={2} accessibilityRole="button" onPress={banner.onAction} style={styles.bannerButton}>
                <Text style={styles.bannerButtonText}>{banner.actionLabel}</Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}

        {turns.map((turn, index) => {
          const isLast = index === turns.length - 1;
          const isLastOracle = turn.id === lastOracleTurn?.id;
          // With today's turns used a guide chat would hit the same limit, so that door is not offered.
          const doors = turn.role === "oracle"
            ? buildOracleDoors(turn.actionCards, { ...doorContext, language }, turn.safety, turn.handoffContext).filter((door) => !(limitReached && door.card.kind === "ask_guide"))
            : [];
          return (
            <View
              key={turn.id}
              style={styles.turnBlock}
              onLayout={isLast ? (event) => scrollRef.current?.scrollTo({ y: Math.max(0, event.nativeEvent.layout.y - spacing.sm), animated: false }) : undefined}
            >
              <ChatMessageBubble
                author={turn.role === "oracle" ? copy.name : v5.council.you}
                avatar={turn.role === "oracle" ? oracleAvatar : undefined}
                meta={turn.role === "oracle" && turn.moderationStatus === "fallback"
                  ? language === "vi" ? "Gợi ý của Nilaza trên máy, không phải AI trả lời." : "Suggestion from Nilaza on your device, not an AI answer."
                  : undefined}
                tone={turn.role === "user" ? "user" : "guide"}
              >
                {turn.text}
              </ChatMessageBubble>
              {turn.role === "oracle" && turn.safety === "crisis" ? <CrisisSupportCard language={language} /> : null}
              {turn.role === "oracle" && !turn.safety ? (
                <ChatActionRow
                  onSave={() => saveTurn(turn.id)}
                  saved={savedTurnIds.has(turn.id)}
                  saveLabel={savedTurnIds.has(turn.id) ? v5.actions.saved : v5.actions.save}
                >
                  {onRateTurn ? (
                    <>
                      <Pressable hitSlop={2} accessibilityLabel={language === "vi" ? "Phản hồi hữu ích" : "Mark as useful"} accessibilityRole="button" onPress={() => onRateTurn(turn.id, "useful")} style={styles.rateButton}>
                        <Ionicons name="thumbs-up-outline" size={18} color={colors.gold} />
                      </Pressable>
                      <Pressable hitSlop={2} accessibilityLabel={language === "vi" ? "Phản hồi chưa hữu ích" : "Mark as not useful"} accessibilityRole="button" onPress={() => onRateTurn(turn.id, "not_useful")} style={styles.rateButton}>
                        <Ionicons name="thumbs-down-outline" size={18} color={colors.gold} />
                      </Pressable>
                    </>
                  ) : null}
                </ChatActionRow>
              ) : null}
              {/* Doors hide while the person types and keep the last paragraph; old turns fade but stay pressable. */}
              {doors.length > 0 && !(typing && isLastOracle) ? (
                <View style={styles.doors}>
                  <ChatSectionLabel>{copy.doorsLabel}</ChatSectionLabel>
                  {doors.map((door) => {
                    const used = usedDoors.has(`${turn.id}:${door.id}`);
                    return (
                      <View key={door.id} style={styles.door}>
                      <ChatDoorCard
                        a11yTitle={door.a11yTitle}
                        aiBadge={door.aiBadge}
                        dimmed={!isLastOracle}
                        goLabel={used ? copy.reopen : undefined}
                        icon={door.icon}
                        onPress={() => {
                          setUsedDoors((current) => new Set(current).add(`${turn.id}:${door.id}`));
                          onAction(door.card, turn);
                        }}
                        portrait={door.portraitGuideSlug ? doorContext.portraitFor?.(door.portraitGuideSlug) : undefined}
                        portraitName={door.portraitName}
                        price={door.price}
                        reason={door.reason}
                        text={door.text}
                        title={door.title}
                      />
                      {door.card.kind === "open_council" && onOpenLibrary ? (
                        <Pressable accessibilityRole="button" accessibilityLabel={library.entryTitle} onPress={onOpenLibrary} style={styles.libraryLink}>
                          <Ionicons name="albums-outline" size={18} color={colors.gold} />
                          <View style={styles.libraryCopy}>
                            <Text style={styles.libraryTitle}>{library.entryTitle}</Text>
                            <Text style={styles.libraryHint}>{library.entryHint}</Text>
                          </View>
                          <Ionicons name="chevron-forward-outline" size={16} color={colors.gold} />
                        </Pressable>
                      ) : null}
                      </View>
                    );
                  })}
                </View>
              ) : null}
            </View>
          );
        })}

        {generating ? (
          <ChatMessageBubble author={copy.name} avatar={oracleAvatar}>
            <ChatThinkingIndicator label={language === "vi" ? "Oracle đang lắng nghe và chọn chỗ mở phù hợp..." : "Oracle is listening and choosing where to open..."} />
          </ChatMessageBubble>
        ) : null}

        {error && !limitReached ? (
          <View style={styles.errorPanel}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}
      </ChatSurface>
    </ChatKeyboardView>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  block: {
    gap: spacing.xs,
    marginHorizontal: spacing.md
  },
  rateButton: { alignItems: "center", justifyContent: "center", minHeight: 44, minWidth: 44 },
  capability: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: spacing.xs
  },
  capabilityText: {
    color: colors.textBody,
    flex: 1,
    fontFamily: typography.bodyFontFamily,
    fontSize: 14,
    lineHeight: 20
  },
  composerWrap: {
    backgroundColor: colors.surface,
    paddingTop: spacing.xs
  },
  doors: {
    gap: spacing.xs,
    marginHorizontal: spacing.md,
    marginTop: spacing.xs
  },
  banner: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accentBorder,
    borderRadius: radius.card,
    borderWidth: 1,
    gap: spacing.xs,
    marginHorizontal: spacing.md,
    padding: spacing.md
  },
  bannerText: { color: colors.ivory, fontFamily: typography.bodyFontFamily, fontSize: 13, lineHeight: 19 },
  bannerButton: { alignSelf: "flex-start", borderColor: colors.accentBorder, borderRadius: radius.control, borderWidth: 1, justifyContent: "center", minHeight: 44, paddingHorizontal: spacing.md },
  bannerButtonText: { color: colors.gold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 13 },
  door: { gap: 2 },
  libraryLink: { alignItems: "center", flexDirection: "row", gap: spacing.sm, minHeight: 48, paddingHorizontal: spacing.sm },
  libraryCopy: { flex: 1, minWidth: 0 },
  libraryTitle: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 13 },
  libraryHint: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 12 },
  emptyMessages: {
    justifyContent: "flex-end"
  },
  errorPanel: {
    backgroundColor: colors.panel,
    borderColor: colors.border,
    borderRadius: radius.card,
    borderWidth: 1,
    marginHorizontal: spacing.md,
    padding: spacing.md
  },
  errorText: {
    color: colors.ivory,
    fontFamily: typography.bodyFontFamily,
    fontSize: 13,
    lineHeight: 18
  },
  hint: {
    color: colors.textSmall,
    fontFamily: typography.bodyFontFamily,
    fontSize: 12
  },
  opening: {
    gap: spacing.md,
    paddingBottom: spacing.sm
  },
  shell: {
    alignItems: "center",
    backgroundColor: colors.surface,
    flex: 1
  },
  starter: {
    alignItems: "center",
    backgroundColor: colors.panel,
    borderColor: colors.border,
    borderRadius: radius.card,
    borderWidth: 1,
    flexDirection: "row",
    gap: spacing.sm,
    justifyContent: "space-between",
    minHeight: 48,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm
  },
  starterSelected: {
    borderColor: colors.accentBorder
  },
  starterPressed: {
    opacity: 0.8
  },
  starterText: {
    color: colors.ivory,
    flex: 1,
    fontFamily: typography.bodySemiBoldFontFamily,
    fontSize: 14,
    lineHeight: 20
  },
  surface: {
    flex: 1,
    maxWidth: 760,
    width: "100%"
  },
  turnBlock: {
    gap: spacing.xs
  }
});
