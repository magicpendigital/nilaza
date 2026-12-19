import { Linking } from "react-native";
import { fireEvent, render } from "@testing-library/react-native";
import { CrisisSupportCard, crisisSupportCopy } from "../CrisisSupportCard";

// Documents today's behaviour only: 115 is the one number shown (Owner decision 2026-10-31), the card is a
// summary with a call button, and the copy exists in Vietnamese and English.

describe("crisisSupportCopy", () => {
  test("Vietnamese copy names 115 and says the turn is not counted", () => {
    const copy = crisisSupportCopy("vi");
    expect(copy.title).toBe("Bạn không phải ở một mình");
    expect(copy.body).toContain("115");
    expect(copy.call).toBe("Gọi 115");
    expect(copy.note).toContain("không tính vào lượt hôm nay");
  });

  test("English copy names 115 and says the turn is not counted", () => {
    const copy = crisisSupportCopy("en");
    expect(copy.title).toBe("You do not have to be alone");
    expect(copy.body).toContain("115");
    expect(copy.call).toBe("Call 115");
    expect(copy.note).toContain("does not count");
  });

  test("shows no other phone number than 115", () => {
    for (const language of ["vi", "en"] as const) {
      const copy = crisisSupportCopy(language);
      const numbers = `${copy.title} ${copy.body} ${copy.call} ${copy.note}`.match(/\d+/g) ?? [];
      expect(numbers).toEqual(["115", "115"]);
    }
  });
});

describe("CrisisSupportCard", () => {
  afterEach(() => jest.restoreAllMocks());

  test("renders the copy of the chosen language", () => {
    const vi = render(<CrisisSupportCard language="vi" />);
    expect(vi.getByText("Bạn không phải ở một mình")).toBeTruthy();
    expect(vi.getByText("Gọi 115")).toBeTruthy();
    vi.unmount();
    const en = render(<CrisisSupportCard language="en" />);
    expect(en.getByText("You do not have to be alone")).toBeTruthy();
    expect(en.getByText("Call 115")).toBeTruthy();
  });

  test("the call button opens the 115 dialer", () => {
    const open = jest.spyOn(Linking, "openURL").mockResolvedValue(true);
    const screen = render(<CrisisSupportCard language="vi" />);
    fireEvent.press(screen.getByText("Gọi 115"));
    expect(open).toHaveBeenCalledWith("tel:115");
  });

  test("a dialer that cannot open does not crash the card", async () => {
    jest.spyOn(Linking, "openURL").mockRejectedValue(new Error("no dialer"));
    const screen = render(<CrisisSupportCard language="en" />);
    expect(() => fireEvent.press(screen.getByText("Call 115"))).not.toThrow();
    await Promise.resolve();
  });
});
