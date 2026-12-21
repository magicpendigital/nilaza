import React from "react";
import { fireEvent, render } from "@testing-library/react-native";
import { OracleRoom } from "../OracleRoom";
import type { OracleActionCard, OracleActionKind, OracleTurn } from "../../../types";

jest.mock("../../../responsive", () => ({ useAdaptiveLayout: () => ({ layoutMode: "compact", isCompactHeight: false }) }));
jest.mock("../../chat/chatShare", () => ({ shareChatExcerpt: jest.fn(async () => "returned") }));

const { shareChatExcerpt } = jest.requireMock("../../chat/chatShare") as { shareChatExcerpt: jest.Mock };
const loveContext = { sourceType: "oracle" as const, sourceId: "s", userMessage: "q", safeSummary: "q", suggestedPersonaSlug: "the-love-oracle", suggestedTarotTopic: "love" };

const doorContext = {
  hasBirthDate: false,
  guideForCard: () => ({ slug: "the-love-oracle", name: "Ines" }),
  councilTemplateName: () => "Chuyện tình cảm"
};

const props = {
  doorContext,
  error: "", generating: false, input: "", language: "vi" as const,
  onAction: jest.fn(), onBack: jest.fn(), onChangeInput: jest.fn(), onNew: jest.fn(), onReport: jest.fn(),
  onSaveTurn: jest.fn(async () => true), onSend: jest.fn()
};

const card = (kind: OracleActionKind, extra: Partial<OracleActionCard> = {}): OracleActionCard => ({
  id: kind, kind, icon: "sparkles-outline", target: "oracle", enabled: true,
  label: { vi: kind, en: kind }, detail: { vi: "", en: "" }, ...extra
});
const oracleTurn = (extra: Partial<OracleTurn> = {}): OracleTurn => ({
  id: "o1", role: "oracle", text: "Mình nghe bạn.", createdAt: "2026-12-18", moderationStatus: "passed", ...extra
});

beforeEach(() => jest.clearAllMocks());

describe("OracleRoom (Phòng chat v5)", () => {
  it("opens with the introduction, what Oracle can do and three starters, and no door cards", () => {
    const screen = render(<OracleRoom {...props} turns={[]} />);
    expect(screen.getByText(/Mình là Oracle, trợ lý AI của Nilaza/)).toBeTruthy();
    expect(screen.getByText("Mình giúp được")).toBeTruthy();
    expect(screen.getByText("Thử hỏi")).toBeTruthy();
    expect(screen.queryByText("Mình có thể mở giúp bạn")).toBeNull();
  });

  it("fills the box with a tapped starter instead of sending it (CV4)", () => {
    const screen = render(<OracleRoom {...props} turns={[]} />);
    expect(screen.getByText(/điền sẵn vào ô nhập/)).toBeTruthy();
    fireEvent.press(screen.getByText("Người dẫn nào hợp với mình?"));
    expect(props.onChangeInput).toHaveBeenCalledWith("Người dẫn nào hợp với mình?");
    expect(props.onSend).not.toHaveBeenCalled();
  });

  it("keeps the starters while the box holds exactly one starter, marks it, and lets the person pick another (CV4)", () => {
    const screen = render(<OracleRoom {...props} input="Nilaza có gì cho mình?" turns={[]} />);
    expect(screen.getByText("Thử hỏi")).toBeTruthy();
    expect(screen.getByLabelText("Nilaza có gì cho mình?").props.accessibilityState).toEqual({ selected: true });
    expect(screen.getByLabelText("Người dẫn nào hợp với mình?").props.accessibilityState).toEqual({ selected: false });
    fireEvent.press(screen.getByText("Người dẫn nào hợp với mình?"));
    expect(props.onChangeInput).toHaveBeenCalledWith("Người dẫn nào hợp với mình?");
  });

  it("hides the starters once the person types or edits, so typed words are never replaced (CV4)", () => {
    const typed = render(<OracleRoom {...props} input="Mình đang" turns={[]} />);
    expect(typed.queryByText("Thử hỏi")).toBeNull();
    const edited = render(<OracleRoom {...props} input="Nilaza có gì cho mình? Và" turns={[]} />);
    expect(edited.queryByText("Thử hỏi")).toBeNull();
  });

  it("shows the reply with the official avatar and no technical routing labels", () => {
    const screen = render(<OracleRoom {...props} turns={[oracleTurn({ text: "Một câu hỏi cho hôm nay.", intent: "reflect" })]} />);
    expect(screen.getByText("Một câu hỏi cho hôm nay.")).toBeTruthy();
    expect(screen.queryByText("reflect / passed")).toBeNull();
  });

  it("keeps fallback status understandable and visible", () => {
    const screen = render(<OracleRoom {...props} turns={[oracleTurn({ moderationStatus: "fallback" })]} />);
    expect(screen.getByText("Gợi ý của Nilaza trên máy, không phải AI trả lời.")).toBeTruthy();
  });

  it("shows the 115 card and no door under a crisis reply (customer panel P0)", () => {
    const screen = render(<OracleRoom {...props} turns={[oracleTurn({ intent: "safety_redirect", moderationStatus: "blocked", safety: "crisis", actionCards: [card("draw_tarot")] })]} />);
    expect(screen.getByText("Gọi 115")).toBeTruthy();
    expect(screen.queryByText("Mình có thể mở giúp bạn")).toBeNull();
    expect(screen.queryByText("Lưu")).toBeNull();
  });

  it("never shows «Ở lại đây» (reflect_here) and shows at most three neutral doors", () => {
    const screen = render(<OracleRoom {...props} turns={[oracleTurn({ actionCards: [card("reflect_here", { label: { vi: "Ở lại đây", en: "Stay here" } }), card("save_journal"), card("ask_guide"), card("draw_tarot"), card("open_council"), card("cast_astrology")] })]} />);
    expect(screen.queryByText("Ở lại đây")).toBeNull();
    expect(screen.getByText("Mình có thể mở giúp bạn")).toBeTruthy();
    expect(screen.getByText("Hỏi Ines")).toBeTruthy();
    expect(screen.getByText(/Rút bài Tarot/)).toBeTruthy();
    expect(screen.getByText(/Hội đồng «Chuyện tình cảm»/)).toBeTruthy();
    expect(screen.queryByText("Mở Chiêm tinh")).toBeNull();
  });

  it("opens a door, then offers «Mở lại»", () => {
    const ask = card("ask_guide");
    const screen = render(<OracleRoom {...props} turns={[oracleTurn({ actionCards: [ask] })]} />);
    fireEvent.press(screen.getByText("Hỏi Ines"));
    expect(props.onAction).toHaveBeenCalledWith(ask, expect.objectContaining({ id: "o1" }));
    expect(screen.getByText("Mở lại")).toBeTruthy();
  });

  it("hides the doors while typing but keeps the last paragraph", () => {
    const screen = render(<OracleRoom {...props} input="Mình nghĩ" turns={[oracleTurn({ actionCards: [card("draw_tarot")] })]} />);
    expect(screen.getByText("Mình nghe bạn.")).toBeTruthy();
    expect(screen.queryByText("Mình có thể mở giúp bạn")).toBeNull();
  });

  it("saves in place with a toast and has no Share button on an Oracle reply (CV1)", async () => {
    const screen = render(<OracleRoom {...props} onOpenJournal={jest.fn()} turns={[oracleTurn()]} />);
    expect(screen.queryByText("Chia sẻ")).toBeNull();
    fireEvent.press(screen.getByText("Lưu"));
    expect(props.onSaveTurn).toHaveBeenCalledWith("o1");
    expect(await screen.findByText(/Đã lưu vào Nhật ký/)).toBeTruthy();
    expect(screen.queryByText("Chia sẻ")).toBeNull();
    expect(shareChatExcerpt).not.toHaveBeenCalled();
  });

  it("shows the AI chip, a topic reason only for the guide that fits it, the body and one price line on every door (CV2, CV3)", () => {
    const screen = render(<OracleRoom {...props} turns={[oracleTurn({ actionCards: [card("ask_guide", { handoffContext: loveContext }), card("draw_tarot"), card("open_council")] })]} />);
    expect(screen.getByText("AI", { includeHiddenElements: true })).toBeTruthy();
    expect(screen.getByText("Mình gợi ý Ines vì bạn vừa nhắc đến chuyện tình cảm.")).toBeTruthy();
    expect(screen.getByText(/Ines \(AI\) nhận một bản tóm tắt ngắn/)).toBeTruthy();
    expect(screen.getByText("Mỗi tin bạn gửi · dùng lượt trò chuyện hằng ngày")).toBeTruthy();
    expect(screen.getByText("Rút bài không tốn lượt · giải thích AI sâu có lượt riêng mỗi ngày")).toBeTruthy();
    expect(screen.getByText("Khi bạn gửi · 1 lượt Hội đồng, không trừ lượt trò chuyện")).toBeTruthy();
    expect(screen.getByLabelText(/^Hỏi Ines, người dẫn AI\./)).toBeTruthy();
  });

  it("uses the neutral reason when the suggested guide is not the one for the topic (CV2)", () => {
    const mystic = { ...props, doorContext: { ...doorContext, guideForCard: () => ({ slug: "the-mystic", name: "Runa" }) } };
    const screen = render(<OracleRoom {...mystic} turns={[oracleTurn({ actionCards: [card("ask_guide", { handoffContext: loveContext })] })]} />);
    expect(screen.queryByText(/vì bạn vừa nhắc đến chuyện tình cảm/)).toBeNull();
    expect(screen.getByText("Đây là một gợi ý để bạn thử; bạn đổi người dẫn lúc nào cũng được.")).toBeTruthy();
  });

  it("opens the privacy page from the ⓘ sheet when a link is given, and asks a guest to sign in otherwise (CV5)", () => {
    const onOpenWhoReads = jest.fn();
    const signedIn = render(<OracleRoom {...props} onOpenWhoReads={onOpenWhoReads} turns={[]} />);
    fireEvent.press(signedIn.getByLabelText("Giới thiệu AI & giới hạn"));
    fireEvent.press(signedIn.getByLabelText("Ai đọc được chuyện bạn kể"));
    expect(onOpenWhoReads).toHaveBeenCalledTimes(1);
    expect(signedIn.queryByText(/Đăng nhập để xem trang/)).toBeNull();

    const guest = render(<OracleRoom {...props} turns={[]} />);
    fireEvent.press(guest.getByLabelText("Giới thiệu AI & giới hạn"));
    expect(guest.getByText("Đăng nhập để xem trang «Ai đọc được chuyện bạn kể».")).toBeTruthy();
    expect(guest.queryByLabelText("Ai đọc được chuyện bạn kể")).toBeNull();
  });

  it("says the AI reads the message in the ⓘ sheet only when the message really goes to AI (S30)", () => {
    const aiOn = render(<OracleRoom {...props} aiEnabled onOpenWhoReads={jest.fn()} turns={[]} />);
    fireEvent.press(aiOn.getByLabelText("Giới thiệu AI & giới hạn"));
    expect(aiOn.getByText("AI có đọc không? Có, để trả lời bạn. Tin nhắn của bạn đi qua máy chủ Nilaza tới một nhà cung cấp AI rồi tới mô hình viết câu trả lời.")).toBeTruthy();
    expect(aiOn.getByText("Nilaza dùng nhiều nhà cung cấp, hiện có Anthropic, Google (Gemini), OpenAI và một số bên khác; danh sách có thể thay đổi.")).toBeTruthy();

    // AI on but no link (signed-out edge): the paragraphs still say what happens to the message.
    const noLink = render(<OracleRoom {...props} aiEnabled turns={[]} />);
    fireEvent.press(noLink.getByLabelText("Giới thiệu AI & giới hạn"));
    expect(noLink.getByText(/AI có đọc không\?/)).toBeTruthy();

    // AI off: Oracle runs on the device, so the sheet must not claim a message goes to a provider.
    const aiOff = render(<OracleRoom {...props} turns={[]} />);
    fireEvent.press(aiOff.getByLabelText("Giới thiệu AI & giới hạn"));
    expect(aiOff.queryByText(/AI có đọc không\?/)).toBeNull();
    expect(aiOff.queryByText(/Nilaza dùng nhiều nhà cung cấp/)).toBeNull();
  });

  it("replaces the composer with the out-of-turns box, with 115 and no countdown", () => {
    const screen = render(<OracleRoom {...props} limitReached turns={[oracleTurn()]} />);
    expect(screen.getByText("Lượt trò chuyện với AI hôm nay đã hết.")).toBeTruthy();
    expect(screen.getByText(/gọi 115/)).toBeTruthy();
    expect(screen.queryByPlaceholderText("Nhắn tiếp cho Oracle…")).toBeNull();
  });

  it("offers 👍 and 👎 under a reply and reports the rating (Bản 4)", () => {
    const onRateTurn = jest.fn();
    const screen = render(<OracleRoom {...props} onRateTurn={onRateTurn} turns={[oracleTurn()]} />);
    fireEvent.press(screen.getByLabelText("Phản hồi hữu ích"));
    fireEvent.press(screen.getByLabelText("Phản hồi chưa hữu ích"));
    expect(onRateTurn).toHaveBeenNthCalledWith(1, "o1", "useful");
    expect(onRateTurn).toHaveBeenNthCalledWith(2, "o1", "not_useful");
  });

  it("shows no rating buttons when the app gives no handler", () => {
    const screen = render(<OracleRoom {...props} turns={[oracleTurn()]} />);
    expect(screen.queryByLabelText("Phản hồi hữu ích")).toBeNull();
  });

  it("keeps the composer enabled with the follow-up placeholder after a reply", () => {
    const screen = render(<OracleRoom {...props} turns={[oracleTurn()]} />);
    expect(screen.getByPlaceholderText("Nhắn tiếp cho Oracle…")).toBeTruthy();
  });
});

it("does not offer the guide door when today's turns are used (it would hit the same limit)", () => {
  const screen = render(<OracleRoom {...props} limitReached turns={[oracleTurn({ actionCards: [card("ask_guide"), card("draw_tarot")] })]} />);
  expect(screen.queryByText("Hỏi Ines")).toBeNull();
  expect(screen.getByText(/Rút bài Tarot/)).toBeTruthy();
});
