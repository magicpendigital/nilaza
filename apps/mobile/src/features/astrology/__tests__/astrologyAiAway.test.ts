import { reduceAstrologyAiAway, type AstrologyAiAway } from "../astrologyAiAway";

const report = { id: "chart-1" } as never;
const working: AstrologyAiAway = { state: "working", report, question: "Q", factIds: ["f1"] };

test("started keeps the chart and the question so the answer can be reopened", () => {
  expect(reduceAstrologyAiAway(null, { type: "started", report, question: "Q", factIds: ["f1"] })).toEqual(working);
});

test("settled and consumed clear the hand-over", () => {
  expect(reduceAstrologyAiAway(working, { type: "settled", ok: true })).toBeNull();
  expect(reduceAstrologyAiAway(working, { type: "consumed" })).toBeNull();
});

test("ready and failed keep the chart and question; without a started request they change nothing", () => {
  const ready = reduceAstrologyAiAway(working, { type: "ready", invocation: {} as never, correlation: {} as never, result: {} as never });
  expect(ready).toMatchObject({ state: "ready", question: "Q", report });
  expect(reduceAstrologyAiAway(working, { type: "failed", code: "feature_paused" })).toEqual({ ...working, state: "failed", code: "feature_paused" });
  expect(reduceAstrologyAiAway(null, { type: "ready", invocation: {} as never, correlation: {} as never, result: {} as never })).toBeNull();
  expect(reduceAstrologyAiAway(null, { type: "failed" })).toBeNull();
});
