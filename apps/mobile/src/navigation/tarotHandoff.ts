/** What an Oracle «draw Tarot» suggestion carries into a new Tarot session, including the person's own question. */
export function tarotHandoffPreset<Topic extends string, Spread extends string>(
  context: { userMessage: string; suggestedTarotTopic?: string; suggestedTarotSpread?: string },
  topics: ReadonlyArray<{ id: Topic }>,
  spreads: ReadonlyArray<{ id: Spread }>
): { topic: Topic | "self"; spread: Spread | "past-present-future"; question: string } {
  return {
    topic: topics.find((topic) => topic.id === context.suggestedTarotTopic)?.id ?? "self",
    spread: spreads.find((spread) => spread.id === context.suggestedTarotSpread)?.id ?? "past-present-future",
    question: context.userMessage
  };
}
