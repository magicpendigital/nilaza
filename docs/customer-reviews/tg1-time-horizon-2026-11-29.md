# Customer review: tg1-time-horizon-2026-11-29 - TG1 · Tầng thời gian trên Bản đồ số

- Phase: pre-design
- Date: 2026-11-29 (panel), 2026-11-30 (Owner approval)
- Orchestrator: Claude Code (Opus 5.5) session coordinating the growth readiness lots
- Feature plan: docs/feature-plans/tg1-time-horizon-2026-11-29.json
- Material: https://claude.ai/artifact/UyhXpoqEUT3RMFJzgPUJ8y, page `tg1-tang-thoi-gian-2026-11-29` (boards tg1-Main, tg1-States, tg1-Notes), registry entry `tg1-time-horizon-2026-11-29`. Panel ran on the first draft; the approved revision is canvas version 1795967980-5229. Sample profile: fictional birth date 15/03/2000 viewed on 29/11/2026 (personal year 1, month 3, day 5; stages 9 / 8 / 8 / 5; challenges 3, 4, 1, 1), computed with the app's calc.ts.
- Evidence channel: prototype (code_audit, web_export and native_device: unverified, no code yet)
- Personas run (id, model, effort): gen_z_discovery_customer_qa_agent, emotional_reflection_customer_qa_agent, wisdom_mentor_customer_qa_agent, social_sharer_customer_qa_agent, premium_buyer_customer_qa_agent; each a Sonnet 5.5 sub-agent at effort high, briefed independently (no persona saw another's output or the designer's reasoning).
- Personas skipped and why: none.
- Status of all findings: synthetic hypothesis, not validated with real users

## Scenarios

1. Open Bản đồ số, go to "Nhịp thời gian", understand what the day, month, year and stage numbers each mean and how long each lasts.
2. Decide whether the personal year and the current stage fit your life, and record Khớp / Một phần / Chưa khớp.
3. Come back later: find what you recorded, change it or clear it; see what happens when the phone cannot save.

Success question: after one visit, can the person say which layer is short and which is long, and did checking "khớp" feel like their own judgment rather than a test?

## Persona summaries

### gen_z_discovery_customer_qa_agent
- First 5 seconds: the tier labels (ngày, tháng, năm) make the screen easy to place.
- Where I would drop off: the long stage block.
- Never discovered: what the reflective question under the year wanted (no input box, so unclear if it should be answered).
- Would share (what, why): the short year label "Năm gieo hạt", because it is a quick identity line.
- Would pay or refuse (why): not reached.
- Tone issues: the save-error state read as contradictory; the "26 tuổi" sample felt arbitrary.
- Top 3 changes: say the question needs no answer; shorten or split the stage block; make the save error consistent.

### emotional_reflection_customer_qa_agent
- First 5 seconds: wanted one warm opening line before the numbers.
- Where I would drop off: when the year line read like a judgment about a past relationship.
- Never discovered: nothing major.
- Would share (what, why): nothing personal; notes must never be visible to others.
- Would pay or refuse (why): not reached.
- Tone issues: "đỉnh cao" and the countdown "còn khoảng 8 năm" felt off; the reply after "Chưa khớp" sounded defensive.
- Top 3 changes: soften the "Chưa khớp" reply; hide saved notes on return; drop "đỉnh cao" and the countdown.

### wisdom_mentor_customer_qa_agent
- First 5 seconds: well organised, but statements felt unfalsifiable.
- Where I would drop off: the stage question covering 26 years is too wide to answer honestly.
- Never discovered: the method and source of the stage ages.
- Would share (what, why): not a priority.
- Would pay or refuse (why): not reached.
- Tone issues: repeated "có thể nghiêng về"; Barnum-like line "Bạn thường thấy sốt ruột…".
- Top 3 changes: name the method (Pythagorean numerology, how ages are computed); narrow the stage question to recent years; explain why day and month are not rated. Also flagged: two stages with the same number must not repeat the same text; say whether choices sync across devices.

### social_sharer_customer_qa_agent
- First 5 seconds: labels too small to screenshot well.
- Where I would drop off: after reading; there is nothing designed to share.
- Never discovered: what the "Một phần" placeholder was for.
- Would share (what, why): the year label, if it came as a card.
- Would pay or refuse (why): not reached.
- Tone issues: none major.
- Top 3 changes: a share card for the Year block (P1 for this persona); bigger labels; clarify "Một phần".

### premium_buyer_customer_qa_agent
- First 5 seconds: tidy, but "a free website can compute this too".
- Where I would drop off: when "Chưa khớp" seemed to do nothing for me.
- Never discovered: what happens after "Chưa khớp" (P1).
- Would share (what, why): no.
- Would pay or refuse (why): maybe; value would come from looking back over time, not from the numbers.
- Tone issues: double change control (button plus "Đổi" link) felt clumsy.
- Top 3 changes: give "Chưa khớp" a useful next step; one change control; handle the first month of a new personal year. Also: say plainly that choices stay on this phone.

## Merged findings

| ID | Severity | Status | Raised by | Screen or state | Finding | Change requested |
|---|---|---|---|---|---|---|
| F1 | P1 | observed_on_prototype | all 5 (premium P1) | tg1-States, after "Chưa khớp" | Reply sounded defensive and offered no next step | Neutral reply, no need to accept what does not fit, optional "Ghi lại điều mình thấy lúc này" |
| F2 | P1 | observed_on_prototype | all 5 | tg1-States, save error | Button looked selected while the alert said nothing was saved | No button selected; alert names the choice, says nothing is lost; "Thử lưu lại" |
| F3 | P2 | observed_on_prototype | gen_z, emotional, wisdom, premium | tg1-Main, stages | "từ 9 năm" vs a 34-year stage, repeated "bốn", "đỉnh cao", countdown | "Các giai đoạn lớn", "giai đoạn này 34 năm", original name on a small line, "Giai đoạn kế tiếp bắt đầu quanh tuổi 35" |
| F4 | P2 | observed_on_prototype | emotional, wisdom, premium, gen_z | tg1-States, return visit | Saved note shown openly; "lưu trên máy" far from the buttons | Note hidden with "Xem ghi chú"; device-only line right under the buttons, including "đổi máy thì không mang theo" |
| F5 | P2 | observed_on_prototype | gen_z, wisdom | tg1-Main, explainer and year | Question without input box; method of ages unknown; why only two places are asked | "Câu để nghĩ, không cần trả lời ở đây"; explainer names the method and why only year and stage are asked |
| F6 | P2 | observed_on_prototype | wisdom, gen_z, emotional, premium | Existing number texts | Barnum-like lines and repeated "có thể nghiêng về" | Deferred to the content review round before coding (existing content, not new copy) |
| F7 | P2 | observed_on_prototype | wisdom | tg1-Main, stage question | 26-year question too wide | "Nhìn lại vài năm gần đây, phần này khớp với bạn tới đâu?" |
| F8 | P2 (P1 for sharer) | observed_on_prototype | social_sharer | tg1-Main, Year block | No share unit | Rejected for TG1; separate later lot (Owner decision 4) |
| F9 | P3 | observed_on_prototype | premium | tg1-States | Double change control | Removed "Đổi" link; tap another button to change |
| F10 | P3 | hypothesis | premium, wisdom | Year start; same-number stages | First months of a personal year; duplicate stage texts | Notes: first two months not asked; same-number stages must not repeat text verbatim |

## Debate

| ID | Designer answer (accept/reject + reason) | Persona reply (satisfied / still_blocking / compromise) | Decision | Prototype change |
|---|---|---|---|---|
| F1 | Accept: the reply should treat "not fitting" as information, not defend the map | premium_buyer: compromise, satisfied once the device-change wording was added next to the choice | Accepted | New "Chưa khớp" reply and optional note button; removed "Cảm ơn bạn đã nói thật" and the TG3 dashed row |
| F2 | Accept: state must be consistent | all: satisfied | Accepted | Save-error state redrawn |
| F8 | Reject for TG1: a share card needs its own design and privacy review; screenshots of this block were not designed for sharing | social_sharer: compromise, accepts P2 for TG1 if the note is written down | Separate later lot; note added on tg1-Notes | Note on Notes board, Owner point 4 |

No P0 or P1 is left open.

## Decisions for the Owner

- Changes made after the panel (screens affected): tg1-Main (intro line, explainer, stage naming and labels, question wording, "Thử thách đi cùng"), tg1-States (saved line, "Chưa khớp" reply, hidden note on return, single change control, save error), tg1-Notes (four Owner points, behaviour notes, panel summary).
- Owner decisions 30/11/2026, all "Theo phương án đề xuất": 1 ask "khớp" only for personal year and current stage; 2 store choices on the device only (anonymous counts to Admin need a separate approval); 3 section name "Các giai đoạn lớn" with the original name "giai đoạn đỉnh cao" on a small line; 4 Year share card is a separate later lot.
- Rejected P0/P1 with rationale: F8 (sharer P1) moved out of TG1, see Debate.
- Still hypotheses to test with real users: whether people answer "khớp" honestly rather than to please the app; whether the 34-year first stage feels meaningful; whether the year label is something people actually share.

## Feature plan fields

`customerReview` in docs/feature-plans/tg1-time-horizon-2026-11-29.json: personas = the five ids above, recordPath = this file, purchasePsychology = no paid ask in TG1, shareMotivation = year label now, designed card later.

## Post-coding run (append)

- Not run yet: coding has not started.
