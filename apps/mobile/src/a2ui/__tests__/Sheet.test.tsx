import { AccessibilityInfo, Modal, ScrollView } from "react-native";
import { act, fireEvent, screen, within } from "@testing-library/react-native";
import { colors, lightColors } from "../../theme";
import { Sheet, SheetText } from "../index";
import { inTheme, styleOf, textLimits } from "../testSupport";

const settle = () => act(async () => undefined);
const actions = (onPress: () => void) => [{ label: "Đã hiểu", onPress }, { label: "Báo cáo nội dung", kind: "quiet" as const, onPress }];

afterEach(() => jest.restoreAllMocks());

it("draws nothing while closed", async () => {
  inTheme("dark", <Sheet visible={false} title="Cách tạo bài đọc" closeLabel="Đóng" onClose={jest.fn()} />);
  await settle();
  expect(screen.queryByText("Cách tạo bài đọc")).toBeNull();
});

it.each([["dark", colors], ["light", lightColors]] as const)("draws the %s sheet with title 24 and its buttons in order", async (theme, palette) => {
  const onPress = jest.fn();
  inTheme(theme, <Sheet visible testID="sheet" title="Cách tạo bài đọc" closeLabel="Đóng" onClose={jest.fn()} actions={actions(onPress)}><SheetText>Do AI viết.</SheetText></Sheet>);
  await settle();
  expect(styleOf(screen.getByTestId("sheet"))).toMatchObject({ backgroundColor: palette.surfaceContainer, borderTopLeftRadius: 24 });
  expect(styleOf(screen.getByRole("header")).fontSize).toBe(24);
  expect(within(screen.getByTestId("sheet")).getAllByRole("button").map((node) => within(node).getByText(/.+/).props.children)).toEqual(["Đã hiểu", "Báo cáo nội dung"]);
  fireEvent.press(screen.getByText("Đã hiểu"));
  expect(onPress).toHaveBeenCalledTimes(1);
});

it("closes with Android Back and with the named area above it", async () => {
  const onClose = jest.fn();
  inTheme("dark", <Sheet visible testID="sheet" title="Nhắc bạn" closeLabel="Đóng" onClose={onClose} actions={actions(jest.fn())} />);
  await settle();
  act(() => screen.UNSAFE_getByType(Modal).props.onRequestClose());
  fireEvent.press(screen.getByLabelText("Đóng"));
  expect(onClose).toHaveBeenCalledTimes(2);
});

it("keeps the sheet outside the pressable area, so its words stay readable by a screen reader", async () => {
  inTheme("dark", <Sheet visible testID="sheet" title="Nhắc bạn" closeLabel="Đóng" onClose={jest.fn()} actions={actions(jest.fn())} />);
  await settle();
  expect(within(screen.getByTestId("sheet-scrim")).queryByText("Nhắc bạn")).toBeNull();
  expect(screen.getByTestId("sheet-frame").props.accessibilityViewIsModal).toBe(true);
  expect(screen.getByTestId("sheet").props.accessibilityViewIsModal).toBeUndefined();
});

it("shows a close button beside the title when it has no other button", async () => {
  const onClose = jest.fn();
  inTheme("dark", <Sheet visible testID="sheet" title="Cách tạo bài đọc" closeLabel="Đóng" onClose={onClose} />);
  await settle();
  fireEvent.press(within(screen.getByTestId("sheet")).getByLabelText("Đóng"));
  expect(onClose).toHaveBeenCalledTimes(1);
});

it("scrolls title, content and buttons together, so large text never hides a button", async () => {
  const view = inTheme("dark", <Sheet visible testID="sheet" title="Cách tạo bài đọc" closeLabel="Đóng" onClose={jest.fn()} actions={actions(jest.fn())}><SheetText tone="note">Gợi ý để bạn ngẫm.</SheetText></Sheet>);
  await settle();
  const scroll = within(screen.UNSAFE_getByType(ScrollView) as never);
  for (const words of ["Cách tạo bài đọc", "Gợi ý để bạn ngẫm.", "Báo cáo nội dung"]) expect(scroll.getByText(words)).toBeTruthy();
  expect(styleOf(screen.getByTestId("sheet")).maxHeight).toBe("88%");
  expect(textLimits(view.toJSON())).toEqual([]);
});

it.each([[true, "none"], [false, "fade"]] as const)("with reduced motion %s it opens with animation %s", async (reduced, animation) => {
  jest.spyOn(AccessibilityInfo, "isReduceMotionEnabled").mockResolvedValue(reduced);
  inTheme("dark", <Sheet visible title="Nhắc bạn" closeLabel="Đóng" onClose={jest.fn()} />);
  await settle();
  expect(screen.UNSAFE_getByType(Modal).props.animationType).toBe(animation);
});

it("makes only the first button the main one unless a kind is given", async () => {
  const onPress = jest.fn();
  inTheme("dark", <Sheet visible testID="sheet" title="Nhắc bạn" closeLabel="Đóng" onClose={jest.fn()} actions={[{ label: "A", onPress }, { label: "B", onPress }, { label: "C", kind: "danger", onPress }]} />);
  await settle();
  const [first, second, third] = within(screen.getByTestId("sheet")).getAllByRole("button").map(styleOf);
  expect(first.backgroundColor).toBe(colors.ivory);
  expect(second.backgroundColor).toBeUndefined();
  expect(second.borderColor).toBe("transparent");
  expect(third.borderColor).toBe(colors.errorText);
});
