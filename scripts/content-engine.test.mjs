import assert from "node:assert/strict";
import test from "node:test";
import { conforms, dir, gate, health, lineWeights, load, nextBrief, problems, reserves, similarity, validJudges, verdict } from "./content-engine.mjs";

const policy = load(`${dir}/policy.json`);
const brand = load("packages/growth-nilaza/brand-data/brand-data.json");
const seven = load(`${dir}/ledger.json`).posts.slice(0, 7);
const ledger = () => ({ posts: structuredClone(seven), events: [], emptyRuns: 0 });
const fresh = () => ({
  line: "gui-cho-dua-ban", text: "Con số ngày sinh bảo tôi kiên nhẫn.\nThang máy thì chưa đọc tới đoạn đó.", caption: "Ai có đứa bạn bấm nút sáu lần cho thang máy sợ?",
  scene: "Cô gái đứng trước thang máy, ngón tay bấm nút.", prop: "nút thang máy", premise: "Số chủ đạo kiên nhẫn gặp thang máy chậm.", flip: false,
  factors: { scene: "van-phong", telling: "truoc-sau", camera: "toan-than", time: "buoi-sang", openEmotion: "buc-nhe", closeEmotion: "can-dam", technique: "phong-dai", layout: "chu-tren-phai", sound: "tieng-canh" },
});

test("dữ liệu hợp lệ và bài mới thật thì qua cổng máy", () => {
  assert.deepEqual(problems(policy, ledger(), load(`${dir}/calibration.json`)), []);
  assert.deepEqual(gate(fresh(), ledger(), policy, brand), []);
});
test("chặn lặp lời dù đổi dấu câu và chữ hoa", () => {
  const c = fresh(); c.text = "ĐỪNG hỏi lá bài bao giờ hết buồn, hỏi tối nay ăn gì trước đã!";
  assert.ok(gate(c, ledger(), policy, brand).some((x) => x.startsWith("lời giống fb-01")));
  assert.equal(similarity("", "a"), 0);
});
test("chặn lặp đồ vật, lặp cách làm và khuôn hai vế", () => {
  const c = fresh(); c.prop = "Điện thoại"; assert.ok(gate(c, ledger(), policy, brand).some((x) => x.includes("đồ vật chính trùng")));
  const d = fresh(); d.factors = structuredClone(seven[6].factors); const g = gate(d, ledger(), policy, brand);
  assert.ok(g.some((x) => x.includes("cách trình bày trùng")) && g.some((x) => x.includes("0/9")));
  const l = ledger(); l.posts.slice(-3).forEach((p) => { p.flip = true; }); const e = fresh(); e.flip = true;
  assert.ok(gate(e, l, policy, brand).some((x) => x.includes("hai vế")));
});
test("chặn từ cấm, tuyên bố sản phẩm, đường dẫn, dòng chưa được tự động", () => {
  for (const [k, v, want] of [["text", `Hôm nay ${brand.bannedWords[0]} nhé`, "từ cấm"], ["caption", "Tải ứng dụng đi", "sản phẩm"], ["caption", "Xem https://vi.du", "đường dẫn"], ["caption", "Tag một Thiên Bình bạn thương", "xin tương tác"], ["line", "khong-lam-gi", "chưa được chạy tự động"]]) {
    const c = fresh(); c[k] = v; assert.ok(gate(c, ledger(), policy, brand).some((x) => x.includes(want)), want);
  }
});
test("đề bài chọn dòng đang thiếu và mồi chưa dùng", () => {
  const l = ledger(); l.posts.forEach((p) => { p.line = "chua-gui"; p.seed = policy.seeds[0]; });
  const b = nextBrief(l, policy, brand, () => 0.3); assert.notEqual(b.line, "chua-gui"); assert.ok(!b.seeds.includes(policy.seeds[0])); assert.equal(new Set(b.seeds).size, 3);
  const t = ledger(); t.posts.forEach((p) => { p.line = "la-bai-ke-chuyen"; }); t.posts.slice(-2).forEach((p) => { p.line = "chua-gui"; });
  assert.equal(nextBrief(t, policy, brand, () => 0.3).line, "gui-cho-dua-ban");
});
const row = (n, stop = 2) => ({ scores: n, stop, fix: "" });
const anchors = [{ id: "g", label: "good" }, { id: "b", label: "bad" }];
test("giám khảo chấm ngược bài kiểm tra ẩn bị loại", () => {
  assert.deepEqual(validJudges({ x: { g: row([2, 2, 2, 2, 2, 2, 1]), b: row([1, 1, 1, 1, 1, 1, 1]) }, y: { g: row([1, 1, 1, 1, 1, 1, 1]), b: row([1, 1, 1, 1, 1, 1, 1]) } }, anchors), ["x"]);
});
test("trượt khi có mục 0, ý cũ, hoặc kém bài đã duyệt", () => {
  const by = (s) => ({ x: { g: row([2, 2, 2, 2, 1, 1, 1]), c: row(s) } }); const v = (s, n = 2) => verdict("c", by(s), ["x"], n, anchors, policy);
  assert.equal(v([2, 2, 2, 2, 2, 1, 1]).pass, true); assert.equal(v([2, 2, 2, 0, 2, 2, 2]).pass, false);
  assert.equal(v([2, 2, 2, 2, 2, 2, 2], 0).pass, false); assert.equal(v([2, 2, 1, 1, 1, 1, 1]).pass, false);
});
test("tự học trong giới hạn và tự dừng khi số xấu, có sự cố, hoặc hết bài đạt", () => {
  const l = ledger(); const base = lineWeights(l, policy, brand);
  l.posts = Array.from({ length: 12 }, (_, i) => ({ ...structuredClone(seven[0]), id: `m${i}`, line: i < 6 ? "chua-gui" : "gui-cho-dua-ban", metrics: { reach: 100, saves: i < 6 ? 20 : 1, shares: 0 } }));
  const w = lineWeights(l, policy, brand);
  assert.equal(w["chua-gui"], base["chua-gui"] * policy.learning.high); assert.equal(w["gui-cho-dua-ban"], base["gui-cho-dua-ban"] * policy.learning.low);
  assert.ok(health(l, policy).some((x) => x.includes("dưới một nửa")));
  assert.deepEqual(health(ledger(), policy), []); assert.ok(health({ ...ledger(), emptyRuns: 2 }, policy).length && health({ ...ledger(), events: [{ what: "bình luận xấu" }] }, policy).length && health(ledger(), { ...policy, paused: true }).length);
});
test("đầu ra sai lược đồ bị từ chối", () => {
  const s = { type: "object", required: ["a"], properties: { a: { type: "integer", minimum: 0, maximum: 2 } } };
  assert.equal(conforms(s, { a: 2 }), true); assert.equal(conforms(s, { a: 3 }), false); assert.equal(conforms(s, {}), false);
});
test("bài dự bị: chỉ bài đã đạt, điểm cao trước; cảnh khó vẽ bị chặn", () => {
  const c = (id, total, pass) => ({ id, verdict: { total, pass, stop: 1 } });
  assert.deepEqual(reserves({ winner: { id: "a" }, rounds: [{ candidates: [c("a", 16, true), c("b", 13, true), c("d", 15, false), c("e", 14, true), { id: "g" }] }] }).map((x) => x.id), ["e", "b"]);
  const mirror = { ...structuredClone(seven[0]), scene: "Cô ngồi trước gương tiệm tóc." };
  const why = (scene) => gate({ ...mirror, scene }, { ...ledger(), posts: [] }, policy, brand).join();
  assert.match(why("cua-nha"), /thiếu lời tả/); assert.match(why("chữ ".repeat(61).trim()), /cảnh dài hơn/);
  assert.ok(gate(mirror, { ...ledger(), posts: [] }, policy, brand).some((x) => x.includes("khó vẽ")));
});
