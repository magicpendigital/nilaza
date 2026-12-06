import React from "react";
import { fireEvent, render } from "@testing-library/react-native";
import { AppearanceScreen } from "../AppearanceScreen";
import { ThemeNotice } from "../ThemeNotice";
import { appearanceOptionOrder, shareAlwaysDarkNote } from "../../../i18n";

describe("AppearanceScreen", () => {
  it("offers Light, Dark, Follow device in that order as one radio group", () => {
    expect(appearanceOptionOrder).toEqual(["light", "dark", "system"]);
    const view = render(<AppearanceScreen language="vi" value="dark" shownScheme="dark" onChange={jest.fn()} onBack={jest.fn()} />);
    expect(view.getByText("Sáng")).toBeTruthy();
    expect(view.getByText("Tối")).toBeTruthy();
    expect(view.getByText("Theo thiết bị")).toBeTruthy();
    expect(view.getByTestId("appearance-option-dark").props.accessibilityState).toEqual({ checked: true });
    expect(view.getByTestId("appearance-option-light").props.accessibilityState).toEqual({ checked: false });
  });

  it("reports a new choice once and ignores a tap on the current one", () => {
    const onChange = jest.fn();
    const view = render(<AppearanceScreen language="en" value="dark" shownScheme="dark" onChange={onChange} onBack={jest.fn()} />);
    fireEvent.press(view.getByTestId("appearance-option-dark"));
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.press(view.getByTestId("appearance-option-system"));
    expect(onChange).toHaveBeenCalledWith("system");
  });

  it("says in words what is shown now, and goes back", () => {
    const onBack = jest.fn();
    const view = render(<AppearanceScreen language="vi" value="system" shownScheme="light" onChange={jest.fn()} onBack={onBack} />);
    expect(String(view.getByTestId("appearance-status").props.children).length).toBeGreaterThan(5);
    fireEvent.press(view.getByTestId("appearance-back"));
    expect(onBack).toHaveBeenCalledTimes(1);
  });
});

describe("ThemeNotice", () => {
  it("has the two answers from the design", () => {
    const onTry = jest.fn();
    const onLater = jest.fn();
    const view = render(<ThemeNotice language="vi" onTry={onTry} onLater={onLater} />);
    expect(view.getByText("Xem thử")).toBeTruthy();
    fireEvent.press(view.getByTestId("theme-notice-try"));
    fireEvent.press(view.getByText("Để sau"));
    expect(onTry).toHaveBeenCalledTimes(1);
    expect(onLater).toHaveBeenCalledTimes(1);
  });
});

describe("share note", () => {
  it("explains in both languages that share images are always dark", () => {
    expect(shareAlwaysDarkNote(true, "vi").length).toBeGreaterThan(10);
    expect(shareAlwaysDarkNote(true, "en")).toContain("dark");
  });
});
