import { Share } from "react-native";
import { buildChatShareText, CHAT_SHARE_MAX_CHARS, shareChatExcerpt } from "../chatShare";

describe("chat share", () => {
  afterEach(() => jest.restoreAllMocks());

  it("carries the AI excerpt and the room footer only", () => {
    expect(buildChatShareText("Một câu.", "Nilaza Oracle")).toBe("Một câu.\n\n— Nilaza Oracle");
  });

  it("clips a very long excerpt", () => {
    const text = buildChatShareText("a".repeat(CHAT_SHARE_MAX_CHARS * 2), "Nilaza");
    expect(text.length).toBeLessThan(CHAT_SHARE_MAX_CHARS + 20);
    expect(text).toContain("…");
  });

  it("opens the system share sheet and never throws", async () => {
    const share = jest.spyOn(Share, "share").mockResolvedValue({ action: "sharedAction" } as never);
    await expect(shareChatExcerpt("Một câu.", "Nilaza")).resolves.toBe("returned");
    expect(share).toHaveBeenCalledWith({ message: "Một câu.\n\n— Nilaza" });
    share.mockRejectedValue(new Error("no"));
    await expect(shareChatExcerpt("Một câu.", "Nilaza")).resolves.toBe("failed");
    await expect(shareChatExcerpt("   ", "Nilaza")).resolves.toBe("failed");
  });
});
