/**
 * Admin model picker (2026-12-24): the text models each AI provider lists, normalised to one shape.
 * Everything outside (fetch, secrets, clock) is passed in. A key travels only in the provider's own auth header; results
 * never carry a key, a provider error message or a project name. Response fields per the providers' docs read 2026-12-24;
 * parsing is tolerant and a missing field is null.
 */
export type ListProvider = "openrouter" | "anthropic" | "gemini" | "openai" | "deepseek";
export type ListState = "ok" | "stale" | "not_configured" | "bad_key" | "no_credit" | "unreachable";
export type ProviderModel = {
  id: string;
  name: string;
  contextWindow: number | null;
  /** USD per million tokens, only when the provider's list says so. */
  inputPerMillion: number | null;
  outputPerMillion: number | null;
  isNew: boolean;
  /** YYYY-MM-DD */
  retiresOn: string | null;
};
export type ProviderModelList = {
  provider: ListProvider;
  state: ListState;
  fetchedAt: string | null;
  models: ProviderModel[];
  suggested: string[];
  /** Present only when a page or size cap cut the list short: absence from it then proves nothing. */
  truncated?: true;
};

export const PROVIDER_MODELS_CONTRACT = "provider_models_v1";
export const LIST_PROVIDERS: readonly ListProvider[] = ["openrouter", "anthropic", "gemini", "openai", "deepseek"];
/** Nilaza's short list; only ids the provider really lists are returned. */
export const SUGGESTED_MODELS: Record<ListProvider, readonly string[]> = {
  anthropic: ["claude-sonnet-5-6", "claude-sonnet-5-5", "claude-opus-5-5", "claude-haiku-5-5"],
  openrouter: ["deepseek/deepseek-v4.1-flash", "anthropic/claude-sonnet-5.5"],
  deepseek: ["deepseek-flash"],
  gemini: [],
  openai: []
};
export const LIST_TTL_MS = 10 * 60_000;
export const MIN_CALL_GAP_MS = 30_000;
export const LIST_TIMEOUT_MS = 8_000;
const MAX_PAGES = 5;
const MAX_MODELS = 1_000;
const PAGE_SIZE = 1_000;
const DAY_MS = 86_400_000;
const NEW_DAYS = 60;
const MODEL_ID = /^[A-Za-z0-9._:\/-]{1,160}$/;
// OpenRouter's list is public, so no key is read or sent for it.
const SECRET_NAMES: Record<Exclude<ListProvider, "openrouter">, string> = {
  anthropic: "ANTHROPIC_API_KEY", gemini: "GEMINI_API_KEY", openai: "OPENAI_API_KEY", deepseek: "DEEPSEEK_API_KEY"
};

type Fetch = typeof fetch;
type Reply = { status: number; json: any };
type Failure = Exclude<ListState, "ok" | "stale" | "not_configured">;
type Fetched = { models: ProviderModel[]; truncated: boolean } | { failure: Failure };

async function call(fetchImpl: Fetch, url: string, headers: Record<string, string>): Promise<Reply> {
  try {
    const response = await fetchImpl(url, { method: "GET", headers, redirect: "error", signal: AbortSignal.timeout(LIST_TIMEOUT_MS) });
    const text = await response.text();
    try { return { status: response.status, json: text ? JSON.parse(text) : null }; } catch { return { status: response.status, json: null }; }
  } catch {
    return { status: 0, json: null };
  }
}

const BILLING = /credit|balance|billing|payment|quota|spend|insufficient|prepay|exhausted|usage_limit/i;
/** Same classes as classifyReply in admin-ai-provider-probe/probe.ts (copied so _shared does not depend on a function). */
function classifyFailure(provider: ListProvider, { status, json }: Reply): Failure {
  // The OpenRouter list needs no account, so a refusal is never about a key or money.
  if (provider === "openrouter") return "unreachable";
  const error = json?.error ?? json?.[0]?.error;
  const text = [error?.type, error?.code, error?.status, error?.message].filter((part) => typeof part === "string" || typeof part === "number").join(" ");
  if (status === 402) return "no_credit";
  if (status === 401) return "bad_key";
  if (status === 403) return provider === "gemini" && BILLING.test(text) ? "no_credit" : "bad_key";
  if (status === 429) return BILLING.test(text) ? "no_credit" : "unreachable";
  if (status === 400) {
    if (/api.?key|API_KEY_INVALID|invalid.?key/i.test(text)) return "bad_key";
    if (BILLING.test(text) || /FAILED_PRECONDITION/i.test(text)) return "no_credit";
  }
  return "unreachable";
}

const positiveInt = (value: unknown) => Number.isInteger(value) && (value as number) > 0 ? value as number : null;

/** "0.00000014" USD per token -> 0.14 USD per million; negative (router) or not a number -> null. */
function perMillion(value: unknown): number | null {
  if (typeof value !== "number" && (typeof value !== "string" || !value.trim())) return null;
  const price = Number(value);
  return Number.isFinite(price) && price >= 0 ? Math.round(price * 1e12) / 1e6 : null;
}

/** Unix seconds or a date string -> milliseconds. */
function timeOf(value: unknown): number | null {
  const time = typeof value === "number" ? value * 1000 : typeof value === "string" ? Date.parse(value) : NaN;
  return Number.isFinite(time) && time > 0 && time < 8.64e15 ? time : null;
}

function dateOf(value: unknown): string | null {
  const time = timeOf(value);
  return time === null ? null : new Date(time).toISOString().slice(0, 10);
}

function outputsText(item: any): boolean {
  const modalities = item?.architecture?.output_modalities ?? item?.output_modalities;
  return !Array.isArray(modalities) || modalities.includes("text");
}

type Raw = { id: unknown; name?: unknown; context?: unknown; input?: unknown; output?: unknown; created?: unknown; retires?: unknown };
function normalise(raw: Raw, now: number): ProviderModel | null {
  if (typeof raw.id !== "string" || !MODEL_ID.test(raw.id)) return null;
  const name = typeof raw.name === "string" ? raw.name.replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, 160) : "";
  const created = timeOf(raw.created);
  return {
    id: raw.id, name: name || raw.id, contextWindow: positiveInt(raw.context),
    inputPerMillion: perMillion(raw.input), outputPerMillion: perMillion(raw.output),
    isNew: created !== null && now - created <= NEW_DAYS * DAY_MS,
    retiresOn: dateOf(raw.retires)
  };
}

const GEMINI_NOT_TEXT = /embedding|aqa|imagen|veo|tts|live|image|audio/i;
const OPENAI_CHAT = /^(gpt-|chatgpt-|o[134])/;
const OPENAI_NOT_TEXT = /embedding|whisper|tts|dall-e|image|audio|realtime|transcribe|moderation|search|davinci|babbage|instruct/i;

/** One listed item -> the fields we read, or null when it is not a usable text model. */
const readItem: Record<ListProvider, (item: any) => Raw | null> = {
  openrouter: (item) => {
    // Routers such as openrouter/auto have price -1: they are not one model.
    if (!outputsText(item) || Number(item?.pricing?.prompt) < 0 || Number(item?.pricing?.completion) < 0) return null;
    return { id: item?.id, name: item?.name, context: item?.context_length, input: item?.pricing?.prompt, output: item?.pricing?.completion, created: item?.created, retires: item?.expiration_date };
  },
  anthropic: (item) => String(item?.lifecycle ?? "").toLowerCase() === "retired" ? null
    : { id: item?.id, name: item?.display_name, context: item?.max_input_tokens, created: item?.created_at, retires: item?.retires_at },
  gemini: (item) => {
    const id = String(item?.name ?? "").replace(/^models\//, "");
    const methods = item?.supportedGenerationMethods;
    if (GEMINI_NOT_TEXT.test(id) || (Array.isArray(methods) && !methods.includes("generateContent"))) return null;
    return { id, name: item?.displayName, context: item?.inputTokenLimit };
  },
  openai: (item) => {
    const id = String(item?.id ?? "");
    return OPENAI_CHAT.test(id) && !OPENAI_NOT_TEXT.test(id) ? { id, created: item?.created, retires: item?.shutdown_date } : null;
  },
  deepseek: (item) => outputsText(item) ? { id: item?.id, name: item?.name, context: item?.context_window } : null
};

/** The URL of one page and, from its reply, the cursor of the next one (null = last page). */
const paging: Record<ListProvider, { url: (cursor: string) => string; next: (json: any, items: any[], cursor: string) => string | null }> = {
  openrouter: {
    url: (cursor) => `https://openrouter.ai/api/v1/models?limit=${PAGE_SIZE}&offset=${cursor || "0"}`,
    next: (json, items, cursor) => {
      const seen = Number(cursor || 0) + items.length;
      const total = json?.total_count;
      const more = typeof total === "number" ? total > seen : Boolean(json?.links?.next) || items.length >= PAGE_SIZE;
      return more && items.length ? String(seen) : null;
    }
  },
  anthropic: {
    url: (cursor) => `https://api.anthropic.com/v1/models?limit=${PAGE_SIZE}` + (cursor ? `&after_id=${encodeURIComponent(cursor)}` : ""),
    next: (json) => json?.has_more === true && typeof json.last_id === "string" && json.last_id ? json.last_id : null
  },
  gemini: {
    url: (cursor) => `https://generativelanguage.googleapis.com/v1beta/models?pageSize=${PAGE_SIZE}` + (cursor ? `&pageToken=${encodeURIComponent(cursor)}` : ""),
    next: (json) => typeof json?.nextPageToken === "string" && json.nextPageToken ? json.nextPageToken : null
  },
  openai: { url: () => "https://api.openai.com/v1/models", next: () => null },
  deepseek: { url: () => "https://api.deepseek.com/models", next: () => null }
};

function authHeaders(provider: ListProvider, key: string): Record<string, string> {
  if (provider === "openrouter") return {};
  if (provider === "anthropic") return { "x-api-key": key, "anthropic-version": "2023-06-01" };
  if (provider === "gemini") return { "x-goog-api-key": key };
  return { Authorization: `Bearer ${key}` };
}

async function fetchModels(provider: ListProvider, key: string, fetchImpl: Fetch, now: number): Promise<Fetched> {
  const found = new Map<string, ProviderModel>();
  let cursor: string | null = "";
  for (let page = 0; cursor !== null && page < MAX_PAGES && found.size < MAX_MODELS; page++) {
    const reply = await call(fetchImpl, paging[provider].url(cursor), authHeaders(provider, key));
    if (reply.status < 200 || reply.status >= 300) return { failure: classifyFailure(provider, reply) };
    const items = provider === "gemini" ? reply.json?.models : reply.json?.data;
    if (!Array.isArray(items)) return { failure: "unreachable" };
    for (const item of items) {
      const raw = readItem[provider](item);
      const model = raw && normalise(raw, now);
      if (model && !found.has(model.id)) found.set(model.id, model);
    }
    cursor = paging[provider].next(reply.json, items, cursor);
  }
  // An empty list means the reply was not what we expect; as "ok" it would refuse every publish.
  if (found.size === 0) return { failure: "unreachable" };
  const all = [...found.values()];
  const models = all.slice(0, MAX_MODELS).sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
  return { models, truncated: cursor !== null || all.length > MAX_MODELS };
}

type Entry = { models: ProviderModel[]; truncated: boolean; fetchedAt: number | null; attemptedAt: number; failure: Failure | null };

/**
 * A reader with its own in-memory cache: a good list is reused for 10 minutes; a provider is called at most once every
 * 30 seconds, also with refresh and after a failure; a failure returns the last good list as "stale" when there is one.
 */
export function createProviderModelReader(deps: { getSecret: (name: string) => string | undefined; fetch?: Fetch; now?: () => number }) {
  const fetchImpl = deps.fetch ?? fetch;
  const now = deps.now ?? Date.now;
  const cache = new Map<ListProvider, Entry>();
  const pending = new Map<ListProvider, Promise<Entry>>();

  const view = (provider: ListProvider, entry: Entry): ProviderModelList => ({
    provider,
    state: entry.failure === null ? "ok" : entry.fetchedAt !== null ? "stale" : entry.failure,
    fetchedAt: entry.fetchedAt === null ? null : new Date(entry.fetchedAt).toISOString(),
    models: entry.models,
    suggested: SUGGESTED_MODELS[provider].filter((id) => entry.models.some((model) => model.id === id)),
    ...(entry.truncated ? { truncated: true as const } : {})
  });

  async function load(provider: ListProvider, key: string, previous: Entry | undefined): Promise<Entry> {
    const attemptedAt = now();
    const result = await fetchModels(provider, key, fetchImpl, attemptedAt);
    const entry: Entry = "failure" in result
      ? { models: previous?.models ?? [], truncated: previous?.truncated ?? false, fetchedAt: previous?.fetchedAt ?? null, attemptedAt, failure: result.failure }
      : { ...result, fetchedAt: attemptedAt, attemptedAt, failure: null };
    cache.set(provider, entry);
    return entry;
  }

  return async function readProviderModels(provider: ListProvider, options: { refresh?: boolean } = {}): Promise<ProviderModelList> {
    const key = provider === "openrouter" ? "" : deps.getSecret(SECRET_NAMES[provider])?.trim() ?? "";
    if (provider !== "openrouter" && !key) return { provider, state: "not_configured", fetchedAt: null, models: [], suggested: [] };
    const running = pending.get(provider);
    if (running) return view(provider, await running);
    const entry = cache.get(provider);
    if (entry) {
      const time = now();
      const expired = entry.failure !== null || entry.fetchedAt === null || time - entry.fetchedAt >= LIST_TTL_MS;
      if (time - entry.attemptedAt < MIN_CALL_GAP_MS || !(options.refresh || expired)) return view(provider, entry);
    }
    const request = load(provider, key, entry).finally(() => pending.delete(provider));
    pending.set(provider, request);
    return view(provider, await request);
  };
}
export type ProviderModelReader = ReturnType<typeof createProviderModelReader>;

/** ?providers=a,b : all five when absent; null for an empty or unknown value. */
export function requestedListProviders(value: string | null): ListProvider[] | null {
  if (value === null) return [...LIST_PROVIDERS];
  const names = value.split(",").map((name) => name.trim());
  return names.every((name) => LIST_PROVIDERS.includes(name as ListProvider)) ? [...new Set(names as ListProvider[])] : null;
}

function editDistance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

/** The listed ids nearest to a mistyped code: longest shared prefix, then smallest edit distance; case ignored. */
export function closestModelIds(code: string, models: ReadonlyArray<{ id: string }>, n = 3): string[] {
  const wanted = code.trim().toLowerCase();
  return models.map(({ id }) => {
    const candidate = id.toLowerCase();
    let prefix = 0;
    while (prefix < wanted.length && prefix < candidate.length && wanted[prefix] === candidate[prefix]) prefix++;
    return { id, prefix, distance: editDistance(wanted, candidate) };
  })
    // An id that shares neither a start nor most of its letters is no help.
    .filter(({ prefix, distance }) => prefix >= 3 || distance <= Math.ceil(wanted.length / 2))
    .sort((a, b) => b.prefix - a.prefix || a.distance - b.distance || a.id.localeCompare(b.id))
    .slice(0, n).map(({ id }) => id);
}
