# UX analysis template

Copy into the feature plan folder or the task notes, fill every section, and paste the summary into the prototype artifact (first screen or a "Notes" tab). "N/A" needs a reason. Vietnamese examples are welcome; keep the product terms as the app uses them.

## 0. Header

- Task id / feature plan:
- Screens in scope (names as in the app):
- Registry entry checked (id, status) and result:
- System impact review (Step 1): paste the list.

## 1. User goal and job-to-be-done

- Who (customer group: gen_z_discovery / emotional_relationship_reflection / deeper_mentor_wisdom_seeker / social_sharer / premium_considering_buyer):
- "Khi tôi ..., tôi muốn ..., để tôi ...":
- Success in the user's words (not "feature used"):
- What would make them leave without it:

## 2. Entry context and emotional state

- Where they come from (Home card, tab, notification, share link, search):
- Time and place (night in bed, commute, with a friend), mood (curious, anxious, bored, hopeful):
- What they already know or have entered (birth data, past readings, Premium status):
- Tone consequence: what the first line on screen must feel like.

## 3. Behaviour model

- Reading path: do they scroll down to the end? Where does attention drop? Expected total time on screen.
- Back-out risk: what happens when they finish and go back? What did they never see by then?
- Thumb zone: primary action reachable with one thumb; nothing important only in the top corner.
- Skimming: is the screen understandable from headings and first lines alone?
- Interruptions: app switch, phone call, screen lock mid-action.

## 4. Content discoverability plan

For every section, tab, card or deep content block:

| Block | Where it is | How the user finds it (visible forward link / "Tiếp theo" / chip) | Risk it is missed |
|---|---|---|---|

Rules:

- Every section ends with a forward link or next step.
- Nothing important sits behind a control users may not notice (for example segment tabs at the top of a long page); when content exists below the fold, show a cue.
- **No preselected item that looks like the user's verdict.** A default cell, card or tab must be visibly "example" or empty until the user chooses.
- The last section links to a useful next place, not a dead end.

## 5. Feedback for every async or state-changing action

| Action | Immediate response (<100ms) | Progress | Where the result appears | Scroll / focus moved to result? | Failure + retry |
|---|---|---|---|---|---|

Rules: a button that replaces content in place must say what is happening and move the user to the new content; loading shows what is being prepared; errors keep the user's input; success is visible without relying on colour alone.

## 6. Purchase psychology

- Where the user first meets Premium or credits, and what value they have already received:
- The one personal thing Premium gives that free web content cannot (combined reading of their own numbers, deep reading, memory across sessions):
- What is free, what is gated, and is the gate explained before the tap?
- Forbidden and checked absent: countdowns, fake scarcity, fake discounts, guilt copy, hidden prices, pre-ticked upsell, fear-based "unlock your fate".
- Price and cancel clarity (Play billing wording, how to stop):
- If the feature has no paywall: say so, and what future ask could follow.

## 7. Share moments

- Is there a moment worth a screenshot or story? What exactly (headline, visual, short story):
- Share card: legible in a 9:16 crop, no UI chrome, Nilaza mark small, one punchy line.
- Privacy: does it expose a second person's (crush, partner) birth date or name? Default to the first name or nickname the user typed; never the other person's birth date.
- Does sharing work in guest mode, offline, and for non-Nilaza users opening the link?

## 8. States list (each needs a screen or a note in the prototype)

| State | Design / copy |
|---|---|
| Empty (first use, no data) | |
| Loading (short, and longer than 5s) | |
| Error (network, backend down, AI failed) | |
| Guest / signed-out | |
| Free (limits shown) | |
| Premium | |
| Offline | |
| Long text (3x the sample) | |
| Large font 150% and 200% | |
| Reduced motion | |
| Sensitive input (fictional distress wording: safe frame, 115 only) | |
| Repeat use (second run starts clean, no stale result) | |

## 9. Open questions for the Owner

List decisions the designer cannot make (naming, price, what is free). Mark each as blocking or not.

## 10. Hypotheses for the panel to attack

Three to five statements, for example: "users will find the Bản đồ số tabs without a prompt".
