// Bộ chọn hạng, giai đoạn quan sát (lô 1a, Owner approved the design 16/12/2026): the Admin tab edits one small versioned
// setting (Lưu nháp / Xem lại & phát hành) and shows aggregate results. The client validator returns the SQL validator's codes,
// the page never writes outside the RPC allow-list, and a blocked button always explains itself.
import assert from "node:assert/strict";
import fs from "node:fs";
import test, { after } from "node:test";
import { JSDOM } from "jsdom";

const read = (file) => fs.readFileSync(file, "utf8");
const openDoms = new Set();
after(() => { for (const dom of openDoms) dom.window.close(); });
const tick = (dom) => new Promise((resolve) => dom.window.setTimeout(resolve, 0));
const drain = async (dom) => { for (let i = 0; i < 14; i += 1) await tick(dom); };
const SQL = read("supabase/migrations/20261218090000_persona_router_observe.sql");
const SEED = JSON.parse(read("apps/admin/generated/content-seed.json"));
const clone = (value) => JSON.parse(JSON.stringify(value));
const row = (status, version, config, extra = {}) => ({ id: `r${version}`, version, status, config, note: "Ghi chú thử", createdAt: "2026-12-18T01:00:00Z", ...(status === "active" ? { publishedAt: "2026-12-18T02:00:00Z" } : {}), ...extra });
const HIDDEN_RESULTS = { windowDays: 7, hiddenBelow: 10, hidden: true, turns: null, measured: null, byPersona: [] };
const LIVE_RESULTS = {
  windowDays: 7, hiddenBelow: 10, hidden: false, turns: 400, measured: 40, needsDepth: 10, appliedDeep: 20, differs: 8,
  byPersona: [
    { slug: "figure-laozi", appliedTier: "deep_knowledge", hidden: false, n: 25, raisePct: 4, lowerPct: 20 },
    { slug: "figure-sun-tzu", appliedTier: "standard", hidden: true }
  ]
};

function harness({ capabilities = ["ai.read", "ai.manage"], rows = [], results = HIDDEN_RESULTS, rpc } = {}) {
  const dom = new JSDOM('<!doctype html><body><main id="mp"></main></body>', { url: "http://localhost/ai-studio.html#router-observe", runScripts: "outside-only", pretendToBeVisual: true });
  openDoms.add(dom);
  const w = dom.window, c = w.document.querySelector("main"), rpcs = [];
  w.ENV = { SUPABASE_URL: "https://etfajmrwyywokgafzxsb.supabase.co", SUPABASE_ANON_KEY: "public-test" };
  w.NilazaAdminTransportTarget = "https://etfajmrwyywokgafzxsb.supabase.co";
  w.NilazaAdminSession = { userId: "user-router", capabilities };
  w.NilazaRequireCapability = async (capability) => w.NilazaAdminSession?.capabilities.includes(capability);
  w.fetch = async (url) => String(url).includes("content-seed.json") ? { ok: true, json: async () => clone(SEED) } : { ok: false, json: async () => ({}) };
  w.NilazaAdminRpc = async (...args) => {
    rpcs.push(clone(args));
    if (rpc) { const handled = await rpc(...args); if (handled !== undefined) return handled; }
    if (args[0] === "get_ai_persona_router_observe") return clone(rows);
    if (args[0] === "get_ai_persona_router_observe_results") return clone(results);
    if (args[0] === "save_ai_persona_router_observe_draft") return row("draft", 2, args[1].config_input, { note: args[1].note_input });
    if (args[0] === "publish_ai_persona_router_observe") {
      const draft = rows.find((item) => item.status === "draft");
      return { ...draft, status: "active", note: args[1].note_input, publishedAt: "2026-12-18T04:00:00Z", archivedVersion: 1 };
    }
    throw Object.assign(Error("unexpected"), { code: "" });
  };
  w.eval(read("apps/admin/env-band.js"));
  w.eval(read("apps/admin/unsaved-changes.js"));
  w.eval(read("apps/admin/persona-router-observe.js"));
  w.NilazaPersonaRouterObserve.mount(c);
  return { dom, w, c, rpcs, api: w.NilazaPersonaRouterObserve, calls: (name) => rpcs.filter((item) => item[0] === name) };
}
const $ = (h, selector) => { const element = h.c.querySelector(selector); assert.ok(element, `missing ${selector}`); return element; };
const has = (h, selector) => Boolean(h.c.querySelector(selector));
const click = (h, selector) => $(h, selector).click();
const choose = (h, selector, value) => { const field = $(h, selector); field.value = value; field.dispatchEvent(new h.w.Event("change", { bubbles: true })); };
const toggle = (h, selector, checked) => { const field = $(h, selector); field.checked = checked; field.dispatchEvent(new h.w.Event("change", { bubbles: true })); };
const setValue = (h, selector, value) => { const field = $(h, selector); field.value = value; field.dispatchEvent(new h.w.Event("input", { bubbles: true })); };

test("router observe: client validator returns the SQL validator's codes and the SQL stays additive and locked down", () => {
  const h = harness();
  const { defaultConfig } = h.api;
  const validate = (config) => [...h.api.validate(config)];
  assert.deepEqual(validate(defaultConfig()), []);
  assert.deepEqual(validate({ enabled: true, samplePercent: 10 }), []);
  assert.deepEqual(validate({ enabled: false, samplePercent: 0 }), []);
  assert.deepEqual(validate(null), ["config_not_object"]);
  assert.deepEqual(validate({ enabled: "yes", samplePercent: 10 }), ["enabled"]);
  assert.deepEqual(validate({ enabled: true, samplePercent: 0 }), ["samplePercent_when_enabled"]);
  assert.deepEqual(validate({ enabled: true, samplePercent: 101 }), ["samplePercent"]);
  assert.deepEqual(validate({ enabled: true, samplePercent: 5.5 }), ["samplePercent"]);
  assert.deepEqual(validate({ enabled: true }), ["samplePercent"]);
  assert.deepEqual(validate({ enabled: true, samplePercent: 10, policyNoted: "x" }), ["policyNoted"]);
  assert.deepEqual(validate({ enabled: true, samplePercent: 10, extra: 1 }), ["unknown_key:extra"]);
  for (const code of ["config_not_object", "unknown_key:", "'enabled'", "'samplePercent'", "samplePercent_when_enabled", "'policyNoted'"]) assert.ok(SQL.includes(code), `SQL lacks ${code}`);
  // The SQL file only adds; it must not touch an existing table or function.
  assert.doesNotMatch(SQL, /\b(drop|truncate)\s+(table|function|schema)/i);
  assert.doesNotMatch(SQL, /\balter\s+table\s+public\.(?!ai_persona_router_observe\b)/i);
  assert.match(SQL, /revoke all on table public\.ai_persona_router_observe from public, anon, authenticated, service_role/);
  assert.match(SQL, /grant select on table public\.ai_persona_router_observe to service_role/);
  assert.match(SQL, /enable row level security/);
  for (const name of ["get_ai_persona_router_observe()", "save_ai_persona_router_observe_draft(jsonb,text)", "publish_ai_persona_router_observe(integer,text)", "get_ai_persona_router_observe_results(integer)"]) {
    assert.ok(SQL.includes(`public.${name}`), `SQL lacks ${name}`);
  }
  assert.match(SQL, /publish_ai_persona_router_observe[\s\S]*has_capability\('ai\.manage'\)/);
  assert.match(SQL, /having|count\(\*\) < 10|measured < 10/);
  // Results never carry an account or message text.
  const start = SQL.indexOf("create function public.get_ai_persona_router_observe_results");
  const results = SQL.slice(start, SQL.indexOf("comment on function public.save_ai_persona_router_observe_draft"));
  assert.ok(start > 0 && results.length > 500);
  assert.doesNotMatch(results, /user_id|message_text|content/);
});

test("router observe: no published version shows Tắt, a draft chip, hidden results and the no-effect lock", async () => {
  const h = harness();
  await drain(h.dom);
  assert.match($(h, "[data-pro-running]").textContent, /Hiện đang chạy: Tắt/);
  assert.match($(h, "[data-pro-chip]").textContent, /Không có nháp/);
  assert.match($(h, "[data-pro-lock]").textContent, /Không ảnh hưởng người dẫn|Không ảnh hưởng người dùng/);
  assert.match($(h, "[data-pro-lock]").textContent, /không cần deploy/);
  assert.match($(h, "[data-pro-policy-sentence]").textContent, /câu trả lời không thay đổi/);
  assert.match($(h, "[data-pro-results-hidden]").textContent, /dưới 10/);
  assert.match($(h, "[data-pro-nothing]").textContent, /Chưa kết luận gì/);
  assert.ok(has(h, "[data-pro-gemini] button[disabled]"), "Gemini button must stay locked");
  assert.match($(h, "[data-pro-gemini]").textContent, /Chưa bật/);
  assert.doesNotMatch($(h, "[data-pro-gemini]").textContent, /báo trước|thông báo cho người dùng/i);
});

test("router observe: toggling, picking a sample and saving sends only the setting; the blocked review button explains itself", async () => {
  const h = harness({ rows: [] });
  await drain(h.dom);
  toggle(h, "[data-pro-enabled]", true);
  choose(h, "[data-pro-sample]", "25");
  setValue(h, "[data-pro-note]", "Thử 25% trong tuần đầu");
  assert.match($(h, "[data-pro-dirty]").textContent, /chưa lưu/);
  // Blocked: not disabled, aria-disabled, and clicking says why.
  assert.equal($(h, "[data-pro-review]").getAttribute("aria-disabled"), "true");
  assert.equal($(h, "[data-pro-review]").disabled, false);
  click(h, "[data-pro-review]");
  assert.match($(h, "[data-pro-message]").textContent, /Bấm Lưu nháp trước/);
  assert.equal(h.calls("publish_ai_persona_router_observe").length, 0);
  click(h, "[data-pro-save]");
  await drain(h.dom);
  const saves = h.calls("save_ai_persona_router_observe_draft");
  assert.equal(saves.length, 1);
  assert.deepEqual(saves[0][1], { config_input: { enabled: true, samplePercent: 25, policyNoted: false }, note_input: "Thử 25% trong tuần đầu" });
  assert.equal(saves[0][2], "ai.manage|ai.read+content.draft");
  assert.match($(h, "[data-pro-message]").textContent, /Đã lưu nháp phiên bản 2/);
  assert.match($(h, "[data-pro-chip]").textContent, /Nháp chưa phát hành/);
  assert.match($(h, "[data-pro-running]").textContent, /Bản nháp: Bật, lấy mẫu 25%/);
});

test("router observe: enabling with a sample below 1% is refused before it leaves the page", async () => {
  const h = harness({ rows: [] });
  await drain(h.dom);
  toggle(h, "[data-pro-enabled]", true);
  choose(h, "[data-pro-sample]", "0");
  assert.ok(has(h, '[data-pro-error="samplePercent_when_enabled"]'));
  assert.equal($(h, "[data-pro-save]").disabled, true);
  assert.equal(h.calls("save_ai_persona_router_observe_draft").length, 0);
});

test("router observe: publish needs a note of 10-500 characters, shows the diff and the policy reminder, then calls the RPC", async () => {
  const draft = row("draft", 2, { enabled: true, samplePercent: 10, policyNoted: false });
  const h = harness({ rows: [row("active", 1, { enabled: false, samplePercent: 10, policyNoted: false }), draft] });
  await drain(h.dom);
  assert.equal($(h, "[data-pro-review]").getAttribute("aria-disabled"), null);
  click(h, "[data-pro-review]");
  assert.ok(has(h, "#pro-dialog"));
  assert.match($(h, "[data-pro-diff='Đo quan sát']").textContent, /Tắt.*Bật.*Đổi/);
  assert.ok(has(h, "[data-pro-policy-warning]"), "enabling without the policy mark must remind");
  assert.equal($(h, "[data-pro-publish]").disabled, true);
  setValue(h, "#pro-publish-note", "ngắn");
  assert.equal($(h, "[data-pro-publish]").disabled, true);
  setValue(h, "#pro-publish-note", "Bật đo 10% để lấy số liệu tuần đầu");
  assert.equal($(h, "[data-pro-publish]").disabled, false);
  click(h, "[data-pro-publish]");
  await drain(h.dom);
  const publishes = h.calls("publish_ai_persona_router_observe");
  assert.equal(publishes.length, 1);
  assert.deepEqual(publishes[0][1], { version_input: 2, note_input: "Bật đo 10% để lấy số liệu tuần đầu" });
  assert.equal(publishes[0][2], "ai.manage");
  assert.ok(!has(h, "#pro-dialog"));
  assert.match($(h, "[data-pro-message]").textContent, /Đã phát hành phiên bản 2/);
});

test("router observe: an editor can save a draft but never sees the publish button; a viewer cannot edit", async () => {
  const editor = harness({ capabilities: ["ai.read", "content.draft"] });
  await drain(editor.dom);
  assert.ok(has(editor, "[data-pro-save]"));
  assert.ok(!has(editor, "[data-pro-review]"));
  assert.ok(has(editor, "[data-pro-owner-only]"));
  const viewer = harness({ capabilities: ["ai.read"] });
  await drain(viewer.dom);
  assert.ok(!has(viewer, "[data-pro-save]"));
  assert.ok(has(viewer, "[data-pro-readonly]"));
  assert.equal($(viewer, "[data-pro-enabled]").disabled, true);
  const none = harness({ capabilities: [] });
  await drain(none.dom);
  assert.match(none.c.textContent, /Cần quyền xem AI/);
});

test("router observe: live results show the four tiles tagged Live, two separate columns and hidden small groups", async () => {
  const h = harness({ rows: [row("active", 1, { enabled: true, samplePercent: 10, policyNoted: true })], results: LIVE_RESULTS });
  await drain(h.dom);
  const tiles = [...h.c.querySelectorAll("[data-pro-tile]")];
  assert.equal(tiles.length, 4);
  assert.ok(tiles.every((tile) => /Live/.test(tile.textContent) && !/Số mẫu/.test(tile.textContent)));
  assert.match(tiles[0].textContent, /40/);
  assert.match(tiles[1].textContent, /25%/);
  assert.match(tiles[2].textContent, /50%/);
  assert.match(tiles[3].textContent, /20%/);
  const headers = [...h.c.querySelectorAll("table thead th")].map((th) => th.textContent);
  assert.ok(headers.some((text) => /cần kỹ hơn, đang Thường/.test(text)));
  assert.ok(headers.some((text) => /thường, đang chạy Tri thức sâu/.test(text)));
  assert.ok(!headers.some((text) => /^Khác hạng$/.test(text)), "the two directions must not be merged");
  const laozi = $(h, '[data-pro-persona-row="figure-laozi"]');
  assert.match(laozi.textContent, /25.*4%.*20%/);
  assert.match($(h, '[data-pro-persona-row="figure-sun-tzu"]').textContent, /Ẩn \(dưới 10\)/);
  assert.match(h.c.textContent, /không theo tài khoản/);
});

test("router observe: results failing leaves the switch usable and offers a retry; a missing migration is explained", async () => {
  let calls = 0;
  const h = harness({ rpc: async (name) => {
    if (name === "get_ai_persona_router_observe_results") { calls += 1; if (calls === 1) throw Object.assign(new Error("boom"), { code: "XX000" }); }
    return undefined;
  } });
  await drain(h.dom);
  assert.match(h.c.textContent, /Chưa tải được số đo/);
  assert.match(h.c.textContent, /vẫn dùng được/);
  assert.equal($(h, "[data-pro-enabled]").disabled, false);
  click(h, "[data-pro-results-retry]");
  await drain(h.dom);
  assert.match($(h, "[data-pro-results-hidden]").textContent, /dưới 10/);

  const missing = harness({ rpc: async () => { throw Object.assign(new Error("missing"), { missingFunction: true }); } });
  await drain(missing.dom);
  assert.ok(has(missing, "[data-pro-missing]"));
  assert.match($(missing, "[data-pro-missing]").textContent, /20261218090000_persona_router_observe\.sql/);
  assert.equal($(missing, "[data-pro-enabled]").disabled, true);
});

test("router observe: a failed load says chat is unaffected and a failed save keeps the edits", async () => {
  const failing = harness({ rpc: async (name) => { if (name === "get_ai_persona_router_observe") throw Object.assign(new Error("down"), { code: "XX000" }); return undefined; } });
  await drain(failing.dom);
  assert.match(failing.c.textContent, /Chat vẫn chạy bình thường/);
  const h = harness({ rpc: async (name) => { if (name === "save_ai_persona_router_observe_draft") throw Object.assign(new Error("denied"), { code: "42501" }); return undefined; } });
  await drain(h.dom);
  toggle(h, "[data-pro-enabled]", true);
  click(h, "[data-pro-save]");
  await drain(h.dom);
  assert.match($(h, "[data-pro-message]").textContent, /chưa có quyền lưu nháp/);
  assert.equal($(h, "[data-pro-enabled]").checked, true, "edits survive a refused save");
  assert.match($(h, "[data-pro-dirty]").textContent, /chưa lưu/);
});

test("router observe: registered in AI Studio (script order, route, nav, RPC allow-list), never writes directly", () => {
  const html = read("apps/admin/ai-studio.html");
  assert.match(html, /<script src="\.\/persona-model-tiers\.js"><\/script>\s*<script src="\.\/persona-router-observe\.js"><\/script>\s*<script src="\.\/app\.js"><\/script>/);
  const app = read("apps/admin/app.js");
  assert.match(app, /"router-observe": "personaRouterObserve"/);
  assert.match(app, /window\.NilazaPersonaRouterObserve\.mount\(detailPanel\)/);
  assert.match(app, /state\.detail === "personaRouterObserve"\) return "none"/);
  assert.match(app, /window\.NilazaPersonaRouterObserve\?\.clear\(\)/);
  const shell = read("apps/admin/shell.js");
  assert.match(shell, /"router-observe": "Bộ chọn hạng"/);
  assert.match(shell, /id: "router-observe", label: "Bộ chọn hạng · mới", routes: \[\["ai-studio", "router-observe"\]\]/);
  const guard = read("apps/admin/workspace-guard.js");
  assert.match(guard, /get_ai_persona_router_observe: "ai\.read"/);
  assert.match(guard, /save_ai_persona_router_observe_draft: "ai\.manage\|ai\.read\+content\.draft"/);
  assert.match(guard, /publish_ai_persona_router_observe: "ai\.manage"/);
  assert.match(guard, /get_ai_persona_router_observe_results: "ai\.read"/);
  const page = read("apps/admin/persona-router-observe.js");
  assert.doesNotMatch(page, /\.from\(|supabase|\/rest\/v1|XMLHttpRequest/, "the page talks only through NilazaAdminRpc");
  assert.doesNotMatch(page, /fetch\((?!"\.\/generated\/content-seed\.json")/, "the only fetch is the local content seed");
});
