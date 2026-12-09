// Sự kiện mở quyền (Owner decision 06/12/2026, docs/design/ux-analysis/admin-event-2026-12-06.md): second tab of the
// "Miễn phí và Premium" page (apps/admin/access-events.js, mounted by feature-access.js; migration 20261206090000).
// The client validator returns the SQL validator's codes, times round-trip through UTC+7, the overlap pre-check and the
// state derivation match the server, rights gate every action, every server code has a Vietnamese sentence, and the
// screen only calls its own RPCs and never decides a state with the browser clock.
import assert from "node:assert/strict";
import fs from "node:fs";
import test, { after } from "node:test";
import { JSDOM } from "jsdom";

const read = (file) => fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const SOURCE = read("apps/admin/access-events.js");
const MIGRATION = read("supabase/migrations/20261206090000_access_events.sql");
const openDoms = new Set();
after(() => { for (const dom of openDoms) dom.window.close(); });
const tick = (dom) => new Promise((resolve) => dom.window.setTimeout(resolve, 0));
const drain = async (dom) => { for (let i = 0; i < 16; i += 1) await tick(dom); };
const clone = (value) => JSON.parse(JSON.stringify(value));
const RULE_LINE = "Quyền của một người = gói của tài khoản, hoặc sự kiện đang diễn ra phủ nội dung đó. Sự kiện chỉ mở thêm, không bao giờ khóa bớt ai.";
const SERVER_NOW = "2026-12-10T03:00:00.000Z"; // 10:00 10/12/2026 UTC+7
const SEED = { personas: [
  { id: "p1", slug: "marcus-aurelius", accessTier: "premium-preview", status: "published", name: { vi: "Marcus Aurelius" } },
  { id: "p2", slug: "sun-tzu", accessTier: "premium-preview", status: "published", name: { vi: "Tôn Tử" } },
  { id: "p3", slug: "deep-guide", accessTier: "premium", status: "published", name: { vi: "Người dẫn <b>sâu</b>" } },
  { id: "p4", slug: "free-friend", accessTier: "free", status: "published", name: { vi: "Bạn miễn phí" } }
] };
const event = (id, extra) => ({ id, name: `Sự kiện ${id}`, status: "scheduled", startsAt: null, endsAt: null, originalEndsAt: null, personaSlugs: ["marcus-aurelius"], premiumBonusNil: 0, note: null,
  createdAt: "2026-12-01T00:00:00Z", updatedAt: "2026-12-01T00:00:00Z", ...extra });
const FIXTURE = () => [
  event("running", { name: "Tuần lễ <script>Khắc kỷ</script>", startsAt: "2026-12-08T01:00:00Z", endsAt: "2026-12-15T01:00:00Z", personaSlugs: ["marcus-aurelius", "sun-tzu"], premiumBonusNil: 30, note: "Thử mở" }),
  event("upcoming", { startsAt: "2026-12-21T01:00:00Z", endsAt: "2026-12-28T01:00:00Z" }),
  event("draft", { status: "draft" }),
  event("early", { status: "ended", startsAt: "2026-11-01T01:00:00Z", endsAt: "2026-11-03T01:00:00Z", originalEndsAt: "2026-11-05T01:00:00Z", endedAt: "2026-11-03T01:00:00Z", endReason: "Chi phí AI vượt dự kiến" }),
  event("cancelled", { status: "cancelled", startsAt: "2026-11-20T01:00:00Z", endsAt: "2026-11-22T01:00:00Z", endedAt: "2026-11-19T01:00:00Z", endReason: "Đổi kế hoạch" })
];
const adminError = (code, serverMessage, serverDetails) => Object.assign(Error("Admin session unavailable"), { code, serverMessage, serverDetails });

// Fake server with the RPC behaviour of the migration (no database).
function fakeServer(events, { maxDays = 14 } = {}) {
  const store = { events: clone(events), maxDays, now: SERVER_NOW, next: 1 };
  const find = (id) => store.events.find((item) => item.id === id);
  const handle = (name, params) => {
    if (name === "get_access_events") return { maxDays: store.maxDays, serverNow: store.now, events: clone(store.events) };
    if (name === "save_access_event") {
      const input = params.event_input;
      const existing = input.id ? find(input.id) : null;
      const row = { ...(existing || { id: `new${store.next++}`, status: "draft", createdAt: store.now }), ...input, updatedAt: store.now };
      if (!existing) store.events.unshift(row); else Object.assign(existing, row);
      return clone(row);
    }
    const row = find(params.event_id_input);
    if (!row) throw adminError("22023", "access_event_not_found");
    if (name === "schedule_access_event") Object.assign(row, { status: "scheduled", scheduledAt: store.now, note: params.note_input, updatedAt: store.now });
    else if (name === "end_access_event_early") Object.assign(row, { status: "ended", originalEndsAt: row.endsAt, endsAt: store.now, endedAt: store.now, endReason: params.reason_input, updatedAt: store.now });
    else if (name === "cancel_access_event") Object.assign(row, { status: "cancelled", endedAt: store.now, endReason: params.reason_input, updatedAt: store.now });
    else if (name === "delete_access_event_draft") { store.events = store.events.filter((item) => item !== row); return { deleted: true, id: row.id }; }
    else throw adminError("", "unexpected");
    return clone(row);
  };
  return { store, handle };
}

function harness({ capabilities = ["ai.read", "ai.manage"], events = FIXTURE(), rpc, seed = SEED, viaTabs = false } = {}) {
  const dom = new JSDOM('<!doctype html><body><div id="detail"><div id="feature-access-root"></div><div id="release-policy-root">Chính sách phát hành</div></div><main id="ae"></main></body>', { url: "http://localhost/ai-studio.html#access", runScripts: "outside-only", pretendToBeVisual: true });
  openDoms.add(dom);
  const w = dom.window, rpcs = [];
  const server = fakeServer(events);
  w.ENV = { SUPABASE_URL: "https://etfajmrwyywokgafzxsb.supabase.co", SUPABASE_ANON_KEY: "public-test" };
  w.NilazaAdminTransportTarget = "https://etfajmrwyywokgafzxsb.supabase.co";
  w.NilazaAdminSession = { userId: "user-events", capabilities };
  w.NilazaRequireCapability = async (capability) => w.NilazaAdminSession?.capabilities.includes(capability);
  w.fetch = async (url) => {
    if (String(url).includes("content-seed.json") && seed) return { ok: true, json: async () => clone(seed) };
    return { ok: false, json: async () => ({}) };
  };
  w.NilazaAdminRpc = async (...args) => {
    rpcs.push(clone(args));
    if (rpc) { const handled = await rpc(...args); if (handled !== undefined) return handled; }
    if (args[0].includes("access_event")) return server.handle(args[0], args[1]);
    throw adminError("PGRST202");
  };
  w.eval(read("apps/admin/env-band.js"));
  w.eval(read("apps/admin/unsaved-changes.js"));
  if (viaTabs) w.eval(read("apps/admin/feature-access.js"));
  w.eval(read("apps/admin/access-events.js"));
  const c = viaTabs ? w.document.querySelector("#feature-access-root") : w.document.querySelector("main");
  if (viaTabs) w.NilazaFeatureAccess.mount(c); else w.NilazaAccessEvents.mount(c);
  return { dom, w, c, rpcs, server, api: w.NilazaAccessEvents, calls: (name) => rpcs.filter((item) => item[0] === name) };
}
const $ = (h, selector) => { const element = h.c.querySelector(selector); assert.ok(element, `missing ${selector}`); return element; };
const click = (h, selector) => $(h, selector).click();
const setValue = (h, selector, value) => { const field = $(h, selector); field.value = value; field.dispatchEvent(new h.w.Event("input", { bubbles: true })); };
const pick = (h, selector, checked = true) => { const field = $(h, selector); field.checked = checked; field.dispatchEvent(new h.w.Event("change", { bubbles: true })); };
const text = (h) => h.c.textContent.replace(/\s+/g, " ");

test("access events: client validator returns exactly the SQL validator codes", () => {
  const { api } = harness();
  const sqlCodes = new Set([...MIGRATION.matchAll(/array_append\(problems, '([a-z_]+)'\)/g)].map((match) => match[1]));
  const v = (input, options) => [...api.validate(input, { maxDays: 14, ...options })];
  const produced = new Set();
  const cases = [
    [{ name: "Tuần lễ Khắc kỷ", foo: 1 }, {}, ["unknown_field"]],
    [{ name: "  ab  " }, {}, ["name_length"]],
    [{ name: "x".repeat(81) }, {}, ["name_length"]],
    [{ name: "Tuần lễ", startsAt: "không phải giờ" }, { strict: true }, ["bad_time", "scope_required", "times_required"]],
    [{ name: "Tuần lễ", startsAt: "2026-12-21T01:00:00Z" }, { strict: true }, ["scope_required", "times_required"]],
    [{ name: "Tuần lễ", startsAt: "2026-12-21T01:00:00Z", endsAt: "2026-12-21T01:00:00Z" }, {}, ["end_before_start"]],
    [{ name: "Tuần lễ", startsAt: "2026-12-21T01:00:00Z", endsAt: "2027-01-05T01:00:01Z" }, {}, ["too_long"]],
    [{ name: "Tuần lễ", startsAt: "2026-12-21T01:00:00Z", endsAt: "2027-01-04T01:00:00Z" }, {}, []],
    [{ name: "Tuần lễ", personaSlugs: "marcus-aurelius" }, {}, ["scope_required"]],
    [{ name: "Tuần lễ", personaSlugs: Array.from({ length: 31 }, (_, i) => `guide-${i}`) }, {}, ["scope_too_large"]],
    [{ name: "Tuần lễ", personaSlugs: ["Bad Slug", "marcus-aurelius", "marcus-aurelius"] }, {}, ["bad_slug", "duplicate_slug"]],
    [{ name: "Tuần lễ", personaSlugs: ["ghost-guide"] }, { knownSlugs: new Set(["marcus-aurelius"]) }, ["unknown_persona"]],
    [{ name: "Tuần lễ", premiumBonusNil: 101 }, {}, ["bonus_range"]],
    [{ name: "Tuần lễ", premiumBonusNil: 2.5 }, {}, ["bonus_range"]],
    [{ name: "Tuần lễ", premiumBonusNil: 100, note: null }, {}, []],
    [{ name: "Tuần lễ", note: "n".repeat(501) }, {}, ["note_length"]],
    [{ name: "Tuần lễ", personaSlugs: [] }, { strict: true }, ["scope_required", "times_required"]]
  ];
  for (const [input, options, expected] of cases) {
    const codes = v(input, options);
    assert.deepEqual(codes, expected, JSON.stringify(input));
    codes.forEach((code) => produced.add(code));
  }
  assert.deepEqual([...produced].sort(), [...sqlCodes].filter((code) => !["start_in_past", "end_in_past"].includes(code)).sort(), "every SQL validator code is reachable and nothing else");
  // Schedule-time checks (start_in_past with a 5-minute grace, end_in_past) mirror schedule_access_event.
  const now = Date.parse(SERVER_NOW);
  assert.deepEqual([...api.timeProblems({ startsAt: "2026-12-10T02:56:00Z", endsAt: "2026-12-11T00:00:00Z" }, now)], []);
  assert.deepEqual([...api.timeProblems({ startsAt: "2026-12-10T02:54:00Z", endsAt: SERVER_NOW }, now)], ["start_in_past", "end_in_past"]);
  assert.match(MIGRATION, /interval '5 minutes'/);
  assert.equal(api.limits.bonusMax, 100);
  assert.match(MIGRATION, /between 0 and 100/);
  // Every code has a sentence of its own.
  for (const code of [...sqlCodes, "bad_id", "reason_length", "max_days_or_reason"]) assert.doesNotMatch(api.describeCode(code), /Máy chủ không nhận \(mã/, code);
});

test("access events: UTC+7 round trip, display and duration", () => {
  const { api } = harness();
  assert.equal(api.dayOffsetMinutes, 420);
  assert.equal(api.toInputValue("2026-12-21T01:00:00Z"), "2026-12-21T08:00");
  assert.equal(api.fromInputValue("2026-12-21T08:00"), "2026-12-21T01:00:00.000Z");
  assert.equal(api.fromInputValue("2027-01-01T03:30"), "2026-12-31T20:30:00.000Z");
  for (const iso of ["2026-12-31T17:00:00.000Z", "2026-02-28T16:59:00.000Z", "2028-02-29T00:00:00.000Z"]) assert.equal(api.fromInputValue(api.toInputValue(iso)), iso);
  assert.equal(api.fromInputValue(""), null);
  assert.match(api.fromInputValue("2026-02-30T08:00"), /^invalid:/);
  assert.deepEqual([...api.validate({ name: "Tuần lễ", startsAt: api.fromInputValue("2026-02-30T08:00") })], ["bad_time"]);
  assert.equal(api.formatRange("2026-12-21T01:00:00Z", "2026-12-28T01:00:00Z"), "08:00 21/12 → 08:00 28/12/2026");
  assert.equal(api.formatRange("2026-12-31T01:00:00Z", "2027-01-02T01:00:00Z"), "08:00 31/12/2026 → 08:00 02/01/2027");
  assert.equal(api.formatRange(null, null), "chưa đặt giờ");
  assert.equal(api.durationText(7 * 86400000), "7 ngày");
  assert.equal(api.durationText(4 * 86400000 + 6 * 3600000), "4 ngày 6 giờ");
});

test("access events: overlap pre-check matches the exclusion constraint; state derivation matches the server", () => {
  const { api } = harness();
  const events = FIXTURE();
  const at = (start, end, extra = {}) => ({ startsAt: start, endsAt: end, ...extra });
  assert.deepEqual(Array.from(api.overlaps(at("2026-12-27T00:00:00Z", "2026-12-30T00:00:00Z"), events)).map((e) => e.id), ["upcoming"]);
  assert.deepEqual(Array.from(api.overlaps(at("2026-12-28T01:00:00Z", "2026-12-30T00:00:00Z"), events)), [], "[) ranges: touching ends do not overlap");
  assert.deepEqual(Array.from(api.overlaps(at("2026-11-02T00:00:00Z", "2026-11-21T00:00:00Z"), events)), [], "ended and cancelled events never block");
  assert.deepEqual(Array.from(api.overlaps(at("2026-12-22T00:00:00Z", "2026-12-23T00:00:00Z", { id: "upcoming" }), events)), [], "an event does not block itself");
  const now = Date.parse(SERVER_NOW);
  const states = Object.fromEntries(events.map((e) => [e.id, api.deriveState(e, now)]));
  assert.deepEqual(states, { running: "running", upcoming: "upcoming", draft: "draft", early: "ended_early", cancelled: "cancelled" });
  assert.equal(api.deriveState(events[0], Date.parse("2026-12-15T01:00:00Z")), "finished", "end is exclusive");
  assert.equal(api.deriveState(events[1], Date.parse("2026-12-21T01:00:00Z")), "running", "start is inclusive");
  // Same rule as access_event_json in the migration.
  assert.match(MIGRATION, /when now\(\) < row_in\.starts_at then 'upcoming'\s*when now\(\) < row_in\.ends_at then 'running'/);
});

test("access events: rights gate every action; free guides are refused", () => {
  const { api } = harness();
  const owner = api.permissions(["ai.read", "ai.manage"]);
  const editor = api.permissions(["ai.read", "content.draft"]);
  const viewer = api.permissions(["ai.read"]);
  assert.deepEqual([owner.draft, owner.owner, editor.draft, editor.owner, viewer.draft, viewer.owner], [true, true, true, false, false, false]);
  const allowed = (perms, state) => Array.from(api.actionsFor({ id: "x" }, perms, state)).filter((a) => a.allowed).map((a) => a.id);
  assert.deepEqual(allowed(editor, "draft"), ["view", "edit", "delete"]);
  assert.deepEqual(allowed(owner, "draft"), ["view", "edit", "delete", "schedule"]);
  assert.deepEqual(allowed(editor, "upcoming"), ["view", "duplicate"]);
  assert.deepEqual(allowed(owner, "upcoming"), ["view", "edit", "cancel", "duplicate"]);
  assert.deepEqual(allowed(owner, "running"), ["view", "endEarly", "duplicate"]);
  assert.deepEqual(allowed(viewer, "running"), ["view"]);
  assert.deepEqual(allowed(owner, "finished"), ["view", "duplicate"]);
  for (const item of api.actionsFor({ id: "x" }, editor, "running").filter((a) => !a.allowed)) assert.ok(item.reason, `${item.id} says why`);
  assert.deepEqual(Array.from(api.eligibleTiers), ["premium", "premium-preview"]);
  const personas = SEED.personas.map((p) => ({ slug: p.slug, tier: p.accessTier }));
  assert.deepEqual([...api.scopeProblems(["marcus-aurelius", "free-friend", "deep-guide"], personas)], ["free_persona:free-friend"]);
  // The transport rules equal the contract.
  assert.deepEqual({ ...api.rpcs }, {
    get_access_events: "ai.read", save_access_event: "ai.manage|ai.read+content.draft", schedule_access_event: "ai.manage", end_access_event_early: "ai.manage",
    cancel_access_event: "ai.manage", delete_access_event_draft: "ai.manage|ai.read+content.draft", set_access_event_max_days: "ai.manage"
  });
});

test("access events: every server error becomes a plain Vietnamese sentence", () => {
  const { api } = harness();
  const messages = [...MIGRATION.matchAll(/raise exception '(access_event_[a-z_]+)'/g)].map((m) => m[1]);
  assert.ok(messages.length >= 5);
  for (const message of new Set(messages)) {
    const sentence = api.errorMessage(adminError("22023", message), "save");
    assert.doesNotMatch(sentence, /access_event|Chưa lưu được/, message);
  }
  assert.match(api.errorMessage(adminError("22023", "invalid_access_event", "too_long, overlap_x"), "save", { maxDays: 14 }), /mức tối đa 14 ngày/);
  assert.match(api.errorMessage(adminError("22023", "invalid_access_event", "start_in_past"), "schedule"), /^Lên lịch chưa thành công\. Bản nháp vẫn còn nguyên.*Giờ bắt đầu đã qua/);
  assert.match(api.errorMessage(adminError("42501"), "schedule"), /Chỉ Owner/);
  assert.match(api.errorMessage(adminError("42501"), "save"), /chưa có quyền lưu nháp/);
  assert.match(api.errorMessage(adminError("42501"), "save", { upcoming: true }), /chỉ Owner/);
  assert.match(api.errorMessage({ missingFunction: true }, "load"), /20261206090000_access_events\.sql/);
  assert.match(api.errorMessage(adminError("22023"), "endEarly"), /Bấm Tải lại/);
  assert.match(api.errorMessage(adminError(""), "cancel"), /Chưa hủy được lịch/);
  // Unknown server text never reaches the page.
  assert.doesNotMatch(api.errorMessage(adminError("22023", "<img src=x onerror=alert(1)>", "<b>x</b>"), "save"), /<img|<b>/);
});

test("access events: only its own RPCs, one transport call site, no browser clock", () => {
  const rpcNames = new Set([...SOURCE.matchAll(/rpc\("([a-z_]+)"/g)].map((m) => m[1]));
  assert.deepEqual([...rpcNames].sort(), ["cancel_access_event", "delete_access_event_draft", "end_access_event_early", "get_access_events", "save_access_event", "schedule_access_event", "set_access_event_max_days"]);
  assert.equal(SOURCE.match(/NilazaAdminRpc\(/g).length, 1, "one transport call site");
  assert.doesNotMatch(SOURCE, /Date\.now\(|new Date\(\)|performance\.now\(/, "state never comes from the browser clock");
  assert.doesNotMatch(SOURCE, /setInterval|localStorage|sessionStorage/);
  for (const name of rpcNames) assert.match(MIGRATION, new RegExp(`function public\\.${name}\\(`), name);
  assert.ok(SOURCE.includes(RULE_LINE));
});

test("access events: list shows running, upcoming, draft and ended events with the rule line; text is escaped", async () => {
  const h = harness();
  await drain(h.dom);
  const t = text(h);
  assert.ok(t.includes(RULE_LINE), "rule line verbatim");
  assert.match(t, /Đang có 1 sự kiện: Tuần lễ <script>Khắc kỷ<\/script> · còn 4 ngày 22 giờ/);
  assert.equal(h.c.querySelector("script"), null);
  assert.match(t, /Mọi tài khoản đang được dùng 2 Người dẫn «Xem thử» đến 08:00 15\/12\/2026/);
  assert.match(t, /ngày 3 trên 7/);
  const row = (id) => h.c.querySelector(`[data-ae-row="${id}"]`);
  assert.equal(row("running").querySelector("[data-ae-state]").dataset.aeState, "running");
  assert.equal(row("upcoming").querySelector("[data-ae-state]").dataset.aeState, "upcoming");
  assert.match(row("upcoming").textContent, /08:00 21\/12 → 08:00 28\/12\/2026/);
  assert.match(row("draft").textContent, /chưa đặt giờ/);
  assert.match(row("early").textContent, /Đã kết thúc sớm/);
  assert.match(row("cancelled").textContent, /Đã hủy/);
  assert.match(row("running").textContent, /Free trừ ví Nil · Premium \+30 Nil\/ngày/);
  assert.match(row("upcoming").textContent, /Premium không thưởng/);
  assert.ok(h.c.querySelector('[data-ae-go="#/content/personas"]'), "link to the Gói truy cập field");
  assert.match(t, /Một sự kiện dài tối đa 14 ngày|tối đa 14 ngày mỗi sự kiện/);
  assert.equal(h.calls("get_access_events").length, 1);
});

test("access events: tab strip mounts the events tab and hides the release policy card", async () => {
  const h = harness({ viaTabs: true });
  await drain(h.dom);
  const tabs = [...h.c.querySelectorAll('[role="tab"]')].map((tab) => tab.textContent.replace(/\s+/g, " ").trim());
  assert.deepEqual(tabs, ["Theo tính năng", "Sự kiện mở quyền Mới"]);
  assert.equal(h.c.querySelector("#fa-tabpanel-events").hidden, true);
  assert.equal(h.calls("get_access_events").length, 0, "nothing loads before the tab opens");
  click(h, "#fa-tab-events");
  await drain(h.dom);
  assert.equal(h.c.querySelector("#fa-tab-events").getAttribute("aria-selected"), "true");
  assert.equal(h.c.querySelector("#fa-tabpanel-features").hidden, true);
  assert.equal(h.w.document.querySelector("#release-policy-root").hidden, true);
  assert.ok(h.c.querySelector("#fa-tabpanel-events").textContent.includes(RULE_LINE));
  h.c.querySelector("#fa-tab-events").dispatchEvent(new h.w.KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
  assert.equal(h.c.querySelector("#fa-tab-features").getAttribute("aria-selected"), "true");
  assert.equal(h.w.document.querySelector("#release-policy-root").hidden, false);
  h.w.location.hash = "#features";
  h.w.dispatchEvent(new h.w.HashChangeEvent("hashchange"));
  assert.match(h.c.textContent, /Phiên đã thay đổi/);
});

test("access events: Owner creates a draft, blocking checks stop scheduling, then schedules with a sentence", async () => {
  const h = harness();
  await drain(h.dom);
  click(h, "[data-ae-new]");
  // Only Premium / «Xem thử» guides are offered.
  const offered = [...h.c.querySelectorAll("[data-ae-slug]")].map((box) => box.dataset.aeSlug);
  assert.deepEqual(offered, ["marcus-aurelius", "sun-tzu", "deep-guide"]);
  assert.match(h.c.textContent, /Người dẫn <b>sâu<\/b>/);
  setValue(h, "#ae-name", "Tuần lễ Binh pháp");
  pick(h, '[data-ae-slug="sun-tzu"]');
  setValue(h, "#ae-start", "2026-12-29T08:00");
  // Missing end: a draft may be saved, scheduling is blocked.
  assert.ok(h.c.querySelector('[data-ae-block="times_required"]'));
  assert.equal($(h, "[data-ae-save]").disabled, false);
  setValue(h, "#ae-end", "2027-01-20T08:00");
  assert.ok(h.c.querySelector('[data-ae-block="too_long"]'));
  assert.equal($(h, "[data-ae-save]").disabled, true, "too long blocks saving too (server validator)");
  setValue(h, "#ae-start", "2026-12-25T08:00");
  setValue(h, "#ae-end", "2026-12-30T08:00");
  assert.ok(h.c.querySelector('[data-ae-block="overlap"]'));
  assert.match(h.c.querySelector('[data-ae-block="overlap"]').textContent, /Không thể lên lịch · trùng giờ.*Sự kiện upcoming/);
  setValue(h, "#ae-bonus", "101");
  assert.ok(h.c.querySelector('[data-ae-block="bonus_range"]'));
  assert.equal($(h, "[data-ae-save]").disabled, true);
  setValue(h, "#ae-bonus", "20");
  setValue(h, "#ae-start", "2026-12-29T08:00");
  setValue(h, "#ae-end", "2027-01-05T08:00");
  assert.match(h.c.textContent, /Đủ điều kiện lên lịch/);
  assert.equal($(h, '[data-ae-form] [data-ae-action="schedule"]').disabled, true, "save before scheduling");
  click(h, "[data-ae-save]");
  await drain(h.dom);
  const [, saved, rule] = h.calls("save_access_event")[0];
  assert.equal(rule, "ai.manage|ai.read+content.draft");
  assert.deepEqual(saved.event_input, { name: "Tuần lễ Binh pháp", startsAt: "2026-12-29T01:00:00.000Z", endsAt: "2027-01-05T01:00:00.000Z", personaSlugs: ["sun-tzu"], premiumBonusNil: 20, note: null });
  assert.match(h.c.textContent, /Đã lưu bản nháp «Tuần lễ Binh pháp»/);
  click(h, '[data-ae-form] [data-ae-action="schedule"]');
  await drain(h.dom);
  assert.equal(h.calls("get_access_events").length, 2, "fresh list and server clock before the sheet");
  const sheet = $(h, '[data-ae-dialog="schedule"]');
  assert.match(sheet.textContent, /Lên lịch «Tuần lễ Binh pháp»\?/);
  assert.match(sheet.textContent, /08:00 29\/12\/2026 → 08:00 05\/01\/2027 \(UTC\+7\), 7 ngày/);
  assert.match(sheet.textContent, /Mọi tài khoản đã đăng nhập/);
  assert.match(sheet.textContent, /Có thể hủy lịch trước giờ bắt đầu\. Sau khi đã bắt đầu, chỉ có «Kết thúc sớm»/);
  assert.equal(h.w.document.activeElement.id, "ae-reason");
  assert.equal($(h, "[data-ae-confirm]").disabled, true, "the Owner sentence is required");
  setValue(h, "#ae-reason", "Owner đồng ý mở tuần Binh pháp");
  assert.equal($(h, "[data-ae-confirm]").disabled, false);
  click(h, "[data-ae-confirm]");
  await drain(h.dom);
  const [, scheduled, scheduleRule] = h.calls("schedule_access_event")[0];
  assert.equal(scheduleRule, "ai.manage");
  assert.deepEqual(scheduled, { event_id_input: "new1", note_input: "Owner đồng ý mở tuần Binh pháp" });
  assert.equal(h.c.querySelector("[data-ae-dialog]"), null);
  assert.match(h.c.textContent, /Đã lên lịch «Tuần lễ Binh pháp»/);
  assert.equal(h.c.querySelector("[data-ae-state]").dataset.aeState, "upcoming");
});

test("access events: Owner ends a running event early with a reason; Escape closes the sheet", async () => {
  const h = harness();
  await drain(h.dom);
  click(h, '[data-ae-running-card] [data-ae-action="endEarly"]');
  await drain(h.dom);
  let sheet = $(h, '[data-ae-dialog="endEarly"]');
  assert.match(sheet.textContent, /Kết thúc sớm «Tuần lễ <script>Khắc kỷ<\/script>»\?/);
  assert.match(sheet.textContent, /Giờ kết thúc đã đặt: 08:00 15\/12\/2026/);
  assert.match(sheet.textContent, /Lượt trả lời đang chạy vẫn xong/);
  assert.match($(h, "[data-ae-early-hint]").textContent, /Chỉ dùng khi có sự cố.*Nếu chỉ vì lý do kinh doanh, hãy đặt đúng ngày kết thúc ngay từ lúc lên lịch/);
  h.c.dispatchEvent(new h.w.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  assert.equal(h.c.querySelector("[data-ae-dialog]"), null);
  click(h, '[data-ae-running-card] [data-ae-action="endEarly"]');
  await drain(h.dom);
  setValue(h, "#ae-reason", "ngắn");
  assert.equal($(h, "[data-ae-confirm]").disabled, true);
  setValue(h, "#ae-reason", "Chi phí AI vượt dự kiến tuần này");
  click(h, "[data-ae-confirm]");
  await drain(h.dom);
  assert.deepEqual(h.calls("end_access_event_early")[0].slice(1), [{ event_id_input: "running", reason_input: "Chi phí AI vượt dự kiến tuần này" }, "ai.manage"]);
  assert.match(h.c.textContent, /Đã kết thúc sớm «Tuần lễ <script>Khắc kỷ<\/script>» lúc 10:00 10\/12\/2026/);
  assert.equal(h.c.querySelector("[data-ae-state]").dataset.aeState, "ended_early");
  // A server refusal keeps the sheet open with a sentence.
  const h2 = harness({ rpc: (name) => (name === "cancel_access_event" ? Promise.reject(adminError("22023", "access_event_not_upcoming")) : undefined) });
  await drain(h2.dom);
  h2.c.querySelector('[data-ae-row="upcoming"] [data-ae-action="cancel"]').click();
  await drain(h2.dom);
  setValue(h2, "#ae-reason", "Đổi kế hoạch truyền thông");
  click(h2, "[data-ae-confirm]");
  await drain(h2.dom);
  assert.match($(h2, "[data-ae-dialog-message]").textContent, /đã bắt đầu hoặc không còn trong lịch/);
});

test("access events: an editor saves drafts but cannot schedule, end or edit an upcoming event", async () => {
  const h = harness({ capabilities: ["ai.read", "content.draft"] });
  await drain(h.dom);
  assert.ok(h.c.querySelector("[data-ae-owner-only]"));
  assert.equal(h.c.querySelector('[data-ae-action="endEarly"]:not([disabled])'), null);
  assert.equal(h.c.querySelector('[data-ae-row="upcoming"] [data-ae-action="edit"]'), null);
  assert.equal(h.c.querySelector('[data-ae-row="upcoming"] [data-ae-action="cancel"]'), null);
  assert.equal(h.c.querySelector("#ae-max-days"), null, "maximum length is read-only");
  h.c.querySelector('[data-ae-row="draft"] [data-ae-action="edit"]').click();
  const schedule = $(h, '[data-ae-form] [data-ae-action="schedule"]');
  assert.equal(schedule.disabled, true);
  assert.match(schedule.textContent, /chỉ Owner/);
  assert.match($(h, "[data-ae-schedule-why]").textContent, /Cần Owner duyệt/);
  setValue(h, "#ae-name", "Sự kiện nháp mới");
  click(h, "[data-ae-save]");
  await drain(h.dom);
  assert.equal(h.calls("save_access_event").length, 1);
  assert.equal(h.calls("schedule_access_event").length, 0);
  // A viewer only reads.
  const viewer = harness({ capabilities: ["ai.read"] });
  await drain(viewer.dom);
  assert.equal(viewer.c.querySelector("[data-ae-new]"), null);
  assert.equal(viewer.c.querySelector('[data-ae-action="edit"], [data-ae-action="delete"]'), null);
});

test("access events: loading, empty, load error, missing migration and personas unavailable states", async () => {
  const empty = harness({ events: [] });
  assert.match(empty.c.textContent, /Đang tải sự kiện…/);
  await drain(empty.dom);
  assert.ok(empty.c.querySelector("[data-ae-empty]"));
  assert.match(empty.c.textContent, /Chưa có sự kiện nào/);
  assert.match(empty.c.textContent, /Tạo sự kiện đầu tiên/);
  assert.match(empty.c.textContent, /Không có sự kiện nào đang diễn ra/);

  const failing = harness({ rpc: (name) => (name === "get_access_events" ? Promise.reject(adminError("")) : undefined) });
  await drain(failing.dom);
  assert.ok(failing.c.querySelector("[data-ae-load-error]"));
  assert.match(failing.c.textContent, /đừng hiểu là chưa có sự kiện nào/);
  assert.equal(failing.c.querySelector("[data-ae-empty]"), null);

  const missing = harness({ rpc: (name) => (name === "get_access_events" ? Promise.reject(Object.assign(Error("Admin session unavailable"), { code: "PGRST202", missingFunction: true })) : undefined) });
  await drain(missing.dom);
  assert.ok(missing.c.querySelector("[data-ae-missing]"));
  const unwired = harness({ rpc: (name) => (name === "get_access_events" ? Promise.reject(Error("Untrusted admin RPC")) : undefined) });
  await drain(unwired.dom);
  assert.ok(unwired.c.querySelector("[data-ae-missing]"), "an RPC the transport does not allow yet reads as not available");

  const noSeed = harness({ seed: null });
  await drain(noSeed.dom);
  noSeed.c.querySelector('[data-ae-row="draft"] [data-ae-action="edit"]').click();
  assert.ok(noSeed.c.querySelector("[data-ae-personas-error]"));
  assert.ok(noSeed.c.querySelector('[data-ae-block="personas_unavailable"]'));
});

test("access events: registered in AI Studio before app.js with its stylesheet", () => {
  const html = read("apps/admin/ai-studio.html");
  assert.match(html, /<script src="\.\/release-gate\.js"><\/script>\s*<script src="\.\/access-events\.js"><\/script>\s*<script src="\.\/ai-evals\.js"><\/script>/);
  assert.ok(html.indexOf("./access-events.js") < html.indexOf("./app.js"), "loaded before app.js mounts the page");
  assert.match(html, /<link rel="stylesheet" href="\.\/access-events\.css" \/>/);
  const feature = read("apps/admin/feature-access.js");
  assert.match(feature, /NilazaAccessEvents\.mount\(panel\)/);
  assert.match(feature, /NilazaAccessEvents\?\.clear\(\)/);
});

test("access events: the 7 RPCs are on the Admin allowlist and only our own error words pass through", async () => {
  const { readFile } = await import("node:fs/promises");
  const guard = await readFile(new URL("../apps/admin/workspace-guard.js", import.meta.url), "utf8");
  for (const [name, rule] of [
    ["get_access_events", "ai.read"],
    ["save_access_event", "ai.manage|ai.read+content.draft"],
    ["delete_access_event_draft", "ai.manage|ai.read+content.draft"],
    ["schedule_access_event", "ai.manage"],
    ["end_access_event_early", "ai.manage"],
    ["cancel_access_event", "ai.manage"],
    ["set_access_event_max_days", "ai.manage"]
  ]) assert.match(guard, new RegExp(`${name}: "${rule.replace(/[.+|]/g, "\$&")}"`), name);
  assert.match(guard, /serverMessage = \/\^\(invalid_access_event\|access_event_\[a-z_\]\+\)\$\/\.test\(rawMessage\)/);
  assert.match(guard, /serverDetails = serverMessage &&/);
});
