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

- Date: 2026-11-30. Phase: post-coding. Evidence channel: `web_export` (Expo web on the dev machine, viewport 390x844), source `origin/main` 43e3441 plus a local dev-only preview route `/__preview/numerology-time` (in-memory storage, fictional birth dates 2000-03-15 and 1988-05-10, preview date 2026-11-29).
- Personas: all five ids above, each a separate Sonnet 5.5 agent at effort high, given only its persona file, the scenario and 8 build screenshots (captured at 0.6 scale, so text looks smaller than on screen). No persona saw another's output or the designer's rationale.
- Scenario: open "Nhịp thời gian" in Bản đồ số, understand the four time layers, answer "khớp" for the year and the current stage, find what else there is to read.
- Synthetic hypothesis, not validated with real users.

### Build vs approved boards (side by side)

| # | Deviation | Verdict |
|---|---|---|
| D1 | Copy differs from tg1-Main / tg1-States ("Không khớp", "Lưu ghi chú", "Xóa lựa chọn và ghi chú", balance lines such as "Dòng này viết chung…", "kể cả những lúc không khớp") | Justified: follows the Owner-approved TG1 copy of 2026-11-30, which is newer than the boards. Boards not redrawn. |
| D2 | Months passed: build "10/12 tháng" on 29/11, board "11 trong 12" | Justified: build counts completed months. Panel (wisdom) found it reads low late in the month; Owner proposal below. |
| D3 | Board guest frame shows the section; app hides Bản đồ số for guests | Pre-existing gate, not TG1. Owner question. |
| D4 | Brand fonts not loaded in the web preview | Preview limit; not verified on device. |
| D5 | Header and back come from the parent screen, not drawn in the preview | Preview limit. |
| D6 | Saved line shows 30/11 while the preview date is 29/11 | Preview artifact: saving uses the real clock (actual date 2026-11-30). Not a bug. |

Verified on the build: layout order, "Đọc thế nào" expanded, Khớp (saved line and link), Một phần (prompt, field, "Lưu ghi chú"), Không khớp on the stage (reply and button), age 38 (stage 2 for ages 32–40, number 9, year 7 of 9), guest shows no ask. Covered only by unit tests (NumerologyTime.test.tsx): return visit, "Chọn lại", save error and "Thử lưu lại", clear confirm. Not verified: 150% font, TalkBack, Back, any phone behaviour.

### Per-persona summary

- gen_z_discovery: explainer too long; two questions in the Year block; selected state hard to see; Một phần and Không khớp branches feel different; year bar unlabeled; no "Tiếp theo" at the end; "đỉnh cao" misread. Payment: not_reached.
- emotional_reflection: tone kind, nothing judging; month has no ask and only the explainer says why; number labels read like scores; "dễ vấp / cứ mang theo những chương cũ" heavy at night. Payment: not_reached.
- wisdom_mentor: liked "nhìn lại dễ khiến điều gì cũng có vẻ khớp"; wants the calculation shown; Thử thách 3 text reads two-sided with no way to disagree; "Đối chiếu được ngay trong ngày" contradicts not asking for day and month; "khoảng tuổi chỉ gần đúng" blurs computed vs lived; non-science line only at the bottom; future stage years ("từ khoảng năm 2053") feel like fortune telling. Payment: not_reached.
- social_sharer: no share card (P1 for this persona); "Giai đoạn" and "Thử thách" look alike; text small (caused by 0.6-scale shots). Payment: not_reached.
- premium_buyer: content generic, Premium value unclear; after choosing, unclear where to review and how a note differs from Nhật ký. Payment: maybe.

### Merged findings (build)

| ID | Severity | Raised by | Finding | Proposed handling |
|---|---|---|---|---|
| B1 | P1 (sharer) / P2 | social_sharer, gen_z | No share card | Already a separate lot (Owner decision 4). No TG1 change. |
| B2 | P2 | gen_z, emotional, premium, wisdom | After choosing: saved line long; unclear where to review; note vs Nhật ký unclear | Owner proposal: one short line pointing to where to review |
| B3 | P2 | gen_z, emotional, premium, sharer | "Đọc thế nào" long | Owner proposal: move the Pythagoras/method part into a separate "Cách tính" fold |
| B4 | P2 | wisdom | No calculation shown; "khoảng tuổi chỉ gần đúng" blurs computed vs lived | Owner proposal: "Cách tính" with the user's own date; reword to "mốc tuổi tính theo công thức; cách mỗi người sống qua giai đoạn thì khác nhau" |
| B5 | P2 | wisdom | "Đối chiếu được ngay trong ngày" vs not asking for day/month | Copy fix proposal (needs copy approval) |
| B6 | P2 | wisdom, emotional | Two-sided Thử thách text, no way to disagree; repeated "có thể nghiêng về" | Existing number content (F6), next content-review round |
| B7 | P2 | wisdom | Non-science line only at the bottom | Owner proposal: one short line under the title |
| B8 | P2 | gen_z, sharer | Year block holds two questions; "Giai đoạn" and "Thử thách" look alike | Owner proposal, design gate |
| B9 | P2 | gen_z | Selected state hard to see; no "Tiếp theo" at the end | Check on device first, then design gate |
| B10 | P3 | wisdom | "10/12 tháng" reads low at month end; month/year text reads as "starting" late in the year | Owner proposal: "gần 11/12 tháng" style, later |
| B11 | P3 | wisdom | Future stage years feel like prediction | Owner proposal: one reminder line on future stages |
| B12 | P3 | emotional, gen_z | Number labels read as scores; year bar unlabeled; heavy night wording | Existing content / later |
| B13 | P3 | all except premium | Date 29 vs 30 | Preview artifact (D6). No change. |
| B14 | P2 | sharer | Small text | Caused by 0.6-scale screenshots. No change; check 150% font on device. |

### Debate

Only P1 is B1 (share card), already rejected for TG1 with the Owner's decision 4; social_sharer's earlier compromise stands. No P0. No P0 or P1 is left open. All other items are P2/P3 and change UI or copy, so none was applied to code: they go to the Owner as proposals through the design gate and copy approval.

## TG1.1 quick recheck (30/11/2026, append)

- **Scope:** Owner decisions 1, 2, 4 and 5 of 30/11/2026 (shorter "Đọc thế nào" plus a new collapsed "Cách tính" fold; a line saying where the Khớp / Một phần / Không khớp choice shows again; the "Đối chiếu được ngay trong ngày" fix; header, fonts and Back across devices). Decision 3 (the "không phải khoa học" line under the title) was rejected by the Owner and stays in the footer.
- **Evidence channel:** prototype only, canvas page "TG1.1 · Cách tính & hiển thị (30/11)" (`#page-tg11-cach-tinh-2026-11-30`), boards tg11-Main, tg11-Devices, tg11-Notes. Large-font boards are browser simulations, not phone screenshots.
- **Run:** five independent persona agents (Sonnet 5.5, effort medium for a quick recheck), each briefed only with its persona file, the scenario and the canvas link. Synthetic hypotheses, not real users.
- **Scenario:** on the Nhịp tab, (1) tell how long each layer lasts, (2) check one number by hand in "Cách tính", (3) after choosing "Khớp", find where it shows again, (4) switch tabs, scroll and go Back without getting lost.

### Per-persona summary

| Persona | Tasks 1-4 | Main point |
|---|---|---|
| gen_z_discovery | 1 and 4 fine; 2 and 3 done but easy to get lost | "Cách tính" is a wall of text; wants a tap path after choosing |
| emotional_reflection | done | Choice path unclear; "Thử thách" lines heavy at night; wants a "chỉ để nhìn lại" cue |
| wisdom_mentor | done | 34 vs 35 years; wants a worked example first and a named source; scroll per tab |
| social_sharer | 1 and 2 yes, 3 and 4 partly | No tappable "xem lại"; draft note on every tab erodes trust; share card would show the birth date |
| premium_buyer | checked year, month and day by hand successfully | One calculation per line; 34 vs 35; paywall not reached |

### Merged findings (recheck)

| ID | Sev | Personas | Status | Finding | Decision |
|---|---|---|---|---|---|
| R1 | P1/P2 | all 5 | observed_on_prototype | "Cách tính" opened is seven dense paragraphs; hard to check stages and challenges by hand. | **Accepted.** One step per block: label, rule in muted text, each calculation on its own line, results in bold gold. Wording unchanged (breaks only at "." or ";"), so the content review still holds. Sub-accordions rejected: more taps for the same text. |
| R2 | P1/P2 | all 5 | observed_on_prototype | After choosing there is no tappable path; TG1-48 only describes it. | **Accepted without new copy:** "mục Nhật ký" in TG1-48 becomes a link that opens the Journal; the pressed button stays highlighted. A separate "Xem lựa chọn đã ghi" screen rejected: choices only exist for the year and the current stage, both on this tab. |
| R3 | P2 | 4 (not gen Z) | observed_on_prototype | Stage 1 label says "34 năm" but ages 0–34 are 35 years. | **Accepted, a counting bug in the shipped build:** `NumerologyTime.tsx` passes `toAge` as the stage-1 length; it should be `toAge + 1`, for the label and the progress bar. No copy change. |
| R4 | P2 | 3 | observed_on_prototype | "Bản thử: phần diễn giải đang chờ người duyệt chuyên môn" on every tab makes the numbers feel unchecked. | **Owner option.** It is an honest state (expert review pending). Proposal: keep it, but show it once per tab visit under the footer line instead of at the top. Not drawn yet. |
| R5 | P2 | 2 | observed_on_prototype | "Thử thách" and stage text feel like a verdict at night; disclaimer only in the footer. | **Rejected for now:** the Owner chose (decision 3) to keep the disclaimer in the footer; the Thử thách block already opens with "Đọc như chỗ để ý tới, chứ không là kết luận về bạn." Revisit if the expert review flags the lines. |
| R6 | P3 | 2 | observed_on_prototype | Wants a named source or "cách tính của Nilaza". | **Rejected:** sources disagree on details, and "của Nilaza" would claim a method Nilaza did not invent. TG1-41/45/47 already say so plainly. |
| R7 | P3 | 2 | observed_on_prototype | Kicker "NHỊP THỜI GIAN" repeats the tab name. | **Owner option** (UX report R6). |
| R8 | P1/P2 | all 5 | hypothesis | Back rule, scroll position per tab, diacritics and pinned header at 150–200 %, Oracle button over the footer. | **Stays a hypothesis** until checked on an Android phone. Back rule R2 needs an Owner decision. |
| R9 | P3 | sharer | hypothesis | A screenshot would expose the birth date. | Share card is a separate later lot (Owner decision 4 of TG1). |

### Debate

The orchestrator answered each P1/P2 in the role of the UI/UX designer (no separate designer agent was run for this quick recheck; noted as a process shortcut). R1, R2 and R3 change the prototype and were applied on the canvas (tg11-Main, version 98). R5 and R6 are rejected with the reasons above; the emotional_reflection and wisdom_mentor dissent is recorded. R4, R7 and the Back rule go to the Owner as single decisions. No P0. The P1s still open (R8) are device hypotheses, not prototype faults: they block release QA, not design approval.

### Owner decisions on the recheck (30/11/2026)

- Back rule: the recommended option. On-screen back and Android Back both go to Khám phá from the result. "Sửa" opens the input, and back from the input returns to the result on the same tab.
- Kicker "NHỊP THỜI GIAN": removed.
- Body text: 15/24 (not 16).
- R4 ("Bản thử" note): no design change needed. The note shows only while `numerology-blocks.json` or `numerology-reading-extra.json` is not approved. Both are Owner-approved (25, 27 and 30/11), so the current build already hides it. The note was drawn on the prototype by mistake and has been removed from the TG1.1 boards (canvas version 99). The automatic rule stays, so the note comes back only if that content is edited and not yet re-approved.

## TG1.1 post-coding run (30/11/2026)

- **Channel:** `web_export` (Expo web build of the mobile app, local preview `NumerologyTimePreview?full=1`), dark theme, widths 340 / 412 / 768.
- **Data:** fictional birth date 15/03/2000, no name, today 30/11/2026. No real user data.
- **Personas:** all five (Sonnet, run in parallel, each saw only its persona file, the scenario, six screenshots and the build text).
- **Scenario:** open Bản đồ số → tab Nhịp, understand where the numbers come from ("Cách tính"), mark "Khớp" on the year and find where that choice lives, then edit the birth date and come back.
- These are synthetic personas, not real users.

### Build vs approved boards (tg11-Main, tg11-Devices)

Matches: pinned title bar and tabs, no kicker, metaline "15/03/2000 · Sửa", "Đọc thế nào" and "Cách tính" closed by default, one calculation per line, numbers match the boards (6 + 3 + 1 = 10 → 1, 33 → 6, stages 9/8/8/5, challenges 3/4/1/1), stage 1 shows 35 years, "mục Nhật ký" link opens the Journal, 2×2 tabs below 360 width, content capped at 720 on tablet, draft note hidden.

Deviations:
1. "Cách tính" closes again after returning from "Sửa" (the block remounts). Accepted: the board does not define this state; harmless.
2. Fonts on web differ slightly from Android. Not a fault; check on a phone.

### Merged findings (post-coding)

| ID | Sev | Personas | Status | Finding | Decision |
|---|---|---|---|---|---|
| B1 | P2 | gen Z, emotional, sharer, buyer | observed_on_build | After "Khớp" the three sentences are dense for one tap; where the choice lives gets lost. | **Follow-up (copy).** The text is Owner-approved copy (TG1-48) that answers the earlier R2. Shortening it needs a content-review round; logged for the next TG lot. |
| B2 | P2 | gen Z, emotional, buyer | observed_on_build | "Sửa" looks like a label, not a button. | **Partly rejected:** the touch area is already 48×48 (`edit` style). The look follows the approved board. A pen icon is a possible later tweak. |
| B3 | P2 | all 5 | observed_on_build | "Cách tính" opened is still heavy text. | **Rejected for now:** closed by default, one calculation per line as approved (R1). |
| B4 | P2 | wisdom, buyer | observed_on_build | Life-path 11 is not shown in "Cách tính"; "rút gọn 2" for age milestones vs "giữ 11" for stages looks inconsistent. | **Follow-up (copy).** Valid; needs one approved line, e.g. the life-path sum. Goes through content review. |
| B5 | P2/P3 | wisdom, emotional, buyer | observed_on_build | "giai đoạn đỉnh cao" for ages 0–34 sounds odd at 26. | **Follow-up (copy),** with B4. |
| B6 | P2 | buyer, gen Z, sharer | observed_on_build | Own numbers (Hôm nay 6 · Tháng 3 · Năm 1) come after the explanation. | **Follow-up (design).** Changes the approved order; needs a board. |
| B7 | P1 | sharer | observed_on_build | No shareable card per block; share icon does not say what it shares. | **Out of TG1.1 scope:** share card is a separate later lot (TG1 Owner decision 4). Not a regression. |
| B8 | P1 | sharer (emotional agrees) | observed_on_build | Birth date sits on screen under the tabs, so a screenshot shows it. | **Kept as designed:** the metaline was on the approved board and tells the user whose map it is. The share card must never carry the birth date (rule for that lot). |
| B9 | P3 | wisdom, buyer | observed_on_build | "Đã qua 10/12 tháng" on 30/11; asks for a named source; why the year changes on 1/1. | Months count full months (correct). Source and 1/1 rule: the earlier R6 decision stands. |
| B10 | P3 | gen Z, buyer | hypothesis | 2×2 tabs take height on narrow phones. | As approved (tg11-Devices). Check on a phone. |

Positive, observed by several personas: back and "Sửa" flow is clear, no paywall or pressure, the honest "viết chung cho mọi người" line builds trust, the numbers add up when checked by hand (wisdom checked every sum).

### Debate and close

The orchestrator answered as the UI/UX designer (no separate designer agent; process shortcut, as in the recheck). No P0. The two P1s (B7, B8) are from one persona and concern the share lot, not a fault in the TG1.1 build; sharer dissent is recorded. Copy follow-ups B1, B4, B5 and design follow-up B6 go to the next TG lot through content review and the design gate. Device behaviour (Android Back, font 150–200 %, TalkBack, Oracle button overlap) stays a hypothesis until tested on a phone.

### Follow-up 01/12/2026

- B1, B4, B5: done as copy in TG1.2 after content review and Owner approval ("Duyệt, làm tiếp"); record `docs/content-reviews/tg1-2-copy-review-2026-12-01.json`.
- B6: moved to the TG2a design lot (needs a board and Owner approval).
