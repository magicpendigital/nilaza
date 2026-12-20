import { resolveOracleOutput } from "./oracle-output-check.ts";

function equal(a: unknown, b: unknown, label = "") { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${label} mismatch: ${JSON.stringify(a)} != ${JSON.stringify(b)}`); }
const answer = (reply: string, tools: unknown[] = []) => JSON.stringify({ reply, tools });

Deno.test("a clean Vietnamese answer with matching name and card passes in both modes", () => {
  const text = answer("Ines hợp với chuyện tình cảm và ranh giới.", [{ tool: "ask_guide", guide: "the-love-oracle" }]);
  for (const mode of ["strict", "repair"] as const) {
    const result = resolveOracleOutput(text, "vi", mode);
    equal(result.reason, undefined, mode);
    equal(result.output?.tools, [{ tool: "ask_guide", guide: "the-love-oracle" }], mode);
  }
});

Deno.test("Chinese, Japanese and Korean text is rejected in both modes with a content-free code", () => {
  for (const mode of ["strict", "repair"] as const) {
    equal(resolveOracleOutput(answer("Hãy hỏi 老子 nhé."), "vi", mode).reason, "script:han", mode);
    equal(resolveOracleOutput(answer("Có thể thử こんにちは."), "vi", mode).reason, "script:kana", mode);
    equal(resolveOracleOutput(answer("Try 안녕하세요."), "en", mode).reason, "script:hangul", mode);
  }
});

Deno.test("the script check covers tool parameters, not only the reply", () => {
  equal(resolveOracleOutput(answer("Ổn rồi.", [{ tool: "draw_tarot", question: "老子说什么？" }]), "vi", "strict").reason, "script:han");
});

Deno.test("Vietnamese with marks, Lão Tử and emoji pass", () => {
  equal(resolveOracleOutput(answer("Lão Tử nhắc bạn chậm lại một chút 🌿 — không vội đâu."), "vi", "strict").reason, undefined);
});

Deno.test("a hidden or unknown guide name is rejected in both modes", () => {
  for (const mode of ["strict", "repair"] as const) {
    equal(resolveOracleOutput(answer("Communication Mentor hợp với bạn."), "vi", mode).reason, "guide_hidden", mode);
    equal(resolveOracleOutput(answer("Bạn thử hỏi người dẫn Mira nhé."), "vi", mode).reason, "guide_unknown", mode);
  }
});

Deno.test("name and card disagree: strict rejects, repair follows the named guide", () => {
  const text = answer("Rowan hợp với chuyện chọn lựa.", [{ tool: "ask_guide", guide: "the-love-oracle" }]);
  equal(resolveOracleOutput(text, "vi", "strict").reason, "guide_mismatch");
  equal(resolveOracleOutput(text, "vi", "repair").output?.tools, [{ tool: "ask_guide", guide: "the-clear-strategist" }]);
});

Deno.test("repair keeps the card when the reply names its guide among others, drops it when it names two others", () => {
  const withCard = answer("Ines hay Rowan đều hợp.", [{ tool: "ask_guide", guide: "the-love-oracle" }]);
  equal(resolveOracleOutput(withCard, "vi", "repair").output?.tools, [{ tool: "ask_guide", guide: "the-love-oracle" }]);
  equal(resolveOracleOutput(withCard, "vi", "strict").reason, "guide_mismatch");
  const wrong = answer("Rowan hay Zoe đều hợp.", [{ tool: "ask_guide", guide: "the-love-oracle" }, { tool: "draw_tarot" }]);
  equal(resolveOracleOutput(wrong, "vi", "repair").output?.tools, [{ tool: "draw_tarot" }]);
});

Deno.test("a guide card without a guide takes the one guide the reply names", () => {
  for (const mode of ["strict", "repair"] as const) {
    equal(resolveOracleOutput(answer("Lão Tử hợp với chuyện buông bớt.", [{ tool: "ask_guide" }]), "vi", mode).output?.tools, [{ tool: "ask_guide", guide: "laozi" }], mode);
  }
  // Two names and no guide on the card: left as it is, the default guide of the handoff applies.
  equal(resolveOracleOutput(answer("Ines hay Rowan đều hợp.", [{ tool: "ask_guide" }]), "vi", "strict").output?.tools, [{ tool: "ask_guide" }]);
});

Deno.test("a reply that names a guide with no guide card is left alone; English names work too", () => {
  equal(resolveOracleOutput(answer("Ines is good with relationships.", [{ tool: "draw_tarot" }]), "en", "strict").output?.tools, [{ tool: "draw_tarot" }]);
  equal(resolveOracleOutput(answer("Laozi suits slowing down.", [{ tool: "ask_guide", guide: "laozi" }]), "en", "strict").reason, undefined);
  equal(resolveOracleOutput(answer("Lão Tử hợp với chuyện buông bớt.", [{ tool: "ask_guide", guide: "laozi" }]), "vi", "strict").reason, undefined);
});

Deno.test("an old guide slug on the card is read as its replacement before the name check", () => {
  const text = answer("Ines giúp bạn nói điều khó nói.", [{ tool: "ask_guide", guide: "communication-mentor" }]);
  equal(resolveOracleOutput(text, "vi", "strict").output?.tools, [{ tool: "ask_guide", guide: "the-love-oracle" }]);
});

Deno.test("reflect_here is not a tool any more: dropped like any unknown tool", () => {
  const text = answer("Bạn cứ kể tiếp nhé.", [{ tool: "reflect_here" }, { tool: "draw_tarot" }]);
  equal(resolveOracleOutput(text, "vi", "strict").output?.tools, [{ tool: "draw_tarot" }]);
});
