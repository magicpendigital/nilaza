# Report Spec (lot P1 of the Advisor report pipeline)

Canonical, hand-edited source for a multi-chapter AI report. Design: `docs/proposals/ADVISOR_REPORT_PIPELINE_2026-12-05.vi.md` (sections 4, 6 and 10).

- `report-spec.schema.json` is the structure (JSON Schema, checked with Ajv).
- `specs/*.json` are the specs. Each one is checked by `scripts/validate-report-spec.mjs` for the rules a schema cannot say: unique chapter ids, dependencies only on chapters in an **earlier** `parallelGroup`, no cycle, each group one contiguous run, word ranges, a route reference per role named `<feature>.<role>`, and for `status: active` an Owner approval, a free chapter and a non-draft version.
- `supabase/functions/_shared/report-spec-contract.generated.ts` is the read-only copy for the Edge runtime. **Never edit it.** Recreate it with `npm run report-spec:contract:generate`; `npm run report-spec:contract:check` (run in CI) fails when it is stale or the spec is invalid.

## Status of this lot

- Nothing reads the spec at run time yet, so adding or changing a spec changes no behaviour. Admin and app copies are generated later (lots P4 and P5) when they have a reader.
- `numerology-report-v2.json` is a **draft** that reproduces today's seven sections (same ids, order, approved titles and word limits; a test pins this to the v1 code). Differences from v1 are only things v1 cannot express: the `questions` chapter sits in a later group and depends on the others so it can avoid repeating them, and the `name` chapter is `optional` (v1 writes it only when name numbers were sent).
- Placeholders, not measured values: `policy.maxCostMicro`, `policy.maxStrongCalls`, `policy.specificity.minScore` and every `tier` (Owner question Q7 is open). They are fixed after lot P0 measures cost and quality.
- `knowledgeBlockQuery` is a key the runtime resolves to the approved text blocks of that chapter; its resolution is defined in lot P3.
- When a run skips an `optional` chapter, chapters that depend on it treat the dependency as satisfied.
