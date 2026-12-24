import { fireEvent, screen } from "@testing-library/react-native";
import { Text, View } from "react-native";
import { colors, lightColors } from "../../theme";
import { Chip, StatusChip, StatusLine } from "../index";
import { inTheme, styleOf, textLimits } from "../testSupport";

const chip = () => screen.getByRole("button");
const ticks = () => screen.UNSAFE_queryAllByType("Ionicons" as never).filter((icon) => icon.props.name === "checkmark");

it.each([["dark", colors], ["light", lightColors]] as const)("marks the chosen chip by tick, ground and state in the %s theme", (theme, palette) => {
  const view = inTheme(theme, <Chip active label="Công việc" onPress={jest.fn()} />);
  expect(chip().props.accessibilityState).toEqual({ selected: true });
  expect(styleOf(chip())).toMatchObject({ backgroundColor: palette.surfaceHigh, borderColor: palette.gold, minHeight: 48 });
  expect(ticks()).toHaveLength(1);
  view.unmount();
  inTheme(theme, <Chip active={false} label="Công việc" onPress={jest.fn()} />);
  expect(chip().props.accessibilityState).toEqual({ selected: false });
  expect(styleOf(chip()).borderColor).toBe(palette.outline);
  expect(ticks()).toHaveLength(0);
});

it("treats a chip without a choice as a suggestion: it acts and is not announced as unselected", () => {
  const onPress = jest.fn();
  inTheme("dark", <Chip label="«Có nên nhắn lại không?»" onPress={onPress} />);
  expect(chip().props.accessibilityState?.selected).toBeUndefined();
  fireEvent.press(chip());
  expect(onPress).toHaveBeenCalledTimes(1);
});

it("wraps a long suggestion inside a narrow screen", () => {
  const view = inTheme("dark", <Chip label="«Mình nên bắt đầu lại từ đâu sau một tuần quá nhiều việc?»" onPress={jest.fn()} />);
  expect(textLimits(view.toJSON())).toEqual([]);
  expect(styleOf(chip()).maxWidth).toBe("100%");
  expect(styleOf(screen.getByText(/Mình nên/)).flexShrink).toBe(1);
});

it("draws the AI label in the accent colour, at 12 and not as a button", () => {
  inTheme("dark", <StatusChip label="AI" tone="accent" />);
  expect(styleOf(screen.getByText("AI"))).toMatchObject({ borderColor: colors.accentBorder, color: colors.gold, fontSize: 12 });
  expect(screen.queryByRole("button")).toBeNull();
});

it("keeps every letter of a long status at large text", () => {
  const view = inTheme("dark", <StatusLine label="Nội dung ứng dụng" status="Đã nhận bản cập nhật nội dung" tone="good" />);
  expect(textLimits(view.toJSON())).toEqual([]);
  expect(styleOf(screen.getByText(/Đã nhận/))).toMatchObject({ flexShrink: 1, maxWidth: "100%" });
  expect(styleOf(screen.getByText(/Đã nhận/)).overflow).toBeUndefined();
});

it("has a check that catches the pill that cut a wrapped status", () => {
  const view = inTheme("dark", <Text style={{ borderRadius: 999, borderWidth: 1, paddingHorizontal: 8, paddingVertical: 1 }}>Đã nhận bản cập nhật nội dung</Text>);
  expect(textLimits(view.toJSON())).toEqual(["radius 999"]);
  view.unmount();
  expect(textLimits(inTheme("dark", <View style={{ flexDirection: "row" }}><Text>Dài</Text></View>).toJSON())).toEqual(["row child cannot shrink"]);
});
