import type { FitChoice } from "./copy/tg1";

// TG1: the user's own "does it fit" choice for the personal year and the current stage, plus an optional note.
// Kept only in this device's account storage (Owner decision 2, 30/11/2026). Included in local export;
// local delete clears the whole account namespace. Never sent to Supabase, Admin, AI or notifications.

export const numerologyTimeFitStorageKey = "nilaza.numerology.timeFit.v1";
export const timeFitNoteMax = 1000;

export type FitScope = "year" | "stage";
export type FitEntry = { scope: FitScope; cycleKey: string; choice: FitChoice; note?: string; savedAt: string };
export type TimeFitState = { schemaVersion: 1; howSeen: boolean; entries: Partial<Record<FitScope, FitEntry>> };

export type TimeFitStorage = {
  loadJson<T>(key: string, fallback: T): Promise<T>;
  saveJson<T>(key: string, value: T): Promise<void>;
};

export const emptyTimeFit: TimeFitState = { schemaVersion: 1, howSeen: false, entries: {} };
const choices: FitChoice[] = ["fits", "partly", "notFit"];

function readEntry(value: unknown, scope: FitScope): FitEntry | undefined {
  if (!value || typeof value !== "object") return undefined;
  const v = value as Record<string, unknown>;
  if (v.scope !== scope || typeof v.cycleKey !== "string" || !v.cycleKey) return undefined;
  if (!choices.includes(v.choice as FitChoice)) return undefined;
  if (typeof v.savedAt !== "string" || Number.isNaN(Date.parse(v.savedAt))) return undefined;
  const note = typeof v.note === "string" && v.note.trim() ? v.note.slice(0, timeFitNoteMax) : undefined;
  return { scope, cycleKey: v.cycleKey, choice: v.choice as FitChoice, savedAt: v.savedAt, ...(note ? { note } : {}) };
}

/** Accepts anything from storage; unknown shapes fall back to an empty state. */
export function readTimeFit(value: unknown): TimeFitState {
  if (!value || typeof value !== "object") return emptyTimeFit;
  const v = value as Record<string, unknown>;
  if (v.schemaVersion !== 1) return emptyTimeFit;
  const raw = (v.entries && typeof v.entries === "object" ? v.entries : {}) as Record<string, unknown>;
  const entries: TimeFitState["entries"] = {};
  const year = readEntry(raw.year, "year");
  const stage = readEntry(raw.stage, "stage");
  if (year) entries.year = year;
  if (stage) entries.stage = stage;
  return { schemaVersion: 1, howSeen: v.howSeen === true, entries };
}

export async function loadTimeFit(storage: TimeFitStorage): Promise<TimeFitState> {
  try {
    return readTimeFit(await storage.loadJson<unknown>(numerologyTimeFitStorageKey, null));
  } catch {
    return emptyTimeFit;
  }
}

export function withEntry(state: TimeFitState, entry: FitEntry): TimeFitState {
  const note = entry.note?.trim() ? entry.note.slice(0, timeFitNoteMax) : undefined;
  const clean: FitEntry = { scope: entry.scope, cycleKey: entry.cycleKey, choice: entry.choice, savedAt: entry.savedAt, ...(note ? { note } : {}) };
  return { ...state, entries: { ...state.entries, [entry.scope]: clean } };
}

export function withoutEntry(state: TimeFitState, scope: FitScope): TimeFitState {
  const entries = { ...state.entries };
  delete entries[scope];
  return { ...state, entries };
}

/** Throws when the device cannot write; the caller shows the save-error state. */
export async function saveTimeFit(storage: TimeFitStorage, state: TimeFitState): Promise<void> {
  await storage.saveJson(numerologyTimeFitStorageKey, state);
}

/** Year key: calendar year + personal year number. Stage key: stage, number and its starting age. */
export function yearCycleKey(year: number, personalYear: number) {
  return `${year}-${personalYear}`;
}

export function stageCycleKey(stage: number, label: string, fromAge: number) {
  return `${stage}-${label}-${fromAge}`;
}

/** Only an entry for the cycle on screen counts; a choice from last year is not shown as this year's. */
export function entryFor(state: TimeFitState, scope: FitScope, cycleKey: string): FitEntry | undefined {
  const entry = state.entries[scope];
  return entry && entry.cycleKey === cycleKey ? entry : undefined;
}
