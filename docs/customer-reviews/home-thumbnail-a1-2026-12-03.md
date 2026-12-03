# Customer review: home-thumbnail-a1-2026-12-03 - Thumbnail "Dành cho bạn" (A1) và hướng Thẻ linh hoạt

- Phase: pre-design (prototype)
- Date: 2026-12-03
- Orchestrator: orchestrator_claude_session
- Feature plan: docs/feature-plans/home-thumbnail-a1-2026-12-03.json
- Material: static preview images of the canvas boards of page `lo0-thumbnail-2026-12-03` (Before, After, Strip, Flex-Variants, Flex-Rail), registry entry `lo0-thumbnail-2026-12-03`, canvas https://claude.ai/artifact/UyhXpoqEUT3RMFJzgPUJ8y (versions 1796286344-ad14 and 1796288220-510d). The Notes and Rules boards (designer rationale) were not shown to personas.
- Evidence channel: prototype (rendered in headless Edge, not on a device)
- Personas run (id, model, effort): gen_z_discovery_customer_qa_agent, emotional_reflection_customer_qa_agent, wisdom_mentor_customer_qa_agent (Sonnet 5.5, high)
- Personas skipped and why: social_sharer (no share surface in this change), premium_buyer (no money flow)
- Status of all findings: synthetic hypothesis, not validated with real users

## Scenarios
S1: "Mở app, lướt phần Dành cho bạn trên Trang chủ, thấy tranh rõ ràng và biết bấm vào đâu" / start Home / done when each picture is whole and each card is understood.
S2 (own, per persona): birth-date card and long title at large font (gen Z); numerology/astrology data cards and tone (emotional); long "Xem tiếp" card and data cards as serious or gimmicky (wisdom).

## Persona summaries
- gen_z: Before is "bìa bị cắt kỳ vậy"; A1 landscape fine, A1 portrait "nhỏ xíu như quên phóng to"; A2 big but stretches neighbours; prefers the horizontal flexible card, A2 second, A1 last for portrait. Birth-date card on Home before any value = turn-off; lead with the benefit. Wants the next card to peek at the right edge.
- emotional_reflection: Before looks "ẩu"; A1 portrait "con tem lạc"; prefers horizontal flexible card for portrait, A1 as acceptable fallback, not A2. Sample copy on Home cards ("nói thật điều mình cần", "giữa tuần dễ có một cuộc trò chuyện thẳng thắn", big 7 and scorpion glyph) reads as verdict or forecast for a vulnerable user.
- wisdom_mentor: cut pictures say the app does not care; A1 portrait stamp-sized; prefers horizontal flexible card. Cannot tell which card leads to depth; sample lines generic with no source; rail header "Tình cảm" does not match mixed contents.

## Merged findings
| ID | Severity | Status | Raised by | Screen or state | Finding | Change requested |
|---|---|---|---|---|---|---|
| F1 | P1 | observed_on_prototype | gen_z, emotional | Before | Portrait and zodiac art cut by 47% to 69% reads as broken or careless | Show pictures whole (all options do) |
| F2 | P1/P2 | observed_on_prototype | gen_z (P1), emotional, wisdom | After A1, portrait art | Whole but stamp-sized (about 66 x 99) | Give portrait art the horizontal flexible card; A1 only for landscape art |
| F3 | P2 | observed_on_prototype | all three | After A2 | Stretches the neighbour card, row height changes with the deck | Do not use A2 as a rail rule |
| F4 | P1 | hypothesis | emotional | Flex-Rail data and weekly cards | Sample copy and large glyph read as verdict or forecast on Home for a vulnerable user | Content review before any personal-data card; reflective wording, label "Từ ngày sinh bạn đã nhập, một góc nhìn", smaller numeral |
| F5 | P1 | hypothesis | wisdom | All boards | Depth is not findable: long-reading card looks like quick tools | Plain cue on the long-reading card; keep Xem tiếp only for text that continues |
| F6 | P2 | observed_on_prototype | gen_z, emotional | Strip 360 | Only two cards visible, no sign that the rail continues | Let a third card peek (about 24 to 32 px) |
| F7 | P2 | hypothesis | gen_z, emotional | Flex-Rail birth-date card | Asks personal data before value; title "Chưa có ngày sinh" sounds like a lack; no privacy line | Lead with benefit, button "Thêm ngày sinh", show after a content card, privacy line only if true |
| F8 | P2 | observed_on_prototype | wisdom, gen_z | Flex-Rail | Rail header "Tình cảm" does not match mixed contents; mixed widths break rhythm | One topic per rail or rename; calm card first |
| F9 | P2 | observed_on_prototype | gen_z, wisdom | Strip | Teal swirl and icon-only cards look unfinished beside art cards | Real art or the compact card |
| F10 | P3 | observed_on_prototype | wisdom, emotional | 150% font | Arrow alone on a line, rail title wraps | Keep arrow with last word; shorten rail title |

Cross-persona agreement: all three prefer the horizontal flexible card for portrait art, and all three name A2 worst or second worst. Nobody objects to A1 for landscape art.

## Debate
The designer-agent debate round was NOT run as separate agents for this record (small change, no P0). The orchestrator decided; the Owner receives the decisions below.

| ID | Decision | Prototype change |
|---|---|---|
| F1 | Accept: A1 ships | none |
| F2 | Accept as direction, scoped: A1 ships now for the two image cards (deck cover is landscape in 7 of 8 decks; oracle art is landscape). The portrait deck (Astral Pop Atelier) stays whole-but-small in A1 until the flexible card or a landscape cover exists | none now; follow-up lot |
| F3 | Accept: A2 dropped | none |
| F4, F5, F7, F8 | Not part of A1 (A1 changes no copy, no card kind). Recorded as binding conditions for the flexible-card lot: content review first (nilaza-content-review), reflective wording, calm card first | boards to revise before that lot is approved |
| F6 | Deferred to the flexible-card lot (peek width), it changes padding and scroll behaviour | none now |
| F9 | Deferred; out of A1 scope | none now |
| F10 | Deferred (copy and layout of the flexible lot) | none now |

## Decisions for the Owner
- Changes made after the panel (screens affected): none to A1. Flexible-card boards need the F4 to F10 changes before that lot is approved.
- Rejected P0/P1 with rationale: F2 and F4/F5/F7 are not rejected; they are scoped out of A1 because A1 changes only the image frame.
- Still hypotheses to test with real users: depth cues, tone of personal-data cards, birth-date ask on Home, whether a peeking card improves swiping.

## Feature plan fields
customerReview: {personas: [gen_z_discovery_customer_qa_agent, emotional_reflection_customer_qa_agent, wisdom_mentor_customer_qa_agent], recordPath: "docs/customer-reviews/home-thumbnail-a1-2026-12-03.md"}
