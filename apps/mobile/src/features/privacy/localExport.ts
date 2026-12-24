import { journalStateKey, readJournalState } from "../journal/journalRepository";
import { readHistory } from "../oracle/historyStore";
import { journalDraftStorageKey, readJournalDraft } from "../journal/journalDraftStore";
import { feedbackStorageKey, readFeedbackQueue } from "../feedback/feedbackQueue";
import { bookQuoteSavedStorageKey } from "../bookQuote/savedQuotes";
import { numerologyReportStorageKey } from "../numerology/reportStore";
import { numerologyTimeFitStorageKey } from "../numerology/timeFit";

const sources = {
  profile: "nilaza.profile", birthProfile: "nilaza.birthProfile", journal: journalStateKey,
  journalDraft: journalDraftStorageKey,
  feedback: feedbackStorageKey,
  personaMessages: "nilaza.messages", oracleTurns: "nilaza.oracleTurns", oracleHistory: "nilaza.oracleHistory.v1", dailyInsight: "nilaza.dailyInsight",
  astrology: "nilaza.astrology.v2", councilSessions: "nilaza.aiCouncilSessions.v2",
  savedArtifacts: "nilaza.generatedArtifacts", favorites: "nilaza.favoritePersonaIds",
  memoryConsent: "nilaza.oracleMemoryConsent", notificationPreferences: "nilaza.notificationPreferences",
  learnedTarotCards: "nilaza.learnedTarotCards.v1", dailyReminder: "nilaza.dailyReminder.v1",
  bookQuotesSaved: bookQuoteSavedStorageKey,
  // 2026-11-28: the Number Map report is saved on this device only, so Export data is its only copy outside the app.
  numerologyReport: numerologyReportStorageKey,
  // 2026-11-30 (TG1): "does it fit" choices and notes for the personal year and current stage, device only.
  numerologyTimeFit: numerologyTimeFitStorageKey
} as const;
const secretKey = /authorization|password|secret|token|api.?key|service.?role|credential|device.?push|grant/i;
function exportValue(value: unknown, depth = 0): unknown {
  if (depth > 40) throw new Error("Export data nesting exceeds limit");
  if (value === null || typeof value === "string" || typeof value === "boolean") return value;
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (Array.isArray(value)) return value.map(item => exportValue(item, depth + 1));
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value)
    .filter(([key, item]) => !secretKey.test(key) && item !== undefined)
    .map(([key, item]) => [key, exportValue(item, depth + 1)]));
  throw new Error("Unsupported export value");
}

export async function buildLocalExport(options: {
  userId: string; active: () => boolean;
  read: <T>(key: string, fallback: T) => Promise<T>;
  journalSnapshot: () => unknown;
  now?: () => Date;
}) {
  if (!options.active() || !options.userId) throw new Error("Account is not ready");
  const capturedJournal = readJournalState(options.journalSnapshot());
  const items = await Promise.all(Object.entries(sources).filter(([name]) => name !== "journal")
    .map(async ([name, key]) => {
      let value = await options.read<unknown>(key, null);
      // The history key only lists the chats; their messages are stored one key each.
      if (name === "oracleHistory" && value !== null) value = await readHistory(options.read) ?? value;
      return [name, exportValue(name === "journalDraft" ? readJournalDraft(value).draft : name === "feedback" ? readFeedbackQueue(value) : value)] as const;
    }));
  if (!options.active()) throw new Error("Account closed during export");
  const document = {
    schemaVersion: "nilaza-local-export-v1", exportedAt: (options.now?.() ?? new Date()).toISOString(),
    scope: "saved_data_on_this_device", accountId: options.userId,
    exclusions: ["server_only_records", "deleted_records", "billing_and_subscription_history", "auth_and_provider_credentials", "operator_drafts"],
    data: { ...Object.fromEntries(items), journal: exportValue(capturedJournal.entries) }
  };
  return JSON.stringify(document, null, 2);
}
