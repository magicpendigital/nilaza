import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { backlogCodes, checkPlanSize, codesIn } from "./check-plan-size.mjs";

const backlog = { items: [{ id: "HO-02" }, { id: "TA-02 · CH-04" }, { id: "AD-28–31" }, { id: "N-04" }] };

test("composite ids and ranges in the backlog are expanded", () => {
  assert.deepEqual([...backlogCodes(backlog)].sort(), ["AD-28", "AD-29", "AD-30", "AD-31", "CH-04", "HO-02", "N-04", "TA-02"]);
  assert.deepEqual([...codesIn("AD-28–31 và UTF-8, SHA-256")].sort(), ["AD-28", "AD-29", "AD-30", "AD-31"]);
});

test("a short PLAN with known codes passes (LF and CRLF)", () => {
  const plan = "# PLAN\n- HO-02 và AD-30 còn mở\n- N-04\n";
  assert.deepEqual(checkPlanSize(plan, backlog), []);
  assert.deepEqual(checkPlanSize(plan.replace(/\n/g, "\r\n"), backlog), []);
});

test("more than 200 lines fails", () => {
  const plan = Array.from({ length: 201 }, () => "dòng").join("\n");
  const errors = checkPlanSize(plan, backlog);
  assert.equal(errors.length, 1);
  assert.match(errors[0], /201 dòng/);
  assert.deepEqual(checkPlanSize(Array.from({ length: 200 }, () => "dòng").join("\n"), backlog), []);
});

test("a line over 400 characters fails and is counted in characters, not bytes", () => {
  assert.deepEqual(checkPlanSize("ế".repeat(400), backlog), []);
  const errors = checkPlanSize(`ok\n${"ế".repeat(401)}`, backlog);
  assert.equal(errors.length, 1);
  assert.match(errors[0], /dòng 2 dài 401/);
});

test("an unknown backlog code fails once, other prefixes are ignored", () => {
  const errors = checkPlanSize("HO-02\nHO-99 và HO-99\nAD-32\nZZ-12 UTF-8", backlog);
  assert.equal(errors.length, 2);
  assert.match(errors[0], /dòng 2: mã mục HO-99/);
  assert.match(errors[1], /dòng 3: mã mục AD-32/);
});

test("the repository PLAN.md and backlog satisfy the check", () => {
  const plan = fs.readFileSync(new URL("../PLAN.md", import.meta.url), "utf8");
  const real = JSON.parse(fs.readFileSync(new URL("../docs/backlog/review-2026-10-30.json", import.meta.url), "utf8"));
  assert.deepEqual(checkPlanSize(plan, real), []);
});
