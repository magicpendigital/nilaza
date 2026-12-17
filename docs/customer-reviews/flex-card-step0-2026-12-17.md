# Customer review: flex-card-step0-2026-12-17 - Flexible card step 0 (zodiac Ngang card, birth-date invite card, privacy line, Home rail)

- Phase: pre-design (prototype)
- Date: 2026-12-17
- Orchestrator: orchestrator_claude_session (Sonnet 5.5)
- Feature plan: docs/feature-plans/flex-card-step0-2026-12-17.json
- Material: canvas page `flex-s0-2026-12-17`, registry entry `flex-s0-2026-12-17` (`https://claude.ai/artifact/UyhXpoqEUT3RMFJzgPUJ8y#page-flex-s0-2026-12-17`), boards `flex0-Zodiac`, `flex0-Invite`, `flex0-Rail` (v1 as first drawn). `flex0-Notes` was NOT given to the personas (it holds the designer's rationale).
- Evidence channel: prototype only. Nothing was run on a build or a phone.
- Personas run (id, model, effort): gen_z_discovery_customer_qa_agent, emotional_reflection_customer_qa_agent, wisdom_mentor_customer_qa_agent, social_sharer_customer_qa_agent; all Sonnet 5.5, effort high.
- Personas skipped and why: premium_buyer_customer_qa_agent. No money flow in this lot (no paywall, credits or price on any board).
- Status of all findings: synthetic hypothesis, not validated with real users. The personas could not see the zodiac pictures (image blobs without alt text), so every remark on picture quality is `not shown`.

## Scenarios
S1: "Mình mở Nilaza buổi tối, lướt Trang chủ xem có gì hợp với mình." Start: Home. Done when: understands what the zodiac card gives and whether to tap it.
S2: "Mình chưa nhập ngày sinh; app xin mình thêm ngày sinh." Start: Home with the invite card. Done when: adds the date, skips, or leaves, with a reason; compares privacy variants P3 (card without the line, line above the input on the entry screen) and P2′ (long line on the card).
S3: "Mắt mình kém, mình để chữ to 150%." States: the 150% boards. Done when: everything is readable and tappable.

## Persona summaries
### gen_z_discovery_customer_qa_agent
- First 5 seconds: understands "Ma Kết hôm nay" at once, skips the small label (long, reads like terms), taps out of curiosity, not because of the sentence.
- Where I would drop off: sentence "cung nào đọc cũng được"; the two compact cards are out of sight; P2′ privacy line ("app đang tự bào chữa"); entry screen gives no preview of the reward and typing the date by hand.
- Never discovered: the two compact cards, how to edit the date.
- Would share: the zodiac card with picture, if there were a send button; not the invite.
- Tone issues: "ước cung", "gợi hình ảnh", "điểm bắt đầu biểu tượng" read like a book; "Không dự đoán" inside the invitation feels like a disclaimer.
- Top 3 changes: a sign-specific short line and no cut mid-sentence; choose P3, make the invite worth tapping (sample question, "Thêm ngày sinh" as the main button); make the compact cards visible and label their buttons.

### emotional_reflection_customer_qa_agent
- First 5 seconds: calm dark screen; the label "một góc nhìn" relaxes her; the sentence is gentle but "like a horoscope, nothing about my feelings".
- Where I would drop off: half sentence cut with "…" ("làm ẩu"); P3 card: would not tap before knowing where the date goes; P2′ is heavy for a night scroll; invite at 150% fills the screen ("bị thúc giục").
- Never discovered: that the date can be deleted or edited; the compact relationship cards (what she wants at night).
- Would share: nothing from these cards.
- Tone issues: keep "một góc nhìn" and "Không dự đoán; bạn có thể để sau"; "hãy" (live in-app sentence) is a coach's order; P2′ line sounds like legal text; light theme too bright at night.
- Top 3 changes: never cut mid-sentence, feeling first, each sign different; keep P3 but add a short calm line on the entry screen saying the date can be changed or deleted; make the compact relationship cards findable and say whether what she writes is private.

### wisdom_mentor_customer_qa_agent
- First 5 seconds: the label reassures ("một góc nhìn, không phải phán quyết"); the sentence is gentle but "ai cũng đúng"; would tap once from curiosity.
- Where I would drop off: line 4 cut at 100%; the same second sentence for three signs; the invite title does not tell what she gets.
- Confusions: promise "câu hỏi" vs delivery "gợi ý"; "ước cung" vs a sign that comes straight from the date; whether "AI không nhận ngày sinh" holds for derived values and for numerology; "Xem bầu trời của bạn" promises a chart; no framework named for "khởi đầu"; two voices (template vs live "hãy").
- Would share: nothing now; would send a line with a named source.
- Top 3 changes: sign-specific and traceable line that fits at 100%; verify the privacy claim on the real build across AI features, word it exactly and keep it above the input; align the invite promise with the card (question vs suggestion, "tính cung", no imperative) and show the true 390 width and 150% view.
- Caveat: the rail and invite boards are drawn 480-690 wide, so the true 390 peek was not visible; her S3 reading is partly hypothesis.

### social_sharer_customer_qa_agent
- First 5 seconds: title and tall picture look screenshot-friendly (picture not shown); the small label reads like a disclaimer; no share button anywhere.
- Where I would drop off: same sentence for every sign; the compact relationship cards ("Hỏi về một người", "Viết về một mối quan hệ") are the only ones for her interests and sit out of sight; P2′; 150%.
- Never discovered: sharing, two-person content.
- Would share: maybe a screenshot of the zodiac card with "cung mình nè", not to a story ("nhìn như màn hình app, không phải thẻ để đăng").
- Top 3 changes: one-tap share with a clean card (no birth date); a short lively line per sign (about 60 characters), drop or shorten the label; bring the relationship cards forward or make the peek readable, say what they give and whether the other person's birth date is needed; P3 for the invite.

## Merged findings
| ID | Severity | Status | Raised by | Screen or state | Finding | Change requested |
|---|---|---|---|---|---|---|
| P1-A | P1 | observed_on_prototype | all 4 | Zodiac Ngang card, 100% and 150% | Text column is 116 dp wide; even the 96-character sentence is cut with "…" mid-thought at 100%, about 45 characters survive at 150%. A half sentence reads as careless. | Sentence that fits whole at 100%; at large text do not cut mid-sentence (stack picture above text or shorten). |
| P1-B | P1 | observed_on_prototype | all 4 | Zodiac card, three signs | The three signs share the same second sentence; only an adjective changes ("ai cũng đúng", "template"). | Each sign its own short sentence, no "gợi hình ảnh", no imperative, no source-less claim. |
| P1-C | P1 | observed_on_prototype | all 4 | Invite card title and body | "ước cung", "một câu hỏi nhẹ, mang tên cung của bạn" do not say what the person gets; asks for data before showing value; "Không dự đoán" as an opener reads as a disclaimer. | State the benefit plainly, show a sample question, replace "ước", make "Thêm ngày sinh" the main button, "Để sau" a light text button (48 dp). |
| P1-D | P1 | observed_on_prototype | all 4 | Privacy line P3 vs P2′ and entry screen | All four prefer P3 (line on the entry screen, above the input). Wanted on the entry screen: short, warm, says where the date is kept and that it can be changed or deleted (Emotional), "ngày sinh gốc" vs "cung" precision (Wisdom), one everyday line plus "Tìm hiểu thêm" (Gen Z). | Short line above the input; precise wording; no promise that cannot be kept (see Orchestrator facts). |
| P1-E | P1 | observed_on_prototype | all 4 | Invite card at 150% (385 / 504 dp) and the row | The invite dominates the screen and stretches the other cards in the same row. | Cap or rein in the invite height; P2′ not on the card. |
| P1-F | P1 | observed_on_prototype (peek at 390 partly hypothesis) | all 4 | Rail, two stacked compact cards | The compact cards (the ones Emotional and Sharer came for) sit at the end; at 390 the peek is 28 dp and nothing hints the rail continues; buttons "Hỏi →", "Viết →" say nothing; three of four sample cards are about relationships; rail header "Của bạn" vs family name "Dành cho bạn". | A "more cards" cue without changing the approved number, concrete button labels, mixed sample topics, a true 390 frame. |
| P1-G | P1 | observed_on_prototype | social_sharer | Zodiac card / rail | No share affordance and the card is not framed as a shareable object. | One-tap share with a clean card, never the birth date. |
| P1-H | P1 | hypothesis | wisdom_mentor | Privacy line | "AI không nhận ngày sinh của bạn" is absolute; if derived values (sign, numbers) reach any AI feature it misleads; claim read from code only. | Exact wording ("ngày sinh gốc"), verified on the build across AI features before shipping. |
| P2-1 | P2 | observed_on_prototype | all 4 | Label "Từ ngày sinh bạn đã nhập, một góc nhìn" | Split: Emotional and Wisdom value it, Gen Z and Sharer find it long/formal. Dissent recorded. | Keep (binding condition F4), shorten only if the meaning stays. |
| P2-2 | P2 | observed_on_prototype | emotional, wisdom | "Xem bầu trời của bạn" | Vague/mystic; suggests a chart or prediction. | Plainer link such as "Xem góc nhìn hôm nay". |
| P2-3 | P2 | observed_on_prototype | all 4 | Live in-app sentence (4th zodiac sample) | Stiff, uses "hãy", different voice from the template. | Rewrite the in-app template in the same soft voice (separate code lot). |
| P2-4 | P2 | observed_on_prototype | gen_z, wisdom, sharer | Invite buttons | "Thêm ngày sinh" and "Để sau" look equal; what "Để sau" does (return or never) is not shown. | Visible primary button; state when the card returns. |
| P2-5 | P2 | observed_on_prototype | gen_z | Entry screen | Empty typed date field, no preview of what is received. | Date picker or clear format, sample of the reward. |
| P3-1 | P3 | observed_on_prototype | emotional | Light theme | Bright at night; dark stays the night default. | Note only. |
| P3-2 | P3 | hypothesis | sharer | Pictures | Picture quality and screenshot-worthiness not shown; mixed image proportions in the rail may look glued together. | Test the real pictures. |

No P0 was raised. Agreement: P1-A, P1-B, P1-C, P1-D, P1-E, P1-F were raised by all four personas.

## Orchestrator facts the personas could not know (from code reading, not tested on a phone)
- "Xóa thông tin ngày sinh" in the app clears only the copy on the phone; the copy on the server stays until the account is deleted. So the entry-screen line must not say the date can be deleted. Editing exists but is limited (2 edits per 7 days at the Astrology screen).
- Home sends birth data and the titles of the last five journal entries to the Edge Function `ai-daily-zodiac-pulse`; the function calls no model, so the date does not reach an AI model from there, but the privacy draft does not mention this flow.
- The Home sign comes from a fixed date table, the chart uses astronomy, so at the border days they can differ (hence "ước").

## Debate
Designer (Sonnet 5.5, high; continued from the drawing run) answered every P1; the orchestrator briefed it with hard constraints (no "xóa được" or "bất cứ lúc nào", exact wording for the AI/birth-date claim, approved thresholds and 28 dp peek unchanged, no new feature). **Persona replies (satisfied / still_blocking / compromise) were NOT run** for this round: the revised boards were not re-shown to the personas. Their status is therefore "answered by the designer, not re-confirmed by the raising persona".

| ID | Designer answer | Persona reply | Decision | Prototype change (board) |
|---|---|---|---|---|
| P1-A | Accept. One sentence per sign of 60-65 characters, no "gợi hình ảnh", no "hãy": fits whole at 100%, no "…" for all three signs. At 150% the approved rule still cuts (about 45 characters), so two proposals: A = 6 text lines from 130% (card 387-445 dp), B = picture shrunk to 96x144, same 2:3 (card about 310 dp, all text read). Rejects "text size >=130% turns Ngang into Dọc": the approved rule picks the layout from the image ratio, text size would be a second input and a 2:3 picture in a Dọc card makes it about 450 dp. | not run | Accept the sentences; A / B / keep goes to the Owner (recommendation B); the rejected rule is recorded for the Owner, not decided by us | flex0-Zodiac (six 390 screens incl. A and B), flex0-Notes |
| P1-B | Accept. Three sentences with different content, pattern "Thường gắn với ..." plus an open question; common symbolism, no ancient source, no command, no prediction. | not run | Accept, text goes through content review round 2 | flex0-Zodiac |
| P1-C | Accept. Benefit stated plainly with a sample question on the card, "ước" replaced by "tính cung Mặt Trời", "Thêm ngày sinh" main button, "Để sau" light underlined text with a 48 dp hit area, border-date nuance moved to one small line on the entry screen. | not run | Accept | flex0-Invite |
| P1-D | Accept. Shortest true line above the input, longer text behind "Tìm hiểu thêm" (original date vs sign, where it is kept, edit limit; no "xóa được", no "bất cứ lúc nào"); sample question and "Lưu xong, bạn sẽ thấy ..." added. Rejects the word "Riêng tư" on the card: the date is also on the server when signed in and the sign can reach AI, so it would promise more than is true. | not run | Accept; P2′ dropped from the boards (4/4 against); the exact privacy wording is the Owner's decision after content review | flex0-Invite, flex0-Notes |
| P1-E | Accept. Invite card 221 dp at 100% (below the 232 dp content card) and 306 dp at 150% (was 385), equal to the neighbouring content card so it no longer stretches the row; from 130% the explanation sentence is dropped and the title, sample question and two buttons remain. The text-size dependent hiding needs the system font scale in code: proposal only. | not run | Accept as proposal; confirm on a phone | flex0-Invite, flex0-Rail |
| P1-F | Accept. Peek stays 28 dp. Added a 36 dp fade on the right edge (recommended) or a three-dot row (variant, +20 dp). New order: content card, compact pair, Ngang/invite (trade-off: the invite goes last, one swipe needed). Button labels use the real app texts ("Hỏi Nilaza →", "Viết →", "Viết vào nhật ký" for accessibility); "Hỏi Aristotle" rejected because "Hỏi về một người" only prefills a question for the Oracle. Sample topic changed to "Bản thân". Real 390 frames at scroll 0 and after one swipe, with and without a birth date, 360 and 150%. Compact pair narrowed from 200 to 174 dp so the third card shows exactly 28 dp at 390 (still 0 dp at 360). | not run | Accept; order, fade vs dots and 200 -> 174 go to the Owner | flex0-Rail |
| P1-G | Reject for this lot: sharing belongs to the destination screen and needs its own design. Recorded as an open question with the rule "never include the birth date when sharing". | not run | Rejected P1, goes to the Owner explicitly | flex0-Notes |
| P1-H | Accept through wording: the bare "AI không nhận ngày sinh" is gone; the long text says the original date is not given to AI and that only the sign may be used to suggest. Verification on the deployed build is the orchestrator's job. | not run | Accept; verification is still open (see Decisions for the Owner) | flex0-Invite |
| P2 label | Keep "Từ ngày sinh bạn đã nhập, một góc nhìn" (binding condition F4); dissent of Gen Z and Sharer recorded; shortening tried, no gain. | not run | Keep | - |
| P2 link | Propose "Xem góc nhìn hôm nay" (matches the destination); Owner chooses between it and "Xem bầu trời của bạn". Round 1 content review had kept the old text and psychology had suggested the new one. | not run | Owner decides | flex0-Zodiac |
| P2 rail title | Accept: the app's real title is "Dành cho bạn · {Tình cảm / Công việc / Bản thân}" (copy.ts, HomeExperience.tsx), the first drawing said "Của bạn" in error. | not run | Fixed | flex0-Invite, flex0-Rail |
| P2 light theme | Note only: dark stays the default; light frames carry a note. | not run | Keep dark default | flex0-Invite, flex0-Rail |

## Decisions for the Owner
- Changes made after the panel (screens affected): flex0-Zodiac, flex0-Invite, flex0-Rail, flex0-Notes redrawn (v2, canvas version `1797445539-990c`).
- Rejected P1 with rationale: P1-G (share on the zodiac card) is outside this lot; and the designer's rejection of "text size >=130% switches Ngang to Dọc". Both are put to the Owner.
- Open for the Owner (9 questions listed on board flex0-Notes): large-text rule for the Ngang card (A / B / keep, recommended B); order of the rail; fade or dots; compact pair 200 -> 174 dp; sharing of the zodiac card; how long "Để sau" is remembered; link text "Xem góc nhìn hôm nay" vs "Xem bầu trời của bạn"; the privacy wording after content review; pinning the Ngang card against the 90-character rule for the live in-app sentence (about 130-170 characters, so it would become an Expanded card).
- Still hypotheses to test with real users: all of the panel findings; whether a sample question on the invite card raises the rate of adding a birth date; whether the fade is noticed; whether "Thường gắn với ..." reads as personal enough (the Wisdom persona and the Sharer persona both asked for more individuality).
- Not verified: no phone, no real system font scale, no 200%, no real scrolling; the personas did not see the revised v2 boards; the pictures were not visible to the personas.

## Feature plan fields
customerReview: {personas: [gen_z_discovery_customer_qa_agent, emotional_reflection_customer_qa_agent, wisdom_mentor_customer_qa_agent, social_sharer_customer_qa_agent], recordPath: "docs/customer-reviews/flex-card-step0-2026-12-17.md", purchasePsychology: "No money flow. The invite card shows the value (a sample question) before asking for the birth date, has a visible and 48 dp 'Để sau', no countdown and no dark pattern; the privacy line sits where the date is typed.", shareMotivation: "Sharing the zodiac card was asked for by the social sharer persona and is rejected for this lot; it needs its own design and must never carry the birth date."}
