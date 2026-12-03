# UX analysis: Home thumbnail A1 (03/12/2026)

Template: skills/nilaza-ux-design-gate/references/ux-analysis-template.md. Scope: only the image frame of the two picture cards in the Home rail "Dành cho bạn". Flexible card is a separate later lot.

- **User goal / job:** glance at the rail, see the whole illustration of each card, tap one to start a reading or ask Nilaza.
- **Entry context and emotion:** Home, often evening, casual browsing; some users tired or vulnerable. A cropped picture reads as an unfinished app.
- **Behaviour model:** people skim two cards in 2 to 3 seconds; thumb zone is the card body; pictures carry the invitation.
- **Content discoverability:** unchanged; each card keeps its link line ("Trải bài →", "Hỏi Nilaza →") and the journal card follows. Third card is off-screen until swipe (peek deferred to the flexible lot, panel F6).
- **Async feedback:** none; the images are local assets.
- **Purchase psychology:** none; no money flow, no label of Premium, no countdown.
- **Share moments:** none; the rail is not shared.
- **States:** empty = not applicable; large font 150%: cards grow (heights are content-driven), frames keep 3:2; portrait deck cover whole but small; guest/Free/Premium identical; offline identical (local art); long text wraps.
- **Impact review:** screens: Home rail only. Entry points and exits unchanged. Data read/written: none. Admin: none. Sharing/paywall/notifications: none. Accessibility: images stay `accessible={false}`; card labels unchanged. Other features: none link in or out.
- **Decision:** frame `aspectRatio 3/2`, `resizeMode="contain"`, background token `surfaceLowest`; no copy, colour or radius change. Zodiac tile (signImage) is out of scope until the Owner decides.
