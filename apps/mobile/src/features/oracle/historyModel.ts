// Lịch sử trò chuyện Oracle (Owner quyết 22-24/12/2026). Chỉ nằm trên máy; cuộc đang mở vẫn ở khóa
// nilaza.oracleTurns, các cuộc khác ở đây. Mọi quy tắc nằm trong tệp này để kiểm được mà không cần màn hình.
import type { OracleTurn } from "../../types";

export const HISTORY_KEY = "nilaza.oracleHistory.v1";
export const CURRENT_KEY = "nilaza.oracleTurns";
/** Saved conversations, counting the one that is open. */
export const MAX_SAVED = 20;
export const WARN_SLOTS = 2;
export const KEEP_DAYS = 90;
export const ARCHIVE_GRACE_DAYS = 14;
/** The History screen mentions an archived chat this many days before it is deleted. */
export const DUE_SOON_DAYS = 30;

export type HistoryConversation = {
  id: string;
  turns: OracleTurn[];
  /** Set while the chat sits in «Đã lưu trữ». */
  archivedAt?: string;
  /** Last time the person pressed «Giữ 90 ngày từ hôm nay»; only counts while archived. */
  keptAt?: string;
};

export type HistorySettings = {
  hideTitles: boolean;
  reminderSeen: boolean;
  historySeen: boolean;
  librarySeen: boolean;
};

export type OracleHistory = {
  version: 1;
  conversations: HistoryConversation[];
  settings: HistorySettings;
  /** Archived chats deleted by their date and not yet announced to the person. */
  purged: number;
  /**
   * «Giữ 90 ngày» of the chat that was reopened and is now the open one. It goes back onto that chat (the one
   * holding turnId) when it is put away, so a send that fails cannot shorten the date the person was shown.
   */
  openKept?: { turnId: string; keptAt: string };
};

export const emptyHistory = (): OracleHistory => ({
  version: 1,
  conversations: [],
  settings: { hideTitles: false, reminderSeen: false, historySeen: false, librarySeen: false },
  purged: 0
});

const isTurn = (value: unknown): value is OracleTurn => {
  const turn = value as OracleTurn | null;
  return Boolean(turn) && typeof turn!.id === "string" && typeof turn!.text === "string"
    && typeof turn!.createdAt === "string" && (turn!.role === "user" || turn!.role === "oracle");
};

/** null = the stored value cannot be trusted: the caller must show an error and never overwrite it. */
export function parseHistory(value: unknown): OracleHistory | null {
  if (value === null || value === undefined) return emptyHistory();
  const raw = value as OracleHistory;
  if (typeof raw !== "object" || raw.version !== 1 || !Array.isArray(raw.conversations)) return null;
  const conversations: HistoryConversation[] = [];
  for (const item of raw.conversations) {
    if (!item || typeof item.id !== "string" || !Array.isArray(item.turns) || !item.turns.every(isTurn)) return null;
    conversations.push({
      id: item.id,
      turns: item.turns,
      ...(typeof item.archivedAt === "string" ? { archivedAt: item.archivedAt } : {}),
      ...(typeof item.keptAt === "string" ? { keptAt: item.keptAt } : {})
    });
  }
  const settings = raw.settings ?? emptyHistory().settings;
  return {
    version: 1,
    conversations,
    settings: {
      hideTitles: settings.hideTitles === true,
      reminderSeen: settings.reminderSeen === true,
      historySeen: settings.historySeen === true,
      librarySeen: settings.librarySeen === true
    },
    purged: Number.isInteger(raw.purged) && raw.purged > 0 ? raw.purged : 0,
    ...(typeof raw.openKept?.turnId === "string" && typeof raw.openKept.keptAt === "string" ? { openKept: raw.openKept } : {})
  };
}

/** A chat is worth keeping once the person has written something in it. */
export const hasUserTurn = (turns: OracleTurn[]) => turns.some((turn) => turn.role === "user");

export const conversationTitle = (turns: OracleTurn[]) =>
  (turns.find((turn) => turn.role === "user")?.text ?? turns[0]?.text ?? "").replace(/\s+/g, " ").trim();

/** The last thing the person wrote (replies do not restart the clock). */
export function lastMessageAt(turns: OracleTurn[]): string {
  const mine = [...turns].reverse().find((turn) => turn.role === "user");
  return (mine ?? turns[turns.length - 1])?.createdAt ?? new Date(0).toISOString();
}

const addDays = (iso: string, days: number) => {
  const date = new Date(iso);
  date.setDate(date.getDate() + days);
  return date;
};

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

/** The day an archived chat may be deleted: 90 days after the last message or «Giữ», never within 14 days of archiving. */
export function dueDate(conversation: HistoryConversation): Date {
  const candidates = [
    addDays(lastMessageAt(conversation.turns), KEEP_DAYS),
    ...(conversation.keptAt ? [addDays(conversation.keptAt, KEEP_DAYS)] : []),
    ...(conversation.archivedAt ? [addDays(conversation.archivedAt, ARCHIVE_GRACE_DAYS)] : [])
  ];
  return startOfDay(candidates.reduce((latest, date) => (date > latest ? date : latest)));
}

export const daysUntil = (date: Date, now: Date) => Math.round((startOfDay(date).getTime() - startOfDay(now).getTime()) / 86_400_000);

const byRecent = (a: HistoryConversation, b: HistoryConversation) => lastMessageAt(b.turns).localeCompare(lastMessageAt(a.turns));

export const activeConversations = (history: OracleHistory) => history.conversations.filter((item) => !item.archivedAt).sort(byRecent);
export const archivedConversations = (history: OracleHistory) =>
  history.conversations.filter((item) => item.archivedAt).sort((a, b) => dueDate(a).getTime() - dueDate(b).getTime());

/** Conversations in History, counting the open one. */
export const savedCount = (history: OracleHistory, currentTurns: OracleTurn[]) =>
  activeConversations(history).length + (hasUserTurn(currentTurns) ? 1 : 0);

export const slotsLeft = (history: OracleHistory, currentTurns: OracleTurn[]) => Math.max(0, MAX_SAVED - savedCount(history, currentTurns));

/** The chat that would move to «Đã lưu trữ» if one more conversation started. */
export function nextToArchive(history: OracleHistory, currentTurns: OracleTurn[]): HistoryConversation | undefined {
  if (!hasUserTurn(currentTurns) || savedCount(history, currentTurns) < MAX_SAVED) return undefined;
  return activeConversations(history).at(-1);
}

export function archivedSoon(history: OracleHistory, now: Date) {
  return archivedConversations(history).filter((item) => daysUntil(dueDate(item), now) <= DUE_SOON_DAYS);
}

/** Keeps History at MAX_SAVED including the open chat: the oldest others move to «Đã lưu trữ». */
export function archiveOverflow(history: OracleHistory, currentTurns: OracleTurn[], now: Date): { history: OracleHistory; moved: number } {
  const active = activeConversations(history);
  const room = MAX_SAVED - (hasUserTurn(currentTurns) ? 1 : 0);
  if (active.length <= room) return { history, moved: 0 };
  const moving = new Set(active.slice(room).map((item) => item.id));
  return {
    moved: moving.size,
    history: {
      ...history,
      conversations: history.conversations.map((item) => (moving.has(item.id) ? { ...item, archivedAt: now.toISOString() } : item))
    }
  };
}

/** Deletes archived chats whose day has come. keepId is the one on screen right now. */
export function purgeDue(history: OracleHistory, now: Date, keepId?: string): { history: OracleHistory; removed: number } {
  const conversations = history.conversations.filter(
    (item) => !item.archivedAt || item.id === keepId || daysUntil(dueDate(item), now) > 0
  );
  const removed = history.conversations.length - conversations.length;
  return { removed, history: removed ? { ...history, conversations, purged: history.purged + removed } : history };
}

export type HistoryState = { history: OracleHistory; turns: OracleTurn[] };

/** Puts the open chat into History (a chat nobody wrote in is simply dropped). */
function shelveCurrent(state: HistoryState, newId: string): OracleHistory {
  const { openKept, ...history } = state.history;
  if (!hasUserTurn(state.turns)) return history;
  const keptAt = openKept && state.turns.some((turn) => turn.id === openKept.turnId) ? openKept.keptAt : undefined;
  return { ...history, conversations: [{ id: newId, turns: state.turns, ...(keptAt ? { keptAt } : {}) }, ...history.conversations] };
}

/** «Oracle mới»: the open chat goes to History and the room is empty. */
export function startNewChat(state: HistoryState, newId: string, now: Date): HistoryState & { moved: number } {
  const shelved = shelveCurrent(state, newId);
  // The new chat is empty, so count the shelved ones only, and leave room for the one about to be written.
  const active = activeConversations(shelved);
  if (!hasUserTurn(state.turns) || active.length < MAX_SAVED) return { history: shelved, turns: [], moved: 0 };
  // Never the chat being put away right now: the person was told it stays in History.
  const oldest = active.filter((item) => item.id !== newId).at(-1)!;
  return {
    turns: [],
    moved: 1,
    history: {
      ...shelved,
      conversations: shelved.conversations.map((item) => (item.id === oldest.id ? { ...item, archivedAt: now.toISOString() } : item))
    }
  };
}

/** Makes a saved chat (from History or from «Đã lưu trữ») the open one again; the open chat goes to History. */
export function reopenChat(state: HistoryState, id: string, newId: string, now: Date): (HistoryState & { moved: number }) | null {
  const target = state.history.conversations.find((item) => item.id === id);
  if (!target) return null;
  const without = { ...state.history, conversations: state.history.conversations.filter((item) => item.id !== id) };
  const shelved = shelveCurrent({ history: without, turns: state.turns }, newId);
  const result = archiveOverflow(shelved, target.turns, now);
  const last = target.turns[target.turns.length - 1];
  const history = target.keptAt && last ? { ...result.history, openKept: { turnId: last.id, keptAt: target.keptAt } } : result.history;
  return { history, turns: target.turns, moved: result.moved };
}

export function deleteChat(history: OracleHistory, id: string): OracleHistory {
  return { ...history, conversations: history.conversations.filter((item) => item.id !== id) };
}

export function keepChat(history: OracleHistory, id: string, now: Date): OracleHistory {
  return { ...history, conversations: history.conversations.map((item) => (item.id === id && item.archivedAt ? { ...item, keptAt: now.toISOString() } : item)) };
}

/** Deletes every earlier chat, archived ones too; the open chat and the settings stay. */
export const deleteEarlier = (history: OracleHistory): OracleHistory => ({ ...history, conversations: [], purged: 0 });
