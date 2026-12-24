import React from "react";
import { fireEvent, render } from "@testing-library/react-native";
import configData from "../../../../../../packages/agent-config/ai-council.json";
import figureData from "../../../../../../packages/content/data/personas-figures.json";
import archetypeData from "../../../../../../packages/content/data/personas-archetypes.json";
import type { AiCouncilTemplate, Persona } from "../../../types";
import { AiCouncilRoom, type AiCouncilRoomProps } from "../AiCouncilRoom";

jest.mock("../../../responsive", () => ({ useAdaptiveLayout: () => ({ layoutMode: "compact", isCompactHeight: false }) }));
jest.mock("../../chat/chatShare", () => ({ shareChatExcerpt: jest.fn(async () => "returned") }));

const { shareChatExcerpt } = jest.requireMock("../../chat/chatShare") as { shareChatExcerpt: jest.Mock };
const personas = [...figureData, ...archetypeData] as Persona[];
const templates = (configData as { councilTemplates: AiCouncilTemplate[] }).councilTemplates;
const guide = personas[0];

const longText = "Đây là câu đầu tiên của người dẫn. Đây là câu thứ hai, dài hơn, giải thích thêm vì sao điều này quan trọng với bạn.";

function props(extra: Partial<AiCouncilRoomProps> = {}): AiCouncilRoomProps {
  return {
    activeTemplates: templates,
    activeSessionId: "s1",
    councilFlow: [],
    customCouncilName: "",
    customCouncilTone: "balanced",
    customToneOptions: [],
    generating: false,
    synthesis: { consensus: "Cùng nhìn một hướng.", tensions: [], assumptions: [], nextStep: "Viết ra điều bạn muốn.", reflectionQuestion: "Điều gì làm bạn nhẹ hơn?" },
    getModeLabel: (value) => value,
    getPersonaThumbnail: () => ({ uri: "thumb" }),
    getSynthesisLabel: (value) => value,
    guestPersonaIds: [],
    guideDetails: [{ persona: guide, role: "Người quan sát", purpose: "" }],
    inviteCandidates: [],
    language: "vi",
    onAddGuide: jest.fn(),
    onBack: jest.fn(),
    onCustomCouncilNameChange: jest.fn(),
    onCustomCouncilToneChange: jest.fn(),
    onOpenGuideChat: jest.fn(),
    onQuestionChange: jest.fn(),
    onResumeSession: jest.fn(),
    onSaveCustomCouncil: jest.fn(),
    onSaveTranscript: jest.fn(),
    onSelectQuickReply: jest.fn(),
    onSelectTemplate: jest.fn(),
    onSend: jest.fn(),
    onStartNewSession: jest.fn(),
    onToggleGuest: jest.fn(),
    onToggleSetup: jest.fn(),
    participants: [],
    personas,
    question: "",
    quickReplies: [{ id: "q1", label: "Điều gì làm mình nhẹ hơn?" }, { id: "q2", label: "Thứ hai" }],
    sessionSummaries: [],
    setupExpanded: false,
    template: templates[0],
    thread: [
      { id: "u1", role: "user", text: "Mình đang rối." },
      { id: "g1", role: "guide", text: longText, persona: guide }
    ],
    ...extra
  };
}

beforeEach(() => jest.clearAllMocks());

describe("AiCouncilRoom (Phòng chat v5)", () => {
  it("shows one sentence per guide with «Đọc thêm», expanding on press", () => {
    const screen = render(<AiCouncilRoom {...props()} />);
    // «Đọc thêm» sits at the end of the same paragraph (Bản 4), so the excerpt and the link share one Text.
    expect(screen.getByText(/Đây là câu đầu tiên của người dẫn\./)).toBeTruthy();
    fireEvent.press(screen.getByText(/Đọc thêm/));
    expect(screen.getByText(new RegExp(longText.slice(0, 30)))).toBeTruthy();
    expect(screen.getByText(/Thu gọn/)).toBeTruthy();
  });

  it("keeps the synthesis visible with the bold lead and Lưu / Chia sẻ", () => {
    const p = props();
    const screen = render(<AiCouncilRoom {...p} />);
    expect(screen.getByText("Tổng hợp của Hội đồng")).toBeTruthy();
    expect(screen.getByText("Bước nhỏ tiếp theo:")).toBeTruthy();
    fireEvent.press(screen.getByText("Lưu"));
    expect(p.onSaveTranscript).toHaveBeenCalledTimes(1);
    fireEvent.press(screen.getByText("Chia sẻ"));
    expect(shareChatExcerpt).toHaveBeenCalledWith(expect.stringContaining("Viết ra điều bạn muốn."), "Hội đồng Nilaza");
  });

  it("offers a single follow-up chip, hidden while typing", () => {
    const screen = render(<AiCouncilRoom {...props()} />);
    expect(screen.getByText("Điều gì làm mình nhẹ hơn?")).toBeTruthy();
    expect(screen.queryByText("Thứ hai")).toBeNull();
    screen.rerender(<AiCouncilRoom {...props({ question: "Mình muốn hỏi" })} />);
    expect(screen.queryByText("Điều gì làm mình nhẹ hơn?")).toBeNull();
  });

  it("adds the «AI có đọc không?» paragraphs and the privacy link to the ⓘ sheet only for a signed-in person (S30)", () => {
    const onOpenWhoReads = jest.fn();
    const signedIn = render(<AiCouncilRoom {...props({ onOpenWhoReads })} />);
    fireEvent.press(signedIn.getByLabelText("Giới thiệu AI & giới hạn"));
    expect(signedIn.getByText(/^AI có đọc không\? Có, để trả lời bạn\./)).toBeTruthy();
    expect(signedIn.getByText("Nilaza dùng nhiều nhà cung cấp, hiện có Anthropic, Google (Gemini), OpenAI và một số bên khác; danh sách có thể thay đổi.")).toBeTruthy();
    fireEvent.press(signedIn.getByLabelText("Ai đọc được chuyện bạn kể"));
    expect(onOpenWhoReads).toHaveBeenCalledTimes(1);

    const guest = render(<AiCouncilRoom {...props()} />);
    fireEvent.press(guest.getByLabelText("Giới thiệu AI & giới hạn"));
    expect(guest.queryByText(/AI có đọc không\?/)).toBeNull();
    expect(guest.queryByLabelText("Ai đọc được chuyện bạn kể")).toBeNull();
  });

  it("swaps the composer for the out-of-turns box and shows «hết lượt hôm nay» in the header", () => {
    const onChatWithGuide = jest.fn();
    const screen = render(<AiCouncilRoom {...props({ limitReached: true, onChatWithGuide })} />);
    expect(screen.getByText("Hôm nay bạn đã dùng 1 lượt Hội đồng.")).toBeTruthy();
    expect(screen.getByText("AI mô phỏng · hết lượt hôm nay")).toBeTruthy();
    expect(screen.queryByPlaceholderText("Hỏi tiếp hội đồng…")).toBeNull();
    fireEvent.press(screen.getByText("Trò chuyện với một người dẫn"));
    expect(onChatWithGuide).toHaveBeenCalled();
  });
  it("shows the follow-up turns the server reports, and no number before the server has said", () => {
    expect(render(<AiCouncilRoom {...props()} />).getByText("AI mô phỏng")).toBeTruthy();
    expect(render(<AiCouncilRoom {...props({ turnsLeftToday: 3 })} />).getByText("AI mô phỏng · còn 3 lượt hỏi tiếp hôm nay")).toBeTruthy();
    expect(render(<AiCouncilRoom {...props({ turnsLeftToday: 0 })} />).getByText("AI mô phỏng · hết lượt hôm nay")).toBeTruthy();
  });
});
