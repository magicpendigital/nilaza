import roster from "../../../../packages/content/data/persona-roster-v4.json";
import archetypes from "../../../../packages/content/data/personas-archetypes.json";
import detail from "../../../../packages/content/data/persona-detail-content.json";
import shortNames from "../../../../packages/content/data/persona-short-names.json";

type Bi = { vi: string; en: string };
type Guide = {
  slug: string;
  name: string;
  status: string;
  reviewStatus: string;
  tier: string;
  tagline: Bi;
  fitWhen: Bi;
  opener: Bi;
  tryAsking: { vi: string[]; en: string[] };
  steps: { items: { label: Bi; text: Bi }[] };
  infoSheet: { lines: { key: string; vi: string; en: string }[] };
  alsoFits: { ids: string[] };
};

const guides = (roster as unknown as { guides: Record<string, Guide> }).guides;
const blockC = (roster as unknown as { blockC: { vi: string[]; en: string[] } }).blockC;
const ids = Object.keys(guides);
const OLD_NAMES = ["The Love Oracle", "The Mystic", "Inner Child Healer", "The Clear Strategist", "The Star Weaver", "The Astrologer"];

describe("persona roster v4 (six guides, working names, owner-approved)", () => {
  it("covers exactly the six guides and keeps ids, slugs and the free tier", () => {
    expect(ids.sort()).toEqual([
      "archetype-inner-child-healer",
      "archetype-the-astrologer",
      "archetype-the-clear-strategist",
      "archetype-the-love-oracle",
      "archetype-the-mystic",
      "archetype-the-star-weaver"
    ]);
    for (const id of ids) {
      const record = (archetypes as { id: string; slug: string; accessTier: string; name: Bi }[]).find((p) => p.id === id);
      expect(record).toBeDefined();
      expect(record?.slug).toBe(guides[id].slug);
      expect(record?.accessTier).toBe("free");
      expect(guides[id].tier).toBe("free");
      expect(record?.name.vi).toBe(guides[id].name);
      expect(record?.name.en).toBe(guides[id].name);
    }
  });

  it("carries the Owner approval of 12/12/2026 and still marks the names as working names", () => {
    expect((roster as { status: string }).status).toBe("approved");
    expect(typeof (roster as { approval: unknown }).approval).toBe("string");
    for (const id of ids) {
      expect(guides[id].status).toBe("approved");
      expect(guides[id].reviewStatus).toBe("owner-approved");
      expect((guides[id] as { workingName: boolean }).workingName).toBe(true);
    }
  });

  it("gives each guide a unique name, bilingual card strings and three first messages per language", () => {
    expect(new Set(ids.map((id) => guides[id].name)).size).toBe(6);
    for (const id of ids) {
      const g = guides[id];
      expect(g.tagline.vi.length).toBeLessThanOrEqual(40);
      expect(g.fitWhen.vi.length).toBeLessThanOrEqual(60);
      expect(g.opener.vi).toContain(g.name);
      expect(g.opener.en).toContain(g.name);
      expect(g.tryAsking.vi).toHaveLength(3);
      expect(g.tryAsking.en).toHaveLength(3);
      expect(g.steps.items).toHaveLength(3);
      expect(shortNames.personas[id as keyof typeof shortNames.personas]).toBeDefined();
    }
  });

  it("keeps the emergency line (115) and a report line in every info sheet", () => {
    for (const id of ids) {
      const lines = guides[id].infoSheet.lines;
      expect(lines.find((l) => l.key === "emergency")?.vi).toContain("115");
      expect(lines.find((l) => l.key === "emergency")?.en).toContain("115");
      expect(lines.some((l) => l.key === "report")).toBe(true);
    }
  });

  it("points «Hợp khi» companions only at guides that exist", () => {
    const allIds = new Set([
      ...(archetypes as { id: string }[]).map((p) => p.id),
      "figure-confucius", "figure-laozi", "figure-aristotle", "book-dhammapada"
    ]);
    for (const id of ids) for (const other of guides[id].alsoFits.ids) expect(allIds.has(other)).toBe(true);
  });

  it("shares one Block C safety list with matching vi/en length, including the crisis rule", () => {
    expect(blockC.vi.length).toBe(blockC.en.length);
    expect(blockC.vi.some((r) => r.includes("115"))).toBe(true);
    expect(blockC.en.some((r) => r.includes("115"))).toBe(true);
  });

  it("no longer shows the old English names in the six guides' detail sections", () => {
    for (const section of detail as { ownerId: string; title: Bi; body: Bi; blocks: unknown[] }[]) {
      if (!ids.includes(section.ownerId)) continue;
      const text = JSON.stringify(section);
      for (const old of OLD_NAMES) expect(text).not.toContain(old);
    }
  });
});
