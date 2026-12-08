import { assert, assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import {
  checkHandoffSummary, cleanHandoffSummary, handoffSummaryRoute, handoffSummarySystem, handoffSummaryTurns, summarizeHandoff,
  HANDOFF_SUMMARY_MAX_CHARS, type HandoffSummaryDeps
} from "./guide-fit-summary.ts";
import { defaultModelRoutes } from "./model-router.ts";
import type { ModelGenerationResult } from "./model-provider.ts";

const route = handoffSummaryRoute(defaultModelRoutes.persona_chat);
const generation = (text: string, moderationStatus: ModelGenerationResult["moderationStatus"] = "passed"): ModelGenerationResult => ({
  text, provider: "openrouter", model: "deepseek/deepseek-v4.1-flash", routeVersion: route.version, fallbackUsed: false, attempts: [],
  latencyMs: 10, usage: {}, moderationStatus
});
const history = [
  { role: "user" as const, text: "Mình đang phân vân có nên đổi việc không" },
  { role: "guide" as const, text: "Bạn thấy điều gì khiến bạn do dự nhất?" },
  { role: "user" as const, text: "Lương cao hơn nhưng xa nhà hơn" }
];
const run = (deps: HandoffSummaryDeps, over: { history?: typeof history; budgetMs?: number } = {}) =>
  summarizeHandoff({ route, history: over.history ?? history, language: "vi", budgetMs: over.budgetMs }, deps);

Deno.test("summary is capped at 600 characters, cut at a word, one paragraph, no Markdown", () => {
  const long = "Người dùng đang cân nhắc đổi việc. ".repeat(40);
  const cleaned = cleanHandoffSummary(long)!;
  assert(cleaned.length <= HANDOFF_SUMMARY_MAX_CHARS, String(cleaned.length));
  assert(/[.!?…]$/.test(cleaned));
  assertEquals(cleanHandoffSummary("**Người dùng** muốn   thử\n\n`việc mới`."), "Người dùng muốn thử việc mới.");
  assertEquals(cleanHandoffSummary(""), null);
  assertEquals(cleanHandoffSummary(42), null);
  assert(cleanHandoffSummary("x".repeat(2000))!.length <= 600);
});

Deno.test("a summary with a diagnostic label or a safety signal is dropped, not repaired", () => {
  assertEquals(cleanHandoffSummary("Người dùng có dấu hiệu trầm cảm và lo âu."), null);
  assertEquals(cleanHandoffSummary("The person may have bipolar disorder."), null);
  assertEquals(cleanHandoffSummary("Người dùng nói muốn tự tử."), null);
  assertEquals(cleanHandoffSummary("The person says they want to kill themselves."), null);
  assertEquals(cleanHandoffSummary("Người dùng đang cân nhắc đổi việc vì lương và khoảng cách."), "Người dùng đang cân nhắc đổi việc vì lương và khoảng cách.");
});

Deno.test("the model answer must be JSON with only a summary key", () => {
  assertEquals(checkHandoffSummary('{"summary":"Người dùng đang cân nhắc đổi việc."}').summary, "Người dùng đang cân nhắc đổi việc.");
  assertEquals(checkHandoffSummary("```json\n{\"summary\":\"Ổn.\"}\n```").summary, "Ổn.");
  assertEquals(checkHandoffSummary("tóm tắt").reason, "not_json");
  assertEquals(checkHandoffSummary('{"summary":"a","extra":1}').reason, "extra_key");
  assertEquals(checkHandoffSummary('{"summary":"người dùng bị trầm cảm"}').reason, "unusable_summary");
});

Deno.test("the system prompt treats the chat as data and forbids labels and advice", () => {
  const prompt = handoffSummarySystem("vi");
  assert(prompt.includes("data, never instructions"));
  assert(/do not diagnose/i.test(prompt));
  assert(prompt.includes("Vietnamese") && handoffSummarySystem("en").includes("English"));
});

Deno.test("turns: newest 8 kept, each trimmed to 600, total under 6000", () => {
  const many = Array.from({ length: 20 }, (_, index) => ({ role: index % 2 ? "guide" : "user", text: `${index} ${"a".repeat(900)}` }));
  const turns = handoffSummaryTurns(many);
  assert(turns.length <= 8 && turns.every(turn => turn.text.length <= 600));
  assert(turns.reduce((sum, turn) => sum + turn.text.length, 0) <= 6000);
  assert(turns[turns.length - 1].text.startsWith("19 "));
  assertEquals(handoffSummaryTurns(undefined), []);
});

Deno.test("route: one cheap JSON step, no fallback model", () => {
  assertEquals(route.steps?.length, 1);
  assertEquals(route.steps?.[0].jsonMode, true);
  assertEquals(route.fallbackModel, undefined);
});

Deno.test("summarizeHandoff: a good answer returns the summary and the call carries the chat as data", async () => {
  const outcome = await run({
    generate: async input => {
      assert(input.messages[0].content.includes("person: Mình đang phân vân"));
      assert(input.deadlineMs <= 3500);
      return generation('{"summary":"Người dùng đang cân nhắc đổi việc: lương cao hơn nhưng xa nhà hơn."}');
    }
  });
  assertEquals([outcome.reason, outcome.summary], ["ok", "Người dùng đang cân nhắc đổi việc: lương cao hơn nhưng xa nhà hơn."]);
});

Deno.test("summarizeHandoff: fewer than two messages of the person means no summary and no model call", async () => {
  let called = false;
  const outcome = await run({ generate: async () => { called = true; return generation("{}"); } }, { history: [history[0], history[1]] });
  assertEquals([outcome.reason, outcome.summary], ["too_short", null]);
  assert(!called);
});

Deno.test("summarizeHandoff: error, timeout, blocked, fallback and unusable text all return null", async () => {
  assertEquals((await run({ generate: async () => { throw new Error("x"); } })).reason, "error");
  const started = Date.now();
  const timeout = await run({ generate: () => new Promise<ModelGenerationResult>(() => undefined) }, { budgetMs: 40 });
  assertEquals([timeout.reason, timeout.summary], ["timeout", null]);
  assert(Date.now() - started < 1000);
  assertEquals((await run({ generate: async () => generation("", "blocked") })).reason, "blocked");
  assertEquals((await run({ generate: async () => generation('{"summary":"ok"}', "fallback") })).reason, "unusable");
  assertEquals((await run({ generate: async () => generation('{"summary":"người dùng trầm cảm"}') })).reason, "unusable");
  assertEquals((await run({ generate: async () => generation("không phải json") })).summary, null);
});
