// Admin vòng 3, lô 1: Lịch sử thao tác (merged timeline, filters, row detail, states).
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test, { after } from "node:test";
import { JSDOM } from "jsdom";

const root = process.cwd();
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const openDoms = new Set();
after(() => { for (const dom of openDoms) dom.window.close(); });

function harness(rpc, { userId = "u1" } = {}) {
  const html = read("apps/admin/timeline.html").replace(/<script[\s\S]*?<\/script>/g, "");
  const dom = new JSDOM(html, { url: "http://localhost/apps/admin/timeline.html", runScripts: "outside-only", pretendToBeVisual: true });
  openDoms.add(dom);
  const w = dom.window, calls = [];
  w.NilazaAdminSession = { userId, capabilities: ["hub.read"] };
  w.NilazaAdminSessionPromise = Promise.resolve(w.NilazaAdminSession);
  w.NilazaAdminRpc = async (...args) => { calls.push(JSON.parse(JSON.stringify(args))); return rpc(...args); };
  w.eval(read("apps/admin/timeline.js"));
  return { dom, w, doc: w.document, calls, T: w.NilazaTimeline };
}
const tick = async (w) => { for (let i = 0; i < 6; i += 1) await new Promise((resolve) => w.setTimeout(resolve, 0)); };
const local = (y, m, d, hh = 12, mm = 0) => new Date(y, m - 1, d, hh, mm).toISOString();
const row = (i, action, extra = {}) => ({ source: "audit", id: `r${i}`, createdAt: new Date(new Date(2026, 11, 13, 12, 0).getTime() - i * 60000).toISOString(), actorId: "a1", actorEmail: "owner@example.invalid", action, targetTable: "x", targetId: "t", details: {}, note: null, ...extra });
const change = (h, id, value) => { const el = h.doc.getElementById(id); el.value = value; el.dispatchEvent(new h.w.Event("change", { bubbles: true })); };
const plain = (value) => JSON.parse(JSON.stringify(value));
const bodies = (h) => [...h.doc.querySelectorAll("[data-timeline-row]")];

// ---- Pure helpers ----
test("areaOf: content.* / ai.* / safety.* and role.* / everything else", () => {
  const { T } = harness(() => []);
  assert.equal(T.areaOf("content.items.publish"), "content");
  assert.equal(T.areaOf("content.bundle.rolled_back"), "content");
  assert.equal(T.areaOf("ai.feature_switch"), "ai");
  assert.equal(T.areaOf("safety.review"), "ops");
  assert.equal(T.areaOf("role.set"), "ops");
  assert.equal(T.areaOf("billing.something"), "other");
  assert.equal(T.areaOf(""), "other");
  assert.equal(T.areaOf(undefined), "other");
  assert.equal(T.areaOf("contentx.item"), "other", "prefix needs the dot");
});

test("labelOf and sourceOf map actions to Owner-approved chips", () => {
  const { T } = harness(() => []);
  const cases = {
    "content.items.publish": "Phát hành", "content.bundle.published": "Phát hành", "ai.model_route.publish": "Phát hành", "ai.astrology_prompt.publish": "Phát hành",
    "content.item.draft": "Lưu nháp", "content.bundle.draft_saved": "Lưu nháp", "ai.feature_config.draft": "Lưu nháp",
    "content.item.restore": "Quay lại", "content.bundle.rolled_back": "Quay lại",
    "ai.model_route.dry_run": "Chạy thử",
    "role.set": "Đổi quyền", "role.invite": "Đổi quyền", "ai.feature_switch": "Bật/tắt", "safety.review": "Duyệt an toàn",
    "content.item.discard": "Khác", "ai.trace_qa_capture.view": "Khác", "something.else": "Khác", "": "Khác"
  };
  for (const [action, label] of Object.entries(cases)) assert.equal(T.labelOf(action), label, action);
  assert.equal(T.sourceOf("ai.feature_switch"), "Thao tác AI");
  assert.equal(T.sourceOf("content.items.publish"), "Chung");
  assert.equal(T.sourceOf("safety.review"), "Chung");
});

test("dayRange is inclusive of both days in local time and rejects bad input", () => {
  const { T } = harness(() => []);
  const { start, end } = T.dayRange("2026-12-06", "2026-12-13");
  assert.equal(start.getTime(), new Date(2026, 11, 6, 0, 0, 0).getTime());
  assert.equal(end.getTime(), new Date(2026, 11, 14, 0, 0, 0).getTime(), "end is exclusive midnight after the last day");
  assert.deepEqual(plain(T.dayRange("", "")), { start: null, end: null });
  assert.equal(T.dayRange("2026-02-30", "").start, null, "impossible date");
  assert.equal(T.dayRange("nope", "13/12/2026").start, null);
  assert.equal(T.parseDay("2026-12-13").getDate(), 13);
});

test("filterRows by area, person, kind and an inclusive date range", () => {
  const { T } = harness(() => []);
  const rows = [
    { id: "1", createdAt: local(2026, 12, 13, 23, 59), action: "ai.feature_switch", actorEmail: "a@x.invalid", actorId: "1" },
    { id: "2", createdAt: local(2026, 12, 13, 0, 0), action: "content.items.publish", actorEmail: "b@x.invalid", actorId: "2" },
    { id: "3", createdAt: local(2026, 12, 12, 23, 59), action: "role.set", actorEmail: null, actorId: "3" },
    { id: "4", createdAt: local(2026, 12, 6, 0, 0), action: "safety.review", actorEmail: null, actorId: null },
    { id: "5", createdAt: "not a date", action: "content.item.draft", actorEmail: "a@x.invalid", actorId: "1" }
  ];
  const ids = (filters) => T.filterRows(rows, filters).map((r) => r.id).join(",");
  assert.equal(ids({}), "1,2,3,4,5");
  assert.equal(ids({ area: "all", actor: "", label: "all" }), "1,2,3,4,5");
  assert.equal(ids({ area: "ai" }), "1");
  assert.equal(ids({ area: "ops" }), "3,4");
  assert.equal(ids({ area: "content" }), "2,5");
  assert.equal(ids({ area: "other" }), "");
  assert.equal(ids({ actor: "a@x.invalid" }), "1,5");
  assert.equal(ids({ actor: "__deleted" }), "3", "no email but an actor id");
  assert.equal(ids({ actor: "__system" }), "4", "no actor at all");
  assert.equal(ids({ label: "publish" }), "2");
  assert.equal(ids({ label: "role" }), "3");
  assert.equal(ids({ from: "2026-12-13", to: "2026-12-13" }), "1,2", "both ends of the day are included");
  assert.equal(ids({ from: "2026-12-06", to: "2026-12-12" }), "3,4");
  assert.equal(ids({ from: "2026-12-13" }), "1,2");
  assert.equal(ids({ to: "2026-12-06" }), "4");
  assert.equal(ids({ from: "2026-12-14" }), "", "unparseable createdAt never passes a date filter");
  assert.equal(ids({ from: "2026-12-13", to: "2026-12-06" }), "", "reversed range matches nothing");
  assert.equal(ids({ area: "content", from: "2026-12-13" }), "2");
  assert.deepEqual(plain(T.filterRows(null, {})), []);
});

test("detailOf reads only the allowlisted fields and shows Trước/Sau only when both versions exist", () => {
  const { T } = harness(() => []);
  assert.deepEqual([...T.DETAIL_FIELDS].sort(), ["archivedVersion", "bundleVersion", "enabled", "feature", "items", "key", "kind", "previousVersion", "restoredFromVersion", "role", "status", "version"]);
  const both = T.detailOf({ details: { version: 3, previousVersion: 2, feature: "chat" } });
  assert.deepEqual(JSON.parse(JSON.stringify(both.pair)), { before: 2, after: 3 });
  assert.ok(!both.lines.some(([name]) => /Phiên bản/.test(name)), "versions live in the pair, not the list");
  const only = T.detailOf({ details: { version: 3 } });
  assert.equal(only.pair, null);
  assert.deepEqual(JSON.parse(JSON.stringify(only.lines)), [["Phiên bản", "bản 3"]]);
  assert.equal(T.detailOf({ details: { previousVersion: "2", version: "3" } }).pair, null, "numeric strings are not versions");
  assert.deepEqual(plain(T.detailOf({})), { pair: null, lines: [] });
  assert.deepEqual(plain(T.detailOf({ details: [1, 2] })), { pair: null, lines: [] });
  const leak = T.detailOf({ details: { text: "SECRET CHAT", message: "SECRET", content: { a: "SECRET" }, email: "x@y.z", previousRoles: ["owner"], feature: { nested: "SECRET OBJECT" }, status: "reviewed", enabled: true, role: "owner,editor", items: ["persona/figure-aristotle", { x: "SECRET" }] } });
  const text = JSON.stringify(leak);
  assert.doesNotMatch(text, /SECRET|x@y\.z|previousRoles/);
  assert.deepEqual(JSON.parse(JSON.stringify(leak.lines)), [["Mục", "Người dẫn figure-aristotle"], ["Trạng thái", "reviewed"], ["Bật/tắt", "Bật"], ["Vai trò", "Owner, Biên tập viên"]]);
});

test("timeline.js reads details only through the allowlist (no direct reads of other keys)", () => {
  const source = read("apps/admin/timeline.js");
  const direct = new Set([...source.matchAll(/\bd\.([A-Za-z_]+)/g)].map((match) => match[1]));
  const allowed = new Set(["feature", "version", "kind", "key", "items", "status", "enabled", "role", "bundleVersion", "previousVersion", "restoredFromVersion", "archivedVersion"]);
  for (const key of direct) assert.ok(allowed.has(key), `details key outside the allowlist: ${key}`);
  assert.doesNotMatch(source, /row\.(targetId|targetTable|metadata|actorId)\b[^\n]*(innerHTML|escape\()/, "ids are not rendered");
});

// ---- Rendering ----
test("renders a table with the six columns, chips, summary line and per-row detail", async () => {
  const rows = [
    row(0, "content.items.publish", { note: "Cập nhật mô tả", details: { items: ["persona/figure-aristotle"], bundleVersion: 8, version: 5, previousVersion: 4 } }),
    row(1, "ai.feature_switch", { actorEmail: null, actorId: null, note: "QA pause", details: { feature: "oracle_router", enabled: false } }),
    row(2, "role.set", { details: { role: "editor" } })
  ];
  const h = harness(() => rows);
  await tick(h.w);
  assert.deepEqual([...h.doc.querySelectorAll("thead th")].map((th) => th.textContent), ["Thời gian", "Người", "Khu vực", "Hành động", "Lý do", "Nhãn và nguồn"]);
  const list = bodies(h);
  assert.equal(list.length, 3);
  const first = list[0];
  assert.match(first.querySelector(".tl-area").textContent, /^Nội dung$/);
  assert.equal(first.querySelector(".tl-label").textContent, "Phát hành");
  assert.equal(first.querySelector(".tl-source").textContent, "Chung");
  assert.equal(list[1].querySelector(".tl-source").textContent, "Thao tác AI");
  assert.equal(list[1].querySelector(".tl-who").textContent, "Hệ thống");
  assert.equal(list[2].querySelector(".tl-area").textContent, "Vận hành (An toàn & quyền)");
  assert.match(h.doc.getElementById("timeline-summary").textContent, /^Đang hiện: tất cả khu vực · 3 trong 3 dòng đã tải$/);
  // Detail: hidden until opened, then shows Trước/Sau from real versions only.
  const detail = first.querySelector(".tl-detail");
  const toggle = first.querySelector("[data-timeline-toggle]");
  assert.equal(detail.hidden, true);
  assert.equal(toggle.getAttribute("aria-expanded"), "false");
  toggle.focus();
  toggle.click();
  assert.equal(detail.hidden, false);
  assert.equal(toggle.getAttribute("aria-expanded"), "true");
  assert.equal(h.doc.activeElement, toggle, "focus stays on the button");
  assert.ok(h.doc.getElementById(toggle.getAttribute("aria-controls")), "aria-controls points at the detail");
  assert.match(detail.textContent, /Trước\s*bản 4/);
  assert.match(detail.textContent, /Sau\s*bản 5/);
  assert.equal(detail.querySelector("[data-timeline-nodiff]"), null);
  // A row with no version pair says so and does not invent values.
  const second = list[1];
  second.querySelector("[data-timeline-toggle]").click();
  assert.match(second.querySelector(".tl-detail").textContent, /Không có chi tiết trước\/sau cho thao tác này/);
  assert.match(second.querySelector(".tl-detail").textContent, /Tính năng\s*oracle_router/);
  assert.doesNotMatch(second.querySelector(".tl-detail").textContent, /Trước|Sau\b/);
  // Opened rows stay open when the list re-renders (filter change).
  change(h, "timeline-filter", "content");
  assert.equal(bodies(h)[0].querySelector(".tl-detail").hidden, false);
});

test("every dynamic string is escaped; no markup from data reaches the DOM", async () => {
  const evil = `<img src=x onerror="window.__pwned=1">`;
  const rows = [row(0, evil, { actorEmail: evil, note: evil, details: { feature: evil, key: evil, kind: evil, status: evil, role: evil, items: [evil], enabled: true } })];
  rows[0].id = evil; rows[0].source = evil; rows[0].createdAt = new Date(2026, 11, 13, 9, 0).toISOString();
  const h = harness(() => rows);
  await tick(h.w);
  bodies(h)[0].querySelector("[data-timeline-toggle]").click();
  assert.equal(h.doc.querySelectorAll("img").length, 0);
  assert.equal(h.w.__pwned, undefined);
  assert.ok(h.doc.getElementById("timeline-content").innerHTML.includes('&lt;img src=x onerror="window.__pwned=1"&gt;'));
  assert.equal(h.T.escape(`<a href="x">'&</a>`), "&lt;a href=&quot;x&quot;&gt;&#39;&amp;&lt;/a&gt;");
  // The summary line and the actor option are escaped too.
  change(h, "timeline-actor", evil);
  assert.equal(h.doc.querySelectorAll("img").length, 0);
  assert.equal(h.doc.querySelectorAll("[onerror]").length, 0);
});

test("never renders fields outside the allowlist, even when the server sends them", async () => {
  const rows = [row(0, "ai.feature_config.publish", { note: "ok", targetId: "TARGET-ID-123", metadata: { prompt: "USER PROMPT TEXT" }, details: { version: 7, previousVersion: 6, feature: "chat", userMessage: "USER MESSAGE TEXT", reply: "AI REPLY TEXT", previousRoles: ["owner"] } })];
  const h = harness(() => rows);
  await tick(h.w);
  bodies(h)[0].querySelector("[data-timeline-toggle]").click();
  const html = h.doc.body.innerHTML;
  assert.doesNotMatch(html, /USER MESSAGE TEXT|AI REPLY TEXT|USER PROMPT TEXT|TARGET-ID-123|previousRoles|Vai trò/);
  assert.match(html, /Tính năng\s*<\/dt><dd>chat/);
});

test("Lý do longer than three lines gets Xem thêm / Thu gọn with aria-expanded", async () => {
  const long = "Dừng giữa tuần vì chi phí tăng nhanh hơn dự tính; báo lại người dùng bằng thông báo ngắn trong app sau 24 giờ. ".repeat(3);
  const h = harness(() => [row(0, "content.items.publish", { note: long }), row(1, "content.item.draft", { note: "ngắn" })]);
  await tick(h.w);
  const [a, b] = bodies(h);
  const button = a.querySelector("[data-timeline-reason-toggle]");
  assert.equal(button.hidden, false);
  assert.equal(button.textContent, "Xem thêm");
  assert.equal(button.getAttribute("aria-expanded"), "false");
  assert.equal(a.querySelector("[data-timeline-reason]").classList.contains("open"), false);
  assert.equal(b.querySelector("[data-timeline-reason-toggle]").hidden, true, "short reason has no toggle");
  button.click();
  assert.equal(button.textContent, "Thu gọn");
  assert.equal(button.getAttribute("aria-expanded"), "true");
  assert.equal(a.querySelector("[data-timeline-reason]").classList.contains("open"), true);
  change(h, "timeline-filter", "all");
  assert.equal(bodies(h)[0].querySelector("[data-timeline-reason]").classList.contains("open"), true, "stays open after re-render");
});

test("filters: area, person, kind and dates run on loaded rows; summary and Xóa bộ lọc", async () => {
  const rows = [
    row(0, "content.items.publish", { actorEmail: "owner@example.invalid" }),
    row(1, "ai.feature_switch", { actorEmail: "lan@example.invalid", actorId: "a2" }),
    row(2, "safety.review", { actorEmail: "owner@example.invalid" })
  ];
  rows[2].createdAt = new Date(2026, 11, 1, 10, 0).toISOString();
  const h = harness(() => rows);
  await tick(h.w);
  assert.deepEqual([...h.doc.querySelectorAll("#timeline-actor option")].map((o) => o.textContent), ["Tất cả mọi người", "lan@example.invalid", "owner@example.invalid"]);
  change(h, "timeline-filter", "ai");
  assert.equal(bodies(h).length, 1);
  assert.match(h.doc.getElementById("timeline-summary").textContent, /^Đang hiện: AI · 1 trong 3 dòng đã tải$/);
  assert.match(h.doc.getElementById("timeline-status").textContent, /^Đang hiện: AI/);
  change(h, "timeline-filter", "all");
  change(h, "timeline-actor", "owner@example.invalid");
  assert.equal(bodies(h).length, 2);
  change(h, "timeline-kind", "safety");
  assert.equal(bodies(h).length, 1);
  assert.match(h.doc.getElementById("timeline-summary").textContent, /owner@example\.invalid · loại Duyệt an toàn/);
  change(h, "timeline-kind", "all");
  change(h, "timeline-from", "2026-12-05");
  change(h, "timeline-to", "2026-12-13");
  assert.equal(bodies(h).length, 1);
  assert.match(h.doc.getElementById("timeline-summary").textContent, /05\/12\/2026 – 13\/12\/2026/);
  h.doc.getElementById("timeline-clear").click();
  assert.equal(bodies(h).length, 3);
  assert.equal(h.doc.getElementById("timeline-filter").value, "all");
  assert.equal(h.doc.getElementById("timeline-actor").value, "");
  assert.equal(h.doc.getElementById("timeline-from").value, "");
  assert.match(h.doc.getElementById("timeline-summary").textContent, /^Đang hiện: tất cả khu vực · 3 trong 3 dòng đã tải$/);
});

test("controls have labels; table and toggles are accessible", async () => {
  const h = harness(() => [row(0, "content.items.publish", { note: "x" })]);
  await tick(h.w);
  for (const [id, text] of [["timeline-filter", "Khu vực"], ["timeline-actor", "Người thao tác"], ["timeline-kind", "Loại"], ["timeline-from", "Từ ngày"], ["timeline-to", "Đến ngày"]]) {
    assert.equal(h.doc.querySelector(`label[for="${id}"]`)?.textContent, text, id);
  }
  assert.equal(h.doc.getElementById("timeline-status").getAttribute("aria-live"), "polite");
  assert.equal(h.doc.querySelector("table").getAttribute("aria-label").length > 0, true);
  const toggle = h.doc.querySelector("[data-timeline-toggle]");
  assert.equal(toggle.tagName, "BUTTON");
  assert.match(toggle.getAttribute("aria-label"), /^Xem chi tiết: Phát hành nội dung/);
  toggle.click();
  assert.match(toggle.getAttribute("aria-label"), /^Ẩn chi tiết:/);
  assert.match(h.doc.querySelector(".tl-readonly").textContent, /chỉ-xem/);
});

// ---- States ----
test("empty state, and empty-after-filter with Xóa bộ lọc that restores the rows", async () => {
  const empty = harness(() => []);
  await tick(empty.w);
  assert.match(empty.doc.querySelector("[data-timeline-empty]").textContent, /Chưa có thao tác nào/);
  assert.equal(empty.doc.querySelector("table"), null);

  const h = harness(() => [row(0, "content.items.publish")]);
  await tick(h.w);
  change(h, "timeline-filter", "ai");
  const state = h.doc.querySelector("[data-timeline-filter-empty]");
  assert.match(state.textContent, /Không có thao tác khớp bộ lọc/);
  assert.equal(h.doc.querySelector("table"), null);
  state.querySelector("[data-timeline-clear]").click();
  assert.equal(bodies(h).length, 1);
  assert.equal(h.doc.activeElement, h.doc.getElementById("timeline-clear"), "focus moves to the persistent clear button");
  change(h, "timeline-from", "2026-12-20");
  change(h, "timeline-to", "2026-12-01");
  assert.match(h.doc.querySelector("[data-timeline-filter-empty]").textContent, /Ngày bắt đầu đang sau ngày kết thúc/);
});

test("loading shows a skeleton and a status line; the page keeps its layout", async () => {
  let release;
  const h = harness(() => new Promise((resolve) => { release = resolve; }));
  await tick(h.w);
  assert.ok(h.doc.querySelector("[data-timeline-loading]"));
  assert.equal(h.doc.getElementById("timeline-status").textContent, "Đang tải…");
  assert.equal(h.doc.getElementById("timeline-reload").disabled, true);
  assert.equal(h.doc.getElementById("timeline-content").getAttribute("aria-busy"), "true");
  release([row(0, "content.items.publish")]);
  await tick(h.w);
  assert.equal(h.doc.querySelector("[data-timeline-loading]"), null);
  assert.equal(bodies(h).length, 1);
  assert.equal(h.doc.getElementById("timeline-content").getAttribute("aria-busy"), "false");
});

test("error shows Thử lại, which loads again", async () => {
  let fail = true;
  const h = harness(() => { if (fail) throw new Error("boom"); return [row(0, "content.items.publish")]; });
  await tick(h.w);
  const error = h.doc.querySelector("[data-timeline-error]");
  assert.match(error.textContent, /Không tải được lịch sử thao tác/);
  assert.equal(error.getAttribute("role"), "alert");
  fail = false;
  error.querySelector("[data-timeline-retry]").click();
  await tick(h.w);
  assert.equal(h.doc.querySelector("[data-timeline-error]"), null);
  assert.equal(bodies(h).length, 1);
  assert.equal(h.calls.length, 2);
});

test("missing RPC keeps the old card and hides the filters", async () => {
  const h = harness(() => { throw Object.assign(Error("missing"), { code: "PGRST202", missingFunction: true }); });
  await tick(h.w);
  assert.match(h.doc.querySelector("[data-timeline-missing]").textContent, /20261113100100_admin_timeline\.sql/);
  assert.equal(h.doc.querySelector("[data-go]").dataset.go, "#/ai-studio/audit");
  assert.equal(h.doc.getElementById("timeline-filters").hidden, true);
  assert.equal(h.doc.querySelector("[data-timeline-more]"), null);
});

test("Xem cũ hơn appends the next page and filters apply to all loaded rows", async () => {
  const first = Array.from({ length: 50 }, (_, i) => row(i, "content.item.draft"));
  const h = harness((name, params) => params.p_before ? [row(60, "ai.feature_switch")] : first);
  await tick(h.w);
  assert.deepEqual(h.calls[0], ["get_admin_timeline", { p_limit: 50, p_before: null }, "hub.read"]);
  const more = h.doc.querySelector("[data-timeline-more]");
  more.focus();
  more.click();
  await tick(h.w);
  assert.equal(h.calls[1][1].p_before, first[49].createdAt);
  assert.equal(bodies(h).length, 51);
  assert.equal(h.doc.querySelector("[data-timeline-more]"), null);
  assert.equal(h.doc.activeElement?.hasAttribute("data-timeline-toggle"), true, "focus is not dropped to the page when the button goes away");
  change(h, "timeline-filter", "ai");
  assert.equal(bodies(h).length, 1);
});

test("NilazaClearSensitiveAdminState empties rows and resets the filter controls", async () => {
  const h = harness(() => [row(0, "ai.feature_switch")]);
  await tick(h.w);
  change(h, "timeline-filter", "ai");
  h.w.NilazaClearSensitiveAdminState();
  assert.equal(h.T.state.rows.length, 0);
  assert.equal(h.doc.getElementById("timeline-filter").value, "all");
  assert.equal(h.doc.querySelector("table"), null);
  assert.equal(h.doc.querySelectorAll("#timeline-actor option").length, 1);
});

test("page, css and html keep the Owner-approved structure (LF only, 390px stacking rule)", () => {
  for (const file of ["apps/admin/timeline.html", "apps/admin/timeline.js", "apps/admin/timeline.css", "scripts/admin-v3-history.test.mjs"]) assert.doesNotMatch(read(file), /\r/, `${file} must stay LF`);
  const css = read("apps/admin/timeline.css");
  assert.match(css, /@media \(max-width: 720px\)[\s\S]*display: block/);
  assert.match(css, /-webkit-line-clamp: 3/);
  assert.match(css, /:focus-visible/);
  const html = read("apps/admin/timeline.html");
  assert.match(html, /id="timeline-reload"/);
  assert.match(html, /id="timeline-status" role="status" aria-live="polite"/);
});
