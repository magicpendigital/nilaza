import { fireEvent, screen } from "@testing-library/react-native";
import { colors, lightColors } from "../../theme";
import { Button, type ButtonKind, PrimaryButton, RitualButton, SecondaryButton } from "../index";
import { inTheme, styleOf, textLimits } from "../testSupport";

const button = () => screen.getByRole("button");

describe.each([["dark", colors], ["light", lightColors]] as const)("Button in the %s theme", (theme, palette) => {
  it.each<[ButtonKind, Record<string, string>, string]>([
    ["primary", { backgroundColor: palette.ivory }, palette.charcoal],
    ["secondary", { borderColor: palette.accentBorder }, palette.gold],
    ["quiet", { borderColor: "transparent" }, palette.gold],
    ["danger", { borderColor: palette.errorText }, palette.errorText]
  ])("draws %s from the palette and keeps a 48 target", (kind, box, text) => {
    inTheme(theme, <Button kind={kind} label="Lưu trải bài" onPress={jest.fn()} />);
    expect(styleOf(button())).toMatchObject({ ...box, borderRadius: 999, minHeight: 48, minWidth: 48 });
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
  fireEvent(button(), "layout", { nativeEvent: { layout: { width: 180, height: 48 } } });
  view.rerender(<Button accessibilityLabel="Lưu lá hôm nay" busy busyLabel="Đang lưu…" label="Lưu" onPress={onPress} />);
  expect(screen.getByText("Đang lưu…")).toBeTruthy();
  expect(screen.queryByText("Lưu")).toBeNull();
  expect(button().props.accessibilityLabel).toBe("Đang lưu…");
  expect(button().props.accessibilityState).toMatchObject({ busy: true, disabled: true });
  expect(styleOf(button())).toMatchObject({ minWidth: 180, opacity: 0.5 });
  fireEvent.press(button());
  expect(onPress).not.toHaveBeenCalled();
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
