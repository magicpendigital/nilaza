import classics from "../../../../../../packages/content/data/persona-roster-v4-classics.json";
import figures from "../../../../../../packages/content/data/personas-figures.json";
import books from "../../../../../../packages/content/data/personas-books.json";
import archetypes from "../../../../../../packages/content/data/personas-archetypes.json";
import {
  forYouItems, guideAccent, guideMatchesNeed, guideProfile, hiddenGuideIds, hiddenGuideSlugs, isHiddenGuide, isMoreNeed,
  moreNeedIds, needLabel, needResultCount, primaryNeedIds, replacementFor, replacementSlug, searchResultCount
} from "../guideRoster";

const all = [...(figures as { id: string; slug: string }[]), ...(books as { id: string; slug: string }[]), ...(archetypes as { id: string; slug: string }[])];
const byId = new Map(all.map((persona) => [persona.id, persona]));

describe("hidden guides (display flag, no SQL)", () => {
  it("hides exactly the six old guides and maps each to its approved replacement", () => {
    expect(hiddenGuideSlugs.sort()).toEqual(["calm-living-mentor", "communication-mentor", "harmony-guide", "stoic-journal", "strategic-thinker", "the-shadow-mirror"]);
    expect(replacementSlug("the-shadow-mirror")).toBe("the-mystic");
    expect(replacementSlug("calm-living-mentor")).toBe("inner-child-healer");
    expect(replacementSlug("communication-mentor")).toBe("the-love-oracle");
    expect(replacementSlug("harmony-guide")).toBe("laozi");
    expect(replacementSlug("stoic-journal")).toBe("marcus-aurelius");
    expect(replacementSlug("strategic-thinker")).toBe("sun-tzu");
    expect(replacementSlug("laozi")).toBe("laozi");
  });

  it("every hidden guide and every replacement exists in the app data, and no replacement is itself hidden", () => {
    for (const id of hiddenGuideIds) expect(byId.has(id)).toBe(true);
    for (const entry of classics.hiddenGuides) {
      expect(byId.get(entry.replacedBy.id)?.slug).toBe(entry.replacedBy.slug);
      expect(isHiddenGuide(entry.replacedBy.id)).toBe(false);
      expect(replacementFor(entry.id)?.slug).toBe(entry.replacedBy.slug);
    }
  });

  it("answers by id or by slug", () => {
    expect(isHiddenGuide("archetype-the-shadow-mirror")).toBe(true);
    expect(isHiddenGuide("the-shadow-mirror")).toBe(true);
    expect(isHiddenGuide("archetype-the-mystic")).toBe(false);
  });
});

describe("guide profiles", () => {
  it("every visible shelf guide has a profile with the four card lines in both languages", () => {
    const visible = all.filter((persona) => !isHiddenGuide(persona.id));
    expect(visible).toHaveLength(13);
    for (const persona of visible) {
      for (const language of ["vi", "en"] as const) {
        const profile = guideProfile(persona.id, language);
        expect(profile).toBeTruthy();
        expect(profile!.role).toBeTruthy();
        expect(profile!.voice).toBeTruthy();
        expect(profile!.tagline).toBeTruthy();
        expect(profile!.fitWhen).toBeTruthy();
        expect(profile!.needTags.length).toBeGreaterThan(0);
        expect(profile!.info.lines.map((line) => line.key)).toEqual(expect.arrayContaining(["ai", "art", "limits", "privacy", "report", "emergency"]));
        expect(guideAccent(persona.id)).toMatch(/^#[0-9A-Fa-f]{6}$/);
      }
    }
  });

  it("a hidden guide has no profile", () => {
    expect(guideProfile("archetype-the-shadow-mirror", "vi")).toBeUndefined();
  });

  it("chat header subtitle: Nilaza made vs inspired by", () => {
    expect(guideProfile("archetype-the-love-oracle", "vi")?.chatHeaderSubtitle).toBe("Nhân vật AI do Nilaza tạo");
    expect(guideProfile("figure-aristotle", "vi")?.chatHeaderSubtitle).toMatch(/^AI lấy cảm hứng từ /);
  });

  it("the emergency line names 115 only", () => {
    const line = guideProfile("archetype-the-love-oracle", "vi")?.info.lines.find((item) => item.key === "emergency");
    expect(line?.text).toContain("115");
  });

  it("every classic has a promise, three prompts, three steps, a voice sample and a source in both languages", () => {
    for (const id of ["figure-aristotle", "figure-laozi", "figure-confucius", "figure-marcus-aurelius", "figure-sun-tzu", "book-dhammapada", "book-i-ching"]) {
      for (const language of ["vi", "en"] as const) {
        const detail = guideProfile(id, language)?.detail;
        expect(detail?.promise).toBeTruthy();
        expect(detail?.tryAsking).toHaveLength(3);
        expect(detail?.steps).toHaveLength(3);
        expect(detail?.voiceSample?.text).toBeTruthy();
        expect(detail?.source?.title).toBeTruthy();
      }
    }
    expect(guideProfile("figure-laozi", "vi")?.detail?.promise).toMatch(/gồng/);
    expect(guideProfile("book-i-ching", "en")?.detail?.promiseNote).toMatch(/hexagrams/);
  });

  it("the six Nilaza guides have promise, three prompts, three steps and a voice sample", () => {
    for (const id of ["archetype-the-love-oracle", "archetype-inner-child-healer", "archetype-the-clear-strategist", "archetype-the-mystic", "archetype-the-star-weaver", "archetype-the-astrologer"]) {
      const detail = guideProfile(id, "vi")?.detail;
      expect(detail?.promise).toBeTruthy();
      expect(detail?.tryAsking).toHaveLength(3);
      expect(detail?.steps).toHaveLength(3);
      expect(detail?.voiceSample?.text).toBeTruthy();
    }
  });
});

describe("needs", () => {
  it("four chips in the first row and four behind «Thêm 4»", () => {
    expect(primaryNeedIds).toHaveLength(4);
    expect(moreNeedIds).toHaveLength(4);
    expect(isMoreNeed("family")).toBe(true);
    expect(isMoreNeed("love")).toBe(false);
    expect(needLabel("love", "vi")).toBe("Tình cảm");
  });

  it("matches the board's filtered lists", () => {
    const fits = (need: string) => all.filter((persona) => !isHiddenGuide(persona.id) && guideMatchesNeed(persona.id, need)).map((persona) => persona.slug).sort();
    expect(fits("love")).toEqual(expect.arrayContaining(["confucius", "the-love-oracle", "the-mystic"]));
    expect(fits("work")).toEqual(expect.arrayContaining(["aristotle", "sun-tzu", "the-clear-strategist", "the-star-weaver"]));
    expect(fits("tired")).toEqual(expect.arrayContaining(["inner-child-healer", "laozi", "dhammapada", "marcus-aurelius"]));
    expect(fits("decision")).toEqual(expect.arrayContaining(["aristotle", "sun-tzu", "the-clear-strategist", "the-star-weaver", "i-ching"]));
  });

  it("result counters", () => {
    expect(needResultCount(3, "vi")).toBe("3 người hợp với điều này");
    expect(searchResultCount(2, "tình", "vi")).toBe("2 người dẫn khớp «tình»");
  });
});

describe("«Dành cho bạn lúc này»", () => {
  const everyone = () => true;
  it("a new or guest reader gets Noa, Aristotle, Ines", () => {
    expect(forYouItems({ isAvailable: everyone }).map((item) => item.personaId)).toEqual([
      "archetype-inner-child-healer", "figure-aristotle", "archetype-the-love-oracle"
    ]);
  });

  it("the last chat comes first as «Tiếp tục» and is not repeated", () => {
    const items = forYouItems({ lastPersonaId: "archetype-the-love-oracle", isAvailable: everyone });
    expect(items.map((item) => item.personaId)).toEqual(["archetype-the-love-oracle", "archetype-inner-child-healer", "figure-aristotle"]);
    expect(items[0].continueChat).toBe(true);
    expect(items[0].line.vi).toBe("Tiếp tục");
  });

  it("never offers a hidden guide", () => {
    const items = forYouItems({ lastPersonaId: "archetype-the-shadow-mirror", isAvailable: everyone });
    expect(items.map((item) => item.personaId)).not.toContain("archetype-the-shadow-mirror");
    expect(items).toHaveLength(3);
  });
});
