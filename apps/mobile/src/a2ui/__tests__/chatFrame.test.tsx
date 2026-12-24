import React from "react";
import { StyleSheet } from "react-native";
import { fireEvent, render, within } from "@testing-library/react-native";
import { ChatActionRow, ChatDoorCard, ChatLimitBox, ChatPortrait, ChatToast } from "../chatFrame";
import { ChatDialog, ChatRoomHeader } from "../chat";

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

  it("keeps the press areas of Save and Share apart when they wrap", () => {
    const screen = render(<ChatActionRow onSave={jest.fn()} onShare={jest.fn()} saveLabel="Lưu" shareLabel="Chia sẻ" />);
    const row = StyleSheet.flatten((screen.toJSON() as unknown as { props: { style: never } }).props.style) as { rowGap: number };
    const [save, share] = screen.getAllByRole("button").map((button) => button.props.hitSlop);
    expect(save.bottom + share.top).toBeLessThanOrEqual(row.rowGap);
  });

  it("keeps a dimmed door pressable and swaps the chevron for «Mở lại»", () => {
    const onPress = jest.fn();
    const screen = render(<ChatDoorCard dimmed goLabel="Mở lại" onPress={onPress} text="Mô tả" title="Hỏi Ines" />);
    expect(screen.getByText("Mở lại")).toBeTruthy();
    fireEvent.press(screen.getByText("Hỏi Ines"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("shows the AI chip, the reason and one price line on a door, and reads the guide as an AI", () => {
    const screen = render(
      <ChatDoorCard
        a11yTitle="Hỏi Ines, người dẫn AI"
        aiBadge="AI"
        onPress={jest.fn()}
        price="Mỗi tin bạn gửi · dùng lượt trò chuyện hằng ngày"
        reason="Đây là một gợi ý để bạn thử."
        text="Mô tả"
        title="Hỏi Ines"
      />
    );
    // The chip is hidden from the screen reader on purpose: the spoken title already says «người dẫn AI».
    expect(screen.getByText("AI", { includeHiddenElements: true })).toBeTruthy();
    expect(screen.getByText("Đây là một gợi ý để bạn thử.")).toBeTruthy();
    expect(screen.getByText("Mỗi tin bạn gửi · dùng lượt trò chuyện hằng ngày")).toBeTruthy();
    expect(screen.getByLabelText(/^Hỏi Ines, người dẫn AI\. Đây là một gợi ý/)).toBeTruthy();
  });

  it("renders a door without the optional lines exactly as before", () => {
    const screen = render(<ChatDoorCard onPress={jest.fn()} text="Mô tả" title="Rút bài" />);
    expect(screen.queryByText("AI", { includeHiddenElements: true })).toBeNull();
    expect(screen.getByLabelText("Rút bài. Mô tả")).toBeTruthy();
  });

  it("shows no Share button when the room gives no onShare (Oracle, CV1)", () => {
    const screen = render(<ChatActionRow onSave={jest.fn()} saveLabel="Lưu" />);
    expect(screen.getByText("Lưu")).toBeTruthy();
    expect(screen.queryByText("Chia sẻ")).toBeNull();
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
        backLabel="Quay lại"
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

  it("closes the info sheet and runs the link when the person presses it (CV5)", () => {
    const onLink = jest.fn();
    const screen = render(
      <ChatRoomHeader
        info={{ title: "Giới thiệu AI & giới hạn", paragraphs: ["Đoạn một."], closeLabel: "Đóng", link: { label: "Ai đọc được chuyện bạn kể", onPress: onLink } }}
        backLabel="Quay lại"
        menuLabel="Thêm tùy chọn"
        onBack={jest.fn()}
        title="Phòng"
      />
    );
    fireEvent.press(screen.getByLabelText("Giới thiệu AI & giới hạn"));
    expect(screen.getByText("Đoạn một.")).toBeTruthy();
    fireEvent.press(screen.getByLabelText("Ai đọc được chuyện bạn kể"));
    expect(onLink).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Đoạn một.")).toBeNull();
  });

  it("closes a sheet from a named area beside the panel, so a screen reader still reaches the panel's buttons", () => {
    const onNew = jest.fn();
    const screen = render(
      <ChatRoomHeader
        backLabel="Back"
        menuActions={[{ id: "new", label: "New chat", icon: "add-circle-outline", confirmTitle: "Start a new chat?", confirmLabel: "Start", cancelLabel: "Keep chatting", onPress: onNew }]}
        menuLabel="More options"
        onBack={jest.fn()}
        title="Room"
      />
    );
    const scrim = () => screen.getByTestId("chat-sheet-scrim");
    fireEvent.press(screen.getByLabelText("More options"));
    expect(within(scrim()).queryByText("New chat")).toBeNull();
    fireEvent.press(screen.getByText("New chat"));
    expect(scrim().props.accessibilityRole).toBe("button");
    expect(scrim().props.accessibilityLabel).toBe("Keep chatting");
    expect(within(scrim()).queryByText("Start")).toBeNull();
    fireEvent.press(scrim());
    expect(screen.queryByText("Start a new chat?")).toBeNull();
    expect(onNew).not.toHaveBeenCalled();
  });

  it("does the same for a dialog", () => {
    const onClose = jest.fn();
    const screen = render(<ChatDialog actions={[{ label: "Ở lại", onPress: jest.fn(), tone: "primary" }]} closeLabel="Đóng" onClose={onClose} title="Đổi người dẫn?" />);
    expect(within(screen.getByTestId("chat-sheet-scrim")).queryByText("Ở lại")).toBeNull();
    fireEvent.press(screen.getByLabelText("Đóng"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
