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
