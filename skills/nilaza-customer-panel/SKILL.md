---
name: nilaza-customer-panel
description: Run synthetic Vietnamese customer personas as parallel sub-agents that use a prototype (Claude Artifact or screenshots) or a running build and critique it before Owner design approval and again after coding. Five personas - gen Z discovery, emotional reflection, wisdom mentor, social sharer, premium buyer - return structured findings on first impression, drop-off, undiscovered content, sharing and paying; the orchestrator merges a review record and holds a designer debate. Use inside nilaza-ux-design-gate and for customer-perspective QA of any changed mobile flow.
---

# Nilaza Customer Panel

Goal: put the target customer in front of the design **before** code exists, argue with the UI/UX team, and repeat on the built product. You are the **orchestrator**: you brief independent persona agents, merge their findings, run the debate, decide and record. You do not play the personas yourself and you do not review a design you made without fresh persona agents.

Every persona is a **synthetic hypothesis, not validated with real users**. Findings tell the team what to test and fix; they never count as customer research or market evidence. Say so in the record and in the Owner report.

Fits into: `$nilaza-ux-design-gate` (Step 5, before Owner approval) and `docs/CUSTOMER_PERSPECTIVE_QA.md` (post-coding QA, evidence channels `code_audit`, `web_export`, `native_device`). Full procedure: [references/panel-run.md](references/panel-run.md).

## Personas

| Persona id (matches `packages/agent-config/coding-agents.json`) | customerGroup | File |
|---|---|---|
| `gen_z_discovery_customer_qa_agent` | gen_z_discovery | [gen-z-discovery](references/personas/gen-z-discovery.md) |
| `emotional_reflection_customer_qa_agent` | emotional_relationship_reflection | [emotional-reflection](references/personas/emotional-reflection.md) |
| `wisdom_mentor_customer_qa_agent` | deeper_mentor_wisdom_seeker | [wisdom-mentor](references/personas/wisdom-mentor.md) |
| `social_sharer_customer_qa_agent` | social_sharer | [social-sharer](references/personas/social-sharer.md) |
| `premium_buyer_customer_qa_agent` | premium_considering_buyer | [premium-buyer](references/personas/premium-buyer.md) |

All five are declared in `packages/agent-config/coding-agents.json` and in the workflows `customer_perspective_pre_design_review` and `customer_perspective_post_coding_qa` (`packages/agent-config/feature-workflows.json`). `npm run feature:preflight` accepts only these ids in `customerReview.personas`. Adding or changing a persona goes through `$nilaza-plan-qc`; this skill does not edit config.

## When to use

- Before Owner design approval of any UI work (default: all five for reflection features).
- After coding, on the running build, for the same scenarios.
- Add or drop personas by relevance and say why in the record: compatibility and share screens need `social_sharer`; Premium, credits and any money flow need `premium_buyer` (run at high effort); night-time emotional features need `emotional_reflection`.

## Run in six steps

1. **Scenario.** Write the task each persona attempts (for example "open Bản đồ số, understand your core numbers, find what else there is to read") plus the success question. Pick personas.
2. **Brief.** One sub-agent per persona, in parallel. Each gets only: its persona file, the scenario, the prototype (read the Artifact URL with the Artifact tool, action `read`, or sanitized screenshots) or the running build, and the output shape from panel-run.md. **Never pass other personas' outputs, your own opinion or the designer's rationale.** Model guidance: Sonnet 5.5, effort high (medium only for a quick recheck of a small change).
3. **Collect.** Each returns structured findings: first 5 seconds impression, where they would drop off, what confused them, content they never discovered, what they would share and why, what would make them pay or refuse, emotional tone issues, top 3 changes. Each finding carries severity P0-P3 and status `observed_on_prototype`, `observed_on_build` or `hypothesis`.
4. **Merge.** Write `docs/customer-reviews/<taskId>.md` (format: `docs/customer-reviews/README.md`). Deduplicate; keep who said what; mark agreement across personas (a P1 from three personas outranks a P1 from one).
5. **Debate.** The UI/UX designer agent answers every P0 and P1 (accept or reject with a reason); each persona replies once; you decide, and list concrete prototype changes. Do not average disagreement away; record dissent.
6. **Close.** Revise and republish the prototype, then record in the feature plan: `customerReview: {personas:[ids], recordPath, purchasePsychology, shareMotivation}`. Report to the Owner in Vietnamese: what the panel found, what changed, what was rejected, what is still a hypothesis.

## Rules

- Personas critique experience, not implementation; they never see source code, tokens or secrets. Use fictional questions and seeded or synthetic data only; no real journals, birth data, chats or account identifiers.
- An agent that cannot observe something (not shown in the prototype) marks it `hypothesis`, never invents it.
- Sensitive-emotion scenarios use fictional wording; any distress case must show the safe frame and 115 only.
- Persona agents do not decide design; Owner approval is the gate. P0 or P1 left open blocks design approval.
- The panel does not replace content review (`$nilaza-content-review`), Tarot QC skills or the AI-quality checks of `$nilaza-ai-runtime`.
- Panel output is internal. Do not quote persona statements in store listings, marketing or the Admin as customer evidence.
