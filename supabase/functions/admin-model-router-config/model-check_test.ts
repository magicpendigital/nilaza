import { createProviderModelReader, type ProviderModelList, type ProviderModelReader } from "../_shared/provider-models.ts";
import { changedPairs, chatPairs, checkRouteModels, runningPairs } from "./model-check.ts";

function same(actual: unknown, expected: unknown, label: string) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`${label}: ${JSON.stringify(actual)}`);
}
const pair = (provider: string, model: string) => ({ provider, model });
const SONNET = pair("anthropic", "claude-sonnet-5-5");
const FLASH = pair("openrouter", "deepseek/deepseek-v4.1-flash");

function reader(lists: Record<string, Partial<ProviderModelList> & { ids?: string[] }>) {
  const calls: string[] = [];
  const read = ((provider: string, options: { refresh?: boolean } = {}) => {
    calls.push(provider + (options.refresh ? "!" : ""));
    const { ids = [], ...rest } = lists[provider];
    return Promise.resolve({ provider, state: "ok", fetchedAt: null, suggested: [], models: ids.map((id) => ({ id })), ...rest });
  }) as unknown as ProviderModelReader;
  return { calls, read };
}

Deno.test("model check: pairs come from the chain, else primary and fallback; decision steps are left out", () => {
  same(chatPairs({ steps: [pair("openai_decisions", "gpt-5-mini"), { ...FLASH, timeout_ms: 3000 }], primary: SONNET }), [FLASH], "chain");
  same(chatPairs({ primary: SONNET, fallback: null }), [SONNET], "legacy");
  const row = { steps: null, primary_provider: "anthropic", primary_model: "claude-sonnet-5-5", fallback_provider: null, fallback_model: null };
  same(runningPairs(row), [SONNET], "stored legacy row");
  same(runningPairs({ ...row, steps: [SONNET, FLASH] }), [SONNET, FLASH], "stored chain");
  same(runningPairs(null), [], "no row");
  same(changedPairs([SONNET, FLASH, FLASH], [SONNET]), [FLASH], "changed once");
  same(changedPairs([pair("openrouter", SONNET.model)], [SONNET]), [pair("openrouter", SONNET.model)], "same code, other provider");
});

Deno.test("model check: unchanged codes make no provider call, even in another order", async () => {
  const { read, calls } = reader({});
  same(await checkRouteModels([FLASH, SONNET], [SONNET, FLASH], read), { result: "unchanged" }, "unchanged");
  same(calls, [], "no call");
});

Deno.test("model check: a listed code passes; an unlisted one is refused with the closest ids", async () => {
  const lists = { anthropic: { ids: ["claude-haiku-5-5", "claude-opus-5-5", "claude-sonnet-4-5", "claude-sonnet-5-5"] }, openrouter: { ids: [FLASH.model] } };
  same(await checkRouteModels([SONNET, FLASH], [], reader(lists).read), { result: "passed" }, "passed");
  const typo = reader(lists);
  same(await checkRouteModels([FLASH, pair("anthropic", "claude-sonet-5-5")], [FLASH], typo.read),
    { result: "not_listed", provider: "anthropic", model: "claude-sonet-5-5", closest: ["claude-sonnet-5-5", "claude-sonnet-4-5", "claude-opus-5-5"] }, "refused");
  same(typo.calls, ["anthropic", "anthropic!"], "read again before refusing");
  same((await checkRouteModels([pair("anthropic", "nope")], [], reader({ anthropic: { ids: ["claude-sonnet-5-5"], state: "stale" } }).read)).result, "not_listed", "stale list still checks");
});

Deno.test("model check: an unavailable or cut list lets the publish through as skipped", async () => {
  for (const state of ["not_configured", "bad_key", "no_credit", "unreachable"] as const) {
    same(await checkRouteModels([SONNET, FLASH], [], reader({ anthropic: { state }, openrouter: { ids: [FLASH.model] } }).read), { result: "skipped" }, state);
  }
  same(await checkRouteModels([SONNET], [], reader({ anthropic: { ids: ["claude-a"], truncated: true } }).read), { result: "skipped" }, "truncated");
  same((await checkRouteModels([SONNET, pair("openrouter", "x/y")], [], reader({ anthropic: { state: "bad_key" }, openrouter: { ids: [FLASH.model] } }).read)).result, "not_listed", "a wrong code still wins");
});

Deno.test("model check: a model added after the cached list was read passes after one refresh", async () => {
  let time = 1_800_000_000_000;
  const replies = [["deepseek-flash"], ["deepseek-flash", "deepseek-new"]];
  const read = createProviderModelReader({ getSecret: () => "fake", now: () => time,
    fetch: (() => Promise.resolve(new Response(JSON.stringify({ data: replies.shift()!.map((id) => ({ id })) })))) as unknown as typeof fetch });
  await read("deepseek");
  time += 60_000;
  same(await checkRouteModels([pair("deepseek", "deepseek-new")], [], read), { result: "passed" }, "passed");
});
