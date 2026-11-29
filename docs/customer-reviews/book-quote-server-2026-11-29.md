# Customer review: book-quote-server-2026-11-29 - Lời người xưa từ máy chủ

- Phase: pre-design
- Date: 2026-11-29
- Orchestrator: Claude Code (Opus 5.5), main session
- Feature plan: docs/feature-plans/book-quote-server-2026-11-29.json
- Material: https://claude.ai/artifact/8TcEX2kpWtfzjDikmAKUth (version 3; boards Main.dc.html, Web.dc.html). No registry entry yet.
- Evidence channel: prototype (code_audit, web_export, native_device: unverified)
- Personas run (each Sonnet 5.5, effort high):
  - gen_z_discovery_customer_qa_agent;
  - emotional_reflection_customer_qa_agent;
  - wisdom_mentor_customer_qa_agent;
  - social_sharer_customer_qa_agent.
- Persona skipped: premium_buyer_customer_qa_agent. This task makes no Premium, credit or payment change; the `book_quote` Free/Premium switch is unchanged.
- **Status of all findings: synthetic hypothesis, not validated with real users.**

## Scenarios

- **S1** (all): "Sáng mở app, đọc câu người xưa hôm nay, hiểu lời bình, rồi lưu, viết hoặc gửi bạn."
  - Start: Trang chủ.
  - Done when: the persona has read the line, the commentary and the question, and knows what to do next.
- **S2** (all): the same while offline, with and without a line already downloaded today, and when the server errors.
- **S3** (social_sharer, gen_z): a friend opens the `/share/quote` link on the web, on a slow network and when it fails.

## Persona summaries

### gen_z_discovery_customer_qa_agent

- **First 5 seconds:** a calm, beautiful line. The skeleton shows no words, so it is unclear whether anything is loading.
- **Where I would drop off:** the offline screen with no line, which feels like a dead end.
- **Never discovered:** that saved quotes still work offline.
- **Would share:** yes, a short line with the question as a hook. Not if the friend lands on an error page.
- **Would pay or refuse:** not reached.
- **Tone:** "máy chủ" and "Cần kết nối mạng" sound technical.
- **Top 3 changes:**
  1. Offline copy that promises "câu sẽ tự hiện khi có mạng", with saved quotes moved up.
  2. A line on the web error state.
  3. Text inside the skeleton.

### emotional_reflection_customer_qa_agent

- **First 5 seconds:** dark, quiet, no glare. It soothes, but the first thing read is a quotation, not a warm word.
- **Where I would drop off:**
  - four action buttons right after the question feel like being pushed;
  - very long scrolling at 150% (hypothesis).
- **Never discovered:** that saved quotes are readable offline; this is only said in the offline state.
- **Would share:** a single line to a close friend. Hesitates because the web page leads straight to "install the app".
- **Would pay or refuse:** not reached; no pressure seen.
- **Tone:**
  - "Cần kết nối mạng" sounds like a condition;
  - "máy chủ" breaks the calm;
  - the server-busy copy is acceptable.
- **Top 3 changes:**
  1. Warm, unconditional offline copy that leads to saved quotes.
  2. Fewer or demoted action buttons.
  3. Make the "…" cuts explicit and test 150% with the longest line.

### wisdom_mentor_customer_qa_agent

- **First 5 seconds:** likes seeing the source on the Home card. The cut with "…" raises doubt.
- **Where I would drop off:**
  - the offline screen with no line breaks the morning ritual;
  - the server error does not say whether today's line exists;
  - the web error page.
- **Never discovered:**
  - earlier days' lines;
  - the original text;
  - the full translator credit.
- **Would share:** privately, with chapter and book. Would not share if the friend sees the error version.
- **Would pay or refuse:** not reached. Would pay for depth such as commentary layers or the original text (hypothesis).
- **Tone:**
  - "Cần kết nối mạng" sounds demanding;
  - "Hỏi tiếp Lão Tử" may feel off if the reply does not sound like him (hypothesis).
- **Top 3 changes:**
  1. Show the most recent line labelled "Câu của hôm qua", and keep a quiet placeholder on Home.
  2. One source format for every book, with omissions marked.
  3. A share link that carries the line itself.

### social_sharer_customer_qa_agent

- **First 5 seconds:** "Chia sẻ câu này" is at the very bottom and looks the same as Lưu. The web page is elegant but does not say who sent it or when.
- **Where I would drop off:**
  - Share is buried;
  - the web error shows nothing;
  - "Đọc lời bình trong app" feels like being forced to install;
  - the book chips look clickable.
- **Never discovered:**
  - an iPhone path;
  - a 9:16 image card;
  - the link preview in Zalo.
- **Would share:** yes as a message. Not as a story yet, because no image card is shown. Would be embarrassed if the friend sees an error, or a different line the next day.
- **Would pay or refuse:** not reached.
- **Tone:**
  - the web error copy is fine but cold for a first meeting;
  - the web has no slow-loading note;
  - "Câu hỏi cho mình" is ambiguous.
- **Top 3 changes:**
  1. The web error must show content, with Thử lại as the primary button.
  2. The link must lock the line and date that were shared.
  3. Share near the quote, with a preview; let non-app friends read some commentary.

## Merged findings

| ID | Severity | Status | Raised by | Screen or state | Finding | Change requested |
|---|---|---|---|---|---|---|
| F1 | P1 | observed_on_prototype | wisdom (P1), sharer (P1), gen_z (P1) | Web, error/offline | The friend sees no line, only an error and a Play button | Show a line even on error; Thử lại primary, store link secondary |
| F2 | P1 | observed_on_prototype | gen_z (P1), wisdom (P1), emotional (P2) | Screen, offline with no line | Feels like a dead end; copy cold and technical | Warm copy, "câu sẽ tự hiện khi có mạng", saved quotes raised; wisdom also asks for yesterday's line |
| F3 | P1 | observed_on_prototype | wisdom (P1), gen_z (P2), emotional (P2) | Home, offline with no line | Card vanishes silently; reads as broken or removed | Keep a quiet placeholder line, not an error |
| F4 | P1 | observed_on_prototype | sharer (P1), gen_z (P2) | Screen, loaded | Share buried under 3 other buttons | Move Share near the quote |
| F5 | P1 | hypothesis | sharer (P1) | Web, link opened another day | The page shows the opener's day, not the shared line | Link carries the date; page shows that date's line |
| F6 | P2 | observed_on_prototype | all four | Copy | "máy chủ", "Cần kết nối mạng", "ngoại tuyến" sound technical | Plain, warm wording |
| F7 | P2 | observed_on_prototype | emotional, sharer | Screen, loaded | Four stacked buttons push the reader to act | Fewer equal-weight buttons |
| F8 | P2 | observed_on_prototype | emotional, wisdom, sharer, gen_z (P3) | Home card, screen, web | "…" cuts are not explained | Mark omissions; do not truncate mid-thought on Home |
| F9 | P2 | observed_on_prototype | wisdom | Screen, source line | Source format differs between books | One format for every book |
| F10 | P2 | observed_on_prototype | wisdom, gen_z | Screen, offline with cached line | Offline note unclear whether this is today's line | "Không có mạng · đây vẫn là câu hôm nay bạn đã tải" |
| F11 | P2 | observed_on_prototype | gen_z, sharer | App and web loading | Skeleton has no words; web has no slow note | Text "Đang lấy câu hôm nay…"; slow note on web |
| F12 | P2 | observed_on_prototype | sharer, gen_z, wisdom | Web, book chips | Unclear what the chips do | A label explaining the chips |
| F13 | P2 | observed_on_prototype | sharer, emotional, wisdom | Web, CTA | The CTA reads as forced install; the source lacks the book name | Softer CTA below the content; full source |
| F14 | P2 | observed_on_prototype | wisdom, emotional | Saved-quotes sample | A heavy sample line; unclear if it is demo data | Gentler sample; empty state when nothing is saved |
| F15 | P3 | observed_on_prototype | gen_z, sharer | Web label | "Câu hỏi cho mình" vs "Câu hỏi cho bạn" | Use "Câu hỏi cho bạn" everywhere |
| F16 | P3 | observed_on_prototype | wisdom, sharer | Home order | Quote card sits under the Tarot card | Out of scope (Home order unchanged) |
| F17 | P2 | hypothesis | emotional | Font 150% with the longest line | Long scrolling | Verify on a device |
| F18 | P3 | hypothesis | sharer | Web | No iPhone path; Zalo link preview unseen | Out of scope (Android first); record |

## Debate

- Designer: Sonnet 5.5 sub-agent. It read the prototype and the P1 list only.
- Persona replies: one round on prototype version 4.
  - The social_sharer reply rests on the change list only (no URL given), so it is a hypothesis.
  - wisdom_mentor and emotional_reflection read the web board; parts of the app board are described rather than seen.

| ID | Designer answer | Persona reply | Decision | Prototype change (v4) |
|---|---|---|---|---|
| F1 | Accept: an approved fallback line on the error page; Thử lại primary; store link secondary | gen_z, emotional, wisdom, sharer: satisfied | Accept. Owner approves the exact fallback line | Web error: "Chưa mở được câu người bạn đã gửi", fallback Kinh Pháp Cú · Phẩm Hiền Trí · kệ 82, Thử lại primary, "Mở Nilaza trên Google Play" secondary |
| F2 | Compromise: warm copy plus a "Đọc câu đã lưu" button. Yesterday's line conflicts with Owner decision 3 (29/11), so it goes to the Owner | gen_z, emotional, sharer: satisfied; wisdom: compromise (still wants yesterday's line) | Accept the copy and the button. Yesterday's line is an Owner decision; dissent recorded | "Câu hôm nay chưa về tới máy" / "Có mạng lại thì bấm Thử lại nhé. Trong lúc chờ, bạn có thể đọc lại những câu đã lưu."; button "Đọc câu đã lưu"; new state with no saved quotes |
| F3 | Compromise: keep hiding (Owner decision); offer a quiet one-line placeholder as an option | gen_z, emotional, wisdom, sharer: all compromise and all prefer the quiet line | Owner decision; the panel unanimously prefers the quiet line | New state "home-quiet": "Lời người xưa · câu hôm nay sẽ hiện khi bạn có mạng." (muted, no button) |
| F4 | Accept in part: move Share under the source; the other three buttons keep their order | gen_z, emotional, wisdom, sharer: satisfied | Accept. Owner confirms because it changes the 28/11 layout | Share pill (48px, gold outline) under the translator line; three buttons left at the bottom |
| F5 | Accept: the link carries the Vietnam date; the server returns that date's line for up to 30 days back; older or invalid links show the fallback line | gen_z, emotional, wisdom: satisfied; sharer: compromise (wants to see the "opened next day" state) | Accept. Phase A RPC gains an optional date (`date_input`, today−30 … today). The next-day state is checked on the build | Web shows "Câu ngày 29/11/2026 · người gửi chọn từ Nilaza" and the full source |

P2/P3 changes also made in v4:
- **F6:** no "máy chủ" anywhere.
- **F8 / F9:** one source format; omissions marked.
- **F10:** cached note: "Không có mạng · đây vẫn là câu hôm nay, đã tải sẵn trên máy bạn".
- **F11:** loading text "Đang lấy câu hôm nay…"; after 5 s "Mạng hơi chậm, câu sẽ hiện ngay khi tải xong."; the web loading state has a slow note and Thử lại after 10 s.
- **F12:** label "Xem câu cùng ngày của sách khác:".
- **F13:** the web CTA is secondary and has a one-line benefit.
- **F14:** gentler saved sample, plus a state for "no saved quotes".
- **F15:** "Câu hỏi cho bạn" everywhere.
- **Home card excerpt:** a whole sentence, not a mid-thought cut.

Out of scope, recorded:
- F16: Home card order.
- F18: iPhone path and Zalo preview card.
- F7, in part: buttons stay pills; only Share moved.

## Decisions for the Owner

- Changes made after the panel: listed above (app quote screen, Home, web share page).
- Owner decisions (29/11, design approved, version 4): quiet line on Home chosen; yesterday's line not shown; Share moved under the source; fallback line Kinh Pháp Cú · Phẩm Hiền Trí · kệ 82 approved.
- Owner decisions requested at the time:
  1. Home card offline with no line: keep it hidden (decision 3, 29/11), or use the quiet line. All four personas prefer the quiet line.
  2. Show yesterday's line, labelled, when offline with no line today. Asked by wisdom_mentor; the designer recommends no.
  3. Move "Chia sẻ" under the source, which changes the 28/11 layout.
  4. The web fallback line: Kinh Pháp Cú · Phẩm Hiền Trí · kệ 82, an approved item.
- Rejected P0/P1: none rejected outright. Yesterday's line is deferred to the Owner.
- Still hypotheses to test with real users or on the build:
  - whether the quiet line or the hidden card reads as "broken";
  - the longest line at font 150% and 200%;
  - a retry that fails again;
  - a link opened the next day;
  - the Zalo link preview;
  - TalkBack order.

## Feature plan fields

customerReview: {personas: ["gen_z_discovery_customer_qa_agent", "emotional_reflection_customer_qa_agent", "wisdom_mentor_customer_qa_agent", "social_sharer_customer_qa_agent"], recordPath: "docs/customer-reviews/book-quote-server-2026-11-29.md", purchasePsychology: "No paywall change; the book_quote Free/Premium switch is unchanged; no countdown or unlock copy in offline or error states; the web store link is secondary and shown after content.", shareMotivation: "The line and its question are the hook to message a friend. The link keeps the shared date so the friend sees the same line. The error page still shows a line, so the sender is not embarrassed."}

---

# Post-coding review (on the build)

- Phase: post-coding
- Date: 2026-11-29
- Build: Android APK 0.1.3, versionCode 11, EAS `c345b569-4a74-4602-bba0-e54848ace831`; web deploy `14145b75`.
- Evidence channel: native_device (test phone), plus the text of the live `/share/quote?d=2026-11-29` page.
- Material given to personas: sanitized screenshots, with the status bar cropped and no name, sun sign or contacts:
  - A: Home card at font 150%;
  - B: quote screen, online;
  - C: quote screen, airplane mode with a cached line;
  - D, E: quote screen at font 150%;
  - F: bottom of the quote screen;
  - G: share card;
  - H: text of the web page.
- Personas run: all five, each a Sonnet 5.5 sub-agent at effort high.
  - premium_buyer was added after coding to check whether free daily content builds or erodes trust before any ask.
- **Status of all findings: synthetic hypothesis, not validated with real users.**

## Side-by-side with prototype v4 (orchestrator, on device)

The build matches prototype v4 in every state that was reached:

- Home card;
- quote screen: source, translator line, Share pill under the source, Lời bình, question, the three buttons, saved list and empty text;
- share card and Android share sheet;
- offline-cached note;
- font 150%.

States not reached on the device:

- offline with no line, and the Home quiet line (these need an app-data wipe);
- server error and slow loading;
- real TalkBack;
- Zalo and Messenger link previews.

## Scenarios

- **S1:** read today's line from Home, then send it to a friend; the friend sees the same line.
- **S2:** in airplane mode on the bus, open the line.
- **S3:** each persona's own scenario:
  - gen_z: keep the line at 11 PM at large font;
  - emotional: tired at 11:30 PM at large font;
  - wisdom: source and translation credibility;
  - sharer: share loop;
  - premium: does free daily content raise or lower the will to pay.

## Merged findings

| ID | Severity | Status | Raised by | Screen or state | Finding | Change requested |
|---|---|---|---|---|---|---|
| B1 | P1 | observed_on_build | gen_z (P1); sharer, emotional, wisdom, premium (P2) | Web share page, bottom | The friend reads the line, then hits "Nilaza chưa ra mắt công khai" and "Biểu mẫu hiện chưa sẵn sàng". The card and page also promise "Nhận một câu mỗi sáng" with a QR. Pre-existing block, but this feature now sends people to it | One honest, working next step, or hide the dead form and the promise |
| B2 | P1 | hypothesis, partly confirmed in data | emotional (P1) | Home card, other days | Lines with a verdict word in the first sentence, which the Home card shows, may reach a low-mood reader at night. Data check: 3 of 303 (kd-06 "đến cuối hung", kd-12 "không lợi…", kd-54 "đi tới thì hung") | Safer Home preview for those lines; keep the classical text whole on the quote screen |
| B3 | P2 | observed_on_build | all five | Share screen | Two long grey paragraphs; "Chia sẻ ảnh" and "Gửi kèm link" differ unclearly; the second button sits below the fold; "link của bạn" sounds like tracking | One line on what is sent; name buttons by what they send; both visible |
| B4 | P2 | observed_on_build | all five | Prefilled share message | "Sáng nay… cứ nghĩ mãi" claims a time and a feeling. "câu của bạn hôm nay" implies a personal line, but the line is by date and the same for everyone | Neutral, editable default, e.g. "Mình gửi bạn câu hôm nay trong Nilaza." |
| B5 | P2 | observed_on_build | all five | Floating Oracle button | Covers reading text: commentary offline, the "Câu hỏi cho bạn" heading at 150%, the disclaimer | Already approved for removal in the content and UX quality plan (section 11) |
| B6 | P2 | observed_on_build | gen_z, emotional, wisdom, premium | Tab bar at font 150% | Labels clipped: "Hôm na", "Khám p", "Trò chu" (pre-existing) | Let labels wrap or cap their scaling |
| B7 | P2 | hypothesis | all five | Offline AI entry points | Oracle and "Hỏi tiếp Kinh Dịch" look active although the banner says AI needs network | Show them as paused offline, with a reason; verify on the device |
| B8 | P2 | observed_on_build | wisdom | Home card | First sentence shown inside closed quote marks with no "…", so half a line reads as the whole line | Mark truncation |
| B9 | P2 | observed_on_build | wisdom | Web page vs app | "người gửi chọn từ Nilaza" vs "Câu được chọn theo ngày"; "Mỗi ngày chỉ một câu" vs five books on the web page | One rule, worded the same everywhere |
| B10 | P2 | observed_on_build | wisdom | Source block | No section label (Quái từ) and no Hán original; commentary has no byline | Small section label; Hán original behind a tap; say who wrote the commentary |
| B11 | P2 | observed_on_build | emotional | Quote screen | Today's line "không làm được việc lớn" startles before the commentary; commentary opens with explanation; the question reads like homework at night | Reframe right under the line; question as an invitation (content review) |
| B12 | P2 | observed_on_build / hypothesis | emotional, gen_z | Bottom of quote screen | Save and journal far below; unclear where a saved line lives tomorrow; save feedback not captured | Closer actions; verify "Đã lưu" feedback |
| B13 | P2 | hypothesis | premium | "Hỏi tiếp Kinh Dịch" | No cue whether it is free, uses credits or needs Premium | Short note on cost before the tap |
| B14 | P2 | hypothesis | premium | Offline on a later day | "đây vẫn là câu hôm nay" would be false if the cached line is from yesterday | Show the cached line's real date |
| B15 | P3 | observed_on_build | all five | Offline screen | Two offline notes, different wording ("ngoại tuyến" vs "không có mạng") | Keep the inline note |
| B16 | P3 | observed_on_build | emotional, wisdom | Card vs web | "CÂU HỎI CHO MÌNH" on the card vs "CÂU HỎI CHO BẠN" on the page; the privacy note says "câu hỏi… không được gửi đi" | One wording; say "câu hỏi bạn đã hỏi Oracle" |
| B17 | P3 | observed_on_build | gen_z, emotional, wisdom, premium | Buttons | Labels sit higher than their icons | Centre vertically |
| B18 | P3 | observed_on_build | gen_z, emotional | Home card, share card | "Quẻ 62 · Lôi Sơn Tiểu Quá" jargon; the card is dense | Keep as is (wisdom values it); check the Story 9:16 card |

Cross-persona agreement:

- B1 and B3–B5 were raised by all five personas.
- B6 was raised by four.
- No P0.

## Debate (P1 only)

- Designer: a Sonnet 5.5 sub-agent. It read the screenshots, the web text, spec section 11 and the quote data.
- Persona replies: one round, by the persona that raised each P1.

| ID | Designer answer | Persona reply | Decision |
|---|---|---|---|
| B1 | **Accept, P1.**<br>(1) Hide the dead form and the "chưa sẵn sàng" text. Show instead: "Nilaza đang thử kín trên Android. Bạn muốn đọc thêm lời bình? Lưu trang này, hoặc xin người gửi lời mời thử." Keep "Đọc lời bình trong Nilaza" only if it leads somewhere that works.<br>(2) Drop "Nhận một câu mỗi sáng" and the QR from the card and page until sign-up works.<br>A working waitlist or invite link is an Owner decision. | gen_z: **compromise**. Hiding the dead form fixes the embarrassment. "Lưu trang này" still gives the friend homework; a working invite or waitlist is wanted later. | Accept the designer's change as the next small web/app fix. It needs a prototype update and Owner approval, because it changes a screen. The waitlist or invite is an **Owner decision**. Dissent recorded. |
| B2 | **Compromise.** P2 overall, with a P1 content-safety check on the few worst lines.<br>Do not alter the classical text.<br>For flagged lines, the Home card shows a safer preview: the first clause of the commentary, or "Lời quẻ là một hình ảnh để suy ngẫm, không phải lời phán."<br>Use a per-item flag through content review. No alarm banners. | emotional: **compromise**. Accepted on two conditions: the classical text stays whole on the quote screen, and the preview never reads as the quote itself. Keep it P1 until the content review passes the three lines. | Keep **P1 open** for kd-06, kd-12 and kd-54. Next step: `nilaza-content-review` with a low-mood night-reader lens, plus a Home preview rule. The layout part needs a prototype and Owner approval. |

## Decisions for the Owner

1. **B1, the friend's web page.** Choose one:
   - hide the dead form and the "Nhận một câu mỗi sáng" promise now (designer proposal);
   - or open a working waitlist or invite first. That step is an infrastructure decision.
2. **B2, the 3 Kinh Dịch lines.** Approve:
   - a content review of kd-06, kd-12 and kd-54;
   - a safer Home preview rule for flagged lines. It needs a prototype first.
3. **Small follow-ups that need a prototype before code.** These are low-risk copy and layout changes:
   - B3, share screen text and buttons;
   - B4, prefilled message;
   - B8, the "…" on the Home card;
   - B9, one wording for "chọn theo ngày";
   - B15, one offline note.
4. **Already planned elsewhere:**
   - B5, Oracle button removal (content and UX quality plan);
   - B6, tab bar clipping at large font (pre-existing; add to the backlog).

Still hypotheses, to test on the device or with real users:

- B7, offline AI buttons;
- B12, save feedback;
- B13, the cost cue on "Hỏi tiếp";
- B14, a cached line from yesterday;
- offline with no line;
- server error;
- slow network;
- TalkBack;
- Zalo and Messenger previews;
- the Story 9:16 card.

## Feature plan fields (post-coding)

`customerReview.personas` now lists all five personas. No code changed in this round.
