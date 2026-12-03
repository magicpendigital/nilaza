# Nilaza design system rules (checklist for designer and coder)

Authority (Owner 03/12/2026): the **Nilaza Design System artifact** (`designSystem.url` in `docs/design/ARTIFACT_REGISTRY.json`; README, `tokens.json` with a dark and a light theme and the measured contrasts) is the single source for app, website and future communications. `docs/BRAND_GUIDELINES.md`, `DESIGN.md` (product layouts) and `apps/mobile/src/theme.ts` mirror it. The prototype and the build use the same tokens. If they disagree, fix the lower authority to match the Design System; do not fork. A new colour, radius, opacity or component is added to the Design System artifact first, with Owner approval.

## 1. One token source

- [ ] Colours, spacing, radius, typography and motion come from `apps/mobile/src/theme.ts`, which mirrors the BRAND_GUIDELINES token table: charcoal `#151416`, ivory `#F7F1E6`, teal `#0E5A5A`, gold `#C9A45C`, rose `#C9828D`, moon gray `#A8A3A0`, plus the surface and outline tokens.
- [ ] **No per-screen palettes.** Owner decisions 03/12/2026 (single palette): `#9FD3CF` becomes the named token teal-on-dark (teal text and icons on dark surfaces); amber `#E3B583` folds into gold and light pink `#E7B7BE` into rose; cards and frames use radius 8 (buttons, chips and round buttons stay pill). Known offenders to migrate: Numerology (own colour constants and radii 14/16/24), Tarot, Astrology, Home, Explore, Journal, Chat hub. If a screen needs a colour the system lacks, add a token to the Design System and mirror it in `theme.ts` and BRAND_GUIDELINES first (Owner approved).
- [ ] No hard-coded hex or magic numbers for radius, padding or font size in screen files; import tokens.
- [ ] Cards and frames use radius 8; buttons, single-line inputs and chips are pill (`radius.pill`). Gold and rose are accents, not body text on ivory.

## 2. Components to reuse (do not rebuild)

- [ ] Reading block (heading plus body text, the standard long-text container).
- [ ] Chapter card with a **"Tiếp theo"** link: how every section points to the next one.
- [ ] Chip (filters, topics, segment selection).
- [ ] Primary and secondary button (one primary per screen region).
- [ ] Share card (fixed ratio, Nilaza mark, one headline).
- [ ] Today Pulse, brand shell and Today card on Home.

If the design needs a new component, define it in the Design System artifact first, then in code, and record it in the design review.

## 3. Layout and hierarchy

- [ ] Gutters follow the `layout` tokens (16 narrow phones, 20 compact, 24 default screen); content max widths come from `layout`.
- [ ] One headline (EB Garamond) and one primary action per screen region; no cards inside cards.
- [ ] Long pages: sections are separated and each ends with a forward link; segment tabs that control content are cued or repeated below the fold, not only at the top.
- [ ] No preselected state that reads as the user's result; defaults are empty or labelled as an example.

## 4. Touch, contrast, type

- [ ] Touch target at least 48px (`layout.minimumTouchTarget`), with space between targets.
- [ ] Contrast at least 4.5:1 for small text, 3:1 for large text and icons; check gold and rose text on dark and on ivory.
- [ ] Colour is never the only signal (selected, error, locked).
- [ ] Layouts survive font 150% and 200%: text wraps, buttons are not clipped, the page scrolls instead of overlapping.
- [ ] Vietnamese typography: Hanken Grotesk for body and EB Garamond for headlines, both with full Vietnamese diacritics; body line height at least 1.5 so stacked diacritics are not clipped; no all-caps sentences (caps only for the short `labelCaps` style); no forced hyphenation; test long words and names with diacritics at 360px.
- [ ] All user-facing text exists in accented `vi` and `en`; test the length difference between them.

## 5. Motion

- [ ] Ritual moments (breath, card flip, reveal) take 800-1500ms; micro-feedback about 180ms; calm transitions about 360ms (`motion` tokens).
- [ ] Respect reduced motion: show the end state at once, no looping, no flashing, no required haptics.
- [ ] Motion never blocks use: the CTA is available immediately; rituals longer than 1s can be skipped.

## 6. Placement and system overlap

- [ ] Floating elements (buttons, toasts, share button, chat input) must not cover docks, tab bars, the keyboard or the last line of content; add bottom padding equal to the dock height plus the safe-area inset.
- [ ] Back behaves predictably from every entry point (Home card, deep link, share link).
- [ ] Status bar, notch and gesture bar insets respected.

## 7. Feedback and honesty

- [ ] Every async action shows an immediate response, progress and where the result appears; scroll or focus moves to the result.
- [ ] Reflective copy only, no prediction or fate. Crisis wording follows the website Safety page (Owner 03/12/2026): call the local emergency number where you are and reach local mental-health support, no number written. The app still says 115 until its content lot lands; do not add new 115 copy.
- [ ] No countdown, fake scarcity or fake discount; Premium value is explained before the tap.

## 8. Light and dark themes (Owner 03/12/2026)

- [ ] Use semantic roles from the Design System (surface, on-surface, primary, on-primary, accent-text, link, outline, focus-ring), never a fixed hex, so one component works in both themes.
- [ ] Gold and moon text on ivory fail contrast (about 2:1); on the light theme use the accent-text or teal role.
- [ ] Always dark by design: card art frames, the full-screen draw ritual, glass surfaces. Share cards keep their own independent skins; website social images stay dark.
- [ ] A board or build is checked in both themes, at font 100% and 150%.

## 9. Handoff check (coder, with the approved prototype open)

- [ ] Same state, same width (360 and 412), same font scale: side-by-side screenshots attached.
- [ ] Deviations listed with reason; any token or component change recorded.
- [ ] `npm run validate:brand` and the mobile checks from nilaza-plan-qc pass; device behaviour stays not verified until run on a phone.
