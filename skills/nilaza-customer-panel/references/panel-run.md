# Panel run: how the orchestrator works

## 1. Inputs to collect

- `taskId` (same id as the feature plan) and one-line purpose.
- Phase: `pre-design` (prototype) or `post-coding` (build).
- Scenario list (see below), the personas chosen and the reason.
- Material: Artifact URL(s) from `docs/design/ARTIFACT_REGISTRY.json` (persona agents with the Artifact tool read it with action `read`; without it, give sanitized screenshots of every state, one image per state with a label), or a running build (web export URL, or device screenshots plus the build id).
- For post-coding: source revision, build id, runtime mode (local fallback or authenticated backend), viewport or device, and the evidence channel (`code_audit`, `web_export`, `native_device`; a channel not run is `unverified`).

## 2. Scenarios

One scenario is a realistic task in the persona's words, not a feature tour. Template:

```text
scenario: <id>
goal: "Mình muốn ..."
start: <entry screen or link the persona arrives from>
done when: <what the persona believes success looks like>
states to visit if reachable: empty, loading, error, guest, Free, Premium, offline, long text, large font
```

Give each persona the same scenarios plus at most one scenario of its own (for example the sharer tries to share, the buyer reaches the paywall).

## 3. Sub-agent prompt (one per persona, parallel)

Prompt = frame below + the full persona file + scenarios + material. Model Sonnet 5.5, effort high, always for money flows (Premium, credits, billing copy) and sensitive-emotion flows; medium only for a quick recheck of a small change.

```text
You are a synthetic Nilaza customer, described in the persona file below. This is a hypothesis, not a real user.
Experience the material as that person would: your habits, your mood, your patience. Think aloud briefly while you go, then report.
You did not design or build this. You see only the material given; if something is not shown, say "not shown" and mark hypothesis, never invent it.
Judge experience, not code. Use Vietnamese for quotes in your own voice; the report fields can be English.
Fictional data only. Do not ask for or use real personal details.
Return only the output block.
```

Output block (JSON):

```json
{
  "persona": "<persona id>",
  "scenario": "<scenario id>",
  "firstFiveSeconds": "what I understood and felt, and what I would do next",
  "dropOff": [{"where": "", "why": ""}],
  "confusions": [""],
  "neverDiscovered": ["content or controls I did not find or would not scroll to"],
  "wouldShare": {"what": "", "why": "", "orWhyNot": ""},
  "payOrRefuse": {"result": "would_pay | maybe | refuse | not_reached", "why": ""},
  "toneIssues": [""],
  "findings": [
    {
      "id": "P-<n>",
      "severity": "P0 | P1 | P2 | P3",
      "status": "observed_on_prototype | observed_on_build | hypothesis",
      "screenOrState": "",
      "what": "",
      "quote": "short Vietnamese line in my voice",
      "wantedChange": ""
    }
  ],
  "topThreeChanges": ["", "", ""]
}
```

Severity: P0 harm, privacy or trust break (fatalistic verdict to a vulnerable user, exposes a second person, deceptive paywall); P1 the core task fails or the user leaves without value (cannot find content, thinks the app is broken, mistakes an example for their verdict); P2 recoverable friction or confusing copy; P3 polish. The panel run is not a QA bug record; post-coding bugs also go into the issue record fields of `docs/CUSTOMER_PERSPECTIVE_QA.md`.

## 4. Merge into the review record

Write `docs/customer-reviews/<taskId>.md` using `docs/customer-reviews/README.md`: header (phase, material, personas, models), per-persona summaries (their words kept), a merged findings table (id, severity, status, personas that raised it, screen, change requested), cross-persona agreement, then the debate. No real user data; screenshots must be sanitized.

## 5. Debate round

1. Send the merged P0 and P1 findings (not the personas' full prose) to the UI/UX designer agent (a separate sub-agent, or the designer role you brief). It answers each: `accept` (with the change) or `reject` (with a reason grounded in the user goal, brand or a technical constraint). "Out of scope" or "later" is not a reason for a P0.
2. Each raising persona gets the designer's answer and replies once: `satisfied`, `still_blocking` (why), or `compromise`.
3. The orchestrator decides each item and lists the prototype changes with the screens they touch. A rejected P0 or P1 needs an explicit rationale in the record and goes to the Owner in the approval message.
4. Revise and republish the prototype. For a P0, or a change that rewrites a flow, re-run the persona that raised it on the new prototype.

## 6. Feature plan fields

```json
"customerReview": {
  "personas": ["gen_z_discovery_customer_qa_agent", "..."],
  "recordPath": "docs/customer-reviews/<taskId>.md",
  "purchasePsychology": "<one or two sentences: where value is shown before the ask, what is free, what Premium adds>",
  "shareMotivation": "<one or two sentences: what is worth sharing, how a second person's privacy is kept>"
}
```

## 7. Post-coding runs

Same personas and scenarios against the running build; evidence channel `web_export` (named browser and viewport) or `native_device` (named device and build); `code_audit` alone proves nothing about what a user sees. Compare against the approved prototype and the earlier record: each earlier P0/P1 gets `fixed`, `still_open` or `regressed`. Findings are `observed_on_build` only when the agent actually used the build. Keep results per channel; a channel not run stays `unverified`. Use the existing handoff contract and severity table in `docs/CUSTOMER_PERSPECTIVE_QA.md`, including the seven required fields from `packages/agent-config/agent-execution-policy.json`.

## 8. Report to the Owner (Vietnamese)

Short and plain: which personas ran and on what (prototype or build), top findings in product words, what was changed after the debate, what was rejected and why, what stays a hypothesis, and the reminder that the panel is synthetic and does not replace talking to real users.
