import React from "react";
import { StyleSheet } from "react-native";
import { render } from "@testing-library/react-native";
import { AdaptiveNavigation } from "../a2ui/AdaptiveNavigation";
import { ChatHub, resetChatHubMemory } from "../features/chat/ChatHub";
import { ProfileHome } from "../features/profile/ProfileHome";
import { TarotResultDock } from "../features/tarot/TarotResultView";

// Approved boards of 24/12/2026, 150% frames: rows instead of columns, words wrap instead of being cut.
const mockWindow = { fontScale: 1, height: 800, scale: 2, width: 360 };
jest.mock("react-native/Libraries/Utilities/useWindowDimensions", () => ({ __esModule: true, default: () => mockWindow }));
const phone = (fontScale: number, width = 360) => Object.assign(mockWindow, { fontScale, width });
const flat = (node: { props: { style?: unknown } }) => StyleSheet.flatten(node.props.style as never) as Record<string, unknown>;
const none = () => undefined;

const dock = () => {
  const screen = render(<TarotResultDock language="vi" onSave={none} onAskFurther={none} onShare={none} onReport={none} />);
  return flat(screen.getByRole("button", { name: "Lưu trải bài" }));
};

test("the Tarot dock gives Save its own row at large text and on a narrow phone, and no button has a fixed height", () => {
  phone(1);
  expect(dock()).toMatchObject({ minHeight: 52 });
  expect(dock().flexBasis).toBeUndefined();
  phone(1.5);
  expect(dock()).toMatchObject({ flexBasis: "100%", minHeight: 52 });
  expect(dock().height).toBeUndefined();
  phone(1, 320);
  expect(dock().flexBasis).toBe("100%");
});

test("tab labels are 12, grow to 13 at most on one line, and shrink before they are cut", () => {
  const screen = render(<AdaptiveNavigation items={[{ id: "chat", label: "Trò chuyện", icon: "chatbubble-outline" }]} selected="chat" mode="bottom" onSelect={none} />);
  const label = screen.getByText("Trò chuyện");
  expect(flat(label).fontSize).toBe(12);
  expect(label.props.maxFontSizeMultiplier * 12).toBeCloseTo(13);
  expect(label.props).toMatchObject({ adjustsFontSizeToFit: true, numberOfLines: 1 });
});

test("Chat lists its suggestions as rows and stops cutting text at large text", () => {
  const hub = () => {
    resetChatHubMemory();
    return render(<ChatHub language="vi" councilThumbnails={[]} matches={() => true} onOracle={none} onCouncil={none} onOpenGuide={none}
      forYou={[{ key: "a", name: "Ines", line: "Tiếp tục cuộc trò chuyện", ai: true, onPress: none }]}
      guides={[{ id: "figure-laozi", name: "Lão Tử", tagline: "Mềm thắng cứng", thumbnail: { uri: "https://example.com/a.png" }, comingSoon: false, shelf: "masters", fitWhen: "Hợp khi bạn mệt" }]} />);
  };
  phone(1);
  let screen = hub();
  expect(screen.getByText("Hợp khi bạn mệt").props.numberOfLines).toBe(3);
  phone(1.5);
  screen = hub();
  for (const words of ["Ines", "Tiếp tục cuộc trò chuyện", "Lão Tử", "Mềm thắng cứng", "Hợp khi bạn mệt"]) {
    expect(screen.getByText(words).props.numberOfLines).toBeUndefined();
  }
  // flex: 0, not only another direction: with flex 1 left on, a row in a column has no height on a phone.
  expect(flat(screen.getByLabelText("Ines AI. Tiếp tục cuộc trò chuyện"))).toMatchObject({ flex: 0, flexDirection: "row" });
});

test("Me shows a whole row description at large text", () => {
  const goals = "Tình yêu, Công việc, Hiểu bản thân, Gia đình và những điều muốn buông";
  const me = () => render(<ProfileHome language="vi" name="Linh" stats={{ streak: 0, journal: 0, readings: 0 }} goals={goals} tone="Dịu dàng" birth="2000-03-15" languageLabel="Tiếng Việt"
    reminder={{ enabled: false, hour: 8, minute: 0 }} onReminderChange={none} onEdit={none} onPreferences={none} onBirth={none} onNotifications={none} onPrivacy={none} onUsage={none}
    onAccount={none} onHelp={none} onLegal={none} onSignOut={none} version="0.1.3" />).getByText(new RegExp("Công việc"));
  phone(1);
  expect(me().props.numberOfLines).toBe(2);
  phone(1.5);
  expect(me().props.numberOfLines).toBeUndefined();
});
