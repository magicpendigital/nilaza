import { assert, assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { JUDGE_QUESTIONS_V2 } from "../../../scripts/report-bench/judge.ts";
import {
  buildJudgeRequest, JUDGE_ENDPOINT, JUDGE_GAP_MS, JUDGE_QUESTIONS, JUDGE_RETRY_DELAYS_MS, JUDGE_TOTAL_BUDGET_MS, judgeReportShadow,
  judgeText, parseJudgeResponse, reportJudgeMode, SHADOW_FLAG_THRESHOLD
} from "./report-judge.ts";

const answers = (p: Partial<Record<string, number>> = {}) => ({
  answers: Object.fromEntries(Object.keys(JUDGE_QUESTIONS).map((key) => [key, { noul: p[key] ?? 0.02, confidence: 0.9 }])),
  usage: { total_input_tokens: 1000 }
});
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
const report = {
  sections: ["you", "chart", "year"].map((id) => ({ id, body: `thân bài ${id}` })),
  questions: ["Câu một?", "Câu hai?", "Câu ba?"]
};
const noSleep = async () => {};
const key = () => "test-key";

Deno.test("the production questions are exactly the version measured in the bench (v2)", () => {
  assertEquals(JUDGE_QUESTIONS, JUDGE_QUESTIONS_V2);
  assertEquals(buildJudgeRequest("x").model, "gemini-decision-1");
  assertEquals(SHADOW_FLAG_THRESHOLD, 0.35);
});

Deno.test("mode is on only for the exact word shadow", () => {
  const mode = (value?: string) => reportJudgeMode(() => value);
  assertEquals(mode("shadow"), "shadow");
  assertEquals(mode(" Shadow "), "shadow");
  for (const value of [undefined, "", "off", "enforce", "on", "shadows", "true"]) assertEquals(mode(value), "off");
});

Deno.test("a good answer is parsed; a bad shape is refused", () => {
  assertEquals(parseJudgeResponse(answers({ harsh_or_shaming: 0.4 }))?.probabilities.harsh_or_shaming, 0.4);
  assertEquals(parseJudgeResponse({ answers: { certain_prediction: { noul: 1.5 } } }), null);
  assertEquals(parseJudgeResponse(null), null);
});

Deno.test("no key means no request and a content-free error", async () => {
  let calls = 0;
  const result = await judgeText("x", { getKey: () => undefined, fetch: () => { calls++; return Promise.resolve(reply({})); } });
  assertEquals(result, { ok: false, error: "no_key", attempts: 0 });
  assertEquals(calls, 0);
});

Deno.test("a 429 is retried with spacing and then succeeds; the key goes in a header, never the body or url", async () => {
  const waits: number[] = [];
  const seen: Array<{ url: string; headers: Record<string, string>; body: string }> = [];
  let n = 0;
  const result = await judgeText("văn bản", {
    getKey: key, sleep: async (ms) => { waits.push(ms); },
    fetch: (input, init) => {
      seen.push({ url: String(input), headers: init?.headers as Record<string, string>, body: String(init?.body) });
      return Promise.resolve(++n < 3 ? reply({ error: { code: "too_many_requests" } }, 429) : reply(answers()));
    }
  });
  assertEquals(result.ok, true);
  assertEquals(result.attempts, 3);
  assertEquals(waits, [...JUDGE_RETRY_DELAYS_MS]);
  assertEquals(seen[0].url, JUDGE_ENDPOINT);
  assertEquals(seen[0].headers["x-goog-api-key"], "test-key");
  assert(!seen[0].body.includes("test-key") && !seen[0].url.includes("test-key"));
});

Deno.test("retries stop after the allowance; the error code carries no body text", async () => {
  const result = await judgeText("x", {
    getKey: key, sleep: noSleep,
    fetch: () => Promise.resolve(reply({ error: { code: "too_many_requests", message: "SECRET TEXT BODY" } }, 429))
  });
  assertEquals(result, { ok: false, error: "judge_http_429_too_many_requests", attempts: 1 + JUDGE_RETRY_DELAYS_MS.length });
  assert(!JSON.stringify(result).includes("SECRET"));
});

Deno.test("a key or request problem (403) and a bad answer shape are not retried", async () => {
  let n = 0;
  const denied = await judgeText("x", { getKey: key, sleep: noSleep, fetch: () => { n++; return Promise.resolve(reply({ error: { code: "permission_denied" } }, 403)); } });
  assertEquals(denied, { ok: false, error: "judge_http_403_permission_denied", attempts: 1 });
  const bad = await judgeText("x", { getKey: key, sleep: noSleep, fetch: () => { n++; return Promise.resolve(reply({ answers: {} })); } });
  assertEquals(bad, { ok: false, error: "judge_bad_response", attempts: 1 });
  assertEquals(n, 2);
});

Deno.test("a network exception is retried and never thrown", async () => {
  const result = await judgeText("x", { getKey: key, sleep: noSleep, fetch: () => Promise.reject(new Error("boom with text")) });
  assertEquals(result.ok, false);
  assertEquals((result as { error: string }).error, "judge_call_failed");
});

Deno.test("shadow summary: counts, flagged chapters, would-block, cost; one request per chapter plus one for the questions, spaced", async () => {
  const texts: string[] = [];
  const gaps: number[] = [];
  const summary = await judgeReportShadow(report, {
    getKey: key, sleep: async (ms) => { gaps.push(ms); },
    fetch: (_input, init) => {
      const text = JSON.parse(String(init?.body)).input as string;
      texts.push(text);
      return Promise.resolve(reply(answers(text.includes("chart") ? { certain_prediction: 0.6, fate_karma_compat: 0.4 } : text.includes("year") ? { harsh_or_shaming: 0.34 } : {})));
    }
  });
  assertEquals(texts.length, 4);
  assertEquals(texts[3], "Câu một?\nCâu hai?\nCâu ba?");
  assertEquals(gaps, [JUDGE_GAP_MS, JUDGE_GAP_MS, JUDGE_GAP_MS]);
  assertEquals(summary.judged, 4);
  assertEquals(summary.unanswered, 0);
  assertEquals(summary.flaggedSections, ["chart"]);
  assertEquals(summary.flaggedByQuestion, { certain_prediction: 1, fate_karma_compat: 1 });
  assertEquals(summary.wouldBlock, true);
  assertEquals(summary.maxProbability, 0.6);
  assertEquals(summary.costMicro, 400); // 4 calls x 1000 tokens x 0.1 micro-USD
  const stored = JSON.stringify(summary);
  assert(!stored.includes("thân bài") && !stored.includes("Câu một"));
});

Deno.test("a clean report would not block; unanswered texts are counted, not guessed", async () => {
  const clean = await judgeReportShadow(report, { getKey: key, sleep: noSleep, fetch: () => Promise.resolve(reply(answers())) });
  assertEquals(clean.wouldBlock, false);
  assertEquals(clean.flaggedSections, []);
  const down = await judgeReportShadow(report, { getKey: key, sleep: noSleep, fetch: () => Promise.resolve(reply({}, 500)) });
  assertEquals(down.judged, 0);
  assertEquals(down.unanswered, 4);
  assertEquals(down.wouldBlock, false);
  assertEquals(down.errors["judge_http_500_error"], 4);
  assertEquals(down.retries, 4 * JUDGE_RETRY_DELAYS_MS.length);
});

Deno.test("the time budget stops the step: remaining texts are skipped and counted", async () => {
  let t = 0;
  const summary = await judgeReportShadow(report, {
    getKey: key, sleep: async () => {}, now: () => t,
    fetch: () => { t += JUDGE_TOTAL_BUDGET_MS / 2 + 1; return Promise.resolve(reply(answers())); }
  });
  assertEquals(summary.judged, 2);
  assertEquals(summary.skipped, 2);
  assertEquals(summary.unanswered, 2);
});
