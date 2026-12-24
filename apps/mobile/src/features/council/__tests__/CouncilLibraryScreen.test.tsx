import { fireEvent, render } from "@testing-library/react-native";

import aiCouncil from "../../../../../../packages/agent-config/ai-council.json";
import type { AiCouncilTemplate } from "../../../types";
import { CouncilLibraryScreen } from "../CouncilLibraryScreen";

const templates = aiCouncil.councilTemplates as unknown as AiCouncilTemplate[];

const props = (extra: Partial<Parameters<typeof CouncilLibraryScreen>[0]> = {}) => ({
  guideFor: (slug: string) => ({ name: slug }),
  language: "vi" as const,
  noneLeft: false,
  onBack: jest.fn(),
  onChatWithGuide: jest.fn(),
  onOpenEmptyRoom: jest.fn(),
  onOpenPreview: jest.fn(),
  onOpenRoom: jest.fn(),
  previewId: null,
  templates,
  ...extra
});

it("lists the two ready Councils and hides the drafts, with no plan labels", () => {
  const screen = render(<CouncilLibraryScreen {...props()} />);
  expect(screen.getByText("Hội đồng chuyện tình cảm")).toBeTruthy();
  expect(screen.getByText("Hội đồng sương mù sự nghiệp")).toBeTruthy();
  expect(screen.queryByText("Hội đồng gỡ overthinking")).toBeNull();
  expect(screen.queryByText("Hội đồng quyết định lớn")).toBeNull();
  expect(screen.queryByText(/Premium|Miễn phí cho|Plus/)).toBeNull();
});

it("a card opens the preview, and an example question fills the room", () => {
  const list = props();
  const screen = render(<CouncilLibraryScreen {...list} />);
  fireEvent.press(screen.getByLabelText("Hội đồng chuyện tình cảm"));
  expect(list.onOpenPreview).toHaveBeenCalledWith("love_confusion");
  screen.rerender(<CouncilLibraryScreen {...list} previewId="love_confusion" />);
  expect(screen.getByText("Ví dụ (người dùng giả định)")).toBeTruthy();
  fireEvent.press(screen.getByText("Mình muốn nói thật nhưng sợ làm họ buồn."));
  expect(list.onOpenRoom).toHaveBeenCalledWith("love_confusion", "Mình muốn nói thật nhưng sợ làm họ buồn.");
  fireEvent.press(screen.getByText("Mở phòng Hội đồng"));
  expect(list.onOpenRoom).toHaveBeenLastCalledWith("love_confusion");
});

it("when today's Council is used, browsing stays open and the room waits", () => {
  const used = props({ noneLeft: true, previewId: "career_fog" });
  const screen = render(<CouncilLibraryScreen {...used} />);
  fireEvent.press(screen.getByText("Mở lại từ 00:00 ngày mai"));
  // The same sentence is the sample's question and an example to tap: the example is the last one.
  fireEvent.press(screen.getAllByText("Mình có nên đổi việc khi chưa chắc chắn?").at(-1)!);
  expect(used.onOpenRoom).not.toHaveBeenCalled();
});
