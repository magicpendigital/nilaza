import React from "react";
import { fireEvent, render } from "@testing-library/react-native";
import { GuestWhoReadsScreen } from "../GuestWhoReadsScreen";
import { guestWhoReadsCopy } from "../guestWhoReadsCopy";

const sections = ["can", "ai", "draw", "where", "delete", "help"];

test.each(["vi", "en"] as const)("%s renders every approved line and the create-account button", (language) => {
  const onCreateAccount = jest.fn();
  const screen = render(<GuestWhoReadsScreen language={language} onCreateAccount={onCreateAccount} />);
  expect(screen.getByTestId("guest-who-reads-screen")).toBeTruthy();
  for (const name of sections) expect(screen.getByTestId(`guest-who-reads-section-${name}`)).toBeTruthy();
  const table = guestWhoReadsCopy[language];
  for (const [key, text] of Object.entries(table)) {
    if (key === "c4.title") continue; // the title is the top-bar label, not part of the page body
    for (const paragraph of text.split("\n\n")) expect(screen.getAllByText(paragraph).length).toBeGreaterThan(0);
  }
  fireEvent.press(screen.getByTestId("guest-who-reads-create-account"));
  expect(onCreateAccount).toHaveBeenCalledTimes(1);
});

test("the only button is create account; headings are real headers; no buy or countdown", () => {
  const screen = render(<GuestWhoReadsScreen language="vi" onCreateAccount={() => undefined} />);
  expect(screen.getAllByRole("button")).toHaveLength(1);
  expect(screen.getAllByRole("header").length).toBeGreaterThanOrEqual(7);
  expect(screen.queryByText(/₫|VND|Mua|giảm giá|còn lại|Premium/i)).toBeNull();
  expect(screen.getByText("Nếu bạn hoặc ai đó đang gặp nguy hiểm ngay lúc này, hãy gọi 115.")).toBeTruthy();
});
