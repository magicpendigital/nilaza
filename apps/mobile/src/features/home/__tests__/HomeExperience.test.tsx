import React from "react";
import { Image, StyleSheet, Text } from "react-native";
import { act, fireEvent, render } from "@testing-library/react-native";
import { HomeExperience, SIGN_STRIP_HEIGHT, homeGoalSuggestion, homeSubtitle, homeTopicSuggestion, signFocusY, signStripOffset } from "../HomeExperience";
import { VERTICAL_FRAME } from "../../../a2ui/cardSpec";

// The book quote card loads through bookQuoteService, which caches in device storage.
jest.mock("@react-native-async-storage/async-storage", () => require("@react-native-async-storage/async-storage/jest/async-storage-mock"));

const baseProps = {
  language: "vi" as const, greeting: "Chào An", now: new Date("2024-01-25T12:00:00Z"), revealed: false, streak: 0,
  onReveal: jest.fn(), onAsk: jest.fn(), onAstrology: jest.fn(), onGoalSuggestion: jest.fn(), onJournal: jest.fn(), onNotifications: jest.fn(), onWritePrompt: jest.fn(),
  zodiac: { hasBirthDate: false, sign: "", line: "" }, unread: 0, reflection: <Text>Same daily card</Text>, cardBack: { uri: "test-card-back" }
};

beforeEach(() => jest.clearAllMocks());

it("opens the exact latest entry while the Journal link opens the list", () => {
  const onOpenRecent = jest.fn(), onJournal = jest.fn();
  const screen = render(<HomeExperience {...baseProps} onJournal={onJournal} onOpenRecent={onOpenRecent}
    latest={{ id: "saved-reading-2", title: "Bài đọc đã lưu", meta: "Trải 3 lá · hôm qua · đã lưu", thumbs: [{ uri: "a" }, { uri: "b" }, { uri: "c" }] }} />);
  expect(screen.getByText("Trải 3 lá · hôm qua · đã lưu")).toBeTruthy();
  fireEvent.press(screen.getByText("Bài đọc đã lưu"));
  expect(onOpenRecent).toHaveBeenCalledWith("saved-reading-2");
  expect(onJournal).not.toHaveBeenCalled();
  fireEvent.press(screen.getByText("Mở Nhật ký"));
  expect(onJournal).toHaveBeenCalledTimes(1);
});

it("reveals only after tapping the card and shows the actions after reveal", () => {
  const onReveal = jest.fn();
  const props = { ...baseProps, onReveal, reflectionActions: <Text>Card actions</Text> };
  const screen = render(<HomeExperience {...props} />);
  fireEvent.press(screen.getByLabelText("Lật lá hôm nay"));
  expect(onReveal).not.toHaveBeenCalled();
  expect(screen.queryByText("Same daily card")).toBeNull();
  expect(screen.queryByText("Card actions")).toBeNull();
  fireEvent.press(screen.getByLabelText("Chạm để mở lá bài hôm nay"));
  expect(onReveal).toHaveBeenCalledTimes(1);
  expect(screen.getByText("Same daily card")).toBeTruthy();
  expect(screen.getByText("Card actions")).toBeTruthy();
  fireEvent.press(screen.getAllByLabelText("Đóng")[0]);
  screen.rerender(<HomeExperience {...props} revealed />);
  fireEvent.press(screen.getByLabelText("Xem lại lá hôm nay"));
  expect(onReveal).toHaveBeenCalledTimes(1);
  expect(screen.getByText("Same daily card")).toBeTruthy();
});

it("passes typed and suggested questions to Oracle without sending them", () => {
  const onAsk = jest.fn();
  const screen = render(<HomeExperience {...baseProps} onAsk={onAsk} primaryGoal="love" />);
  fireEvent.changeText(screen.getByLabelText("Hỏi Nilaza"), "  Mình nên làm gì tiếp?  ");
  fireEvent.press(screen.getByLabelText("Mở trò chuyện với câu hỏi này"));
  expect(onAsk).toHaveBeenLastCalledWith("Mình nên làm gì tiếp?");
  fireEvent.press(screen.getByText("Có nên nhắn lại không?"));
  expect(onAsk).toHaveBeenLastCalledWith("Có nên nhắn lại không?");
});

it("personalizes the suggestion by the first goal and shows sky and streak", () => {
  const onGoalSuggestion = jest.fn(), onAstrology = jest.fn();
  const screen = render(<HomeExperience {...baseProps} primaryGoal="love" streak={3} onGoalSuggestion={onGoalSuggestion} onAstrology={onAstrology}
    zodiac={{ hasBirthDate: true, sign: "Song Ngư", line: "Một lời nhắn nhẹ." }} />);
  fireEvent.press(screen.getByLabelText("Trải bài tình yêu. Một câu hỏi về mối quan hệ"));
  expect(onGoalSuggestion).toHaveBeenCalledWith("love");
  // The sky tile names the Moon's sign and how lit it is; it opens "Bầu trời hôm nay".
  expect(screen.getByText(/^Trăng ở /)).toBeTruthy();
  expect(screen.getByText(/% sáng$/)).toBeTruthy();
  expect(screen.getByText("Song Ngư · hôm nay")).toBeTruthy();
  expect(screen.getByLabelText("Chuỗi 3 ngày")).toBeTruthy();
  fireEvent.press(screen.getByText("Một lời nhắn nhẹ."));
  expect(onAstrology).toHaveBeenCalledTimes(1);
});

it("opens today's sky from the sky tile", () => {
  const onSky = jest.fn(), onAstrology = jest.fn();
  const screen = render(<HomeExperience {...baseProps} onSky={onSky} onAstrology={onAstrology} />);
  fireEvent.press(screen.getByText("Xem bầu trời →"));
  expect(onSky).toHaveBeenCalledTimes(1);
  expect(onAstrology).not.toHaveBeenCalled();
});

it("falls back to a self reading for goals without their own suggestion", () => {
  expect(homeGoalSuggestion("healing", "vi").topic).toBe("self");
  expect(homeGoalSuggestion(undefined, "en").title).toBe("A reading about you");
  expect(homeGoalSuggestion("career", "en").topic).toBe("career");
});

it("changes topic locally and routes the rail cards to tarot, Oracle prefill and a journal prompt", () => {
  const onGoalSuggestion = jest.fn(), onAsk = jest.fn(), onWritePrompt = jest.fn();
  const screen = render(<HomeExperience {...baseProps} primaryGoal="love" onGoalSuggestion={onGoalSuggestion} onAsk={onAsk} onWritePrompt={onWritePrompt} />);
  expect(screen.getByText("Dành cho bạn · Tình cảm")).toBeTruthy();
  fireEvent.press(screen.getByLabelText("Hỏi về một người. Kể Nilaza nghe về người ấy"));
  expect(onAsk).toHaveBeenLastCalledWith("Mình đang nghĩ về một người và muốn hiểu rõ cảm xúc của mình.");
  fireEvent.press(screen.getByText("Viết về một mối quan hệ"));
  expect(onWritePrompt).toHaveBeenLastCalledWith("Viết về một mối quan hệ");
  fireEvent.press(screen.getByText("Đổi chủ đề"));
  expect(screen.getByText("Dành cho bạn · Công việc")).toBeTruthy();
  fireEvent.press(screen.getByLabelText("Trải bài sự nghiệp. Một câu hỏi về công việc"));
  expect(onGoalSuggestion).toHaveBeenLastCalledWith("career");
  fireEvent.press(screen.getByText("Đổi chủ đề"));
  expect(screen.getByText("Dành cho bạn · Bản thân")).toBeTruthy();
  fireEvent.press(screen.getByText("Đổi chủ đề"));
  expect(screen.getByText("Dành cho bạn · Tình cảm")).toBeTruthy();
});

it("matches the subtitle to the time of day", () => {
  expect(homeSubtitle(new Date(2026, 9, 30, 7, 0), "vi")).toBe("Một phút cho riêng mình trước khi bắt đầu ngày.");
  expect(homeSubtitle(new Date(2026, 9, 30, 13, 0), "vi")).toBe("Dừng lại một chút giữa ngày.");
  expect(homeSubtitle(new Date(2026, 9, 30, 22, 0), "vi")).toBe("Ba phút cho riêng mình trước khi ngủ.");
});

it("shows one next step card that runs its action (analysis HO-05)", () => {
  const onPress = jest.fn();
  const screen = render(<HomeExperience {...baseProps} revealed nextStep={{ title: "Viết vài dòng", body: "Một hai câu là đủ.", cta: "Viết ngay", onPress }} />);
  expect(screen.getByText("Bước tiếp theo")).toBeTruthy();
  fireEvent.press(screen.getByRole("button", { name: "Viết vài dòng. Một hai câu là đủ." }));
  expect(onPress).toHaveBeenCalledTimes(1);
  screen.rerender(<HomeExperience {...baseProps} revealed />);
  expect(screen.queryByText("Bước tiếp theo")).toBeNull();
});

const serverLine = (overrides: Record<string, unknown> = {}) => ({
  dateKey: "2026-11-29", book: "dao-duc-kinh", personaId: "book-harmony-guide",
  bookTitle: { vi: "Đạo Đức Kinh", en: "Tao Te Ching" },
  source: { original: "Đạo Đức Kinh", englishBase: "James Legge 1891 (public domain)", vietnamese: "Nilaza dịch từ nguyên văn" },
  item: {
    id: "ddk-009", ref: { vi: "Chương 9", en: "Chapter 9" },
    quote: { vi: "Cầm cho đầy mãi, chẳng bằng dừng đúng lúc; mài cho nhọn mãi, không giữ được lâu. … Công thành thì thân lui, ấy là đạo của trời.", en: "To keep filling a vessel to the brim is not as good as to stop in time. … When the work is done, to withdraw is the way of heaven." },
    gloss: { vi: "Lời bình.", en: "Commentary." }, question: { vi: "Câu hỏi?", en: "Question?" }
  },
  ...overrides
});
// 2026-11-29 10:00 in Vietnam.
const homeNow = () => Date.parse("2026-11-29T03:00:00.000Z");

it("shows today's book quote card with the first whole sentence, the source and one action; the whole card opens it", async () => {
  const onPress = jest.fn();
  const load = jest.fn(async () => ({ status: "fresh" as const, quote: serverLine() as any }));
  const screen = render(<HomeExperience {...baseProps} bookQuote={{ onPress, load, now: homeNow }} />);
  expect(await screen.findByTestId("home-book-quote")).toBeTruthy();
  expect(screen.getByText("Lời người xưa")).toBeTruthy();
  expect(screen.getByTestId("home-book-quote-text").props.children).toBe("“Cầm cho đầy mãi, chẳng bằng dừng đúng lúc; mài cho nhọn mãi, không giữ được lâu.”");
  expect(screen.getByText("Lão Tử · Đạo Đức Kinh · Chương 9")).toBeTruthy();
  expect(screen.getByText("Đọc lời bình")).toBeTruthy();
  fireEvent.press(screen.getByLabelText("Lời người xưa. Cầm cho đầy mãi, chẳng bằng dừng đúng lúc; mài cho nhọn mãi, không giữ được lâu. Lão Tử · Đạo Đức Kinh · Chương 9. Đọc lời bình"));
  expect(onPress).toHaveBeenCalledTimes(1);
  expect(render(<HomeExperience {...baseProps} />).queryByTestId("home-book-quote")).toBeNull();
});

it("Home without a line: one quiet line and no button when offline or on an error; nothing while loading or when empty", async () => {
  const quiet = "Lời người xưa · câu hôm nay sẽ hiện khi bạn có mạng.";
  for (const reason of ["offline", "error"] as const) {
    const screen = render(<HomeExperience {...baseProps} bookQuote={{ onPress: jest.fn(), load: async () => ({ status: "unavailable", reason }), now: homeNow }} />);
    expect(await screen.findByText(quiet)).toBeTruthy();
    expect(screen.queryByTestId("home-book-quote")).toBeNull();
    expect(screen.queryByRole("button", { name: /Lời người xưa/ })).toBeNull();
    screen.unmount();
  }
  // Yesterday's cached line is never shown: quiet line instead.
  const stale = render(<HomeExperience {...baseProps} bookQuote={{ onPress: jest.fn(), load: async () => ({ status: "cached", quote: serverLine({ dateKey: "2026-11-28" }) as any }), now: homeNow }} />);
  expect(await stale.findByText(quiet)).toBeTruthy();
  stale.unmount();
  const empty = render(<HomeExperience {...baseProps} bookQuote={{ onPress: jest.fn(), load: async () => ({ status: "unavailable", reason: "empty" }), now: homeNow }} />);
  await act(async () => { await Promise.resolve(); });
  expect(empty.queryByTestId("home-book-quote")).toBeNull();
  expect(empty.queryByText(quiet)).toBeNull();
  empty.unmount();
  const loading = render(<HomeExperience {...baseProps} bookQuote={{ onPress: jest.fn(), load: () => new Promise(() => undefined), now: homeNow }} />);
  expect(loading.queryByTestId("home-book-quote")).toBeNull();
  expect(loading.queryByText(quiet)).toBeNull();
  expect(loading.queryByText(/Đang lấy/)).toBeNull();
});

it("every Home card has a target and a visible action label", () => {
  const onAstrology = jest.fn(), onWritePrompt = jest.fn();
  const screen = render(<HomeExperience {...baseProps} onAstrology={onAstrology} onWritePrompt={onWritePrompt} primaryGoal="love" />);
  fireEvent.press(screen.getByLabelText("Bầu trời của bạn. Thêm ngày sinh để nhận lời nhắn theo cung mỗi ngày. Xem bầu trời của bạn"));
  expect(onAstrology).toHaveBeenCalledTimes(1);
  // The arrow follows a no-break space so it never wraps alone (boards flex0-Rail).
  expect(screen.getByText("Trải bài\u00a0→")).toBeTruthy();
  expect(screen.getByText("Hỏi Nilaza\u00a0→")).toBeTruthy();
  expect(screen.getByText("Viết vào nhật ký\u00a0→")).toBeTruthy();
  fireEvent.press(screen.getByLabelText("Viết về một mối quan hệ. Viết vào nhật ký"));
  expect(onWritePrompt).toHaveBeenCalledWith("Viết về một mối quan hệ");
});

it("shows the whole picture on the tarot rail card: the 144 x 96 frame of the vertical flexible card, contain (boards flex0-Rail, Owner 17/12/2026)", () => {
  const screen = render(<HomeExperience {...baseProps} primaryGoal="love" />);
  const frames = screen.UNSAFE_getAllByType(Image).filter(image => image.props.resizeMode === "contain" && StyleSheet.flatten(image.props.style)?.height === VERTICAL_FRAME.height);
  // Only the tarot card has a picture now; the ask and journal cards are compact cards with a small icon.
  expect(frames).toHaveLength(1);
  const style = StyleSheet.flatten(frames[0].props.style);
  // A fixed number frame, never aspectRatio on a percent width (that rendered about 600 high on the phone, 13/12/2026).
  expect(style.aspectRatio).toBeUndefined();
  expect(style.width).toBe(VERTICAL_FRAME.width);
});

it("lays the \"Dành cho bạn\" cards in one FlexRail: a vertical tarot card then the compact pair, all with today's spoken labels", () => {
  const onGoalSuggestion = jest.fn(), onAsk = jest.fn(), onWritePrompt = jest.fn();
  const screen = render(<HomeExperience {...baseProps} primaryGoal="self" onGoalSuggestion={onGoalSuggestion} onAsk={onAsk} onWritePrompt={onWritePrompt} />);
  expect(screen.getByTestId("home-for-you-rail")).toBeTruthy();
  expect(screen.getByLabelText("Dành cho bạn · Bản thân")).toBeTruthy();
  const goal = homeTopicSuggestion("self", "vi");
  fireEvent.press(screen.getByLabelText(`${goal.title}. ${goal.detail}`));
  expect(onGoalSuggestion).toHaveBeenCalledWith("self");
  fireEvent.press(screen.getByLabelText(`${goal.person.title}. ${goal.person.detail}`));
  expect(onAsk).toHaveBeenCalledWith(goal.person.prefill);
  // The compact card keeps only the title and the button: the detail line is read aloud, not shown.
  expect(screen.queryByText(goal.person.detail)).toBeNull();
  fireEvent.press(screen.getByLabelText(`${goal.journalPrompt}. Viết vào nhật ký`));
  expect(onWritePrompt).toHaveBeenCalledWith(goal.journalPrompt);
});

it("slides each zodiac picture inside the 70-high strip so the subject shows, not the middle of the scene (Owner 13/12/2026, Ma Kết lost its head)", () => {
  const signs = ["aries", "taurus", "gemini", "cancer", "leo", "virgo", "libra", "scorpio", "sagittarius", "capricorn", "aquarius", "pisces"];
  for (const sign of signs) expect(signFocusY[sign]).toBeGreaterThanOrEqual(0), expect(signFocusY[sign]).toBeLessThanOrEqual(1);
  expect(Object.keys(signFocusY).sort()).toEqual([...signs].sort());
  // Width 165: the full picture is 247.5 high; the horns and head of Ma Kết sit near the top, so the strip moves up by about 18% of the spare height.
  expect(signStripOffset(165, "capricorn")).toBeCloseTo(-(165 * 1.5 - SIGN_STRIP_HEIGHT) * 0.18, 5);
  expect(signStripOffset(165, "cancer")).toBeCloseTo(-(165 * 1.5 - SIGN_STRIP_HEIGHT), 5);
  expect(signStripOffset(165, undefined)).toBeCloseTo(-(165 * 1.5 - SIGN_STRIP_HEIGHT) * 0.4, 5);
});

it("frames the sign tile picture in a 70-high strip and highlights the book quote card with the gold border token", async () => {
  const load = jest.fn(async () => ({ status: "fresh" as const, quote: serverLine() as any }));
  const screen = render(<HomeExperience {...baseProps} zodiac={{ hasBirthDate: true, sign: "Ma Kết", signId: "capricorn", line: "Một dòng." }} bookQuote={{ onPress: jest.fn(), load, now: homeNow }} />);
  const quote = await screen.findByTestId("home-book-quote");
  expect(StyleSheet.flatten(quote.props.style).borderColor).toBe("rgba(201, 164, 92, 0.38)");
  const strip = screen.UNSAFE_getAllByType(Image).find(image => image.props.resizeMode === "cover" && StyleSheet.flatten(image.props.style)?.height === SIGN_STRIP_HEIGHT);
  expect(strip).toBeTruthy();
});
