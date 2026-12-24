import React from "react";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { homeQuestion, NumberMapHomeCard } from "../NumberMapHomeCard";
import { numerologyReportStorageKey } from "../reportStore";

const now = new Date(2026, 11, 24, 9);
const stored = {
  schemaVersion: 1, numbersHash: "abc", language: "vi", promptVersion: "x", createdAt: "2026-12-22T03:00:00.000Z",
  sections: [{ id: "you", title: "Con người bạn", body: "Đoạn.", blockIds: [] }],
  questions: ["Điều gì bạn chưa dám nói?", "Hôm nay bạn muốn giữ điều gì?"]
};
const storageWith = (value: unknown) => ({ loadJson: jest.fn(async (key: string, fallback: unknown) => (key === numerologyReportStorageKey && value ? value : fallback)), saveJson: jest.fn() }) as any;
const props = () => ({ language: "vi" as const, now, birthDate: "2000-03-15", onOpen: jest.fn(), onReadReport: jest.fn(), onWrite: jest.fn() });

test("without a report: the life path number and one way in; plan words only when the report is locked", () => {
  const p = props();
  const screen = render(<NumberMapHomeCard {...p} />);
  expect(screen.getByText("BẢN ĐỒ SỐ CỦA BẠN")).toBeTruthy();
  expect(screen.queryByText(/Premium/)).toBeNull();
  fireEvent.press(screen.getByTestId("home-number-map"));
  expect(p.onOpen).toHaveBeenCalledTimes(1);
  screen.rerender(<NumberMapHomeCard {...p} locked />);
  expect(screen.getByText("Phần 1 miễn phí")).toBeTruthy();
});

test("without a birth date the card still opens the page, with no number", () => {
  const screen = render(<NumberMapHomeCard {...props()} birthDate="" />);
  expect(screen.getByTestId("home-number-map")).toBeTruthy();
  expect(screen.queryByText("2")).toBeNull();
});

test("with a report: one gentle question of the day, write it or read the report", async () => {
  const p = props();
  const screen = render(<NumberMapHomeCard {...p} storage={storageWith(stored)} />);
  await waitFor(() => expect(screen.getByText("Hôm nay bạn muốn giữ điều gì?")).toBeTruthy());
  fireEvent.press(screen.getByTestId("home-number-map-write"));
  expect(p.onWrite).toHaveBeenCalledWith("Hôm nay bạn muốn giữ điều gì?");
  fireEvent.press(screen.getByTestId("home-number-map-read"));
  expect(p.onReadReport).toHaveBeenCalledTimes(1);
});

test("reproachful questions never reach Home, and the choice changes by day", () => {
  expect(homeQuestion(["Bạn chưa dám gì?"], now)).toBeUndefined();
  const list = ["A?", "B?"];
  expect(homeQuestion(list, now)).not.toBe(homeQuestion(list, new Date(2026, 11, 25, 9)));
});
