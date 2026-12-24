import * as Font from "expo-font";
import { fireEvent, screen } from "@testing-library/react-native";
import { View } from "react-native";
import { colors, lightColors, textStyles } from "../../theme";
import { Button, type ButtonKind, PrimaryButton, RitualButton, SecondaryButton } from "../index";
import { inTheme, styleOf, textLimits } from "../testSupport";

jest.mock("expo-font", () => ({ ...jest.requireActual("expo-font"), isLoaded: jest.fn(() => true) }));

const button = () => screen.getByRole("button");

describe.each([["dark", colors], ["light", lightColors]] as const)("Button in the %s theme", (theme, palette) => {
  it.each<[ButtonKind, Record<string, string>, string]>([
    ["primary", { backgroundColor: palette.ivory }, palette.charcoal],
    ["secondary", { borderColor: palette.accentBorder }, palette.gold],
    ["quiet", { borderColor: "transparent" }, palette.gold],
    ["danger", { borderColor: palette.errorText }, palette.errorText]
  ])("draws %s from the palette and keeps a 48 target", (kind, box, text) => {
    inTheme(theme, <Button kind={kind} label="Lưu trải bài" onPress={jest.fn()} />);
    expect(styleOf(button())).toMatchObject({ ...box, borderRadius: 24, minHeight: 48, minWidth: 48 });
    expect(styleOf(screen.getByText("Lưu trải bài"))).toMatchObject({ color: text, fontSize: 14, lineHeight: 20 });
  });
});

it("grows with large text instead of cutting the label", () => {
  const view = inTheme("dark", <Button icon="share-outline" label="Gửi lá này cho một người bạn đang cần" onPress={jest.fn()} />);
  expect(textLimits(view.toJSON())).toEqual([]);
  expect(styleOf(button()).maxWidth).toBe("100%");
});

it("says what it is doing, keeps its width and ignores a second press while busy", () => {
  const onPress = jest.fn();
  const view = inTheme("dark", <Button accessibilityLabel="Lưu lá hôm nay" label="Lưu" onPress={onPress} />);
  expect(button().props.accessibilityLabel).toBe("Lưu lá hôm nay");
  fireEvent(screen.getByText("Lưu"), "layout", { nativeEvent: { layout: { width: 180, height: 20 } } });
  view.rerender(<Button accessibilityLabel="Lưu lá hôm nay" busy busyLabel="Đang lưu…" label="Lưu" onPress={onPress} />);
  expect(screen.getByText("Đang lưu…")).toBeTruthy();
  expect(screen.queryByText("Lưu")).toBeNull();
  expect(button().props.accessibilityLabel).toBe("Đang lưu…");
  expect(button().props.accessibilityState).toMatchObject({ busy: true, disabled: true });
  // The resting width is held inside the button, never as its own minimum, which would win over maxWidth after a turn.
  expect(styleOf(button())).toMatchObject({ maxWidth: "100%", minWidth: 48, opacity: 0.5 });
  const held = screen.UNSAFE_getAllByType(View).map(styleOf).filter((style) => style.width === 180);
  expect(held).toEqual([{ height: 0, maxWidth: "100%", width: 180 }]);
  expect(textLimits(view.toJSON())).toEqual([]);
  fireEvent.press(button());
  expect(onPress).not.toHaveBeenCalled();
});

it("uses the phone's own bold where the app fonts are not loaded, and only there", () => {
  const view = inTheme("dark", <Button label="Lưu" onPress={jest.fn()} />);
  expect(styleOf(screen.getByText("Lưu"))).toMatchObject({ fontFamily: textStyles.label.fontFamily });
  expect(styleOf(screen.getByText("Lưu")).fontWeight).toBeUndefined();
  view.unmount();
  jest.mocked(Font.isLoaded).mockReturnValueOnce(false);
  inTheme("dark", <Button label="Lưu" onPress={jest.fn()} />);
  expect(styleOf(screen.getByText("Lưu"))).toMatchObject({ fontFamily: undefined, fontWeight: "700" });
});

it("does not act while disabled", () => {
  const onPress = jest.fn();
  inTheme("dark", <Button disabled label="Lưu" onPress={onPress} />);
  fireEvent.press(button());
  expect(onPress).not.toHaveBeenCalled();
  expect(button().props.accessibilityState.disabled).toBe(true);
});

it("gives the older buttons the shared look with their own outer spacing", () => {
  inTheme("dark", <><PrimaryButton label="A" onPress={jest.fn()} /><RitualButton label="B" onPress={jest.fn()} /><SecondaryButton label="C" onPress={jest.fn()} /></>);
  const [primary, ritual, secondary] = screen.getAllByRole("button").map(styleOf);
  expect(primary).toMatchObject({ backgroundColor: colors.ivory, marginTop: 24, minHeight: 48 });
  expect(ritual).toMatchObject({ backgroundColor: colors.ivory, marginTop: 24, minHeight: 48 });
  expect(secondary).toMatchObject({ borderColor: colors.accentBorder, marginTop: 16, minHeight: 48 });
  expect(styleOf(screen.getByText("A")).textTransform).toBeUndefined();
});
