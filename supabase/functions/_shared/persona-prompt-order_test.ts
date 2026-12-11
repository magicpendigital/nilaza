import { assemblePersonaPromptStack } from "./persona-prompt-assembler.ts";
import { bucketOf, parseB2Percent, promptOrderFor } from "./persona-prompt-order.ts";
import { KNOWLEDGE_BRIEFS } from "./knowledge-briefs.generated.ts";

function assert(value: unknown, label: string) { if (!value) throw new Error(label); }

Deno.test("canary: unset or invalid percent is 0; 0 is legacy for everyone; 100 is b2 for everyone", () => {
  for (const raw of [undefined, null, "", "abc", "-5", "1.5", "1000", " "]) assert(parseB2Percent(raw) === 0, `percent ${String(raw)} -> 0`);
  assert(parseB2Percent("100") === 100 && parseB2Percent(" 10 ") === 10, "valid values");
  const ids = Array.from({ length: 500 }, (_, index) => `user-${index}`);
  assert(ids.every((id) => promptOrderFor(id, "0") === "legacy" && promptOrderFor(id, undefined) === "legacy"), "0 -> legacy");
  assert(ids.every((id) => promptOrderFor(id, "100") === "b2"), "100 -> b2");
  assert(promptOrderFor(null, "100") === "legacy" && promptOrderFor("", "100") === "legacy", "no user id -> legacy");
});

Deno.test("canary: 10 percent is about 10 percent of ids and stable per id", () => {
  const ids = Array.from({ length: 2000 }, (_, index) => `00000000-0000-4000-8000-${String(index).padStart(12, "0")}`);
  const b2 = ids.filter((id) => promptOrderFor(id, "10") === "b2").length;
  assert(b2 > 120 && b2 < 280, `expected about 200 of 2000, got ${b2}`);
  assert(ids.every((id) => promptOrderFor(id, "10") === promptOrderFor(id, "10") && bucketOf(id) >= 0 && bucketOf(id) < 100), "stable");
  // Raising the percent only adds ids; nobody leaves b2 when the percent goes up.
  assert(ids.filter((id) => promptOrderFor(id, "10") === "b2").every((id) => promptOrderFor(id, "25") === "b2"), "monotonic");
});

Deno.test("b2: layers run L0, L1, then L2; user data never enters the system prompt; legacy has no prefix hash", async () => {
  const brief = KNOWLEDGE_BRIEFS[0];
  const persona = { id: brief.personaId, slug: brief.slug } as never;
  const b2 = await assemblePersonaPromptStack({ language: "vi", persona, outputStyle: "knowledge", promptOrder: "b2", userContext: { nickname: "ZZNICK", goals: ["ZZGOAL"], tone: "direct" } });
  const text = b2.assembledSystemPrompt;
  const order = ["[Base Rules]", "[Loaded Persona Skill]", `[Knowledge Brief: ${brief.personaId}`, "[Guide Context]", "[Role In Context: chat_1_1]", "[Allowed User Context]", "[Output Contract]"].map((header) => text.indexOf(header));
  assert(order.every((position) => position >= 0) && order.every((position, index) => index === 0 || position > order[index - 1]), `layer order ${JSON.stringify(order)}`);
  assert(!text.includes("ZZNICK") && !text.includes("ZZGOAL"), "no user data in the system prompt");
  assert(b2.promptOrder === "b2" && /^[0-9a-f]{64}$/.test(b2.prefixHash ?? ""), "b2 metadata");
  const legacy = await assemblePersonaPromptStack({ language: "vi", persona, outputStyle: "knowledge" });
  assert(legacy.promptOrder === "legacy" && legacy.prefixHash === undefined, "legacy metadata");
  assert(legacy.assembledSystemPrompt.indexOf("[Feature System Prompt]") === 0, "legacy still starts with the feature prompt");
});

function fakeSupabase(globalText: string, skillText: string) {
  const rows: Record<string, unknown> = {
    personas: [{ id: "00000000-0000-4000-8000-0000000000aa", slug: "aristotle", name: { vi: "Aristotle" }, themes: [], tone: [] }],
    global: [{ id: "g", version: "g-v1", prompt_text: globalText, locale: "vi" }],
    persona: [{ id: "p", version: "skill-v1", prompt_text: skillText, locale: "vi" }]
  };
  return {
    from(table: string) {
      let ownerType = "";
      const query: Record<string, unknown> = {};
      for (const name of ["select", "is", "order"]) query[name] = () => query;
      query.eq = (column: string, value: unknown) => { if (column === "owner_type") ownerType = String(value); return query; };
      query.limit = async () => ({ data: table === "personas" ? rows.personas : rows[ownerType], error: null });
      return query;
    }
  };
}

Deno.test("b2: editing the role text (L2) or the contract keeps the prefix hash; editing the guide core or language changes it", async () => {
  const persona = { slug: "aristotle" };
  const make = (globalText: string, skillText: string, language: string, outputStyle: "concise" | "knowledge") =>
    assemblePersonaPromptStack({ supabase: fakeSupabase(globalText, skillText), language, persona, outputStyle, promptOrder: "b2" });
  const base = await make("Vai trò A.", "Lõi Aristotle v1.", "vi", "concise");
  const roleEdited = await make("Vai trò B, dài hơn nhiều.", "Lõi Aristotle v1.", "vi", "concise");
  const styleEdited = await make("Vai trò A.", "Lõi Aristotle v1.", "vi", "knowledge");
  assert(base.prefixHash === roleEdited.prefixHash && base.prefixHash === styleEdited.prefixHash, "L2 edits keep the prefix");
  assert(base.assembledSystemPrompt !== roleEdited.assembledSystemPrompt && base.assembledSystemPrompt !== styleEdited.assembledSystemPrompt, "the full prompt does change");
  assert((await make("Vai trò A.", "Lõi Aristotle v2.", "vi", "concise")).prefixHash !== base.prefixHash, "a new guide core changes the prefix");
  const english = await assemblePersonaPromptStack({ supabase: fakeSupabase("Role.", "Core."), language: "en", persona, promptOrder: "b2" });
  assert(english.prefixHash !== base.prefixHash, "language changes the prefix");
  const legacyRole = await assemblePersonaPromptStack({ supabase: fakeSupabase("Vai trò A.", "Lõi Aristotle v1."), language: "vi", persona });
  assert(legacyRole.assembledSystemPrompt.indexOf("Lõi Aristotle v1.") > legacyRole.assembledSystemPrompt.indexOf("Vai trò A."), "legacy puts the role text before the core (why its prefix changes with every role edit)");
});
