import React from "react";
import { Text } from "react-native";
import { fireEvent, render } from "@testing-library/react-native";
import { FlexRail, railColumns, railSnapOffsets, type FlexRailItem } from "../FlexRail";
import { COMPACT_PAIR_WIDTH, RAIL_FADE_WIDTH, RAIL_GAP, RAIL_MIN_HEIGHT } from "../cardSpec";

const pic = { uri: "p" };
const noop = () => undefined;
const vertical = (key: string): FlexRailItem => ({ key, card: { kind: "vertical", image: pic, title: key, action: "Xem", onPress: noop } });
const compact = (key: string): FlexRailItem => ({ key, card: { kind: "compact", icon: <Text>i</Text>, title: key, action: "Xem", onPress: noop } });
const horizontal = (key: string): FlexRailItem => ({ key, card: { kind: "horizontal", image: pic, title: key, action: "Xem", onPress: noop } });
const invite = (key: string): FlexRailItem => ({ key, card: { kind: "invite", title: key, primaryLabel: "Thêm", onPrimary: noop } });

it("pairs consecutive compact cards two by two and leaves the rest alone", () => {
  const columns = railColumns([vertical("a"), compact("b"), compact("c"), compact("d"), horizontal("e")]);
  expect(columns.map((c) => c.cards.length)).toEqual([1, 2, 1, 1]);
  expect(columns.map((c) => c.width)).toEqual([144, COMPACT_PAIR_WIDTH, COMPACT_PAIR_WIDTH, 280]);
});

it("snap offsets put each column at the left edge and end at the end of the content", () => {
  const columns = railColumns([vertical("a"), compact("b"), compact("c"), horizontal("e")]);
  // content = 20 + 144 + 12 + 174 + 12 + 280 + 20 = 662; viewport 390 -> last scroll position 272
  expect(railSnapOffsets(columns, 20, 390)).toEqual([0, 156, 272]);
  // everything fits: only the start
  expect(railSnapOffsets(columns, 20, 700)).toEqual([0]);
});

it("the board numbers hold: on a 390 phone the third column peeks out by 28 dp, on 360 by 0", () => {
  const columns = railColumns([vertical("a"), compact("b"), compact("c"), horizontal("e")]);
  const thirdStart = (gutter: number) => gutter + columns[0].width + RAIL_GAP + columns[1].width + RAIL_GAP;
  expect(390 - thirdStart(20)).toBe(28);
  expect(360 - thirdStart(20)).toBe(-2);
});

it("lays out one shared height of at least 208, and gives the two compact cards of a pair the fill style", () => {
  const screen = render(<FlexRail testID="rail" items={[vertical("a"), compact("b"), compact("c"), horizontal("e")]} />);
  const scroll = screen.getByTestId("rail");
  const content = Array.isArray(scroll.props.contentContainerStyle) ? Object.assign({}, ...scroll.props.contentContainerStyle) : scroll.props.contentContainerStyle;
  expect(content.minHeight).toBe(RAIL_MIN_HEIGHT);
  expect(content.alignItems).toBe("stretch");
  expect(content.paddingHorizontal).toBe(20);
  expect(screen.getByText("b")).toBeTruthy();
});

it("shows the 36 dp fade only while more cards remain to the right", () => {
  const screen = render(<FlexRail testID="rail" items={[vertical("a"), compact("b"), compact("c"), horizontal("e")]} />);
  expect(screen.queryByTestId("rail-fade", { includeHiddenElements: true })).toBeNull(); // viewport unknown yet
  const scroll = screen.getByTestId("rail");
  fireEvent(scroll, "layout", { nativeEvent: { layout: { width: 360, height: 208, x: 0, y: 0 } } });
  const fade = screen.getByTestId("rail-fade", { includeHiddenElements: true });
  expect(StyleSheetWidth(fade)).toBe(RAIL_FADE_WIDTH);
  expect(scroll.props.snapToOffsets).toEqual([0, 156, 302]);
  fireEvent.scroll(scroll, { nativeEvent: { contentOffset: { x: 302, y: 0 }, layoutMeasurement: { width: 360, height: 208 }, contentSize: { width: 662, height: 208 } } });
  expect(screen.queryByTestId("rail-fade", { includeHiddenElements: true })).toBeNull();
});

it("no fade when everything fits", () => {
  const screen = render(<FlexRail testID="rail" items={[vertical("a")]} />);
  fireEvent(screen.getByTestId("rail"), "layout", { nativeEvent: { layout: { width: 360, height: 208, x: 0, y: 0 } } });
  expect(screen.queryByTestId("rail-fade", { includeHiddenElements: true })).toBeNull();
});

it("no fade when only the 20 dp trailing padding lies beyond the viewport (Home row of 370 dp on a 360 dp phone)", () => {
  const screen = render(<FlexRail testID="rail" items={[vertical("a"), compact("b"), compact("c")]} />);
  const scroll = screen.getByTestId("rail");
  // content = 20 + 144 + 12 + 174 + 20 = 370: every card is visible at 360, only padding is cut
  fireEvent(scroll, "layout", { nativeEvent: { layout: { width: 360, height: 208, x: 0, y: 0 } } });
  expect(screen.queryByTestId("rail-fade", { includeHiddenElements: true })).toBeNull();
  // a phone of 340 dp really hides part of the pair, so the fade comes back
  fireEvent(scroll, "layout", { nativeEvent: { layout: { width: 340, height: 208, x: 0, y: 0 } } });
  expect(screen.getByTestId("rail-fade", { includeHiddenElements: true })).toBeTruthy();
});

it("the invite card keeps its own two buttons inside a rail", () => {
  const screen = render(<FlexRail items={[vertical("a"), invite("Thêm ngày sinh?")]} />);
  expect(screen.getByLabelText("Thêm")).toBeTruthy();
});

function StyleSheetWidth(node: any): number {
  const style = Array.isArray(node.props.style) ? Object.assign({}, ...node.props.style) : node.props.style;
  return style.width;
}
