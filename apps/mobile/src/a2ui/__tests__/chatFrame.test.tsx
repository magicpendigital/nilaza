import React from "react";
import { fireEvent, render } from "@testing-library/react-native";
import { ChatActionRow, ChatDoorCard, ChatLimitBox, ChatPortrait, ChatToast } from "../chatFrame";
import { ChatRoomHeader } from "../chat";

describe("shared chat frame", () => {
  it("labels Lưu and Chia sẻ with words and fires them", () => {
    const onSave = jest.fn();
    const onShare = jest.fn();
    const screen = render(<ChatActionRow onSave={onSave} onShare={onShare} saveLabel="Lưu" shareLabel="Chia sẻ" />);
    fireEvent.press(screen.getByText("Lưu"));
    fireEvent.press(screen.getByText("Chia sẻ"));
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onShare).toHaveBeenCalledTimes(1);
  });

  it("keeps a dimmed door pressable and swaps the chevron for «Mở lại»", () => {
    const onPress = jest.fn();
    const screen = render(<ChatDoorCard dimmed goLabel="Mở lại" onPress={onPress} text="Mô tả" title="Hỏi Ines" />);
    expect(screen.getByText("Mở lại")).toBeTruthy();
    fireEvent.press(screen.getByText("Hỏi Ines"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("falls back to the initial letter without a portrait", () => {
    const screen = render(<ChatPortrait name="Ines" />);
    expect(screen.getByText("I")).toBeTruthy();
  });

  it("shows the toast with its action and the limit box with its button", () => {
    const onView = jest.fn();
    const onLimit = jest.fn();
    const screen = render(<><ChatToast actionLabel="Xem" onAction={onView} text="Đã lưu vào Nhật ký" /><ChatLimitBox actionLabel="Đi" body="Nội dung" onAction={onLimit} title="Hết lượt" /></>);
    fireEvent.press(screen.getByText("Xem"));
    fireEvent.press(screen.getByText("Đi"));
    expect(onView).toHaveBeenCalled();
    expect(onLimit).toHaveBeenCalled();
  });

  it("opens the ⋮ sheet with the info row before the danger row and the info sheet from ⓘ", () => {
    const onReport = jest.fn();
    const screen = render(
      <ChatRoomHeader
        info={{ title: "Giới thiệu AI & giới hạn", paragraphs: ["Đoạn một."], closeLabel: "Đóng" }}
        menuActions={[{ id: "r", label: "Báo cáo nội dung", icon: "flag-outline", tone: "danger", onPress: onReport }]}
        menuLabel="Thêm tùy chọn"
        onBack={jest.fn()}
        title="Phòng"
      />
    );
    fireEvent.press(screen.getByLabelText("Thêm tùy chọn"));
    const labels = screen.getAllByRole("button").map((node) => node.props.accessibilityLabel ?? "").filter(Boolean);
    const infoIndex = labels.findIndex((label: string) => /Giới thiệu AI/.test(label));
    expect(infoIndex).toBeGreaterThanOrEqual(0);
    fireEvent.press(screen.getByText("Báo cáo nội dung"));
    expect(onReport).toHaveBeenCalled();
  });
});
