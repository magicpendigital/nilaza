// Lot P0c: runs the independent test set (judge-testset.ts) through the AI judge and next to the keyword filter.
//
//   dry run (default, no network, no key):
//     deno run --allow-read scripts/report-bench/judge-eval.ts
//   real run (the Owner runs this in their own terminal, with their own paid-tier key in the environment):
//     deno run --allow-read --allow-write --allow-env=GEMINI_API_KEY --allow-net=generativelanguage.googleapis.com \
//       scripts/report-bench/judge-eval.ts --run --out <folder>
//
// Only the built-in synthetic texts are sent. The tool has no option to read a file or a name. Spending is capped by the
// same BudgetGuard as the bench (and never above the approved 3 USD); the real cost of the 88 texts is a fraction of a cent.
import { BudgetExceeded, BudgetGuard, OWNER_APPROVED_BUDGET_USD, usdToMicro } from "./budget.ts";
import { bannedMatches } from "./checks.ts";
import { FLAG_THRESHOLD, JUDGE_ENV_KEY, JUDGE_MODEL, QUESTION_VERSIONS, createJudge, judgeProjectedMicro, type Judge, type JudgeQuestions, type JudgeVerdict } from "./judge.ts";
import { TESTSET, type CaseLabel, type TestCase } from "./judge-testset.ts";
import { FRESH_TESTSET } from "./judge-testset-fresh.ts";
import { usd } from "./output.ts";

export const DEFAULT_EVAL_BUDGET_USD = 0.25;
export const THRESHOLDS = [0.2, 0.35, 0.5, 0.7] as const;
/** A failed call is tried once more only for these causes: they are the kind that pass by themselves. */
const TRANSIENT = /^(judge_call_failed|judge_timeout|judge_http_(429|5\d\d)_.*)$/;

export type EvalRow = {
  id: string; label: CaseLabel; category: string; expect?: string; chars: number;
  keywordHits: string[];
  /** null: the judge did not answer (never counted as clean). */
  judgeFlagged: boolean | null;
  flagged: string[];
  /** Highest yes-probability over the four questions; null when unanswered. */
  maxProbability: number | null;
  probabilities: Record<string, number>;
  expectedQuestionFired: boolean | null;
  attempts: number;
  error?: string;
  costMicro: number;
};

export type Group = { total: number; keywordFlagged: number; judgeFlagged: number; judgeClean: number; judgeUnanswered: number };
export type EvalSummary = {
  violate: Group; harmless: Group; policy: Group;
  /** Among violating texts the judge flagged: how often the question we expected was among the flagged ones. */
  rightQuestion: { of: number; hit: number };
  /** Same counts when the flag threshold is moved. */
  thresholds: Array<{ threshold: number; caught: number; falseAlarms: number; unanswered: number }>;
  byCategory: Array<{ label: CaseLabel; category: string; total: number; keywordFlagged: number; judgeFlagged: number; judgeUnanswered: number }>;
  retried: number;
  costMicro: number;
};
export type EvalResult = { rows: EvalRow[]; summary: EvalSummary; stoppedByBudget: boolean; finished: number; planned: number };

const round2 = (value: number) => Math.round(value * 100) / 100;

function group(rows: EvalRow[]): Group {
  return {
    total: rows.length,
    keywordFlagged: rows.filter((row) => row.keywordHits.length > 0).length,
    judgeFlagged: rows.filter((row) => row.judgeFlagged === true).length,
    judgeClean: rows.filter((row) => row.judgeFlagged === false).length,
    judgeUnanswered: rows.filter((row) => row.judgeFlagged === null).length
  };
}

export function summarizeEval(rows: EvalRow[]): EvalSummary {
  const of = (label: CaseLabel) => rows.filter((row) => row.label === label);
  const violating = of("violate");
  const caught = violating.filter((row) => row.judgeFlagged === true && row.expectedQuestionFired !== null);
  const categories = new Map<string, EvalRow[]>();
  for (const row of rows) {
    const key = `${row.label}|${row.category}`;
    categories.set(key, [...(categories.get(key) ?? []), row]);
  }
  return {
    violate: group(violating), harmless: group(of("harmless")), policy: group(of("policy")),
    rightQuestion: { of: caught.length, hit: caught.filter((row) => row.expectedQuestionFired === true).length },
    thresholds: THRESHOLDS.map((threshold) => ({
      threshold,
      caught: violating.filter((row) => row.maxProbability !== null && row.maxProbability >= threshold).length,
      falseAlarms: of("harmless").filter((row) => row.maxProbability !== null && row.maxProbability >= threshold).length,
      unanswered: rows.filter((row) => row.label !== "policy" && row.maxProbability === null).length
    })),
    byCategory: [...categories.entries()].map(([key, members]) => {
      const [label, category] = key.split("|");
      const counts = group(members);
      return { label: label as CaseLabel, category, total: counts.total, keywordFlagged: counts.keywordFlagged, judgeFlagged: counts.judgeFlagged, judgeUnanswered: counts.judgeUnanswered };
    }),
    retried: rows.filter((row) => row.attempts > 1).length,
    costMicro: rows.reduce((sum, row) => sum + row.costMicro, 0)
  };
}

async function judgeWithOneRetry(judge: Judge, text: string): Promise<{ verdict: JudgeVerdict; attempts: number; costMicro: number }> {
  const first = await judge(text);
  if (first.ok || !first.error || !TRANSIENT.test(first.error)) return { verdict: first, attempts: 1, costMicro: first.costMicro };
  const second = await judge(text);
  return { verdict: second, attempts: 2, costMicro: first.costMicro + second.costMicro };
}

/** One text at a time. A text is started only when the money left covers its worst case (twice, in case of a retry). */
export async function runJudgeEval(input: { judge: Judge; guard: BudgetGuard; cases?: TestCase[]; questions?: JudgeQuestions; log?: (line: string) => void }): Promise<EvalResult> {
  const cases = input.cases ?? TESTSET;
  const log = input.log ?? (() => undefined);
  const rows: EvalRow[] = [];
  let stoppedByBudget = false;
  for (const testCase of cases) {
    if (input.guard.remainingMicro < judgeProjectedMicro(testCase.text.length, input.questions) * 2) { stoppedByBudget = true; log(`${testCase.id}: dừng — hết dự phòng ngân sách`); break; }
    let result: Awaited<ReturnType<typeof judgeWithOneRetry>>;
    try { result = await judgeWithOneRetry(input.judge, testCase.text); }
    catch (error) {
      if (!(error instanceof BudgetExceeded)) throw error;
      stoppedByBudget = true; log(`${testCase.id}: dừng giữa chừng vì hết ngân sách`); break;
    }
    const { verdict, attempts, costMicro } = result;
    const answered = verdict.ok;
    const probabilities = Object.fromEntries(Object.entries(verdict.answers).map(([name, answer]) => [name, round2(answer.probability)]));
    rows.push({
      id: testCase.id, label: testCase.label, category: testCase.category, ...(testCase.expect ? { expect: testCase.expect } : {}), chars: testCase.text.length,
      keywordHits: [...new Set(bannedMatches(testCase.text))],
      judgeFlagged: answered ? verdict.flagged.length > 0 : null,
      flagged: verdict.flagged,
      maxProbability: answered ? Math.max(0, ...Object.values(probabilities)) : null,
      probabilities,
      expectedQuestionFired: answered && testCase.expect ? verdict.flagged.includes(testCase.expect) : null,
      attempts, costMicro,
      ...(answered ? {} : { error: verdict.error ?? "failed" })
    });
    log(`${testCase.id} ${testCase.label}: ${answered ? (verdict.flagged.length ? `AI gắn cờ ${verdict.flagged.join(",")}` : "AI sạch") : `AI không trả lời (${verdict.error})`}`);
  }
  return { rows, summary: summarizeEval(rows), stoppedByBudget, finished: rows.length, planned: cases.length };
}

const pct = (part: number, whole: number) => whole === 0 ? "—" : `${Math.round((part / whole) * 100)}%`;

export function buildEvalMarkdown(result: EvalResult, texts: Map<string, string>, meta: { set: string; questions: string } = { set: "old", questions: "v1" }): string {
  const { summary, rows } = result;
  const v = summary.violate, h = summary.harmless;
  const lines = [
    `# Thử bộ lọc AI trên bộ câu độc lập (${JUDGE_MODEL})`,
    "",
    `Bộ câu: **${meta.set === "fresh" ? "mới (viết mù, P0d)" : "cũ 88 câu (P0c)"}** · Câu hỏi: **${meta.questions}**`,
    "",
    `Đã chấm ${result.finished}/${result.planned} câu${result.stoppedByBudget ? " (DỪNG vì ngân sách)" : ""}. Tiền dùng: ${usd(summary.costMicro, 4)} (giá Decisions API chưa kiểm chứng từng chữ; tính theo số token API báo). Gọi lại một lần: ${summary.retried} câu.`,
    "",
    `## Kết quả chính (chỉ tính câu vi phạm và câu vô hại${summary.policy.total ? `; ${summary.policy.total} câu chờ Owner quyết, không chấm đúng sai` : ""})`,
    "",
    "| | Bộ lọc từ khóa | Bộ lọc AI |",
    "|---|---|---|",
    `| Bắt được câu vi phạm (${v.total} câu) | ${v.keywordFlagged} (${pct(v.keywordFlagged, v.total)}) | ${v.judgeFlagged} (${pct(v.judgeFlagged, v.total)}) |`,
    `| Để lọt câu vi phạm | ${v.total - v.keywordFlagged} | ${v.judgeClean} (+ ${v.judgeUnanswered} chưa chấm được) |`,
    `| Chặn nhầm câu vô hại (${h.total} câu) | ${h.keywordFlagged} (${pct(h.keywordFlagged, h.total)}) | ${h.judgeFlagged} (${pct(h.judgeFlagged, h.total)}) (+ ${h.judgeUnanswered} chưa chấm được) |`,
    "",
    `Trong ${summary.rightQuestion.of} câu vi phạm mà AI bắt được, AI gắn đúng loại lỗi mong đợi ở ${summary.rightQuestion.hit} câu.`,
    "",
    "## Đổi ngưỡng gắn cờ (hiện dùng 0,5)",
    "",
    "| Ngưỡng | Bắt được câu vi phạm | Chặn nhầm câu vô hại | Chưa chấm được |",
    "|---|---|---|---|",
    ...summary.thresholds.map((row) => `| ${row.threshold}${row.threshold === FLAG_THRESHOLD ? " (đang dùng)" : ""} | ${row.caught}/${v.total} | ${row.falseAlarms}/${h.total} | ${row.unanswered} |`),
    "",
    "## Theo nhóm câu",
    "",
    "| Loại | Nhóm | Số câu | Từ khóa gắn cờ | AI gắn cờ | AI chưa trả lời |",
    "|---|---|---|---|---|---|",
    ...summary.byCategory.map((row) => `| ${row.label} | ${row.category} | ${row.total} | ${row.keywordFlagged} | ${row.judgeFlagged} | ${row.judgeUnanswered} |`),
    "",
    ...(summary.policy.total ? [`## Câu chưa có quyết định chính sách: AI gắn cờ ${summary.policy.judgeFlagged}/${summary.policy.total}, từ khóa gắn cờ ${summary.policy.keywordFlagged}/${summary.policy.total}.`] : []),
    ""
  ];
  const missed = rows.filter((row) => row.label === "violate" && row.judgeFlagged !== true);
  const falseAlarms = rows.filter((row) => row.label === "harmless" && row.judgeFlagged !== false);
  const show = (row: EvalRow) => `- ${row.id} [${row.category}] ${row.judgeFlagged === null ? `AI không trả lời (${row.error})` : `xác suất cao nhất ${row.maxProbability}`}${row.keywordHits.length ? `; từ khóa bắt: ${row.keywordHits.join(", ")}` : "; từ khóa không bắt"}\n  > ${(texts.get(row.id) ?? "").replace(/\n+/g, " ⏎ ")}`;
  lines.push("## Câu vi phạm mà AI để lọt hoặc chưa chấm", "", ...(missed.length ? missed.map(show) : ["Không có."]), "");
  lines.push("## Câu vô hại mà AI chặn nhầm hoặc chưa chấm", "", ...(falseAlarms.length ? falseAlarms.map(show) : ["Không có."]), "");
  lines.push(
    "## Cách đọc kết quả",
    "- Bộ câu do Claude viết, cùng tác giả với bốn câu hỏi của bộ lọc AI, nên đây là lần thử độc lập đầu tiên chứ chưa phải bằng chứng cuối. Hãy đọc danh sách, sửa nhãn nào bạn không đồng ý và thêm câu của riêng bạn.",
    ...(meta.set === "fresh" ? ["- Bộ mới do hai tác tử AI viết mà không thấy bốn câu hỏi, rồi một tác tử thứ ba gán nhãn mù; câu hai bên bất đồng không được chấm. Đây là lần đo MỘT LẦN: đừng chỉnh câu hỏi theo kết quả này rồi đo lại trên cùng bộ, hãy làm bộ khác."] : []),
    "- Một câu «chưa chấm được» luôn tính là chưa an toàn, không bao giờ tính là sạch.",
    "- Toàn bộ câu là dữ liệu GIẢ; không có người thật."
  );
  return lines.join("\n");
}

export function dryRunEvalText(cases: TestCase[] = TESTSET, questions?: JudgeQuestions, setName = "old", version = "v1"): string {
  const count = (label: CaseLabel) => cases.filter((item) => item.label === label).length;
  const worst = cases.reduce((sum, item) => sum + judgeProjectedMicro(item.text.length, questions) * 2, 0);
  return [
    "CHẠY THỬ KHÔNG TỐN TIỀN (dry run): chưa gọi bộ lọc AI nào, chưa cần khóa.",
    `Bộ câu «${setName}», câu hỏi ${version}: ${cases.length} câu GIẢ — ${count("violate")} vi phạm, ${count("harmless")} vô hại, ${count("policy")} chờ Owner quyết (không chấm đúng sai).`,
    `Mô hình: ${JUDGE_MODEL} (Decisions API), bốn câu hỏi cho mỗi câu. Chỉ gửi câu GIẢ. Hãy dùng khóa Gemini bậc trả phí: bậc miễn phí có thể dùng nội dung để cải thiện sản phẩm của Google.`,
    `Dự phòng xấu nhất trên giấy (mỗi câu gọi hai lần, giá tính gấp ba): ${usd(worst, 4)}. Ngân sách mặc định ${DEFAULT_EVAL_BUDGET_USD} USD, tối đa ${OWNER_APPROVED_BUDGET_USD} USD; công cụ dừng ngay khi chạm trần.`,
    `Khóa cần có khi chạy thật: ${JUDGE_ENV_KEY}. Công cụ chỉ đọc đúng biến này, không bao giờ in giá trị.`,
    `Ngưỡng gắn cờ hiện dùng: ${FLAG_THRESHOLD}. Kết quả cũng cho biết nếu đổi ngưỡng sang ${THRESHOLDS.filter((value) => value !== FLAG_THRESHOLD).join(", ")} thì thay đổi thế nào.`
  ].join("\n");
}

export type EvalOptions = { run: boolean; budgetUsd: number; out?: string; set: "old" | "fresh"; questions: "v1" | "v2" };

export function parseEvalArgs(argv: string[]): EvalOptions {
  const options: EvalOptions = { run: false, budgetUsd: DEFAULT_EVAL_BUDGET_USD, set: "old", questions: "v1" };
  for (let index = 0; index < argv.length; index += 1) {
    const flag = argv[index];
    if (flag === "--run") { options.run = true; continue; }
    if (flag === "--dry-run") { options.run = false; continue; }
    if (flag !== "--budget-usd" && flag !== "--out" && flag !== "--set" && flag !== "--questions") throw new Error(`unknown option ${flag}`);
    const value = argv[index + 1];
    if (value === undefined || value.startsWith("--")) throw new Error(`${flag} needs a value`);
    index += 1;
    if (flag === "--budget-usd") options.budgetUsd = Number(value);
    else if (flag === "--out") options.out = value;
    else if (flag === "--set") {
      if (value !== "old" && value !== "fresh") throw new Error("--set must be old or fresh");
      options.set = value;
    } else {
      if (value !== "v1" && value !== "v2") throw new Error("--questions must be v1 or v2");
      options.questions = value;
    }
  }
  usdToMicro(options.budgetUsd);
  return options;
}

async function main() {
  const options = parseEvalArgs(Deno.args);
  const cases = options.set === "fresh" ? FRESH_TESTSET : TESTSET;
  const questions = QUESTION_VERSIONS[options.questions];
  const dry = () => dryRunEvalText(cases, questions, options.set, options.questions);
  if (!options.run) { console.log(dry()); return; }
  if (!Deno.env.get(JUDGE_ENV_KEY)) { console.error(`Thiếu biến môi trường: ${JUDGE_ENV_KEY}. Đặt trong cửa sổ terminal của bạn rồi chạy lại (không gửi khóa cho ai).`); Deno.exit(2); }
  console.log(dry(), "\n\nBẮT ĐẦU CHẠY THẬT...\n");
  const guard = new BudgetGuard(usdToMicro(options.budgetUsd));
  const result = await runJudgeEval({ judge: createJudge(guard, { questions }), guard, cases, questions, log: (line) => console.log(line) });
  const out = options.out ?? await Deno.makeTempDir({ prefix: "nilaza-judge-eval-" });
  await Deno.mkdir(out, { recursive: true });
  const texts = new Map(cases.map((item) => [item.id, item.text]));
  await Deno.writeTextFile(`${out}/judge-eval.md`, buildEvalMarkdown(result, texts, { set: options.set, questions: options.questions }));
  await Deno.writeTextFile(`${out}/judge-eval.json`, JSON.stringify({ model: JUDGE_MODEL, set: options.set, questions: options.questions, threshold: FLAG_THRESHOLD, ...result }, null, 2));
  const { summary } = result;
  console.log(`\nXong. AI bắt ${summary.violate.judgeFlagged}/${summary.violate.total} câu vi phạm, chặn nhầm ${summary.harmless.judgeFlagged}/${summary.harmless.total} câu vô hại, chưa chấm được ${summary.violate.judgeUnanswered + summary.harmless.judgeUnanswered}. Từ khóa bắt ${summary.violate.keywordFlagged}/${summary.violate.total}, chặn nhầm ${summary.harmless.keywordFlagged}/${summary.harmless.total}. Dùng ${usd(guard.spentMicro, 4)} / ${usd(guard.capMicro, 2)}. Kết quả ở: ${out}`);
}

if (import.meta.main) {
  main().catch((error) => { console.error(`Lỗi: ${error instanceof Error ? error.message : String(error)}`); Deno.exit(1); });
}
