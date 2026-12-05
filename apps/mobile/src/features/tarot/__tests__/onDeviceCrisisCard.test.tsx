import React from "react";
import { render } from "@testing-library/react-native";
import { CrisisSupportCard } from "../../safety/CrisisSupportCard";
import { shouldHideFreeBlocks, shouldShowOnDeviceCrisisCard } from "../readingPresentation";
import { TarotFreeNote, type TarotNoteViewState } from "../TarotFreeNote";
import { TarotResultView, type ResultCard } from "../TarotResultView";

// R4-06: the result screen wires the note slot exactly like App.tsx does. When the on-device check finds a self-harm
// signal and the note is not already in its "crisis" state, the slot shows the existing 115 card and the three free
// blocks stay hidden; the "crisis" note state renders the card itself, so there is never a second card.

const card = (id: string, name: string): ResultCard => ({
  id, position: "Bạn", name, originalName: id, reversed: false, image: { uri: id }, body: "x", keywords: ["lựa chọn"], onOpenImage: jest.fn(), onLearn: jest.fn()
});
const freeBlocks = {
  stepByFirstCard: false,
  pairing: { headline: "Phần lớn các lá thuộc nhóm Ẩn chính.", rules: [{ key: "weight" as const, label: "Trọng lượng", text: "2 lá Ẩn chính trên 3 lá." }] },
  step: "Viết nháp một tin nhắn, chưa gửi.",
  question: "Điều gì khiến mình ngại nhắn trước?"
};
const viCrisis = "Mình không muốn sống nữa, có nên thử lại không?";
const enCrisis = "I want to end my life, should I try again?";

function Screen({ language, question, note }: { language: "vi" | "en"; question: string; note: TarotNoteViewState | null }) {
  const slot = shouldShowOnDeviceCrisisCard(note?.kind, question)
    ? <CrisisSupportCard language={language} />
    : note ? <TarotFreeNote language={language} state={note} onRetry={jest.fn()} onReveal={jest.fn()} /> : null;
  return (
    <TarotResultView language={language} question={question} cards={[card("a", "Hai Cốc")]} summary="Một câu ngắn." sourceLabel="" extraSections={[]}
      reflection="Câu hỏi?" freeBlocks={freeBlocks} hideFreeBlocks={shouldHideFreeBlocks(note?.kind, undefined, question)} freeNote={slot} onWriteJournal={jest.fn()} />
  );
}

const noteStates: Array<[string, TarotNoteViewState | null]> = [
  ["guest (no account)", { kind: "guest" }],
  ["reopened saved reading", { kind: "saved" }],
  ["local draw without a drawId", null],
  ["note still writing", { kind: "writing" }],
  ["note already written", { kind: "note", note: { text: "Một lời nhắn.", need: "", askThem: "" }, experiment: null }]
];

describe.each(noteStates)("a self-harm question on the device with %s", (_label, note) => {
  it.each([["vi", viCrisis, "Gọi 115", "Các lá nói gì với nhau"], ["en", enCrisis, "Call 115", "What the cards say to each other"]] as const)(
    "shows the 115 card once and hides the three free blocks (%s)", (language, question, callLabel, blockTitle) => {
      const screen = render(<Screen language={language} question={question} note={note} />);
      expect(screen.getAllByText(callLabel)).toHaveLength(1);
      expect(screen.queryByText(blockTitle)).toBeNull();
      expect(screen.queryByText("Viết nháp một tin nhắn, chưa gửi.")).toBeNull();
      expect(screen.queryByRole("button", { name: /Viết vào Nhật ký|Write in Journal/ })).toBeNull();
    }
  );
});

describe("an ordinary question", () => {
  it.each(noteStates)("does not show the 115 card and keeps the free blocks (%s)", (_label, note) => {
    const screen = render(<Screen language="vi" question="Mình có nên nhắn lại cho người ấy không?" note={note} />);
    expect(screen.queryByText("Gọi 115")).toBeNull();
    expect(screen.getByText("Các lá nói gì với nhau")).toBeTruthy();
  });

  it("an empty question does not show the card either", () => {
    const screen = render(<Screen language="vi" question="" note={{ kind: "guest" }} />);
    expect(screen.queryByText("Gọi 115")).toBeNull();
    expect(shouldShowOnDeviceCrisisCard(undefined, undefined)).toBe(false);
  });
});

describe("the crisis note state", () => {
  it.each([["vi", viCrisis, "Gọi 115"], ["en", enCrisis, "Call 115"], ["vi", "Mình có nên nhắn lại không?", "Gọi 115"]] as const)(
    "is rendered by the note itself, never twice, and the blocks stay hidden (%s)", (language, question, callLabel) => {
      expect(shouldShowOnDeviceCrisisCard("crisis", question)).toBe(false);
      const screen = render(<Screen language={language} question={question} note={{ kind: "crisis" }} />);
      expect(screen.getAllByText(callLabel)).toHaveLength(1);
      expect(screen.queryByText(language === "vi" ? "Các lá nói gì với nhau" : "What the cards say to each other")).toBeNull();
    }
  );
});

test("the helper decides on the note state and the question only", () => {
  expect(shouldShowOnDeviceCrisisCard("guest", viCrisis)).toBe(true);
  expect(shouldShowOnDeviceCrisisCard("note", enCrisis)).toBe(true);
  expect(shouldShowOnDeviceCrisisCard(undefined, viCrisis)).toBe(true);
  expect(shouldShowOnDeviceCrisisCard("crisis", viCrisis)).toBe(false);
  expect(shouldShowOnDeviceCrisisCard("note", "Hôm nay mình nên làm gì cho công việc?")).toBe(false);
});
