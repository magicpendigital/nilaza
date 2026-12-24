import React from "react";
import { fireEvent, render } from "@testing-library/react-native";
import { ChatHub, relativeDayLabel, resetChatHubMemory, shelfCounterLabel, type HubForYou, type HubGuide } from "../ChatHub";

const ids = [
  "archetype-the-love-oracle", "archetype-inner-child-healer", "archetype-the-mystic", "archetype-the-astrologer",
  "book-dhammapada", "book-i-ching", "figure-aristotle", "figure-laozi", "figure-sun-tzu"
];
const tags: Record<string, string[]> = {
  "archetype-the-love-oracle": ["love"],
  "archetype-inner-child-healer": ["tired", "calm"],
  "archetype-the-mystic": ["love", "self"],
  "archetype-the-astrologer": ["astrology"],
  "book-dhammapada": ["tired", "calm"],
  "book-i-ching": ["decision"],
  "figure-aristotle": ["work", "decision"],
  "figure-laozi": ["tired", "calm"],
  "figure-sun-tzu": ["work", "decision"]
};
const guides: HubGuide[] = ids.map((id) => ({
  id,
  name: id === "figure-sun-tzu" ? "Tôn Tử" : id,
  tagline: `tagline of ${id}`,
  thumbnail: { uri: `https://example.com/${id}.png` },
  comingSoon: id === "figure-sun-tzu",
  shelf: id.startsWith("figure-") ? "masters" : id.startsWith("book-") ? "books" : "nilaza",
  role: `role ${id}`,
  voice: "giọng",
  accent: "#E59BB0",
  fitWhen: `Hợp khi ${id}`,
  needTags: tags[id]
}));
const forYou: HubForYou[] = [
  { key: "a", name: "Ines", line: "Tiếp tục · hôm qua", ai: true, onPress: jest.fn() },
  { key: "b", name: "Noa", line: "Khi cần nghỉ một chút", ai: true, onPress: jest.fn() }
];

beforeEach(() => resetChatHubMemory());

function renderHub(overrides: Partial<React.ComponentProps<typeof ChatHub>> = {}) {
  const props: React.ComponentProps<typeof ChatHub> = {
    language: "vi",
    forYou,
    councilThumbnails: [],
    guides,
    matches: (id, query) => id.includes(query),
    onOracle: jest.fn(),
    onCouncil: jest.fn(),
    onOpenGuide: jest.fn(),
    ...overrides
  };
  return { props, screen: render(<ChatHub {...props} />) };
}

test("the hub follows board v4: search, need chips, for-you strip, Oracle, shelves, council", () => {
  const { props, screen } = renderHub();
  expect(screen.getByText("Trò chuyện")).toBeTruthy();
  expect(screen.getByPlaceholderText("Tìm người dẫn")).toBeTruthy();
  for (const label of ["Tất cả", "Tình cảm", "Công việc", "Quyết định", "Mệt mỏi", "Thêm 4"]) expect(screen.getByText(label)).toBeTruthy();
  expect(screen.getByText("Dành cho bạn lúc này")).toBeTruthy();
  expect(screen.getByText("Tiếp tục · hôm qua")).toBeTruthy();
  fireEvent.press(screen.getByText("Chưa biết hỏi ai? Kể trước đã"));
  expect(props.onOracle).toHaveBeenCalled();
  for (const shelf of ["Bậc thầy xưa", "Người dẫn của Nilaza", "Tủ sách"]) expect(screen.getByText(shelf)).toBeTruthy();
  fireEvent.press(screen.getByText("Hội đồng"));
  expect(props.onCouncil).toHaveBeenCalled();
  fireEvent.press(screen.getByText("archetype-the-mystic"));
  expect(props.onOpenGuide).toHaveBeenCalledWith("archetype-the-mystic");
});

test("a card has four lines: role · voice, name with AI, nickname, and when it fits", () => {
  const { screen } = renderHub();
  expect(screen.getByText("role figure-aristotle · giọng")).toBeTruthy();
  expect(screen.getByText("tagline of figure-aristotle")).toBeTruthy();
  expect(screen.getByText("Hợp khi figure-aristotle")).toBeTruthy();
  expect(screen.getByTestId("hub-dot-figure-aristotle")).toBeTruthy();
  // A guide that is not yet available says so instead of its nickname.
  expect(screen.getByText("Sắp ra mắt")).toBeTruthy();
});

test("a need chip filters, counts the result, and hides the strip", () => {
  const { screen } = renderHub();
  fireEvent.press(screen.getByText("Tình cảm"));
  expect(screen.getByText("2 người hợp với điều này")).toBeTruthy();
  expect(screen.getByText("archetype-the-love-oracle")).toBeTruthy();
  expect(screen.queryByText("figure-aristotle")).toBeNull();
  expect(screen.queryByText("Dành cho bạn lúc này")).toBeNull();
  fireEvent.press(screen.getByText("Tất cả"));
  expect(screen.getByText("Dành cho bạn lúc này")).toBeTruthy();
});

test("«Thêm 4» opens the four other needs and «Thu gọn» closes them", () => {
  const { screen } = renderHub();
  expect(screen.queryByText("Bình tâm")).toBeNull();
  fireEvent.press(screen.getByText("Thêm 4"));
  for (const label of ["Bình tâm", "Hiểu mình", "Gia đình", "Chiêm tinh", "Thu gọn"]) expect(screen.getByText(label)).toBeTruthy();
  fireEvent.press(screen.getByText("Chiêm tinh"));
  expect(screen.getByText("archetype-the-astrologer")).toBeTruthy();
  expect(screen.queryByText("archetype-the-mystic")).toBeNull();
});

test("the Council entry appears with the Work and Decision filters", () => {
  const { screen } = renderHub();
  fireEvent.press(screen.getByText("Quyết định"));
  expect(screen.getByText("Hội đồng")).toBeTruthy();
  fireEvent.press(screen.getByText("Mệt mỏi"));
  expect(screen.queryByText("Hội đồng")).toBeNull();
});

test("search counts matches, and an empty search explains itself and offers to clear", () => {
  const { screen } = renderHub();
  const input = screen.getByPlaceholderText("Tìm người dẫn");
  fireEvent.changeText(input, "laozi");
  expect(screen.getByText("1 người dẫn khớp «laozi»")).toBeTruthy();
  expect(screen.getByText("figure-laozi")).toBeTruthy();
  expect(screen.queryByText("figure-aristotle")).toBeNull();
  expect(screen.queryByText("Dành cho bạn lúc này")).toBeNull();
  fireEvent.changeText(input, "tiền bạc");
  expect(screen.getByText("Chưa tìm thấy «tiền bạc»")).toBeTruthy();
  expect(screen.getByText("Thử tìm bằng tên người dẫn, hoặc xóa chữ để chọn điều bạn đang cần.")).toBeTruthy();
  fireEvent.press(screen.getByText("Xóa chữ đang tìm"));
  expect(screen.getByText("Bậc thầy xưa")).toBeTruthy();
});

test("the chosen need survives leaving the hub and coming back (device test 28/11)", () => {
  const first = renderHub();
  fireEvent.press(first.screen.getByText("Tình cảm"));
  first.screen.unmount();
  const second = renderHub();
  expect(second.screen.getByText("archetype-the-love-oracle")).toBeTruthy();
  expect(second.screen.queryByText("archetype-the-mystic")).toBeTruthy(); // love tag too
  expect(second.screen.queryByText("figure-aristotle")).toBeNull();
});

test("relative day labels", () => {
  const now = new Date("2026-10-31T10:00:00");
  expect(relativeDayLabel("2026-10-31T08:00:00", now, "vi")).toBe("hôm nay");
  expect(relativeDayLabel("2026-10-30T23:00:00", now, "vi")).toBe("hôm qua");
  expect(relativeDayLabel("2026-10-27T09:00:00", now, "vi")).toBe("4 ngày trước");
});

test("book cards say they are books without relying on colour, and borrowed art is tinted", () => {
  const bookGuides: HubGuide[] = [
    { id: "book-i-ching", name: "Kinh Dịch", tagline: "Nhìn thay đổi như chu kỳ", thumbnail: { uri: "b.png" }, comingSoon: false, kind: "book", artTint: "#7FA6A3", shelf: "books" },
    { id: "figure-laozi", name: "Lão Tử", tagline: "Thuận tự nhiên", thumbnail: { uri: "c.png" }, comingSoon: false, kind: "guide", shelf: "masters" }
  ];
  const { screen } = renderHub({ guides: bookGuides, matches: () => true });
  expect(screen.getByLabelText("Sách: Kinh Dịch AI. Nhìn thay đổi như chu kỳ")).toBeTruthy();
  expect(screen.getByLabelText("Lão Tử AI. Thuận tự nhiên")).toBeTruthy();
  expect(screen.getByTestId("hub-art-tint-book-i-ching")).toBeTruthy();
  expect(screen.queryByTestId("hub-art-tint-figure-laozi")).toBeNull();
});

test("guides sit on three shelves with a plain counter when no plan labels are shown", () => {
  const { screen } = renderHub();
  expect(screen.getByText("3 người dẫn")).toBeTruthy(); // masters: Aristotle, Lão Tử, Tôn Tử
  expect(screen.getByText("2 người dẫn")).toBeTruthy(); // books
  expect(screen.getByText("4 người dẫn")).toBeTruthy(); // Nilaza guides
  expect(screen.queryByText(/miễn phí/i)).toBeNull();
  expect(screen.queryByText(/free/i)).toBeNull();
});

test("a free account that can buy Premium sees Premium labels, counters with plan words, and open guides first", () => {
  const labelled = guides.map((guide) => ({ ...guide, comingSoon: false, premiumLocked: guide.id === "figure-aristotle" || guide.id === "figure-sun-tzu" }));
  const { screen } = renderHub({ guides: labelled, showPlanLabels: true });
  expect(screen.getByText("1 miễn phí · 2 cần Premium")).toBeTruthy();
  expect(screen.getByText("4 miễn phí")).toBeTruthy();
  expect(screen.getByTestId("hub-lock-figure-aristotle")).toBeTruthy();
  expect(screen.queryByTestId("hub-lock-figure-laozi")).toBeNull();
  expect(screen.getByLabelText(/^figure-aristotle AI\. tagline of figure-aristotle.*Cần Premium, chạm để xem trước$/)).toBeTruthy();
  const masters = screen.getAllByRole("button").map((node) => String(node.props.accessibilityLabel ?? "")).filter((label) => label.startsWith("figure-") || label.startsWith("Tôn Tử"));
  expect(masters[0]).toMatch(/^figure-laozi/);
  expect(masters[masters.length - 1]).toMatch(/Cần Premium/);
});

test("a Premium account sees no plan words and no lock label anywhere", () => {
  const { screen } = renderHub({ showPlanLabels: false });
  expect(screen.queryByText("Premium")).toBeNull();
  expect(screen.queryByText(/miễn phí|đã mở|Miễn phí/)).toBeNull();
  expect(screen.queryByTestId("hub-lock-figure-sun-tzu")).toBeNull();
});

test("shelf counters follow the account type in Vietnamese and English", () => {
  expect(shelfCounterLabel(5, 2, true, "vi")).toBe("3 miễn phí · 2 cần Premium");
  expect(shelfCounterLabel(6, 0, true, "vi")).toBe("6 miễn phí");
  expect(shelfCounterLabel(2, 2, true, "vi")).toBe("2 cần Premium");
  expect(shelfCounterLabel(5, 0, false, "vi")).toBe("5 người dẫn");
  expect(shelfCounterLabel(5, 2, true, "en")).toBe("3 free · 2 need Premium");
  expect(shelfCounterLabel(1, 0, false, "en")).toBe("1 guide");
});

test("English copy", () => {
  const { screen } = renderHub({ language: "en", forYou: [{ key: "a", name: "Ines", line: "Continue · yesterday", ai: true, onPress: jest.fn() }] });
  expect(screen.getByText("Chat")).toBeTruthy();
  expect(screen.getByText("For you right now")).toBeTruthy();
  expect(screen.getByText("Not sure who to ask? Tell it first")).toBeTruthy();
  expect(screen.getByText("More 4")).toBeTruthy();
});

test("the clear button's press area stays out of the search box text", () => {
  const { screen } = renderHub();
  fireEvent.changeText(screen.getByLabelText("Tìm người dẫn"), "zzz");
  const { left, right, top, bottom } = screen.getByLabelText("Xóa chữ đang tìm").props.hitSlop;
  expect(left).toBeLessThanOrEqual(10); // the gap between the text and the button
  expect(18 + left + right).toBe(48);
  expect(18 + top + bottom).toBe(48);
});
