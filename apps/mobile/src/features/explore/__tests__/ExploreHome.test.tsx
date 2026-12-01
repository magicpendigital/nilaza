import React from "react";
import { fireEvent, render } from "@testing-library/react-native";
import { ExploreHome } from "../ExploreHome";
import { availableBookQuoteBooks } from "../../bookQuote/content";

const baseProps = {
  language: "vi" as const, deckCount: 8, onTarot: jest.fn(), onLibrary: jest.fn(), onAstrology: jest.fn(), onNumerology: jest.fn(),
  onAllDecks: jest.fn(), decks: [], guides: [], onAllGuides: jest.fn()
};

test("the Soi chiếu group holds only live rows and opens Lời người xưa, with no book count", () => {
  const onBookQuote = jest.fn();
  const screen = render(<ExploreHome {...baseProps} onBookQuote={onBookQuote} />);
  expect(screen.getByText("Soi chiếu")).toBeTruthy();
  expect(screen.queryByText(/năm cuốn/)).toBeNull();
  fireEvent.press(screen.getByLabelText("Lời người xưa. Mỗi ngày một câu từ kho sách xưa, kèm lời bình và một câu hỏi để lặng ngẫm. Dùng cho: một câu để ngẫm · hôm nay"));
  expect(onBookQuote).toHaveBeenCalledTimes(1);
});

test("without a target the group is hidden, so there is no dead tile", () => {
  const screen = render(<ExploreHome {...baseProps} />);
  expect(screen.queryByText("Soi chiếu")).toBeNull();
  expect(screen.queryByText("Lời người xưa")).toBeNull();
});

test("App gate: the lines come from the server, so the entry shows whenever the app knows a book", () => {
  // Same expression App.tsx uses for onBookQuote. An unpublished library answers null and the screen shows its empty state.
  expect(availableBookQuoteBooks()).toEqual(["dao-duc-kinh", "suy-tuong", "kinh-phap-cu", "binh-phap-ton-tu", "kinh-dich"]);
  const onBookQuote = availableBookQuoteBooks().length > 0 ? jest.fn() : undefined;
  const screen = render(<ExploreHome {...baseProps} onBookQuote={onBookQuote} />);
  expect(screen.getByText("Soi chiếu")).toBeTruthy();
});

test("TG2a: each tool card says what it is for; Bầu trời hôm nay has no line; no 'tính ngay trên máy'", () => {
  const screen = render(<ExploreHome {...baseProps} onBookQuote={jest.fn()} onSky={jest.fn()} />);
  expect(screen.getByTestId("explore-use-for-tarot")).toBeTruthy();
  expect(screen.getByText(/một tình huống gần · vài ngày đến vài tuần/)).toBeTruthy();
  expect(screen.getByText(/tính cách · những chủ đề lớn/)).toBeTruthy();
  expect(screen.getByText(/nhịp năm, tháng · các giai đoạn đời/)).toBeTruthy();
  expect(screen.getByText(/một câu để ngẫm · hôm nay/)).toBeTruthy();
  expect(screen.getAllByText("Dùng cho:")).toHaveLength(4);
  expect(screen.queryByText(/Tính ngay trên máy/)).toBeNull();
  expect(screen.getByText("Số chủ đạo, ngày sinh và biểu đồ ngày sinh.")).toBeTruthy();
});

test("TG2a: English lines use Good for:", () => {
  const screen = render(<ExploreHome {...baseProps} language="en" />);
  expect(screen.getAllByText("Good for:")).toHaveLength(3);
  expect(screen.queryByText(/Calculated on your device/)).toBeNull();
});
