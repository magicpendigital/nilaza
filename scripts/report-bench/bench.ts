// Lot P0 bench: compares ways of writing the Numerology report on 20 SYNTHETIC requests under a hard spend cap.
//
//   dry run (default, no network, no key):
//     deno run --allow-read scripts/report-bench/bench.ts
//   real run (the Owner runs this in their own terminal, with their own key in the environment):
//     deno run --allow-read --allow-write --allow-env=OPENROUTER_API_KEY,ANTHROPIC_API_KEY --allow-net=openrouter.ai,api.anthropic.com \
//       scripts/report-bench/bench.ts --run --out <folder>
//
// The tool has no option to read a file or a name: its only input is the built-in synthetic fixtures.
import { BudgetExceeded, BudgetGuard, OWNER_APPROVED_BUDGET_USD, priceOf, usdToMicro } from "./budget.ts";
import { buildFixtures, type Fixture, type Language } from "./fixtures.ts";
import { BENCH_ENV_KEYS, createGenerate, parseModelRef, type Generate, type ModelRef } from "./generate.ts";
import { summarize } from "./metrics.ts";
import { buildBlindPack, buildReportMarkdown, buildResultsJson, usd, type RunMeta } from "./output.ts";
import {
  STRATEGY_IDS, describeStrategy, productionSteps, runStrategy, worstCaseMicro, type Context, type StrategyId, type StrategyRun
} from "./strategies.ts";

export const DEFAULT_STRONG = "anthropic:claude-sonnet-5-5";

export type Options = {
  run: boolean;
  budgetUsd: number;
  cases: number;
  strategies: StrategyId[];
  strong: ModelRef;
  writers: ModelRef[];
  out?: string;
  language: Language;
};

export function parseArgs(argv: string[]): Options {
  const options: Options = {
    run: false, budgetUsd: OWNER_APPROVED_BUDGET_USD, cases: 20, strategies: [...STRATEGY_IDS],
    strong: parseModelRef(DEFAULT_STRONG), writers: productionSteps(), language: "vi"
  };
  const known = new Set(["--run", "--dry-run", "--budget-usd", "--cases", "--strategies", "--strong", "--writers", "--out", "--language"]);
  for (let index = 0; index < argv.length; index += 1) {
    const flag = argv[index];
    if (!known.has(flag)) throw new Error(`unknown option ${flag}`);
    if (flag === "--run") { options.run = true; continue; }
    if (flag === "--dry-run") { options.run = false; continue; }
    const value = argv[index + 1];
    if (value === undefined || value.startsWith("--")) throw new Error(`${flag} needs a value`);
    index += 1;
    if (flag === "--budget-usd") options.budgetUsd = Number(value);
    else if (flag === "--cases") options.cases = Number(value);
    else if (flag === "--strategies") {
      const wanted = value.split(",");
      if (!wanted.length || wanted.some((id) => !(STRATEGY_IDS as readonly string[]).includes(id))) throw new Error(`strategies must be some of ${STRATEGY_IDS.join(", ")}`);
      options.strategies = wanted as StrategyId[];
    }
    else if (flag === "--strong") options.strong = parseModelRef(value);
    else if (flag === "--writers") options.writers = value.split(",").map(parseModelRef);
    else if (flag === "--out") options.out = value;
    else if (flag === "--language") {
      if (value !== "vi" && value !== "en") throw new Error("language must be vi or en");
      options.language = value;
    }
  }
  usdToMicro(options.budgetUsd); // refuses non-numbers and anything above the approved cap
  if (!Number.isInteger(options.cases) || options.cases < 1 || options.cases > 20) throw new Error("cases must be an integer from 1 to 20");
  if (options.writers.length < 1 || options.writers.length > 2) throw new Error("writers must list one or two models");
  return options;
}

export function neededKeys(options: Options, strategies = options.strategies): string[] {
  const refs: ModelRef[] = [];
  if (strategies.includes("v1_cheap")) refs.push(...productionSteps());
  if (strategies.includes("A_strong")) refs.push(options.strong);
  if (strategies.includes("C_pipeline")) refs.push(options.strong, ...options.writers);
  return [...new Set(refs.map((ref) => ref.provider === "anthropic" ? "ANTHROPIC_API_KEY" : "OPENROUTER_API_KEY"))];
}

export type BenchResult = { runs: StrategyRun[]; stoppedByBudget: boolean; fixturesFinished: number };

/**
 * Fixture by fixture, every strategy on the same fixture, so a run that stops early still compares like with like.
 * A fixture is started only when the money left covers the worst case of all its strategies.
 */
export async function runBench(input: {
  fixtures: Fixture[]; strategies: StrategyId[]; ctx: Context; guard: BudgetGuard; log?: (line: string) => void;
}): Promise<BenchResult> {
  const { fixtures, strategies, ctx, guard } = input;
  const log = input.log ?? (() => undefined);
  const runs: StrategyRun[] = [];
  let finished = 0;
  for (const fixture of fixtures) {
    const worst = strategies.reduce((sum, strategy) => sum + worstCaseMicro(strategy, fixture, ctx), 0);
    if (guard.remainingMicro < worst) {
      log(`${fixture.id}: dừng — còn ${usd(guard.remainingMicro)}, bộ này cần dự phòng ${usd(worst)}`);
      return { runs, stoppedByBudget: true, fixturesFinished: finished };
    }
    const batch: StrategyRun[] = [];
    try {
      for (const strategy of strategies) batch.push(await runStrategy(strategy, fixture, ctx));
    } catch (error) {
      if (!(error instanceof BudgetExceeded)) throw error;
      // Keep what finished before the refusal: those runs were paid for.
      runs.push(...batch);
      log(`${fixture.id}: dừng giữa chừng vì hết ngân sách`);
      return { runs, stoppedByBudget: true, fixturesFinished: finished };
    }
    runs.push(...batch);
    finished += 1;
    log(`${fixture.id}: ${batch.map((run) => `${run.strategy} ${run.ok ? "đạt" : "hỏng"} ${usd(run.costMicro)}`).join(" | ")} — đã dùng ${usd(guard.spentMicro)}`);
  }
  return { runs, stoppedByBudget: false, fixturesFinished: finished };
}

export function dryRunText(options: Options, fixtures: Fixture[]): string {
  const ctx: Context = { generate: (() => { throw new Error("no network in a dry run"); }) as Generate, models: { strong: options.strong, writers: options.writers } };
  const capMicro = usdToMicro(options.budgetUsd);
  const lines = [
    "CHẠY THỬ KHÔNG TỐN TIỀN (dry run): chưa gọi mô hình nào, chưa cần khóa.",
    `Dữ liệu: ${fixtures.length} bộ số liệu GIẢ (tên không có, ngày sinh không có). Ngôn ngữ: ${options.language}.`,
    `Ngân sách tối đa: ${usd(capMicro, 2)} (đã được Owner duyệt: ${OWNER_APPROVED_BUDGET_USD} USD).`,
    `Mô hình mạnh: ${options.strong.provider}:${options.strong.model} (${priceOf(options.strong.provider, options.strong.model).listed ? "có trong bảng giá" : "KHÔNG có trong bảng giá — dự phóng theo giá cao 3/15 USD mỗi triệu token"})`,
    `Mô hình viết chương: ${options.writers.map((ref) => `${ref.provider}:${ref.model}`).join(" → ")}`,
    "",
    "Dự phòng xấu nhất cho MỖI bộ dữ liệu (mọi lần gọi dùng hết giới hạn đầu ra):"
  ];
  let perFixture = 0;
  for (const strategy of options.strategies) {
    const worst = worstCaseMicro(strategy, fixtures[0], ctx);
    perFixture += worst;
    lines.push(`- ${strategy}: ${usd(worst)} — ${describeStrategy(strategy)}`);
  }
  const worstAll = fixtures.reduce((sum, fixture) => sum + options.strategies.reduce((inner, strategy) => inner + worstCaseMicro(strategy, fixture, ctx), 0), 0);
  lines.push(
    "",
    `Dự phòng xấu nhất cho cả ${fixtures.length} bộ: ${usd(worstAll)}${worstAll > capMicro ? " — LỚN HƠN ngân sách" : ""}.`,
    "Đây là mức tối đa trên giấy; tiền thật thường thấp hơn nhiều vì câu trả lời ngắn hơn giới hạn.",
    `Công cụ không bao giờ bắt đầu một bộ nếu tiền còn lại không đủ dự phòng của bộ đó, và dừng ngay khi chạm ${usd(capMicro, 2)}.`,
    `Số bộ chắc chắn chạy hết trong ngân sách nếu mọi thứ xấu nhất: ${Math.max(0, Math.floor(capMicro / Math.max(1, perFixture)))}.`,
    `Khóa cần có khi chạy thật: ${neededKeys(options).join(", ") || "không"}. Công cụ chỉ đọc đúng các biến này (${BENCH_ENV_KEYS.join(", ")}), không bao giờ in giá trị.`
  );
  return lines.join("\n");
}

/** Writes the output files under `out` (folders created as needed); names are fixed by the bench, never user input. */
export async function writeFiles(out: string, files: Record<string, string>) {
  for (const [name, content] of Object.entries(files)) {
    const path = `${out}/${name}`;
    await Deno.mkdir(path.slice(0, path.lastIndexOf("/")), { recursive: true });
    await Deno.writeTextFile(path, content);
  }
}

async function main() {
  const options = parseArgs(Deno.args);
  const fixtures = buildFixtures(options.cases, options.language);
  if (!options.run) { console.log(dryRunText(options, fixtures)); return; }

  const missing = neededKeys(options).filter((key) => !Deno.env.get(key));
  if (missing.length) { console.error(`Thiếu biến môi trường: ${missing.join(", ")}. Đặt trong cửa sổ terminal của bạn rồi chạy lại (không gửi khóa cho ai).`); Deno.exit(2); }

  const guard = new BudgetGuard(usdToMicro(options.budgetUsd));
  const ctx: Context = { generate: createGenerate(guard), models: { strong: options.strong, writers: options.writers } };
  const startedAt = new Date().toISOString();
  console.log(dryRunText(options, fixtures), "\n\nBẮT ĐẦU CHẠY THẬT...\n");
  const result = await runBench({ fixtures, strategies: options.strategies, ctx, guard, log: (line) => console.log(line) });

  const summaries = options.strategies.map((strategy) => summarize(strategy, result.runs.filter((run) => run.strategy === strategy), fixtures));
  const meta: RunMeta = {
    startedAt, budgetMicro: guard.capMicro, spentMicro: guard.spentMicro, stoppedByBudget: result.stoppedByBudget,
    fixturesPlanned: fixtures.length, fixturesFinished: result.fixturesFinished, strategies: options.strategies,
    strongModel: `${options.strong.provider}:${options.strong.model}`, writerModels: options.writers.map((ref) => `${ref.provider}:${ref.model}`),
    unknownCostCalls: guard.unknownCostCalls
  };
  const out = options.out ?? await Deno.makeTempDir({ prefix: "nilaza-report-bench-" });
  const files: Record<string, string> = {
    "results.json": buildResultsJson(meta, summaries, result.runs),
    "report.md": buildReportMarkdown(meta, summaries),
    ...buildBlindPack(fixtures, result.runs)
  };
  await writeFiles(out, files);
  console.log(`\nXong. Đã dùng ${usd(guard.spentMicro)} / ${usd(guard.capMicro, 2)}. Kết quả ở: ${out}`);
}

if (import.meta.main) {
  main().catch((error) => { console.error(`Lỗi: ${error instanceof Error ? error.message : String(error)}`); Deno.exit(1); });
}
