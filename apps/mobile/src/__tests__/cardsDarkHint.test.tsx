import React from "react";
import { act, fireEvent, render, waitFor } from "@testing-library/react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { CardsDarkHint, deviceCardsDarkHintKey } from "../features/tarot/CardsDarkHint";
import { ThemeProvider } from "../themeContext";

jest.mock("@react-native-async-storage/async-storage", () => require("@react-native-async-storage/async-storage/jest/async-storage-mock"));

describe("cards-on-dark hint", () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it("stays hidden in the Dark appearance", async () => {
    const view = render(<ThemeProvider initialPreference="dark"><CardsDarkHint language="en" /></ThemeProvider>);
    await act(async () => { await Promise.resolve(); });
    expect(view.queryByTestId("cards-dark-hint")).toBeNull();
  });

  it("shows once in Light and is remembered after Got it", async () => {
    const view = render(<ThemeProvider initialPreference="light"><CardsDarkHint language="vi" /></ThemeProvider>);
    await waitFor(() => expect(view.getByTestId("cards-dark-hint")).toBeTruthy());
    expect(view.getByText("Lá bài luôn hiện trên nền tối, kể cả khi bạn chọn Sáng.")).toBeTruthy();
    fireEvent.press(view.getByTestId("cards-dark-hint-ok"));
    expect(view.queryByTestId("cards-dark-hint")).toBeNull();
    await waitFor(async () => expect(await AsyncStorage.getItem(deviceCardsDarkHintKey)).toBe("done"));

    const again = render(<ThemeProvider initialPreference="light"><CardsDarkHint language="vi" /></ThemeProvider>);
    await act(async () => { await Promise.resolve(); });
    expect(again.queryByTestId("cards-dark-hint")).toBeNull();
  });
});
