// Screen state for "Lời người xưa" (prototype v4, docs/design/ux-analysis/book-quote-server-2026-11-29.md §11).
// One load per mount through bookQuoteService (server first, 24 h device cache), mapped to what the screen shows:
//   loading (slow after 5 s) | ready (fresh, or offline from the cache) | offline | error | empty.
// A cached line from another Vietnam day is never shown: yesterday's line counts as "offline".
import { useCallback, useEffect, useRef, useState } from "react";
import type { BookQuoteBookId, BookQuoteOfDay } from "./content";
import { loadBookQuoteOfDay, toBookQuoteOfDay, vietnamDateKey, type BookQuoteLoadResult } from "./bookQuoteService";

export const BOOK_QUOTE_SLOW_AFTER_MS = 5000;

export type BookQuoteViewState =
  | { status: "loading"; slow: boolean }
  | { status: "ready"; quote: BookQuoteOfDay; offline: boolean }
  | { status: "offline" }
  | { status: "error" }
  | { status: "empty" };

export type BookQuoteLoader = (options: { book?: BookQuoteBookId }) => Promise<BookQuoteLoadResult>;

export function bookQuoteViewState(result: BookQuoteLoadResult, now: number = Date.now()): BookQuoteViewState {
  if (result.status === "unavailable") return { status: result.reason };
  if (result.status === "fresh") return { status: "ready", quote: toBookQuoteOfDay(result.quote), offline: false };
  return result.quote.dateKey === vietnamDateKey(now)
    ? { status: "ready", quote: toBookQuoteOfDay(result.quote), offline: true }
    : { status: "offline" };
}

const defaultLoader: BookQuoteLoader = ({ book }) => loadBookQuoteOfDay({ book });

export function useBookQuoteOfDay(options: {
  book?: BookQuoteBookId;
  load?: BookQuoteLoader;
  now?: () => number;
  slowAfterMs?: number;
} = {}) {
  const { book, load = defaultLoader, now = Date.now, slowAfterMs = BOOK_QUOTE_SLOW_AFTER_MS } = options;
  const [state, setState] = useState<BookQuoteViewState>({ status: "loading", slow: false });
  const [retrying, setRetrying] = useState(false);
  const live = useRef(true);
  const loadRef = useRef(load);
  loadRef.current = load;
  const nowRef = useRef(now);
  nowRef.current = now;

  const run = useCallback(async (): Promise<BookQuoteViewState> => {
    let next: BookQuoteViewState;
    try {
      next = bookQuoteViewState(await loadRef.current({ book }), nowRef.current());
    } catch {
      next = { status: "error" };
    }
    if (live.current) setState(next);
    return next;
  }, [book]);

  useEffect(() => {
    live.current = true;
    setState({ status: "loading", slow: false });
    const slow = setTimeout(() => {
      if (live.current) setState((current) => (current.status === "loading" ? { status: "loading", slow: true } : current));
    }, slowAfterMs);
    void run().finally(() => clearTimeout(slow));
    return () => {
      live.current = false;
      clearTimeout(slow);
    };
  }, [run, slowAfterMs]);

  const retry = useCallback(async (): Promise<BookQuoteViewState> => {
    setRetrying(true);
    try {
      return await run();
    } finally {
      if (live.current) setRetrying(false);
    }
  }, [run]);

  return { state, retrying, retry };
}
