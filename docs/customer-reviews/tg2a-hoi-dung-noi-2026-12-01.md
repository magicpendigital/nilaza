# Customer panel · TG2a "Hỏi đúng nơi" + B6 (01/12/2026)

Synthetic personas only: these findings are hypotheses, not validated with real users.

- Prototype: https://claude.ai/artifact/UyhXpoqEUT3RMFJzgPUJ8y#page-tg2a-hoi-dung-noi-2026-12-01 (round 1 version 1796094200-c5ed).
- Evidence channel: prototype boards only (static); no tap, timing, Back or TalkBack observed.
- Personas (independent sub-agents, Sonnet 5.5): gen_z_discovery_customer_qa_agent, emotional_reflection_customer_qa_agent, wisdom_mentor_customer_qa_agent (high effort); social_sharer_customer_qa_agent, premium_buyer_customer_qa_agent (medium effort: no share or paywall in this lot).
- Content reviewers run on the same strings in parallel: language-translation, safety-ethics, symbolic-systems (`docs/content-reviews/tg2a-hoi-dung-noi-review-2026-12-01.json`).

## Scenario

An evening worry about career over the coming years. (1) Pick a tool on Khám phá; compare variant A (short tag) with variant B (sentence). (2) Type a far-span question in Tarot and react to the card. (3) Read the "Số của bạn lúc này" line on the Nhịp tab. Success: end up somewhere useful without feeling corrected.

## Findings (merged)

| # | Sev | Who | Finding | Decision |
|---|---|---|---|---|
| F1 | P1 | wisdom mentor; also safety, symbolic, language reviewers | "Nhịp thời gian … cho góc nhìn rõ hơn" implies numerology sees the years ahead; swaps one oracle for another | Accept: body rewritten to "một khung dài hơn để ngẫm" + "Không công cụ nào ở đây báo trước tương lai." |
| F2 | P1 | emotional | Card opens with what Tarot is good for, no acknowledgement; heading names the question's flaw | Accept: heading "Một cách khác để nhìn chuyện này"; first sentence "Câu hỏi về nhiều năm thường mang nhiều điều đáng nghĩ." |
| F3 | P1 | emotional; language (example 2) | Nearer question (long case) drops the real worry; "cùng bạn" ambiguous | Accept: suggestion keeps the dilemma; "Hỏi gần hơn" puts it in the field for editing, with Hoàn tác |
| F4 | P1 (hypothesis) | premium buyer | Redirect is only trustworthy if Nhịp is free; future funnel risk | Accept: "Miễn phí · tính ngay trên máy" under the button; commitment: no paid prompt on this card, Nhịp top line and day/month cards stay free |
| F5 | P2 | gen Z, sharer, premium, emotional, wisdom (5/5) | Card too heavy; gold redirect louder than the draw button; "Giữ câu của tôi" weakest | Accept: draw button stays strongest; three equal outline buttons in the card; keep-button before the nearer block at 200% |
| F6 | P2 | language, gen Z, wisdom, sharer | "Hợp:" reads as compatibility (hợp tuổi, tab "Hợp số") | Accept: "Dùng cho:" |
| F7 | P2 | gen Z, wisdom, premium, emotional | "Giai đoạn 9" reads as stage 9 of 4 or an ending; bare numbers can be read as a verdict; symbolic reviewer confirms the clash with the stage index | Accept: "Giai đoạn đang đi: số 9" + gloss line "… Chỉ là một lớp để ngẫm, không phải câu trả lời." |
| F8 | P2 | wisdom, gen Z | Chiêm tinh and Bản đồ số both claim "nhịp dài" | Accept: Chiêm tinh = "tính cách · những chủ đề lớn" |
| F9 | P2 | gen Z, emotional | Arriving from the card lands on Hôm nay (housework), not the multi-year layers | Accept: new state, Nhịp opens at Năm này and Giai đoạn |
| F10 | P2 | gen Z (hypothesis) | Guest without birth date meets an input form first | Keep as designed (existing input screen; typed question kept after Back); not redrawn |
| F11 | P2 | emotional (hypothesis) | Wants to know the question stays on the phone | Partly: detection is local and nothing is sent by the card (Notes); no extra line inside the card (weight) |
| F12 | P3 | premium, wisdom, sharer | "chắc chắn" question gets no honest line | Covered by F1's last sentence; no separate variant |
| F13 | P3 | gen Z | "Hợp: hôm nay" on the daily-sky card is filler | Accept: tag dropped there |
| F14 | P3 | sharer, gen Z | B6 line is the most shareable moment | Later lot (share card without birth date) |

## Split view (not averaged)

Khám phá variant: A (short tag) chosen by gen Z, social sharer, premium buyer (speed, "toolbox" feel); B (sentence) chosen by emotional reflection and wisdom mentor ("sounds like a guide"). B runs 3–4 lines at 200%. Orchestrator recommendation: A with "Dùng cho:"; the Owner decides.

## Designer debate

Designer (Opus subagent) answered every P1; all four accepted (F1–F4 above). Round-2 board: canvas version 1796095041-0f87. Round-3 wording fixes from the language reviewer (EX-B-tarot, TA-why, B6 values/gloss/TalkBack, NT-cue) were republished with Owner approval: canvas version 1796095705-a767 (01/12/2026).

Persona replies (round 2, quick recheck on the revised boards):

| Persona | Their P1 | Reply | New items |
|---|---|---|---|
| emotional reflection | P-1 card corrects before it listens; P-2/3 swapped words | Resolved; condition: board d still shows the generic suggestion, the tailored long-case one is only on tg2a-Devices | P2: arriving on “Năm gieo hạt · bắt đầu một hướng mới” right after a question about quitting may read as a nudge; P3: stage text slightly heavy |
| wisdom mentor | P-1 “rõ hơn” swaps one oracle for another | Resolved (recomputed stage numbers 9/8/8/5 and ages: match) | P2: say plainly Nilaza does not give each coming year; P2: Cách tính folded, so rounding rule unchecked |
| premium buyer | P-2 free or not; P-4 pushy gold path | Resolved | P-7 partly: the no-paid-prompt commitment must become a binding rule in the feature plan, extended to the Nhịp top line and day/month cards; P2: body is five sentences |
| gen Z, social sharer | none (P2/P3 only) | not re-run | — |

Orchestrator decisions on the new items: all P2/P3, none blocks. The premium rule goes into the feature plan's acceptance criteria. The “Năm gieo hạt” and “each coming year” points go to the Owner as optional copy follow-ups (they touch TG1.1 approved text).

## Owner decision (01/12/2026)

"Duyệt theo đề xuất." Explore variant A with "Dùng cho:"; the existing prediction card's button becomes "Giữ câu của mình"; the Council card moves to TG2b. Owner edit: drop the "tính ngay trên máy" label (not needed by target users, and no detail on how values are computed should be shown). The card line is now "Miễn phí"; the Bản đồ số card on Khám phá drops "Tính ngay trên máy." Republished: canvas version 1796097946-f2bd. F4 (trust that Nhịp is free) still holds through "Miễn phí"; F11 (the question stays on the phone) was already handled without a visible line.

## Not verified

Tap feedback, the 600 ms timing, Back from Nhịp to the typed question, TalkBack, real font scaling, the guest path, the Tarot reading after a kept far-span question.
