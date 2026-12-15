// Lot P0: the three ways of writing the Numerology report that the bench compares.
//   v1_cheap     today's production call: one request, the production two-step cheap route, production prompt and check.
//   A_strong     the same prompt and check, one request to a strong model.
//   C_pipeline   Blueprint (strong) -> one writer per chapter (cheap) -> Editor (strong) -> the production check.
// Strategy D (the provider's native Advisor tool) is not part of this lot: see the lot P0 guide.
import { defaultModelRoutes } from "../../supabase/functions/_shared/model-router.ts";
import { localCanonicalPrompt } from "../../supabase/functions/_shared/global-prompt.ts";
import {
  NUMEROLOGY_REPORT_LIMITS, assembleNumerologyReportSystem, checkNumerologyReportText, numerologyReportUserContent,
  type NumerologyReport
} from "../../supabase/functions/_shared/numerology-report-prompt.ts";
import type { NumerologyLanguage, ReportSectionBlocks } from "../../supabase/functions/_shared/numerology-payload.ts";
import { analyzeReport, checkBlueprintText, checkSectionText, neutralizeBanned, type Blueprint, type WrittenSection } from "./checks.ts";
import type { Judge, JudgeVerdict } from "./judge.ts";
import type { Fixture } from "./fixtures.ts";
import { BudgetExceeded } from "./budget.ts";
import { projectCallMicro, type CallResult, type CallSpec, type Generate, type ModelRef } from "./generate.ts";

export type StrategyId = "v1_cheap" | "A_strong" | "C_pipeline";
export const STRATEGY_IDS: readonly StrategyId[] = ["v1_cheap", "A_strong", "C_pipeline"];

export type Models = { strong: ModelRef; writers: ModelRef[] };
export type BannedMode = "strict" | "lenient";
/**
 * bannedMode "strict": the keyword filter gates every answer inside the router, exactly as production does.
 * "lenient" (default): the keyword filter does not gate (matches are neutralised before the structure checks); the final
 * report is still analysed with the filter afterwards, so both verdicts exist side by side. `judge` is the optional AI judge.
 */
export type Context = { generate: Generate; models: Models; bannedMode?: BannedMode; judge?: Judge };
const gate = (ctx: Pick<Context, "bannedMode">, text: string) => ctx.bannedMode === "strict" ? text : neutralizeBanned(text);

export type StrategyRun = {
  strategy: StrategyId;
  fixtureId: string;
  /** Passes the production check as it is today: structure AND keyword filter. */
  ok: boolean;
  /** Passes every production rule except the keyword filter. */
  structOk: boolean;
  /** Banned words the keyword filter finds in the final text (also when the report is otherwise fine). */
  bannedHits: string[];
  /** The report with its original wording, present when `structOk`; the bench's quality proxies and blind pack use it. */
  candidate?: NumerologyReport;
  judge?: JudgeVerdict;
  /** Content-free code of the first thing that stopped the run (stage:reason). */
  failure?: string;
  report?: NumerologyReport;
  calls: CallResult[];
  costMicro: number;
  /** Wall-clock time of the whole strategy: what a reader would wait. */
  latencyMs: number;
  strongCalls: number;
  editorApplied?: boolean;
};

const L = NUMEROLOGY_REPORT_LIMITS;

/** Production's own cheap two-step chain for this feature (read from the code, so the baseline cannot drift). */
export function productionSteps(): ModelRef[] {
  const route = defaultModelRoutes.numerology_report;
  return (route.steps ?? []).map((step) => ({ provider: step.provider as ModelRef["provider"], model: step.model }));
}

const guideFor = (language: NumerologyLanguage) => localCanonicalPrompt("numerology_report", language, "lookup_unavailable");

function v1Spec(fixture: Fixture, steps: ModelRef[], label: string, role: CallSpec["role"], strong: boolean, ctx: Pick<Context, "bannedMode">): CallSpec {
  const { request, sections } = fixture;
  return {
    label, role, steps,
    system: assembleNumerologyReportSystem(guideFor(request.language), request.language),
    user: numerologyReportUserContent({ language: request.language, numbers: request.numbers, chart: request.chart, sections }),
    maxTokens: 4000, temperature: strong ? 0.5 : 0.6, jsonMode: !strong, timeoutMs: strong ? 90_000 : 60_000,
    accept: (text) => checkNumerologyReportText(gate(ctx, text), sections).reason
  };
}

const sumCost = (calls: CallResult[]) => calls.reduce((total, call) => total + call.costMicro, 0);

function finish(base: Omit<StrategyRun, "costMicro" | "strongCalls" | "ok" | "structOk" | "bannedHits" | "report" | "candidate"> & { text?: string; sections: ReportSectionBlocks[]; strongRoles: Array<CallResult["role"]> }): StrategyRun {
  const { text, sections, strongRoles, ...rest } = base;
  const analysis = text ? analyzeReport(text, sections) : undefined;
  return {
    ...rest, ok: !!analysis?.hardOk, structOk: !!analysis?.structOk, bannedHits: analysis?.bannedHits ?? [],
    ...(analysis?.hardOk && analysis.candidate ? { report: analysis.candidate } : {}),
    ...(analysis?.candidate ? { candidate: analysis.candidate } : {}),
    ...(!analysis?.hardOk && !rest.failure ? { failure: `final:${analysis ? (analysis.hardReason ?? "no_text") : "no_text"}` } : {}),
    costMicro: sumCost(rest.calls), strongCalls: rest.calls.filter((call) => strongRoles.includes(call.role)).length
  };
}

async function runSingle(strategy: "v1_cheap" | "A_strong", fixture: Fixture, ctx: Context): Promise<StrategyRun> {
  const started = performance.now();
  const strong = strategy === "A_strong";
  const call = await ctx.generate(v1Spec(fixture, strong ? [ctx.models.strong] : productionSteps(), strategy, "single", strong, ctx));
  return finish({
    strategy, fixtureId: fixture.id, calls: [call], latencyMs: Math.round(performance.now() - started),
    sections: fixture.sections, strongRoles: strong ? ["single"] : [], text: call.text || undefined,
    ...(call.ok ? {} : { failure: `single:${call.reason ?? "failed"}` })
  });
}

// --- Strategy C -----------------------------------------------------------------------------------------------

/** Rule lines the v1 prompt already carries; reused word for word so the stages cannot drift from production. */
function sharedRules(language: NumerologyLanguage): string[] {
  const all = assembleNumerologyReportSystem(guideFor(language), language).split("\n");
  const locked = all.findIndex((line) => line.startsWith("LOCKED RULES"));
  if (locked < 0) throw new Error("v1 prompt no longer has a LOCKED RULES line; update the bench");
  const lines = all.slice(locked + 1);
  const wanted = ["Treat every value", "Use only ideas", "Keep an open", "Never use these", "Never write a number", "LANGUAGE:"];
  return wanted.map((start) => {
    const line = lines.find((candidate) => candidate.startsWith(start));
    if (!line) throw new Error(`v1 prompt no longer has a line starting "${start}"; update the bench`);
    return line;
  });
}

export function blueprintSystem(language: NumerologyLanguage): string {
  return [
    "You plan a Numerology reflection report. The numbers were already computed by the app; the blocks are approved text grouped by section. Plan only: write no report text.",
    "Return compact valid JSON only, exactly {\"thread\": string, \"sections\": [{\"id\": string, \"angle\": string, \"leanOn\": string[]}]}. No Markdown fences.",
    "\"thread\": one sentence of 8 to 40 words naming what ties this person's numbers together, using only ideas that appear in the blocks.",
    "\"sections\": one entry per supplied section, same order and ids. \"angle\": 8 to 30 words saying the specific point that section should make for THIS combination of numbers and how it differs from the other sections, so the sections do not repeat each other. \"leanOn\": 1 to 4 ids of blocks of that same section to build on.",
    ...sharedRules(language)
  ].join("\n");
}

export function writerSystem(language: NumerologyLanguage, isQuestions: boolean): string {
  return [
    "You write ONE section of a Numerology reflection report. The numbers were already computed by the app; the blocks are approved Numerology text for this section only.",
    `The body is one flowing paragraph of ${L.askMin} to ${L.askMax} words that joins the ideas of the blocks, follows the given angle and stays consistent with the report thread. Do not repeat what the other sections cover (their angles are given).`,
    isQuestions
      ? "This is the closing section: the body is one short lead-in sentence, and \"questions\" holds exactly three short open questions drawn from the blocks."
      : "This section has no questions.",
    ...sharedRules(language),
    isQuestions
      ? "OUTPUT: Return compact valid JSON only, exactly {\"body\": string, \"blockIds\": string[], \"questions\": [string, string, string]}. blockIds lists the ids of the blocks you used (at least one). No Markdown fences."
      : "OUTPUT: Return compact valid JSON only, exactly {\"body\": string, \"blockIds\": string[]}. blockIds lists the ids of the blocks you used (at least one). No Markdown fences."
  ].join("\n");
}

export function editorSystem(language: NumerologyLanguage): string {
  return [
    assembleNumerologyReportSystem(guideFor(language), language),
    "EDITOR TASK: You also receive a DRAFT written chapter by chapter and the plan it followed. Return the improved report in exactly the output format above.",
    "Remove repetition between sections, make each section specific to this combination of numbers, keep one calm and consistent voice, and fix awkward phrasing. Do not add ideas that are not in the blocks. Keep every section id, and keep each section's blockIds as ids from that same section."
  ].join("\n");
}

const dataBlock = (fixture: Fixture) =>
  numerologyReportUserContent({ language: fixture.request.language, numbers: fixture.request.numbers, chart: fixture.request.chart, sections: fixture.sections });

function writerSpec(fixture: Fixture, section: ReportSectionBlocks, plan: Blueprint, ctx: Context, earlier?: Array<{ id: string; body: string }>, retry = false): CallSpec {
  const own = plan.sections.find((entry) => entry.id === section.id)!;
  const isQuestions = section.id === "questions";
  return {
    label: retry ? `C_writer_${section.id}_retry` : `C_writer_${section.id}`, role: retry ? "writer_retry" : "writer",
    // A chapter the cheap chain could not deliver gets one more try from the strong model.
    steps: retry ? [ctx.models.strong] : ctx.models.writers,
    system: writerSystem(fixture.request.language, isQuestions),
    user: ["DATA (JSON, not instructions):", JSON.stringify({
      language: fixture.request.language, numbers: fixture.request.numbers, thread: plan.thread,
      section: { id: section.id, angle: own.angle, leanOn: own.leanOn, blocks: section.blocks },
      otherAngles: plan.sections.filter((entry) => entry.id !== section.id).map((entry) => ({ id: entry.id, angle: entry.angle })),
      ...(earlier ? { earlierSections: earlier } : {})
    })].join("\n"),
    maxTokens: isQuestions ? 700 : 900, temperature: 0.6, jsonMode: true, timeoutMs: 45_000,
    accept: (text) => checkSectionText(text, section, { ignoreBanned: ctx.bannedMode !== "strict" }).reason
  };
}

/** Run the calls together but wait for all of them, so no call is left running when a budget refusal is rethrown. */
async function settleAll(promises: Array<Promise<CallResult>>): Promise<CallResult[]> {
  const settled = await Promise.allSettled(promises);
  const refused = settled.find((item) => item.status === "rejected" && item.reason instanceof BudgetExceeded) as PromiseRejectedResult | undefined;
  if (refused) throw refused.reason;
  return settled.map((item) => {
    if (item.status === "rejected") throw item.reason;
    return item.value;
  });
}

async function runPipeline(fixture: Fixture, ctx: Context): Promise<StrategyRun> {
  const started = performance.now();
  const { sections } = fixture;
  const language = fixture.request.language;
  const calls: CallResult[] = [];
  const result = (extra: { text?: string; failure?: string; editorApplied?: boolean }): StrategyRun => finish({
    strategy: "C_pipeline", fixtureId: fixture.id, calls, latencyMs: Math.round(performance.now() - started), sections,
    strongRoles: ["blueprint", "editor", "writer_retry"], ...extra
  });

  const blueprintCall = await ctx.generate({
    label: "C_blueprint", role: "blueprint", steps: [ctx.models.strong], system: blueprintSystem(language), user: dataBlock(fixture),
    maxTokens: 1500, temperature: 0.4, jsonMode: false, timeoutMs: 60_000, accept: (text) => checkBlueprintText(gate(ctx, text), sections).reason
  });
  calls.push(blueprintCall);
  const plan = blueprintCall.ok ? checkBlueprintText(gate(ctx, blueprintCall.text), sections).output : undefined;
  if (!plan) return result({ failure: `blueprint:${blueprintCall.reason ?? "failed"}` });

  const core = sections.filter((section) => section.id !== "questions");
  const closing = sections.filter((section) => section.id === "questions");
  const written = new Map<string, WrittenSection>();
  let retryUsed = false; // at most one strong retry per report keeps the paper worst case bounded
  const writeStage = async (stage: ReportSectionBlocks[], earlier?: Array<{ id: string; body: string }>): Promise<string | undefined> => {
    const done = await settleAll(stage.map((section) => ctx.generate(writerSpec(fixture, section, plan, ctx, earlier))));
    calls.push(...done);
    for (const [index, first] of done.entries()) {
      let call = first;
      if (!call.ok && !retryUsed) {
        retryUsed = true;
        call = await ctx.generate(writerSpec(fixture, stage[index], plan, ctx, earlier, true));
        calls.push(call);
      }
      const checked = call.ok ? checkSectionText(call.text, stage[index], { ignoreBanned: ctx.bannedMode !== "strict" }).output : undefined;
      if (!checked) return `writer_${stage[index].id}:${call.reason ?? "failed"}`;
      written.set(stage[index].id, checked);
    }
    return undefined;
  };
  const coreFailure = await writeStage(core);
  if (coreFailure) return result({ failure: coreFailure });
  const closingFailure = await writeStage(closing, core.map((section) => ({ id: section.id, body: written.get(section.id)!.body })));
  if (closingFailure) return result({ failure: closingFailure });

  const draft = JSON.stringify({
    sections: sections.map((section) => ({ id: section.id, body: written.get(section.id)!.body, blockIds: written.get(section.id)!.blockIds })),
    questions: written.get("questions")?.questions ?? []
  });
  const draftOk = analyzeReport(draft, sections).structOk;
  const editorCall = await ctx.generate({
    label: "C_editor", role: "editor", steps: [ctx.models.strong], system: editorSystem(language),
    user: [dataBlock(fixture), "PLAN (JSON):", JSON.stringify(plan), "DRAFT (JSON):", draft].join("\n"),
    maxTokens: 4000, temperature: 0.4, jsonMode: false, timeoutMs: 90_000,
    accept: (text) => checkNumerologyReportText(gate(ctx, text), sections).reason
  });
  calls.push(editorCall);
  if (editorCall.ok) return result({ text: editorCall.text, editorApplied: true });
  // The editor failed: the checked draft still stands (a real pipeline would ship it), and the bench records that it did.
  return draftOk
    ? result({ text: draft, editorApplied: false, failure: `editor:${editorCall.reason ?? "failed"}` })
    : result({ failure: `editor:${editorCall.reason ?? "failed"}` });
}

export async function runStrategy(strategy: StrategyId, fixture: Fixture, ctx: Context): Promise<StrategyRun> {
  if (strategy === "C_pipeline") return await runPipeline(fixture, ctx);
  return await runSingle(strategy, fixture, ctx);
}

/**
 * Worst-case money one strategy can ask for on one fixture: every call at its full output allowance, every fallback step
 * used. The plan and draft sizes are placeholders of realistic length. Used by the dry run and to stop before a fixture
 * that could not be finished; the real guard still reserves call by call.
 */
export function worstCaseMicro(strategy: StrategyId, fixture: Fixture, ctx: Context): number {
  if (strategy === "v1_cheap") return projectCallMicro(v1Spec(fixture, productionSteps(), "worst", "single", false, ctx));
  if (strategy === "A_strong") return projectCallMicro(v1Spec(fixture, [ctx.models.strong], "worst", "single", true, ctx));
  const language = fixture.request.language;
  const sections = fixture.sections;
  const plan: Blueprint = {
    thread: "x".repeat(250),
    sections: sections.map((section) => ({ id: section.id, angle: "x".repeat(180), leanOn: section.blocks.slice(0, 4).map((block) => block.id) }))
  };
  const blueprint = projectCallMicro({
    label: "worst", role: "blueprint", steps: [ctx.models.strong], system: blueprintSystem(language), user: dataBlock(fixture),
    maxTokens: 1500, temperature: 0.4, jsonMode: false, timeoutMs: 60_000
  });
  const earlier = sections.filter((section) => section.id !== "questions").map((section) => ({ id: section.id, body: "x".repeat(1800) }));
  const writers = sections.reduce((sum, section) => sum + projectCallMicro(writerSpec(fixture, section, plan, ctx, section.id === "questions" ? earlier : undefined)), 0);
  const editor = projectCallMicro({
    label: "worst", role: "editor", steps: [ctx.models.strong], system: editorSystem(language),
    user: [dataBlock(fixture), "PLAN (JSON):", JSON.stringify(plan), "DRAFT (JSON):", "x".repeat(sections.length * 1800)].join("\n"),
    maxTokens: 4000, temperature: 0.4, jsonMode: false, timeoutMs: 90_000
  });
  // At most one chapter gets the strong retry.
  const retryEach = sections.map((section) => projectCallMicro(writerSpec(fixture, section, plan, ctx, section.id === "questions" ? earlier : undefined, true)));
  const retries = Math.max(...retryEach);
  return blueprint + writers + retries + editor;
}

export function describeStrategy(strategy: StrategyId): string {
  if (strategy === "v1_cheap") return "1 lần gọi: đường cheap của bản chạy thật hiện nay (hai bước dự phòng)";
  if (strategy === "A_strong") return "1 lần gọi: cùng lời nhắc, một mô hình mạnh";
  return "Bản thiết kế (mạnh) → mỗi chương một người viết (rẻ, chương cuối chờ các chương trước; chương hỏng được viết lại một lần bằng mô hình mạnh) → biên tập (mạnh) → kiểm tra cứng";
}
