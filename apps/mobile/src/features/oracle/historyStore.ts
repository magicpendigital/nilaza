// Lịch sử nằm trên máy thế nào: khóa HISTORY_KEY chỉ giữ mục lục, tin nhắn của mỗi cuộc ở một khóa riêng.
// Lý do: Android chỉ đọc lại được một ô dưới khoảng 2 MB; dồn mọi cuộc vào một ô thì tới lúc đầy là mất cả.
import { HISTORY_KEY, emptyHistory, parseHistory, type OracleHistory } from "./historyModel";

export const CHAT_PREFIX = `${HISTORY_KEY}.chat.`;
export const chatKey = (id: string) => CHAT_PREFIX + id;

export type ReadJson = <T>(key: string, fallback: T) => Promise<T>;

/** What is stored under HISTORY_KEY: everything but the messages. */
export const historyIndex = (history: OracleHistory) => ({
  ...history,
  conversations: history.conversations.map(({ turns: _turns, ...rest }) => rest)
});

/** The message keys a change has to write and remove; untouched chats are not rewritten. */
export function historyWrites(previous: OracleHistory, next: OracleHistory): { entries: [string, unknown][]; removed: string[] } {
  const before = new Map(previous.conversations.map((item) => [item.id, item.turns]));
  const after = new Set(next.conversations.map((item) => item.id));
  return {
    entries: next.conversations.filter((item) => before.get(item.id) !== item.turns).map((item) => [chatKey(item.id), item.turns]),
    removed: previous.conversations.filter((item) => !after.has(item.id)).map((item) => chatKey(item.id))
  };
}

/** null = the stored history cannot be trusted: show an error and never overwrite it. */
export async function readHistory(read: ReadJson): Promise<OracleHistory | null> {
  const index = await read<unknown>(HISTORY_KEY, null);
  if (index === null) return emptyHistory();
  const listed = (index as { conversations?: unknown }).conversations;
  if (!Array.isArray(listed)) return null;
  const conversations = await Promise.all(
    listed.map(async (item: { id?: string } | null) => ({ ...item, turns: await read<unknown>(chatKey(String(item?.id)), null) }))
  );
  return parseHistory({ ...(index as object), conversations });
}
