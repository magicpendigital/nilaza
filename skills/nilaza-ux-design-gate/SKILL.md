---
name: nilaza-ux-design-gate
description: Gate for any Nilaza task that changes what a user sees or does in the mobile app, web or Admin UI - new screens, layout or flow changes, copy that changes navigation, paywall, sharing, empty or error states. Requires a system-impact review, a design lookup in the Artifact registry, UX analysis, a prototype on a Claude Artifact, a synthetic customer panel critique and Owner approval BEFORE any UI code is written. Use with nilaza-plan-qc; pure bug fixes that do not change layout or flow may be exempt.
---

# Nilaza UX Design Gate

Owner rule (2026-11-29): **no UI code until the requested screen has a prototype (Claude Artifact, image or video) the Owner approved.** Coding started without designs and without customer critique produced screens with different palettes, content users never found, async buttons with no feedback and compatibility screens nobody wants to share. This gate moves that critique before coding. Use it with `$nilaza-plan-qc`; the plan record cannot pass preflight for UI work without the result.

Default order: impact review, design lookup, UX analysis, prototype, customer panel, Owner approval, then (and only then) code. After every design change the canvas, registry and screen contract are brought back in sync (Step 7).

## Step 1 - System impact review

Write a short list before touching design. For each, say "none" or name it:

- Screens and flows touched; every **entry point** and **exit** (tab bar, Home cards, deep links, notifications, share links, back behaviour).
- Data read and written (local, Supabase, Admin-edited), and what Admin must show or control.
- Sharing (share card, link, second person's data), Premium or credit paywall, notifications, offline and guest mode.
- Accessibility: TalkBack labels and focus order, font 150-200%, reduced motion, contrast.
- Other features that link in or out (Tarot, Bản đồ số, Chiêm tinh, Journal, Oracle, Council, Profile).

## Step 2 - Design lookup

1. Read `docs/design/ARTIFACT_REGISTRY.json`. Schema: `{schemaVersion:1, designSystem:{url,status}, entries:[{id, title, url, screens:[...], status, approvedOn, approvalNote, featurePlans:[...]}]}`. `url` is `https://claude.ai/artifact/...` or `https://claude.ai/code/artifact/...`; `status` is `draft`, `owner-approved` or `superseded`.
2. Find an entry whose `screens` cover **every screen and state** of this task. Open it with the Artifact tool, action `read` (not WebFetch).
3. The **Nilaza Design System artifact** (`designSystem.url`, Owner 03/12/2026) is the single source for tokens, colours, radii and components, in a dark and a light theme; read its README and `tokens.json` first. Prototypes and code follow it; `theme.ts` and BRAND_GUIDELINES only mirror it.
4. Entry `owner-approved` and covers it: go to Step 6 (record reuse) and then code, comparing the build to that prototype. Entry `draft` or `superseded` (or `lifecycle` archived in the contract), or missing, or screen/state not covered: continue to Step 3. Never treat a `draft` as approval.

## Step 3 - UX analysis

Fill [references/ux-analysis-template.md](references/ux-analysis-template.md). It must answer: user goal and job-to-be-done; entry context and emotional state; behaviour model (people scroll down, finish, go back; thumb zone; skimming); **content discoverability plan** (every section has a forward link or "Tiếp theo"; nothing hidden behind controls users will not notice; no preselected state that reads as a verdict); **feedback for every async action** (where the result appears, progress, scroll to it); purchase psychology (value before ask; no dark patterns; no countdowns or fake discounts - Owner rule); share moments (what is worth sharing, privacy of a second person); and the full states list (empty, loading, error, guest, Free, Premium, offline, long text, large font).

## Step 4 - Prototype on a Claude Artifact

- Build on the Nilaza Design System artifact (the registry's `designSystem.url`; read it first). Do not invent colours, radii or components: follow [references/design-system-rules.md](references/design-system-rules.md).
- **Extend, do not scatter (Owner rule 2026-11-29):** when the registry already has a design canvas for this area (for example the Nilaza Tarot & Astrology canvas), add a new page to that canvas, named for the batch and date, and install the Design System there. Never edit or remove existing artboards. Create a new artifact only when no canvas covers the area, and register it.
- Publish with the Artifact tool, mobile width 360-412px, real Vietnamese copy (no lorem), dark theme as the product default. Since 03/12/2026 the app and website also get a light theme: show each new board in dark and light (a theme switch in the board is enough) using the Design System light tokens, and keep art frames, the ritual draw screen and glass surfaces dark by design.
- Cover **every state** from the analysis, each reachable in the prototype (tabs or a state switcher), plus font 150% and one long-text case.
- Keep the prototype a draft registry entry (`status: "draft"`) until Step 6. Artifacts are private by default; the Owner opens them.

## Step 5 - Customer panel critique

Run `$nilaza-customer-panel` on the prototype (default all five personas for reflection features; add money-heavy flows at high effort). The UI/UX designer answers every P0/P1, personas reply once, the orchestrator decides, the prototype is revised and republished. Keep the record path `docs/customer-reviews/<taskId>.md`.

## Step 6 - Owner approval and recording

1. Send the Owner (Vietnamese, plain): artifact link, screens covered, panel's top changes and what was changed or rejected, what is still a hypothesis. Ask for approval of the design, one decision.
2. On "approved": set the registry entry `status: "owner-approved"`, `approvedOn`, `approvalNote` (quote or reference), `featurePlans`. For one page of a shared canvas, add a separate entry whose `url` ends in `#page-<pageId>` so only that page is approved (the canvas entry stays `draft`), and add the page and its boards to `docs/design/SCREEN_CONTRACTS.json`; `designReview.contractScreens` must name those boards.
3. In the feature plan record add `designReview: {status:"owner-approved", artifactUrl, screens:[...], ownerApprovalReference}` and `customerReview: {personas:[ids], recordPath, purchasePsychology, shareMotivation}`. **`npm run feature:preflight` fails for UI `writeScope` without `designReview`.**
4. Exemption only for a bug fix that changes neither layout nor flow: `designReview: {exempt:true, exemptReason}` with a concrete reason. "Small change" is not a reason.

## Step 7 - Keep canvas, registry and contract in sync (Owner rule 2026-12-03)

Every lot that adds, changes, approves or replaces a board finishes with these, in the same PR:

1. **Main pages hold only approved, latest screens.** A board replaced by a newer approved one moves, id unchanged, to the canvas page `Lưu trữ`; its row in `docs/design/SCREEN_CONTRACTS.json` gets `lifecycle: "archived"` and `supersededBy`. Boards kept only for logic or history get `lifecycle: "reference"`. Rows without the field are `current`.
2. **Compare before archiving.** Put the old and the current board side by side. If the old one has better points (content, flow, states), write the analysis and a proposal and let the Owner decide; never archive such a board on your own. Most "old vs new" pairs are complements, not replacements.
3. **Register it:** new page = new registry entry whose `url` ends in `#page-<pageId>` (status `draft` until approved, then `owner-approved` with date and quote), a `pages` row and board rows in the contract. A page without a registry entry fails `npm run design:contract-check`.
4. Fix notes on the canvas that quote stale facts (counts, versions, wording the Owner changed); record the canvas version after publishing (publish with the live `base_version`, patch mode, never delete boards).
5. Run `npm run design:contract:test`, `npm run design:contract-check` and `npm run feature:preflight`; update `PLAN.md`.

## Hard stop

Do not write, generate or scaffold UI code (screens, components, styles, navigation) before Step 6 is recorded. If exploring code shows the task grows to new screens or states, stop, update the analysis and prototype, and ask again.

## At handoff

The coding agent compares the running build with the approved prototype **side by side** (same state, same width, same font scale, and in both themes once the light theme ships), lists deviations and fixes or justifies each, and runs the customer panel again on the build (`$nilaza-customer-panel`, evidence channel `web_export` or `native_device`). Report in Vietnamese what was verified on the build versus only on the prototype. Device behaviour (Back, TalkBack, large text) stays "not verified" until tested on a phone.
