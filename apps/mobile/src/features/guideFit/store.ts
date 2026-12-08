// GR1 (2026-12-08): what the device remembers about guide suggestions. One account-scoped key, no SQL.
// Design: docs/design/guide-recommender/GUIDE_RECOMMENDER_DESIGN_2026-12-08.vi.md, sections 5.4 and 6.
// Only codes and times are stored: never a message, never the scorer's distress number, never a label about the person.

export const GUIDE_FIT_STORAGE_KEY = "nilaza.guideFit.v1";

const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;
/** Rest after "Mở cuộc trò chuyện mới" (design section 6). */
export const OPENED_REST_DAYS = 7;
/** Same guide and same topic after "Ở lại đây", and the window that counts two refusals. */
export const DISMISS_MEMORY_DAYS = 30;
export const DISMISSALS_BEFORE_REST = 2;
/** 24 hours of silence after a safety reply or heavy distress (design section 4, gates 2 and 3). */
export const QUIET_HOURS = 24;
export const MAX_CHIPS_PER_DAY = 2;

export type GuideFitDismissal = { at: string; target: string; topic: string };

export type GuideFitStore = {
  /** The user switch (Tôi → Cá nhân hóa). On by default. */
  enabled: boolean;
  /** The one-time notice before the first read was answered (either button). */
  noticeSeen: boolean;
  /** The one-line "to turn these off tap Why?" (GF-34) was shown once. */
  hintSeen: boolean;
  /** When a chip was shown, newest last; only the last two days are kept. */
  shown: string[];
  /** "Ở lại đây" answers, kept 30 days. */
  dismissals: GuideFitDismissal[];
  openedAt?: string;
  quietUntil?: string;
  restUntil?: string;
};

export const defaultGuideFitStore: GuideFitStore = { enabled: true, noticeSeen: false, hintSeen: false, shown: [], dismissals: [] };

const isIso = (value: unknown): value is string => typeof value === "string" && Number.isFinite(Date.parse(value));
const code = (value: unknown, fallback: string) => (typeof value === "string" && /^[a-z0-9_-]{1,60}$/i.test(value) ? value : fallback);

/** Reads whatever is on disk; anything unreadable falls back to the default (suggestions on, notice not yet seen). */
export function normalizeGuideFitStore(raw: unknown, now: Date): GuideFitStore {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return { ...defaultGuideFitStore };
  const value = raw as Record<string, unknown>;
  const dayAgo = now.getTime() - 2 * DAY_MS;
  const monthAgo = now.getTime() - DISMISS_MEMORY_DAYS * DAY_MS;
  return {
    enabled: value.enabled !== false,
    noticeSeen: value.noticeSeen === true,
    hintSeen: value.hintSeen === true,
    shown: (Array.isArray(value.shown) ? value.shown : []).filter(isIso).filter((at) => Date.parse(at) >= dayAgo).slice(-10),
    dismissals: (Array.isArray(value.dismissals) ? value.dismissals : [])
      .map((item): GuideFitDismissal | null => {
        const entry = item && typeof item === "object" ? item as Record<string, unknown> : null;
        return entry && isIso(entry.at) && Date.parse(entry.at) >= monthAgo
          ? { at: entry.at, target: code(entry.target, "unknown"), topic: code(entry.topic, "sensitive") }
          : null;
      })
      .filter((item): item is GuideFitDismissal => Boolean(item))
      .slice(-20),
    ...(isIso(value.openedAt) ? { openedAt: value.openedAt } : {}),
    ...(isIso(value.quietUntil) ? { quietUntil: value.quietUntil } : {}),
    ...(isIso(value.restUntil) ? { restUntil: value.restUntil } : {})
  };
}

export const setGuideFitEnabled = (store: GuideFitStore, enabled: boolean): GuideFitStore => ({ ...store, enabled });
export const markNoticeSeen = (store: GuideFitStore): GuideFitStore => ({ ...store, noticeSeen: true });
export const markHintSeen = (store: GuideFitStore): GuideFitStore => ({ ...store, hintSeen: true });

export function recordChipShown(store: GuideFitStore, now: Date): GuideFitStore {
  return { ...store, shown: [...store.shown, now.toISOString()].slice(-10) };
}

/** "Ở lại đây": remember guide + topic for 30 days; the second refusal inside 30 days rests suggestions for 30 days. */
export function recordStay(store: GuideFitStore, target: string, topic: string, now: Date): GuideFitStore {
  const dismissals = [...store.dismissals, { at: now.toISOString(), target: code(target, "unknown"), topic: code(topic, "sensitive") }].slice(-20);
  const recent = dismissals.filter((item) => Date.parse(item.at) >= now.getTime() - DISMISS_MEMORY_DAYS * DAY_MS);
  return {
    ...store,
    dismissals,
    ...(recent.length >= DISMISSALS_BEFORE_REST ? { restUntil: new Date(now.getTime() + DISMISS_MEMORY_DAYS * DAY_MS).toISOString() } : {})
  };
}

export const recordOpened = (store: GuideFitStore, now: Date): GuideFitStore => ({ ...store, openedAt: now.toISOString() });

/** Safety reply or the server's `quiet` code: no chip anywhere in this account for 24 hours. */
export function recordQuiet(store: GuideFitStore, now: Date): GuideFitStore {
  const until = new Date(now.getTime() + QUIET_HOURS * HOUR_MS).toISOString();
  return { ...store, quietUntil: store.quietUntil && store.quietUntil > until ? store.quietUntil : until };
}

export const isQuiet = (store: GuideFitStore, now: Date) => Boolean(store.quietUntil && Date.parse(store.quietUntil) > now.getTime());
export const isResting = (store: GuideFitStore, now: Date) => Boolean(store.restUntil && Date.parse(store.restUntil) > now.getTime());
export const isOpenedRest = (store: GuideFitStore, now: Date) =>
  Boolean(store.openedAt && Date.parse(store.openedAt) + OPENED_REST_DAYS * DAY_MS > now.getTime());

/** Chips shown on the same calendar day of this device. */
export function shownToday(store: GuideFitStore, now: Date): number {
  const dayKey = (date: Date) => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
  const today = dayKey(now);
  return store.shown.filter((at) => dayKey(new Date(at)) === today).length;
}

export function wasDismissed(store: GuideFitStore, target: string, topic: string, now: Date): boolean {
  const monthAgo = now.getTime() - DISMISS_MEMORY_DAYS * DAY_MS;
  return store.dismissals.some((item) => item.target === target && item.topic === topic && Date.parse(item.at) >= monthAgo);
}
