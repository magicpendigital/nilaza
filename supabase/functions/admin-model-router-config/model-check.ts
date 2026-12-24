/**
 * Publish check (2026-12-24): a model code that differs from the running route must be in its provider's own list.
 * Unchanged codes are not looked up, and a list that cannot be read never blocks a publish.
 */
import { closestModelIds, LIST_PROVIDERS, type ListProvider, type ProviderModelReader } from "../_shared/provider-models.ts";
import { DECISION_PROVIDERS } from "./contract.ts";

export type ModelPair = { provider: string; model: string };
export type ModelCheck =
  | { result: "unchanged" | "passed" | "skipped" }
  | { result: "not_listed"; provider: string; model: string; closest: string[] };
export const RUNNING_ROUTE_COLUMNS: string = "steps, primary_provider, primary_model, fallback_provider, fallback_model";

const isPair = (value: any): value is ModelPair => typeof value?.provider === "string" && typeof value?.model === "string";
const pairKey = ({ provider, model }: ModelPair) => provider + "\n" + model;

/** The chat steps of a route: its chain when it has one, else primary and fallback. Decision steps have no listed model. */
export function chatPairs(route: { steps?: unknown; primary?: unknown; fallback?: unknown }): ModelPair[] {
  const steps = Array.isArray(route.steps) && route.steps.length ? route.steps : [route.primary, route.fallback];
  return steps.filter(isPair).filter(({ provider }) => !DECISION_PROVIDERS.has(provider)).map(({ provider, model }) => ({ provider, model }));
}

/** The same for a stored model_route_versions row; null (no row, or it could not be read) has no pairs. */
export function runningPairs(row: any): ModelPair[] {
  return row ? chatPairs({
    steps: row.steps,
    primary: { provider: row.primary_provider, model: row.primary_model },
    fallback: { provider: row.fallback_provider, model: row.fallback_model }
  }) : [];
}

export function changedPairs(next: ModelPair[], running: ModelPair[]): ModelPair[] {
  const known = new Set(running.map(pairKey));
  return next.filter((pair) => !known.has(pairKey(pair)) && Boolean(known.add(pairKey(pair))));
}

async function checkPair({ provider, model }: ModelPair, read: ProviderModelReader): Promise<ModelCheck> {
  if (!LIST_PROVIDERS.includes(provider as ListProvider)) return { result: "skipped" };
  const listed = (list: { models: Array<{ id: string }> }) => list.models.some(({ id }) => id === model);
  let list = await read(provider as ListProvider);
  // This instance's list may be older than the one the admin chose from: read again before refusing.
  if (["ok", "stale"].includes(list.state) && !listed(list)) list = await read(provider as ListProvider, { refresh: true });
  if (!["ok", "stale"].includes(list.state)) return { result: "skipped" };
  if (listed(list)) return { result: "passed" };
  return list.truncated ? { result: "skipped" } : { result: "not_listed", provider, model, closest: closestModelIds(model, list.models) };
}

export async function checkRouteModels(next: ModelPair[], running: ModelPair[], read: ProviderModelReader): Promise<ModelCheck> {
  const changed = changedPairs(next, running);
  if (!changed.length) return { result: "unchanged" };
  const checks = await Promise.all(changed.map((pair) => checkPair(pair, read)));
  return checks.find(({ result }) => result === "not_listed") ?? { result: checks.some(({ result }) => result === "skipped") ? "skipped" : "passed" };
}
