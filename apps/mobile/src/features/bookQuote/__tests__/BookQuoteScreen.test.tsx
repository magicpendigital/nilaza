import React from "react";
import { AccessibilityInfo } from "react-native";
import { act, fireEvent, render, waitFor } from "@testing-library/react-native";
import { BookQuoteScreen, bookQuoteShareRequest, formatBookQuoteDate } from "../BookQuoteScreen";
import { toBookQuoteOfDay, type BookQuoteLoadResult, type ServerBookQuote } from "../bookQuoteService";
import { bookQuoteSavedStorageKey } from "../savedQuotes";

// The Free / Premium hook caches the published switch in device storage.
jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock")
);

const memoryStorage = (initial: Record<string, unknown> = {}) => {
  const data: Record<string, unknown> = { ...initial };
  return {
    data,
    loadJson: jest.fn(async (key: string, fallback: unknown) => (key in data ? data[key] : fallback)) as any,
    saveJson: jest.fn(async (key: string, value: unknown) => { data[key] = value; }) as any
  };
};

// 2026-11-29 (a Sunday) 10:00 in Vietnam.
const now = () => Date.parse("2026-11-29T03:00:00.000Z");
const line = (overrides: Partial<ServerBookQuote> = {}): ServerBookQuote => ({
  dateKey: "2026-11-29",
  book: "dao-duc-kinh",
  personaId: "book-harmony-guide",
  bookTitle: { vi: "Đạo Đức Kinh", en: "Tao Te Ching" },
  source: { original: "Đạo Đức Kinh", englishBase: "James Legge 1891 (public domain)", vietnamese: "Nilaza dịch từ nguyên văn" },
  item: {
    id: "ddk-009",
    ref: { vi: "Chương 9", en: "Chapter 9" },
    quote: { vi: "Cầm cho đầy mãi, chẳng bằng dừng đúng lúc. … Công thành thì thân lui, ấy là đạo của trời.", en: "To keep filling a vessel is not as good as to stop in time. … To withdraw is the way of heaven." },
    gloss: { vi: "Biết dừng là một phần của làm.", en: "Knowing when to stop is part of the work." },
    question: { vi: "Việc gì bạn có thể dừng đúng lúc hôm nay?", en: "What could you stop in time today?" }
  },
  ...overrides
});
const fresh = (quote = line()): BookQuoteLoadResult => ({ status: "fresh", quote });
const loader = (result: BookQuoteLoadResult) => jest.fn(async () => result);

const names: Record<string, string> = { "book-harmony-guide": "Người dẫn Đạo", "book-dhammapada": "Kinh Pháp Cú" };
const baseProps = {
  language: "vi" as const, personaName: (id: string) => names[id] ?? "người dẫn",
  onAskPersona: jest.fn(), onWriteJournal: jest.fn(), onEvent: jest.fn(), onBack: jest.fn(), now
};

beforeEach(() => jest.clearAllMocks());
afterEach(() => jest.useRealTimers());

test("shows today's server line: date, ref, quote, attribution, source line, share pill, commentary, question, actions", async () => {
  const onOpenShare = jest.fn();
  const loadQuote = loader(fresh());
  const screen = render(<BookQuoteScreen {...baseProps} loadQuote={loadQuote} onOpenShare={onOpenShare} />);
  expect(await screen.findByTestId("book-quote-text")).toBeTruthy();
  expect(loadQuote).toHaveBeenCalledWith({ book: undefined });
  expect(screen.getByText("Lời người xưa")).toBeTruthy();
  expect(screen.getByText("Chủ nhật, 29 tháng 11")).toBeTruthy();
  expect(screen.getByText("Chương 9")).toBeTruthy();
  expect(screen.getByTestId("book-quote-text").props.children).toBe("“Cầm cho đầy mãi, chẳng bằng dừng đúng lúc. … Công thành thì thân lui, ấy là đạo của trời.”");
  expect(screen.getByText("— Lão Tử · Đạo Đức Kinh")).toBeTruthy();
  expect(screen.getByTestId("book-quote-source").props.children).toBe("Bản dịch: Nilaza, từ nguyên văn chữ Hán · có lược một đoạn giữa (…)");
  expect(screen.getByText("Lời bình")).toBeTruthy();
  expect(screen.getByText("Câu hỏi cho bạn")).toBeTruthy();
  expect(screen.getByText("Việc gì bạn có thể dừng đúng lúc hôm nay?")).toBeTruthy();
  expect(screen.queryByTestId("book-quote-cached-note")).toBeNull();
  expect(screen.getByText("Nội dung để giải trí và tự phản chiếu; không thay thế hỗ trợ chuyên môn.")).toBeTruthy();
  // The "Chia sẻ" pill sits right under the source line; the three actions keep their order below.
  const share = screen.getByTestId("book-quote-share");
  expect(share.props.accessibilityLabel).toBe("Chia sẻ câu này");
  expect(screen.getByText("Chia sẻ")).toBeTruthy();
  const labels = screen.getAllByRole("button").map((button) => button.props.accessibilityLabel ?? "");
  const shareIndex = labels.indexOf("Chia sẻ câu này");
  const saveIndex = labels.indexOf("Lưu câu này");
  expect(shareIndex).toBeGreaterThan(-1);
  expect(saveIndex).toBeGreaterThan(shareIndex);
  const tree = JSON.stringify(screen.toJSON());
  const order = ["Bản dịch: Nilaza", "Chia sẻ", "Lời bình", "Câu hỏi cho bạn", "Hỏi tiếp Người dẫn Đạo", "Viết vào nhật ký", "Lưu câu này", "CÂU BẠN ĐÃ LƯU"]
    .map((text) => tree.indexOf(text));
  expect(order.every((position) => position >= 0)).toBe(true);
  expect(order).toEqual([...order].sort((a, b) => a - b));
  expect(baseProps.onEvent).toHaveBeenCalledWith("book_quote_opened", { book: "dao-duc-kinh" });
  fireEvent.press(share);
  const request = onOpenShare.mock.calls[0][0];
  expect(request.model).toMatchObject({ surface: "book_quote", skin: "quote" });
  expect(request.model.quote.source).toBe("Đạo Đức Kinh · Chương 9");
  expect(request.quoteDate).toBe("2026-11-29");
});

test("a book guide's page asks the server for that book", async () => {
  const loadQuote = loader(fresh(line({ book: "kinh-phap-cu", personaId: "book-dhammapada" })));
  const screen = render(<BookQuoteScreen {...baseProps} book="kinh-phap-cu" loadQuote={loadQuote} />);
  expect(await screen.findByText("Hỏi tiếp Kinh Pháp Cú")).toBeTruthy();
  expect(loadQuote).toHaveBeenCalledWith({ book: "kinh-phap-cu" });
  expect(screen.getByText("— Kinh Pháp Cú")).toBeTruthy();
});

test("loading: a skeleton with the loading line, the slow line after 5 s, Back stays live", async () => {
  jest.useFakeTimers();
  const screen = render(<BookQuoteScreen {...baseProps} loadQuote={() => new Promise(() => undefined)} />);
  expect(screen.getByTestId("book-quote-loading")).toBeTruthy();
  expect(screen.getByText("Đang lấy câu hôm nay…")).toBeTruthy();
  expect(screen.queryByText("Mạng hơi chậm, câu sẽ hiện ngay khi tải xong.")).toBeNull();
  act(() => { jest.advanceTimersByTime(5000); });
  expect(screen.getByText("Mạng hơi chậm, câu sẽ hiện ngay khi tải xong.")).toBeTruthy();
  expect(screen.queryByTestId("book-quote-text")).toBeNull();
  fireEvent.press(screen.getByLabelText("Quay lại"));
  expect(baseProps.onBack).toHaveBeenCalledTimes(1);
});

test("offline with today's cached line: the line shows with the offline note", async () => {
  const screen = render(<BookQuoteScreen {...baseProps} loadQuote={loader({ status: "cached", quote: line() })} />);
  expect(await screen.findByTestId("book-quote-text")).toBeTruthy();
  expect(screen.getByText("Không có mạng · đây vẫn là câu hôm nay, đã tải sẵn trên máy bạn")).toBeTruthy();
});

test("offline with no line: message, Thử lại (busy, then announced) and Đọc câu đã lưu", async () => {
  const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => undefined);
  let finish: (result: BookQuoteLoadResult) => void = () => undefined;
  const loadQuote = jest.fn()
    .mockResolvedValueOnce({ status: "unavailable", reason: "offline" })
    .mockImplementationOnce(() => new Promise<BookQuoteLoadResult>((resolve) => { finish = resolve; }))
    .mockResolvedValueOnce(fresh());
  const screen = render(<BookQuoteScreen {...baseProps} loadQuote={loadQuote} />);
  expect(await screen.findByText("Câu hôm nay chưa về tới máy")).toBeTruthy();
  expect(screen.getByText("Có mạng lại thì bấm Thử lại nhé. Trong lúc chờ, bạn có thể đọc lại những câu đã lưu.")).toBeTruthy();
  expect(screen.getByText("Đọc câu đã lưu")).toBeTruthy();
  expect(screen.queryByTestId("book-quote-text")).toBeNull();
  // Saved list is always there, with the offline promise and the empty copy.
  expect(screen.getByText("Câu đã lưu nằm trên máy bạn, đọc được cả khi không có mạng.")).toBeTruthy();
  expect(screen.getByText("Bạn chưa lưu câu nào. Khi gặp câu hợp với mình, bấm “Lưu câu này” để giữ lại.")).toBeTruthy();
  fireEvent.press(screen.getByTestId("book-quote-read-saved"));

  fireEvent.press(screen.getByTestId("book-quote-retry"));
  expect(await screen.findByText("Đang thử lại…")).toBeTruthy();
  expect(screen.getByTestId("book-quote-retry").props.accessibilityState).toMatchObject({ disabled: true, busy: true });
  await act(async () => { finish({ status: "unavailable", reason: "offline" }); });
  expect(announce).toHaveBeenLastCalledWith("Vẫn chưa có mạng. Bạn thử lại sau nhé.");
  expect(screen.getByText("Thử lại")).toBeTruthy();

  fireEvent.press(screen.getByTestId("book-quote-retry"));
  expect(await screen.findByTestId("book-quote-text")).toBeTruthy();
  expect(announce).toHaveBeenLastCalledWith("Đã có câu hôm nay.");
  announce.mockRestore();
});

test("load error: its own message, and never yesterday's line", async () => {
  const error = render(<BookQuoteScreen {...baseProps} loadQuote={loader({ status: "unavailable", reason: "error" })} />);
  expect(await error.findByText("Chưa mở được câu hôm nay")).toBeTruthy();
  expect(error.getByText("Nilaza đang bận một chút. Bạn thử lại sau ít phút nhé. Trong lúc chờ, câu bạn đã lưu vẫn ở bên dưới.")).toBeTruthy();
  expect(error.getByText("Thử lại")).toBeTruthy();
  error.unmount();
  // A cached line from yesterday (Vietnam date) is treated as offline.
  const stale = render(<BookQuoteScreen {...baseProps} loadQuote={loader({ status: "cached", quote: line({ dateKey: "2026-11-28" }) })} />);
  expect(await stale.findByText("Câu hôm nay chưa về tới máy")).toBeTruthy();
  expect(stale.queryByTestId("book-quote-text")).toBeNull();
});

test("empty library keeps the calm empty state and Back works", async () => {
  const screen = render(<BookQuoteScreen {...baseProps} loadQuote={loader({ status: "unavailable", reason: "empty" })} />);
  expect(await screen.findByText("Nội dung đang được hoàn thiện.")).toBeTruthy();
  expect(screen.queryByText("Lưu câu này")).toBeNull();
  expect(baseProps.onEvent).not.toHaveBeenCalled();
  fireEvent.press(screen.getByLabelText("Quay lại"));
  expect(baseProps.onBack).toHaveBeenCalledTimes(1);
  const english = render(<BookQuoteScreen {...baseProps} language="en" loadQuote={loader({ status: "unavailable", reason: "empty" })} />);
  expect(await english.findByText("This content is being finished.")).toBeTruthy();
});

test("ask and journal call through with today's line", async () => {
  const screen = render(<BookQuoteScreen {...baseProps} loadQuote={loader(fresh())} />);
  fireEvent.press(await screen.findByText("Hỏi tiếp Người dẫn Đạo"));
  expect(baseProps.onAskPersona).toHaveBeenCalledWith(expect.objectContaining({ book: "dao-duc-kinh", dateKey: "2026-11-29" }));
  fireEvent.press(screen.getByText("Viết vào nhật ký"));
  expect(baseProps.onWriteJournal).toHaveBeenCalledWith(expect.objectContaining({ book: "dao-duc-kinh" }));
});

test("without a share handler there is no share pill", async () => {
  const screen = render(<BookQuoteScreen {...baseProps} loadQuote={loader(fresh())} />);
  await screen.findByTestId("book-quote-text");
  expect(screen.queryByTestId("book-quote-share")).toBeNull();
});

test("save keeps a text snapshot that reads offline and without the book files", async () => {
  const storage = memoryStorage();
  const screen = render(<BookQuoteScreen {...baseProps} storage={storage} loadQuote={loader(fresh())} />);
  await waitFor(() => expect(storage.loadJson).toHaveBeenCalled());
  fireEvent.press(await screen.findByLabelText("Lưu câu này"));
  expect(screen.getByLabelText("Đã lưu. Bỏ lưu câu này")).toBeTruthy();
  await waitFor(() => expect((storage.data[bookQuoteSavedStorageKey] as any)?.items?.[0]).toMatchObject({
    id: "ddk-009", book: "dao-duc-kinh", dateKey: "2026-11-29", ref: "Chương 9", quote: line().item.quote.vi
  }));
  expect(baseProps.onEvent).toHaveBeenCalledWith("book_quote_saved", { book: "dao-duc-kinh", saved: true });
  screen.unmount();
  // Offline later: the saved snapshot still reads.
  const offline = render(<BookQuoteScreen {...baseProps} storage={storage} loadQuote={loader({ status: "unavailable", reason: "offline" })} />);
  expect(await offline.findByText(line().item.quote.vi)).toBeTruthy();
  expect(offline.getByText("Đạo Đức Kinh · Chương 9")).toBeTruthy();
  expect(offline.queryByTestId("book-quote-saved-empty")).toBeNull();
  fireEvent.press(offline.getByLabelText("Bỏ lưu: Chương 9"));
  expect(offline.getByTestId("book-quote-saved-empty")).toBeTruthy();
  await waitFor(() => expect((storage.data[bookQuoteSavedStorageKey] as any).items).toEqual([]));
});

test("a guest keeps saved quotes in memory with a note", async () => {
  const guest = render(<BookQuoteScreen {...baseProps} loadQuote={loader(fresh())} />);
  fireEvent.press(await guest.findByLabelText("Lưu câu này"));
  expect(guest.getByText("Bạn đang dùng thử: câu đã lưu chỉ giữ đến khi đóng ứng dụng.")).toBeTruthy();
});

test("English labels and source line", async () => {
  const screen = render(<BookQuoteScreen {...baseProps} language="en" loadQuote={loader(fresh())} />);
  expect(await screen.findByText("Words of the ancients")).toBeTruthy();
  expect(screen.getByText("Sunday, November 29")).toBeTruthy();
  expect(screen.getByText("Commentary")).toBeTruthy();
  expect(screen.getByText("A question for you")).toBeTruthy();
  expect(screen.getByText("Ask Người dẫn Đạo more")).toBeTruthy();
  expect(screen.getByTestId("book-quote-source").props.children).toBe("English: James Legge 1891 (public domain) · abridged in the middle (…)");
  expect(screen.getByText("Just one line a day, drawn from the old books. Tomorrow brings another.")).toBeTruthy();
});

test("date label and share request use the line's own date", () => {
  expect(formatBookQuoteDate("2026-11-29", "vi")).toBe("Chủ nhật, 29 tháng 11");
  expect(formatBookQuoteDate("2026-12-01", "en")).toBe("Tuesday, December 1");
  expect(bookQuoteShareRequest(toBookQuoteOfDay(line({ dateKey: "2026-11-28" })), "vi").quoteDate).toBe("2026-11-28");
});

describe("Free / Premium switch (book_quote)", () => {
  const { createFeatureAccessService } = require("../../access/featureAccessService") as typeof import("../../access/featureAccessService");
  const { defaultFeatureAccessConfig } = require("../../access/featureAccessConfig") as typeof import("../../access/featureAccessConfig");
  const premiumBookQuote = () => {
    const config = defaultFeatureAccessConfig();
    config.features.book_quote = { ...config.features.book_quote, tier: "premium" };
    return createFeatureAccessService({ fetcher: async () => ({ version: 2, publishedAt: null, config }), storageKey: "test.bookQuote.access" });
  };

  test("default config (Free): the quote shows for everyone", async () => {
    const service = createFeatureAccessService({ fetcher: async () => null, storageKey: "test.bookQuote.access" });
    const screen = render(<BookQuoteScreen {...baseProps} loadQuote={loader(fresh())} featureAccessService={service} />);
    await waitFor(() => expect(service.get().source).toBe("remote"));
    expect(await screen.findByTestId("book-quote-text")).toBeTruthy();
    expect(screen.queryByTestId("premium-gate-book_quote")).toBeNull();
  });

  test("published as Premium: locked for a free account, saved quotes stay visible, open for Premium", async () => {
    const storage = memoryStorage({
      [bookQuoteSavedStorageKey]: { schemaVersion: 1, items: [{ id: "saved-1", book: "suy-tuong", dateKey: "2026-11-26", savedAt: "2026-11-26T00:00:00Z", ref: "II.1", quote: "Câu đã lưu" }] }
    });
    const onOpenPremium = jest.fn();
    const screen = render(<BookQuoteScreen {...baseProps} loadQuote={loader(fresh())} storage={storage} featureAccessService={premiumBookQuote()} onOpenPremium={onOpenPremium} />);
    await waitFor(() => expect(screen.getByTestId("premium-gate-book_quote")).toBeTruthy());
    expect(screen.queryByTestId("book-quote-text")).toBeNull();
    await waitFor(() => expect(screen.getByText("Câu đã lưu")).toBeTruthy());
    fireEvent.press(screen.getByTestId("premium-gate-open"));
    expect(onOpenPremium).toHaveBeenCalledTimes(1);

    const premiumService = premiumBookQuote();
    const premium = render(<BookQuoteScreen {...baseProps} loadQuote={loader(fresh())} isPremium featureAccessService={premiumService} />);
    await waitFor(() => expect(premiumService.get().version).toBe(2));
    await waitFor(() => expect(premium.getByTestId("book-quote-text")).toBeTruthy());
    expect(premium.queryByTestId("premium-gate-book_quote")).toBeNull();
  });
});
