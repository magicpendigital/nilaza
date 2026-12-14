import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { checkReportSpecContract } from "./generate-report-spec-contract.mjs";
import { defaultWorkspaceRoot, loadReportSpecs, reportSpecDir, validateAllReportSpecs, validateReportSpec } from "./validate-report-spec.mjs";

const root = defaultWorkspaceRoot;
const clone = (value) => JSON.parse(JSON.stringify(value));
const numerology = () => clone(loadReportSpecs(root).find(({ spec }) => spec.id === "numerology.report").spec);
const generatedRelative = "supabase/functions/_shared/report-spec-contract.generated.ts";
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), "utf8");
const messages = (spec) => validateReportSpec(spec, root).join("\n");

test("every canonical Report Spec is valid", () => {
  assert.deepEqual(validateAllReportSpecs(root), []);
});

test("the draft numerology spec equals today's report: ids, order, titles, limits, optional name", () => {
  const spec = numerology();
  const payload = read("supabase/functions/_shared/numerology-payload.ts");
  const prompt = read("supabase/functions/_shared/numerology-report-prompt.ts");
  const content = JSON.parse(read("packages/content/data/numerology-report.json"));

  const idList = payload.match(/REPORT_SECTION_IDS[^=]*=\s*Object\.freeze\(\[([^\]]+)\]/);
  assert(idList, "REPORT_SECTION_IDS not found in numerology-payload.ts");
  const v1Ids = [...idList[1].matchAll(/"([a-z]+)"/g)].map((match) => match[1]);
  assert.deepEqual(spec.chapters.map((chapter) => chapter.id), v1Ids);

  for (const chapter of spec.chapters) assert.deepEqual(chapter.title, content.sections[chapter.id].title, `title of ${chapter.id}`);

  const limit = (key) => {
    const match = prompt.match(new RegExp(`\\b${key}:\\s*(\\d+)`));
    assert(match, `${key} not found in numerology-report-prompt.ts`);
    return Number(match[1]);
  };
  for (const chapter of spec.chapters) {
    const lead = chapter.id === "questions";
    assert.equal(chapter.words.min, lead ? limit("questionsLeadMin") : limit("acceptMin"), `words.min of ${chapter.id}`);
    assert.equal(chapter.words.max, lead ? limit("questionsLeadMax") : limit("acceptMax"), `words.max of ${chapter.id}`);
    if (lead) assert.equal(chapter.words.askMin, undefined);
    else {
      assert.equal(chapter.words.askMin, limit("askMin"), `words.askMin of ${chapter.id}`);
      assert.equal(chapter.words.askMax, limit("askMax"), `words.askMax of ${chapter.id}`);
    }
  }
  assert.deepEqual(spec.chapters.filter((chapter) => chapter.optional).map((chapter) => chapter.id), ["name"]);
  assert.equal(spec.status, "draft");
});

test("rejects a duplicate chapter id", () => {
  const spec = numerology();
  spec.chapters[1].id = spec.chapters[0].id;
  assert.match(messages(spec), /duplicate chapter id/);
});

test("rejects an unknown or self dependency", () => {
  const unknown = numerology();
  unknown.chapters.at(-1).dependsOn.push("nope");
  assert.match(messages(unknown), /dependsOn unknown chapter nope/);
  const self = numerology();
  self.chapters.at(-1).dependsOn.push("questions");
  assert.match(messages(self), /depends on itself/);
});

test("rejects a dependency on the same or a later parallel group, and reports a cycle", () => {
  const sameGroup = numerology();
  sameGroup.chapters[2].dependsOn.push("you");
  assert.match(messages(sameGroup), /chart: depends on you, which is not in an earlier parallelGroup/);

  const cycle = numerology();
  cycle.chapters[0].dependsOn.push("questions");
  const text = messages(cycle);
  assert.match(text, /you: depends on questions, which is not in an earlier parallelGroup/);
  assert.match(text, /dependency cycle: you -> questions -> you/);
});

test("rejects a parallel group that is not one contiguous run", () => {
  const spec = numerology();
  spec.chapters[1].parallelGroup = "other";
  assert.match(messages(spec), /parallelGroup core is not one contiguous run/);
});

test("rejects bad word ranges", () => {
  const inverted = numerology();
  inverted.chapters[0].words = { min: 400, max: 350 };
  assert.match(messages(inverted), /words\.min is above words\.max/);
  const lonely = numerology();
  delete lonely.chapters[0].words.askMax;
  assert.match(messages(lonely), /askMin and words\.askMax go together/);
  const outside = numerology();
  outside.chapters[0].words.askMax = 999;
  assert.match(messages(outside), /asked range must sit inside the accepted range/);
});

test("rejects a role with a missing or foreign route reference", () => {
  const missing = numerology();
  delete missing.roles.editor.routeRef;
  assert.match(messages(missing), /routeRef/);
  const foreign = numerology();
  foreign.roles.writer.routeRef = "astrology_insight.writer";
  assert.match(messages(foreign), /roles\.writer: routeRef must be numerology_report\.writer/);
  const swapped = numerology();
  swapped.roles.writer.routeRef = "numerology_report.editor";
  assert.match(messages(swapped), /roles\.writer: routeRef must be numerology_report\.writer/);
});

test("an active spec needs approval, a free chapter and a final version", () => {
  const unapproved = numerology();
  unapproved.status = "active";
  const text = messages(unapproved);
  assert.match(text, /an active spec needs contentApprovedBy/);
  assert.match(text, /an active spec cannot carry a -draft version/);

  const paid = numerology();
  paid.status = "active";
  paid.contentApprovedBy = "Owner";
  paid.version = "2026-12-20-numerology-report-v2";
  for (const chapter of paid.chapters) chapter.tier = "premium";
  assert.match(messages(paid), /an active spec needs at least one free chapter/);

  const ok = numerology();
  ok.status = "active";
  ok.contentApprovedBy = "Owner";
  ok.version = "2026-12-20-numerology-report-v2";
  assert.deepEqual(validateReportSpec(ok, root), []);
});

test("rejects structure the schema forbids", () => {
  const extra = numerology();
  extra.chapters[0].surprise = true;
  assert.match(messages(extra), /schema:/);
  const noCrisis = numerology();
  noCrisis.policy.safety.crisisBlock = false;
  assert.match(messages(noCrisis), /schema:/);
  const empty = numerology();
  empty.chapters = [];
  assert.match(messages(empty), /schema:/);
  const allOptional = numerology();
  for (const chapter of allOptional.chapters) chapter.optional = true;
  assert.match(messages(allOptional), /at least one chapter must not be optional/);
});

test("the generated Edge copy matches the canonical files", () => {
  assert.equal(checkReportSpecContract(root), true);
});

function scratchCopy() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "report-spec-"));
  fs.cpSync(path.join(root, reportSpecDir), path.join(dir, reportSpecDir), { recursive: true });
  fs.mkdirSync(path.join(dir, path.dirname(generatedRelative)), { recursive: true });
  fs.copyFileSync(path.join(root, generatedRelative), path.join(dir, generatedRelative));
  return dir;
}

test("the check fails when a spec changes without regenerating, or the copy is missing", () => {
  const dir = scratchCopy();
  try {
    assert.equal(checkReportSpecContract(dir), true);
    const specFile = path.join(dir, reportSpecDir, "specs", "numerology-report-v2.json");
    const spec = JSON.parse(fs.readFileSync(specFile, "utf8"));
    spec.chapters[0].title.vi = "Tiêu đề đã sửa";
    fs.writeFileSync(specFile, `${JSON.stringify(spec, null, 2)}\n`);
    assert.equal(checkReportSpecContract(dir), false);
    fs.rmSync(path.join(dir, generatedRelative));
    assert.equal(checkReportSpecContract(dir), false);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("generating from an invalid spec throws instead of writing a bad copy", () => {
  const dir = scratchCopy();
  try {
    const specFile = path.join(dir, reportSpecDir, "specs", "numerology-report-v2.json");
    const spec = JSON.parse(fs.readFileSync(specFile, "utf8"));
    spec.chapters[0].dependsOn.push("ghost");
    fs.writeFileSync(specFile, `${JSON.stringify(spec, null, 2)}\n`);
    assert.throws(() => checkReportSpecContract(dir), /Report Spec is invalid/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
