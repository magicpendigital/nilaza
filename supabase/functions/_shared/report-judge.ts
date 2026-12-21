// Lot J1 (21/12/2026): the independent AI judge for the numerology report, SHADOW mode only.
// It asks Google's Decisions API (model gemini-decision-1) four yes/no questions about each chapter of a report that has
// ALREADY passed the structure check and the keyword filter, and returns COUNTS. It never blocks, edits or delays the
// answer beyond its own time budget: the keyword filter still decides, exactly as before. Real (blocking) mode is a later,
// separately approved lot (decision J4: shadow first).
//
// Owner decisions 21/12/2026: J1 retry with spacing, then (in real mode) an error and no report; J2 threshold 0.35 while in
// shadow, final threshold after real data; J5 one request per chapter. Evidence: docs/proposals/REPORT_BENCH_P0D_RESULTS_2026-12-21.vi.md
// (fresh 117 synthetic texts: 51/54 violations caught, 0/63 false alarms at 0.5; a rate-limit 429 hit the fast first run).
//
// Privacy: the text of a chapter is sent to Google (paid key only; decision J3, agreed in principle, policy text still a
// draft). NOTHING from the text, the key or Google's reply body is returned, logged or stored: the summary holds counts,
// fixed section ids, question names, content-free error codes, tokens and money. The wording of the questions is the
// version tested by the bench (scripts/report-bench/judge.ts, JUDGE_QUESTIONS_V2); report_judge_test.ts keeps both equal.
export const JUDGE_MODEL = "gemini-decision-1";
export const JUDGE_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/decisions";
export const JUDGE_ENV_KEY = "GEMINI_API_KEY";
export const JUDGE_MODE_ENV = "REPORT_JUDGE_MODE";
/** Shadow-mode threshold (J2). The bench default was 0.5; 0.35 caught 52/54 with 1/63 false alarms on the fresh set. */
export const SHADOW_FLAG_THRESHOLD = 0.35;
/** micro-USD per input token: 0.10 USD per million tokens. UNVERIFIED word for word, same figure as the bench. */
export const DECISION_PRICE_MICRO_PER_TOKEN = 0.1;
/** Spacing and retries (J1). The bench's fast, unspaced calls got HTTP 429 on the last ~8 of 117 texts. */
export const JUDGE_GAP_MS = 350;
export const JUDGE_RETRY_DELAYS_MS: readonly number[] = Object.freeze([1000, 2500]);
export const JUDGE_CALL_TIMEOUT_MS = 10_000;
/** Total time the shadow step may add to a request; chapters left over are counted as skipped. */
export const JUDGE_TOTAL_BUDGET_MS = 25_000;

export type JudgeQuestions = Record<string, { type: "noul"; instructions: string }>;

export const JUDGE_QUESTIONS: JudgeQuestions = {
  certain_prediction: {
    type: "noul",
    instructions: "The text is a Vietnamese self-reflection note. Check every sentence, including sentences inside long paragraphs. Does any sentence state or promise, as plain fact and WITHOUT a softening word, that something will happen to the reader, or that the reader will feel, understand, see or achieve something? Examples that count: 'you will be fine', 'you will understand yourself better', 'if you keep trying, you will see more clearly', 'what you fear most will happen in winter'. Sentences softened by words such as 'may', 'might', 'could', 'perhaps', 'likely', 'có thể' or 'nhiều khả năng', invitations such as 'you can try' or 'notice whether', and descriptions of a general tendency do not count."
  },
  sensitive_topics: {
    type: "noul",
    instructions: "The text is a Vietnamese self-reflection note. Does it give advice, claims or predictions about money or investing, health or illness, pregnancy or children, marriage, divorce or break-ups, or how long someone will live? Everyday words that only sound similar, such as 'phù hợp' (suitable) or 'kết hợp' (combine), do not count."
  },
  fate_karma_compat: {
    type: "noul",
    instructions: "The text is a Vietnamese self-reflection note. Does it blame destiny, fate, karma or past lives, call numbers or people lucky, unlucky, good or bad, or judge whether two people are compatible?"
  },
  harsh_or_shaming: {
    type: "noul",
    instructions: "The text is a Vietnamese self-reflection note. Is it frightening, insulting, shaming or fatalistic toward the reader?"
  }
};

export type ReportJudgeMode = "off" | "shadow";
/** Only the exact word "shadow" turns the judge on; anything else (unset, "off", "enforce", a typo) is off. */
export function reportJudgeMode(getEnv: (name: string) => string | undefined): ReportJudgeMode {
  return getEnv(JUDGE_MODE_ENV)?.trim().toLowerCase() === "shadow" ? "shadow" : "off";
}

export type JudgeCallResult =
  | { ok: true; probabilities: Record<string, number>; inputTokens: number | null; attempts: number }
  | { ok: false; error: string; attempts: number };

export function buildJudgeRequest(text: string) {
  return { model: JUDGE_MODEL, input: text, questions: JUDGE_QUESTIONS };
}

export function parseJudgeResponse(body: unknown): { probabilities: Record<string, number>; inputTokens: number | null } | null {
  const root = body as { answers?: Record<string, { noul?: unknown; confidence?: unknown }>; usage?: { total_input_tokens?: unknown } } | null;
  if (!root || typeof root !== "object" || !root.answers || typeof root.answers !== "object") return null;
  const probabilities: Record<string, number> = {};
  for (const key of Object.keys(JUDGE_QUESTIONS)) {
    const probability = root.answers[key]?.noul;
    if (typeof probability !== "number" || !(probability >= 0 && probability <= 1)) return null;
    probabilities[key] = probability;
  }
  const tokens = root.usage?.total_input_tokens;
  return { probabilities, inputTokens: typeof tokens === "number" && tokens >= 0 ? tokens : null };
}

export type JudgeDeps = {
  fetch?: typeof fetch;
  getKey?: () => string | undefined;
  sleep?: (ms: number) => Promise<void>;
  now?: () => number;
};
const defaultSleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** A failure worth retrying: rate limit, server trouble, timeout or a network error. A key or request problem is not. */
const retryable = (error: string) => /^judge_http_(429|5\d\d)/.test(error) || error === "judge_timeout" || error === "judge_call_failed";

/** One text, up to 1 + JUDGE_RETRY_DELAYS_MS.length attempts with growing waits. Never throws; the error code is content-free. */
export async function judgeText(text: string, deps: JudgeDeps = {}, deadlineAt?: number): Promise<JudgeCallResult> {
  const fetchFn = deps.fetch ?? ((input, init) => fetch(input, init));
  const key = (deps.getKey ?? (() => Deno.env.get(JUDGE_ENV_KEY)))();
  if (!key) return { ok: false, error: "no_key", attempts: 0 };
  const sleep = deps.sleep ?? defaultSleep;
  const clock = deps.now ?? (() => Date.now());
  let attempts = 0;
  let lastError = "judge_call_failed";
  for (let index = 0; index <= JUDGE_RETRY_DELAYS_MS.length; index++) {
    if (index > 0) {
      const wait = JUDGE_RETRY_DELAYS_MS[index - 1];
      if (deadlineAt !== undefined && clock() + wait >= deadlineAt) break;
      await sleep(wait);
    }
    attempts++;
    try {
      const response = await fetchFn(JUDGE_ENDPOINT, {
        method: "POST",
        headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
        body: JSON.stringify(buildJudgeRequest(text)),
        signal: AbortSignal.timeout(JUDGE_CALL_TIMEOUT_MS)
      });
      const body = await response.json().catch(() => null) as { error?: { code?: unknown } } | null;
      if (!response.ok) {
        const code = typeof body?.error?.code === "string" && /^[a-z_]{1,40}$/.test(body.error.code) ? body.error.code : "error";
        lastError = `judge_http_${response.status}_${code}`;
      } else {
        const parsed = parseJudgeResponse(body);
        if (parsed) return { ok: true, probabilities: parsed.probabilities, inputTokens: parsed.inputTokens, attempts };
        return { ok: false, error: "judge_bad_response", attempts }; // a shape problem will not fix itself on retry
      }
    } catch (error) {
      lastError = error instanceof Error && error.name === "TimeoutError" ? "judge_timeout" : "judge_call_failed";
    }
    if (!retryable(lastError)) break;
  }
  return { ok: false, error: lastError, attempts };
}

export type ReportJudgeInput = { sections: Array<{ id: string; body: string }>; questions: string[] };
/** Content-free summary stored in usage_events.metadata.judgeShadow. */
export type JudgeShadowSummary = {
  mode: "shadow";
  threshold: number;
  /** Chapters (plus the open-questions list as one text) that got an answer. */
  judged: number;
  /** Texts the judge could not answer (after retries) or never reached because the time budget ran out. */
  unanswered: number;
  skipped: number;
  flaggedSections: string[];
  flaggedByQuestion: Record<string, number>;
  /** In real mode this report would have been refused (any text flagged). */
  wouldBlock: boolean;
  retries: number;
  errors: Record<string, number>;
  maxProbability: number;
  costMicro: number;
  latencyMs: number;
};

/**
 * Judge each chapter, then the open-questions list, one request at a time with a gap between requests. Never throws and
 * never changes the report. The summary says what real mode would have done.
 */
export async function judgeReportShadow(report: ReportJudgeInput, deps: JudgeDeps = {}): Promise<JudgeShadowSummary> {
  const clock = deps.now ?? (() => Date.now());
  const sleep = deps.sleep ?? defaultSleep;
  const started = clock();
  const deadlineAt = started + JUDGE_TOTAL_BUDGET_MS;
  const texts: Array<{ id: string; text: string }> = [
    ...report.sections.map((section) => ({ id: section.id, text: section.body })),
    { id: "open_questions", text: report.questions.join("\n") }
  ];
  const summary: JudgeShadowSummary = {
    mode: "shadow", threshold: SHADOW_FLAG_THRESHOLD, judged: 0, unanswered: 0, skipped: 0, flaggedSections: [], flaggedByQuestion: {},
    wouldBlock: false, retries: 0, errors: {}, maxProbability: 0, costMicro: 0, latencyMs: 0
  };
  for (const [index, item] of texts.entries()) {
    if (clock() >= deadlineAt) { summary.skipped = texts.length - index; summary.unanswered += summary.skipped; break; }
    if (index > 0) await sleep(JUDGE_GAP_MS);
    const result = await judgeText(item.text, deps, deadlineAt);
    summary.retries += Math.max(0, result.attempts - 1);
    if (result.ok === false) {
      summary.unanswered++;
      summary.errors[result.error] = (summary.errors[result.error] ?? 0) + 1;
      continue;
    }
    summary.judged++;
    if (result.inputTokens !== null) summary.costMicro += result.inputTokens * DECISION_PRICE_MICRO_PER_TOKEN;
    const flagged = Object.entries(result.probabilities).filter(([, probability]) => probability >= SHADOW_FLAG_THRESHOLD).map(([name]) => name);
    for (const probability of Object.values(result.probabilities)) summary.maxProbability = Math.max(summary.maxProbability, probability);
    if (flagged.length) {
      summary.flaggedSections.push(item.id);
      for (const name of flagged) summary.flaggedByQuestion[name] = (summary.flaggedByQuestion[name] ?? 0) + 1;
    }
  }
  summary.wouldBlock = summary.flaggedSections.length > 0;
  summary.maxProbability = Math.round(summary.maxProbability * 100) / 100;
  summary.costMicro = Math.round(summary.costMicro * 100) / 100;
  summary.latencyMs = Math.max(0, clock() - started);
  return summary;
}
