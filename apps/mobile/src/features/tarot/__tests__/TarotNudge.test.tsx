import React, { useState } from "react";
import { act, fireEvent, render } from "@testing-library/react-native";
import { NUDGE_DELAY_MS, TarotAskStep, UNDO_VISIBLE_MS } from "../TarotAskStep";
import { nearerTarotQuestion } from "../askHelpers";
import { oracleSafetySignal } from "../../../../../../packages/ai-contracts/oracle-safety.mjs";

// TG2a "Hỏi đúng nơi" (Owner 01/12/2026, board tg2a-TarotAsk): the far-span card in the Tarot ask step.

const topics = [{ id: "love" as const, label: "Tình yêu" }, { id: "career" as const, label: "Công việc" }];
const spreads = [{ id: "daily-one", cards: 1, title: "1 lá", detail: "Nhanh, một lời nhắn" }];
const far = "Sự nghiệp của mình 5 năm tới sẽ ra sao?";
const farPrediction = "Liệu 5 năm tới sự nghiệp của mình có thành công không?";

function Harness({ initial = "", onEvent = jest.fn(), onOpenRhythm }: { initial?: string; onEvent?: jest.Mock; onOpenRhythm?: () => void }) {
  const [question, setQuestion] = useState(initial);
  const [topic, setTopic] = useState("career");
  return (
    <TarotAskStep language="vi" question={question} onQuestionChange={setQuestion} topic={topic} topics={topics} onTopicChange={setTopic}
      examples={[]} spreads={spreads} spreadId="daily-one" onSpreadChange={jest.fn()}
      deck={{ name: "Rose Mirror", detail: "Gợi ý", cover: { uri: "cover" } }} onChangeDeck={jest.fn()}
      onOpenRhythm={onOpenRhythm} onNudgeEvent={onEvent} />
  );
}

const field = (screen: ReturnType<typeof render>) => screen.getByLabelText("Câu hỏi của bạn");
const type = (screen: ReturnType<typeof render>, text: string) => fireEvent.changeText(field(screen), text);
const wait = (ms: number) => act(() => { jest.advanceTimersByTime(ms); });

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

test("a far-span question shows the card only after typing stops, once, with no question text in the event", () => {
  const onEvent = jest.fn();
  const screen = render(<Harness onEvent={onEvent} onOpenRhythm={jest.fn()} />);
  type(screen, far);
  wait(NUDGE_DELAY_MS - 100);
  expect(screen.queryByTestId("tarot-far-span-nudge")).toBeNull();
  wait(100);
  expect(screen.getByTestId("tarot-far-span-nudge")).toBeTruthy();
  expect(screen.getByText("Một cách khác để nhìn chuyện này")).toBeTruthy();
  // Seen under the button; TalkBack hears it as the button's hint instead.
  expect(screen.getByText("Miễn phí", { includeHiddenElements: true })).toBeTruthy();
  expect(screen.getByTestId("tarot-nudge-rhythm").props.accessibilityHint).toBe("Miễn phí");
  // The question stays exactly as typed: nothing is replaced by itself.
  expect(field(screen).props.value).toBe(far);
  expect(onEvent).toHaveBeenCalledTimes(1);
  expect(onEvent).toHaveBeenCalledWith("time_span_nudge_shown", { where: "tarot_ask" });
  expect(JSON.stringify(onEvent.mock.calls)).not.toContain("5 năm");
});

test("a nearer question and 'năm sau' do not show the card", () => {
  const screen = render(<Harness />);
  type(screen, "Năm sau mình có nên đổi việc không?");
  wait(NUDGE_DELAY_MS);
  expect(screen.queryByTestId("tarot-far-span-nudge")).toBeNull();
});

test("a crisis signal never gets the card", () => {
  const crisis = "Mình không muốn sống nữa, 5 năm tới có ý nghĩa gì?";
  expect(oracleSafetySignal(crisis)).toBe("self_harm_signal");
  const screen = render(<Harness />);
  type(screen, crisis);
  wait(NUDGE_DELAY_MS);
  expect(screen.queryByTestId("tarot-far-span-nudge")).toBeNull();
});

test("far-span plus prediction shows only the far-span card; after Giữ câu của mình neither card shows", () => {
  const onEvent = jest.fn();
  const screen = render(<Harness onEvent={onEvent} />);
  type(screen, farPrediction);
  wait(NUDGE_DELAY_MS);
  expect(screen.getByTestId("tarot-far-span-nudge")).toBeTruthy();
  expect(screen.queryByText("Gợi ý cách hỏi để thấy rõ hơn")).toBeNull();
  fireEvent.press(screen.getByTestId("tarot-nudge-keep"));
  expect(screen.queryByTestId("tarot-far-span-nudge")).toBeNull();
  expect(screen.queryByText("Gợi ý cách hỏi để thấy rõ hơn")).toBeNull();
  expect(field(screen).props.value).toBe(farPrediction);
  expect(onEvent).toHaveBeenLastCalledWith("time_span_nudge_choice", { choice: "keep" });
});

test("without a Nhịp target the card has no rhythm button", () => {
  const screen = render(<Harness />);
  type(screen, far);
  wait(NUDGE_DELAY_MS);
  expect(screen.queryByTestId("tarot-nudge-rhythm")).toBeNull();
  expect(screen.getByTestId("tarot-nudge-keep")).toBeTruthy();
});

test("Xem Nhịp thời gian records the choice and opens Nhịp", () => {
  const onEvent = jest.fn();
  const onOpenRhythm = jest.fn();
  const screen = render(<Harness onEvent={onEvent} onOpenRhythm={onOpenRhythm} />);
  type(screen, far);
  wait(NUDGE_DELAY_MS);
  fireEvent.press(screen.getByTestId("tarot-nudge-rhythm"));
  expect(onOpenRhythm).toHaveBeenCalledTimes(1);
  expect(onEvent).toHaveBeenLastCalledWith("time_span_nudge_choice", { choice: "open_rhythm" });
});

test("Hỏi gần hơn puts the nearer question in the field; Hoàn tác restores the exact text and the card stays closed", () => {
  const onEvent = jest.fn();
  const screen = render(<Harness onEvent={onEvent} />);
  type(screen, far);
  wait(NUDGE_DELAY_MS);
  fireEvent.press(screen.getByTestId("tarot-nudge-nearer"));
  const nearer = nearerTarotQuestion("career", "vi");
  expect(field(screen).props.value).toBe(nearer);
  expect(screen.getByTestId("tarot-nudge-undo")).toBeTruthy();
  expect(screen.queryByTestId("tarot-far-span-nudge")).toBeNull();
  fireEvent.press(screen.getByText("Hoàn tác"));
  expect(field(screen).props.value).toBe(far);
  wait(NUDGE_DELAY_MS);
  expect(screen.queryByTestId("tarot-far-span-nudge")).toBeNull();
  expect(screen.queryByTestId("tarot-nudge-undo")).toBeNull();
  expect(onEvent.mock.calls.map((call) => call[1].choice).filter(Boolean)).toEqual(["ask_nearer", "undo"]);
});

test("the undo note leaves after 5 seconds", () => {
  const screen = render(<Harness />);
  type(screen, far);
  wait(NUDGE_DELAY_MS);
  fireEvent.press(screen.getByTestId("tarot-nudge-nearer"));
  wait(UNDO_VISIBLE_MS - 1);
  expect(screen.getByTestId("tarot-nudge-undo")).toBeTruthy();
  wait(1);
  expect(screen.queryByTestId("tarot-nudge-undo")).toBeNull();
});

test("the older prediction card's own keep button reads Giữ câu của mình", () => {
  const screen = render(<Harness />);
  type(screen, "Khi nào mình được thăng chức?");
  expect(screen.getByText("Gợi ý cách hỏi để thấy rõ hơn")).toBeTruthy();
  expect(screen.getByText("Giữ câu của mình")).toBeTruthy();
});

test("a Premium account gets the same card without the Miễn phí label or hint", () => {
  const screen = render(
    <TarotAskStep language="vi" question={far} onQuestionChange={jest.fn()} topic="career" topics={topics} onTopicChange={jest.fn()}
      examples={[]} spreads={spreads} spreadId="daily-one" onSpreadChange={jest.fn()}
      deck={{ name: "Rose Mirror", detail: "Gợi ý", cover: { uri: "cover" } }} onChangeDeck={jest.fn()} onOpenRhythm={jest.fn()} hideFreeLabels />
  );
  wait(NUDGE_DELAY_MS);
  expect(screen.getByTestId("tarot-nudge-rhythm").props.accessibilityHint).toBeUndefined();
  expect(screen.queryByText("Miễn phí", { includeHiddenElements: true })).toBeNull();
});
