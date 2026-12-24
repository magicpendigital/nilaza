import { fireEvent, screen } from "@testing-library/react-native";
import { colors, lightColors } from "../../theme";
import { Chip, StatusChip } from "../index";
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
