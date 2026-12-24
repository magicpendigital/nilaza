import { fireEvent, screen } from "@testing-library/react-native";
import { colors, lightColors } from "../../theme";
import { boardStateCopyVi as copy, StateFrame, type StateFrameProps } from "../index";
import { inTheme, styleOf, textLimits } from "../testSupport";

const frame = () => screen.getByTestId("frame");
const limitBody = "Lượt mới mở lại vào ngày mai.";
const every: StateFrameProps[] = [
  { kind: "loading", label: copy.loading },
  { kind: "empty", title: copy.emptyTitle, body: copy.emptyBody, action: { label: "Viết dòng đầu tiên", onPress: jest.fn() } },
  { kind: "error", title: copy.errorTitle, body: copy.errorBody, action: { label: copy.retry, onPress: jest.fn() } },
  { kind: "offline", body: copy.offline },
  { kind: "limit", title: copy.limitTitle, body: limitBody, safetyLine: copy.limitSafetyLine, action: { label: "Xem bài đã lưu", onPress: jest.fn() } },
  { kind: "safety", title: "Tiêu đề", body: "Nội dung", action: { label: "Gọi", onPress: jest.fn() }, note: "Ghi chú" }
];

it.each(every.map((props) => [props.kind, props] as const))("%s: nothing is cut at large text and every button is 48 high, in both themes", (_kind, props) => {
  for (const [theme, palette] of [["dark", colors], ["light", lightColors]] as const) {
    const view = inTheme(theme, <StateFrame {...props} testID="frame" />);
    expect(textLimits(view.toJSON())).toEqual([]);
    for (const button of screen.queryAllByRole("button")) expect(styleOf(button).minHeight).toBe(48);
    expect(styleOf(frame()).backgroundColor).toBe(props.kind === "offline" ? palette.surfaceHigh : palette.surfaceContainer);
    view.unmount();
  }
});

it("reads loading as one busy item with its label", () => {
  inTheme("dark", <StateFrame kind="loading" label={copy.loading} testID="frame" />);
  expect(frame().props).toMatchObject({ accessible: true, accessibilityLabel: "Đang tải…", accessibilityLiveRegion: "polite", accessibilityRole: "progressbar", accessibilityState: { busy: true } });
});

it("announces an error, offers the retry and shows it running", () => {
  const onPress = jest.fn();
  const view = inTheme("dark", <StateFrame kind="error" title={copy.errorTitle} body={copy.errorBody} action={{ label: copy.retry, onPress }} testID="frame" />);
  expect(frame().props.accessibilityRole).toBe("alert");
  fireEvent.press(screen.getByRole("button"));
  expect(onPress).toHaveBeenCalledTimes(1);
  view.rerender(<StateFrame kind="error" title={copy.errorTitle} body={copy.errorBody} action={{ label: copy.retry, onPress, busy: true, busyLabel: copy.loading }} testID="frame" />);
  fireEvent.press(screen.getByRole("button"));
  expect(onPress).toHaveBeenCalledTimes(1);
});

it("keeps the 115 line when the turns are used up", () => {
  inTheme("dark", <StateFrame kind="limit" title={copy.limitTitle} body={limitBody} safetyLine={copy.limitSafetyLine} />);
  expect(screen.getByText("Nếu bạn đang gặp nguy hiểm, hãy gọi 115 ngay.")).toBeTruthy();
});

it("puts the call first on the safety frame, as its only and main button", () => {
  const onPress = jest.fn();
  inTheme("dark", <StateFrame kind="safety" title="Tiêu đề" body="Nội dung" action={{ label: "Gọi", onPress }} testID="frame" />);
  expect(styleOf(frame()).borderColor).toBe(colors.errorText);
  expect(screen.getAllByRole("button")).toHaveLength(1);
  expect(styleOf(screen.getByRole("button")).backgroundColor).toBe(colors.ivory);
  fireEvent.press(screen.getByRole("button"));
  expect(onPress).toHaveBeenCalledTimes(1);
});

it("never switches the call for help off, even if a caller passes the state of another button", () => {
  const onPress = jest.fn();
  const action = { label: "Gọi", onPress, disabled: true, busy: true, busyLabel: "Đang gọi…" };
  inTheme("dark", <StateFrame kind="safety" title="Tiêu đề" body="Nội dung" action={action} />);
  expect(screen.getByRole("button").props.accessibilityState.disabled).toBe(false);
  fireEvent.press(screen.getByText("Gọi"));
  expect(onPress).toHaveBeenCalledTimes(1);
});
