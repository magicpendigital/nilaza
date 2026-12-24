// Đọc, đổi và ghi Lịch sử trò chuyện. Mỗi thay đổi ghi cuộc đang mở và lịch sử trong một lệnh, ghi xong mới
// đổi màn hình: nếu kho lỗi thì không mất cuộc nào. Kho đọc không được thì không bao giờ ghi đè lên.
import { useCallback, useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { AppState } from "react-native";

import type { AccountStorage } from "../../auth/accountStorage";
import type { OracleTurn } from "../../types";
import {
  CURRENT_KEY,
  HISTORY_KEY,
  deleteChat,
  deleteEarlier,
  emptyHistory,
  keepChat,
  purgeDue,
  reopenChat,
  startNewChat,
  type HistorySettings,
  type HistoryState,
  type OracleHistory
} from "./historyModel";
import { CHAT_PREFIX, chatKey, historyIndex, historyWrites, readHistory } from "./historyStore";

export type HistoryStatus = "loading" | "ready" | "error";

let sequence = 0;
const newConversationId = () => `oc-${Date.now().toString(36)}-${(sequence += 1)}`;

export function useOracleHistory({
  loaded,
  setTurns,
  storage,
  turns
}: {
  /** The app has read its own data (the open chat included). */
  loaded: boolean;
  setTurns: Dispatch<SetStateAction<OracleTurn[]>>;
  storage: AccountStorage;
  turns: OracleTurn[];
}) {
  const [history, setHistory] = useState<OracleHistory>(emptyHistory);
  const [status, setStatus] = useState<HistoryStatus>("loading");
  const [attempt, setAttempt] = useState(0);
  const historyRef = useRef(history);
  const statusRef = useRef<HistoryStatus>("loading");
  const turnsRef = useRef(turns);
  const viewingRef = useRef<string | undefined>(undefined);
  const pendingRef = useRef(0);
  const queueRef = useRef<Promise<unknown>>(Promise.resolve());
  turnsRef.current = turns;

  const publish = (next: OracleHistory, nextStatus: HistoryStatus = "ready") => {
    historyRef.current = next;
    statusRef.current = nextStatus;
    setHistory(next);
    setStatus(nextStatus);
  };

  /** Writes first, then shows. Returns false (and changes nothing) when the device could not save. */
  const commit = async (next: HistoryState): Promise<boolean> => {
    const changedTurns = next.turns !== turnsRef.current;
    const writes = historyWrites(historyRef.current, next.history);
    try {
      await storage.saveManyJsonOrThrow([
        [HISTORY_KEY, historyIndex(next.history)],
        ...writes.entries,
        ...(changedTurns ? [[CURRENT_KEY, next.turns] as [string, unknown]] : [])
      ], writes.removed);
    } catch {
      return false;
    }
    publish(next.history);
    if (changedTurns) {
      turnsRef.current = next.turns;
      setTurns(next.turns);
    }
    return true;
  };

  // One change at a time, each built on the result of the one before: a tap made while a quiet write is
  // still running is applied after it, never dropped.
  const enqueue = (task: () => Promise<boolean>): Promise<boolean> => {
    pendingRef.current += 1;
    const run = queueRef.current.then(task).finally(() => { pendingRef.current -= 1; });
    queueRef.current = run.catch(() => false);
    return run;
  };

  const change = (build: (state: HistoryState) => HistoryState | null): Promise<boolean> =>
    enqueue(async () => {
      if (statusRef.current !== "ready") return false;
      const next = build({ history: historyRef.current, turns: turnsRef.current });
      return next ? commit(next) : false;
    });

  /** Deletes archived chats whose day has come (only possible while the app is open). */
  const purge = useCallback(async () => {
    await change((state) => {
      const result = purgeDue(state.history, new Date(), viewingRef.current);
      return result.removed ? { ...state, history: result.history } : null;
    });
  }, [storage]);

  useEffect(() => {
    if (!loaded) return undefined;
    let mounted = true;
    void (async () => {
      let parsed: OracleHistory | null = null;
      try {
        parsed = await readHistory(storage.loadJson);
      } catch {
        parsed = null;
      }
      if (!mounted) return;
      if (!parsed) {
        publish(emptyHistory(), "error");
        return;
      }
      publish(parsed);
      await purge();
      // Messages of a chat no longer in the list (a removal that failed) are deleted now.
      await enqueue(async () => {
        await storage.removeUnlisted(CHAT_PREFIX, historyRef.current.conversations.map((item) => chatKey(item.id))).catch(() => undefined);
        return true;
      });
    })();
    return () => { mounted = false; };
  }, [attempt, loaded, purge, storage]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") void purge();
    });
    return () => subscription.remove();
  }, [purge]);

  return {
    history,
    status,
    retry: () => {
      publish(emptyHistory(), "loading");
      setAttempt((current) => current + 1);
    },
    /** A write is running: sending a message waits, so it cannot be overwritten. */
    isBusy: () => pendingRef.current > 0,
    purge,
    /** The archived chat on screen is not deleted under the reader. */
    setViewing: (id: string | undefined) => { viewingRef.current = id; },
    startNew: async () => {
      let moved = 0;
      const ok = await change((state) => {
        const next = startNewChat(state, newConversationId(), new Date());
        moved = next.moved;
        return next;
      });
      return { ok, moved };
    },
    /** Also used when the first message is sent from an archived chat. Returns the reopened turns. */
    reopen: async (id: string): Promise<{ turns: OracleTurn[]; moved: number } | null> => {
      let opened: { turns: OracleTurn[]; moved: number } | null = null;
      const ok = await change((state) => {
        const next = reopenChat(state, id, newConversationId(), new Date());
        opened = next ? { turns: next.turns, moved: next.moved } : null;
        return next;
      });
      return ok ? opened : null;
    },
    remove: (id: string) => change((state) => ({ ...state, history: deleteChat(state.history, id) })),
    removeCurrent: () => change(({ history: { openKept: _openKept, ...history } }) => ({ history, turns: [] })),
    removeEarlier: () => change((state) => ({ ...state, history: deleteEarlier(state.history) })),
    keep: (id: string) => change((state) => ({ ...state, history: keepChat(state.history, id, new Date()) })),
    /** «Xóa chat» in Profile: the open chat and every saved one, even when the stored history is unreadable. */
    clearAll: () =>
      enqueue(async () => {
        const settings = statusRef.current === "ready" ? historyRef.current.settings : emptyHistory().settings;
        if (!(await commit({ history: { ...emptyHistory(), settings }, turns: [] }))) return false;
        // Also the messages an unreadable history never listed.
        try {
          await storage.removeUnlisted(CHAT_PREFIX, []);
        } catch {
          return false;
        }
        return true;
      }),
    updateSettings: (patch: Partial<HistorySettings>) =>
      change((state) => ({ ...state, history: { ...state.history, settings: { ...state.history.settings, ...patch } } })),
    /** The person has seen the «… đã được xóa» notice. */
    clearPurgedNotice: () => change((state) => ({ ...state, history: { ...state.history, purged: 0 } }))
  };
}

export type OracleHistoryController = ReturnType<typeof useOracleHistory>;
