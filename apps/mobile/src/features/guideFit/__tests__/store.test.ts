import {
  DISMISS_MEMORY_DAYS, MAX_CHIPS_PER_DAY, defaultGuideFitStore, isOpenedRest, isQuiet, isResting, markNoticeSeen,
  normalizeGuideFitStore, recordChipShown, recordOpened, recordQuiet, recordStay, setGuideFitEnabled, shownToday, wasDismissed
} from "../store";

const at = (iso: string) => new Date(iso);
const NOW = at("2026-12-08T10:00:00.000Z");
const plusDays = (days: number) => new Date(NOW.getTime() + days * 86_400_000);

describe("guide-fit store", () => {
  it("defaults to on with the notice unanswered", () => {
    expect(normalizeGuideFitStore(undefined, NOW)).toEqual(defaultGuideFitStore);
    expect(normalizeGuideFitStore("junk", NOW).enabled).toBe(true);
    expect(normalizeGuideFitStore({ enabled: false }, NOW).enabled).toBe(false);
  });

  it("keeps only codes and times, and drops old entries", () => {
    const store = normalizeGuideFitStore({
      shown: ["2026-12-08T09:00:00.000Z", "2026-11-01T09:00:00.000Z", "not a date"],
      dismissals: [
        { at: "2026-12-01T00:00:00.000Z", target: "marcus-aurelius", topic: "career_decision", text: "never kept" },
        { at: "2026-09-01T00:00:00.000Z", target: "old", topic: "old" }
      ],
      distress: 0.9
    }, NOW);
    expect(store.shown).toEqual(["2026-12-08T09:00:00.000Z"]);
    expect(store.dismissals).toEqual([{ at: "2026-12-01T00:00:00.000Z", target: "marcus-aurelius", topic: "career_decision" }]);
    expect(JSON.stringify(store)).not.toContain("never kept");
    expect(JSON.stringify(store)).not.toContain("distress");
  });

  it("remembers the same guide and topic for 30 days", () => {
    const store = recordStay(defaultGuideFitStore, "marcus-aurelius", "career_decision", NOW);
    expect(wasDismissed(store, "marcus-aurelius", "career_decision", plusDays(10))).toBe(true);
    expect(wasDismissed(store, "marcus-aurelius", "career_decision", plusDays(DISMISS_MEMORY_DAYS + 1))).toBe(false);
    expect(wasDismissed(store, "marcus-aurelius", "dreams_self", NOW)).toBe(false);
    expect(wasDismissed(store, "lao-tzu", "career_decision", NOW)).toBe(false);
  });

  it("rests all suggestions for 30 days after two refusals inside 30 days", () => {
    const one = recordStay(defaultGuideFitStore, "a", "career_decision", NOW);
    expect(isResting(one, NOW)).toBe(false);
    const two = recordStay(one, "b", "simplicity", plusDays(3));
    expect(isResting(two, plusDays(4))).toBe(true);
    expect(isResting(two, plusDays(34))).toBe(false);
  });

  it("is quiet for 24 hours after a safety reply and never shortens an existing quiet", () => {
    const store = recordQuiet(defaultGuideFitStore, NOW);
    expect(isQuiet(store, new Date(NOW.getTime() + 23 * 3_600_000))).toBe(true);
    expect(isQuiet(store, new Date(NOW.getTime() + 25 * 3_600_000))).toBe(false);
    const later = recordQuiet(store, new Date(NOW.getTime() + 3_600_000));
    expect(Date.parse(later.quietUntil!)).toBeGreaterThan(Date.parse(store.quietUntil!));
    expect(recordQuiet(later, NOW).quietUntil).toBe(later.quietUntil);
  });

  it("rests 7 days after the person opened a suggested chat", () => {
    const store = recordOpened(defaultGuideFitStore, NOW);
    expect(isOpenedRest(store, plusDays(6))).toBe(true);
    expect(isOpenedRest(store, plusDays(8))).toBe(false);
  });

  it("counts chips shown on the same day", () => {
    let store = recordChipShown(defaultGuideFitStore, NOW);
    expect(shownToday(store, NOW)).toBe(1);
    store = recordChipShown(store, NOW);
    expect(shownToday(store, NOW)).toBe(MAX_CHIPS_PER_DAY);
    expect(shownToday(store, plusDays(2))).toBe(0);
  });

  it("turning off and answering the notice are plain flags", () => {
    expect(setGuideFitEnabled(defaultGuideFitStore, false).enabled).toBe(false);
    expect(markNoticeSeen(defaultGuideFitStore).noticeSeen).toBe(true);
  });
});
