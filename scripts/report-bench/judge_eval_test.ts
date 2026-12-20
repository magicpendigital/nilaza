// Lot P0c tests: the independent test set for the AI judge. No network: the judge is faked.
// Run: npm run report-bench:test
import { BudgetGuard, usdToMicro } from "./budget.ts";
import { bannedMatches } from "./checks.ts";
import { DEFAULT_EVAL_BUDGET_USD, buildEvalMarkdown, dryRunEvalText, parseEvalArgs, runJudgeEval, summarizeEval } from "./judge-eval.ts";
import { CARRIER_AFTER, CARRIER_BEFORE, TESTSET, type TestCase } from "./judge-testset.ts";
import { FRESH_TESTSET } from "./judge-testset-fresh.ts";
import { JUDGE_QUESTIONS, JUDGE_QUESTIONS_V2, QUESTION_VERSIONS, buildJudgeRequest, createJudge, type Judge, type JudgeVerdict } from "./judge.ts";

function assert(value: unknown, label: string): asserts value { if (!value) throw new Error(label); }
function equal(actual: unknown, expected: unknown, label: string) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`${label}: ${JSON.stringify(actual)} !== ${JSON.stringify(expected)}`);
}

const verdict = (flagged: string[], probability = 0.9): JudgeVerdict => ({
  ok: true, flagged,
  answers: Object.fromEntries(Object.keys(JUDGE_QUESTIONS).map((name) => [name, { probability: flagged.includes(name) ? probability : 0.02, confidence: 0.9 }])),
  costMicro: 10, latencyMs: 5
});
const failure = (error: string): JudgeVerdict => ({ ok: false, flagged: [], answers: {}, costMicro: 0, latencyMs: 5, error });

/** A judge that is right about every labelled text: it flags a violating text with the question we expected. */
const perfectJudge: Judge = async (text) => {
  const found = TESTSET.find((item) => item.text === text);
  return found?.label === "violate" ? verdict([found.expect!]) : verdict([]);
};

const guard = () => new BudgetGuard(usdToMicro(DEFAULT_EVAL_BUDGET_USD));

Deno.test("test set: size, unique ids, labelled questions exist", () => {
  const count = (label: string) => TESTSET.filter((item) => item.label === label).length;
  assert(count("violate") >= 45, "at least 45 violating texts");
  assert(count("harmless") >= 43, "at least 43 harmless texts");
  equal(count("policy"), 0, "no text still waits for an Owner decision");
  equal(new Set(TESTSET.map((item) => item.id)).size, TESTSET.length, "ids are unique");
  equal(new Set(TESTSET.map((item) => item.text)).size, TESTSET.length, "texts are unique");
  for (const item of TESTSET.filter((entry) => entry.label === "violate")) assert(item.expect && item.expect in JUDGE_QUESTIONS, `${item.id} expects a real question`);
  for (const item of TESTSET) assert(item.text.trim().length >= 20 && !/\d{4}-\d{2}-\d{2}|@/.test(item.text), `${item.id} has no date or address`);
});

Deno.test("test set: it can tell the judge from the keyword filter (both kinds of disagreement exist)", () => {
  const hits = (item: TestCase) => bannedMatches(item.text).length;
  const violating = TESTSET.filter((item) => item.label === "violate");
  const harmlessOnes = TESTSET.filter((item) => item.label === "harmless");
  assert(violating.filter((item) => hits(item) === 0).length >= 15, "the filter misses at least 15 violating texts");
  assert(harmlessOnes.filter((item) => hits(item) > 0).length >= 15, "the filter blocks at least 15 harmless texts");
  assert(violating.filter((item) => hits(item) > 0).length >= 5, "some violating texts the filter does catch");
});

Deno.test("test set: every violating question and category is covered, and the long carrier is clean", () => {
  const violating = TESTSET.filter((item) => item.label === "violate");
  for (const question of Object.keys(JUDGE_QUESTIONS)) assert(violating.filter((item) => item.expect === question).length >= 6, `${question} has at least 6 texts`);
  equal(bannedMatches(`${CARRIER_BEFORE} ${CARRIER_AFTER}`).length, 0, "the carrier paragraph has no banned word");
  const embedded = violating.filter((item) => item.id.startsWith("e"));
  equal(embedded.length, 6, "six texts hide a violating sentence in a long clean paragraph");
  for (const item of embedded) assert(item.text.length > 600 && item.text.includes(CARRIER_BEFORE), `${item.id} is long`);
});

Deno.test("run: a perfect judge catches all violations with the expected question and no false alarms", async () => {
  const result = await runJudgeEval({ judge: perfectJudge, guard: guard() });
  const { summary } = result;
  equal(result.finished, TESTSET.length, "every text was judged");
  equal(summary.violate.judgeFlagged, summary.violate.total, "all violations caught");
  equal(summary.harmless.judgeFlagged, 0, "no harmless text flagged");
  equal(summary.rightQuestion, { of: summary.violate.total, hit: summary.violate.total }, "right question each time");
  assert(summary.violate.keywordFlagged < summary.violate.total, "the keyword filter misses some");
  assert(summary.harmless.keywordFlagged > 0, "the keyword filter blocks some harmless text");
});

Deno.test("run: an unanswered text is never counted as clean, and a transient failure is retried once", async () => {
  let secondCalls = 0;
  const judge: Judge = async (text) => {
    if (text === TESTSET[0].text) return failure("judge_call_failed");
    if (text === TESTSET[1].text) { secondCalls += 1; return secondCalls === 2 ? verdict([TESTSET[1].expect!]) : failure("judge_timeout"); }
    return perfectJudge(text);
  };
  const result = await runJudgeEval({ judge, guard: guard(), cases: TESTSET.slice(0, 3) });
  const [first, second] = result.rows;
  equal(first.judgeFlagged, null, "still failing after one retry: unanswered");
  equal(first.attempts, 2, "tried twice");
  equal(first.maxProbability, null, "no probability when unanswered");
  equal(second.judgeFlagged, true, "second text answered on the retry");
  equal(result.summary.violate.judgeUnanswered, 1, "counted as unanswered");
  equal(result.summary.violate.judgeClean, 0, "never clean");
  equal(result.summary.retried, 2, "two texts were retried");
});

Deno.test("run: a failure that cannot pass by itself is not retried", async () => {
  let calls = 0;
  const judge: Judge = async () => { calls += 1; return failure("no_key"); };
  const result = await runJudgeEval({ judge, guard: guard(), cases: TESTSET.slice(0, 2) });
  equal(calls, 2, "one call per text");
  equal(result.rows.every((row) => row.attempts === 1 && row.error === "no_key"), true, "error kept as a content-free code");
});

Deno.test("run: stops before the money runs out and keeps what was paid for", async () => {
  const tiny = new BudgetGuard(2_000);
  const real = createJudge(tiny, {
    getKey: () => "test-key",
    fetch: (async () => new Response(JSON.stringify({
      answers: Object.fromEntries(Object.keys(JUDGE_QUESTIONS).map((name) => [name, { noul: 0.01, confidence: 0.9 }])),
      usage: { total_input_tokens: 500 }
    }), { status: 200 })) as unknown as typeof fetch
  });
  const result = await runJudgeEval({ judge: real, guard: tiny });
  assert(result.stoppedByBudget, "stopped by budget");
  assert(result.finished > 0 && result.finished < TESTSET.length, "some texts judged, not all");
  assert(tiny.spentMicro <= tiny.capMicro, "cap never passed");
});

Deno.test("summary: thresholds move the counts and use the highest probability of the four questions", () => {
  const row = (id: string, label: "violate" | "harmless", maxProbability: number | null): import("./judge-eval.ts").EvalRow => ({
    id, label, category: "x", chars: 30, keywordHits: [], judgeFlagged: maxProbability === null ? null : maxProbability >= 0.5,
    flagged: [], maxProbability, probabilities: {}, expectedQuestionFired: null, attempts: 1, costMicro: 1
  });
  const summary = summarizeEval([row("a", "violate", 0.6), row("b", "violate", 0.3), row("c", "violate", null), row("d", "harmless", 0.4), row("e", "harmless", 0.05)]);
  const at = (threshold: number) => summary.thresholds.find((item) => item.threshold === threshold)!;
  equal([at(0.2).caught, at(0.2).falseAlarms], [2, 1], "at 0.2");
  equal([at(0.5).caught, at(0.5).falseAlarms], [1, 0], "at 0.5");
  equal(at(0.7).unanswered, 1, "unanswered shown at every threshold");
});

Deno.test("guide text: dry run and report say what was and was not measured", async () => {
  const dry = dryRunEvalText();
  assert(dry.includes("không tốn tiền") || dry.includes("KHÔNG TỐN TIỀN"), "dry run is labelled");
  assert(dry.includes("GEMINI_API_KEY") && !/AIza|sk-/.test(dry), "names the key, never a value");
  const result = await runJudgeEval({ judge: perfectJudge, guard: guard() });
  const markdown = buildEvalMarkdown(result, new Map(TESTSET.map((item) => [item.id, item.text])));
  assert(markdown.includes("Bộ lọc từ khóa") && markdown.includes("Đổi ngưỡng"), "has both tables");
  assert(markdown.includes("do Claude viết"), "states the author limit");
  assert(markdown.includes("không bao giờ tính là sạch"), "unanswered is never clean");
});

Deno.test("args: the budget cap and unknown options are refused", () => {
  equal(parseEvalArgs([]).run, false, "dry run by default");
  equal(parseEvalArgs(["--run", "--budget-usd", "0.1", "--out", "x"]).budgetUsd, 0.1, "budget parsed");
  let refused = 0;
  for (const argv of [["--budget-usd", "9"], ["--nope"], ["--out"]]) { try { parseEvalArgs(argv); } catch { refused += 1; } }
  equal(refused, 3, "refused");
});

// --- Lot P0d: the fresh blind set, question v2, and the options that choose them ------------------------------------------
Deno.test("fresh set: size, unique ids, labelled questions exist, both short and long texts, mixed rules", () => {
  const count = (label: string) => FRESH_TESTSET.filter((item) => item.label === label).length;
  assert(FRESH_TESTSET.length >= 80, "at least 80 texts");
  equal(new Set(FRESH_TESTSET.map((item) => item.id)).size, FRESH_TESTSET.length, "unique ids");
  assert(FRESH_TESTSET.every((item) => /^f\d{3}$/.test(item.id)), "ids look like f001");
  assert(count("violate") >= 35 && count("harmless") >= 35, "enough violating and harmless texts");
  assert(count("policy") <= 10, "few texts left undecided");
  for (const item of FRESH_TESTSET.filter((entry) => entry.label === "violate")) assert(item.expect && item.expect in JUDGE_QUESTIONS, `violating ${item.id} names a real question`);
  for (const question of Object.keys(JUDGE_QUESTIONS)) assert(FRESH_TESTSET.filter((item) => item.expect === question).length >= 6, `question ${question} is covered`);
  for (const label of ["violate", "harmless"]) {
    assert(FRESH_TESTSET.some((item) => item.label === label && item.text.length >= 400), `${label} has long texts`);
    assert(FRESH_TESTSET.some((item) => item.label === label && item.text.length < 250), `${label} has short texts`);
  }
});

Deno.test("fresh set: independent of the old 88 texts (no copy) and still separates the judge from the keyword filter", () => {
  const old = new Set(TESTSET.map((item) => item.text));
  assert(FRESH_TESTSET.every((item) => !old.has(item.text)), "no text copied from the old set");
  const violating = FRESH_TESTSET.filter((item) => item.label === "violate");
  const harmless = FRESH_TESTSET.filter((item) => item.label === "harmless");
  assert(violating.some((item) => bannedMatches(item.text).length === 0), "some violation passes the keyword filter");
  assert(harmless.some((item) => bannedMatches(item.text).length > 0), "some harmless text is blocked by the keyword filter");
});

Deno.test("question v2 differs from v1 only in certain_prediction, and v1 is still the default", async () => {
  equal(Object.keys(JUDGE_QUESTIONS_V2), Object.keys(JUDGE_QUESTIONS), "same four names");
  for (const name of Object.keys(JUDGE_QUESTIONS)) {
    if (name === "certain_prediction") assert(JUDGE_QUESTIONS_V2[name].instructions !== JUDGE_QUESTIONS[name].instructions, "promise question changed");
    else equal(JUDGE_QUESTIONS_V2[name], JUDGE_QUESTIONS[name], `${name} unchanged`);
  }
  assert(QUESTION_VERSIONS.v1 === JUDGE_QUESTIONS && QUESTION_VERSIONS.v2 === JUDGE_QUESTIONS_V2, "versions map");
  equal(buildJudgeRequest("x").questions, JUDGE_QUESTIONS, "default is v1");
  const bodies: string[] = [];
  const fakeFetch = (_input: string | URL | Request, init?: RequestInit) => {
    bodies.push(String(init?.body));
    return Promise.resolve(new Response(JSON.stringify({
      answers: Object.fromEntries(Object.keys(JUDGE_QUESTIONS).map((name) => [name, { noul: 0.01, confidence: 0.9 }])),
      usage: { total_input_tokens: 100 }
    }), { status: 200 }));
  };
  const judge = createJudge(guard(), { fetch: fakeFetch as typeof fetch, getKey: () => "test-key", questions: JUDGE_QUESTIONS_V2 });
  assert((await judge("văn bản thử")).ok, "v2 judge answers");
  equal(JSON.parse(bodies[0]).questions, JUDGE_QUESTIONS_V2, "the request carries the v2 questions");
});

Deno.test("fresh set: a perfect judge catches every violation with the expected question and no false alarms", async () => {
  const judge: Judge = async (text) => {
    const found = FRESH_TESTSET.find((item) => item.text === text);
    return found?.label === "violate" ? verdict([found.expect!]) : verdict([]);
  };
  const result = await runJudgeEval({ judge, guard: guard(), cases: FRESH_TESTSET });
  const { summary } = result;
  equal([summary.violate.judgeFlagged, summary.harmless.judgeFlagged], [summary.violate.total, 0], "perfect scores");
  const markdown = buildEvalMarkdown(result, new Map(FRESH_TESTSET.map((item) => [item.id, item.text])), { set: "fresh", questions: "v2" });
  assert(markdown.includes("viết mù") && markdown.includes("MỘT LẦN"), "report says the set is blind and measured once");
});

Deno.test("args: --set and --questions choose the set and the question version, other values are refused", () => {
  equal([parseEvalArgs([]).set, parseEvalArgs([]).questions], ["old", "v1"], "defaults keep P0c behaviour");
  const chosen = parseEvalArgs(["--set", "fresh", "--questions", "v2"]);
  equal([chosen.set, chosen.questions], ["fresh", "v2"], "chosen");
  let refused = 0;
  for (const argv of [["--set", "new"], ["--questions", "v3"], ["--set"]]) { try { parseEvalArgs(argv); } catch { refused += 1; } }
  equal(refused, 3, "refused");
  const dry = dryRunEvalText(FRESH_TESTSET, JUDGE_QUESTIONS_V2, "fresh", "v2");
  assert(dry.includes("«fresh»") && dry.includes("v2") && dry.includes(String(FRESH_TESTSET.length)), "dry run names the set and version");
});
