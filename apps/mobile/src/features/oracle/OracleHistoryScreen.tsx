// «Lịch sử trò chuyện» và «Đã lưu trữ» (bản vẽ duyệt 24/12/2026). Mọi thứ ở đây chỉ nằm trên máy.
import Ionicons from "@expo/vector-icons/Ionicons";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { ChatDialog, ChatRoomHeader, ChatToast } from "../../a2ui";
import { alpha, layout, radius, spacing, typography, type Palette } from "../../theme";
import { useTheme, useThemedStyles } from "../../themeContext";
import { Language, OracleTurn } from "../../types";
import { chatV5Copy } from "../chat/chatV5Copy";
import { formatHistoryDate, formatHistoryTime, historyCopy } from "./historyCopy";
import {
  DUE_SOON_DAYS,
  WARN_SLOTS,
  activeConversations,
  archivedConversations,
  archivedSoon,
  conversationTitle,
  daysUntil,
  dueDate,
  hasUserTurn,
  lastMessageAt,
  savedCount,
  slotsLeft
} from "./historyModel";
import type { OracleHistoryController } from "./useOracleHistory";

type Pending = { kind: "one"; id: string; title: string } | { kind: "current"; title: string } | { kind: "earlier" };

export function OracleHistoryScreen({
  controller,
  generating,
  language,
  limitReached = false,
  onBack,
  onFeedback,
  onOpenArchive,
  onOpenConversation,
  onOpenCurrent,
  onOpenWhoReads,
  onTrack,
  turns,
  view
}: {
  controller: OracleHistoryController;
  /** A reply is on its way: the open chat cannot be moved or deleted until it lands. */
  generating: boolean;
  language: Language;
  limitReached?: boolean;
  onBack: () => void;
  onFeedback: (message: string) => void;
  onOpenArchive: () => void;
  /** A chat from History reopens; an archived one opens for reading. */
  onOpenConversation: (id: string, archived: boolean) => void;
  onOpenCurrent: () => void;
  onOpenWhoReads?: () => void;
  onTrack: (name: string, metadata?: Record<string, string | number | boolean>) => void;
  /** The open chat. */
  turns: OracleTurn[];
  view: "history" | "archive";
}) {
  const { colors } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const copy = historyCopy(language);
  const v5 = chatV5Copy(language);
  const { history, status } = controller;
  const [pending, setPending] = useState<Pending | null>(null);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [purgedNotice, setPurgedNotice] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    onTrack(view === "history" ? "oracle_history_opened" : "oracle_history_archive_opened");
    void controller.purge();
  }, [view]);

  // Tell the person once about chats deleted by their date, and remember that History has been opened.
  useEffect(() => {
    if (status !== "ready") return;
    if (history.purged > 0) {
      const count = history.purged;
      void controller.clearPurgedNotice().then((ok) => { if (ok) setPurgedNotice((current) => current + count); });
    } else if (!history.settings.historySeen) {
      void controller.updateSettings({ historySeen: true });
    }
  }, [status, history.purged, history.settings.historySeen]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const now = new Date();
  const hide = history.settings.hideTitles;
  const active = activeConversations(history);
  const archived = archivedConversations(history);
  const current = hasUserTurn(turns) ? turns : null;
  const rows = [
    ...(current ? [{ id: "current", turns: current, open: true }] : []),
    ...active.map((item) => ({ id: item.id, turns: item.turns, open: false }))
  ].sort((a, b) => lastMessageAt(b.turns).localeCompare(lastMessageAt(a.turns)));
  const left = slotsLeft(history, turns);
  const soon = archivedSoon(history, now);

  useEffect(() => {
    if (status === "ready" && view === "history" && left <= WARN_SLOTS) onTrack("oracle_history_slots_warning_seen", { slotsLeft: left });
  }, [status, view, left]);

  const reminderDue = view === "history" && status === "ready" && !history.settings.reminderSeen && rows.length > 0;
  const shownTitle = (value: OracleTurn[]) => (hide ? copy.hiddenTitle : conversationTitle(value));
  const bucket = (value: OracleTurn[]) => {
    const days = -daysUntil(new Date(lastMessageAt(value)), now);
    return days <= 0 ? "today" : days === 1 ? "yesterday" : "earlier";
  };
  const when = (value: OracleTurn[]) => {
    const date = new Date(lastMessageAt(value));
    const days = -daysUntil(date, now);
    if (days <= 0) return formatHistoryTime(date);
    if (days === 1) return `${copy.yesterday} · ${formatHistoryTime(date)}`;
    return copy.daysAgo(days);
  };

  const confirmDelete = async () => {
    const target = pending;
    setPending(null);
    if (!target) return;
    const ok = target.kind === "one" ? await controller.remove(target.id)
      : target.kind === "current" ? await controller.removeCurrent()
        : await controller.removeEarlier();
    if (!ok) {
      onFeedback(copy.deleteFailed);
      return;
    }
    onTrack("oracle_history_deleted", { scope: target.kind === "earlier" ? "all" : "one" });
    setToast(copy.deleted);
  };

  const keep = async (id: string) => {
    if (!(await controller.keep(id))) {
      onFeedback(copy.keepFailed);
      return;
    }
    onTrack("oracle_history_kept");
    const item = controller.history.conversations.find((conversation) => conversation.id === id);
    if (item) setToast(copy.kept(formatHistoryDate(dueDate({ ...item, keptAt: new Date().toISOString() }), language)));
  };

  const askDelete = (target: Pending) => {
    if (generating && target.kind === "current") {
      onFeedback(copy.busy);
      return;
    }
    setPending(target);
  };

  const trash = (title: string, onPress: () => void) => (
    <Pressable accessibilityLabel={copy.deleteLabel(title)} accessibilityRole="button" onPress={onPress} style={styles.trash}>
      <Ionicons name="trash-outline" size={20} color={colors.moon} />
    </Pressable>
  );

  const link = (label: string, onPress: () => void) => (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.link}>
      <Text style={styles.linkText}>{label}</Text>
      <Ionicons name="chevron-forward-outline" size={16} color={colors.tealOnDark} />
    </Pressable>
  );

  const renderHistory = () => (
    <>
      {reminderDue ? (
        <View style={styles.warning}>
          <Text style={styles.warningTitle}>{copy.reminderTitle}</Text>
          <Text style={styles.body}>{copy.reminderBody}</Text>
          <View style={styles.actions}>
            <Pressable accessibilityRole="button" onPress={() => void controller.updateSettings({ reminderSeen: true })} style={[styles.outlineButton, styles.flex]}>
              <Text style={styles.outlineText}>{copy.later}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                onTrack("oracle_history_title_reminder", { hide: true });
                void controller.updateSettings({ reminderSeen: true, hideTitles: true });
              }}
              style={[styles.primaryButton, styles.flex]}
            >
              <Text style={styles.primaryText}>{copy.hideNow}</Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      {left <= WARN_SLOTS && rows.length > 0 ? (
        <View style={styles.warning}>
          <Text style={styles.warningTitle}>{copy.warnTitle(left)}</Text>
          <Text style={styles.body}>{copy.warnBody}</Text>
        </View>
      ) : null}

      {soon.length > 0 ? (
        <View style={styles.warning}>
          <Text style={styles.warningTitle}>{copy.dueTitle}</Text>
          <Text style={styles.body}>{copy.dueBody(formatHistoryDate(dueDate(soon[0]), language))}</Text>
          {soon.length > 1 ? <Text style={styles.note}>{copy.dueMore(soon.length - 1)}</Text> : null}
          <Pressable accessibilityRole="button" onPress={onOpenArchive} style={styles.primaryButton}>
            <Text style={styles.primaryText}>{copy.dueAction}</Text>
          </Pressable>
        </View>
      ) : null}

      <View style={styles.card}>
        <Text style={styles.body}>{copy.privacyLine}</Text>
        <Text style={styles.note}>{copy.journalVsHistory}</Text>
        {link(copy.where, () => setShowPrivacy(true))}
        <Pressable
          accessibilityRole="switch"
          accessibilityState={{ checked: hide }}
          onPress={() => void controller.updateSettings({ hideTitles: !hide })}
          style={styles.toggle}
        >
          <Ionicons name={hide ? "eye-off-outline" : "eye-outline"} size={18} color={colors.gold} />
          <Text style={[styles.body, styles.flex]}>{copy.hideTitles(hide)}</Text>
        </Pressable>
      </View>

      {limitReached ? <Text style={styles.note}>{copy.limitNote}</Text> : null}

      {rows.length === 0 ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{copy.emptyTitle}</Text>
          <Text style={styles.body}>{copy.emptyBody}</Text>
          <Pressable accessibilityRole="button" onPress={onBack} style={styles.outlineButton}>
            <Text style={styles.outlineText}>{copy.backToOracle}</Text>
          </Pressable>
        </View>
      ) : (
        (["today", "yesterday", "earlier"] as const).map((group) => {
          const items = rows.filter((row) => bucket(row.turns) === group);
          if (items.length === 0) return null;
          return (
            <View key={group} style={styles.group}>
              <Text accessibilityRole="header" style={styles.section}>{copy[group]}</Text>
              {items.map((row) => {
                const title = shownTitle(row.turns);
                return (
                  <View key={row.id} style={[styles.row, row.open && styles.rowOpen]}>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => (row.open ? onOpenCurrent() : onOpenConversation(row.id, false))}
                      style={styles.rowBody}
                    >
                      <Text numberOfLines={2} style={styles.rowTitle}>{title}</Text>
                      <Text style={styles.note}>{[row.open ? copy.openNow : null, when(row.turns), copy.messages(row.turns.length)].filter(Boolean).join(" · ")}</Text>
                    </Pressable>
                    {trash(title, () => askDelete(row.open ? { kind: "current", title } : { kind: "one", id: row.id, title }))}
                  </View>
                );
              })}
            </View>
          );
        })
      )}

      {rows.length > 0 ? <Text style={styles.note}>{copy.counter(savedCount(history, turns))}</Text> : null}
      {archived.length > 0 ? link(copy.archivedLink(archived.length), onOpenArchive) : null}
      {history.conversations.length > 0 ? (
        <Pressable accessibilityRole="button" onPress={() => setPending({ kind: "earlier" })} style={[styles.outlineButton, styles.dangerButton]}>
          <Text style={[styles.outlineText, styles.dangerText]}>{copy.deleteEarlier}</Text>
        </Pressable>
      ) : null}
    </>
  );

  const renderArchive = () => (
    <>
      <Text style={styles.body}>{copy.archiveIntro}</Text>
      {archived.length === 0 ? <Text style={styles.cardTitle}>{copy.archiveEmpty}</Text> : null}
      {archived.map((item) => {
        const title = shownTitle(item.turns);
        const due = dueDate(item);
        return (
          <View key={item.id} style={[styles.card, daysUntil(due, now) <= DUE_SOON_DAYS && styles.cardDue]}>
            <View style={styles.cardHead}>
              <Pressable accessibilityRole="button" onPress={() => onOpenConversation(item.id, true)} style={styles.rowBody}>
                <Text numberOfLines={2} style={styles.rowTitle}>{title}</Text>
                <Text style={styles.note}>{copy.archiveRow(formatHistoryDate(new Date(lastMessageAt(item.turns)), language), formatHistoryDate(due, language))}</Text>
              </Pressable>
            </View>
            <View style={styles.actions}>
              <Pressable accessibilityRole="button" onPress={() => void keep(item.id)} style={[styles.outlineButton, styles.flex]}>
                <Text style={styles.outlineText}>{copy.keep}</Text>
              </Pressable>
              {trash(title, () => askDelete({ kind: "one", id: item.id, title }))}
            </View>
          </View>
        );
      })}
      <Text style={styles.note}>{copy.archiveFoot}</Text>
    </>
  );

  return (
    <View style={styles.screen}>
      <View style={styles.column}>
        <ChatRoomHeader
          hideAvatar
          hideMenu
          backLabel={v5.menu.back}
          onBack={onBack}
          subtitle={copy.subtitle}
          title={view === "history" ? copy.title : copy.archiveTitle}
        />
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} style={styles.flex}>
          {purgedNotice > 0 ? <Text accessibilityLiveRegion="polite" style={styles.notice}>{copy.purged(purgedNotice)}</Text> : null}
          {status === "loading" ? <Text style={styles.body}>{copy.loading}</Text> : null}
          {status === "error" ? (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>{copy.errorTitle}</Text>
              <Text style={styles.body}>{copy.errorBody}</Text>
              <Pressable accessibilityRole="button" onPress={controller.retry} style={styles.outlineButton}>
                <Text style={styles.outlineText}>{copy.retry}</Text>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={onBack} style={styles.outlineButton}>
                <Text style={styles.outlineText}>{copy.backToOracle}</Text>
              </Pressable>
            </View>
          ) : null}
          {status === "ready" ? (view === "history" ? renderHistory() : renderArchive()) : null}
        </ScrollView>
        {toast ? <ChatToast text={toast} /> : null}
      </View>

      {pending ? (
        <ChatDialog
          actions={[
            { label: pending.kind === "earlier" ? copy.keepThem : copy.keepIt, onPress: () => setPending(null) },
            { label: pending.kind === "earlier" ? copy.deleteEarlier : copy.delete, tone: "danger", onPress: () => void confirmDelete() }
          ]}
          body={pending.kind === "earlier" ? [copy.deleteEarlierBody]
            : [`“${pending.title}”`, pending.kind === "current" ? copy.deleteOpenBody : copy.deleteBody]}
          closeLabel={copy.keepIt}
          onClose={() => setPending(null)}
          title={pending.kind === "earlier" ? copy.deleteEarlierTitle : pending.kind === "current" ? copy.deleteOpenTitle : copy.deleteTitle}
        />
      ) : null}

      {showPrivacy ? (
        <ChatDialog
          actions={[{ label: copy.understood, tone: "primary", onPress: () => setShowPrivacy(false) }]}
          body={copy.privacySheet}
          closeLabel={copy.understood}
          link={onOpenWhoReads ? { label: v5.info.privacyLink, onPress: () => { setShowPrivacy(false); onOpenWhoReads(); } } : undefined}
          onClose={() => setShowPrivacy(false)}
          title={copy.where}
        />
      ) : null}
    </View>
  );
}

const makeStyles = (colors: Palette) => StyleSheet.create({
  screen: { alignItems: "center", backgroundColor: colors.surface, flex: 1 },
  column: { flex: 1, maxWidth: 760, width: "100%" },
  flex: { flex: 1 },
  content: { gap: spacing.sm, padding: spacing.md, paddingBottom: spacing.lg },
  card: { backgroundColor: colors.panel, borderColor: colors.border, borderRadius: radius.card, borderWidth: 1, gap: spacing.sm, padding: spacing.md },
  cardDue: { borderColor: colors.gold },
  cardHead: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
  cardTitle: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 15, lineHeight: 22 },
  body: { color: colors.textBody, fontFamily: typography.bodyFontFamily, fontSize: 14, lineHeight: 21 },
  note: { color: colors.textSmall, fontFamily: typography.bodyFontFamily, fontSize: 12, lineHeight: 18 },
  notice: { backgroundColor: colors.accentSoft, borderRadius: radius.card, color: colors.ivory, fontFamily: typography.bodyFontFamily, fontSize: 13, lineHeight: 19, padding: spacing.md },
  warning: { backgroundColor: alpha(colors.gold, 0.1), borderColor: alpha(colors.gold, 0.28), borderRadius: radius.card, borderWidth: 1, gap: spacing.xs, padding: spacing.md },
  warningTitle: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 15, lineHeight: 22 },
  section: { color: colors.labelGold, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 13, marginTop: spacing.xs },
  group: { gap: spacing.xs },
  row: { alignItems: "center", backgroundColor: colors.panel, borderColor: colors.border, borderRadius: radius.card, borderWidth: 1, flexDirection: "row", paddingLeft: spacing.md },
  rowOpen: { borderColor: colors.accentBorder },
  rowBody: { flex: 1, gap: 2, justifyContent: "center", minHeight: 48, minWidth: 0, paddingVertical: spacing.sm },
  rowTitle: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14, lineHeight: 20 },
  trash: { alignItems: "center", height: 48, justifyContent: "center", width: 48 },
  toggle: { alignItems: "center", flexDirection: "row", gap: spacing.sm, minHeight: layout.minimumTouchTarget },
  link: { alignItems: "center", alignSelf: "flex-start", flexDirection: "row", gap: spacing.xs, minHeight: layout.minimumTouchTarget },
  linkText: { color: colors.tealOnDark, flexShrink: 1, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14 },
  outlineButton: { alignItems: "center", borderColor: colors.border, borderRadius: radius.control, borderWidth: 1, justifyContent: "center", minHeight: layout.minimumTouchTarget, paddingHorizontal: spacing.md },
  outlineText: { color: colors.ivory, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14, textAlign: "center" },
  actions: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
  primaryButton: { alignItems: "center", backgroundColor: colors.gold, borderRadius: radius.control, justifyContent: "center", minHeight: layout.minimumTouchTarget, paddingHorizontal: spacing.md },
  primaryText: { color: colors.charcoal, fontFamily: typography.bodySemiBoldFontFamily, fontSize: 14, textAlign: "center" },
  dangerButton: { borderColor: colors.errorText },
  dangerText: { color: colors.errorText }
});
