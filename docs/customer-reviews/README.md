# Customer review records

One Markdown file per task: `docs/customer-reviews/<taskId>.md`, written by the orchestrator of `skills/nilaza-customer-panel`. The path is stored in the feature plan field `customerReview.recordPath`. Playbook: `docs/CUSTOMER_PERSPECTIVE_QA.md`.

All findings come from **synthetic personas: hypotheses, not validated with real users**. Never put real user data in a record (no journals, birth data, chats, account ids, tokens); screenshots must be sanitized. Do not quote persona text as customer evidence in marketing.

A record is created in the pre-design phase (on the Artifact prototype) and extended after coding (on the build) in the same file, so the history of each P0/P1 stays in one place.

## Template

```markdown
# Customer review: <taskId> - <short title>

- Phase: pre-design | post-coding (add a section per run)
- Date: YYYY-MM-DD
- Orchestrator: <agent or person>
- Feature plan: docs/feature-plans/<name>.json
- Material: <Artifact URL(s) and registry entry id> | <build id, source revision, runtime mode, viewport or device>
- Evidence channel: prototype | code_audit | web_export | native_device (unrun channels: unverified)
- Personas run (id, model, effort): ...
- Personas skipped and why: ...
- Status of all findings: synthetic hypothesis, not validated with real users

## Scenarios
S1: <goal in the persona's words> / start / done when
...

## Persona summaries
### <persona id>
- First 5 seconds: ...
- Where I would drop off: ...
- Never discovered: ...
- Would share (what, why): ...
- Would pay or refuse (why): ...
- Tone issues: ...
- Top 3 changes: ...

## Merged findings
| ID | Severity | Status | Raised by | Screen or state | Finding | Change requested |
|---|---|---|---|---|---|---|
| F1 | P1 | observed_on_prototype | gen_z, wisdom | Bản đồ số, top tabs | Users scroll to the end and never open the other tabs | Add "Tiếp theo" link at each section end |

Severity: P0 harm / privacy / trust break; P1 core task fails or user leaves without value; P2 recoverable friction; P3 polish.
Status: observed_on_prototype | observed_on_build | hypothesis.

## Debate
| ID | Designer answer (accept/reject + reason) | Persona reply (satisfied / still_blocking / compromise) | Decision | Prototype change |
|---|---|---|---|---|

## Decisions for the Owner
- Changes made after the panel (screens affected):
- Rejected P0/P1 with rationale:
- Still hypotheses to test with real users:

## Feature plan fields
customerReview: {personas: [...], recordPath: "docs/customer-reviews/<taskId>.md", purchasePsychology: "...", shareMotivation: "..."}

## Post-coding run (append)
- Build, channel, viewport or device:
- Earlier P0/P1: fixed | still_open | regressed (each, with evidence)
- New findings (same table as above, status observed_on_build)
```
