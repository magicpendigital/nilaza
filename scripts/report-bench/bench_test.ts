// Lot P0 bench tests. No network: model calls are faked, either at the Generate seam or at fetch (so the real router path
// runs). Run: npx --yes deno@2 test --allow-read --allow-env scripts/report-bench
import { BudgetExceeded, BudgetGuard, MAX_BUDGET_MICRO, projectStepMicro, usdToMicro } from "./budget.ts";
import { dryRunText, neededKeys, parseArgs, runBench, writeFiles, DEFAULT_STRONG } from "./bench.ts";
import { checkBlueprintText, checkSectionText } from "./checks.ts";
import { buildFixtures, type Fixture } from "./fixtures.ts";
import { createGenerate, parseModelRef, projectCallMicro, type CallResult, type CallSpec, type Generate } from "./generate.ts";
import { intraRepeat, summarize } from "./metrics.ts";
import { buildBlindPack, buildReportMarkdown } from "./output.ts";
import { STRATEGY_IDS, editorSystem, productionSteps, runStrategy, writerSystem, blueprintSystem, worstCaseMicro, type Context } from "./strategies.ts";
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
    } else if (spec.role === "writer") {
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
  equal(neededKeys(parseArgs(["--strategies", "v1_cheap"])), ["OPENROUTER_API_KEY"], "v1 only");
  equal(neededKeys(parseArgs(["--strong", "openrouter:anthropic/claude-sonnet-4.6"])), ["OPENROUTER_API_KEY"], "all through OpenRouter");
});

Deno.test("dry run: worst case fits the approved budget and no model is called", () => {
  const text = dryRunText(parseArgs([]), fixtures);
  assert(text.includes("dry run") && text.includes("GIẢ"), "says it is a dry run on synthetic data");
  assert(!text.includes("LỚN HƠN ngân sách"), "default worst case fits 3 USD");
  const ctx: Context = { generate: () => { throw new Error("called"); }, models };
  const worst = fixtures.reduce((sum, fixture) => sum + STRATEGY_IDS.reduce((inner, id) => inner + worstCaseMicro(id, fixture, ctx), 0), 0);
  assert(worst > 0 && worst < 3_000_000, `worst case ${worst}`);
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

Deno.test("C_pipeline: a failed writer ends the run with its chapter named", async () => {
  const fake = fakeModel({ writer: (spec) => spec.label === "C_writer_chart" ? "không phải json" : JSON.stringify({ body: filler(60, "z"), blockIds: [JSON.parse(spec.user.split("\n")[1]).section.blocks[0].id], ...(spec.label === "C_writer_questions" ? { questions: QUESTIONS } : {}) }) });
  const run = await runStrategy("C_pipeline", fixtures[0], ctxOf(fake));
  assert(!run.ok && run.failure === "writer_chart:sec_not_json", `failure ${run.failure}`);
  assert(!fake.labels().includes("C_editor"), "no editor after a failed writer");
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

Deno.test("router path: v1_cheap through OpenRouter; a rejected answer tries the second model of the production chain", async () => {
  const seen: string[] = [];
  const restore = fakeFetch({ "openrouter.ai": [openrouterOk("not json", "deepseek/deepseek-v4.1-flash"), openrouterOk(reportText(fixtures[1]), "xiaomi/mimo-v2.6-flash")] }, seen);
  try {
    const guard = new BudgetGuard(3_000_000);
    const run = await runStrategy("v1_cheap", fixtures[1], { generate: createGenerate(guard, { env }), models });
    assert(run.ok, `ok (${run.failure})`);
    equal(seen.length, 2, "two attempts, like production");
    equal(run.calls[0].attempts, 2, "attempts recorded");
    assert(run.costMicro > 0 && run.costMicro < 5_000, `cheap cost ${run.costMicro}`);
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
