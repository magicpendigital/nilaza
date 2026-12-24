import { readFileSync } from "fs";
import { join } from "path";

import type { OracleTurn } from "../../../types";
import { councilSamples } from "../../council/libraryCopy";
import { historyCopy } from "../historyCopy";
import {
  MAX_SAVED,
  activeConversations,
  archivedConversations,
  dueDate,
  emptyHistory,
  keepChat,
  nextToArchive,
  parseHistory,
  purgeDue,
  reopenChat,
  savedCount,
  startNewChat,
  type HistoryConversation,
  type OracleHistory
} from "../historyModel";

const at = (month: number, day: number) => new Date(2026, month - 1, day, 10, 0, 0);
const turn = (id: string, when: Date, role: "user" | "oracle" = "user"): OracleTurn => ({ id, role, text: `chuyện ${id}`, createdAt: when.toISOString() });
const chat = (id: string, when: Date, extra: Partial<HistoryConversation> = {}): HistoryConversation => ({ id, turns: [turn(`${id}-t`, when)], ...extra });
const withChats = (conversations: HistoryConversation[]): OracleHistory => ({ ...emptyHistory(), conversations });
/** n chats in History, the first one the oldest. */
const chats = (count: number) => Array.from({ length: count }, (_, index) => chat(`c${index}`, at(1, index + 1)));

describe("«Oracle mới»", () => {
  it("keeps the open chat in History instead of deleting it", () => {
    const open = [turn("a", at(12, 1))];
    const result = startNewChat({ history: emptyHistory(), turns: open }, "new", at(12, 2));
    expect(result.turns).toEqual([]);
    expect(result.history.conversations).toEqual([{ id: "new", turns: open }]);
    expect(result.moved).toBe(0);
  });

  it("does not keep a chat the person never wrote in", () => {
    const result = startNewChat({ history: emptyHistory(), turns: [turn("x", at(12, 1), "oracle")] }, "new", at(12, 2));
    expect(result.history.conversations).toEqual([]);
  });

  it("moves the oldest to «Đã lưu trữ» when History already holds 20", () => {
    const history = withChats(chats(MAX_SAVED - 1));
    const open = [turn("open", at(12, 1))];
    expect(savedCount(history, open)).toBe(MAX_SAVED);
    expect(nextToArchive(history, open)?.id).toBe("c0");
    const result = startNewChat({ history, turns: open }, "new", at(12, 2));
    expect(result.moved).toBe(1);
    expect(activeConversations(result.history)).toHaveLength(MAX_SAVED - 1);
    expect(archivedConversations(result.history).map((item) => item.id)).toEqual(["c0"]);
  });

  it("never archives the chat being put away, even when it is the oldest", () => {
    const history = withChats(chats(MAX_SAVED - 1));
    const open = [turn("open", new Date(2025, 0, 1))];
    const result = startNewChat({ history, turns: open }, "new", at(12, 2));
    expect(archivedConversations(result.history).map((item) => item.id)).toEqual(["c0"]);
  });
});

describe("deletion dates", () => {
  const day = (date: Date) => [date.getFullYear(), date.getMonth() + 1, date.getDate()];

  it("is 90 days after the last message, and never sooner than 14 days after archiving", () => {
    expect(day(dueDate(chat("a", at(10, 2), { archivedAt: at(10, 3).toISOString() })))).toEqual([2026, 12, 31]);
    expect(day(dueDate(chat("a", at(1, 1), { archivedAt: at(12, 1).toISOString() })))).toEqual([2026, 12, 15]);
  });

  it("starts over from «Giữ 90 ngày»", () => {
    const kept = keepChat(withChats([chat("a", at(1, 1), { archivedAt: at(5, 1).toISOString() })]), "a", at(10, 2));
    expect(day(dueDate(kept.conversations[0]))).toEqual([2026, 12, 31]);
  });

  it("counts the person's last message, not a later reply", () => {
    const item: HistoryConversation = { id: "a", turns: [turn("u", at(10, 2)), turn("o", at(11, 2), "oracle")], archivedAt: at(10, 3).toISOString() };
    expect(day(dueDate(item))).toEqual([2026, 12, 31]);
  });

  it("deletes only archived chats on or after their day, never the one on screen", () => {
    const history = withChats([
      chat("due", at(10, 2), { archivedAt: at(10, 3).toISOString() }),
      chat("reading", at(10, 2), { archivedAt: at(10, 3).toISOString() }),
      chat("old-but-in-history", at(1, 1))
    ]);
    expect(purgeDue(history, at(12, 30)).removed).toBe(0);
    const result = purgeDue(history, at(12, 31), "reading");
    expect(result.removed).toBe(1);
    expect(result.history.purged).toBe(1);
    expect(result.history.conversations.map((item) => item.id)).toEqual(["reading", "old-but-in-history"]);
  });
});

describe("reopening", () => {
  it("swaps an old chat with the open one", () => {
    const history = withChats([chat("old", at(11, 1))]);
    const open = [turn("open", at(12, 1))];
    const result = reopenChat({ history, turns: open }, "old", "shelved", at(12, 2))!;
    expect(result.turns).toEqual(history.conversations[0].turns);
    expect(result.history.conversations).toEqual([{ id: "shelved", turns: open }]);
    expect(result.moved).toBe(0);
  });

  it("brings an archived chat back, dropping its archive dates, and keeps History at 20", () => {
    const history = withChats([
      ...chats(MAX_SAVED - 1),
      chat("vault", at(3, 1), { archivedAt: at(4, 1).toISOString(), keptAt: at(5, 1).toISOString() })
    ]);
    const open = [turn("open", at(12, 1))];
    const result = reopenChat({ history, turns: open }, "vault", "shelved", at(12, 2))!;
    expect(savedCount(result.history, result.turns)).toBe(MAX_SAVED);
    expect(result.moved).toBe(1);
    expect(archivedConversations(result.history).map((item) => item.id)).toEqual(["c0"]);
  });
});

describe("«Giữ 90 ngày» on a reopened chat", () => {
  const kept = chat("a", at(1, 10), { archivedAt: at(5, 1).toISOString(), keptAt: at(8, 1).toISOString() });

  it("survives a send that failed: the chat keeps its date when it is put away again", () => {
    const opened = reopenChat({ history: withChats([kept]), turns: [] }, "a", "x", at(8, 2))!;
    const away = startNewChat(opened, "b", at(8, 3)).history;
    expect(away.openKept).toBeUndefined();
    expect(away.conversations[0].keptAt).toBe(kept.keptAt);
  });

  it("never passes to another chat", () => {
    const opened = reopenChat({ history: withChats([kept]), turns: [] }, "a", "x", at(8, 2))!;
    const other = startNewChat({ history: opened.history, turns: [turn("other", at(8, 4))] }, "b", at(8, 5)).history;
    expect(other.conversations[0].keptAt).toBeUndefined();
  });
});

describe("stored data", () => {
  it("reads nothing as an empty history and refuses anything unexpected", () => {
    expect(parseHistory(null)).toEqual(emptyHistory());
    expect(parseHistory({ version: 2, conversations: [] })).toBeNull();
    expect(parseHistory({ version: 1, conversations: [{ id: "a", turns: [{ text: "x" }] }] })).toBeNull();
    expect(parseHistory("[]")).toBeNull();
  });
});

describe("reviewed copy", () => {
  const items = JSON.parse(readFileSync(
    join(__dirname, "..", "..", "..", "..", "..", "..", "docs", "content-reviews", "chat-library-history-sample-results-2026-12-24.items.json"),
    "utf8"
  )) as any[];
  const item = (id: string) => items.find((entry) => entry.id === id);

  it.each(["vi", "en"] as const)("uses the reviewed privacy, deletion and archive texts (%s)", (language) => {
    const copy = historyCopy(language);
    const privacy = item("ui.history_privacy_and_deletion").texts;
    const archive = item("ui.history_archive").texts;
    const paragraphs: string[] = privacy.privacySheet[language];
    expect(copy.privacySheet).toEqual([...paragraphs.slice(0, 3), archive.privacyLine[language], ...paragraphs.slice(3)]);
    expect(copy.privacyLine).toBe(privacy.privacyLine[language]);
    expect(`${copy.deleteTitle} ${copy.deleteBody}`).toBe(privacy.deleteOne[language]);
    expect(`${copy.newTitle} ${copy.newBody}`).toBe(privacy.newOracleConfirm[language]);
    expect(`${copy.clearTitle} ${copy.clearBody}`).toBe(privacy.profileClearChats[language]);
    expect(`${copy.reminderTitle} ${copy.reminderBody}`).toBe(privacy.hideTitlesReminder[language]);
    expect(`${copy.warnTitle(2)} ${copy.warnBody}`).toBe(archive.warn[language]);
    expect(copy.counter(18)).toBe(archive.counter[language]);
    expect(copy.archiveIntro).toBe(archive.archivedIntro[language]);
    expect(copy.archiveFoot).toBe(archive.archivedFoot[language]);
    expect(copy.deleteEarlierBody).toBe(archive.deleteAll[language]);
    expect(copy.purged(1)).toBe(archive.purged[language]);
    expect(copy.purged(3)).toBe(archive.purgedMany[language].replace("{n}", "3"));
    const due = language === "vi" ? "31/12/2026" : "31 Dec 2026";
    expect(`${copy.openBand(due)} [${copy.keep}]`).toBe(archive.openBand[language]);
    expect(`${copy.dueTitle}. ${copy.dueBody(due)} [${copy.dueAction}]`).toBe(archive.dueCard[language]);
  });

  it("shows the reviewed sample results, word for word", () => {
    for (const templateId of ["love_confusion", "career_fog"]) {
      const source = item(`${templateId}.example`);
      const sample = councilSamples[templateId];
      expect(sample.userQuestion).toEqual(source.userQuestion);
      expect(sample.nextStep).toEqual(source.nextStep);
      expect(sample.guides.map((guide) => [guide.slug, guide.say.vi, guide.say.en]))
        .toEqual(source.guides.map((guide: any) => [guide.slug, guide.vi, guide.en]));
    }
  });
});
