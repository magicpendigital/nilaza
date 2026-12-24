import { tarotHandoffPreset } from "../tarotHandoff";

const topics = [{ id: "love" }, { id: "self" }] as const;
const spreads = [{ id: "daily-one" }, { id: "past-present-future" }] as const;

describe("tarotHandoffPreset", () => {
  it("keeps the question asked in Oracle with the suggested topic and spread", () => {
    expect(tarotHandoffPreset({ userMessage: "Mình nên làm gì?", suggestedTarotTopic: "love", suggestedTarotSpread: "daily-one" }, topics, spreads))
      .toEqual({ topic: "love", spread: "daily-one", question: "Mình nên làm gì?" });
  });

  it("falls back when the suggestion is missing or unknown", () => {
    expect(tarotHandoffPreset({ userMessage: "", suggestedTarotTopic: "money" }, topics, spreads))
      .toEqual({ topic: "self", spread: "past-present-future", question: "" });
  });
});
