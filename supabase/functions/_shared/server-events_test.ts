// Lô 2.3 (18/12/2026): the service-role writer for usage_events / safety_events used by the numerology functions.
import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { insertServerEvent } from "./server-events.ts";

const env = (values: Record<string, string | undefined>) => ({ get: (key: string) => values[key] });
const configured = env({ SUPABASE_URL: "https://project.invalid", SUPABASE_SERVICE_ROLE_KEY: "service-test-key" });

function fakeFetch(status: number | "throw") {
  const calls: Array<{ url: string; init: RequestInit }> = [];
  const fetch = ((url: URL | string, init: RequestInit) => {
    calls.push({ url: String(url), init });
    if (status === "throw") return Promise.reject(new Error("network down"));
    return Promise.resolve(new Response(null, { status }));
  }) as typeof globalThis.fetch;
  return { fetch, calls };
}

Deno.test("server events: one POST to the table with the service key, the row as sent, no row returned", async () => {
  const sent = fakeFetch(201);
  const row = { user_id: "11111111-1111-4111-8111-111111111111", event_name: "numerology_message_generated", feature: "numerology_private_message", metadata: { blockCount: 3 } };
  assertEquals(await insertServerEvent("usage_events", row, { env: configured, fetch: sent.fetch }), { error: null });
  assertEquals(sent.calls.length, 1);
  assertEquals(sent.calls[0].url, "https://project.invalid/rest/v1/usage_events");
  assertEquals(sent.calls[0].init.method, "POST");
  const headers = sent.calls[0].init.headers as Record<string, string>;
  assertEquals(headers.Authorization, "Bearer service-test-key");
  assertEquals(headers.apikey, "service-test-key");
  assertEquals(headers.Prefer, "return=minimal");
  assertEquals(JSON.parse(String(sent.calls[0].init.body)), row);
  const safety = fakeFetch(201);
  await insertServerEvent("safety_events", { user_id: "u", feature: "chat", reason: "blocked_topic", summary: "x", status: "open" }, { env: configured, fetch: safety.fetch });
  assertEquals(safety.calls[0].url, "https://project.invalid/rest/v1/safety_events");
});

Deno.test("server events: a refusal, a network failure or missing settings is an error, never a throw", async () => {
  assertEquals(await insertServerEvent("usage_events", {}, { env: configured, fetch: fakeFetch(403).fetch }), { error: { message: "server_events_http_403" } });
  assertEquals(await insertServerEvent("usage_events", {}, { env: configured, fetch: fakeFetch("throw").fetch }), { error: { message: "server_events_unavailable" } });
  const none = fakeFetch(201);
  assertEquals(await insertServerEvent("usage_events", {}, { env: env({ SUPABASE_URL: "https://project.invalid" }), fetch: none.fetch }), { error: { message: "server_events_not_configured" } });
  assertEquals(await insertServerEvent("usage_events", {}, { env: env({ SUPABASE_URL: "http://project.invalid", SUPABASE_SERVICE_ROLE_KEY: "k" }), fetch: none.fetch }), { error: { message: "server_events_not_configured" } }, "plain http only for localhost");
  assertEquals(await insertServerEvent("usage_events", {}, { env: env({ SUPABASE_URL: "https://project.invalid/x?y=1", SUPABASE_SERVICE_ROLE_KEY: "k" }), fetch: none.fetch }), { error: { message: "server_events_not_configured" } });
  assertEquals(await insertServerEvent("subscriptions" as never, {}, { env: configured, fetch: none.fetch }), { error: { message: "server_events_not_configured" } }, "only the two event tables");
  assertEquals(none.calls.length, 0);
});
