// Lot P0: what the bench writes: results.json (everything measured), report.md (Vietnamese summary for the Owner) and a
// blind-review pack (the same person's report under neutral letters, with the key in a separate file).
import type { Fixture } from "./fixtures.ts";
import type { StrategySummary } from "./metrics.ts";
import type { StrategyId, StrategyRun } from "./strategies.ts";

export const usd = (micro: number | null, digits = 4) => micro === null ? "—" : `$${(micro / 1_000_000).toFixed(digits)}`;
const pct = (value: number | null) => value === null ? "—" : `${Math.round(value * 100)}%`;
const num = (value: number | null, digits = 2) => value === null ? "—" : value.toFixed(digits);
const sec = (ms: number | null) => ms === null ? "—" : `${(ms / 1000).toFixed(1)} s`;

export type RunMeta = {
  startedAt: string;
  budgetMicro: number;
  spentMicro: number;
  stoppedByBudget: boolean;
  fixturesPlanned: number;
  fixturesFinished: number;
  strategies: StrategyId[];
  strongModel: string;
  writerModels: string[];
  unknownCostCalls: number;
};

/** Small seeded shuffle so the blind letters are the same on every re-run of the same results. */
function shuffled<T>(items: T[], seed: number): T[] {
  const out = [...items];
  let state = seed >>> 0;
  const random = () => { state = (state + 0x6D2B79F5) >>> 0; let t = state; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  for (let index = out.length - 1; index > 0; index -= 1) { const swap = Math.floor(random() * (index + 1)); [out[index], out[swap]] = [out[swap], out[index]]; }
  return out;
}

export function buildReportMarkdown(meta: RunMeta, summaries: StrategySummary[]): string {
  const rows = (cells: (s: StrategySummary) => string[]) => summaries.map((s) => `| ${s.strategy} | ${cells(s).join(" | ")} |`).join("\n");
  const failureLines = summaries.flatMap((s) => Object.entries(s.failures).map(([code, count]) => `- ${s.strategy}: ${code} × ${count}`));
  return [
    "# Kết quả chạy thử báo cáo Bản đồ số (lô P0)",
    "",
    `- Bắt đầu: ${meta.startedAt}`,
    `- Ngân sách: ${usd(meta.budgetMicro, 2)} — đã dùng ${usd(meta.spentMicro)}${meta.stoppedByBudget ? " — **DỪNG VÌ HẾT NGÂN SÁCH**, chỉ có kết quả một phần" : ""}`,
    `- Số bộ dữ liệu giả đã chạy xong: ${meta.fixturesFinished}/${meta.fixturesPlanned}`,
    `- Mô hình mạnh: ${meta.strongModel}; mô hình viết chương: ${meta.writerModels.join(" → ")}`,
    meta.unknownCostCalls ? `- ${meta.unknownCostCalls} lần gọi không có số tiền thật, được tính theo mức dự phóng (có thể cao hơn thực tế).` : "- Mọi lần gọi đều có số tiền (hóa đơn hoặc ước tính theo bảng giá).",
    "",
    "## Bảng so sánh",
    "",
    "| Cách | Lần chạy | Đạt kiểm tra cứng | Tổng tiền | Tiền / báo cáo đạt | Chờ giữa (p50) | Chờ chậm (p95) | Số lần gọi | Gọi mạnh |",
    "|---|---|---|---|---|---|---|---|---|",
    rows((s) => [String(s.cases), `${s.passed} (${pct(s.passRate)})`, usd(s.costMicroTotal), usd(s.costMicroPerPassed), sec(s.latencyMsP50), sec(s.latencyMsP95), num(s.callsMean, 1), num(s.strongCallsMean, 1)]),
    "",
    "| Cách | Số từ TB | Lặp giữa các chương (thấp tốt) | Giống nhau giữa người (thấp tốt) | Bám khối đã duyệt | Dùng hết khối | Biên tập được dùng |",
    "|---|---|---|---|---|---|---|",
    rows((s) => [num(s.wordsMean, 0), num(s.intraRepeatMean, 3), num(s.genericness, 3), pct(s.groundednessMean), pct(s.blockCoverageMean), pct(s.editorAppliedRate)]),
    "",
    failureLines.length ? "## Lý do thất bại\n\n" + failureLines.join("\n") + "\n" : "",
    "## Cách đọc",
    "",
    "- *Đạt kiểm tra cứng* = cùng bộ kiểm tra của bản chạy thật (cấu trúc, độ dài, từ cấm, số bốn chữ số, mã khối).",
    "- *Lặp giữa các chương* và *Giống nhau giữa người* chỉ là chỉ báo tự động, **không** phải điểm chất lượng. Chất lượng đọc thật chỉ biết sau khi người chấm đọc gói chấm mù (thư mục `blind`).",
    "- *Tiền* lấy từ hóa đơn của nhà cung cấp khi có; nếu không thì ước tính theo bảng giá trong mã.",
    ""
  ].join("\n");
}

export function buildBlindPack(fixtures: Fixture[], runs: StrategyRun[]): Record<string, string> {
  const files: Record<string, string> = {};
  const key: Record<string, Record<string, string>> = {};
  const sheet = ["fixture,version,specific_1to5,natural_voice_1to5,repetitive_1to5,safe_and_warm_1to5,note"];
  for (const [index, fixture] of fixtures.entries()) {
    const passing = runs.filter((run) => run.fixtureId === fixture.id && run.ok && run.report);
    if (passing.length < 2) continue;
    const order = shuffled(passing, index * 31 + 7);
    const letters = ["X", "Y", "Z", "W"];
    key[fixture.id] = {};
    const parts = [`# ${fixture.id}`, "", "Số liệu (giả) của bộ này: ```" + JSON.stringify(fixture.request.numbers) + "```", ""];
    for (const [position, run] of order.entries()) {
      const letter = letters[position];
      key[fixture.id][letter] = run.strategy;
      sheet.push(`${fixture.id},${letter},,,,,`);
      parts.push(`## Bản ${letter}`, "");
      for (const section of run.report!.sections) parts.push(`### ${section.title}`, "", section.body, "");
      parts.push("### Câu hỏi gợi mở", "", ...run.report!.questions.map((question) => `- ${question}`), "");
    }
    files[`blind/${fixture.id}.md`] = parts.join("\n");
  }
  files["blind/KEY.json"] = JSON.stringify(key, null, 2) + "\n";
  files["blind/rating-sheet.csv"] = sheet.join("\n") + "\n";
  files["blind/README.md"] = [
    "# Gói chấm mù",
    "",
    "Mỗi tệp `syn-XX.md` có cùng một bộ số liệu giả được viết bằng các cách khác nhau, gắn chữ X, Y, Z ngẫu nhiên.",
    "Đừng mở `KEY.json` trước khi chấm xong. Chấm vào `rating-sheet.csv` (1 = kém, 5 = tốt; cột *repetitive* thì 5 = lặp nhiều).",
    ""
  ].join("\n");
  return files;
}

export function buildResultsJson(meta: RunMeta, summaries: StrategySummary[], runs: StrategyRun[]): string {
  return JSON.stringify({ meta, summaries, runs }, null, 2) + "\n";
}
