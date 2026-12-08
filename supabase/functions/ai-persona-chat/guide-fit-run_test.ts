import { assert, assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { guideFitForReply, GUIDE_FIT_NONE, runGuideFit, runHandoffSummary, type GuideFitRunDeps } from "./guide-fit-run.ts";
import { defaultModelRoutes } from "../_shared/model-router.ts";
import type { GuideFitOptions } from "../_shared/guide-fit.ts";
import type { ModelGenerationResult } from "../_shared/model-provider.ts";

const baseRoute = defaultModelRoutes.persona_chat;
const options: GuideFitOptions = { candidates: ["the-clear-strategist"], current: "the-mystic", council: false };
const generation = (text: string, moderationStatus: ModelGenerationResult["moderationStatus"] = "passed"): ModelGenerationResult => ({
  text, provider: "openrouter", model: "m", routeVersion: "v", fallbackUsed: false, attempts: [], latencyMs: 1, usage: {}, moderationStatus
});
const good = '{"topic":"career_decision","guides":{"the-mystic":0.1,"the-clear-strategist":0.9},"dilemma":0.1,"distress":0.1}';
const harness = (over: Partial<GuideFitRunDeps> = {}) => {
  const calls = { generate: 0, safety: 0, records: [] as Array<Record<string, unknown>> };
  const deps: GuideFitRunDeps = {
    generate: async () => { calls.generate += 1; return generation(good); },
    recentSafetyReply: async () => { calls.safety += 1; return false; },
    record: async (metadata) => { calls.records.push(metadata); },
    ...over
  };
  return { deps, calls };
};
const run = (deps: GuideFitRunDeps, over: { text?: string; history?: Array<{ role?: string; text?: string }> } = {}) =>
  runGuideFit({ baseRoute, currentMessage: over.text ?? "tôi phân vân chuyện công việc", language: "vi", history: over.history, options }, deps);

Deno.test("gate 1: a crisis message returns no suggestion and never calls the model", async () => {
  const { deps, calls } = harness();
  const result = await run(deps, { text: "tôi muốn tự tử" });
  assertEquals([result.status, result.reason, result.quiet], ["none", "crisis", true]);
  assertEquals(calls.generate, 0);
  assertEquals(calls.safety, 0);
});

Deno.test("gate 2: a safety reply within 24 h returns no suggestion and never calls the model", async () => {
  const { deps, calls } = harness({ recentSafetyReply: async () => true });
  const result = await run(deps);
  assertEquals([result.status, result.reason, result.quiet], ["none", "recent_safety", true]);
  assertEquals(calls.generate, 0);
});

Deno.test("gate 2 fails closed: if the safety history cannot be read, there is no suggestion", async () => {
  const { deps, calls } = harness({ recentSafetyReply: async () => { throw new Error("db down"); } });
  const result = await run(deps);
  assertEquals([result.status, result.reason], ["none", "recent_safety"]);
  assertEquals(calls.generate, 0);
});

Deno.test("with the gates open the scorer runs and a guide is suggested", async () => {
  const { deps, calls } = harness();
  const result = await run(deps, { history: [{ role: "user", text: "một" }, { role: "guide", text: "trả lời" }, { role: "user", text: "hai" }] });
  assertEquals([result.status, result.target], ["guide", "the-clear-strategist"]);
  assertEquals(calls.generate, 1);
});

Deno.test("gate 3 (distress) is applied by the scorer: high distress means none and quiet", async () => {
  const { deps } = harness({ generate: async () => generation(good.replace('"distress":0.1', '"distress":0.8')) });
  const result = await run(deps);
  assertEquals([result.status, result.reason, result.quiet], ["none", "distress", true]);
});

Deno.test("a model error or a timeout means none and never throws", async () => {
  const boom = await run(harness({ generate: async () => { throw new Error("x"); } }).deps);
  assertEquals(boom.status, "none");
  const slow = await runGuideFit({ baseRoute, currentMessage: "công việc", language: "vi", history: [], options },
    { ...harness().deps, generate: () => new Promise<ModelGenerationResult>(() => undefined) });
  assertEquals(slow.status, "none");
}, );

Deno.test("telemetry carries codes and numbers only, never the message", async () => {
  const { deps, calls } = harness();
  await run(deps, { text: "tôi phân vân chuyện công việc ở công ty X" });
  await new Promise(resolve => setTimeout(resolve, 5));
  assert(calls.records.length >= 1);
  const text = JSON.stringify(calls.records);
  assert(!text.includes("phân vân") && !text.includes("công ty"));
  assertEquals(calls.records[0].status, "guide");
  assertEquals(calls.records[0].target, "the-clear-strategist");
});

Deno.test("a failing telemetry write never changes the answer", async () => {
  const { deps } = harness({ record: async () => { throw new Error("insert failed"); } });
  assertEquals((await run(deps)).status, "guide");
});

Deno.test("done.guide_fit: a blocked or fallback reply carries none; a passed reply carries the result", () => {
  const guide = { status: "guide" as const, reason: "topic_fit" as const, target: "the-clear-strategist" };
  assertEquals(guideFitForReply(guide, "passed"), guide);
  assertEquals(guideFitForReply(guide, "blocked").status, "none");
  assertEquals(guideFitForReply(guide, "fallback").status, "none");
  assertEquals(guideFitForReply(null, "passed"), GUIDE_FIT_NONE);
});

Deno.test("summary action: a crisis message in the old chat returns no summary and no model call", async () => {
  let called = false;
  const result = await runHandoffSummary({
    baseRoute, language: "vi",
    history: [{ role: "user", text: "một" }, { role: "user", text: "tôi muốn tự tử" }]
  }, { generate: async () => { called = true; return generation('{"summary":"x"}'); }, record: () => undefined });
  assertEquals([result.summary, result.reason], [null, "safety"]);
  assert(!called);
});

Deno.test("summary action: a normal chat returns the cleaned summary and records only a length", async () => {
  const records: Array<Record<string, unknown>> = [];
  const result = await runHandoffSummary({
    baseRoute, language: "vi",
    history: [{ role: "user", text: "Mình phân vân đổi việc" }, { role: "guide", text: "Điều gì khiến bạn do dự?" }, { role: "user", text: "Lương cao nhưng xa nhà" }]
  }, { generate: async () => generation('{"summary":"Người dùng đang cân nhắc đổi việc."}'), record: m => { records.push(m); } });
  assertEquals([result.reason, result.summary], ["ok", "Người dùng đang cân nhắc đổi việc."]);
  await new Promise(resolve => setTimeout(resolve, 5));
  assertEquals(Object.keys(records[0]).sort(), ["latencyMs", "length", "reason"]);
});
