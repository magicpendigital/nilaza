import { chatV5Copy } from "../chatV5Copy";

const strings = (value: unknown): string[] =>
  typeof value === "string" ? [value] : Array.isArray(value) ? value.flatMap(strings) : value && typeof value === "object" ? Object.values(value).flatMap(strings) : [];

describe("chatV5Copy", () => {
  const sample = (language: "vi" | "en") => {
    const copy = chatV5Copy(language);
    const doors = [
      copy.oracle.door.guide("Ines", "love"), copy.oracle.door.guide("Aristotle", "career"), copy.oracle.door.guide("Runa"),
      copy.oracle.door.tarot("career"), copy.oracle.door.council("Chuyện tình cảm"),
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
    // Owner 22/12/2026: the number comes from the server, so the copy holds no fixed count.
    expect(copy.council.subtitleOpen).toBe("AI mô phỏng");
    expect(copy.council.subtitleLeft(4)).toBe("AI mô phỏng · còn 4 lượt hỏi tiếp hôm nay");
    expect(chatV5Copy("en").council.subtitleLeft(1)).toBe("AI simulation · 1 follow-up turn left today");
    expect(chatV5Copy("en").council.subtitleLeft(2)).toBe("AI simulation · 2 follow-up turns left today");
    expect(chatV5Copy("vi").oracle.intro).not.toMatch(/đoán tương lai/);
    expect(chatV5Copy("en").oracle.intro).not.toMatch(/predict the future/);
    expect(copy.council.subtitleDone).toBe("AI mô phỏng · hết lượt hôm nay");
  });

  it("tells the truth about what the Council door does: only a send uses the turn", () => {
    const door = chatV5Copy("vi").oracle.door.council("Chuyện tình cảm");
    expect(door.text).toMatch(/chỉ tính lượt khi bạn bấm gửi/);
    expect(door.price).toMatch(/không trừ lượt trò chuyện/);
    expect(chatV5Copy("en").oracle.door.council("Love").text).toMatch(/only used when you press send/);
  });

  it("keeps the price lines in one mold and prints no hard turn counts that Admin could change (CV3)", () => {
    for (const language of ["vi", "en"] as const) {
      const door = chatV5Copy(language).oracle.door;
      const prices = [door.guide("Ines").price, door.tarot("love").price, door.astrology(true).price, door.council("Love").price];
      for (const price of prices) expect(price).toMatch(/ · /);
      expect(prices.slice(0, 3).join(" ")).not.toMatch(/\d/);
    }
  });

  it("says a tapped starter only fills the box, in both languages (CV4)", () => {
    expect(chatV5Copy("vi").oracle.startersHint).toMatch(/điền sẵn vào ô nhập/);
    expect(chatV5Copy("vi").oracle.startersHint).not.toMatch(/gửi ngay/);
    expect(chatV5Copy("en").oracle.startersHint).toMatch(/fill it into the message box/);
    expect(chatV5Copy("en").oracle.startersHint).not.toMatch(/sends it right away/);
  });

  it("names the privacy page exactly as the page itself does (CV5)", () => {
    expect(chatV5Copy("vi").oracle.infoPrivacyLink).toBe("Ai đọc được chuyện bạn kể");
    expect(chatV5Copy("vi").oracle.infoPrivacyGuest).toMatch(/Đăng nhập/);
    expect(chatV5Copy("en").oracle.infoPrivacyLink).toBe("Who can read what you tell Nilaza");
  });

  it("names a topic in the reason only when asked, and says the guide is an AI", () => {
    const door = chatV5Copy("vi").oracle.door;
    expect(door.guide("Ines", "love").reason).toMatch(/chuyện tình cảm/);
    expect(door.guide("Aristotle", "career").reason).toMatch(/chuyện công việc/);
    expect(door.guide("Runa").reason).not.toMatch(/tình cảm|công việc/);
    expect(door.guide("Ines").a11yTitle).toBe("Hỏi Ines, người dẫn AI");
    expect(chatV5Copy("vi").oracle.aiBadge).toBe("AI");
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

  it("keeps the S30 «AI có đọc không?» wording as the Owner chose it, in both languages, with no promise about storage or privacy", () => {
    const vi = chatV5Copy("vi").info;
    const en = chatV5Copy("en").info;
    expect(vi.aiReadsA).toBe("AI có đọc không? Có, để trả lời bạn. Tin nhắn của bạn đi qua máy chủ Nilaza tới một nhà cung cấp AI rồi tới mô hình viết câu trả lời.");
    expect(vi.aiReadsB).toBe("Nilaza dùng nhiều nhà cung cấp, hiện có Anthropic, Google (Gemini), OpenAI và một số bên khác; danh sách có thể thay đổi.");
    expect(en.aiReadsA).toBe("Does the AI read it? Yes, to reply to you. Your message goes through the Nilaza server to an AI provider, then to the model that writes the reply.");
    expect(en.aiReadsB).toBe("Nilaza uses several providers, currently including Anthropic, Google (Gemini), OpenAI and others; the list can change.");
    expect(vi.privacyLink).toBe(chatV5Copy("vi").oracle.infoPrivacyLink);
    expect(en.privacyLink).toBe(chatV5Copy("en").oracle.infoPrivacyLink);
    for (const line of [vi.aiReadsA, vi.aiReadsB, en.aiReadsA, en.aiReadsB]) {
      expect(line).not.toMatch(/không lưu|riêng tư|an toàn|tắt AI|do not store|private|safe|turn off/i);
    }
    // Xiaomi is out of the plan (Owner 21/12/2026); the sheet names no provider the Owner removed.
    expect(`${vi.aiReadsB} ${en.aiReadsB}`).not.toMatch(/Xiaomi|OpenRouter/);
  });
});
