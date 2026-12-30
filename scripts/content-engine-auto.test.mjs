import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { AI_LINE, applyResults, buildPackage, crashed, heldPosts, localAt, nextSlot, resumed } from "./content-engine-auto.mjs";
import { dir, health, load, mergeLedger } from "./content-engine.mjs";

const { schedule } = load(`${dir}/policy.json`); const now = Date.parse("2027-01-08T02:00:00Z");
const row = (ma_bai, trang_thai, gio_hen, x = {}) => ({ ma_bai, kenh: "facebook", trang_thai, gio_hen, gio_dang: null, so_lieu: null, so_lieu_luc: null, ...x });

test("giờ kế tiếp cách bài gần nhất ít nhất hai ngày, đúng 20 giờ Việt Nam", () => {
  assert.equal(localAt(nextSlot([row("fb-03", "scheduled", "2027-01-09T13:00:00Z")], new Set(), schedule, Date.parse("2027-01-09T02:00:00Z"))), "2027-01-11 20:00");
  assert.equal(nextSlot([row("fb-03", "scheduled", "2027-01-09T13:00:00Z")], new Set(), schedule, now), null); // còn hơn ba ngày: chưa làm vội
  assert.equal(localAt(nextSlot([row("a", "posted", "2027-01-01T13:00:00Z")], new Set(), schedule, now)), "2027-01-09 20:00"); // chừa đủ giờ báo trước
  assert.equal(localAt(nextSlot([row("a", "skipped", "2027-01-20T13:00:00Z")], new Set(), schedule, now)), "2027-01-09 20:00");
});
test("còn bài tự đăng đang chờ thì không làm thêm", () => {
  assert.equal(nextSlot([row("v-1", "pending", "2027-01-09T13:00:00Z")], new Set(["v-1"]), { ...schedule, leadDays: 30 }, now), null);
  assert.notEqual(nextSlot([row("v-1", "posted", "2027-01-07T13:00:00Z")], new Set(["v-1"]), schedule, now), null);
});
test("số liệu mca về đúng bài, không đụng bài khác", () => {
  const l = { posts: [{ id: "v-1", status: "pending", metrics: null }, { id: "v-2", status: "trial", metrics: null }], events: [], emptyRuns: 0 };
  const out = applyResults(l, [row("v-1", "posted", "2027-01-07T13:00:00Z", { gio_dang: "2027-01-07T13:20:00Z", so_lieu: { nguoi_xem: 50, chia_se: 2, binh_luan: 1, cam_xuc: 9 }, so_lieu_luc: "x" })]);
  assert.deepEqual(out.posts[0].metrics, { reach: 50, saves: null, shares: 2, comments: 1, reactions: 9, measuredAt: "x" });
  assert.equal(out.posts[0].at, "2027-01-07T13:20:00Z"); assert.deepEqual(out.posts[1], l.posts[1]);
});
test("gói chỉ có khi mọi cổng đạt, và luôn có câu ghi hình AI", () => {
  const w = { id: "a", line: "chua-gui", text: "Dòng một\nDòng hai", caption: "Lời đăng.", blocked: [], verdict: { pass: true, total: 14, novelty: 2 } };
  const log = { runId: "v-1", policyOnMain: true, winner: w, rounds: [{ candidates: [w] }], image: { ok: true, used: "a", tries: [1] } };
  const p = buildPackage(log, "x/bai.png", Buffer.from("x"), [1080, 1350]);
  assert.equal(p.ban_theo_kenh[0].loi_dang, `Lời đăng.\n\n${AI_LINE}`); assert.equal(p.kiem.sha256, p.tep.anh.sha256); assert.deepEqual(p.tu_dang, { dong: "chua-gui" });
  assert.ok(Object.values(p.kiem.cong).every((v) => v.startsWith("ĐẠT")));
  for (const bad of [{ ...log, policyOnMain: false }, { ...log, image: { ...log.image, ok: false } }, { ...log, winner: { ...w, verdict: { ...w.verdict, pass: false } }, rounds: [] }, { ...log, image: { ...log.image, used: "khac" } }]) assert.throws(() => buildPackage(bad, "x", Buffer.from("x"), [1, 1]));
});
test("sổ sản xuất không làm quên bài cũ trong repo", () => {
  const m = mergeLedger({ posts: [{ id: "a", v: 1 }, { id: "b" }] }, { posts: [{ id: "a", v: 2 }, { id: "v-1" }], events: [], emptyRuns: 1 });
  assert.deepEqual(m.posts.map((p) => p.id), ["b", "a", "v-1"]); assert.equal(m.posts[1].v, 2); assert.equal(m.emptyRuns, 1);
});
test("tự dừng rồi thì Owner cho chạy lại được, và chuỗi yếu mới lại dừng", () => {
  const policy = load(`${dir}/policy.json`); const g = policy.learning;
  const post = (i, shares) => ({ id: `p${i}`, line: "chua-gui", at: new Date(now + i * 86_400_000).toISOString(), metrics: { reach: 100, saves: null, shares, comments: 0 } });
  const posts = [...Array(g.minMeasured)].map((_, i) => post(i, i < g.minMeasured - g.stopAfter ? 20 : 1));
  const l = { posts, events: [{ what: "x" }], emptyRuns: 5 }; assert.equal(health(l, policy).length, 3);
  const back = resumed(l, post(g.minMeasured, 0).at); assert.deepEqual(health(back, policy), []);
  back.posts = [...posts, ...[...Array(g.stopAfter)].map((_, i) => post(g.minMeasured + 1 + i, 1))]; assert.equal(health(back, policy).length, 1);
});
test("vòng chết giữa chừng cũng đếm để tự dừng", () => {
  const policy = load(`${dir}/policy.json`); let l = { posts: [{ id: "v-1", status: "trial" }], events: [], emptyRuns: 0 };
  for (let i = 0; i < policy.emptyRunsBeforeStop; i++) l = crashed(l, "v-1");
  assert.equal(l.posts[0].status, "dropped"); assert.equal(health(l, policy).length, 1);
});
test("bài quá giờ mà mca còn giữ thì đếm, bài chưa tới giờ hoặc trước lần chạy lại thì không", () => {
  const rows = [row("v-1", "pending", "2027-01-05T13:00:00Z"), row("v-2", "pending", "2027-01-07T13:00:00Z"), row("v-3", "pending", "2027-01-09T13:00:00Z"), row("fb-04", "pending", "2027-01-05T13:00:00Z")];
  const mine = new Set(["v-1", "v-2", "v-3"]);
  assert.deepEqual(heldPosts(rows, mine, now).map((r) => r.ma_bai), ["v-1", "v-2"]);
  assert.deepEqual(heldPosts(rows, mine, now, "2027-01-06T00:00:00Z").map((r) => r.ma_bai), ["v-2"]);
});
test("dòng bài khai với mca khớp ngưỡng", () => {
  const o = load("mca-tu-dang.json"); assert.equal(o.luat[0], `${dir}/policy.json`); assert.deepEqual(o.dong.map((d) => d.ma).sort(), [...load(o.luat[0]).autoLines].sort());
  for (const f of o.luat) assert.ok(statSync(f).size < 256 * 1024, f);
  for (const f of ["calibration.json", "brand-data.json", "content-engine.mjs", "content-engine-auto.mjs"]) assert.ok(o.luat.some((x) => x.endsWith(`/${f}`)), f);
});
test("ảnh đã đặt chữ mang nhãn AI trong tệp", () => {
  const t = mkdtempSync(join(tmpdir(), "nhan-ai-"));
  try {
    writeFileSync(join(t, "chu.txt"), "Thử nhãn"); execFileSync("python", ["-X", "utf8", `${dir}/dat-chu.py`, ".", `${dir}/runs/thu-6/bai.png`, join(t, "chu.txt"), join(t, "o.png")]);
    assert.ok(readFileSync(join(t, "o.png")).includes("digitalsourcetype/trainedAlgorithmicMedia"));
  } finally { rmSync(t, { recursive: true, force: true }); }
});
