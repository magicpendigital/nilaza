import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// PLAN.md size guard (lô 0.1, 18/12/2026). PLAN.md is the first file every agent reads, so it must stay short:
// at most MAX_LINES lines, at most MAX_LINE_CHARS characters per line, and every backlog code it cites
// (HO-02, AD-07, AD-28–31 ...) must exist in docs/backlog/review-2026-10-30.json.
export const MAX_LINES = 200;
export const MAX_LINE_CHARS = 400;

const root = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const planPath = "PLAN.md";
const backlogPath = "docs/backlog/review-2026-10-30.json";
// Prefix, two digits, optional range such as AD-28–31 or AD-28-31. Not part of a longer word or number.
const codePattern = /(?<![A-Za-z0-9])([A-Z]{1,3})-(\d{2})(?:\s?[–-]\s?(\d{2}))?(?!\d)/g;

function expand(match) {
  const [, prefix, first, last] = match;
  const from = Number(first);
  const to = last === undefined ? from : Number(last);
  const codes = [];
  for (let value = from; value <= Math.max(from, to) && value - from < 100; value += 1) codes.push(`${prefix}-${String(value).padStart(2, "0")}`);
  return codes;
}

export function codesIn(text) {
  const codes = new Set();
  for (const match of String(text).matchAll(codePattern)) for (const code of expand(match)) codes.add(code);
  return codes;
}

export function backlogCodes(backlog) {
  const codes = new Set();
  for (const item of backlog?.items || []) for (const code of codesIn(item?.id)) codes.add(code);
  return codes;
}

export function checkPlanSize(planText, backlog, { maxLines = MAX_LINES, maxLineChars = MAX_LINE_CHARS } = {}) {
  const errors = [];
  const lines = String(planText).replace(/\r\n/g, "\n").replace(/\n$/, "").split("\n");
  if (lines.length > maxLines) errors.push(`${planPath} có ${lines.length} dòng, tối đa ${maxLines}. Chuyển phần cũ sang docs/status/archive/.`);
  lines.forEach((line, index) => {
    const length = [...line].length;
    if (length > maxLineChars) errors.push(`${planPath} dòng ${index + 1} dài ${length} ký tự, tối đa ${maxLineChars}. Rút gọn hoặc chuyển chi tiết sang hồ sơ/kho lưu.`);
  });
  const known = backlogCodes(backlog);
  const prefixes = new Set([...known].map((code) => code.split("-")[0]));
  const reported = new Set();
  lines.forEach((line, index) => {
    for (const match of line.matchAll(codePattern)) {
      if (!prefixes.has(match[1])) continue;
      for (const code of expand(match)) {
        if (!known.has(code) && !reported.has(code)) {
          reported.add(code);
          errors.push(`${planPath} dòng ${index + 1}: mã mục ${code} không có trong ${backlogPath}.`);
        }
      }
    }
  });
  return errors;
}

function main() {
  const plan = fs.readFileSync(path.join(root, planPath), "utf8");
  const backlog = JSON.parse(fs.readFileSync(path.join(root, backlogPath), "utf8"));
  const errors = checkPlanSize(plan, backlog);
  if (errors.length) {
    console.error("PLAN size check failed:");
    for (const error of errors) console.error(`- ${error}`);
    process.exit(1);
  }
  console.log(`PLAN size check passed (${plan.split("\n").length} lines max ${MAX_LINES}, line max ${MAX_LINE_CHARS}, backlog codes consistent).`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
