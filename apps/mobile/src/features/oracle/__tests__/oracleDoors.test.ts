import type { OracleActionCard, OracleActionKind } from "../../../types";
import { buildOracleDoors, filterOracleActions, MAX_ORACLE_DOORS, oracleGuideReason } from "../oracleDoors";

const card = (kind: OracleActionKind, extra: Partial<OracleActionCard> = {}): OracleActionCard => ({
  id: `${kind}-1`, kind, label: { vi: kind, en: kind }, detail: { vi: "", en: "" }, icon: "sparkles-outline", target: "oracle", enabled: true, ...extra
});

const context = {
  language: "vi" as const,
  hasBirthDate: false,
  guideForCard: () => ({ slug: "the-love-oracle", name: "Ines" }),
  councilTemplateName: (id?: string) => (id === "love_confusion" ? "Chuyện tình cảm" : undefined)
};

describe("Oracle door cards", () => {
  it("never keeps «Ở lại đây» (reflect_here) or a save card as a door", () => {
    const doors = filterOracleActions([card("reflect_here"), card("save_journal"), card("draw_tarot")]);
    expect(doors.map((door) => door.kind)).toEqual(["draw_tarot"]);
  });

  it("shows at most three doors and one per kind", () => {
    const many = [card("ask_guide"), card("ask_guide", { id: "b" }), card("draw_tarot"), card("open_council"), card("cast_astrology")];
    const doors = filterOracleActions(many);
    expect(doors).toHaveLength(MAX_ORACLE_DOORS);
    expect(doors.map((door) => door.kind)).toEqual(["ask_guide", "draw_tarot", "open_council"]);
  });

  it("«Xem danh sách người dẫn» is a view-only door that costs no turn and carries no AI chip", () => {
    const [door] = buildOracleDoors([card("browse_guides")], context);
    expect(door.title).toBe("Xem danh sách người dẫn");
    expect(door.text).toBe("Mở trang Người dẫn để chọn người hợp với bạn.");
    expect(door.price).toBe("Chỉ xem · không tốn lượt");
    expect(door.aiBadge).toBeUndefined();
    expect(door.reason).toBeUndefined();
  });

  it("drops doors that cannot open now", () => {
    expect(filterOracleActions([card("draw_tarot", { enabled: false })])).toEqual([]);
  });

  it("shows no door on a crisis or boundary reply", () => {
    expect(filterOracleActions([card("draw_tarot")], "crisis")).toEqual([]);
    expect(filterOracleActions([card("draw_tarot")], "boundary")).toEqual([]);
  });

  it("states what opens, what travels and what it uses", () => {
    const handoffContext = { sourceType: "oracle" as const, sourceId: "s", userMessage: "q", safeSummary: "q", suggestedPersonaSlug: "the-love-oracle", suggestedCouncilTemplateId: "love_confusion", suggestedTarotTopic: "love" };
    const doors = buildOracleDoors([card("ask_guide", { handoffContext }), card("draw_tarot", { handoffContext }), card("open_council", { handoffContext })], context);
    expect(doors[0].title).toBe("Hỏi Ines");
    expect(doors[0].text).toMatch(/tóm tắt/);
    expect(doors[1].title).toContain("Tarot");
    expect(doors[1].text).toMatch(/Bạn tự chọn lá/);
    expect(doors[2].title).toBe("Hội đồng «Chuyện tình cảm»");
    expect(doors[2].text).toMatch(/lượt/);
  });

  it("asks for the birth date on the Astrology door only when there is none, and never sends it to Oracle", () => {
    const without = buildOracleDoors([card("cast_astrology")], context)[0];
    expect(without.text).toMatch(/Cần ngày sinh của bạn/);
    expect(without.text).toMatch(/không được gửi/);
    const withDate = buildOracleDoors([card("cast_astrology")], { ...context, hasBirthDate: true })[0];
    expect(withDate.text).not.toMatch(/Cần ngày sinh/);
  });

  it("uses no money, countdown or discount wording", () => {
    const all = buildOracleDoors([card("ask_guide"), card("draw_tarot"), card("open_council"), card("cast_astrology")], context)
      .map((door) => `${door.title} ${door.reason ?? ""} ${door.text} ${door.price}`).join(" ");
    expect(all).not.toMatch(/\bNil\b|giảm giá|đếm ngược|miễn phí|₫|\d+\s?đồng|vnđ/i);
  });

  it("gives every door one price line in the same mold «kích hoạt · mức dùng» and prints no turn count except the Council's one turn (CV3)", () => {
    const doors = buildOracleDoors([card("ask_guide"), card("draw_tarot"), card("open_council"), card("cast_astrology")], { ...context, hasBirthDate: true });
    expect(doors).toHaveLength(3);
    const astrology = buildOracleDoors([card("cast_astrology")], { ...context, hasBirthDate: true })[0];
    for (const door of [...doors, astrology]) expect(door.price).toMatch(/ · /);
    expect(doors[0].price).toBe("Mỗi tin bạn gửi · dùng lượt trò chuyện hằng ngày");
    expect(doors[1].price).toBe("Rút bài không tốn lượt · giải thích AI sâu có lượt riêng mỗi ngày");
    expect(doors[2].price).toBe("Khi bạn gửi · 1 lượt Hội đồng, không trừ lượt trò chuyện");
    expect(astrology.price).toBe("Xem lá số không tốn lượt · giải thích AI có lượt riêng mỗi ngày");
    expect(doors[2].text).toBe("Nhiều góc nhìn. Mình điền sẵn câu hỏi; chỉ tính lượt khi bạn bấm gửi.");
  });

  it("marks only the guide door as an AI and gives it a reason line (CV2)", () => {
    const doors = buildOracleDoors([card("ask_guide"), card("draw_tarot")], context);
    expect(doors[0].aiBadge).toBe("AI");
    expect(doors[0].a11yTitle).toBe("Hỏi Ines, người dẫn AI");
    expect(doors[0].reason).toMatch(/gợi ý/);
    expect(doors[1].aiBadge).toBeUndefined();
    expect(doors[1].reason).toBeUndefined();
  });

  it("names a topic in the reason only when the guide fits it (love with Ines, work with Aristotle), never otherwise", () => {
    expect(oracleGuideReason("the-love-oracle", "love")).toBe("love");
    expect(oracleGuideReason("aristotle", "career")).toBe("career");
    expect(oracleGuideReason("the-mystic", "love")).toBeUndefined();
    expect(oracleGuideReason("the-love-oracle", "career")).toBeUndefined();
    expect(oracleGuideReason(undefined, "love")).toBeUndefined();
    const mystic = buildOracleDoors([card("ask_guide")], { ...context, guideForCard: () => ({ slug: "the-mystic", name: "Runa" }) })[0];
    expect(mystic.reason).toBe("Đây là một gợi ý để bạn thử; bạn đổi người dẫn lúc nào cũng được.");
    const love = buildOracleDoors([card("ask_guide", { handoffContext: { sourceType: "oracle", sourceId: "s", userMessage: "q", safeSummary: "q", suggestedPersonaSlug: "the-love-oracle" } })], context)[0];
    expect(love.reason).toBe("Mình gợi ý Ines vì bạn vừa nhắc đến chuyện tình cảm.");
  });

  it("builds the same door fields in English", () => {
    const door = buildOracleDoors([card("ask_guide")], { ...context, language: "en" })[0];
    expect(door.title).toBe("Ask Ines");
    expect(door.a11yTitle).toBe("Ask Ines, an AI guide");
    expect(door.price).toMatch(/ · /);
  });
});
