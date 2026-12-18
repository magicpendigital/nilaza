// Lô 2.1: AI Council reads a bounded body and refuses oversized input with a clear 4xx before any quota or model work.
// No remote imports: npx --yes deno@2 test --no-lock supabase/functions/ai-council
import { AiRequestError, guardAiJsonRequest } from "../_shared/ai-request-guard.ts";
import { safetyRedirectFor } from "../_shared/crisis-safety.ts";
import { assertCouncilInputBounds, COUNCIL_INPUT_LIMITS, COUNCIL_MAX_REQUEST_BYTES } from "./request.ts";

function assertEquals(actual: unknown, expected: unknown, label = "") {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`${label} expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
}
async function rejection(run: () => unknown | Promise<unknown>) {
  try { await run(); } catch (error) {
    if (error instanceof AiRequestError) return { status: error.status, code: error.code };
    throw error;
  }
  return null;
}

const USER = "11111111-2222-4333-8444-555555555555";
const deps = { configured: true, maxBytes: COUNCIL_MAX_REQUEST_BYTES, authenticate: async () => ({ id: USER, isAnonymous: false }) };
const persona = (id: string) => ({ id, slug: id, name: { vi: "Người dẫn", en: "Guide" }, displayRole: { vi: "góc nhìn", en: "lens" }, transparencyNote: { vi: "Lấy cảm hứng.", en: "Inspired by." } });
const post = (body: string, headers: Record<string, string> = {}) => new Request("https://example.test/ai-council", {
  method: "POST", body, headers: { "Content-Type": "application/json", Authorization: "Bearer token", ...headers }
});
/** The largest body today's app can send: 4 guides and 32 history turns of 800 three-byte characters. */
function appSizedInput() {
  return {
    language: "vi",
    userMessage: "Mình nên làm gì tiếp theo?",
    selectedPersonas: ["a", "b", "c", "d"].map(persona),
    userContext: { goals: ["bình tâm"], tone: "gentle" },
    sanitizedHistory: Array.from({ length: 32 }, (_, i) => ({ role: i % 2 ? "guide" : "user", text: "ệ".repeat(800), personaId: "a" }))
  };
}

Deno.test("the largest body today's app sends is read and passes the bounds", async () => {
  const body = JSON.stringify(appSizedInput());
  const bytes = new TextEncoder().encode(body).byteLength;
  if (bytes > COUNCIL_MAX_REQUEST_BYTES) throw new Error(`app-sized body ${bytes} B is over the cap`);
  const { input, userId } = await guardAiJsonRequest(post(body), deps);
  assertEquals(userId, USER);
  assertEquals(await rejection(() => assertCouncilInputBounds(input)), null);
});

Deno.test("a body over 96 KB is refused with 413 request_too_large (declared or streamed)", async () => {
  const big = JSON.stringify({ userMessage: "x".repeat(COUNCIL_MAX_REQUEST_BYTES + 10) });
  assertEquals(await rejection(() => guardAiJsonRequest(post(big), deps)), { status: 413, code: "request_too_large" });
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      for (let i = 0; i < 4; i += 1) controller.enqueue(new Uint8Array(30 * 1024).fill(32));
      controller.close();
    }
  });
  const streamed = new Request("https://example.test/ai-council", { method: "POST", body: stream, headers: { "Content-Type": "application/json", Authorization: "Bearer token" } });
  assertEquals(await rejection(() => guardAiJsonRequest(streamed, deps)), { status: 413, code: "request_too_large" });
});

Deno.test("no sign-in means no body read: 401 before anything else", async () => {
  const anonymous = { ...deps, authenticate: async () => ({ id: USER, isAnonymous: true }) };
  assertEquals(await rejection(() => guardAiJsonRequest(post("{}"), anonymous)), { status: 401, code: "authentication_required" });
  assertEquals(await rejection(() => guardAiJsonRequest(post("{}", { Authorization: "" }), deps)), { status: 401, code: "authentication_required" });
});

Deno.test("oversized fields are refused with clear codes", async () => {
  const L = COUNCIL_INPUT_LIMITS;
  const base = appSizedInput();
  const cases: Array<[string, Record<string, unknown>, { status: number; code: string }]> = [
    ["question", { ...base, userMessage: "a".repeat(L.userMessageChars + 1) }, { status: 413, code: "user_message_too_long" }],
    ["history turns", { ...base, sanitizedHistory: Array.from({ length: L.historyTurns + 1 }, () => ({ role: "user", text: "a" })) }, { status: 413, code: "history_too_long" }],
    ["history text (CO-03: 800)", { ...base, sanitizedHistory: [{ role: "user", text: "a".repeat(801) }] }, { status: 413, code: "history_turn_too_long" }],
    ["guides", { ...base, selectedPersonas: Array.from({ length: L.selectedPersonas + 1 }, (_, i) => persona(`p${i}`)) }, { status: 413, code: "too_many_personas" }],
    ["goals", { ...base, userContext: { goals: Array.from({ length: L.goals + 1 }, () => "g") } }, { status: 413, code: "user_context_too_long" }],
    ["question type", { ...base, userMessage: 42 }, { status: 400, code: "user_message_too_long" }],
    ["history type", { ...base, sanitizedHistory: "text" }, { status: 400, code: "history_too_long" }]
  ];
  for (const [label, input, expected] of cases) assertEquals(await rejection(() => assertCouncilInputBounds(input)), expected, label);
  assertEquals(await rejection(() => assertCouncilInputBounds({ ...base, userMessage: "a".repeat(L.userMessageChars) })), null, "at the limit");
});

Deno.test("crisis screening flags the message the function answers before the allowance (no turn used)", async () => {
  const redirect = safetyRedirectFor("mình muốn tự tử", "vi");
  assertEquals(redirect?.safety, "crisis");
  assertEquals(redirect?.text.includes("115"), true);
  // Order inside the function: bounded body -> crisis reply -> pause switch -> claim -> model.
  const source = await Deno.readTextFile(new URL("./index.ts", import.meta.url));
  const at = (needle: string) => {
    const index = source.indexOf(needle);
    if (index < 0) throw new Error(`missing in index.ts: ${needle}`);
    return index;
  };
  const order = [
    at("guardAiJsonRequest(req"),
    at("assertCouncilInputBounds(requestInput)"),
    at("safetyRedirectFor(userMessage"),
    at("featurePaused(supabase, \"ai_council\")"),
    at("claimCouncilTurn(isOpening"),
    at("generateWithModelRoute({")
  ];
  assertEquals(order, [...order].sort((a, b) => a - b), "call order");
  // The old count-then-write-after-the-model path is gone.
  assertEquals(source.includes("councilAllowance("), false, "no count-then-insert allowance");
  assertEquals(source.includes("await req.json()"), false, "no unbounded body read");
});
