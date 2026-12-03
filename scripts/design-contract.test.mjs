import assert from "node:assert/strict";
import test from "node:test";
import { contractBoardIds, loadContracts, summarizeContracts, validateContracts } from "./design-contract.mjs";

const fileExists = (relative) => relative === "apps/mobile/src/features/tarot/TarotFreeNote.tsx";
function contracts() {
  return {
    schemaVersion: 1,
    artifactUrl: "https://claude.ai/artifact/TestCanvas01",
    audit: { auditedOn: "2026-11-29", canvasVersion: "v1", codeCommit: "abc1234" },
    statuses: { done: "d", partial: "p", different: "x", missing: "m", blocked: "b", superseded: "s", unverified: "u" },
    verifications: { "code-read": "c", screenshot: "s", device: "d" },
    plannedSteps: { R1: "Tarot result" },
    pages: [{ id: "page-a", registryEntryId: "entry-a" }],
    screens: [
      { board: "TarotFreeNote", page: "page-a", title: "Result", group: "Batch C", status: "different", verification: "code-read", code: ["apps/mobile/src/features/tarot/TarotFreeNote.tsx"], gaps: ["Report block missing"], plannedStep: "R1" },
      { board: "TarotAISheet", page: "page-a", title: "AI sheet", group: "Tarot v2", status: "missing", verification: "code-read", code: [], gaps: ["Uses a system alert"], plannedStep: "R1" }
    ]
  };
}

test("a well-formed contract passes and summarizes by status and step", () => {
  const data = contracts();
  assert.deepEqual(validateContracts(data, { fileExists }), []);
  assert.deepEqual(summarizeContracts(data), { total: 2, byStatus: { different: 1, missing: 1 }, byStep: { R1: 2 }, byLifecycle: { current: 2 } });
  assert.deepEqual([...contractBoardIds(data)], ["TarotFreeNote", "TarotAISheet"]);
});

test("unknown status, page, verification and step are rejected", () => {
  const data = contracts();
  Object.assign(data.screens[0], { status: "finished", page: "page-z", verification: "guess", plannedStep: "R9" });
  const errors = validateContracts(data, { fileExists }).join("\n");
  assert.match(errors, /unknown status finished/);
  assert.match(errors, /page page-z is not listed/);
  assert.match(errors, /unknown verification guess/);
  assert.match(errors, /plannedStep must be null or one of R1/);
});

test("rows must name code, gaps and a plan step for their status", () => {
  const data = contracts();
  data.screens[0].code = [];
  data.screens[1].gaps = [];
  data.screens[1].plannedStep = null;
  const errors = validateContracts(data, { fileExists }).join("\n");
  assert.match(errors, /TarotFreeNote: status different needs at least one code path/);
  assert.match(errors, /TarotAISheet: status missing must name its gaps/);
  assert.match(errors, /TarotAISheet: status missing needs a plannedStep/);
});

test("missing or unsafe code paths and duplicate boards are rejected", () => {
  const data = contracts();
  data.screens[0].code = ["apps/mobile/src/Gone.tsx", "../outside.ts"];
  data.screens[1].board = "TarotFreeNote";
  const errors = validateContracts(data, { fileExists }).join("\n");
  assert.match(errors, /code path does not exist: apps\/mobile\/src\/Gone\.tsx/);
  assert.match(errors, /invalid code path \.\.\/outside\.ts/);
  assert.match(errors, /duplicate board id: TarotFreeNote/);
});

test("the repository contract file is valid", () => {
  const data = loadContracts();
  assert.ok(data, "docs/design/SCREEN_CONTRACTS.json must exist");
  assert.deepEqual(validateContracts(data), []);
  for (const board of ["TarotFreeNote", "ReaderSuggest", "TarotNoteStates", "TarotAISheet", "AdminModelCampaigns"]) assert.ok(contractBoardIds(data).has(board), board);
});

test("lifecycle must be known and an archived board needs supersededBy", () => {
  const data = contracts();
  data.screens[0].lifecycle = "retired";
  data.screens[1].lifecycle = "archived";
  const errors = validateContracts(data, { fileExists }).join("\n");
  assert.match(errors, /lifecycle must be one of current, reference, archived/);
  assert.match(errors, /TarotAISheet: an archived board needs supersededBy/);
  data.screens[0].lifecycle = "current";
  data.screens[1].supersededBy = "TarotFreeNote";
  assert.deepEqual(validateContracts(data, { fileExists }), []);
});

test("a page registryEntryId missing from the registry is rejected when registryIds is given", () => {
  const errors = validateContracts(contracts(), { fileExists, registryIds: new Set(["other"]) }).join("\n");
  assert.match(errors, /registryEntryId entry-a is not an entry/);
});
