import Ionicons from "@expo/vector-icons/Ionicons";
import { Fragment, ReactNode, Ref, RefObject, useEffect, useRef, useState } from "react";
import {
  Image,
  Animated,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  ViewStyle,
  StyleProp
} from "react-native";
import type { ImageSourcePropType, NativeScrollEvent, NativeSyntheticEvent, TextStyle } from "react-native";

import { alpha, layout, radius, spacing, typography, type Palette } from "../theme";
import { useTheme, useThemedStyles } from "../themeContext";
import { useMotionPreference } from "./useMotionPreference";
import { splitSmallStep } from "../features/chat/smallStep";

type IconName = any;

export type ChatParticipant = {
  id: string;
  name: string;
  avatar?: ImageSourcePropType;
  role?: string;
};

export type ChatBubbleTone = "user" | "guide" | "system";

export type ChatSessionSummary = {
  id: string;
  title: string;
  meta?: string;
};

export type ChatHeaderMenuAction = {
  id: string;
  label: string;
  icon: IconName;
  onPress: () => void;
  confirmTitle?: string;
  confirmBody?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  disabled?: boolean;
  /** "danger" draws the row in the error colour and keeps it last in the ⋮ sheet (report). */
  tone?: "danger";
  /** One short line under the label (what the row does, e.g. «Xem miễn phí · không tính lượt»). */
  hint?: string;
  /** A small gold tag beside the label until the person has opened it once («MỚI»). */
  badge?: string;
};

type ChatScrollHandler = (event: NativeSyntheticEvent<NativeScrollEvent>) => void;

export function ChatSurface({
  children,
  composer,
  contentContainerStyle,
  header,
  onContentSizeChange,
  onMomentumScrollEnd,
  onScroll,
  onScrollBeginDrag,
  onScrollEndDrag,
  scrollRef,
  style
}: {
  children: ReactNode;
  composer?: ReactNode;
  contentContainerStyle?: StyleProp<ViewStyle>;
  header?: ReactNode;
  /** Optional scroll hooks so a room can follow a growing reply only while the reader stays at the bottom. */
  onContentSizeChange?: (width: number, height: number) => void;
  onMomentumScrollEnd?: ChatScrollHandler;
  onScroll?: ChatScrollHandler;
  onScrollBeginDrag?: ChatScrollHandler;
  onScrollEndDrag?: ChatScrollHandler;
  scrollRef?: RefObject<ScrollView | null>;
  style?: ViewStyle;
}) {
  const chatStyles = useThemedStyles(makeChatStyles);
  return (
    <View style={[chatStyles.surface, style]}>
      {header}
      <ScrollView
        testID="chat-message-scroll"
        style={{ flex: 1, minHeight: 0 }}
        ref={scrollRef}
        contentContainerStyle={[chatStyles.messages, contentContainerStyle]}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={onContentSizeChange}
        onMomentumScrollEnd={onMomentumScrollEnd}
        onScroll={onScroll}
        onScrollBeginDrag={onScrollBeginDrag}
        onScrollEndDrag={onScrollEndDrag}
        scrollEventThrottle={onScroll ? 64 : undefined}
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
      {composer}
    </View>
  );
}

export function ChatParticipantStrip({
  participants,
  addLabel,
  density = "regular",
  onAdd,
  selectedIds = [],
  onParticipantPress
}: {
  participants: ChatParticipant[];
  addLabel?: string;
  density?: "regular" | "compact";
  onAdd?: () => void;
  selectedIds?: string[];
  onParticipantPress?: (participant: ChatParticipant) => void;
}) {
  const { colors } = useTheme();
  const chatStyles = useThemedStyles(makeChatStyles);
  const compact = density === "compact";

  return (
    <ScrollView
      horizontal
      contentContainerStyle={[chatStyles.participantStrip, compact && chatStyles.participantStripCompact]}
      keyboardShouldPersistTaps="handled"
      showsHorizontalScrollIndicator={false}
      style={[chatStyles.participantScroller, compact && chatStyles.participantScrollerCompact]}
    >
      {participants.map((participant) => {
        const selected = selectedIds.includes(participant.id);
        return (
          <Pressable
            key={participant.id}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onParticipantPress?.(participant)}
            style={[chatStyles.participantPill, compact && chatStyles.participantPillCompact, selected && chatStyles.participantPillSelected]}
          >
            <Avatar participant={participant} size={compact ? 26 : 34} />
            <View style={chatStyles.participantCopy}>
              <Text numberOfLines={1} style={chatStyles.participantName}>
                {participant.name}
              </Text>
              {participant.role ? (
                <Text numberOfLines={1} style={chatStyles.participantRole}>
                  {participant.role}
                </Text>
              ) : null}
            </View>
          </Pressable>
        );
      })}
      {onAdd ? (
        <Pressable accessibilityRole="button" onPress={onAdd} style={[chatStyles.addParticipantButton, compact && chatStyles.addParticipantButtonCompact]}>
          <Ionicons name="person-add-outline" size={compact ? 16 : 18} color={colors.gold} />
          {addLabel ? <Text style={chatStyles.addParticipantLabel}>{addLabel}</Text> : null}
        </Pressable>
      ) : null}
    </ScrollView>
  );
}

export type ChatInfoContent = {
  /** Screen reader label of the ⓘ button and title of the sheet. */
  title: string;
  paragraphs: string[];
  closeLabel: string;
  /** Optional row under the paragraphs that opens another page (Oracle: «Ai đọc được chuyện bạn kể»). The sheet closes first. */
  link?: { label: string; onPress: () => void };
};

/**
 * Dimmed screen and panel of the chat sheets. The area that closes is a sibling of the panel, not its parent (as in
 * Sheet): a pressable parent would hide the panel's own text and buttons from a screen reader.
 */
function SheetFrame({ children, closeLabel, onClose }: { children: ReactNode; closeLabel: string; onClose: () => void }) {
  const chatStyles = useThemedStyles(makeChatStyles);
  return (
    <View accessibilityViewIsModal style={chatStyles.sheetBackdrop}>
      <Pressable accessibilityLabel={closeLabel} accessibilityRole="button" onPress={onClose} style={chatStyles.sheetScrim} testID="chat-sheet-scrim" />
      <View style={chatStyles.confirmSheet}>{children}</View>
    </View>
  );
}

/** Chat room header, v5: one row (back, portrait, name, ⓘ, ⋮). History and room actions live in the ⋮ sheet. */
export function ChatRoomHeader({
  activeSessionId,
  avatar,
  avatarLetter,
  avatarTint,
  hideAvatar,
  hideMenu,
  subtitleBelow,
  backLabel,
  menuLabel,
  emptyHistoryLabel,
  historyLabel,
  historyTitle,
  info,
  menuActions = [],
  onBack,
  onResumeSession,
  sessions = [],
  style,
  subtitle,
  title
}: {
  activeSessionId?: string;
  avatar?: ImageSourcePropType;
  /** Letter shown on a coloured tile when there is no portrait (Oracle uses «O»). */
  avatarLetter?: string;
  avatarTint?: string;
  /** Long names (Council): no placeholder tile, so the title gets its width. */
  hideAvatar?: boolean;
  /** A long subtitle runs across the whole header under the buttons instead of being cut beside them. */
  subtitleBelow?: boolean;
  /** Spoken name of the back button in the app language (analysis CH-10). */
  backLabel: string;
  emptyHistoryLabel?: string;
  /** With a history label the ⋮ sheet starts with a «history» row that lists the saved sessions. */
  historyLabel?: string;
  historyTitle?: string;
  /** The «Giới thiệu AI & giới hạn» sheet opened by ⓘ and by the same row in the ⋮ sheet. */
  info?: ChatInfoContent;
  menuActions?: ChatHeaderMenuAction[];
  onBack: () => void;
  onResumeSession?: (sessionId: string) => void;
  sessions?: ChatSessionSummary[];
  style?: StyleProp<ViewStyle>;
  subtitle?: string;
  title: string;
} & (
  /** Pages with no room actions (Thư viện, Lịch sử) show no ⋮ button; the others name it in the app language. */
  | { hideMenu: true; menuLabel?: string }
  | { hideMenu?: false; menuLabel: string }
)) {
  const { colors } = useTheme();
  const chatStyles = useThemedStyles(makeChatStyles);
  const [sheet, setSheet] = useState<"none" | "menu" | "history" | "info">("none");
  const [confirmAction, setConfirmAction] = useState<ChatHeaderMenuAction | null>(null);

  const runAction = (action: ChatHeaderMenuAction) => {
    setSheet("none");
    if (action.confirmTitle || action.confirmBody) {
      setConfirmAction(action);
      return;
    }
    action.onPress();
  };

  // Danger rows (report) stay last; the info row sits just before them.
  const firstDanger = menuActions.findIndex((action) => action.tone === "danger");
  const insertAt = firstDanger === -1 ? menuActions.length : firstDanger;
  const rows: { key: string; label: string; icon: IconName; tone?: "danger"; disabled?: boolean; hint?: string; badge?: string; onPress: () => void }[] = [];
  if (historyLabel) rows.push({ key: "history", label: historyLabel, icon: "time-outline", onPress: () => setSheet("history") });
  menuActions.forEach((action, index) => {
    if (info && index === insertAt) rows.push({ key: "info", label: info.title, icon: "information-circle-outline", onPress: () => setSheet("info") });
    rows.push({ key: action.id, label: action.label, icon: action.icon, tone: action.tone, disabled: action.disabled, hint: action.hint, badge: action.badge, onPress: () => runAction(action) });
  });
  if (info && insertAt >= menuActions.length) rows.push({ key: "info", label: info.title, icon: "information-circle-outline", onPress: () => setSheet("info") });

  return (
    <View style={[chatStyles.roomHeaderBlock, style]}>
      <View style={chatStyles.roomHeader}>
        <Pressable accessibilityRole="button" accessibilityLabel={backLabel} hitSlop={6} onPress={onBack} style={chatStyles.roomHeaderButton}>
          <Ionicons name="arrow-back-outline" size={22} color={colors.ivory} />
        </Pressable>

        {hideAvatar ? null : avatar ? (
          <Image accessibilityIgnoresInvertColors resizeMode="cover" source={avatar} style={chatStyles.roomHeaderAvatar} />
        ) : (
          <View style={[chatStyles.roomHeaderAvatarFallback, avatarTint ? { backgroundColor: avatarTint, borderColor: avatarTint } : null]}>
            {avatarLetter ? (
              <Text style={[chatStyles.avatarFallbackText, avatarTint ? { color: "#151416" } : null]}>{avatarLetter}</Text>
            ) : (
              <Ionicons name="sparkles-outline" size={16} color={colors.gold} />
            )}
          </View>
        )}

        <View style={chatStyles.roomHeaderCopy}>
          <Text numberOfLines={hideAvatar ? 3 : 2} style={chatStyles.roomHeaderTitle}>{title}</Text>
          {subtitle && !subtitleBelow ? <Text numberOfLines={1} style={chatStyles.roomHeaderSubtitle}>{subtitle}</Text> : null}
        </View>

        {info ? (
          <Pressable
            accessibilityLabel={info.title}
            accessibilityRole="button"
            hitSlop={4}
            onPress={() => setSheet("info")}
            style={chatStyles.roomHeaderButtonGhost}
          >
            <Ionicons name="information-circle-outline" size={22} color={colors.ivory} />
          </Pressable>
        ) : null}

        {hideMenu ? null : (
          <Pressable
            accessibilityLabel={menuLabel}
            accessibilityRole="button"
            accessibilityState={{ expanded: sheet === "menu" }}
            hitSlop={4}
            onPress={() => setSheet("menu")}
            style={chatStyles.roomHeaderButtonGhost}
          >
            <Ionicons name="ellipsis-vertical" size={20} color={colors.ivory} />
          </Pressable>
        )}
      </View>

      {subtitle && subtitleBelow ? <Text style={chatStyles.roomHeaderSubtitle}>{subtitle}</Text> : null}

      {sheet !== "none" ? (
        <Modal animationType="fade" transparent visible onRequestClose={() => setSheet("none")}>
          <SheetFrame closeLabel={info?.closeLabel ?? backLabel} onClose={() => setSheet("none")}>
            {sheet === "menu" ? (
              <View style={chatStyles.menuList}>
                {rows.map((row) => (
                  <Pressable
                    key={row.key}
                    accessibilityRole="button"
                    accessibilityState={{ disabled: row.disabled }}
                    disabled={row.disabled}
                    onPress={row.onPress}
                    style={[chatStyles.menuRow, row.disabled && chatStyles.disabled]}
                  >
                    <Ionicons name={row.icon} size={20} color={row.tone === "danger" ? colors.errorText : colors.gold} />
                    <View style={chatStyles.menuRowCopy}>
                      <Text style={[chatStyles.menuRowText, row.tone === "danger" && { color: colors.errorText }]}>{row.label}</Text>
                      {row.hint ? <Text style={chatStyles.menuRowHint}>{row.hint}</Text> : null}
                    </View>
                    {row.badge ? <Text style={chatStyles.menuRowBadge}>{row.badge}</Text> : null}
                  </Pressable>
                ))}
              </View>
            ) : null}

            {sheet === "history" ? (
              <View style={chatStyles.menuList}>
                <Text accessibilityRole="header" style={chatStyles.confirmTitle}>{historyTitle ?? historyLabel}</Text>
                {sessions.length > 0 ? (
                  sessions.slice(0, 8).map((session) => {
                    const active = session.id === activeSessionId;
                    return (
                      <Pressable
                        key={session.id}
                        accessibilityRole="button"
                        accessibilityState={{ selected: active }}
                        onPress={() => {
                          onResumeSession?.(session.id);
                          setSheet("none");
                        }}
                        style={[chatStyles.sessionRow, active && chatStyles.sessionRowActive]}
                      >
                        <View style={chatStyles.sessionCopy}>
                          <Text numberOfLines={1} style={chatStyles.sessionTitle}>{session.title}</Text>
                          {session.meta ? <Text numberOfLines={1} style={chatStyles.sessionMeta}>{session.meta}</Text> : null}
                        </View>
                        <Ionicons name={active ? "checkmark-circle-outline" : "chevron-forward-outline"} size={18} color={active ? colors.gold : colors.moon} />
                      </Pressable>
                    );
                  })
                ) : (
                  <Text style={chatStyles.sessionEmpty}>{emptyHistoryLabel}</Text>
                )}
              </View>
            ) : null}

            {sheet === "info" && info ? <ChatInfoSheetBody info={info} onClose={() => setSheet("none")} /> : null}
          </SheetFrame>
        </Modal>
      ) : null}

      {confirmAction ? (
        <Modal animationType="fade" transparent visible onRequestClose={() => setConfirmAction(null)}>
          <SheetFrame closeLabel={confirmAction.cancelLabel ?? backLabel} onClose={() => setConfirmAction(null)}>
            <Text style={chatStyles.confirmTitle}>{confirmAction.confirmTitle}</Text>
            {confirmAction.confirmBody ? <Text style={chatStyles.confirmBody}>{confirmAction.confirmBody}</Text> : null}
            <View style={chatStyles.confirmActions}>
              <Pressable accessibilityRole="button" onPress={() => setConfirmAction(null)} style={chatStyles.confirmSecondary}>
                <Text style={chatStyles.confirmSecondaryText}>{confirmAction.cancelLabel ?? "Cancel"}</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  const action = confirmAction;
                  setConfirmAction(null);
                  action.onPress();
                }}
                style={chatStyles.confirmPrimary}
              >
                <Text style={chatStyles.confirmPrimaryText}>{confirmAction.confirmLabel ?? confirmAction.label}</Text>
              </Pressable>
            </View>
          </SheetFrame>
        </Modal>
      ) : null}
    </View>
  );
}

export type ChatDialogAction = {
  label: string;
  onPress: () => void;
  /** "primary" is the gold button, "danger" the outlined destructive one; default is the plain outline. */
  tone?: "primary" | "danger";
};

/** A question the person must answer before something happens to their data (delete, start new, hide titles). */
export function ChatDialog({
  actions,
  body,
  children,
  closeLabel,
  link,
  onClose,
  title
}: {
  actions: ChatDialogAction[];
  body?: string[];
  children?: ReactNode;
  closeLabel: string;
  link?: { label: string; onPress: () => void };
  onClose: () => void;
  title: string;
}) {
  const { colors } = useTheme();
  const chatStyles = useThemedStyles(makeChatStyles);
  return (
    <Modal animationType="fade" transparent visible onRequestClose={onClose}>
      <SheetFrame closeLabel={closeLabel} onClose={onClose}>
        <Text accessibilityRole="header" style={chatStyles.confirmTitle}>{title}</Text>
        <ScrollView style={chatStyles.infoScroll}>
          {(body ?? []).map((paragraph, index) => (
            <Text key={index} style={[chatStyles.confirmBody, index > 0 && chatStyles.infoGap]}>{paragraph}</Text>
          ))}
          {children}
        </ScrollView>
        {link ? (
          <Pressable accessibilityRole="link" accessibilityLabel={link.label} onPress={link.onPress} style={chatStyles.infoLink}>
            <Text style={chatStyles.infoLinkText}>{link.label}</Text>
            <Ionicons name="chevron-forward-outline" size={16} color={colors.tealOnDark} />
          </Pressable>
        ) : null}
        <View style={chatStyles.confirmActions}>
          {actions.map((action) => (
            <Pressable
              key={action.label}
              accessibilityRole="button"
              onPress={action.onPress}
              style={action.tone === "primary" ? chatStyles.confirmPrimary : [chatStyles.confirmSecondary, action.tone === "danger" && { borderColor: colors.errorText }]}
            >
              <Text style={action.tone === "primary" ? chatStyles.confirmPrimaryText : [chatStyles.confirmSecondaryText, action.tone === "danger" && { color: colors.errorText }]}>{action.label}</Text>
            </Pressable>
          ))}
        </View>
      </SheetFrame>
    </Modal>
  );
}

function ChatInfoSheetBody({ info, onClose }: { info: ChatInfoContent; onClose: () => void }) {
  const { colors } = useTheme();
  const chatStyles = useThemedStyles(makeChatStyles);
  return (
    <View style={chatStyles.menuList}>
      <Text accessibilityRole="header" style={chatStyles.confirmTitle}>{info.title}</Text>
      <ScrollView style={chatStyles.infoScroll}>
        {info.paragraphs.map((paragraph, index) => (
          <Text key={index} style={[chatStyles.confirmBody, index > 0 && chatStyles.infoGap]}>{paragraph}</Text>
        ))}
      </ScrollView>
      {info.link ? (
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={info.link.label}
          onPress={() => { onClose(); info.link?.onPress(); }}
          style={chatStyles.infoLink}
        >
          <Text style={chatStyles.infoLinkText}>{info.link.label}</Text>
          <Ionicons name="chevron-forward-outline" size={16} color={colors.tealOnDark} />
        </Pressable>
      ) : null}
      <Pressable accessibilityRole="button" onPress={onClose} style={chatStyles.confirmSecondary}>
        <Text style={chatStyles.confirmSecondaryText}>{info.closeLabel}</Text>
      </Pressable>
    </View>
  );
}

export function ChatContextNotice({
  brief,
  detail,
  detailLabel
}: {
  brief: string;
  detail?: string;
  detailLabel?: string;
}) {
  const { colors } = useTheme();
  const chatStyles = useThemedStyles(makeChatStyles);
  const [expanded, setExpanded] = useState(false);

  return (
    <View style={chatStyles.contextNotice}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={() => detail && setExpanded((value) => !value)}
        style={chatStyles.contextNoticeTrigger}
      >
        <Ionicons name="information-circle-outline" size={15} color={colors.gold} />
        <Text numberOfLines={expanded ? undefined : 2} style={chatStyles.contextNoticeText}>{brief}</Text>
        {detail ? <Text style={chatStyles.contextNoticeLink}>{detailLabel ?? "Info"}</Text> : null}
      </Pressable>
      {expanded && detail ? <Text style={chatStyles.contextNoticeDetail}>{detail}</Text> : null}
    </View>
  );
}

export function ChatMessageBubble({
  action,
  author,
  children,
  meta,
  smallStepTitle,
  tone = "guide"
}: {
  action?: ReactNode;
  author?: string;
  /** Kept for callers; the AI's reply is flat text now, so no small portrait is drawn beside it. */
  avatar?: ImageSourcePropType;
  children: ReactNode;
  meta?: string;
  /** Set for a guide's reply only: a labelled «Một bước nhỏ: …» is then shown as its own block under this title. */
  smallStepTitle?: string;
  tone?: ChatBubbleTone;
}) {
  const chatStyles = useThemedStyles(makeChatStyles);
  const stepParts = smallStepTitle && tone === "guide" && typeof children === "string" ? splitSmallStep(children) : null;
  const isUser = tone === "user";
  const isSystem = tone === "system";

  if (isSystem) {
    return (
      <View style={chatStyles.systemMessage}>
        <Text style={chatStyles.systemMessageText}>{children}</Text>
      </View>
    );
  }

  return (
    <View style={[chatStyles.messageRow, isUser && chatStyles.userMessageRow]}>
      {/* Owner-approved Bản 4 (20/12/2026): the AI's words are flat text under a gold name label, no bubble and no small portrait (the portrait lives in the header); only the person's words sit in a bubble. */}
      <View style={[isUser ? chatStyles.bubble : chatStyles.flatMessage, isUser && chatStyles.userBubble]}>
        {author ? (
          <Text numberOfLines={1} style={[chatStyles.bubbleAuthor, isUser && chatStyles.userBubbleAuthor]}>
            {author}
          </Text>
        ) : null}
        {stepParts ? (
          <View style={chatStyles.stepParts}>
            {stepParts.before ? <MarkdownMessageText text={stepParts.before} style={chatStyles.bubbleBody} /> : null}
            <View style={chatStyles.stepBlock}>
              <Text style={chatStyles.stepTitle}>{smallStepTitle}</Text>
              <MarkdownMessageText text={stepParts.step} style={chatStyles.bubbleBody} />
            </View>
            {stepParts.after ? <MarkdownMessageText text={stepParts.after} style={chatStyles.bubbleBody} /> : null}
          </View>
        ) : typeof children === "string" ? (
          <MarkdownMessageText
            text={children}
            style={[chatStyles.bubbleBody, isUser && chatStyles.userBubbleBody]}
          />
        ) : <Text style={[chatStyles.bubbleBody, isUser && chatStyles.userBubbleBody]}>{children}</Text>}
        {meta || action ? (
          <View style={chatStyles.bubbleFooter}>
            {meta ? <Text style={[chatStyles.bubbleMeta, isUser && chatStyles.userBubbleMeta]}>{meta}</Text> : null}
            {action}
          </View>
        ) : null}
      </View>
    </View>
  );
}

/**
 * Small, dependency-free Markdown subset for model responses. It deliberately
 * supports only safe presentation marks and leaves links inert; chat text must
 * never become executable UI. Line marks: headings (#..######) become a bold
 * line, bullets (-, *, +) become "•", "> " quotes become italic, horizontal
 * rules become a blank line. Inline marks: **bold**, *italic*, `code`; marks
 * never span lines, so an unclosed mark while a reply streams stays plain text.
 */
function renderInlineMarkdown(line: string, keyPrefix: string, chatStyles: ReturnType<typeof makeChatStyles>): ReactNode[] {
  return line.split(/(\*\*[^*\n]+\*\*|`[^`\n]+`|\*[^*\s][^*\n]*\*)/g).map((part, index) => {
    const key = `${keyPrefix}-${index}`;
    if (part.length > 4 && part.startsWith("**") && part.endsWith("**")) {
      return <Text key={key} style={chatStyles.markdownBold}>{part.slice(2, -2)}</Text>;
    }
    if (part.length > 2 && part.startsWith("`") && part.endsWith("`")) {
      return <Text key={key} style={chatStyles.markdownCode}>{part.slice(1, -1)}</Text>;
    }
    if (part.length > 2 && part.startsWith("*") && part.endsWith("*")) {
      return <Text key={key} style={chatStyles.markdownItalic}>{part.slice(1, -1)}</Text>;
    }
    return part;
  });
}

function MarkdownMessageText({ text, style }: { text: string; style: StyleProp<TextStyle> }) {
  const chatStyles = useThemedStyles(makeChatStyles);
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  return (
    <Text style={style}>
      {lines.map((line, index) => {
        const key = `l${index}`;
        const breakBefore = index > 0 ? "\n" : "";
        if (/^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/.test(line)) return <Fragment key={key}>{breakBefore}</Fragment>;
        const heading = /^\s{0,3}#{1,6}\s+(.+?)(?:\s+#+)?\s*$/.exec(line);
        if (heading) {
          return <Fragment key={key}>{breakBefore}<Text style={chatStyles.markdownBold}>{renderInlineMarkdown(heading[1], key, chatStyles)}</Text></Fragment>;
        }
        const bullet = /^(\s*)[-*+]\s+(.*)$/.exec(line);
        if (bullet) {
          const indent = "  ".repeat(Math.min(3, Math.floor(bullet[1].length / 2)));
          return <Fragment key={key}>{breakBefore}{`${indent}• `}{renderInlineMarkdown(bullet[2], key, chatStyles)}</Fragment>;
        }
        const quote = /^\s{0,3}>\s?(.*)$/.exec(line);
        if (quote) {
          return <Fragment key={key}>{breakBefore}<Text style={chatStyles.markdownItalic}>{renderInlineMarkdown(quote[1], key, chatStyles)}</Text></Fragment>;
        }
        return <Fragment key={key}>{breakBefore}{renderInlineMarkdown(line, key, chatStyles)}</Fragment>;
      })}
    </Text>
  );
}

export function ChatComposer({
  accessibilityLabel,
  sendLabel,
  disabled,
  inputRef,
  onChangeText,
  onSend,
  placeholder,
  sendIcon = "send-outline",
  value
}: {
  accessibilityLabel?: string;
  /** Lets a room put the cursor in the box after it fills a starter question (Oracle). */
  inputRef?: Ref<TextInput>;
  /** Screen reader label of the send button, in the app language. */
  sendLabel: string;
  disabled?: boolean;
  onChangeText: (value: string) => void;
  onSend: () => void;
  placeholder: string;
  sendIcon?: IconName;
  value: string;
}) {
  const { colors } = useTheme();
  const chatStyles = useThemedStyles(makeChatStyles);
  const canSend = value.trim().length > 0 && !disabled;

  return (
    <View style={chatStyles.composerDock}>
      <TextInput
        accessibilityLabel={accessibilityLabel ?? placeholder}
        multiline
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.moon}
        ref={inputRef}
        style={chatStyles.composerInput}
        value={value}
      />
      <Pressable
        accessibilityLabel={sendLabel}
        accessibilityRole="button"
        accessibilityState={{ disabled: !canSend }}
        disabled={!canSend}
        onPress={onSend}
        style={[chatStyles.sendButton, !canSend && chatStyles.disabled]}
      >
        <Ionicons name={sendIcon} size={18} color={colors.charcoal} />
      </Pressable>
    </View>
  );
}

/** A truthful, low-motion status marker. It never suggests fake percentage progress. */
export function ChatThinkingIndicator({ label }: { label: string }) {
  const chatStyles = useThemedStyles(makeChatStyles);
  const reduceMotion = useMotionPreference();
  // React Native's Animated implementation is not present in a few lightweight
  // renderers (including our component-test renderer). Keep the status readable
  // there instead of letting a decorative animation break the conversation.
  const animationRuntime = (Animated ?? {}) as typeof Animated & { Value?: new (value: number) => any; View?: typeof View };
  const canAnimate = typeof animationRuntime.Value === "function" && Boolean(animationRuntime.View);
  const opacityRef = useRef<any>(null);
  if (!opacityRef.current && canAnimate) opacityRef.current = new animationRuntime.Value!(1);
  const opacity = opacityRef.current;
  useEffect(() => {
    if (!canAnimate || !opacity) return undefined;
    if (reduceMotion) { opacity.setValue?.(1); return undefined; }
    const animation = Animated.loop(Animated.sequence([
      Animated.timing(opacity, { toValue: 1, duration: 650, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 0.35, duration: 650, useNativeDriver: true })
    ]));
    animation.start();
    return () => animation.stop();
  }, [canAnimate, opacity, reduceMotion]);
  const AnimatedDot = canAnimate ? animationRuntime.View! : View;
  return (
    <View accessibilityLiveRegion="polite" style={chatStyles.thinkingRow}>
      <AnimatedDot style={[chatStyles.thinkingDot, canAnimate && opacity ? { opacity } : null]} />
      <AnimatedDot style={[chatStyles.thinkingDot, canAnimate && opacity ? { opacity: opacity.interpolate({ inputRange: [0.35, 1], outputRange: [0.55, 0.8] }) } : null]} />
      <AnimatedDot style={[chatStyles.thinkingDot, canAnimate && opacity ? { opacity: opacity.interpolate({ inputRange: [0.35, 1], outputRange: [0.8, 0.55] }) } : null]} />
      <Text style={chatStyles.thinkingLabel}>{label}</Text>
    </View>
  );
}

export function QuickReplyRail({
  prompts,
  onSelect,
  wrap = false
}: {
  prompts: Array<{ id: string; label: string }>;
  onSelect: (prompt: { id: string; label: string }) => void;
  wrap?: boolean;
}) {
  const chatStyles = useThemedStyles(makeChatStyles);
  if (prompts.length === 0) return null;

  const replies = prompts.map((prompt) => (
    <Pressable key={prompt.id} accessibilityRole="button" onPress={() => onSelect(prompt)} style={[chatStyles.quickReply, wrap && chatStyles.quickReplyWrapItem]}>
      <Text style={[chatStyles.quickReplyText, wrap && chatStyles.quickReplyWrapText]}>{prompt.label}</Text>
    </Pressable>
  ));

  if (wrap) return <View style={chatStyles.quickReplyWrap}>{replies}</View>;

  return (
    <ScrollView
      horizontal
      contentContainerStyle={chatStyles.quickReplyRail}
      keyboardShouldPersistTaps="handled"
      showsHorizontalScrollIndicator={false}
    >
      {replies}
    </ScrollView>
  );
}

export function ChatSessionControls({
  activeSessionId,
  emptyLabel,
  historyLabel,
  historyTitle,
  newLabel,
  onNew,
  onResume,
  sessions
}: {
  activeSessionId?: string;
  emptyLabel?: string;
  historyLabel: string;
  historyTitle: string;
  newLabel: string;
  onNew: () => void;
  onResume: (sessionId: string) => void;
  sessions: ChatSessionSummary[];
}) {
  const { colors } = useTheme();
  const chatStyles = useThemedStyles(makeChatStyles);
  const [expanded, setExpanded] = useState(false);

  return (
    <View style={chatStyles.sessionBlock}>
      <View style={chatStyles.sessionActionRow}>
        <Pressable accessibilityRole="button" onPress={onNew} style={chatStyles.sessionActionButton}>
          <Ionicons name="add-circle-outline" size={16} color={colors.gold} />
          <Text style={chatStyles.sessionActionText}>{newLabel}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded }}
          onPress={() => setExpanded((value) => !value)}
          style={chatStyles.sessionActionButton}
        >
          <Ionicons name="time-outline" size={16} color={colors.gold} />
          <Text style={chatStyles.sessionActionText}>{historyLabel}</Text>
        </Pressable>
      </View>

      {expanded ? (
        <View style={chatStyles.sessionHistoryPanel}>
          <Text style={chatStyles.sessionHistoryTitle}>{historyTitle}</Text>
          {sessions.length > 0 ? (
            sessions.slice(0, 8).map((session) => {
              const active = session.id === activeSessionId;
              return (
                <Pressable
                  key={session.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => {
                    onResume(session.id);
                    setExpanded(false);
                  }}
                  style={[chatStyles.sessionRow, active && chatStyles.sessionRowActive]}
                >
                  <View style={chatStyles.sessionCopy}>
                    <Text numberOfLines={1} style={chatStyles.sessionTitle}>{session.title}</Text>
                    {session.meta ? <Text numberOfLines={1} style={chatStyles.sessionMeta}>{session.meta}</Text> : null}
                  </View>
                  <Ionicons name={active ? "checkmark-circle-outline" : "chevron-forward-outline"} size={18} color={active ? colors.gold : colors.moon} />
                </Pressable>
              );
            })
          ) : (
            <Text style={chatStyles.sessionEmpty}>{emptyLabel}</Text>
          )}
        </View>
      ) : null}
    </View>
  );
}

function Avatar({ participant, size }: { participant: ChatParticipant; size: number }) {
  const chatStyles = useThemedStyles(makeChatStyles);
  if (participant.avatar) {
    return <Image source={participant.avatar} style={[chatStyles.avatar, { height: size, width: size }]} />;
  }

  return (
    <View style={[chatStyles.avatarFallback, { height: size, width: size }]}>
      <Text style={chatStyles.avatarFallbackText}>{participant.name.slice(0, 1)}</Text>
    </View>
  );
}

const makeChatStyles = (colors: Palette) => StyleSheet.create({
  surface: {
    backgroundColor: colors.surface,
    flex: 1,
    minHeight: 0
  },
  thinkingRow: { alignItems: "center", flexDirection: "row", gap: 5, paddingVertical: 2 },
  thinkingDot: { backgroundColor: colors.gold, borderRadius: 4, height: 5, width: 5 },
  thinkingLabel: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 12, marginLeft: spacing.xs },
  roomHeaderBlock: {
    backgroundColor: colors.surface,
    borderBottomColor: colors.hairline,
    borderBottomWidth: 1,
    gap: spacing.xs,
    padding: spacing.md,
    paddingTop: spacing.sm
  },
  roomHeader: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm
  },
  roomHeaderButton: {
    alignItems: "center",
    backgroundColor: colors.panel,
    borderColor: colors.border,
    borderRadius: radius.control,
    borderWidth: 1,
    height: layout.minimumTouchTarget,
    justifyContent: "center",
    width: layout.minimumTouchTarget
  },
  roomHeaderAvatar: {
    borderColor: alpha(colors.gold, 0.26),
    borderRadius: radius.control,
    borderWidth: 1,
    height: 34,
    width: 34
  },
  roomHeaderAvatarFallback: {
    alignItems: "center",
    backgroundColor: alpha(colors.gold, 0.14),
    borderColor: alpha(colors.gold, 0.28),
    borderRadius: radius.control,
    borderWidth: 1,
    height: 34,
    justifyContent: "center",
    width: 34
  },
  roomHeaderCopy: {
    flex: 1,
    minWidth: 0
  },
  roomHeaderButtonGhost: {
    alignItems: "center",
    height: layout.minimumTouchTarget,
    justifyContent: "center",
    width: layout.minimumTouchTarget
  },
  menuList: { gap: spacing.xs },
  menuRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.md,
    minHeight: 48,
    paddingHorizontal: spacing.xs
  },
  menuRowCopy: { flex: 1, minWidth: 0, paddingVertical: 4 },
  menuRowText: {
    color: colors.ivory,
    fontFamily: typography.bodySemiBoldFontFamily,
    fontSize: 15
  },
  menuRowHint: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 12, lineHeight: 17, marginTop: 2 },
  menuRowBadge: { color: colors.gold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 11 },
  infoScroll: { maxHeight: 320 },
  infoGap: { marginTop: spacing.sm },
  infoLink: {
    alignItems: "center",
    borderColor: colors.accentBorder,
    borderRadius: radius.control,
    borderWidth: 1,
    flexDirection: "row",
    gap: spacing.xs,
    justifyContent: "space-between",
    minHeight: layout.minimumTouchTarget,
    paddingHorizontal: spacing.md
  },
  infoLinkText: { color: colors.tealOnDark, flexShrink: 1, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14, lineHeight: 20 },
  roomHeaderTitle: {
    color: colors.ivory,
    fontFamily: typography.bodySemiBoldFontFamily,
    fontSize: 16,
    lineHeight: 20
  },
  roomHeaderSubtitle: {
    color: colors.textSmall,
    fontFamily: typography.bodyFontFamily,
    fontSize: 12,
    marginTop: 1
  },
  headerPanel: {
    backgroundColor: colors.surfaceLow,
    borderColor: colors.border,
    borderRadius: radius.card,
    borderWidth: 1,
    gap: spacing.xs,
    padding: spacing.sm
  },
  headerPanelTitle: {
    color: colors.gold,
    fontFamily: typography.bodySemiBoldFontFamily,
    fontSize: 12,
    textTransform: "uppercase"
  },
  menuAction: {
    alignItems: "center",
    backgroundColor: colors.panel,
    borderColor: colors.border,
    borderRadius: radius.card,
    borderWidth: 1,
    flexDirection: "row",
    gap: spacing.sm,
    minHeight: layout.minimumTouchTarget,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs
  },
  menuActionText: {
    color: colors.ivory,
    flex: 1,
    fontFamily: typography.bodySemiBoldFontFamily,
    fontSize: 13
  },
  sheetBackdrop: {
    backgroundColor: colors.scrim,
    flex: 1,
    justifyContent: "flex-end",
    padding: spacing.md
  },
  sheetScrim: { bottom: 0, left: 0, position: "absolute", right: 0, top: 0 },
  confirmSheet: {
    backgroundColor: colors.panel,
    borderColor: colors.border,
    borderRadius: radius.card,
    borderWidth: 1,
    gap: spacing.sm,
    padding: spacing.md
  },
  confirmTitle: {
    color: colors.ivory,
    fontFamily: typography.headlineFontFamily,
    fontSize: 22,
    fontWeight: "700"
  },
  confirmBody: {
    color: colors.moon,
    fontFamily: typography.bodyFontFamily,
    fontSize: 14,
    lineHeight: 20
  },
  confirmActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    justifyContent: "flex-end",
    marginTop: spacing.xs
  },
  confirmPrimary: {
    alignItems: "center",
    backgroundColor: colors.gold,
    borderRadius: radius.control,
    minHeight: layout.minimumTouchTarget,
    justifyContent: "center",
    paddingHorizontal: spacing.md
  },
  confirmPrimaryText: {
    color: colors.charcoal,
    fontFamily: typography.bodySemiBoldFontFamily,
    fontSize: 13
  },
  confirmSecondary: {
    alignItems: "center",
    borderColor: colors.border,
    borderRadius: radius.control,
    borderWidth: 1,
    minHeight: layout.minimumTouchTarget,
    justifyContent: "center",
    paddingHorizontal: spacing.md
  },
  confirmSecondaryText: {
    color: colors.ivory,
    fontFamily: typography.bodySemiBoldFontFamily,
    fontSize: 13
  },
  contextNotice: {
    gap: spacing.xs
  },
  contextNoticeTrigger: {
    alignItems: "center",
    alignSelf: "center",
    flexDirection: "row",
    gap: spacing.xs,
    maxWidth: "94%",
    paddingHorizontal: spacing.xs,
    paddingVertical: 2
  },
  contextNoticeText: {
    color: colors.textSmall,
    flexShrink: 1,
    fontFamily: typography.bodyFontFamily,
    fontSize: 11,
    lineHeight: 16,
    textAlign: "center"
  },
  contextNoticeLink: {
    color: colors.gold,
    fontFamily: typography.bodySemiBoldFontFamily,
    fontSize: 11
  },
  contextNoticeDetail: {
    alignSelf: "center",
    color: colors.textSmall,
    fontFamily: typography.bodyFontFamily,
    fontSize: 12,
    lineHeight: 18,
    maxWidth: "92%",
    textAlign: "center"
  },
  messages: {
    flexGrow: 1,
    gap: spacing.md,
    padding: spacing.md,
    paddingBottom: spacing.lg
  },
  participantStrip: {
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm
  },
  participantStripCompact: {
    paddingVertical: spacing.xs
  },
  participantScroller: {
    flexGrow: 0,
    flexShrink: 0,
    height: 68,
    maxHeight: 68
  },
  participantScrollerCompact: {
    height: 50,
    maxHeight: 50
  },
  participantPill: {
    alignItems: "center",
    backgroundColor: colors.panel,
    borderColor: colors.border,
    borderRadius: radius.control,
    borderWidth: 1,
    flexDirection: "row",
    gap: spacing.sm,
    height: 52,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    width: 150
  },
  participantPillCompact: {
    gap: spacing.xs,
    height: 42,
    width: 132
  },
  participantPillSelected: {
    backgroundColor: alpha(colors.gold, 0.12),
    borderColor: colors.gold
  },
  participantCopy: {
    flex: 1
  },
  participantName: {
    color: colors.ivory,
    fontFamily: typography.bodySemiBoldFontFamily,
    fontSize: 13
  },
  participantRole: {
    color: colors.textSmall,
    fontFamily: typography.bodyFontFamily,
    fontSize: 11,
    marginTop: 2
  },
  addParticipantButton: {
    alignItems: "center",
    borderColor: colors.border,
    borderRadius: radius.control,
    borderWidth: 1,
    flexDirection: "row",
    gap: spacing.xs,
    height: 52,
    paddingHorizontal: spacing.md
  },
  addParticipantButtonCompact: {
    height: 42,
    paddingHorizontal: spacing.sm
  },
  addParticipantLabel: {
    color: colors.gold,
    fontFamily: typography.bodySemiBoldFontFamily,
    fontSize: 13
  },
  avatar: {
    borderRadius: radius.control
  },
  avatarFallback: {
    alignItems: "center",
    backgroundColor: colors.ink,
    borderColor: colors.border,
    borderRadius: radius.control,
    borderWidth: 1,
    justifyContent: "center"
  },
  avatarFallbackText: {
    color: colors.gold,
    fontFamily: typography.bodySemiBoldFontFamily,
    fontSize: 13
  },
  messageRow: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: spacing.sm,
    width: "100%"
  },
  markdownBold: {
    fontFamily: typography.bodySemiBoldFontFamily,
    fontWeight: "700"
  },
  markdownCode: {
    color: colors.gold,
    fontFamily: typography.bodySemiBoldFontFamily
  },
  markdownItalic: {
    fontStyle: "italic"
  },
  userMessageRow: {
    justifyContent: "flex-end"
  },
  bubble: {
    borderRadius: radius.card,
    borderWidth: 1,
    maxWidth: "84%",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm
  },
  flatMessage: {
    maxWidth: "100%",
    flex: 1
  },
  stepParts: { gap: spacing.sm },
  stepBlock: {
    backgroundColor: colors.accentSoft,
    borderBottomRightRadius: radius.control,
    borderLeftColor: colors.gold,
    borderLeftWidth: 3,
    borderTopRightRadius: radius.control,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm
  },
  stepTitle: { color: colors.labelGold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 12, marginBottom: 2 },
  // Owner 16/12/2026: the person's bubble is dimmed (surface-hi, ivory text, gold label, soft gold border).
  userBubble: {
    backgroundColor: colors.surfaceHigh,
    borderColor: colors.accentBorder
  },
  bubbleAuthor: {
    color: colors.gold,
    fontFamily: typography.bodySemiBoldFontFamily,
    fontSize: 12,
    marginBottom: 4
  },
  userBubbleAuthor: {
    color: colors.gold
  },
  bubbleBody: {
    color: colors.ivory,
    fontFamily: typography.bodyFontFamily,
    fontSize: 15,
    lineHeight: 22
  },
  userBubbleBody: {
    color: colors.ivory
  },
  bubbleFooter: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    justifyContent: "space-between",
    marginTop: spacing.sm
  },
  bubbleMeta: {
    color: colors.textSmall,
    flexShrink: 1,
    fontFamily: typography.bodyFontFamily,
    fontSize: 11
  },
  userBubbleMeta: {
    color: colors.textSmall
  },
  systemMessage: {
    alignSelf: "center",
    backgroundColor: alpha(colors.gold, 0.1),
    borderColor: alpha(colors.gold, 0.24),
    borderRadius: radius.control,
    borderWidth: 1,
    maxWidth: "92%",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm
  },
  systemMessageText: {
    color: colors.gold,
    fontFamily: typography.bodySemiBoldFontFamily,
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center"
  },
  composerDock: {
    alignItems: "flex-end",
    backgroundColor: colors.surfaceContainer,
    borderColor: colors.border,
    borderRadius: radius.card,
    borderWidth: 1,
    flexDirection: "row",
    gap: spacing.sm,
    marginHorizontal: spacing.md,
    marginVertical: spacing.sm,
    padding: spacing.sm
  },
  composerInput: {
    color: colors.ivory,
    flex: 1,
    fontFamily: typography.bodyFontFamily,
    fontSize: 15,
    lineHeight: 21,
    maxHeight: 112,
    minHeight: layout.minimumTouchTarget,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm
  },
  sendButton: {
    alignItems: "center",
    backgroundColor: colors.gold,
    borderRadius: radius.control,
    height: layout.minimumTouchTarget,
    justifyContent: "center",
    width: layout.minimumTouchTarget
  },
  disabled: {
    opacity: 0.45
  },
  quickReplyRail: {
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs
  },
  quickReplyWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs
  },
  quickReply: {
    alignItems: "center",
    borderColor: colors.border,
    borderRadius: radius.control,
    borderWidth: 1,
    justifyContent: "center",
    minHeight: layout.minimumTouchTarget,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm
  },
  quickReplyText: {
    color: colors.ivory,
    fontFamily: typography.bodySemiBoldFontFamily,
    fontSize: 13
  },
  // Wrapped chips never run past the right edge: a long prompt breaks onto a second line inside its chip.
  quickReplyWrapItem: {
    maxWidth: "100%"
  },
  quickReplyWrapText: {
    flexShrink: 1,
    lineHeight: 18,
    textAlign: "center"
  },
  sessionActionButton: {
    alignItems: "center",
    borderColor: alpha(colors.gold, 0.32),
    borderRadius: radius.control,
    borderWidth: 1,
    flexDirection: "row",
    gap: spacing.xs,
    minHeight: layout.minimumTouchTarget,
    paddingHorizontal: spacing.sm
  },
  sessionActionRow: {
    flexDirection: "row",
    gap: spacing.xs
  },
  sessionActionText: {
    color: colors.gold,
    fontFamily: typography.bodySemiBoldFontFamily,
    fontSize: 12
  },
  sessionBlock: {
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs
  },
  sessionCopy: {
    flex: 1,
    minWidth: 0
  },
  sessionEmpty: {
    color: colors.textSmall,
    fontFamily: typography.bodyFontFamily,
    fontSize: 13,
    lineHeight: 18
  },
  sessionHistoryPanel: {
    backgroundColor: colors.surfaceLow,
    borderColor: colors.border,
    borderRadius: radius.card,
    borderWidth: 1,
    gap: spacing.xs,
    padding: spacing.sm
  },
  sessionHistoryTitle: {
    color: colors.gold,
    fontFamily: typography.bodySemiBoldFontFamily,
    fontSize: 12,
    textTransform: "uppercase"
  },
  sessionMeta: {
    color: colors.textSmall,
    fontFamily: typography.bodyFontFamily,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 2
  },
  sessionRow: {
    alignItems: "center",
    backgroundColor: colors.panel,
    borderColor: colors.border,
    borderRadius: radius.card,
    borderWidth: 1,
    flexDirection: "row",
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm
  },
  sessionRowActive: {
    backgroundColor: alpha(colors.gold, 0.1),
    borderColor: colors.gold
  },
  sessionTitle: {
    color: colors.ivory,
    fontFamily: typography.bodySemiBoldFontFamily,
    fontSize: 13
  }
});
