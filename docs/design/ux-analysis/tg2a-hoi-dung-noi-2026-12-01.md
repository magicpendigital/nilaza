# UX analysis · TG2a "Hỏi đúng nơi" (cửa công cụ + nhắc câu hỏi nhìn quá xa) + B6

Date: 01/12/2026. Gate: `nilaza-ux-design-gate`. Status: draft, waiting for prototype, panel and Owner approval. No UI code before approval.

## 0. Header

- Task id: `tg2a-hoi-dung-noi-2026-12-01` (feature plan written after approval).
- Screens in scope:
  1. Khám phá: cards Tarot, Bầu trời hôm nay, Bầu trời của bạn, Bản đồ số, rows Lời người xưa, Hội đồng (one horizon line each).
  2. Tarot · bước hỏi (`TarotAskStep`): new inline card when the typed question looks years ahead.
  3. Bản đồ số · tab Nhịp: B6, a short "Số của bạn lúc này" line above "Đọc thế nào".
- Out of scope (later lots): TG2b Hỏi Nilaza/Oracle routing (AI change, separate deploy approval), TG2c màn "Bản đồ Nilaza", persona chat and Council nudges, TG0 data labels.
- Registry: `tg1-time-horizon-2026-11-29` (owner-approved) covers only Nhịp; nothing covers Khám phá horizon lines or the Tarot far-span card. New page on the existing canvas `UyhXpoqEUT3RMFJzgPUJ8y`.
- System impact review:
  - Entry/exit: Khám phá cards unchanged in target; Tarot ask step gains a card with two actions (open Bản đồ số tab Nhịp; use a nearer question) and "Giữ câu của tôi". Back from Bản đồ số returns to Khám phá per the TG1.1 rule (the Tarot question is kept in state).
  - Data: none stored. Analytics: new events `time_span_nudge_shown`, `time_span_nudge_choice` (choice id only, never the question text) added to the event union.
  - Sharing, Premium, notifications: none. Guest: works the same; Bản đồ số asks for a birth date if none saved.
  - Offline: all local keyword logic; works offline.
  - Accessibility: card announced as a group with a heading; buttons ≥48dp; no colour-only meaning; font 200% wraps.
  - Links: Tarot ↔ Bản đồ số (new link). Existing question-rewrite card (prediction) stays; the two never stack (see §5).

## 1. User goal

- Customer groups: gen_z_discovery (main), emotional_relationship_reflection, deeper_mentor_wisdom_seeker.
- "Khi tôi lo về chuyện dài hạn (sự nghiệp vài năm tới), tôi muốn hỏi ngay ở công cụ tôi biết (Tarot), để có một góc nhìn dùng được."
- Success: "Nilaza không từ chối câu của mình, mà chỉ cho mình chỗ nhìn hợp hơn, và mình vẫn được giữ câu nếu muốn."
- Leave without it: Tarot gives a vague long-range answer that reads like a prediction; trust drops.

## 2. Entry context

- From Home or Khám phá, often evening, mood anxious or curious. Has usually not entered a birth date yet.
- Tone: the first line must not sound like a correction. Lead with what each tool is good at.

## 3. Behaviour model

- Khám phá: people skim titles; the horizon line must be one short phrase on the card, not a paragraph.
- Tarot ask: they type, then look at the button. The card must sit between the field and the button so it is seen before the draw, without blocking it.
- Back-out risk: if they tap "Xem Nhịp thời gian" and come back, the typed question must still be there.

## 4. Discoverability

| Block | Where | How found | Risk |
|---|---|---|---|
| Horizon line | each Khám phá card, under the body | always visible | low; long text at 200% |
| Far-span card | Tarot ask step, under the field | appears after typing (debounced, 600ms) | missed if the user taps fast; acceptable, not a gate |
| Nhịp link | inside the card | primary button | low |
| B6 line | Nhịp tab, first line | top of tab | low |

No preselected choice. The card never auto-replaces the question.

## 5. Feedback

| Action | Response |
|---|---|
| Typing a far-span question | card fades in under the field (reduced motion: no fade); screen reader announces the heading once |
| "Xem Nhịp thời gian" | navigates to Bản đồ số, tab Nhịp (input screen if no birth date) |
| "Hỏi gần hơn" (uses the suggested nearer question) | field text replaced, card closes, focus to field, small "Đã đổi câu hỏi · Hoàn tác" for 5s |
| "Giữ câu của tôi" | card closes for this question; does not return unless the text changes to a new far-span question |
| Both far-span and prediction words | only the far-span card shows (it already offers an open, nearer question); prediction card waits |

## 6. Purchase psychology

No paywall in this lot. Horizon lines and the nudge are free (proposal: guidance builds trust). No upsell inside the card.

## 7. Share moments

None. The card must not be in any share card.

## 8. States

| State | Design |
|---|---|
| Khám phá default | horizon line per card |
| Large font 150% / 200%, 360 width | lines wrap to 2 lines max; cards grow |
| Tarot: question near-term | no card (today's behaviour) |
| Tarot: far-span question | far-span card |
| Tarot: far-span + prediction | far-span card only |
| Tarot: after "Hỏi gần hơn" | new text + undo note |
| Tarot: after "Giữ câu" | no card |
| Guest, no birth date, tap Xem Nhịp | Bản đồ số input screen, then Nhịp |
| Offline | same (local logic) |
| Nhịp B6 | "Số của bạn lúc này: Ngày 6 · Tháng 3 · Năm 1 · Giai đoạn 9" above "Đọc thế nào" |
| Sensitive wording (fictional distress) | existing Tarot safety path wins; no far-span card |

## 9. Open questions for the Owner

1. Horizon wording style on cards: short tag ("Hợp: một tình huống, vài tuần") or a sentence. Blocking for copy.
2. Should Council get the same card now or in TG2b. Not blocking (default: later).

## 10. Hypotheses for the panel

1. A horizon line on each Khám phá card helps a new user pick a tool without reading more.
2. A far-span card in Tarot feels like help, not like being told off.
3. Users who keep their own question do not feel punished.
4. Showing own numbers first (B6) makes the Nhịp tab feel personal sooner.
