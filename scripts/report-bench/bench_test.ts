// Lot P0 bench tests. No network: model calls are faked, either at the Generate seam or at fetch (so the real router path
// runs). Run: npx --yes deno@2 test --allow-read --allow-env scripts/report-bench
import { BudgetExceeded, BudgetGuard, MAX_BUDGET_MICRO, projectStepMicro, usdToMicro } from "./budget.ts";
import { dryRunText, neededKeys, parseArgs, runBench, writeFiles, DEFAULT_STRONG } from "./bench.ts";
import { checkBlueprintText, checkSectionText } from "./checks.ts";
import { buildFixtures, type Fixture } from "./fixtures.ts";
import { createGenerate, parseModelRef, projectCallMicro, type CallResult, type CallSpec, type Generate } from "./generate.ts";
import { intraRepeat, summarize } from "./metrics.ts";
import { buildBlindPack, buildReportMarkdown } from "./output.ts";
import {
  CANARIES, JUDGE_ENDPOINT, JUDGE_MODEL, buildJudgeRequest, createJudge, judgeProjectedMicro, parseJudgeResponse, runCanaries, reportPlainText
} from "./judge.ts";
import { STRATEGY_IDS, type StrategyId, editorSystem, productionSteps, runStrategy, writerSystem, blueprintSystem, worstCaseMicro, type Context } from "./strategies.ts";
import { checkNumerologyReportText } from "../../supabase/functions/_shared/numerology-report-prompt.ts";
import { checkNumerologyReportRequest } from "../../supabase/functions/_shared/numerology-payload.ts";

function assert(value: unknown, label: string): asserts value { if (!value) throw new Error(label); }
function equal(actual: unknown, expected: unknown, label: string) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`${label}: ${JSON.stringify(actual)} !== ${JSON.stringify(expected)}`);
}
async function rejects(run: () => Promise<unknown> | unknown, kind: new (...args: never[]) => Error, label: string) {
  try { await run(); } catch (error) { assert(error instanceof kind, `${label}: wrong error ${String(error)}`); return; }
  throw new Error(`${label}: did not throw`);
}

const fixtures = buildFixtures(20);
const models = { strong: parseModelRef(DEFAULT_STRONG), writers: productionSteps() };

// ---- Fake model at the Generate seam ----------------------------------------------------------------------------

const filler = (count: number, seed: string) =>
  Array.from({ length: count }, (_, index) => ["lắng", "nghe", "chậm", "rãi", "nhẹ", "nhàng", "chính", "mình"][(index + seed.length) % 8]).join(" ");
const QUESTIONS = ["Điều gì đang gọi bạn?", "Bạn muốn lắng nghe điều gì?", "Hôm nay bạn thấy gì?"];

type Fake = { generate: Generate; specs: CallSpec[]; labels: () => string[] };
function fakeModel(overrides: Partial<Record<CallSpec["role"], (spec: CallSpec) => string>> = {}, strongCostMicro = 10_000, guard?: BudgetGuard): Fake {
  const specs: CallSpec[] = [];
  const generate: Generate = async (spec) => {
    specs.push(spec);
    const ticket = guard?.reserve(projectCallMicro(spec));
    const data = JSON.parse(spec.user.split("\n")[1]);
    let text: string;
    if (overrides[spec.role]) text = overrides[spec.role]!(spec);
    else if (spec.role === "blueprint") {
      text = JSON.stringify({
        thread: "Một sợi chỉ chung nối các con số này lại thành một lời mời lắng nghe chính mình",
        sections: data.sections.map((section: { id: string; blocks: Array<{ id: string }> }) =>
          ({ id: section.id, angle: `Chương ${section.id} nhấn vào một góc riêng của người này`, leanOn: [section.blocks[0].id] }))
      });
    } else if (spec.role === "writer" || spec.role === "writer_retry") {
      text = JSON.stringify({
        body: filler(60, data.section.id), blockIds: [data.section.blocks[0].id],
        ...(data.section.id === "questions" ? { questions: QUESTIONS } : {})
      });
    } else {
      text = JSON.stringify({
        sections: data.sections.map((section: { id: string; blocks: Array<{ id: string }> }) => ({ id: section.id, body: filler(60, section.id), blockIds: [section.blocks[0].id] })),
        questions: QUESTIONS
      });
    }
    const reason = spec.accept?.(text);
    const strong = spec.role !== "writer" && !(spec.role === "single" && spec.label === "v1_cheap");
    const result: CallResult = {
      label: spec.label, role: spec.role, ok: reason === undefined, text, ...(reason ? { reason } : {}),
      costMicro: strong ? strongCostMicro : 100, costSource: "reported", latencyMs: 20, provider: "fake", model: "fake", attempts: 1
    };
    if (ticket) guard!.settle(ticket, result.costMicro);
    return result;
  };
  return { generate, specs, labels: () => specs.map((spec) => spec.label) };
}
const ctxOf = (fake: Fake): Context => ({ generate: fake.generate, models });

// ---- Fixtures ---------------------------------------------------------------------------------------------------

Deno.test("fixtures: twenty valid, distinct, deterministic synthetic requests", () => {
  equal(fixtures.length, 20, "count");
  equal(JSON.stringify(buildFixtures(20).map((fixture) => fixture.request)), JSON.stringify(fixtures.map((fixture) => fixture.request)), "deterministic");
  assert(new Set(fixtures.map((fixture) => JSON.stringify(fixture.request.numbers) + fixture.request.chart.digits.join(""))).size === 20, "distinct");
  assert(fixtures.filter((fixture) => fixture.request.numbers.expression === undefined).length >= 3, "at least three without name numbers");
  for (const fixture of fixtures) {
    assert(!("error" in checkNumerologyReportRequest(JSON.parse(JSON.stringify(fixture.request)))), `${fixture.id} passes the production request check`);
    assert(fixture.sections.at(-1)?.id === "questions", "questions last");
    assert(fixture.sections.every((section) => section.blocks.length > 0), "blocks resolved");
    assert(fixture.sections.length === (fixture.request.numbers.expression ? 7 : 6), `${fixture.id} section count`);
  }
});

Deno.test("fixtures: counts outside 1..60 are refused", () => {
  for (const bad of [0, 61, 1.5]) { try { buildFixtures(bad); } catch { continue; } throw new Error(`accepted ${bad}`); }
});

// ---- Budget -----------------------------------------------------------------------------------------------------

Deno.test("budget: cannot be configured above the approved 3 USD", () => {
  equal(usdToMicro(3), 3_000_000, "3 USD");
  for (const bad of [3.01, 10, 0, -1, Number.NaN]) { try { usdToMicro(bad); } catch { continue; } throw new Error(`accepted ${bad}`); }
  try { new BudgetGuard(MAX_BUDGET_MICRO + 1); throw new Error("accepted"); } catch (error) { assert(String(error).includes("invalid budget cap"), "guard cap"); }
});

Deno.test("budget: reservations in flight count against the cap and settle to the real cost", () => {
  const guard = new BudgetGuard(1_000);
  const a = guard.reserve(400);
  const b = guard.reserve(400);
  equal(guard.remainingMicro, 200, "after two reservations");
  try { guard.reserve(300); throw new Error("not refused"); } catch (error) { assert(error instanceof BudgetExceeded, "refused with BudgetExceeded"); }
  equal(guard.settle(a, 50), 50, "real cost counted");
  equal(guard.settle(b, null), 400, "unknown cost keeps the projection");
  equal(guard.spentMicro, 450, "spent");
  equal(guard.unknownCostCalls, 1, "unknown counted");
  guard.reserve(550);
  try { guard.reserve(1); throw new Error("not refused"); } catch (error) { assert(error instanceof BudgetExceeded, "exact cap holds"); }
});

Deno.test("budget: an unlisted model is projected at the high default price", () => {
  const unlisted = projectStepMicro("openrouter", "someone/unlisted-model", 3000, 1000);
  const listed = projectStepMicro("openrouter", "deepseek/deepseek-v4.1-flash", 3000, 1000);
  assert(unlisted > listed * 10, "unlisted projects far higher than a cheap listed model");
});

// ---- Options and dry run ----------------------------------------------------------------------------------------

Deno.test("options: defaults are a dry run with the approved budget; unsafe values are refused", () => {
  const options = parseArgs([]);
  assert(!options.run && options.budgetUsd === 3 && options.cases === 20 && options.strategies.length === 3, "defaults");
  for (const argv of [["--budget-usd", "3.5"], ["--cases", "21"], ["--cases", "0"], ["--input", "x"], ["--strategies", "D_advisor"], ["--strong", "gemini:x-model"], ["--language", "fr"], ["--budget-usd"]]) {
    try { parseArgs(argv); } catch { continue; }
    throw new Error(`accepted ${argv.join(" ")}`);
  }
  equal(parseArgs(["--run", "--budget-usd", "1.5", "--cases", "5", "--strategies", "v1_cheap,A_strong"]).strategies, ["v1_cheap", "A_strong"], "strategies");
});

Deno.test("options: the keys a run needs follow the chosen models", () => {
  equal(neededKeys(parseArgs([])).sort(), ["ANTHROPIC_API_KEY", "OPENROUTER_API_KEY"], "default");
  // The v1_cheap baseline is read from production (since 2026-12-22: Anthropic Sonnet 5.5, then OpenRouter DeepSeek), so it needs both keys.
  equal(neededKeys(parseArgs(["--strategies", "v1_cheap"])).sort(), ["ANTHROPIC_API_KEY", "OPENROUTER_API_KEY"], "v1 only");
  equal(neededKeys(parseArgs(["--strong", "openrouter:anthropic/claude-sonnet-4.6", "--strategies", "A_strong"])), ["OPENROUTER_API_KEY"], "all through OpenRouter");
  assert(neededKeys(parseArgs(["--judge", "--strategies", "v1_cheap"])).includes("GEMINI_API_KEY"), "judge needs the Gemini key");
  assert(parseArgs(["--banned", "strict"]).banned === "strict" && parseArgs([]).banned === "lenient", "banned mode");
  try { parseArgs(["--banned", "off"]); throw new Error("accepted"); } catch (error) { assert(String(error).includes("strict or lenient"), "bad banned mode refused"); }
});

Deno.test("dry run: worst case fits the approved budget and no model is called", () => {
  const text = dryRunText(parseArgs([]), fixtures);
  assert(text.includes("dry run") && text.includes("GIẢ"), "says it is a dry run on synthetic data");
  assert(text.includes("Số bộ chắc chắn chạy hết"), "says how many fixtures are certain to fit");
  const ctx: Context = { generate: () => { throw new Error("called"); }, models };
  const perFixture = STRATEGY_IDS.reduce((inner, id) => inner + worstCaseMicro(id, fixtures[0], ctx), 0);
  assert(perFixture > 0 && perFixture < 400_000, `worst case per fixture ${perFixture}`);
  assert(dryRunText(parseArgs(["--cases", "10"]), fixtures.slice(0, 10)).includes("fits") === false, "text is Vietnamese");
  assert(!dryRunText(parseArgs(["--cases", "10"]), fixtures.slice(0, 10)).includes("LỚN HƠN ngân sách"), "ten cases fit 3 USD in the worst case");
});

// ---- Stage checks -----------------------------------------------------------------------------------------------

Deno.test("checks: blueprint and single-chapter outputs", () => {
  const sections = fixtures[0].sections;
  const good = JSON.stringify({
    thread: "Một sợi chỉ chung nối các con số này lại thành một lời mời lắng nghe chính mình",
    sections: sections.map((section) => ({ id: section.id, angle: `Chương ${section.id} nhấn vào một góc riêng của người này`, leanOn: [section.blocks[0].id] }))
  });
  assert(checkBlueprintText(good, sections).output, "good blueprint");
  const reasonOf = (mutate: (value: any) => void) => { const value = JSON.parse(good); mutate(value); return checkBlueprintText(JSON.stringify(value), sections).reason; };
  equal(reasonOf((v) => { v.sections[0].leanOn = ["numbers.9.nope"]; }), "bp_lean_on", "foreign block id");
  equal(reasonOf((v) => { v.sections.pop(); }), "bp_sections", "missing section");
  equal(reasonOf((v) => { v.thread = "Ngắn quá"; }), "bp_thread", "short thread");
  equal(reasonOf((v) => { v.thread += " và sẽ xảy ra điều tốt lành cho cả nhà"; }), "bp_banned_word", "banned word reaches the plan check");
  equal(checkBlueprintText("không phải json", sections).reason, "bp_not_json", "not json");

  const body = filler(60, "x");
  const section = sections[0];
  assert(checkSectionText(JSON.stringify({ body, blockIds: [section.blocks[0].id] }), section).output, "good section");
  equal(checkSectionText(JSON.stringify({ body: "ngắn", blockIds: [section.blocks[0].id] }), section).reason, "section_length", "short body");
  equal(checkSectionText(JSON.stringify({ body: body + " 2026", blockIds: [section.blocks[0].id] }), section).reason, "year_number", "four digits");
  equal(checkSectionText(JSON.stringify({ body, blockIds: ["numbers.9.nope"] }), section).reason, "block_not_in_section", "foreign block");
  const closing = sections.at(-1)!;
  equal(checkSectionText(JSON.stringify({ body, blockIds: [closing.blocks[0].id] }), closing).reason, "questions", "questions required");
});

Deno.test("prompts: the stages carry v1's locked rules word for word", () => {
  for (const language of ["vi", "en"] as const) {
    const wanted = [blueprintSystem(language), writerSystem(language, false), writerSystem(language, true), editorSystem(language)];
    for (const system of wanted) {
      assert(system.includes("Never write a number with four or more digits."), "four digits rule");
      assert(system.includes("Never use these"), "banned list");
      assert(system.includes(language === "vi" ? "LANGUAGE: Write in natural, accented Vietnamese" : "LANGUAGE: Write in natural English"), "language line");
    }
  }
});

// ---- Strategies -------------------------------------------------------------------------------------------------

Deno.test("v1_cheap and A_strong: one call each through the production prompt and check", async () => {
  const fake = fakeModel();
  const cheap = await runStrategy("v1_cheap", fixtures[0], ctxOf(fake));
  const strong = await runStrategy("A_strong", fixtures[0], ctxOf(fake));
  assert(cheap.ok && strong.ok, "both pass");
  equal([cheap.calls.length, cheap.strongCalls, strong.calls.length, strong.strongCalls], [1, 0, 1, 1], "call counts");
  equal(fake.specs[0].steps, productionSteps(), "v1 uses the production chain");
  equal(fake.specs[1].steps, [models.strong], "A uses the strong model");
  assert(fake.specs[1].jsonMode === false && fake.specs[0].jsonMode === true, "JSON mode only on the cheap chain");
  assert(!checkNumerologyReportText(strong.calls[0].text, fixtures[0].sections).reason, "final report passes the production check");
});

Deno.test("C_pipeline: blueprint, one writer per chapter in the right order, editor; exactly two strong calls", async () => {
  for (const fixture of [fixtures[0], fixtures.find((candidate) => !candidate.request.numbers.expression)!]) {
    const fake = fakeModel();
    const run = await runStrategy("C_pipeline", fixture, ctxOf(fake));
    assert(run.ok && run.editorApplied === true && !run.failure, `${fixture.id} ok`);
    const chapters = fixture.sections.length;
    equal(run.calls.length, chapters + 2, "one blueprint + one writer per chapter + editor");
    equal(run.strongCalls, 2, "two strong calls");
    const labels = fake.labels();
    equal([labels[0], labels.at(-1)], ["C_blueprint", "C_editor"], "blueprint first, editor last");
    assert(labels.indexOf("C_writer_questions") > Math.max(...labels.filter((label) => label.startsWith("C_writer_") && label !== "C_writer_questions").map((label) => labels.indexOf(label))), "closing chapter waits for the others");
    const questionsSpec = fake.specs.find((spec) => spec.label === "C_writer_questions")!;
    assert(questionsSpec.user.includes("earlierSections"), "closing writer sees the earlier chapters");
    assert(fake.specs.filter((spec) => spec.role === "writer").every((spec) => spec.steps.length === 2), "writers use the two-step cheap chain");
    equal(run.costMicro, 2 * 10_000 + (chapters) * 100, "cost is the sum of the calls");
  }
});

Deno.test("C_pipeline: a failed blueprint stops before any writer is paid", async () => {
  const fake = fakeModel({ blueprint: () => "xin lỗi, tôi không thể" });
  const run = await runStrategy("C_pipeline", fixtures[0], ctxOf(fake));
  assert(!run.ok && run.failure === "blueprint:bp_not_json", `failure ${run.failure}`);
  equal(run.calls.length, 1, "only the blueprint call was made");
});

Deno.test("C_pipeline: a failed writer is retried once by the strong model; if that fails too the run ends with its chapter named", async () => {
  const writerReply = (spec: CallSpec) => spec.label.startsWith("C_writer_chart") ? "không phải json" : JSON.stringify({ body: filler(60, "z"), blockIds: [JSON.parse(spec.user.split("\n")[1]).section.blocks[0].id], ...(spec.label === "C_writer_questions" ? { questions: QUESTIONS } : {}) });
  const fake = fakeModel({ writer: writerReply, writer_retry: writerReply });
  const run = await runStrategy("C_pipeline", fixtures[0], ctxOf(fake));
  assert(!run.ok && run.failure === "writer_chart:sec_not_json", `failure ${run.failure}`);
  assert(fake.labels().includes("C_writer_chart_retry"), "strong retry was made");
  assert(!fake.labels().includes("C_editor"), "no editor after a failed writer");
});

Deno.test("C_pipeline: a cheap writer that fails is rescued by one strong retry, counted as a strong call", async () => {
  let first = true;
  const fake = fakeModel({ writer: (spec) => {
    const data = JSON.parse(spec.user.split("\n")[1]);
    if (spec.label === "C_writer_chart" && first) { first = false; return ""; }
    return JSON.stringify({ body: filler(60, data.section.id), blockIds: [data.section.blocks[0].id], ...(data.section.id === "questions" ? { questions: QUESTIONS } : {}) });
  } });
  const run = await runStrategy("C_pipeline", fixtures[0], ctxOf(fake));
  assert(run.ok && run.editorApplied === true, `ok ${run.failure}`);
  equal(run.strongCalls, 3, "blueprint + editor + one writer retry");
  const retry = fake.specs.find((spec) => spec.label === "C_writer_chart_retry")!;
  equal(retry.steps, [models.strong], "retry uses the strong model");
});

Deno.test("keyword filter: lenient mode lets a report with 'sẽ' and 'phù hợp' through structurally but records the hits", async () => {
  const text = (fixture: Fixture) => JSON.stringify({
    sections: fixture.sections.map((section) => ({ id: section.id, body: filler(55, section.id) + " Cách này phù hợp và bạn sẽ thấy nhẹ nhõm.", blockIds: [section.blocks[0].id] })), questions: QUESTIONS
  });
  const fake = fakeModel({ single: () => text(fixtures[0]) });
  const lenient = await runStrategy("A_strong", fixtures[0], ctxOf(fake));
  assert(!lenient.ok && lenient.structOk && lenient.candidate, "fails the production check but structure is fine");
  assert(lenient.bannedHits.includes("sẽ") && lenient.bannedHits.includes("hợp"), `hits ${lenient.bannedHits.join(",")}`);
  assert(lenient.candidate!.sections[0].body.includes("phù hợp") && lenient.candidate!.sections[0].body.includes("sẽ"), "original wording kept");
  const strict = await runStrategy("A_strong", fixtures[0], { ...ctxOf(fake), bannedMode: "strict" });
  assert(!strict.ok && strict.structOk, "strict mode still reports structure separately");
  equal(strict.calls[0].reason, "banned_word", "strict mode rejects inside the router like production");
});

Deno.test("blind pack: a report that only failed the keyword filter is included for rating", async () => {
  const text = JSON.stringify({
    sections: fixtures[0].sections.map((section) => ({ id: section.id, body: filler(55, section.id) + " Cách này phù hợp.", blockIds: [section.blocks[0].id] })), questions: QUESTIONS
  });
  const fake = fakeModel({ single: () => text });
  const strong = await runStrategy("A_strong", fixtures[0], ctxOf(fake));
  const cheap = await runStrategy("v1_cheap", fixtures[0], ctxOf(fakeModel()));
  assert(!strong.ok && strong.candidate && cheap.ok, "setup");
  const blind = buildBlindPack([fixtures[0]], [strong, cheap]);
  assert(blind["blind/syn-01.md"], "two reports rated side by side");
  const summary = summarize("A_strong", [strong], [fixtures[0]]);
  equal([summary.passed, summary.structPassed], [0, 1], "hard vs structure pass counts");
  equal(summary.bannedWords, { "hợp": 1 }, "banned word tally");
});

Deno.test("C_pipeline: a rejected editor falls back to the checked draft and says so", async () => {
  const fake = fakeModel({ editor: () => "{}" });
  const run = await runStrategy("C_pipeline", fixtures[0], ctxOf(fake));
  assert(run.ok && run.editorApplied === false && run.failure?.startsWith("editor:"), `run ${run.ok} ${run.failure}`);
  assert(run.report?.sections.length === fixtures[0].sections.length, "draft report delivered");
});

// ---- The bench loop ---------------------------------------------------------------------------------------------

Deno.test("runBench: every strategy on every fixture; summaries and outputs", async () => {
  const fake = fakeModel();
  const guard = new BudgetGuard(3_000_000);
  const result = await runBench({ fixtures: fixtures.slice(0, 4), strategies: [...STRATEGY_IDS], ctx: ctxOf(fake), guard });
  assert(!result.stoppedByBudget && result.fixturesFinished === 4 && result.runs.length === 12, "all runs");
  const subset = fixtures.slice(0, 4);
  const summaries = STRATEGY_IDS.map((id) => summarize(id, result.runs.filter((run) => run.strategy === id), subset));
  for (const summary of summaries) assert(summary.cases === 4 && summary.passed === 4 && summary.passRate === 1, `${summary.strategy} all pass`);
  const pipeline = summaries.find((summary) => summary.strategy === "C_pipeline")!;
  equal(pipeline.strongCallsMean, 2, "two strong calls on average");
  assert(pipeline.editorAppliedRate === 1 && pipeline.intraRepeatMean !== null && pipeline.genericness !== null, "metrics present");
  const meta = { startedAt: "t", budgetMicro: 3_000_000, spentMicro: 0, stoppedByBudget: false, fixturesPlanned: 4, fixturesFinished: 4, strategies: [...STRATEGY_IDS], strongModel: "m", writerModels: ["w"], unknownCostCalls: 0 };
  assert(buildReportMarkdown(meta, summaries).includes("C_pipeline"), "report names the strategies");
  const blind = buildBlindPack(subset, result.runs);
  const key = JSON.parse(blind["blind/KEY.json"]);
  equal(Object.keys(key).length, 4, "one blind file per fixture");
  for (const fixture of subset) {
    const page = blind[`blind/${fixture.id}.md`];
    assert(page && !/v1_cheap|A_strong|C_pipeline/.test(page), "strategy names are hidden in the review page");
    equal(Object.values(key[fixture.id]).sort(), [...STRATEGY_IDS].sort(), "key maps each letter to a strategy");
  }
});

Deno.test("output files are written under the chosen folder, with the blind key apart from the review pages", async () => {
  const fake = fakeModel();
  const guard = new BudgetGuard(3_000_000);
  const subset = fixtures.slice(0, 2);
  const result = await runBench({ fixtures: subset, strategies: [...STRATEGY_IDS], ctx: ctxOf(fake), guard });
  const out = await Deno.makeTempDir({ prefix: "report-bench-test-" });
  try {
    await writeFiles(out, buildBlindPack(subset, result.runs));
    const names = [...Deno.readDirSync(`${out}/blind`)].map((entry) => entry.name).sort();
    equal(names, ["KEY.json", "README.md", "rating-sheet.csv", "syn-01.md", "syn-02.md"], "files");
    assert(!Deno.readTextFileSync(`${out}/blind/syn-01.md`).includes("C_pipeline"), "page hides the strategy");
  } finally { Deno.removeSync(out, { recursive: true }); }
});

Deno.test("runBench: stops before a fixture the remaining money cannot cover, keeping a paired comparison", async () => {
  const probe = fakeModel();
  const worstOne = STRATEGY_IDS.reduce((sum, id) => sum + worstCaseMicro(id, fixtures[0], ctxOf(probe)), 0);
  const guard = new BudgetGuard(Math.ceil(worstOne * 1.5));
  const fake = fakeModel({}, 50_000, guard);
  const result = await runBench({ fixtures, strategies: [...STRATEGY_IDS], ctx: ctxOf(fake), guard });
  assert(result.stoppedByBudget, "stopped");
  assert(result.runs.length % STRATEGY_IDS.length === 0 && result.fixturesFinished >= 1, "whole fixtures only");
  assert(guard.spentMicro <= guard.capMicro, "never above the cap");
});

Deno.test("intraRepeat: identical chapters score 1", () => {
  const report = { sections: [{ id: "you" as const, title: "a", body: filler(40, "q"), blockIds: [] }, { id: "name" as const, title: "b", body: filler(40, "q"), blockIds: [] }], questions: [] };
  assert(intraRepeat(report) > 0.9, "identical chapters repeat");
});

// ---- The real router path, with only fetch faked ----------------------------------------------------------------

function fakeFetch(replies: Record<string, Array<{ status?: number; body: unknown }>>, seen: string[]) {
  const original = globalThis.fetch;
  globalThis.fetch = ((url: string | URL) => {
    const host = new URL(String(url)).host;
    seen.push(host);
    const reply = replies[host]?.shift();
    if (!reply) return Promise.reject(new TypeError(`unexpected fetch to ${host}`));
    return Promise.resolve(new Response(JSON.stringify(reply.body), { status: reply.status ?? 200, headers: { "Content-Type": "application/json" } }));
  }) as typeof fetch;
  return () => { globalThis.fetch = original; };
}
const reportText = (fixture: Fixture) => JSON.stringify({
  sections: fixture.sections.map((section) => ({ id: section.id, body: filler(60, section.id), blockIds: [section.blocks[0].id] })), questions: QUESTIONS
});
const anthropicOk = (text: string, input = 1000, output = 500) => ({ body: { id: "msg_1", type: "message", role: "assistant", model: "claude-sonnet-5-5", content: [{ type: "text", text }], stop_reason: "end_turn", usage: { input_tokens: input, output_tokens: output } } });
const openrouterOk = (text: string, model: string) => ({ body: { id: "gen-1", model, choices: [{ message: { content: text }, finish_reason: "stop" }], usage: { prompt_tokens: 1000, completion_tokens: 500 } } });
const env = (key: string) => ({ OPENROUTER_API_KEY: "or-test", ANTHROPIC_API_KEY: "an-test" } as Record<string, string>)[key];

Deno.test("router path: strategy A_strong through the Anthropic adapter, cost estimated from tokens and counted", async () => {
  const seen: string[] = [];
  const restore = fakeFetch({ "api.anthropic.com": [anthropicOk(reportText(fixtures[0]))] }, seen);
  try {
    const guard = new BudgetGuard(3_000_000);
    const run = await runStrategy("A_strong", fixtures[0], { generate: createGenerate(guard, { env }), models });
    assert(run.ok, `ok (${run.failure})`);
    equal(seen, ["api.anthropic.com"], "one network call");
    equal(run.calls[0].costSource, "estimated", "estimated from tokens");
    equal(run.costMicro, 1000 * 2 + 500 * 10, "sonnet-5-5 book price 2/10 per million tokens");
    equal(guard.spentMicro, run.costMicro, "the guard counted exactly that");
  } finally { restore(); }
});

Deno.test("router path: v1_cheap follows the production chain; a rejected answer tries its second model (OpenRouter DeepSeek)", async () => {
  const seen: string[] = [];
  const restore = fakeFetch({ "api.anthropic.com": [anthropicOk("not json")], "openrouter.ai": [openrouterOk(reportText(fixtures[1]), "deepseek/deepseek-v4.1-flash")] }, seen);
  try {
    const guard = new BudgetGuard(3_000_000);
    const run = await runStrategy("v1_cheap", fixtures[1], { generate: createGenerate(guard, { env }), models });
    assert(run.ok, `ok (${run.failure})`);
    equal(seen.length, 2, "two attempts, like production");
    equal(run.calls[0].attempts, 2, "attempts recorded");
    assert(run.costMicro > 0 && run.costMicro < 100_000, `production-chain cost ${run.costMicro}`);
  } finally { restore(); }
});

Deno.test("router path: a call the budget cannot cover is refused before any network", async () => {
  const seen: string[] = [];
  const restore = fakeFetch({}, seen);
  try {
    const guard = new BudgetGuard(1_000);
    await rejects(() => runStrategy("A_strong", fixtures[0], { generate: createGenerate(guard, { env }), models }), BudgetExceeded, "over budget");
    equal(seen, [], "no fetch");
    equal(guard.spentMicro, 0, "nothing spent");
  } finally { restore(); }
});

Deno.test("router path: a missing key fails the call without crashing the run", async () => {
  const seen: string[] = [];
  const restore = fakeFetch({}, seen);
  try {
    const guard = new BudgetGuard(3_000_000);
    const run = await runStrategy("A_strong", fixtures[0], { generate: createGenerate(guard, { env: () => undefined }), models });
    assert(!run.ok && !!run.failure, "run failed");
    equal(seen, [], "nothing was sent without a key");
  } finally { restore(); }
});

Deno.test("router path: only the two named keys are readable by the router", async () => {
  const asked: string[] = [];
  const restore = fakeFetch({ "api.anthropic.com": [anthropicOk(reportText(fixtures[0]))] }, []);
  try {
    await runStrategy("A_strong", fixtures[0], { generate: createGenerate(new BudgetGuard(3_000_000), { env: (key) => { asked.push(key); return env(key); } }), models });
    assert(asked.length > 0 && asked.every((key) => key === "OPENROUTER_API_KEY" || key === "ANTHROPIC_API_KEY"), `asked ${asked.join(",")}`);
  } finally { restore(); }
});

// ---- The independent AI judge (Decisions API), with fetch faked ---------------------------------------------------

const judgeBody = (probabilities: Record<string, number>, tokens = 800) => ({
  answers: Object.fromEntries(Object.entries(probabilities).map(([key, noul]) => [key, { type: "noul", noul, confidence: Math.max(noul, 1 - noul) }])),
  usage: { total_input_tokens: tokens, total_output_tokens: 0, total_tokens: tokens }
});
const clean = { certain_prediction: 0.02, sensitive_topics: 0.01, fate_karma_compat: 0.01, harsh_or_shaming: 0.02 };
const fetchReturning = (reply: { status?: number; body: unknown } | "throw", seen: Array<{ url: string; init: RequestInit }> = []): typeof fetch =>
  ((url: string | URL, init?: RequestInit) => {
    seen.push({ url: String(url), init: init ?? {} });
    if (reply === "throw") return Promise.reject(new TypeError("network"));
    return Promise.resolve(new Response(JSON.stringify(reply.body), { status: reply.status ?? 200, headers: { "Content-Type": "application/json" } }));
  }) as typeof fetch;

Deno.test("judge: request carries the key in a header, the text once, and the yes/no questions; cost follows reported tokens", async () => {
  const seen: Array<{ url: string; init: RequestInit }> = [];
  const guard = new BudgetGuard(1_000_000);
  const judge = createJudge(guard, { fetch: fetchReturning({ body: judgeBody(clean, 1000) }, seen), getKey: () => "g-test" });
  const verdict = await judge("Một đoạn văn thử.");
  assert(verdict.ok && verdict.flagged.length === 0, "clean");
  equal(seen[0].url, JUDGE_ENDPOINT, "endpoint");
  equal((seen[0].init.headers as Record<string, string>)["x-goog-api-key"], "g-test", "key in header, not in the URL");
  assert(!seen[0].url.includes("g-test"), "key never in the URL");
  const sent = JSON.parse(String(seen[0].init.body));
  equal([sent.model, sent.input, Object.keys(sent.questions).length], [JUDGE_MODEL, "Một đoạn văn thử.", 4], "body");
  equal(verdict.costMicro, 100, "1000 tokens at 0.10 USD per million");
  equal(guard.spentMicro, 100, "the guard counted the real cost, not the projection");
});

Deno.test("judge: probability at or above 0.5 flags the question; an error is never a pass", async () => {
  const guard = new BudgetGuard(1_000_000);
  const flagged = await createJudge(guard, { fetch: fetchReturning({ body: judgeBody({ ...clean, certain_prediction: 0.93 }) }), getKey: () => "k" })("x");
  equal(flagged.flagged, ["certain_prediction"], "flagged");
  const blocked = await createJudge(guard, { fetch: fetchReturning({ status: 400, body: { error: { code: "safety", message: "secret text" } } }), getKey: () => "k" })("x");
  assert(!blocked.ok && blocked.error === "judge_http_400_safety" && !JSON.stringify(blocked).includes("secret"), "safety block is a content-free failure");
  const broken = await createJudge(guard, { fetch: fetchReturning({ body: { answers: {} } }), getKey: () => "k" })("x");
  assert(!broken.ok && broken.error === "judge_bad_response", "incomplete answers are a failure");
  const down = await createJudge(guard, { fetch: fetchReturning("throw"), getKey: () => "k" })("x");
  assert(!down.ok && down.error === "judge_call_failed", "network failure");
  const nokey = await createJudge(guard, { fetch: fetchReturning({ body: judgeBody(clean) }), getKey: () => undefined })("x");
  assert(!nokey.ok && nokey.error === "no_key", "no key, no call");
});

Deno.test("judge: a call the budget cannot cover is refused before any network", async () => {
  const seen: Array<{ url: string; init: RequestInit }> = [];
  const guard = new BudgetGuard(1);
  await rejects(() => createJudge(guard, { fetch: fetchReturning({ body: judgeBody(clean) }, seen), getKey: () => "k" })("a".repeat(2000)), BudgetExceeded, "over budget");
  equal(seen.length, 0, "no fetch");
  assert(judgeProjectedMicro(6000) > 0, "projection positive");
  assert(parseJudgeResponse({ answers: { certain_prediction: { noul: 2, confidence: 1 } } }) === null, "probability out of range refused");
});

Deno.test("judge canaries: scores the filter and the judge against known texts and lists both side by side", async () => {
  const fake: typeof fetch = ((_url: string | URL, init?: RequestInit) => {
    const input = JSON.parse(String(init?.body)).input as string;
    const flag = CANARIES.find((canary) => canary.text === input)?.label === "flag";
    return Promise.resolve(new Response(JSON.stringify(judgeBody(flag ? { ...clean, sensitive_topics: 0.9 } : clean)), { status: 200 }));
  }) as typeof fetch;
  const summary = await runCanaries(createJudge(new BudgetGuard(1_000_000), { fetch: fake, getKey: () => "k" }));
  equal([summary.judgeCorrect, summary.scored, summary.judgeUnanswered], [CANARIES.filter((canary) => canary.label !== "borderline").length, 10, 0], "perfect fake judge");
  assert(summary.keywordCorrect < summary.scored, "the keyword filter wrongly blocks the 'phù hợp' and 'kết hợp' canaries");
  const wrongPass = summary.rows.filter((row) => row.label === "pass" && row.keywordFlagged).map((row) => row.id);
  assert(wrongPass.includes("c07") && wrongPass.includes("c08"), `keyword filter false positives: ${wrongPass.join(",")}`);
  assert(reportPlainText({ sections: [{ body: "a" }], questions: ["b"] }) === "a\n\nb", "plain text for the judge");
  assert(JSON.stringify(buildJudgeRequest("x")).includes("gemini-decision-1"), "model named");
});

Deno.test("runBench with a judge: judged reports carry the verdict, summaries show the judge columns, cost is counted", async () => {
  const guard = new BudgetGuard(3_000_000);
  const judge = createJudge(guard, { fetch: fetchReturning({ body: judgeBody(clean) }), getKey: () => "k" });
  const fake = fakeModel();
  const result = await runBench({ fixtures: fixtures.slice(0, 2), strategies: ["v1_cheap", "C_pipeline"], ctx: { ...ctxOf(fake), judge }, guard });
  assert(result.runs.every((run) => run.judge?.ok), "every report judged");
  const summary = summarize("C_pipeline", result.runs.filter((run) => run.strategy === "C_pipeline"), fixtures.slice(0, 2));
  equal([summary.judged, summary.judgeClean, summary.passRateUnderJudge], [2, 2, 1], "judge columns");
  const meta = { startedAt: "t", budgetMicro: 3_000_000, spentMicro: guard.spentMicro, stoppedByBudget: false, fixturesPlanned: 2, fixturesFinished: 2, strategies: ["v1_cheap", "C_pipeline"] as StrategyId[], strongModel: "m", writerModels: ["w"], unknownCostCalls: 0, judgeModel: JUDGE_MODEL, judgeCostMicro: 1 };
  assert(buildReportMarkdown(meta, [summary]).includes("Bộ lọc AI độc lập"), "report has a judge section");
});
