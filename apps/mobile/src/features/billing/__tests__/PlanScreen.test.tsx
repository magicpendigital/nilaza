import React from "react";
import { readFileSync } from "fs";
import { join } from "path";
import { fireEvent, render } from "@testing-library/react-native";
import { PlanScreen } from "../PlanScreen";
import { buildPlanScreenModel, planScreenModelLines } from "../planScreenCopy";
import type { PlanScreenState } from "../planScreenState";

const start = new Date(2026, 11, 14, 21, 30);
const end = new Date(2026, 11, 15, 21, 30);
const states: PlanScreenState[] = [
  { id: "closedTest" },
  { id: "trial", trialStartsAt: start, trialEndsAt: end, trialHours: 24 },
  { id: "afterTrial", trialEndsAt: end },
  { id: "free" },
  { id: "guest" },
];

test.each(states.flatMap((state) => (["vi", "en"] as const).map((language) => [state.id, language, state] as const)))(
  "%s (%s) renders every approved line",
  (_id, language, state) => {
    const screen = render(<PlanScreen state={state} language={language} onCreateAccount={jest.fn()} onSignIn={jest.fn()} />);
    for (const line of planScreenModelLines(buildPlanScreenModel(state, language))) {
      expect(screen.getAllByText(line.text).length).toBeGreaterThan(0);
    }
  }
);

test("the closed test shows the three Premium items with «Sắp ra mắt» and no price or buy button", () => {
  const screen = render(<PlanScreen state={{ id: "closedTest" }} language="vi" />);
  expect(screen.getByTestId("plan-screen-closedTest")).toBeTruthy();
  expect(screen.getByText("Giai đoạn thử nghiệm kín")).toBeTruthy();
  expect(screen.getAllByText("Sắp ra mắt")).toHaveLength(3);
  expect(screen.getByText("1 lần đọc bằng AI mỗi ngày, thêm 2 lần thử lại nếu gặp lỗi.")).toBeTruthy();
  expect(screen.getByText("Tối đa 5 tin nhắn mỗi ngày.")).toBeTruthy();
  expect(screen.queryAllByRole("button")).toHaveLength(0);
  expect(screen.queryByText(/₫|VND|Đăng ký|Mua|giảm giá|còn lại/i)).toBeNull();
});

test("the header can be left to the screen's top bar", () => {
  const screen = render(<PlanScreen state={{ id: "free" }} language="vi" showHeader={false} />);
  expect(screen.queryByText("Gói của bạn")).toBeNull();
  expect(screen.getByText("Bạn đang dùng gói Free")).toBeTruthy();
});

test("the trial shows its start and end times, never a countdown", () => {
  const screen = render(<PlanScreen state={{ id: "trial", trialStartsAt: start, trialEndsAt: end, trialHours: 24 }} language="vi" />);
  expect(screen.getByText("Dùng thử Premium 24 giờ")).toBeTruthy();
  expect(screen.getByText("21:30 14/12")).toBeTruthy();
  expect(screen.getByText("21:30 15/12")).toBeTruthy();
  expect(screen.getByText("Sau khi bản dùng thử kết thúc, Nhật ký của bạn, kể cả các bài đọc Premium đã lưu, vẫn được giữ.")).toBeTruthy();
  expect(screen.queryByText(/Sổ ghi nhớ và Nhật ký/)).toBeNull();
});

test("a guest gets the two account buttons wired to the existing handlers", () => {
  const onCreateAccount = jest.fn();
  const onSignIn = jest.fn();
  const screen = render(<PlanScreen state={{ id: "guest" }} language="en" onCreateAccount={onCreateAccount} onSignIn={onSignIn} />);
  fireEvent.press(screen.getByText("Create account"));
  fireEvent.press(screen.getByText("Sign in"));
  expect(onCreateAccount).toHaveBeenCalledTimes(1);
  expect(onSignIn).toHaveBeenCalledTimes(1);
  expect(screen.queryByText("Premium is not on sale yet")).toBeNull();
});

test("the screen keeps text unclipped and colours in theme tokens", () => {
  const source = readFileSync(join(__dirname, "..", "PlanScreen.tsx"), "utf8");
  expect(source).not.toMatch(/numberOfLines|#[0-9a-f]{3,8}\b/i);
  expect(source).not.toMatch(/[{,]\s*(height|maxHeight):\s*\d/);
  expect(source).not.toMatch(/tone="bad"|colors\.rose|errorText/);
});
