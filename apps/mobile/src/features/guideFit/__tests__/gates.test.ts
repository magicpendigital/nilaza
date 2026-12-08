import type { Persona } from "../../../types";
import { defaultGuideFitStore, markNoticeSeen, recordChipShown, recordOpened, recordQuiet, recordStay, setGuideFitEnabled, type GuideFitStore } from "../store";
import {
  GUIDE_FIT_COUNCIL_AVAILABLE, buildCarryContext, carryContextForSend, carryOverPrefill, fallbackCarrySummary, guideFitCandidates,
  guideFitChipGate, guideFitRequestFor, parseGuideFit, type CarryState, type ChipGateInput, type CarryMessage
} from "../gates";

const NOW = new Date("2026-12-08T10:00:00.000Z");
const ready: GuideFitStore = markNoticeSeen(defaultGuideFitStore);

const requestInput = (overrides: Record<string, unknown> = {}) => ({
  store: ready,
  now: NOW,
  backendAvailable: true,
  ownerPreview: false,
  userTurns: 2,
  chipShownInChat: false,
  safetyInChat: false,
  energy: "ok" as const,
  candidateSlugs: ["marcus-aurelius", "lao-tzu"],
  ...overrides
});

const persona = (slug: string, overrides: Partial<Persona> = {}): Persona => ({
  id: `persona-${slug}`, type: "historical_figure", slug, status: "active", accessTier: "free",
  name: { vi: slug, en: slug }, shortDescription: { vi: `Mô tả ${slug}`, en: `About ${slug}` },
  portrait: { style: "x", colors: [] }, tone: [], themes: [], suggestedPrompts: { vi: [], en: [] }, transparencyNote: { vi: "", en: "" },
  ...overrides
} as Persona);

const chipInput = (overrides: Partial<ChipGateInput> = {}): ChipGateInput => ({
  store: ready,
  now: NOW,
  userTurns: 3,
  chipShownInChat: false,
  safetyInChat: false,
  energy: "ok",
  fit: { status: "guide", topic: "career_decision", target: "marcus-aurelius" },
  target: persona("marcus-aurelius"),
  replyWasFallback: false,
  ...overrides
});

describe("request gate", () => {
  it("asks when every gate says yes, with no council flag while the Council is unavailable", () => {
    const result = guideFitRequestFor(requestInput());
    expect(result.gate).toEqual({ ok: true });
    expect(result.fields).toEqual({ guide_fit_ok: true, guide_fit_candidates: ["marcus-aurelius", "lao-tzu"], guide_fit_council: false });
    expect(GUIDE_FIT_COUNCIL_AVAILABLE).toBe(false);
  });

  it("with the switch off nothing guide_fit-related is sent", () => {
    const result = guideFitRequestFor(requestInput({ store: setGuideFitEnabled(ready, false) }));
    expect(result.gate).toEqual({ ok: false, code: "off" });
    expect(result.fields).toEqual({});
  });

  it.each([
    ["the notice was not answered yet", { store: defaultGuideFitStore }, "notice_pending"],
    ["the device is offline or signed out", { backendAvailable: false }, "offline"],
    ["an owner tier preview is on", { ownerPreview: true }, "preview"],
    ["it is the first message", { userTurns: 1 }, "first_turn"],
    ["a chip was already shown in this chat", { chipShownInChat: true }, "already_shown"],
    ["a safety reply is in this chat", { safetyInChat: true }, "safety_in_chat"],
    ["the energy is out (no chip when all AI stops)", { energy: "out" }, "energy"],
    ["no guide can be offered", { candidateSlugs: [] }, "no_candidates"]
  ])("sends nothing when %s", (_label, overrides, code) => {
    const result = guideFitRequestFor(requestInput(overrides));
    expect(result.gate).toEqual({ ok: false, code });
    expect(result.fields).toEqual({});
  });

  it("sends nothing during quiet, rest, after opening a chip chat, or after two chips today", () => {
    expect(guideFitRequestFor(requestInput({ store: recordQuiet(ready, NOW) })).gate).toEqual({ ok: false, code: "quiet" });
    const rested = recordStay(recordStay(ready, "a", "career_decision", NOW), "b", "simplicity", NOW);
    expect(guideFitRequestFor(requestInput({ store: rested })).gate).toEqual({ ok: false, code: "rest" });
    expect(guideFitRequestFor(requestInput({ store: recordOpened(ready, NOW) })).gate).toEqual({ ok: false, code: "opened_rest" });
    const twice = recordChipShown(recordChipShown(ready, NOW), NOW);
    expect(guideFitRequestFor(requestInput({ store: twice })).gate).toEqual({ ok: false, code: "daily_cap" });
  });

  it("caps the candidate list the server sees", () => {
    const many = Array.from({ length: 40 }, (_unused, index) => `guide-${index}`);
    const fields = guideFitRequestFor(requestInput({ candidateSlugs: many })).fields as { guide_fit_candidates: string[] };
    expect(fields.guide_fit_candidates).toHaveLength(24);
  });
});

describe("candidates", () => {
  it("offers only openable historical figures with a real name and a one-line description", () => {
    const all = [
      persona("current"),
      persona("marcus-aurelius"),
      persona("book-guide", { type: "book_inspired_guide" }),
      persona("archetype", { type: "archetype_guide" }),
      persona("locked", { accessTier: "premium" }),
      persona("no-line", { shortDescription: { vi: "", en: "" } })
    ];
    const result = guideFitCandidates(all, "persona-current", (candidate) => candidate.accessTier === "free");
    expect(result.map((item) => item.slug)).toEqual(["marcus-aurelius"]);
  });
});

describe("done.guide_fit parsing", () => {
  it("accepts only known shapes", () => {
    expect(parseGuideFit(null)).toBeNull();
    expect(parseGuideFit([])).toBeNull();
    expect(parseGuideFit({ status: "guide", target: "marcus-aurelius", topic: "career_decision", sensitive: false }))
      .toEqual({ status: "guide", target: "marcus-aurelius", topic: "career_decision", sensitive: false });
    expect(parseGuideFit({ status: "guide" })?.status).toBe("none");
    expect(parseGuideFit({ status: "guide", target: "Not A Code!" })?.status).toBe("none");
    expect(parseGuideFit({ status: "mystery" })?.status).toBe("none");
    expect(parseGuideFit({ status: "none", quiet: true })?.quiet).toBe(true);
  });
});

describe("chip gate", () => {
  it("names the topic for non-sensitive topics", () => {
    expect(guideFitChipGate(chipInput())).toEqual({ show: true, variant: "topic", topicLabelId: "GF-20", topicKey: "career_decision" });
  });

  it("never names the topic when the server calls it sensitive, and waits for three messages", () => {
    const sensitive = chipInput({ fit: { status: "guide", topic: "career_decision", target: "marcus-aurelius", sensitive: true } });
    expect(guideFitChipGate({ ...sensitive, userTurns: 2 })).toEqual({ show: false, code: "too_early" });
    expect(guideFitChipGate({ ...sensitive, userTurns: 3 })).toEqual({ show: true, variant: "name", topicKey: "sensitive" });
    const worry = chipInput({ fit: { status: "guide", topic: "worry", target: "marcus-aurelius" }, userTurns: 3 });
    expect(guideFitChipGate(worry)).toEqual({ show: true, variant: "name", topicKey: "sensitive" });
  });

  it.each(["abuse_control", "loss_grief", "health"])("never shows a chip for %s", (topic) => {
    expect(guideFitChipGate(chipInput({ fit: { status: "guide", topic, target: "marcus-aurelius" }, userTurns: 9 }))).toEqual({ show: false, code: "blocked_topic" });
  });

  it("shows no chip when there is no suggestion, for the Council, or for a stale target", () => {
    expect(guideFitChipGate(chipInput({ fit: null }))).toEqual({ show: false, code: "no_fit" });
    expect(guideFitChipGate(chipInput({ fit: { status: "none" } }))).toEqual({ show: false, code: "no_fit" });
    expect(guideFitChipGate(chipInput({ fit: { status: "council", target: "marcus-aurelius" } }))).toEqual({ show: false, code: "council_unavailable" });
    expect(guideFitChipGate(chipInput({ target: undefined }))).toEqual({ show: false, code: "stale_target" });
    expect(guideFitChipGate(chipInput({ target: persona("someone-else") }))).toEqual({ show: false, code: "stale_target" });
  });

  it("shows no chip on the first message of a chat", () => {
    expect(guideFitChipGate(chipInput({ userTurns: 1 }))).toEqual({ show: false, code: "too_early" });
  });

  it("shows no chip after a safety reply, on a fallback reply, when energy is out, or when switched off", () => {
    expect(guideFitChipGate(chipInput({ safetyInChat: true }))).toEqual({ show: false, code: "safety_in_chat" });
    expect(guideFitChipGate(chipInput({ replyWasFallback: true }))).toEqual({ show: false, code: "fallback_reply" });
    expect(guideFitChipGate(chipInput({ energy: "out" }))).toEqual({ show: false, code: "energy" });
    expect(guideFitChipGate(chipInput({ store: setGuideFitEnabled(ready, false) }))).toEqual({ show: false, code: "off" });
    expect(guideFitChipGate(chipInput({ store: recordQuiet(ready, NOW) }))).toEqual({ show: false, code: "quiet" });
  });

  it("does not repeat the same guide and topic for 30 days after Stay, but allows another topic", () => {
    const stayed = recordStay(ready, "marcus-aurelius", "career_decision", NOW);
    expect(guideFitChipGate(chipInput({ store: stayed }))).toEqual({ show: false, code: "dismissed" });
    expect(guideFitChipGate(chipInput({ store: stayed, fit: { status: "guide", topic: "simplicity", target: "marcus-aurelius" } })).show).toBe(true);
  });
});

describe("carry-over", () => {
  const messages: CarryMessage[] = [
    { role: "user", text: "Mình đang phân vân chuyện đổi việc." },
    { role: "guide", text: "Bạn đang cân nhắc điều gì nhất?" },
    { role: "user", text: "Mình sợ mất sự ổn định." }
  ];

  it("fills the composer with the person's last message", () => {
    expect(carryOverPrefill(messages)).toBe("Mình sợ mất sự ổn định.");
    expect(carryOverPrefill([{ role: "guide", text: "Xin chào" }])).toBe("");
  });

  it("sends no context at all when the row is unticked", () => {
    expect(buildCarryContext({ carryOn: false, summary: "x", messages, language: "vi", fromName: "A", sourceId: "s" })).toBeUndefined();
  });

  it("sends no context when the old chat had fewer than two messages of the person", () => {
    expect(buildCarryContext({ carryOn: true, summary: "x", messages: messages.slice(0, 2), language: "vi", fromName: "A", sourceId: "s" })).toBeUndefined();
  });

  it("uses the server summary, or the last three messages when it is missing", () => {
    const withSummary = buildCarryContext({ carryOn: true, summary: "Tóm tắt ngắn.", messages, language: "vi", fromName: "Marcus", sourceId: "s1" });
    expect(withSummary).toMatchObject({ sourceType: "previous_chat", sourceId: "s1", safeSummary: "Tóm tắt ngắn." });
    const fallback = buildCarryContext({ carryOn: true, summary: null, messages, language: "en", fromName: "Marcus", sourceId: "s1" });
    expect(fallback?.safeSummary).toContain("The person: Mình sợ mất sự ổn định.");
    expect(fallback?.safeSummary).toContain("The guide:");
  });

  it("never carries a line that trips the safety check", () => {
    const risky: CarryMessage[] = [
      { role: "user", text: "Mình muốn tự tử." },
      { role: "guide", text: "Mình ở đây với bạn." },
      { role: "user", text: "Mình sợ mất việc." }
    ];
    const summary = fallbackCarrySummary(risky, "vi");
    expect(summary).not.toMatch(/tự tử/);
    expect(summary).toContain("Mình sợ mất việc.");
  });

  it("is only sent to the guide it was opened for and not after the person removed it", () => {
    const carry: CarryState = { fromPersonaId: "a", fromSessionId: "sess", fromName: "A", toPersonaId: "b", ticked: true, summary: "S", summaryRemoved: false, messages, prefill: "p" };
    expect(carryContextForSend(carry, "b", "vi")?.safeSummary).toBe("S");
    expect(carryContextForSend(carry, "c", "vi")).toBeUndefined();
    expect(carryContextForSend({ ...carry, summaryRemoved: true }, "b", "vi")).toBeUndefined();
    expect(carryContextForSend({ ...carry, ticked: false }, "b", "vi")).toBeUndefined();
    expect(carryContextForSend(null, "b", "vi")).toBeUndefined();
  });
});
