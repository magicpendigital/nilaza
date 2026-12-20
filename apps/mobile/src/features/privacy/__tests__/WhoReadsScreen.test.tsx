import React from "react";
import { readFileSync } from "fs";
import { join } from "path";
import { fireEvent, render, within } from "@testing-library/react-native";
import { WhoReadsScreen } from "../WhoReadsScreen";
import { buildWhoReadsModel, whoReadsModelLines } from "../whoReadsCopy";

const SUPPORT = "SUPPORT_ADDRESS_FOR_TEST";
const sections = ["seen", "team", "ai", "sent", "retain", "notebook", "council", "where", "keep", "delete", "help"];

test.each((["vi", "en"] as const).flatMap((language) => [[language, SUPPORT], [language, undefined]] as const))(
  "%s (email %s) renders every approved line",
  (language, supportEmail) => {
    const screen = render(<WhoReadsScreen language={language} supportEmail={supportEmail} />);
    expect(screen.getByTestId("who-reads-screen")).toBeTruthy();
    for (const name of sections) expect(screen.getByTestId(`who-reads-section-${name}`)).toBeTruthy();
    const model = buildWhoReadsModel(language, { supportEmail });
    for (const line of [model.title, ...whoReadsModelLines(model)]) {
      // A line may hold paragraphs separated by a blank line; each is its own Text.
      for (const paragraph of line.text.split("\n\n")) expect(screen.getAllByText(paragraph).length).toBeGreaterThan(0);
    }
    expect(screen.getByText(language === "vi" ? "Nếu bạn hoặc ai đó đang gặp nguy hiểm ngay lúc này, hãy gọi 115." : "If you or someone else is in danger right now, call 115.")).toBeTruthy();
  }
);

test("chips are readable words with matching accessibility labels", () => {
  const screen = render(<WhoReadsScreen language="vi" />);
  // team, retain, backup row, delete backup = 4 pending; notebook section + notebook row = 2 soon.
  expect(screen.getAllByText("Chờ xác nhận")).toHaveLength(4);
  expect(screen.getAllByLabelText("Chờ xác nhận")).toHaveLength(4);
  expect(screen.getAllByText("Sắp ra mắt")).toHaveLength(2);
  expect(screen.getAllByLabelText("Sắp ra mắt")).toHaveLength(2);
  expect(screen.getAllByLabelText("Máy này và máy chủ")).toHaveLength(3);
  expect(screen.getAllByLabelText("Máy này")).toHaveLength(2);
  expect(screen.getAllByLabelText("Máy chủ")).toHaveLength(1);
  expect(screen.getAllByRole("header").length).toBeGreaterThanOrEqual(12);
});

test("without a support email the deletion note points to the in-app delete row and has no support sentence or button", () => {
  const screen = render(<WhoReadsScreen language="vi" showHeader={false} />);
  expect(screen.queryByText("Ai đọc được chuyện bạn kể")).toBeNull();
  expect(screen.getByText("Ai đọc được chuyện bạn kể?")).toBeTruthy();
  expect(screen.getByText(/^Khi đã đăng nhập, bạn xóa được tài khoản ngay trong ứng dụng: vào Tôi → Tài khoản → «Xóa tài khoản»\..*Chiêm tinh bằng AI\.$/)).toBeTruthy();
  expect(screen.queryByText(/liên hệ|gửi email/)).toBeNull();
  expect(screen.queryAllByRole("button")).toHaveLength(0);
});

test("with a support email the address is shown and there is no extra button", () => {
  const screen = render(<WhoReadsScreen language="en" supportEmail={SUPPORT} />);
  expect(screen.getByText(new RegExp(`please email ${SUPPORT} from the address you sign in with`))).toBeTruthy();
  expect(screen.queryAllByRole("button")).toHaveLength(0);
});

test("no buy button, countdown or promotion", () => {
  const screen = render(<WhoReadsScreen language="vi" />);
  expect(screen.queryByText(/₫|VND|Mua|giảm giá|còn lại|Premium/i)).toBeNull();
  const en = render(<WhoReadsScreen language="en" />);
  expect(en.queryByText(/\bbuy\b|discount|subscribe|Premium|left\b/i)).toBeNull();
});

test("the screen keeps text unclipped and colours in theme tokens", () => {
  const source = readFileSync(join(__dirname, "..", "WhoReadsScreen.tsx"), "utf8");
  expect(source).not.toMatch(/numberOfLines|#[0-9a-f]{3,8}\b|rgba?\(/i);
  expect(source).not.toMatch(/[{,]\s*(height|maxHeight):\s*\d/);
});
