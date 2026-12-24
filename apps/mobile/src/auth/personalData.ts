import type { ChatMessage, DailyInsight, JournalEntry, Persona, Profile } from "../types";

export function mapProfileSnapshot(value: { profile: unknown; birth: unknown }, defaults: Profile) {
  const row = value.profile ? record(value.profile) : null;
  const birth = value.birth ? record(value.birth) : null;
  const profile: Profile = row ? {
    ...defaults,
    nickname: text(row, "display_name"),
    language: row.language === "en" ? "en" : "vi",
    goals: Array.isArray(row.goals) && row.goals.every(goal => typeof goal === "string") ? row.goals : [],
    tone: text(row, "preferred_tone"),
    onboarded: row.onboarding_completed === true,
    currentStreak: typeof row.current_streak === "number" ? row.current_streak : 0,
    lastActivityDate: typeof row.last_activity_date === "string" ? row.last_activity_date : ""
  } : defaults;
  return {
    profile,
    birth: birth ? {
      birthDate: typeof birth.birth_date === "string" ? birth.birth_date : "",
      birthTime: typeof birth.birth_time === "string" ? birth.birth_time : "",
      birthTimeUnknown: birth.birth_time_known === false,
      birthPlace: typeof birth.birth_place === "string" ? birth.birth_place : "",
      consentVersion: typeof birth.consent_version === "string" ? birth.consent_version : undefined
    } : null
  };
}

/** Signed-in start-up reads the server profile when the device copy is missing or still says "not onboarded". */
export function shouldReadRemoteProfile(saved: Profile | null | undefined) {
  return !saved || saved.onboarded !== true;
}

/**
 * Which profile the app starts with. The device copy wins for everyday fields, but onboarding is one-way:
 * if the account's own server profile says it finished onboarding, a stale device copy (saved at sign-in
 * before onboarding, or by an older build) must not send the person back to "BƯỚC 2/2" (device test 28/11).
 */
export function resolveRestoredProfile(saved: Profile | null | undefined, remote: Profile | null | undefined, fallback: Profile): Profile {
  if (!saved) return remote ?? fallback;
  if (saved.onboarded === true || remote?.onboarded !== true) return saved;
  return { ...saved, onboarded: true, goals: saved.goals?.length ? saved.goals : remote.goals };
}

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Invalid personal data");
  return value as Record<string, unknown>;
}
function text(row: Record<string, unknown>, key: string) {
  if (typeof row[key] !== "string") throw new Error("Invalid personal data");
  return row[key] as string;
}

export function mapJournalRows(rows: unknown[]): JournalEntry[] {
  return rows.map(value => {
    const row = record(value);
    const source = text(row, "source_type");
    if (!["tarot", "chat", "daily", "astrology", "manual", "share_card"].includes(source)) {
      throw new Error("Unsupported journal source");
    }
    return {
      id: typeof row.local_id === "string" ? row.local_id : text(row, "id"),
      remoteId: text(row, "id"),
      syncStatus: "synced",
      sourceType: source as JournalEntry["sourceType"],
      title: text(row, "title"), summary: text(row, "summary"), createdAt: text(row, "created_at"),
      mood: typeof row.mood === "string" ? row.mood : undefined,
      userNote: typeof row.user_note === "string" ? row.user_note : undefined,
      sourceId: typeof row.source_id === "string" ? row.source_id : undefined,
      sourceSnapshot: row.source_snapshot ? record(row.source_snapshot) : undefined
    };
  });
}

/** Server is authoritative for synced rows; unsynced local work survives. */
export function mergeJournal(local: JournalEntry[], remote: JournalEntry[], hiddenIds: string[] = [], baseline: JournalEntry[] = local) {
  // Only unchanged rows in the request-start snapshot can be authoritatively
  // replaced/deleted. A POST may finish while an older GET is still in flight.
  const original = new Map(baseline.map(entry => [entry.id, entry]));
  const localPending = local.filter(entry => entry.syncStatus !== "synced" || original.get(entry.id) !== entry);
  const pendingIds = new Set(localPending.map(entry => entry.id));
  return [...localPending, ...remote.filter(entry => !pendingIds.has(entry.id))]
    .filter(entry => !hiddenIds.includes(entry.id))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function mapDailyInsight(value: unknown): DailyInsight | null {
  if (!value) return null;
  const row = record(value);
  const content = record(typeof row.content === "string" ? JSON.parse(row.content) : row.content);
  return {
    id: text(row, "id"), dateKey: text(row, "date_key"), createdAt: text(row, "created_at"),
    title: text(content, "title"), text: text(content, "text"),
    reflectionPrompt: text(content, "reflectionPrompt"), source: "backend",
    rerollCount: typeof content.rerollCount === "number" ? content.rerollCount : 0
  };
}

// chat_messages has no column for it: a canned reply stored by ai-persona-chat (before 2026-12-24, or a safety block at
// the provider) is recognised by its fixed wording, so it stays labelled after a history sync.
const cannedReply = /đang tạm phản hồi theo hướng an toàn trong khi kết nối AI được khôi phục|is temporarily using a safe response while the AI connection is restored/;

export function mapPersonaMessages(rows: unknown[], personas: Persona[]): ChatMessage[] {
  return rows.flatMap(value => {
    const row = record(value);
    if (row.role !== "user" && row.role !== "guide") return [];
    const relation = Array.isArray(row.personas) ? row.personas[0] : row.personas;
    const slug = typeof row.persona_slug === "string"
      ? row.persona_slug
      : relation && typeof relation === "object" ? (relation as Record<string, unknown>).slug : undefined;
    const persona = personas.find(item => item.id === row.persona_id || item.slug === slug);
    // Old rows can legitimately reference a retired guide. Do not let one
    // legacy row prevent the rest of this person's history from syncing.
    if (!persona) return [];
    const content = text(row, "content");
    return [{
      id: text(row, "id"), personaId: persona.id, role: row.role,
      text: content, createdAt: text(row, "created_at"),
      promptVersionId: typeof row.prompt_version_id === "string" ? row.prompt_version_id : undefined,
      uiMetadata: { sessionId: text(row, "session_id"), remote: true, ...(row.role === "guide" && cannedReply.test(content) ? { fallback: true } : {}) }
    }];
  });
}

export function mergeById<T extends { id: string }>(local: T[], remote: T[]): T[] {
  const ids = new Set(local.map(item => item.id));
  return [...local, ...remote.filter(item => !ids.has(item.id))];
}

// ai-persona-chat stores neither the device id nor the request id, so a message written on this device can only be
// recognised by what it says. Every pairing is one device message to one server row: the same text sent twice stays two.
/** Same server chat: wide enough for a message retried later ("Thử lại" keeps its first time) or a wrong device clock. */
const SAME_CHAT_WINDOW_MS = 48 * 60 * 60 * 1000;
/** Chat ids differ (the app was left before the reply named the server chat): only a near-simultaneous send matches. */
const OTHER_CHAT_WINDOW_MS = 5 * 60 * 1000;
const serverId = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const chatOf = (message: ChatMessage) => String(message.uiMetadata?.sessionId ?? "");
// Database times carry microseconds; keep milliseconds so every JS engine can read them.
const timeOf = (message: ChatMessage) => Date.parse(message.createdAt.replace(/(\.\d{3})\d+/, "$1"));
const withMetadata = (message: ChatMessage, patch: Record<string, string>): ChatMessage =>
  ({ ...message, uiMetadata: { ...message.uiMetadata, ...patch } });

/**
 * Device messages plus server history without showing a turn twice. The device copy wins (stable id) and remembers
 * its server row in `uiMetadata.remoteId`; server copies an earlier sync already stored are folded back the same way.
 */
export function mergePersonaMessages(local: ChatMessage[], remote: ChatMessage[]): ChatMessage[] {
  const own = local.filter(message => message.uiMetadata?.remote !== true);
  const claimed = new Set(own.flatMap(message => [message.id, String(message.uiMetadata?.remoteId ?? "")]));
  const rows = new Map<string, ChatMessage>();
  for (const row of [...local.filter(message => message.uiMetadata?.remote === true), ...remote]) {
    if (!claimed.has(row.id) && !rows.has(row.id)) rows.set(row.id, row);
  }

  const candidates = own.filter(message => !message.uiMetadata?.remoteId).flatMap(message => [...rows.values()].flatMap(row => {
    if (row.personaId !== message.personaId || row.role !== message.role || row.text !== message.text) return [];
    const sameChat = chatOf(row) === chatOf(message);
    const apart = Math.abs(timeOf(row) - timeOf(message));
    return apart <= (sameChat ? SAME_CHAT_WINDOW_MS : OTHER_CHAT_WINDOW_MS) ? [{ message, row, sameChat, apart }] : [];
  })).sort((a, b) => Number(b.sameChat) - Number(a.sameChat) || a.apart - b.apart);
  const pairs = new Map<ChatMessage, ChatMessage>();
  const taken = new Set<string>();
  for (const { message, row } of candidates) {
    if (pairs.has(message) || taken.has(row.id)) continue;
    pairs.set(message, row);
    taken.add(row.id);
  }

  // A device chat that never learned its server id takes the newest server chat its messages were found in.
  const chatKey = (message: ChatMessage) => `${message.personaId}:${chatOf(message)}`;
  const adopted = new Map<string, string>();
  [...pairs].filter(([message]) => !serverId.test(chatOf(message)))
    .sort(([, a], [, b]) => timeOf(a) - timeOf(b))
    .forEach(([message, row]) => adopted.set(chatKey(message), chatOf(row)));
  const chatNow = (message: ChatMessage) => adopted.get(chatKey(message)) ?? chatOf(message);
  // Other rows of a paired server chat (a reply the device never received) belong to the same conversation.
  const alias = new Map<string, string>();
  for (const [message, row] of pairs) if (!alias.has(chatOf(row))) alias.set(chatOf(row), chatNow(message));
  const placed = (row: ChatMessage) => {
    const chat = alias.get(chatOf(row));
    return chat && chat !== chatOf(row) ? withMetadata(row, { sessionId: chat }) : row;
  };

  // The server writes a question and its reply in one insert, so they share a chat and a time.
  const turnOf = (row: ChatMessage) => `${chatOf(row)}|${row.createdAt}`;
  const stored = new Set(local.map(message => message.id));
  const fresh = [...rows.values()].filter(row => !taken.has(row.id) && !stored.has(row.id))
    .sort((a, b) => (timeOf(a) - timeOf(b)) || Number(a.role === "guide") - Number(b.role === "guide"));
  const questions = new Set([...pairs].filter(([message]) => message.role === "user").map(([, row]) => turnOf(row)));
  const replies = new Map(fresh.filter(row => row.role === "guide" && questions.has(turnOf(row))).map(row => [turnOf(row), row]));

  const merged = local.flatMap(message => {
    if (message.uiMetadata?.remote === true) return rows.has(message.id) && !taken.has(message.id) ? [placed(message)] : [];
    const row = pairs.get(message);
    const chat = chatNow(message);
    const moved = chat === chatOf(message) ? message : withMetadata(message, { sessionId: chat });
    if (!row) return [moved];
    const kept = withMetadata(moved, { remoteId: row.id });
    const reply = message.role === "user" ? replies.get(turnOf(row)) : undefined;
    return reply ? [kept, placed(reply)] : [kept];
  });
  // Rows new to this device go by time inside their chat, so a chat does not end on an older question.
  const shown = new Set(merged.map(message => message.id));
  for (const row of fresh.filter(item => !shown.has(item.id)).map(placed)) {
    const later = merged.findIndex(message => chatKey(message) === chatKey(row) && timeOf(message) > timeOf(row));
    merged.splice(later < 0 ? merged.length : later, 0, row);
  }
  return merged;
}
