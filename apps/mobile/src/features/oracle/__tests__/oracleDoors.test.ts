import type { OracleActionCard, OracleActionKind } from "../../../types";
import { buildOracleDoors, filterOracleActions, MAX_ORACLE_DOORS } from "../oracleDoors";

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
    const all = buildOracleDoors([card("ask_guide"), card("draw_tarot"), card("open_council")], context).map((door) => `${door.title} ${door.text}`).join(" ");
    expect(all).not.toMatch(/\bNil\b|giảm giá|đếm ngược|miễn phí|₫|\d+\s?đồng|vnđ/i);
  });
});
