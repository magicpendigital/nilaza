import React from "react";
import { fireEvent, render } from "@testing-library/react-native";
import { PersonaChatRoom } from "../../persona/PersonaChatRoom";
import { ProfileHome, type ProfileHomeProps } from "../../profile/ProfileHome";
import { GuideFitChip } from "../GuideFitChip";
import { GuideFitNoticeSheet, GuideFitSummarySheet, GuideFitWhySheet } from "../GuideFitSheets";
import { GuideFitCarryLine, GuideFitCarryRow } from "../GuideFitCarry";
import { GuideFitSettingRow } from "../GuideFitSettingRow";
import { guideFitText } from "../text";
import type { GuideFitRoomProps } from "../roomProps";

const noop = () => undefined;

describe("GuideFitChip", () => {
  const base = { language: "vi" as const, variant: "name" as const, guideName: "Marcus", guideLine: "Người dẫn về sự điềm tĩnh", avatar: { uri: "a.png" }, showHint: false };

  it("says it is Nilaza speaking and offers two equal buttons and a Why? link", () => {
    const onOpen = jest.fn(); const onStay = jest.fn(); const onWhy = jest.fn();
    const screen = render(<GuideFitChip {...base} onOpen={onOpen} onStay={onStay} onWhy={onWhy} />);
    expect(screen.getByText(guideFitText("GF-01", "vi"))).toBeTruthy();
    fireEvent.press(screen.getByTestId("guide-fit-open"));
    fireEvent.press(screen.getByTestId("guide-fit-stay"));
    fireEvent.press(screen.getByTestId("guide-fit-why"));
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(onStay).toHaveBeenCalledTimes(1);
    expect(onWhy).toHaveBeenCalledTimes(1);
  });

  it("shows the one-time hint only when asked", () => {
    const hidden = render(<GuideFitChip {...base} onOpen={noop} onStay={noop} onWhy={noop} />);
    expect(hidden.queryByText(guideFitText("GF-34", "vi"))).toBeNull();
    const shown = render(<GuideFitChip {...base} showHint onOpen={noop} onStay={noop} onWhy={noop} />);
    expect(shown.getByText(guideFitText("GF-34", "vi"))).toBeTruthy();
  });

  it("names the topic only for the topic variant", () => {
    const screen = render(<GuideFitChip {...base} variant="topic" topicLabel="lựa chọn sự nghiệp và quyết định lớn" onOpen={noop} onStay={noop} onWhy={noop} />);
    expect(screen.toJSON()).toBeTruthy();
    expect(JSON.stringify(screen.toJSON())).toContain("lựa chọn sự nghiệp và quyết định lớn");
  });
});

describe("sheets", () => {
  it("the Why sheet reads three messages, says how to turn off, and has a close button", () => {
    const onTurnOff = jest.fn(); const onClose = jest.fn();
    const screen = render(<GuideFitWhySheet visible language="en" onClose={onClose} onTurnOff={onTurnOff} />);
    expect(JSON.stringify(screen.toJSON())).toContain("3");
    fireEvent.press(screen.getByTestId("guide-fit-turn-off"));
    fireEvent.press(screen.getByTestId("guide-fit-why-close"));
    expect(onTurnOff).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId("guide-fit-why-topic")).toBeNull();
  });

  it("the Why sheet names the topic only when given one", () => {
    const screen = render(<GuideFitWhySheet visible language="vi" topicLabel="sự giản dị" onClose={noop} onTurnOff={noop} />);
    expect(screen.getByTestId("guide-fit-why-topic")).toBeTruthy();
  });

  it("the notice answers with either button and can be dismissed without an answer", () => {
    const onGotIt = jest.fn(); const onTurnOff = jest.fn(); const onOpenData = jest.fn();
    const screen = render(<GuideFitNoticeSheet visible language="vi" onGotIt={onGotIt} onTurnOff={onTurnOff} onDismiss={noop} onOpenData={onOpenData} />);
    fireEvent.press(screen.getByTestId("guide-fit-notice-ok"));
    fireEvent.press(screen.getByTestId("guide-fit-notice-off"));
    fireEvent.press(screen.getByTestId("guide-fit-notice-link"));
    expect(onGotIt).toHaveBeenCalledTimes(1);
    expect(onTurnOff).toHaveBeenCalledTimes(1);
    expect(onOpenData).toHaveBeenCalledTimes(1);
  });

  it("the summary sheet shows exactly what the new guide reads", () => {
    const onRemove = jest.fn();
    const screen = render(<GuideFitSummarySheet visible language="vi" summary="Tóm tắt thử." onRemove={onRemove} onClose={noop} />);
    expect(screen.getByTestId("guide-fit-summary-text").props.children).toBe("Tóm tắt thử.");
    fireEvent.press(screen.getByTestId("guide-fit-summary-remove"));
    expect(onRemove).toHaveBeenCalledTimes(1);
  });
});

describe("carry-over controls", () => {
  it("the row toggles and goes back", () => {
    const onToggle = jest.fn(); const onBack = jest.fn();
    const screen = render(<GuideFitCarryRow language="vi" ticked onToggle={onToggle} onBack={onBack} />);
    fireEvent(screen.getByTestId("guide-fit-carry-switch"), "valueChange", false);
    fireEvent.press(screen.getByTestId("guide-fit-back"));
    expect(onToggle).toHaveBeenCalledWith(false);
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it("the line lets the person view or remove what is carried", () => {
    const onView = jest.fn(); const onRemove = jest.fn();
    const screen = render(<GuideFitCarryLine language="vi" onView={onView} onRemove={onRemove} />);
    fireEvent.press(screen.getByTestId("guide-fit-carry-view"));
    fireEvent.press(screen.getByTestId("guide-fit-carry-remove"));
    expect(onView).toHaveBeenCalledTimes(1);
    expect(onRemove).toHaveBeenCalledTimes(1);
  });
});

describe("settings row", () => {
  it("shows the switch state, the data link only while on, and says nothing is read while off", () => {
    const onToggle = jest.fn();
    const on = render(<GuideFitSettingRow language="vi" enabled onToggle={onToggle} onOpenData={noop} />);
    expect(on.getByTestId("profile-guide-fit-link")).toBeTruthy();
    fireEvent(on.getByTestId("profile-guide-fit-switch"), "valueChange", false);
    expect(onToggle).toHaveBeenCalledWith(false);
    const off = render(<GuideFitSettingRow language="vi" enabled={false} onToggle={onToggle} onOpenData={noop} />);
    expect(JSON.stringify(off.toJSON())).toContain(guideFitText("GF-40", "vi").slice(0, 20));
  });

  it("appears in the profile only when the screen provides it", () => {
    const props: ProfileHomeProps = {
      language: "vi", name: "Linh", signLabel: "Song Ngư", memberSince: "27/10/2026", stats: { streak: 1, journal: 1, readings: 1 },
      goals: "x", tone: "y", birth: "2000-03-15", languageLabel: "Tiếng Việt", reminder: { enabled: false, hour: 8, minute: 0 },
      onReminderChange: noop, onEdit: noop, onPreferences: noop, onBirth: noop, onNotifications: noop, onPrivacy: noop, onUsage: noop,
      onAccount: noop, onHelp: noop, onLegal: noop, onSignOut: noop, version: "0.1.3"
    };
    expect(render(<ProfileHome {...props} />).queryByTestId("profile-guide-fit-row")).toBeNull();
    const withRow = render(<ProfileHome {...props} guideFit={{ enabled: true, onToggle: noop, onOpenData: noop }} />);
    expect(withRow.getByTestId("profile-guide-fit-row")).toBeTruthy();
  });
});

describe("PersonaChatRoom with suggestions", () => {
  const messages = [
    { id: "u1", personaId: "p", role: "user" as const, text: "Mình phân vân chuyện đổi việc.", createdAt: "2026-12-08" },
    { id: "g1", personaId: "p", role: "guide" as const, text: "Bạn đang cân nhắc điều gì?", createdAt: "2026-12-08" },
    { id: "u2", personaId: "p", role: "user" as const, text: "Mình sợ mất ổn định.", createdAt: "2026-12-08" },
    { id: "g2", personaId: "p", role: "guide" as const, text: "Nỗi sợ ấy có thật.", createdAt: "2026-12-08" }
  ];
  const chipProps = (overrides: Partial<NonNullable<GuideFitRoomProps["chip"]>> = {}): NonNullable<GuideFitRoomProps["chip"]> => ({
    afterMessageId: "g2", variant: "name", guideName: "Marcus", guideLine: "Điềm tĩnh", avatar: { uri: "a.png" }, showHint: false,
    onOpen: jest.fn(), onStay: jest.fn(), onTurnOff: jest.fn(), ...overrides
  });
  const room = (guideFit: GuideFitRoomProps | undefined, extra: Record<string, unknown> = {}) => render(
    <PersonaChatRoom
      chatError="" chatGenerating={false}
      copy={{ askSomething: "Hỏi", generatingAnswer: "Đang nghe", newChat: "Mới", report: "Báo", retry: "Thử lại", save: "Lưu" }}
      input="" language="vi" messages={messages} activeSessionId="s1"
      onBack={noop} onChangeInput={noop} onNewChat={noop} onReport={noop} onResumeSession={noop} onRetry={noop}
      onSaveLastInsight={noop} onSaveMessage={noop} onSend={noop}
      personaName="Seneca" personaPrompts={[]} personaThumbnail={{ uri: "p.png" }} personaTransparency="AI"
      sessionSummaries={[]} guideFit={guideFit} {...extra}
    />
  );

  it("shows no chip when the room has no guide-fit props (the room is as before)", () => {
    expect(room(undefined).queryByTestId("guide-fit-chip")).toBeNull();
  });

  it("shows the chip under the last guide message", () => {
    expect(room({ chip: chipProps() }).getByTestId("guide-fit-chip")).toBeTruthy();
  });

  it("drops the chip once a newer message exists, while a reply is generating, or while the person types", () => {
    expect(room({ chip: chipProps({ afterMessageId: "g1" }) }).queryByTestId("guide-fit-chip")).toBeNull();
    expect(room({ chip: chipProps() }, { chatGenerating: true }).queryByTestId("guide-fit-chip")).toBeNull();
    expect(room({ chip: chipProps() }, { input: "đang gõ" }).queryByTestId("guide-fit-chip")).toBeNull();
  });

  it("shows the carry row only while the room is empty, and the notice only when asked", () => {
    const carry = { showRow: true, ticked: true, onToggle: jest.fn(), onBack: jest.fn(), onRemoveSummary: jest.fn(), summaryText: "Tóm tắt" };
    expect(room({ carry }, { messages: [] }).getByTestId("guide-fit-carry-row")).toBeTruthy();
    expect(room({ carry: { ...carry, showRow: false } }, { messages: [] }).queryByTestId("guide-fit-carry-row")).toBeNull();
    expect(room({ carry }, { messages: [] }).getByTestId("guide-fit-carry-line")).toBeTruthy();
    expect(room({ carry: { ...carry, summaryText: undefined } }, { messages: [] }).queryByTestId("guide-fit-carry-line")).toBeNull();
    expect(room(undefined).queryByTestId("guide-fit-notice-ok")).toBeNull();
    expect(room({ notice: { onGotIt: jest.fn(), onTurnOff: jest.fn(), onDismiss: jest.fn(), onOpenData: jest.fn() } }).getByTestId("guide-fit-notice-ok")).toBeTruthy();
  });
});
