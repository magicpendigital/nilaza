import { chatV5Copy } from "../chatV5Copy";

const strings = (value: unknown): string[] =>
  typeof value === "string" ? [value] : Array.isArray(value) ? value.flatMap(strings) : value && typeof value === "object" ? Object.values(value).flatMap(strings) : [];

describe("chatV5Copy", () => {
  const sample = (language: "vi" | "en") => {
    const copy = chatV5Copy(language);
    const doors = [
      copy.oracle.door.guide("Ines", "love"), copy.oracle.door.tarot("career"), copy.oracle.door.council("Chuyện tình cảm"),
      copy.oracle.door.astrology(false), copy.oracle.door.astrology(true)
    ];
    return strings({ ...copy, oracle: { ...copy.oracle, door: undefined } }).concat(strings(doors));
  };

  it.each(["vi", "en"] as const)("has no money, Nil, countdown or discount wording (%s)", (language) => {
    const all = sample(language).join(" | ");
    expect(all).not.toMatch(/\bNil\b|giảm giá|discount|countdown|đếm ngược|\d+\s?đồng|₫|\$\d/i);
  });

  it.each(["vi", "en"] as const)("names only 115 for emergencies, never another hotline (%s)", (language) => {
    const all = sample(language).join(" ");
    expect(all).not.toMatch(/\b(111|113|114|911|988|1900)\b/);
  });

  it("states the Oracle limit and the Council limit with shared-turn words, not prices", () => {
    const copy = chatV5Copy("vi");
    expect(copy.oracle.limitTitle).toMatch(/Lượt/);
    expect(copy.council.subtitleOpen).toBe("AI mô phỏng · 1 lượt mỗi ngày");
    expect(copy.council.subtitleDone).toBe("AI mô phỏng · hết lượt hôm nay");
  });

  it("tells the truth about what the Council door does: only a send uses the turn", () => {
    const door = chatV5Copy("vi").oracle.door.council("Chuyện tình cảm");
    expect(door.text).toMatch(/chỉ tính lượt khi bạn bấm gửi/);
    expect(chatV5Copy("en").oracle.door.council("Love").text).toMatch(/only used when you press send/);
  });

  it("never sends the birth date to Oracle", () => {
    expect(chatV5Copy("vi").oracle.door.astrology(false).text).toMatch(/không được gửi/);
    expect(chatV5Copy("vi").oracle.door.astrology(true).text).toMatch(/không gửi cho Oracle/);
  });

  it("has three starters and four capabilities as designed", () => {
    const copy = chatV5Copy("vi");
    expect(copy.oracle.starters).toHaveLength(3);
    expect(copy.oracle.capabilities).toHaveLength(4);
  });
});
