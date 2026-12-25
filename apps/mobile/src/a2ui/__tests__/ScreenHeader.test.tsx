import { fireEvent, screen } from "@testing-library/react-native";
import { colors, lightColors } from "../../theme";
import { ScreenHeader, SubflowTopBar } from "../index";
import { inTheme, styleOf, textLimits } from "../testSupport";

it.each([["dark", colors], ["light", lightColors]] as const)("shows a large name and no back button on a bottom-bar screen in the %s theme", (theme, palette) => {
  const onPress = jest.fn();
  inTheme(theme, <ScreenHeader kind="root" title="Trò chuyện" action={{ icon: "information-circle-outline", label: "Về người dẫn", onPress }} />);
  expect(styleOf(screen.getByRole("header"))).toMatchObject({ color: palette.onSurface, fontSize: 32, lineHeight: 40 });
  expect(screen.getAllByRole("button")).toHaveLength(1);
  fireEvent.press(screen.getByLabelText("Về người dẫn"));
  expect(onPress).toHaveBeenCalledTimes(1);
});

it("gives an opened screen one named back button and a line below", () => {
  const onBack = jest.fn();
  const view = inTheme("dark", <ScreenHeader kind="stack" title="Trải bài ba lá" backLabel="Quay lại" onBack={onBack} />);
  expect(styleOf(screen.getByRole("header")).fontSize).toBe(20);
  expect(styleOf(view.toJSON() as never)).toMatchObject({ borderBottomWidth: 1, minHeight: 56 });
  fireEvent.press(screen.getByLabelText("Quay lại"));
  expect(onBack).toHaveBeenCalledTimes(1);
});

it("closes a sheet from the right", () => {
  const onClose = jest.fn();
  inTheme("dark", <ScreenHeader kind="sheet" title="Cách tạo bài đọc" closeLabel="Đóng" onClose={onClose} />);
  fireEvent.press(screen.getByLabelText("Đóng"));
  expect(onClose).toHaveBeenCalledTimes(1);
});

it("keeps 48 targets and lets a long title wrap", () => {
  const view = inTheme("dark", <ScreenHeader kind="stack" title="Bản đồ sao của Nguyễn Hoàng Bảo Trâm Anh" backLabel="Quay lại" onBack={jest.fn()} action={{ icon: "share-outline", label: "Chia sẻ", onPress: jest.fn() }} />);
  for (const button of screen.getAllByRole("button")) expect(styleOf(button)).toMatchObject({ height: 48, width: 48 });
  expect(textLimits(view.toJSON())).toEqual([]);
});

it("names the back button of the older sub-screen bar and drops its empty right button", () => {
  const onLeft = jest.fn();
  inTheme("dark", <SubflowTopBar title="Riêng tư và dữ liệu" leftLabel="Quay lại" onLeft={onLeft} />);
  expect(screen.getAllByRole("button")).toHaveLength(1);
  fireEvent.press(screen.getByLabelText("Quay lại"));
  expect(onLeft).toHaveBeenCalledTimes(1);
});
