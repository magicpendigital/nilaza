import figures from "../../../packages/content/data/personas-figures.json" with { type: "json" };
import books from "../../../packages/content/data/personas-books.json" with { type: "json" };
import archetypes from "../../../packages/content/data/personas-archetypes.json" with { type: "json" };
import classics from "../../../packages/content/data/persona-roster-v4-classics.json" with { type: "json" };
import { ORACLE_GUIDES, ORACLE_MAX_REPLY_CHARS, enabledOracleTools, oracleActionCard, oracleAppGuideBlock, oracleActionsFromTools, oracleToolInstructions, oracleToolReminder, parseOracleToolOutput, type OracleHandoff } from "./oracle-tools.ts";

function equal(a: unknown, b: unknown) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`mismatch: ${JSON.stringify(a)} != ${JSON.stringify(b)}`); }
function assert(value: unknown, reason: string) { if (!value) throw new Error(reason); }

const heuristic: OracleHandoff = {
  sourceType: "oracle", sourceId: "s1", userMessage: "Mình rối chuyện tình cảm", safeSummary: "Mình rối chuyện tình cảm",
  suggestedPersonaSlug: "the-mystic", suggestedCouncilTemplateId: "overthinking", suggestedTarotTopic: "self",
  suggestedTarotSpread: "past-present-future", suggestedAstrologyFocus: "soul"
};

Deno.test("parses a fenced JSON answer and keeps at most three known tools", () => {
  const text = "```json\n" + JSON.stringify({
    reply: "Mình nghe thấy bạn đang rối.",
    tools: [
      { tool: "draw_tarot", topic: "love", question: "Mình nên hiểu người ấy thế nào?" },
      { tool: "draw_tarot" },
      { tool: "delete_account" },
      { tool: "ask_guide", guide: "the-love-oracle" },
      { tool: "open_council", template: "love_confusion" }
    ]
  }) + "\n```";
  const { output, reason } = parseOracleToolOutput(text);
  equal(reason, undefined);
  equal(output!.tools.map(tool => tool.tool), ["draw_tarot", "ask_guide", "open_council"]);
  equal(output!.tools[0].topic, "love");
  equal(output!.tools[1].guide, "the-love-oracle");
  equal(output!.tools[2].template, "love_confusion");
});

Deno.test("drops parameters outside the allowlists", () => {
  const { output } = parseOracleToolOutput(JSON.stringify({
    reply: "Ok.", tools: [{ tool: "ask_guide", guide: "real-person" }, { tool: "open_council", template: "anything" }]
  }));
  equal(output!.tools, [{ tool: "ask_guide" }, { tool: "open_council" }]);
});

Deno.test("rejects unusable answers with a content-free code", () => {
  equal(parseOracleToolOutput("   ").reason, "empty");
  equal(parseOracleToolOutput("{not json}").reason, "invalid_json");
  equal(parseOracleToolOutput(JSON.stringify({ tools: [] })).reason, "missing_reply");
  equal(parseOracleToolOutput(JSON.stringify({ reply: "{\"tools\": []}" })).reason, "reply_is_json");
});

Deno.test("live trace 2026-11-12: prose is a reply without tools, and common key variants are read", () => {
  const prose = parseOracleToolOutput("Mình nghe thấy bạn đang rối {một chút}. Bạn muốn bắt đầu từ đâu?");
  equal(prose.reason, undefined);
  equal(prose.output!.tools, []);
  assert(prose.output!.reply.startsWith("Mình nghe thấy"), "prose reply lost");
  const variant = parseOracleToolOutput(JSON.stringify({ response: "Ok.", actions: ["draw_tarot", { name: "Ask_Guide", guide: "laozi" }] }));
  equal(variant.output!.reply, "Ok.");
  equal(variant.output!.tools, [{ tool: "draw_tarot" }, { tool: "ask_guide", guide: "laozi" }]);
});

Deno.test("instructions come before the bundle and the format reminder after it", () => {
  assert(oracleToolInstructions("vi").includes("overrides any later line"), "override missing");
  assert(oracleToolReminder("vi").includes("exactly one JSON object") && oracleToolReminder("vi").includes("Vietnamese"), "reminder missing");
});

Deno.test("bounds the reply and accepts an answer with no tools", () => {
  const { output } = parseOracleToolOutput(JSON.stringify({ reply: "a".repeat(2000) }));
  equal(output!.reply.length, ORACLE_MAX_REPLY_CHARS);
  equal(output!.tools, []);
});

Deno.test("tool parameters refine the handoff and build catalog cards", () => {
  const built = oracleActionsFromTools([{ tool: "draw_tarot", topic: "love", question: "Q?" }, { tool: "ask_guide", guide: "the-love-oracle" }], heuristic);
  equal(built.intent, "tarot_handoff");
  equal(built.actionCards.map(card => card.kind), ["draw_tarot", "ask_guide"]);
  equal(built.handoffContext.suggestedTarotTopic, "love");
  equal(built.handoffContext.suggestedTarotSpread, "situation-challenge-advice");
  equal(built.handoffContext.suggestedPersonaSlug, "the-love-oracle");
  equal(built.handoffContext.userMessage, "Q?");
  assert(built.actionCards[0].label.vi.length > 0, "card label missing");
  equal(oracleActionsFromTools([], heuristic).intent, "reflect");
});

Deno.test("instructions name the reply language and the JSON contract", () => {
  assert(oracleToolInstructions("vi").includes("Vietnamese"), "vi language missing");
  assert(oracleToolInstructions("en").includes("\"tools\""), "contract missing");
});

const hiddenSlugs: string[] = classics.hiddenGuides.map((entry: { slug: string }) => entry.slug);

Deno.test("Oracle can suggest every active persona that roster v4 does not hide, including the previously missing guides", () => {
  const slugs = [...figures, ...books, ...archetypes].filter((persona: { status: string; slug: string }) => persona.status === "active" && !hiddenSlugs.includes(persona.slug)).map((persona: { slug: string }) => persona.slug);
  equal(Object.keys(ORACLE_GUIDES).sort(), [...slugs].sort());
  for (const slug of ["confucius", "sun-tzu", "dhammapada", "i-ching"]) {
    assert(slug in ORACLE_GUIDES, `${slug} missing from Oracle guides`);
  }
  const output = parseOracleToolOutput(JSON.stringify({ reply: "Ok.", tools: [{ tool: "ask_guide", guide: "i-ching" }] }));
  equal(output.output!.tools, [{ tool: "ask_guide", guide: "i-ching" }]);
  assert(oracleToolInstructions("en").includes("dhammapada"), "instructions must list the new guides");
});

Deno.test("Oracle never offers a hidden old guide and maps an old slug to its replacement", () => {
  assert(hiddenSlugs.length === 6, "expected six hidden guides in the roster v4 table");
  const instructions = oracleToolInstructions("vi");
  for (const entry of classics.hiddenGuides as Array<{ slug: string; replacedBy: { slug: string } }>) {
    assert(!(entry.slug in ORACLE_GUIDES), `${entry.slug} must not be offered`);
    assert(entry.replacedBy.slug in ORACLE_GUIDES, `${entry.replacedBy.slug} must be offered`);
    assert(!instructions.includes(entry.slug + " ("), `${entry.slug} must not be listed in the instructions`);
    const { output } = parseOracleToolOutput(JSON.stringify({ reply: "Ok.", tools: [{ tool: "ask_guide", guide: entry.slug }] }));
    equal(output!.tools, [{ tool: "ask_guide", guide: entry.replacedBy.slug }]);
  }
});

Deno.test("the guide list sent to the model is slug = the name the app shows (what it suits), in the user's language", () => {
  const vi = oracleToolInstructions("vi"), en = oracleToolInstructions("en");
  assert(vi.includes("the-love-oracle = Ines (love, needs, boundaries"), "Ines missing in vi");
  assert(vi.includes("laozi = Lão Tử (") && vi.includes("sun-tzu = Tôn Tử (") && vi.includes("i-ching = Kinh Dịch ("), "vi names");
  assert(en.includes("laozi = Laozi (") && en.includes("sun-tzu = Sun Tzu (") && en.includes("i-ching = I Ching ("), "en names");
  for (const entry of classics.hiddenGuides as Array<{ slug: string }>) {
    assert(!vi.includes(entry.slug) && !en.includes(entry.slug), `${entry.slug} must not be in the instructions`);
  }
  for (const hiddenName of ["Shadow Mirror", "Communication Mentor", "Calm Living Mentor", "Harmony Guide", "Stoic Journal", "Strategic Thinker"]) {
    assert(!en.includes(hiddenName), `${hiddenName} must not be in the instructions`);
  }
  assert(en.includes("Name at most one guide") && en.includes("add an ask_guide tool"), "name and card must agree");
  assert(vi.includes("Never use Chinese characters") && vi.includes("Lão Tử"), "script rule missing");
  assert(oracleToolReminder("en").includes("Latin letters only") && oracleToolReminder("en").includes("matching ask_guide"), "reminder");
});

Deno.test("«Ở lại đây» is gone: no reflect_here tool in the catalog or the instructions, and a model that still sends it is dropped", () => {
  assert(!oracleToolInstructions("vi").includes("- reflect_here"), "reflect_here must not be offered");
  assert(oracleToolInstructions("vi").includes("There is no \"reflect here\" step"), "the override of the bundle line is missing");
  assert(!enabledOracleTools().some(action => action.kind === "reflect_here"), "catalog still has reflect_here");
  equal(parseOracleToolOutput(JSON.stringify({ reply: "Ok.", tools: [{ tool: "reflect_here" }, { tool: "draw_tarot" }] })).output!.tools, [{ tool: "draw_tarot" }]);
  equal(parseOracleToolOutput(JSON.stringify({ reply: "Ok.", actions: ["reflect_here"] })).output!.tools, []);
  equal(oracleActionsFromTools([], heuristic).intent, "reflect");
});

Deno.test("action cards come from one catalog and keep the shape the app reads", () => {
  const card = oracleActionCard("draw_tarot", heuristic)!;
  equal(Object.keys(card).sort(), ["detail", "enabled", "handoffContext", "icon", "id", "kind", "label", "target"]);
  equal(card.id, "draw_tarot");
  assert(oracleActionCard("reflect_here" as never, heuristic) === undefined, "unknown kind has no card");
});

Deno.test("«Sổ tay Nilaza» is in the instructions in the user's language only, as static text inside the token budget", () => {
  const vi = oracleToolInstructions("vi"), en = oracleToolInstructions("en");
  for (const [text, own, other] of [[vi, "Nilaza là app đồng hành", "Nilaza is a companion app"], [en, "Nilaza is a companion app", "Nilaza là app đồng hành"]] as const) {
    assert(text.includes("Nilaza app facts"), "facts header missing");
    assert(text.includes(own) && !text.includes(other), "one language only");
    assert(text.includes("Ai đọc được chuyện bạn kể") || text.includes("Who can read what you tell Nilaza"), "privacy page pointer missing");
  }
  // Rough estimate (Vietnamese ~2.5 characters per token, English ~4): the brief asked for about 600 tokens; the facts need about 850 (vi) and 650 (en) with headers. Hard cap 950 for the whole block so the prompt cannot grow unnoticed.
  const guideChars = (locale: "vi" | "en") => oracleAppGuideBlock(locale).length;
  assert(guideChars("vi") / 2.5 <= 950, `vi facts too long: ${guideChars("vi")} characters`);
  assert(guideChars("en") / 4 <= 900, `en facts too long: ${guideChars("en")} characters`);
});

Deno.test("«Sổ tay Nilaza» carries no price, discount, Nil amount, countdown or exact turn count, and no user data", () => {
  for (const locale of ["vi", "en"] as const) {
    const block = oracleAppGuideBlock(locale);
    assert(!/\d/.test(block.replace(/115/g, "")), `a digit other than the 115 pointer in the ${locale} facts`);
    assert(!/giảm giá|khuyến mãi|đếm ngược|discount|countdown|\bNil\b|premium|₫|\$|USD|VND/i.test(block), `money or pressure wording in ${locale} facts`);
    assert(!/chẩn đoán chắc|guarantee|cure|chữa khỏi/i.test(block), "promise wording");
  }
  assert(oracleAppGuideBlock("vi").includes("không chẩn đoán") && oracleAppGuideBlock("en").includes("does not diagnose"), "the not-a-diagnosis line is missing");
  assert(oracleAppGuideBlock("vi").includes("không nhận nội dung Nhật ký"), "journal line missing");
});

Deno.test("the facts text matches the Oracle copy the app shows (tab names and privacy page title)", async () => {
  const copy = await Deno.readTextFile(new URL("../../../apps/mobile/src/features/chat/chatV5Copy.ts", import.meta.url));
  for (const name of ["Tarot", "Chiêm tinh", "Hội đồng", "Nhật ký"]) assert(copy.includes(name) && oracleAppGuideBlock("vi").includes(name), `${name} is not in both`);
  assert(copy.includes("Ai đọc được chuyện bạn kể") && oracleAppGuideBlock("vi").includes("«Ai đọc được chuyện bạn kể»"), "privacy page title differs from the app");
  assert(copy.includes("Who can read what you tell Nilaza") && oracleAppGuideBlock("en").includes("«Who can read what you tell Nilaza»"), "en privacy page title differs from the app");
});

Deno.test("never keeps more than three tools, even when the model lists four valid ones", () => {
  const { output } = parseOracleToolOutput(JSON.stringify({
    reply: "Ok.", tools: [{ tool: "draw_tarot" }, { tool: "ask_guide" }, { tool: "open_council" }, { tool: "cast_astrology" }]
  }));
  equal(output!.tools.map(tool => tool.tool), ["draw_tarot", "ask_guide", "open_council"]);
});

Deno.test("browse_guides is a known tool with no parameter and becomes a card that only opens the guide list", () => {
  const { output } = parseOracleToolOutput(JSON.stringify({ reply: "Ok.", tools: [{ tool: "browse_guides", guide: "the-mystic" }] }));
  equal(output!.tools, [{ tool: "browse_guides" }]);
  const { actionCards } = oracleActionsFromTools(output!.tools, {
    sourceType: "oracle", sourceId: "s", userMessage: "q", safeSummary: "q", suggestedPersonaSlug: "the-mystic",
    suggestedCouncilTemplateId: "overthinking", suggestedTarotTopic: "self", suggestedTarotSpread: "past-present-future", suggestedAstrologyFocus: "soul"
  });
  equal(actionCards.map((card: { kind: string }) => card.kind), ["browse_guides"]);
});
