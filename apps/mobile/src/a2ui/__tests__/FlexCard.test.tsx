import React from "react";
import { Image, StyleSheet, Text } from "react-native";
import { fireEvent, render } from "@testing-library/react-native";
import { FlexCard, FlexLargeTextOverride, spokenCard, type FlexCardProps } from "../FlexCard";
import { CARD_MIN_TOUCH, CARD_WIDTH, COMPACT_PAIR_WIDTH, HORIZONTAL_FRAME, INVITE_CARD_WIDTH, HORIZONTAL_FRAME_LARGE, RAIL_MIN_HEIGHT, VERTICAL_FRAME } from "../cardSpec";

const pic = { uri: "test-picture" };
const noop = () => undefined;
const flat = (node: any) => StyleSheet.flatten(node.props.style);
// The Jest mock of the phone reports font scale 2, so "normal text" must be forced.
const normalText = (node: React.ReactElement) => <FlexLargeTextOverride.Provider value={false}>{node}</FlexLargeTextOverride.Provider>;

const horizontal: FlexCardProps = { kind: "horizontal", image: pic, label: "Từ ngày sinh bạn đã nhập, một góc nhìn", title: "Ma Kết hôm nay", body: "Thường gắn với sự kiên trì. Hôm nay, bạn muốn giữ đều đặn việc gì?", action: "Xem\u00a0→", onPress: noop, testID: "card" };
const invite: FlexCardProps = { kind: "invite", kicker: "Cung hoàng đạo", title: "Một câu hỏi nhẹ nhàng theo cung của bạn", explanation: "Nhập ngày sinh để Nilaza tính cung Mặt Trời của bạn. Ví dụ:", example: "«Hôm nay, bạn muốn giữ đều đặn việc gì?»", primaryLabel: "Thêm ngày sinh", onPrimary: noop, laterLabel: "Để sau", onLater: noop, testID: "card" };

it("spokenCard joins parts, drops the arrow and keeps one stop per part", () => {
  expect(spokenCard(["Ma Kết hôm nay", undefined, "Hôm nay, bạn muốn giữ đều đặn việc gì?", "Xem\u00a0→"])).toBe("Ma Kết hôm nay. Hôm nay, bạn muốn giữ đều đặn việc gì? Xem.");
  expect(spokenCard([undefined, "  "])).toBe("");
});

it("vertical card: a fixed 144 x 96 frame, whole picture, one button with a spoken label", () => {
  const onPress = jest.fn();
  const screen = render(<FlexCard kind="vertical" image={pic} title="Trải bài về bản thân" body="Lắng nghe điều đang ở trong lòng" action={"Trải bài\u00a0→"} onPress={onPress} testID="card" />);
  const card = screen.getByTestId("card");
  expect(card.props.accessibilityRole).toBe("button");
  expect(card.props.accessibilityLabel).toBe("Trải bài về bản thân. Lắng nghe điều đang ở trong lòng. Trải bài.");
  expect(flat(card).width).toBe(CARD_WIDTH.vertical);
  const image = screen.UNSAFE_getByType(Image);
  expect(image.props.resizeMode).toBe("contain");
  expect(flat(image)).toMatchObject({ width: VERTICAL_FRAME.width, height: VERTICAL_FRAME.height });
  fireEvent.press(card);
  expect(onPress).toHaveBeenCalledTimes(1);
});

it("horizontal card: 138 x 207 frame at normal text, 96 x 144 at large text, clamps title 3 and body 4", () => {
  const normal = render(normalText(<FlexCard {...horizontal} />));
  expect(flat(normal.UNSAFE_getByType(Image))).toMatchObject({ width: HORIZONTAL_FRAME.width, height: HORIZONTAL_FRAME.height });
  expect(flat(normal.getByTestId("card"))).toMatchObject({ width: CARD_WIDTH.horizontal, minHeight: RAIL_MIN_HEIGHT });
  expect(normal.getByText("Ma Kết hôm nay").props.numberOfLines).toBe(3);
  expect(normal.getByText(/Thường gắn với sự kiên trì/).props.numberOfLines).toBe(4);
  normal.unmount();

  const large = render(<FlexLargeTextOverride.Provider value={true}><FlexCard {...horizontal} /></FlexLargeTextOverride.Provider>);
  expect(flat(large.UNSAFE_getByType(Image))).toMatchObject({ width: HORIZONTAL_FRAME_LARGE.width, height: HORIZONTAL_FRAME_LARGE.height });
  expect(flat(large.getByTestId("card")).minHeight).toBe(0);
});

it("horizontal card: the frame is 2:3 so a portrait picture is shown whole", () => {
  expect(HORIZONTAL_FRAME.width / HORIZONTAL_FRAME.height).toBeCloseTo(2 / 3, 5);
  expect(HORIZONTAL_FRAME_LARGE.width / HORIZONTAL_FRAME_LARGE.height).toBeCloseTo(2 / 3, 5);
});

it("compact card: fixed width, icon in a box, one button; fill makes it grow", () => {
  const onPress = jest.fn();
  const screen = render(<FlexCard kind="compact" icon={<Text>i</Text>} title="Nói điều trong lòng" action={"Hỏi Nilaza\u00a0→"} onPress={onPress} testID="card" fill />);
  const card = screen.getByTestId("card");
  expect(card.props.accessibilityLabel).toBe("Nói điều trong lòng. Hỏi Nilaza.");
  expect(flat(card)).toMatchObject({ width: COMPACT_PAIR_WIDTH, flex: 1 });
  fireEvent.press(card);
  expect(onPress).toHaveBeenCalledTimes(1);
});

it("invite card: two 48 dp buttons that call their own handler; the card itself is not a button", () => {
  const onPrimary = jest.fn(), onLater = jest.fn();
  const screen = render(<FlexCard {...(invite as any)} onPrimary={onPrimary} onLater={onLater} />);
  expect(screen.getByTestId("card").props.accessibilityRole).toBeUndefined();
  const primary = screen.getByLabelText("Thêm ngày sinh");
  const later = screen.getByLabelText("Để sau");
  expect(flat(primary).minHeight).toBe(CARD_MIN_TOUCH);
  expect(flat(later).minHeight).toBe(CARD_MIN_TOUCH);
  fireEvent.press(primary);
  fireEvent.press(later);
  expect(onPrimary).toHaveBeenCalledTimes(1);
  expect(onLater).toHaveBeenCalledTimes(1);
  expect(flat(screen.getByTestId("card"))).toMatchObject({ width: INVITE_CARD_WIDTH, alignSelf: "flex-start" });
});

it("invite card: at large text the explanation goes and the sample question stays; no later button when none is given", () => {
  const large = render(<FlexLargeTextOverride.Provider value={true}><FlexCard {...invite} /></FlexLargeTextOverride.Provider>);
  expect(large.queryByText(/tính cung Mặt Trời/)).toBeNull();
  expect(large.getByText("«Hôm nay, bạn muốn giữ đều đặn việc gì?»")).toBeTruthy();
  large.unmount();
  const normal = render(normalText(<FlexCard {...invite} />));
  expect(normal.getByText(/tính cung Mặt Trời/)).toBeTruthy();
  normal.unmount();
  const noLater = render(<FlexCard {...{ ...invite, laterLabel: undefined, onLater: undefined } as FlexCardProps} />);
  expect(noLater.queryByLabelText("Để sau")).toBeNull();
});

it("without an override the card follows the phone font scale (Jest reports 2, so large layout)", () => {
  const screen = render(<FlexCard {...horizontal} />);
  expect(flat(screen.UNSAFE_getByType(Image))).toMatchObject({ width: HORIZONTAL_FRAME_LARGE.width });
});

it("the component holds no birth-date logic: it shows only the words it is given", () => {
  const screen = render(<FlexCard {...invite} explanation={undefined} example={undefined} />);
  expect(screen.queryByText(/ngày sinh của bạn/)).toBeNull();
  expect(screen.getByText("Thêm ngày sinh")).toBeTruthy();
});
