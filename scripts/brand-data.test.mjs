import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { check, lintText } from "./brand-data.mjs";

const load = () => JSON.parse(readFileSync(new URL("../packages/growth-nilaza/brand-data/brand-data.json", import.meta.url), "utf8"));
const day = "2026-12-29";

test("bộ dữ liệu hiện tại đạt", () => assert.deepEqual(check(load(), day), []));
test("tệp bị đổi thì báo", () => { const d = load(); d.character.files[0].sha256 = "0".repeat(64); assert.match(check(d, day).join(), /đã đổi/); });
test("dùng tệp cũ thì báo", () => { const d = load(); d.retired.push({ path: d.character.files[1].path, reason: "thử" }); assert.match(check(d, day).join(), /danh sách bỏ/); });
test("câu hết hạn thì báo", () => assert.match(check(load(), "2027-10-01").join(), /C-001 hết hạn/));
test("tự duyệt câu chưa có gốc thì báo", () => { const d = load(); d.claims[1].status = "approved"; assert.match(check(d, day).join(), /C-002 ghi đã duyệt/); });
test("màu lệch thì báo", () => { const d = load(); d.palette.teal = "#000000"; assert.match(check(d, day).join(), /Bảng màu/); });
test("bắt từ cấm theo từ trọn vẹn", () => {
  const d = load();
  assert.deepEqual(lintText("Nilaza CHỮA LÀNH bạn", d), ["chữa lành"]);
  assert.deepEqual(lintText("Đánh giá lại một ngày.", d), []);
  assert.deepEqual(lintText("Tối nay ăn gì trước đã.", d), []);
});
