import AsyncStorage from "@react-native-async-storage/async-storage";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { act, useEffect, useMemo, useState } from "react";

import { AccountScope } from "../../../auth/accountScope";
import { createAccountStorage } from "../../../auth/accountStorage";
import type { OracleTurn } from "../../../types";
import { OracleHistoryScreen } from "../OracleHistoryScreen";
import { HISTORY_KEY, CURRENT_KEY, emptyHistory, type OracleHistory } from "../historyModel";
import { chatKey, historyIndex, readHistory } from "../historyStore";
import { useOracleHistory, type OracleHistoryController } from "../useOracleHistory";

const auth = { status: "signed_in", user: { id: "history-user" }, backendSession: { accessToken: "t" } } as never;
const old = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();
const turn = (id: string, text: string, createdAt: string): OracleTurn => ({ id, role: "user", text, createdAt });

let controller: OracleHistoryController;
let openTurns: OracleTurn[] = [];

function Harness({ initialTurns, view = "history" }: { initialTurns: OracleTurn[]; view?: "history" | "archive" }) {
  const storage = useMemo(() => {
    const created = createAccountStorage(new AccountScope(auth));
    created.markHydrated();
    return created;
  }, []);
  const [turns, setTurns] = useState(initialTurns);
  const history = useOracleHistory({ loaded: true, setTurns, storage, turns });
  controller = history;
  useEffect(() => { openTurns = turns; }, [turns]);
  return (
    <OracleHistoryScreen
      controller={history}
      generating={false}
      language="vi"
      onBack={jest.fn()}
      onFeedback={jest.fn()}
      onOpenArchive={jest.fn()}
      onOpenConversation={jest.fn()}
      onOpenCurrent={jest.fn()}
      onTrack={jest.fn()}
      turns={turns}
      view={view}
    />
  );
}

const key = (name: string) => `nilaza.user.history-user.${name.replace("nilaza.", "")}`;
const read = async <T,>(name: string, fallback: T): Promise<T> => {
  const value = await AsyncStorage.getItem(key(name));
  return value === null ? fallback : JSON.parse(value) as T;
};
const stored = async (): Promise<OracleHistory> => (await readHistory(read))!;
const seed = async (history: Partial<OracleHistory>) => {
  const full = { ...emptyHistory(), ...history };
  await AsyncStorage.multiSet([
    [key(HISTORY_KEY), JSON.stringify(historyIndex(full))],
    ...full.conversations.map((item) => [key(chatKey(item.id)), JSON.stringify(item.turns)] as [string, string])
  ]);
};

beforeEach(async () => { await AsyncStorage.clear(); });

it("writes the put-away chat and the empty room together", async () => {
  render(<Harness initialTurns={[turn("a", "Mình đang rối", old(0))]} />);
  await waitFor(() => expect(controller.status).toBe("ready"));
  await act(async () => { await controller.startNew(); });
  expect(openTurns).toEqual([]);
  expect((await stored()).conversations[0].turns[0].text).toBe("Mình đang rối");
  expect(JSON.parse((await AsyncStorage.getItem(key(CURRENT_KEY)))!)).toEqual([]);
});

it("keeps the open chat when the device cannot save", async () => {
  render(<Harness initialTurns={[turn("a", "Đừng mất câu này", old(0))]} />);
  await waitFor(() => expect(controller.status).toBe("ready"));
  // The AsyncStorage mock is already a jest.fn: restoring a spy on it would leave it without an implementation.
  (AsyncStorage.multiSet as jest.Mock).mockRejectedValueOnce(new Error("full"));
  await act(async () => { expect((await controller.startNew()).ok).toBe(false); });
  expect(openTurns).toHaveLength(1);
});

it("never overwrites a history it cannot read", async () => {
  await AsyncStorage.setItem(key(HISTORY_KEY), "{not json");
  const screen = render(<Harness initialTurns={[turn("a", "Còn đây", old(0))]} />);
  await waitFor(() => expect(screen.getByText("Chưa đọc được lịch sử trên máy này.")).toBeTruthy());
  await act(async () => { expect((await controller.startNew()).ok).toBe(false); });
  expect(await AsyncStorage.getItem(key(HISTORY_KEY))).toBe("{not json");
  expect(openTurns).toHaveLength(1);
});

it("deletes archived chats past their date when the app opens and says so once", async () => {
  await seed({ conversations: [{ id: "gone", turns: [turn("g", "Chuyện cũ", old(200))], archivedAt: old(60) }] });
  const screen = render(<Harness initialTurns={[]} />);
  await waitFor(() => expect(screen.getByText("Một cuộc trò chuyện trong «Đã lưu trữ» đã đến hạn xóa và đã được xóa khỏi máy này.")).toBeTruthy());
  const saved = await stored();
  expect(saved.conversations).toEqual([]);
  expect(saved.purged).toBe(0);
});

it("offers to hide titles on the first open and then hides them", async () => {
  await seed({ conversations: [{ id: "a", turns: [turn("t", "Chuyện riêng của mình", old(3))] }] });
  const screen = render(<Harness initialTurns={[]} />);
  await waitFor(() => expect(screen.getByText("Bật ẩn tiêu đề")).toBeTruthy());
  fireEvent.press(screen.getByText("Bật ẩn tiêu đề"));
  await waitFor(() => expect(screen.queryByText("Chuyện riêng của mình") === null).toBe(true));
  expect(screen.getByText("Cuộc trò chuyện")).toBeTruthy();
  expect((await stored()).settings.hideTitles).toBe(true);
});

it("asks before deleting one chat", async () => {
  await seed({ conversations: [{ id: "a", turns: [turn("t", "Xóa cuộc này", old(3))] }], settings: { ...emptyHistory().settings, reminderSeen: true } });
  const screen = render(<Harness initialTurns={[]} />);
  await waitFor(() => expect(screen.getByLabelText("Xóa cuộc trò chuyện: Xóa cuộc này")).toBeTruthy());
  fireEvent.press(screen.getByLabelText("Xóa cuộc trò chuyện: Xóa cuộc này"));
  expect((await stored()).conversations).toHaveLength(1);
  fireEvent.press(screen.getByText("Xóa"));
  await waitFor(() => expect(screen.getByText("Đã xóa khỏi máy này.")).toBeTruthy());
  expect((await stored()).conversations).toEqual([]);
});

it("keeps an archived chat for 90 more days", async () => {
  await seed({ conversations: [{ id: "v", turns: [turn("t", "Giữ lại nhé", old(80))], archivedAt: old(30) }] });
  const screen = render(<Harness initialTurns={[]} view="archive" />);
  await waitFor(() => expect(screen.getByText("Giữ 90 ngày từ hôm nay")).toBeTruthy());
  fireEvent.press(screen.getByText("Giữ 90 ngày từ hôm nay"));
  await waitFor(async () => expect((await stored()).conversations[0].keptAt).toBeTruthy());
});

it("stores each chat under its own key and removes it with the chat", async () => {
  await AsyncStorage.setItem(key(chatKey("leftover")), "[]");
  render(<Harness initialTurns={[turn("a", "Mỗi cuộc một khóa", old(0))]} />);
  await waitFor(async () => expect(await AsyncStorage.getItem(key(chatKey("leftover")))).toBeNull());
  await act(async () => { await controller.startNew(); });
  const [{ id }] = (await stored()).conversations;
  expect(await AsyncStorage.getItem(key(HISTORY_KEY))).not.toContain("Mỗi cuộc một khóa");
  expect(await AsyncStorage.getItem(key(chatKey(id)))).toContain("Mỗi cuộc một khóa");
  await act(async () => { await controller.remove(id); });
  expect(await AsyncStorage.getItem(key(chatKey(id)))).toBeNull();
});

it("clears every chat key with «Xóa chat», even when the history cannot be read", async () => {
  await AsyncStorage.multiSet([[key(HISTORY_KEY), "{not json"], [key(chatKey("x")), "[]"]]);
  const screen = render(<Harness initialTurns={[]} />);
  await waitFor(() => expect(screen.getByText("Chưa đọc được lịch sử trên máy này.")).toBeTruthy());
  await act(async () => { expect(await controller.clearAll()).toBe(true); });
  expect(await AsyncStorage.getItem(key(chatKey("x")))).toBeNull();
});
