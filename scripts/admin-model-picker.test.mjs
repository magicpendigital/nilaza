// Bộ chọn model (design admin-v5, Owner duyệt 24/12/2026): apps/admin/model-picker.js and its three hosts. The provider
// lists are mocked in the contract of the admin-ai-provider-models Edge Function (provider_models_v1).
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import test, { after } from "node:test";
import vm from "node:vm";
import { JSDOM } from "jsdom";

const read = (file) => fs.readFileSync(file, "utf8");
const TARGET = "https://staging.supabase.co";
const openDoms = new Set();
after(() => { for (const dom of openDoms) dom.window.close(); });
const settle = async (dom) => { for (let i = 0; i < 8; i += 1) await new Promise((resolve) => dom.window.setTimeout(resolve, 0)); };
const clone = (value) => JSON.parse(JSON.stringify(value));
const m = (id, name, extra = {}) => ({ id, name, contextWindow: 200000, inputPerMillion: 3, outputPerMillion: 15, isNew: false, retiresOn: null, ...extra });
const EVIL = '<img src=x onerror="window.hacked=1">';
const anthropic = [m("claude-sonnet-5-5", "Claude Sonnet 5.5"), m("claude-opus-5-5", "Claude Opus 5.5", { isNew: true, inputPerMillion: null, outputPerMillion: null, contextWindow: null }), m("claude-haiku-4-5", "Claude Haiku 4.5", { retiresOn: "2099-02-28" }), m("evil-model", EVIL)];
const openrouter = [m("deepseek/deepseek-v4.1-flash", "DeepSeek V4.1 Flash", { inputPerMillion: 0.15, outputPerMillion: 0.6 }), m("anthropic/claude-sonnet-5.5", "Claude Sonnet 5.5 (OpenRouter)")];
const list = (provider, models = [], extra = {}) => ({ provider, state: "ok", fetchedAt: "2026-12-24T07:02:00Z", models, suggested: models.slice(0, 1).map((item) => item.id), ...extra });
const failed = (provider, state) => ({ provider, state, fetchedAt: null, models: [], suggested: [] });
const LISTS = () => ({ anthropic: list("anthropic", anthropic), openrouter: list("openrouter", openrouter), gemini: failed("gemini", "not_configured"), openai: failed("openai", "bad_key"), deepseek: failed("deepseek", "no_credit") });
const listReply = (url, lists) => ({ ok: true, status: 200, json: async () => ({ status: "ok", contractVersion: "provider_models_v1", checkedAt: "2026-12-24T07:02:00Z", providers: new URL(url).searchParams.get("providers").split(",").map((name) => clone(lists[name] ?? failed(name, "unreachable"))) }) });
const isListUrl = (url) => /\/admin-ai-provider-models\?/.test(url);
const event = (w, type, init = {}) => new w.Event(type, { bubbles: true, ...init });
const key = (w, target, name) => target.dispatchEvent(new w.KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true }));

/** One picker on an empty page. */
function pickerPage({ lists = LISTS(), field = {}, request } = {}) {
  const dom = new JSDOM("<!doctype html><body><main></main></body>", { url: "http://localhost/ai-studio.html", runScripts: "outside-only", pretendToBeVisual: true });
  openDoms.add(dom);
  const w = dom.window, calls = [], changes = [];
  w.ENV = { SUPABASE_URL: TARGET };
  w.NilazaAdminSession = { userId: "u1", capabilities: ["ai.read", "ai.manage"] };
  w.NilazaAdminRequest = async (url, init, capability) => { calls.push({ url, method: init.method, capability }); return request ? request(url, calls.length) : listReply(url, lists); };
  w.eval(read("apps/admin/model-picker.js"));
  const api = w.NilazaModelPicker, main = w.document.querySelector("main");
  main.addEventListener("change", (e) => changes.push([e.target.id, e.target.value]));
  main.innerHTML = api.html({ id: "m", provider: "anthropic", value: "claude-sonnet-5-5", running: "claude-sonnet-5-5", label: "Model chính", ...field });
  const $ = (selector) => { const found = w.document.querySelector(selector); assert.ok(found, `missing ${selector}`); return found; };
  const type = (value) => { const input = $("#m-q"); input.value = value; input.dispatchEvent(event(w, "input")); };
  const options = () => [...w.document.querySelectorAll("[data-picker-option]")].map((item) => item.dataset.pickerOption);
  return { dom, w, api, main, calls, changes, $, type, options, text: () => main.textContent.replace(/\s+/g, " ") };
}

/** The whole AI Studio page with the picker, the provider table and the running routes. */
async function studio({ routes = [], history = [], classes = {}, providers, lists = LISTS(), post, storage, capabilities = ["ai.read", "ai.manage"], rpc, routerFailures = 0 } = {}) {
  const html = read("apps/admin/ai-studio.html").replace(/<script[^>]*>[\s\S]*?<\/script>/g, "");
  const dom = new JSDOM(html, { url: "http://localhost:4173/apps/admin/ai-studio.html", runScripts: "outside-only", pretendToBeVisual: true });
  openDoms.add(dom);
  const w = dom.window, posts = [];
  let routerGets = 0;
  w.crypto.randomUUID = randomUUID;
  w.ENV = { SUPABASE_URL: TARGET };
  w.NilazaAdminSession = { userId: "u1", capabilities };
  w.NilazaRequireCapability = async (capability) => capabilities.includes(capability);
  if (storage) w.localStorage.setItem(`nilaza.admin.aiStudio.draft.v2:u1:${encodeURIComponent(TARGET)}`, JSON.stringify(storage));
  const table = providers || ["openrouter", "anthropic", "gemini", "openai", "deepseek"].map((provider, index) => ({ provider, priority: index + 1, enabled: true, configured: true, circuitOpen: false, allowedDataClass: classes[provider] || "sensitive" }));
  w.NilazaAdminRpc = rpc || (async (name) => { if (name === "list_ai_providers") return clone(table); throw Error("unexpected"); });
  w.NilazaAdminRequest = async (url, init) => {
    if (isListUrl(url)) return listReply(url, lists);
    if (init.method === "POST") { const body = JSON.parse(init.body); posts.push(body); return post(body, posts.length); }
    if (routerGets++ < routerFailures) return { ok: false, status: 503, json: async () => ({}) };
    return { ok: true, status: 200, json: async () => clone({ status: "connected", contractVersion: "model_route_publish_v2", history, routes: routes.map((row, i) => ({ id: `00000000-0000-4000-8000-${String(i + 1).padStart(12, "0")}`, version: `v${i}`, status: "active", ...row })),
      providers: ["openrouter", "anthropic", "gemini", "openai"].map((provider) => ({ provider, configured: true })) }) };
  };
  for (const file of ["workflow-catalog", "workflow-view", "feedback-inbox", "model-picker", "model-providers", "app"]) w.eval(read(`apps/admin/${file}.js`));
  const $ = (selector) => { const found = w.document.querySelector(selector); assert.ok(found, `missing ${selector}`); return found; };
  const openFeature = async (id) => { $(`[data-feature="${id}"]`).click(); $('[data-detail="modelRouter"]').click(); await settle(dom); };
  const pick = async (id, code) => { $(`#${id}`).click(); $(`#${id}-tab-all`).click(); $(`[data-picker-option="${code}"]`).click(); await settle(dom); };
  const publish = async () => { $("#model-router-publish-config").click(); await settle(dom); const note = $("#publish-note"); note.value = "Đổi model để thử"; note.dispatchEvent(event(w, "input")); $("#confirm-publish").click(); await settle(dom); };
  await settle(dom);
  return { dom, w, doc: w.document, posts, routerGets: () => routerGets, $, openFeature, pick, publish, content: () => $("#detail-content").textContent.replace(/\s+/g, " ") };
}
const tarotRoute = { feature: "tarot_reading", primary_provider: "anthropic", primary_model: "claude-sonnet-5-5", fallback_provider: "openrouter", fallback_model: "deepseek/deepseek-v4.1-flash", published_at: "2026-11-30T05:00:00Z", temperature: 0.6, max_output_tokens: 2000 };
const receipt = (body, extra = {}) => ({ ok: true, status: 200, json: async () => ({ status: "published", contractVersion: "model_route_publish_v2", publishRequestId: body.publishRequestId, configId: "c1", version: body.version, configStatus: "active", modelCheck: "passed", ...extra,
  config: { id: "c1", feature: body.feature, version: body.version, status: "active", primary_provider: body.primary.provider, primary_model: body.primary.model, fallback_provider: body.fallback?.provider ?? null, fallback_model: body.fallback?.model ?? null, temperature: body.temperature, max_output_tokens: body.maxTokens, response_schema: body.responseSchema, fallback_when: body.fallbackWhen, safety_policy: body.safetyPolicy } }) });

test("picker helpers: search, nearest name, numbers, list state and code state", () => {
  const { api } = pickerPage();
  const ids = (query) => api.searchModels(anthropic, query).map((item) => item.id).join();
  assert.equal(ids("SONNET 5.5"), "claude-sonnet-5-5"); assert.equal(ids("haiku-4"), "claude-haiku-4-5"); assert.equal(ids("sonet"), ""); assert.equal(ids(" ").split(",").length, 4);
  assert.equal(api.searchModels([m("x", "Mẫu Đẹp")], "mau dep").length, 1, "accents do not matter");
  assert.equal(api.nearestModel(anthropic, "sonet").id, "claude-sonnet-5-5"); assert.equal(api.nearestModel(anthropic, "zzzzzz"), null);
  assert.equal(api.formatPrice(3, 15), "vào 3,00 · ra 15,00 US$"); assert.equal(api.formatPrice(null, null), "không rõ"); assert.equal(api.formatPrice(0.075, null), "vào 0,075 · ra không rõ US$");
  assert.equal(api.formatContext(200000), "200.000 token"); assert.equal(api.formatContext(null), "không rõ");
  const now = new Date(2026, 11, 24, 15, 0).getTime(), at = (day, hour, minute) => new Date(2026, 11, day, hour, minute).toISOString();
  assert.equal(api.formatTime(at(24, 14, 2), now), "14:02"); assert.equal(api.formatTime(at(23, 9, 40), now), "09:40 hôm qua"); assert.equal(api.formatTime(at(20, 9, 40), now), "09:40 ngày 20/12"); assert.equal(api.formatTime(null), "");
  assert.equal(api.viewState(undefined), "loading");
  for (const state of ["ok", "stale"]) { assert.equal(api.viewState({ state, models: anthropic }), state); assert.equal(api.viewState({ state, models: [] }), "unreachable"); }
  for (const state of ["not_configured", "bad_key", "no_credit", "unreachable"]) assert.equal(api.viewState({ state, models: [] }), state);
  const entry = { state: "ok", models: anthropic, truncated: false };
  assert.equal(api.codeStateIn(entry, "claude-sonnet-5-5"), "listed"); assert.equal(api.codeStateIn(entry, "gone"), "missing");
  assert.equal(api.codeStateIn({ ...entry, truncated: true }, "gone"), "unknown", "a list cut short proves nothing"); assert.equal(api.codeStateIn({ state: "bad_key", models: [] }, "gone"), "unknown");
  assert.equal(api.cheaperTimes({ inputPerMillion: 3 }, { inputPerMillion: 0.15 }), 20); assert.equal(api.cheaperTimes({ inputPerMillion: 3 }, { inputPerMillion: 1 }), null); assert.equal(api.cheaperTimes({ inputPerMillion: 3 }, { inputPerMillion: null }), null);
});

test("picker S1: one read per list, two tabs, labels, prices, notes; no way to type a code", async () => {
  const h = pickerPage();
  assert.match(h.text(), /Đang lấy…/);
  await settle(h.dom);
  assert.deepEqual(h.calls, [{ url: `${TARGET}/functions/v1/admin-ai-provider-models?providers=anthropic`, method: "GET", capability: "ai.read" }]);
  assert.match(h.$("#m").textContent, /Claude Sonnet 5\.5\s*claude-sonnet-5-5/);
  h.$("#m").click();
  assert.equal(h.$("#m").getAttribute("aria-expanded"), "true");
  assert.deepEqual(h.options(), ["claude-sonnet-5-5"]);
  assert.match(h.text(), /Danh sách của Anthropic · 1 model gợi ý/); assert.match(h.text(), /Gợi ý của Nilaza 1/); assert.match(h.text(), /Tất cả 4/);
  h.$("#m-tab-all").click();
  assert.equal(h.options().length, 4);
  assert.match(h.text(), /Đang dùng/); assert.match(h.text(), /Mới/); assert.match(h.text(), /Sắp ngừng · 28\/02\/2099/); assert.match(h.text(), /vào 3,00 · ra 15,00 US\$/);
  assert.match(h.text(), /không rõ” thay vì đoán/); assert.match(h.text(), /Giá tham khảo, kiểm lại ở nhà cung cấp/);
  assert.match(h.text(), /Giá là chi phí nhà vận hành, không phải giá gói của khách; đổi model không đổi giá hay hạn mức của khách/);
  h.type("tu-go-mot-ma"); key(h.w, h.$("#m-q"), "Enter");
  assert.deepEqual(h.changes, [], "typed text never becomes a code");
  assert.equal(h.$("#m").value, "claude-sonnet-5-5");
  assert.equal(h.main.querySelectorAll("input").length, 1, "the only text field is the search");
});

test("picker keyboard and roles: arrows, Enter, Escape, tabs; focus returns to the button; the page's own shortcuts stay quiet", async () => {
  const h = pickerPage();
  await settle(h.dom);
  let pageKeys = 0; h.w.document.addEventListener("keydown", () => { pageKeys += 1; });
  h.$("#m").focus(); key(h.w, h.$("#m"), "ArrowDown");
  const input = h.$("#m-q");
  assert.equal(h.w.document.activeElement, input);
  assert.equal(input.getAttribute("role"), "combobox"); assert.equal(input.getAttribute("aria-expanded"), "true"); assert.equal(input.getAttribute("aria-controls"), "m-list");
  assert.equal(h.$("#m-list").getAttribute("role"), "listbox"); assert.equal(h.$('label[for="m-q"]').textContent, "Tìm theo tên hoặc mã");
  assert.equal(input.getAttribute("aria-activedescendant"), "m-o0"); assert.equal(h.$("#m-o0").getAttribute("aria-selected"), "true");
  h.$("#m-tab-suggested").focus(); key(h.w, h.$("#m-tab-suggested"), "ArrowRight");
  assert.equal(h.w.document.activeElement.id, "m-tab-all"); assert.equal(h.$("#m-tab-all").getAttribute("aria-selected"), "true");
  h.$("#m-q").focus(); key(h.w, h.$("#m-q"), "ArrowDown");
  assert.equal(h.$("#m-q").getAttribute("aria-activedescendant"), "m-o1");
  key(h.w, h.$("#m-q"), "Enter");
  assert.deepEqual(h.changes, [["m", "claude-opus-5-5"]]);
  assert.equal(h.main.querySelector(".a5-pop"), null); assert.equal(h.w.document.activeElement.id, "m");
  assert.match(h.text(), /Đã chọn Claude Opus 5\.5, chưa phát hành/);
  h.$("#m").click(); key(h.w, h.$("#m-q"), "Escape");
  assert.equal(h.main.querySelector(".a5-pop"), null); assert.equal(h.w.document.activeElement.id, "m");
  assert.equal(pageKeys, 0);
});

// jsdom does not move focus on a mouse press, so this states the rule a real browser needs: the list itself can take
// focus. Without tabindex the press went to the Studio tab panel (tabindex=0), the list closed and the click was lost (29/12).
test("picker mouse: the list takes focus itself, so a press on a row does not close it before the click", async () => {
  const h = pickerPage();
  await settle(h.dom);
  h.$("#m").click();
  h.$("#m-tab-all").click();
  const list = h.$(".a5-pop");
  assert.equal(list.getAttribute("tabindex"), "-1");
  list.focus();
  assert.equal(h.w.document.activeElement, list);
  const other = h.options().find((code) => code !== "claude-sonnet-5-5");
  h.$(`[data-picker-option="${other}"]`).click();
  assert.deepEqual(h.changes, [["m", other]]);
});

test("picker S3: nothing found says so, offers the nearest name, clearing and the whole list", async () => {
  const h = pickerPage();
  await settle(h.dom);
  h.$("#m").click(); h.type("sonet");
  assert.match(h.text(), /Không có model nào khớp “sonet”/); assert.match(h.text(), /Xem tất cả \(4\)/); assert.match(h.text(), /Có phải bạn muốn Claude Sonnet 5\.5/);
  h.$("[data-picker-near]").click();
  assert.deepEqual(h.options(), ["claude-sonnet-5-5"]);
  h.type("zzzz"); h.$("[data-picker-clear]").click(); assert.equal(h.$("#m-q").value, "");
  h.type("zzzz"); h.$("[data-picker-all]").click(); assert.equal(h.options().length, 4);
});

test("picker S4-S8: each provider state has its own words, no list means no change and no typing", async () => {
  const cases = { not_configured: [/Chưa có khóa của Anthropic trên máy chủ/, /màn này không nhận và không hiện khóa/], bad_key: [/Anthropic không nhận khóa hiện tại/, /Sai khóa/], no_credit: [/đã hết số dư/, /Hết tiền/], unreachable: [/Chưa có danh sách để chọn/, /Chưa chọn được/, /Không có ô gõ mã/] };
  for (const [state, words] of Object.entries(cases)) {
    const h = pickerPage({ lists: { anthropic: failed("anthropic", state) } });
    await settle(h.dom); h.$("#m").click();
    for (const word of words) assert.match(h.text(), word, state);
    assert.equal(h.options().length, 0); assert.equal(h.main.querySelector("input"), null, `${state}: no field to type in`);
    assert.equal(h.$("#m").value, "claude-sonnet-5-5", "the current code stays"); assert.equal(h.api.codeState("anthropic", "claude-sonnet-5-5"), "unknown");
  }
  for (const request of [async () => ({ ok: false, status: 404, json: async () => ({}) }), async () => { throw Error("network"); }, async () => ({ ok: true, status: 200, json: async () => ({ status: "connected", routes: [] }) })]) {
    const h = pickerPage({ request });
    await settle(h.dom); h.$("#m").click();
    assert.match(h.text(), /Model đang chạy vẫn giữ nguyên/, "function not deployed, no network or a wrong answer");
  }
});

test("picker S7 and refresh: an old list is marked and usable; Làm mới asks the server again and keeps the list on failure", async () => {
  const old = pickerPage({ lists: { anthropic: list("anthropic", anthropic, { state: "stale" }) } });
  await settle(old.dom); old.$("#m").click();
  assert.match(old.text(), /Danh sách đã lưu của Anthropic/); assert.match(old.text(), /Không gọi được Anthropic lúc này/); assert.ok(old.options().length);
  const h = pickerPage({ request: async (url, count) => count === 1 ? listReply(url, LISTS()) : { ok: false, status: 500, json: async () => ({}) } });
  await settle(h.dom); h.$("#m").click(); h.$(".a5-foot [data-picker-reload]").click();
  await settle(h.dom);
  assert.match(h.calls[1].url, /\?providers=anthropic&refresh=1$/);
  assert.match(h.text(), /Danh sách đã lưu/); assert.ok(h.options().length);
  h.main.innerHTML = h.api.html({ id: "m", provider: "anthropic", value: "claude-sonnet-5-5", label: "Model" }); await settle(h.dom);
  assert.equal(h.calls.length, 2, "a list in memory is not read again");
});

test("picker S9, S10 and S14: a removed code is flagged, a retiring one is only a reminder, a viewer can read but not choose", async () => {
  const gone = pickerPage({ field: { value: "claude-old-1", running: "claude-old-1" } });
  await settle(gone.dom);
  assert.match(gone.text(), /Không còn trong danh sách của nhà cung cấp/); assert.ok(gone.$("#m").hasAttribute("data-err")); assert.equal(gone.api.codeState("anthropic", "claude-old-1"), "missing");
  const retiring = pickerPage({ field: { value: "claude-haiku-4-5" } });
  await settle(retiring.dom);
  assert.match(retiring.text(), /sắp ngừng ngày 28\/02\/2099/); assert.match(retiring.text(), /Không chặn phát hành/); assert.equal(retiring.api.codeState("anthropic", "claude-haiku-4-5"), "listed");
  const viewer = pickerPage({ field: { readonly: true } });
  await settle(viewer.dom); viewer.$("#m").click(); viewer.$("#m-tab-all").click();
  assert.match(viewer.text(), /Bạn chỉ xem danh sách/);
  viewer.$('[data-picker-option="claude-opus-5-5"]').click(); viewer.$("#m-q").focus(); key(viewer.w, viewer.$("#m-q"), "ArrowDown"); key(viewer.w, viewer.$("#m-q"), "Enter");
  assert.deepEqual(viewer.changes, []);
});

test("picker escapes everything a provider sends", async () => {
  const h = pickerPage({ lists: { anthropic: list("anthropic", [m("evil-model", EVIL), m('x"><b id="broke">', "Tên thường")]) }, field: { value: "evil-model" } });
  await settle(h.dom); h.$("#m").click(); h.$("#m-tab-all").click(); h.type("img");
  assert.equal(h.main.querySelector("img, #broke"), null); assert.equal(h.w.hacked, undefined); assert.match(h.main.textContent, /<img src=x/);
});

test("data classes: the browser copy equals provider-registry.ts, and the warning matches what the router does", () => {
  const { api } = pickerPage(), source = read("supabase/functions/_shared/provider-registry.ts"), router = read("supabase/functions/_shared/model-router.ts");
  const block = source.match(/export const FEATURE_DATA_CLASS[^=]*= \{([\s\S]*?)\n\};/)[1];
  assert.deepEqual(clone(api.FEATURE_CLASS), Object.fromEntries([...block.matchAll(/^\s+(\w+): "(\w+)"/gm)].map((match) => [match[1], match[2]])));
  const rank = source.match(/export const DATA_CLASS_RANK[^=]*= \{([^}]*)\}/)[1];
  assert.deepEqual(clone(api.RANK), Object.fromEntries([...rank.matchAll(/(\w+): (\d)/g)].map((match) => [match[1], Number(match[2])])));
  assert.match(source, /FEATURE_DATA_CLASS\[feature\] \?\? "sensitive"/); assert.equal(api.featureClass("chua_biet"), "sensitive");
  // The data-class check lives in the step chain only. If it moves to every route, the "vẫn chạy" text must change.
  assert.equal(router.match(/DATA_CLASS_RANK\[policy\.allowedDataClass\]/g).length, 1);
  assert.ok(router.indexOf("DATA_CLASS_RANK[policy.allowedDataClass]") > router.indexOf("async function runStepChain()"));
  assert.match(router, /if \(route\.steps\?\.length\) \{\s*return await runStepChain\(\);/);
  const base = { provider: "anthropic", providerClass: "personal", feature: "oracle_router" };
  assert.match(api.classWarning({ ...base, chained: true, receiver: "deepseek" }).title, /^Bước này sẽ bị bỏ qua: Anthropic đang ở mức dữ liệu “personal”, tính năng này cần “sensitive”\. Người dùng thực nhận: DeepSeek\.$/);
  assert.match(api.classWarning({ ...base, chained: false }).body, /vẫn được gửi tới Anthropic/); assert.doesNotMatch(api.classWarning({ ...base, chained: false }).title, /bỏ qua/);
  assert.equal(api.classWarning({ ...base, feature: "tarot_reading", chained: true }), null); assert.equal(api.classWarning({ ...base, providerClass: undefined, chained: true }), null);
});

test("session guard: the list endpoint takes only its own query, with ai.read; every other query stays refused", async () => {
  const calls = [];
  const client = { auth: { getUser: async () => ({ data: { user: { id: "A" } } }), getSession: async () => ({ data: { session: { user: { id: "A" }, access_token: "t" } } }) }, rpc: async () => ({ data: { userId: "A", roles: ["owner"], capabilities: ["ai.read", "ai.manage"] } }) };
  const w = { ENV: { SUPABASE_URL: TARGET, SUPABASE_ANON_KEY: "public-test-key" }, supabase: { createClient: () => client }, addEventListener() {} };
  w.top = {}; w.self = w;
  const context = { window: w, document: { hidden: false, documentElement: { dataset: {} }, addEventListener() {} }, location: { pathname: "/ai-studio.html" }, URL, Headers, setTimeout, clearTimeout, fetch: async (...args) => { calls.push(args); return { ok: true }; } };
  vm.runInNewContext(read("apps/admin/admin-access.js"), context); vm.runInNewContext(read("apps/admin/workspace-guard.js"), context);
  await w.NilazaAdminSessionPromise;
  const url = `${TARGET}/functions/v1/admin-ai-provider-models`;
  for (const query of ["", "?providers=anthropic", "?providers=openrouter,anthropic,gemini,openai,deepseek&refresh=1"]) await w.NilazaAdminRequest(url + query, { method: "GET" }, "ai.read");
  assert.equal(calls.length, 3); assert.equal(calls[2][0], `${url}?providers=openrouter,anthropic,gemini,openai,deepseek&refresh=1`);
  for (const query of ["?providers=other", "?refresh=1", "?providers=anthropic&refresh=2", "?providers=anthropic&next=https://x.test", "?providers=anthropic#a"]) await assert.rejects(w.NilazaAdminRequest(url + query, { method: "GET" }, "ai.read"), /Untrusted/, query);
  await assert.rejects(w.NilazaAdminRequest(`${url}?providers=anthropic`, { method: "POST" }, "ai.manage"), /Untrusted/);
  await assert.rejects(w.NilazaAdminRequest(`${url}?providers=anthropic`, { method: "GET" }, "ai.manage"), /Untrusted/);
  await assert.rejects(w.NilazaAdminRequest(`${TARGET}/functions/v1/admin-model-router-config?providers=anthropic`, { method: "GET" }, "ai.read"), /Untrusted/);
  assert.equal(calls.length, 3);
});

test("opening the route editor reads the running route once when the check on page load had failed; the key label says unchecked, not missing", async () => {
  const h = await studio({ routes: [tarotRoute], routerFailures: 1 });
  assert.equal(h.routerGets(), 1, "the check on page load ran and failed");
  await h.openFeature("tarot_reading");
  assert.equal(h.routerGets(), 2, "opening the page checks once more");
  assert.match(h.$("#model-live-card").textContent, /Đang chạy thật[\s\S]*Claude Sonnet 5\.5/);
  assert.doesNotMatch(h.$("#provider-select option[value=anthropic]").textContent, /chưa có khóa|chưa kiểm tra/, "anthropic has a key and the check has answered");
});

test("when every check fails the route editor does not loop, and the label says the keys are unchecked", async () => {
  const h = await studio({ routes: [tarotRoute], routerFailures: 99 });
  await h.openFeature("tarot_reading");
  await h.openFeature("tarot_reading");
  assert.equal(h.routerGets(), 2, "one automatic retry per scope, no loop");
  const label = h.$("#provider-select option[value=anthropic]").textContent;
  assert.match(label, /chưa kiểm tra khóa/); assert.doesNotMatch(label, /chưa có khóa/);
  assert.match(h.$("#model-live-card").textContent, /Chưa tải được bản đang chạy/);
});

test("route editor: running card, draft card with what it was, price note, and Bỏ nháp goes back to the running route", async () => {
  const h = await studio({ routes: [tarotRoute] });
  await h.openFeature("tarot_reading");
  assert.match(h.$("#model-live-card").textContent, /Đang chạy thật[\s\S]*Claude Sonnet 5\.5[\s\S]*DeepSeek V4\.1 Flash[\s\S]*Phát hành 30\/11 · app đang dùng bản này/);
  assert.equal(h.doc.querySelector("#model-draft-card"), null);
  assert.match(h.$("#fallback-price-note").textContent, /rẻ hơn khoảng 20 lần/);
  assert.match(h.content(), /Dự phòng chỉ chạy khi bước chính lỗi hoặc bị bỏ qua\./); assert.match(h.content(), /Mỗi lần dùng dự phòng được ghi vào Nhật ký AI\./);
  await h.pick("model-select", "claude-opus-5-5");
  const draft = h.$("#model-draft-card").textContent.replace(/\s+/g, " ");
  assert.match(draft, /bản nháp chưa phát hành/); assert.match(draft, /Claude Opus 5\.5/); assert.match(draft, /\(trước: Claude Sonnet 5\.5\)/); assert.match(draft, /Lưu nháp lúc \d\d:\d\d/); assert.match(draft, /app chưa dùng bản này/);
  assert.equal(h.doc.querySelector("#fallback-price-note"), null, "no listed price, no claim about price");
  h.$("#model-draft-discard").click(); await settle(h.dom);
  assert.equal(h.doc.querySelector("#model-draft-card"), null); assert.equal(h.$("#model-select").value, "claude-sonnet-5-5"); assert.equal(h.posts.length, 0);
  assert.equal(JSON.parse(h.w.localStorage.getItem(`nilaza.admin.aiStudio.draft.v2:u1:${encodeURIComponent(TARGET)}`)).tarot_reading, undefined);
});

test("route editor: only listed codes are saved, a removed code blocks publishing, a new provider starts from a suggestion", async () => {
  const h = await studio({ routes: [{ ...tarotRoute, primary_model: "claude-gone-1" }] });
  await h.openFeature("tarot_reading");
  assert.match(h.$("#model-route-blocked").textContent, /Chọn lại model ở bước chính/);
  assert.equal(h.$("#model-router-publish-config").disabled, true); assert.equal(h.$("#publish-button").disabled, true);
  const button = h.$("#model-select"); button.value = "go-tay-1"; button.dispatchEvent(event(h.w, "change"));
  assert.equal(h.$("#model-select").value, "claude-gone-1"); assert.equal(h.doc.querySelector("#model-draft-card"), null);
  const provider = h.$("#provider-select"); provider.value = "openrouter"; provider.dispatchEvent(event(h.w, "change")); await settle(h.dom);
  assert.equal(h.$("#model-select").value, "deepseek/deepseek-v4.1-flash"); assert.equal(h.$("#model-router-publish-config").disabled, false);
  const none = h.$("#provider-select"); none.value = "gemini"; none.dispatchEvent(event(h.w, "change")); await settle(h.dom);
  assert.equal(h.$("#model-select").value, "", "no list, no guess"); assert.equal(h.$("#model-router-publish-config").disabled, true);
});

test("publish: the request contract is unchanged; success shows the result card, and an unchecked code says so", async () => {
  for (const modelCheck of ["passed", "skipped"]) {
    const h = await studio({ routes: [tarotRoute], post: async (body) => receipt(body, { modelCheck }) });
    const scrolled = []; h.w.Element.prototype.scrollIntoView = function () { scrolled.push(this.id); };
    await h.openFeature("tarot_reading"); await h.pick("model-select", "claude-opus-5-5");
    h.$("#model-draft-publish").click(); await settle(h.dom);
    assert.match(h.$("#publish-model-review").textContent, /Claude Sonnet 5\.5[\s\S]*Claude Opus 5\.5/); h.$("#cancel-publish").click();
    await h.publish();
    assert.deepEqual(Object.keys(h.posts[0]).sort(), ["contractVersion", "expectedActiveId", "fallback", "fallbackWhen", "feature", "maxTokens", "primary", "publishRequestId", "responseSchema", "safetyPolicy", "status", "temperature", "version"].sort());
    assert.deepEqual(h.posts[0].primary, { provider: "anthropic", model: "claude-opus-5-5" });
    assert.match(h.$("#model-route-result").textContent, /Đã phát hành, có hiệu lực trong khoảng 1 phút/);
    assert.equal(/Chưa kiểm được mã với nhà cung cấp/.test(h.$("#model-route-result").textContent), modelCheck === "skipped");
    assert.ok(scrolled.includes("model-route-result")); assert.equal(h.doc.querySelector("#model-draft-card"), null);
  }
});

test("publish 422: the dialog names the code in plain words, offers the closest one, and nothing is sent until reviewed again", async () => {
  const h = await studio({ routes: [tarotRoute], post: async (body, count) => count === 1 ? { ok: false, status: 422, json: async () => ({ error: "model_not_listed", code: "model_not_listed", provider: "anthropic", model: body.primary.model, closest: ["claude-haiku-4-5"] }) } : receipt(body) });
  await h.openFeature("tarot_reading"); await h.pick("model-select", "claude-opus-5-5"); await h.publish();
  assert.equal(h.$("#modal").hidden, false);
  assert.match(h.$("#publish-dialog").textContent, /Mã “claude-opus-5-5” không có trong danh sách của Anthropic/); assert.match(h.$("#publish-dialog").textContent, /Bản đang chạy vẫn giữ nguyên/);
  assert.equal(h.$("#confirm-publish").disabled, true);
  h.$("#model-use-closest").click(); await settle(h.dom);
  assert.equal(h.$("#modal").hidden, true); assert.equal(h.$("#model-select").value, "claude-haiku-4-5"); assert.equal(h.posts.length, 1);
  await h.publish();
  assert.equal(h.posts.length, 2); assert.equal(h.posts[1].primary.model, "claude-haiku-4-5"); assert.notEqual(h.posts[1].publishRequestId, h.posts[0].publishRequestId);
  assert.equal(h.$("#publish-warning").hidden, false, "the normal dialog is complete again");
});

test("S12: a plain route says the data is still sent; a chain says the step is skipped and who answers", async () => {
  const chain = { feature: "oracle_router", primary_provider: "anthropic", primary_model: "claude-sonnet-5-5", steps: [{ provider: "anthropic", model: "claude-sonnet-5-5", timeout_ms: 20000 }, { provider: "openrouter", model: "deepseek/deepseek-v4.1-flash", timeout_ms: 20000 }] };
  const h = await studio({ routes: [{ ...tarotRoute, feature: "persona_chat" }, chain], classes: { anthropic: "personal" } });
  await h.openFeature("persona_chat");
  assert.match(h.$('[data-class-warning="sent"]').textContent, /vẫn được gửi tới Anthropic/); assert.equal(h.$('[data-class-warning] a').getAttribute("href"), "#providers");
  await h.openFeature("oracle_router");
  assert.match(h.$('[data-class-warning="skipped"]').textContent, /Bước này sẽ bị bỏ qua[\s\S]*Người dùng thực nhận: OpenRouter/);
  await h.openFeature("tarot_reading");
  assert.equal(h.doc.querySelector("[data-class-warning]"), null);
});

test("S16 strip: counts running chains skipped for data class, private talk first; drafts line; no close button; nothing false when classes are unread", async () => {
  const steps = (provider) => [{ provider, model: "x", timeout_ms: 1000 }, { provider: "openrouter", model: "deepseek/deepseek-v4.1-flash", timeout_ms: 1000 }];
  const routes = [{ feature: "tarot_note", primary_provider: "deepseek", primary_model: "x", steps: steps("deepseek") }, { feature: "oracle_router", primary_provider: "anthropic", primary_model: "x", steps: steps("anthropic") }, { ...tarotRoute, feature: "persona_chat" }];
  const classes = { anthropic: "personal", deepseek: "public" };
  const h = await studio({ routes, classes, storage: { persona_chat: { provider: "openrouter", model: "deepseek/deepseek-v4.1-flash", fallbackProvider: "", fallbackModel: "" } } });
  const strip = h.$("#data-class-strip");
  assert.match(strip.textContent, /Có 2 tính năng đang chạy dự phòng vì mức dữ liệu/, "the plain persona route is not on its fallback");
  assert.deepEqual([...strip.querySelectorAll("li")].map((item) => [item.querySelector(".nm").textContent, item.querySelector(".a5-chip").textContent]), [["Oracle", "tâm sự"], ["Ghi chú riêng Tarot", "cá nhân"]]);
  assert.match(strip.textContent, /Bản nháp chưa phát hành: 1 tính năng \(Trò chuyện với người dẫn\)/); assert.equal([...strip.querySelectorAll("button")].some((item) => /đóng|×/i.test(item.textContent)), false);
  strip.querySelector("[data-strip-feature]").click(); await settle(h.dom);
  assert.match(h.$('[data-class-warning="skipped"]').textContent, /Người dùng thực nhận: OpenRouter/);
  const unread = await studio({ routes, rpc: async () => { throw Error("offline"); } });
  assert.match(unread.$("#data-class-strip").textContent, /^Chưa kiểm được mức dữ liệu/); assert.equal(unread.doc.querySelector(".a5-fbk"), null);
  const fine = await studio({ routes });
  assert.equal(fine.$("#data-class-strip").textContent, "");
});

test("viewer: lists open for reading, every route control is off and there is no publish button", async () => {
  const h = await studio({ routes: [tarotRoute], capabilities: ["ai.read"] });
  await h.openFeature("tarot_reading");
  assert.equal([...h.doc.querySelectorAll(".model-route-form select, .model-route-form input")].every((item) => item.disabled), true);
  assert.equal(h.doc.querySelector("#model-router-publish-config, #model-draft-publish"), null); assert.match(h.content(), /Bạn chỉ xem\. Lưu nháp và phát hành cần quyền quản lý AI/);
  h.$("#model-select").click(); assert.match(h.$("#model-select-pop").textContent, /\(chỉ xem\)/);
});

test("wiring: script order, styles, and no typed model code left in the three hosts", () => {
  const html = read("apps/admin/ai-studio.html"), at = (name) => html.indexOf(`<script src="./${name}">`);
  assert.ok(at("model-picker.js") > 0);
  for (const host of ["model-providers.js", "persona-model-tiers.js", "app.js"]) assert.ok(at("model-picker.js") < at(host), host);
  assert.match(html, /href="\.\/model-picker\.css"/);
  assert.match(read("apps/admin/workspace-guard.js"), /"\/functions\/v1\/admin-ai-provider-models": \{ GET: "ai\.read" \}/);
  assert.doesNotMatch(read("apps/admin/app.js"), /data-add-custom-model|datalist|<input id="(?:fallback-)?model-select"/);
  assert.doesNotMatch(read("apps/admin/persona-model-tiers.js"), /<input[^>]*:model"/);
});
