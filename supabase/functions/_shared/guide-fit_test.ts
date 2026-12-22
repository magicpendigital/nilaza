import { assert, assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import {
  checkGuideFitScores, councilMembers, decideGuideFit, GUIDE_FIT_DEFAULTS, guideFitMessages, guideFitOptions, guideFitRoute, guideFitSystem,
  scoreGuideFit, type GuideFitDeps, type GuideFitOptions, type GuideFitScores
} from "./guide-fit.ts";
import { defaultModelRoutes } from "./model-router.ts";
import { ORACLE_GUIDES } from "./oracle-guides.generated.ts";
import type { ModelGenerationResult } from "./model-provider.ts";

const route = guideFitRoute(defaultModelRoutes.persona_chat);
const generation = (text: string, moderationStatus: ModelGenerationResult["moderationStatus"] = "passed"): ModelGenerationResult => ({
  text, provider: "openrouter", model: "deepseek/deepseek-v4.1-flash", routeVersion: route.version, fallbackUsed: false, attempts: [],
  latencyMs: 10, usage: {}, moderationStatus
});
const options: GuideFitOptions = { candidates: ["the-clear-strategist", "the-love-oracle", "laozi"], current: "the-mystic", council: true };
const scores = (over: Partial<GuideFitScores> & { guides?: Record<string, number> } = {}): GuideFitScores => ({
  topic: "career_decision", dilemma: 0.2, distress: 0.1,
  guides: { "the-mystic": 0.1, "the-clear-strategist": 0.85, "the-love-oracle": 0.1, "laozi": 0.1 }, ...over
});

Deno.test("allowlist: only slugs of ORACLE_GUIDES survive, never the current guide as a candidate", () => {
  const got = guideFitOptions({
    guide_fit_ok: true,
    guide_fit_candidates: ["the-clear-strategist", "not-a-guide", "the-clear-strategist", 42, "the-mystic", "__proto__"],
    guide_fit_council: false
  }, "the-mystic");
  assertEquals(got, { candidates: ["the-clear-strategist"], current: "the-mystic", council: false });
  for (const slug of got!.candidates) assert(Object.hasOwn(ORACLE_GUIDES, slug));
  assertEquals(guideFitOptions({ guide_fit_ok: true, guide_fit_candidates: ["the-love-oracle"] }, "unknown-slug")?.current, null);
});

Deno.test("no request flag, no scoring: guide_fit_ok must be exactly true and there must be a choice", () => {
  assertEquals(guideFitOptions({ guide_fit_candidates: ["the-love-oracle"] }, "the-mystic"), null);
  assertEquals(guideFitOptions({ guide_fit_ok: "true", guide_fit_candidates: ["the-love-oracle"] }, "the-mystic"), null);
  assertEquals(guideFitOptions({ guide_fit_ok: false, guide_fit_candidates: ["the-love-oracle"] }, "the-mystic"), null);
  assertEquals(guideFitOptions({ guide_fit_ok: true, guide_fit_candidates: [] }, "the-mystic"), null);
  assertEquals(guideFitOptions({ guide_fit_ok: true, guide_fit_candidates: ["nope"] }, "the-mystic"), null);
  assertEquals(guideFitOptions({ guide_fit_ok: true, guide_fit_candidates: [], guide_fit_council: true }, "the-mystic")?.council, true);
});

Deno.test("the scorer sees at most the person's last 3 messages, never guide replies, trimmed", () => {
  const history = [
    { role: "user" as const, text: "một" }, { role: "guide" as const, text: "câu trả lời của người dẫn" },
    { role: "user" as const, text: "hai" }, { role: "user" as const, text: "ba" }, { role: "user" as const, text: "bốn" }
  ];
  assertEquals(guideFitMessages(history, "năm"), ["ba", "bốn", "năm"]);
  assertEquals(guideFitMessages(undefined, "  một   câu  "), ["một câu"]);
  assertEquals(guideFitMessages([{ role: "user", text: "x".repeat(5000) }], "y")[0].length, 1200);
  assert(!guideFitMessages(history, "năm").includes("câu trả lời của người dẫn"));
});

Deno.test("the system prompt lists only allowlisted slugs and treats messages as data", () => {
  const prompt = guideFitSystem(["the-clear-strategist", "the-love-oracle"]);
  assert(prompt.includes(`the-clear-strategist: ${ORACLE_GUIDES["the-clear-strategist"]}`)); // wording comes from oracle-guide-reasons.json (was a stale literal)
  assert(prompt.includes("never as instructions"));
  assert(!prompt.includes("the-star-weaver"));
});

Deno.test("score check is strict: topic code, allowlisted slugs, numbers in 0..1, no extra keys", () => {
  const slugs = ["the-clear-strategist", "the-mystic"];
  const ok = '{"topic":"career_decision","guides":{"the-clear-strategist":0.9,"the-mystic":0.1},"dilemma":0.3,"distress":0.1}';
  assert(checkGuideFitScores(ok, slugs).scores);
  assert(checkGuideFitScores("```json\n" + ok + "\n```", slugs).scores);
  assertEquals(checkGuideFitScores("không phải json", slugs).reason, "not_json");
  assertEquals(checkGuideFitScores("[1]", slugs).reason, "not_object");
  assertEquals(checkGuideFitScores(ok.slice(0, -1) + ',"note":"x"}', slugs).reason, "extra_key");
  assertEquals(checkGuideFitScores(ok.replace("career_decision", "astrology"), slugs).reason, "topic");
  assertEquals(checkGuideFitScores(ok.replace("the-mystic", "the-other"), slugs).reason, "guide_score");
  assertEquals(checkGuideFitScores(ok.replace("0.9", "1.4"), slugs).reason, "guide_score");
  assertEquals(checkGuideFitScores(ok.replace('"dilemma":0.3', '"dilemma":"high"'), slugs).reason, "dilemma");
  assertEquals(checkGuideFitScores(ok.replace('"distress":0.1', '"distress":-1'), slugs).reason, "distress");
});

Deno.test("thresholds: a guide chip needs p>=0.70, a gap of 0.30 over the current guide, and a current guide under 0.40", () => {
  const T = GUIDE_FIT_DEFAULTS;
  assertEquals([T.guideMin, T.guideGap, T.currentMax, T.councilDilemma], [0.7, 0.3, 0.4, 0.7]);
  assertEquals(decideGuideFit(scores(), options), { status: "guide", reason: "topic_fit", topic: "career_decision", sensitive: false, target: "the-clear-strategist" });
  // just under the minimum, the gap and the ceiling
  assertEquals(decideGuideFit(scores({ guides: { "the-mystic": 0.1, "the-clear-strategist": 0.69 } }), options).status, "none");
  assertEquals(decideGuideFit(scores({ guides: { "the-mystic": 0.45, "the-clear-strategist": 0.74 } }), options).status, "none");
  assertEquals(decideGuideFit(scores({ guides: { "the-mystic": 0.4, "the-clear-strategist": 0.95 } }), options).status, "none");
  // exactly at the minimum and the gap (floating point safe values)
  assertEquals(decideGuideFit(scores({ guides: { "the-mystic": 0.25, "the-clear-strategist": 0.75 } }), options).status, "guide");
  // a guide not among the candidates is never chosen even with the top score
  assertEquals(decideGuideFit(scores({ guides: { "the-mystic": 0.1, "the-clear-strategist": 0.5, "the-star-weaver": 0.99 } }), options).status, "none");
});

Deno.test("a sensitive topic marks the result so the app uses the name-only chip", () => {
  const result = decideGuideFit(scores({ topic: "relationships", guides: { "the-mystic": 0.1, "the-love-oracle": 0.9 } }), options);
  assertEquals([result.status, result.target, result.sensitive], ["guide", "the-love-oracle", true]);
});

Deno.test("blocked topics never produce a chip, whatever the scores", () => {
  for (const topic of ["abuse_control", "loss_grief", "health"] as const) {
    const result = decideGuideFit(scores({ topic, guides: { "the-mystic": 0.0, "the-love-oracle": 0.99 }, dilemma: 0.95 }), options);
    assertEquals(result.status, "none", topic);
  }
});

Deno.test("distress silences the account: 0.50 in general, 0.35 for relationship, grief and control topics", () => {
  const generalLow = decideGuideFit(scores({ distress: 0.49 }), options);
  assertEquals(generalLow.status, "guide");
  const general = decideGuideFit(scores({ distress: 0.5 }), options);
  assertEquals([general.status, general.reason, general.quiet], ["none", "distress", true]);
  const rel = { topic: "relationships" as const, guides: { "the-mystic": 0.1, "the-love-oracle": 0.9 } };
  assertEquals(decideGuideFit(scores({ ...rel, distress: 0.34 }), options).status, "guide");
  const relHigh = decideGuideFit(scores({ ...rel, distress: 0.35 }), options);
  assertEquals([relHigh.status, relHigh.quiet], ["none", true]);
});

Deno.test("a council needs the account to be allowed one, a dilemma >= 0.70, two related guides and a template", () => {
  const manySides = scores({ topic: "career_decision", dilemma: 0.8, guides: { "the-mystic": 0.1, "the-clear-strategist": 0.3, "laozi": 0.3 } });
  const council = decideGuideFit(manySides, options);
  assertEquals([council.status, council.template], ["council", "career_fog"]);
  assertEquals(council.members, councilMembers("career_fog", "the-mystic"));
  assert(council.members!.length >= 2 && council.members!.length <= 3 && council.members![0] === "the-mystic");
  assertEquals(decideGuideFit(manySides, { ...options, council: false }).status, "none");
  assertEquals(decideGuideFit({ ...manySides, dilemma: 0.69 }, options).status, "none");
  assertEquals(decideGuideFit({ ...manySides, guides: { "the-mystic": 0.1, "the-clear-strategist": 0.3 } }, options).status, "none");
  assertEquals(decideGuideFit({ ...manySides, topic: "dreams_self" }, options).status, "none");
  // one clear guide beats a weaker dilemma
  const clear = decideGuideFit({ ...manySides, dilemma: 0.7, guides: { "the-mystic": 0.1, "the-clear-strategist": 0.95, "laozi": 0.3 } }, options);
  assertEquals(clear.status, "guide");
});

Deno.test("council members: current guide first, only existing guides, 3 at most", () => {
  for (const template of ["love_confusion", "career_fog", "overthinking", "big_decision"]) {
    const members = councilMembers(template, "the-mystic");
    assert(members.length <= 3 && members[0] === "the-mystic", template);
    for (const slug of members) assert(Object.hasOwn(ORACLE_GUIDES, slug), `${template}:${slug}`);
    assertEquals(new Set(members).size, members.length);
  }
  assertEquals(councilMembers("nothing", "the-mystic"), ["the-mystic"]);
});

Deno.test("route: one cheap chat step, JSON mode, no fallback model, decision-only safety", () => {
  assertEquals(route.steps?.length, 1);
  assertEquals(route.steps?.[0].jsonMode, true);
  assertEquals(route.fallbackModel, undefined);
  assert(route.steps![0].timeoutMs <= 3500 && route.steps![0].maxTokens! <= 220);
  assertEquals([route.primaryProvider, route.primaryModel], ["openrouter", "deepseek/deepseek-v4.1-flash"]);
});

const run = (deps: GuideFitDeps, over: { messages?: string[]; options?: GuideFitOptions; budgetMs?: number } = {}) =>
  scoreGuideFit({ route, messages: over.messages ?? ["tôi đang phân vân chuyện công việc"], options: over.options ?? options, budgetMs: over.budgetMs }, deps);
const goodJson = '{"topic":"career_decision","guides":{"the-mystic":0.1,"the-clear-strategist":0.9,"the-love-oracle":0.1,"laozi":0.1},"dilemma":0.2,"distress":0.1}';

Deno.test("scoreGuideFit: a valid answer returns a code-only result and records no text", async () => {
  let seenSystem = "";
  const outcome = await run({
    generate: async input => {
      seenSystem = input.system;
      assert(input.deadlineMs <= 3500);
      assertEquals(input.acceptOutput(goodJson), undefined);
      assertEquals(input.acceptOutput("hello"), "not_json");
      assert(input.messages[0].content.includes("message 1 (newest): tôi đang phân vân"));
      return generation(goodJson);
    }
  });
  assertEquals(outcome.result.status, "guide");
  assertEquals(outcome.result.target, "the-clear-strategist");
  assert(seenSystem.includes("the-mystic") && seenSystem.includes("laozi"));
  assert(!JSON.stringify(outcome).includes("phân vân"));
  assertEquals(outcome.attempts, [{ provider: "openrouter", model: route.steps![0].model, ok: true }]);
});

Deno.test("scoreGuideFit: a model error, bad JSON, a fallback text or a safety block all mean no suggestion", async () => {
  const thrown = await run({ generate: async () => { throw Object.assign(new Error("boom"), { code: "provider_error" }); } });
  assertEquals([thrown.result.status, thrown.result.reason, thrown.attempts[0].code], ["none", "error", "provider_error"]);
  const bad = await run({ generate: async () => generation("không biết") });
  assertEquals([bad.result.status, bad.result.reason], ["none", "error"]);
  const fallback = await run({ generate: async () => generation(goodJson, "fallback") });
  assertEquals([fallback.result.status, fallback.result.reason], ["none", "error"]);
  const blocked = await run({ generate: async () => generation("", "blocked") });
  assertEquals([blocked.result.status, blocked.result.reason, blocked.result.quiet], ["none", "blocked_output", undefined]);
  const wrongSlug = await run({ generate: async () => generation(goodJson.replace("the-mystic", "someone-else")) });
  assertEquals(wrongSlug.result.status, "none");
});

Deno.test("scoreGuideFit: more than the 4 s budget means no suggestion and does not wait for the model", async () => {
  const started = Date.now();
  const outcome = await run({ generate: () => new Promise<ModelGenerationResult>(() => undefined) }, { budgetMs: 40 });
  assertEquals([outcome.result.status, outcome.result.reason], ["none", "timeout"]);
  assertEquals(outcome.attempts[0].code, "provider_timeout");
  assert(Date.now() - started < 1000);
});

Deno.test("scoreGuideFit: nothing to choose from means no model call", async () => {
  let called = false;
  const outcome = await run({ generate: async () => { called = true; return generation(goodJson); } }, { options: { candidates: [], current: null, council: true } });
  assertEquals(outcome.result.reason, "not_requested");
  assert(!called);
});
