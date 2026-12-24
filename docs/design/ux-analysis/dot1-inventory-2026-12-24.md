# Dot 1 inventory: dead code, navigation, accessibility, component variants

Snapshot: f698be4. PR #271 has since merged; `apps/mobile` on origin/main 93130ad is byte-identical to it, so every line number below is valid on main. "App" = `apps/mobile/App.tsx` (13,487 lines). Other paths are relative to `apps/mobile/src/` unless stated.

Evidence tags: **[run]** executed in a scratch copy; **[code]** read in the code, not executed; **[scan]** static script; **[inferred]** judgement, not proven. Nothing here was checked on a device, with TalkBack, or at a real 200% font size.

## Constraints on any App.tsx edit

- `apps/admin/workflow-catalog.js:447-448` stores the sha256 of App.tsx. Every edit makes `scripts/validate-admin-workflow-catalog.mjs` fail with "stale source: apps/mobile/App.tsx" until the digest is refreshed. Line 212 also refers to a feature card in App; re-read it, do not just re-hash.
- `src/__tests__/userFacingCopy.test.ts` reads App.tsx as text; lines 67-73 need two exact paywall snippets. `src/features/bookQuote/__tests__/content.test.ts:35` greps App imports.
- `scripts/validate-backend-contracts.mjs` needs `backendSession?.accessToken` and `supabaseAnonKey` in App. `scripts/validate-mobile-runtime-assets.mjs` parses `deckCardImages` and the image helpers.
- `docs/design/SCREEN_CONTRACTS.json` mentions App.tsx and `councilHub`; review with batch 3. Whether it carries a digest was not checked.
- `features/tarot/TarotDepthPreview.tsx` imports `TarotFlow`, `buildTarotReadingResult`, `getCopy` from App: keep those exports.
- **No jest test mounts App.** Old tests staying green does not prove App wiring. The blocker is `require.context` (App ~537). A jest-only transform for App.tsx that replaces `require.context(` with a stub works without touching App [run]; the working copy is `/tmp/claude-0/s/997696335452/scratchpad/dot1/trial/apps/mobile/jest.app-transform.js`.

## A. Dead code: 927 lines (13,487 -> 12,560)

Method: TypeScript language service, unused-identifier removal repeated to a fixed point, then usage analysis of style keys and copy keys (no dynamic `styles[...]` access exists).

Proof on the fully swept file (`/tmp/claude-0/s/997696335452/scratchpad/dot1/s4.tsx`):
- `tsc --noEmit`: 0 errors [run].
- jest: 186 suites, 1,784 tests pass [run]. No baseline run on the unswept head was made.
- Backend-contract, runtime-asset and visual-asset validators pass; the workflow catalog fails only on the stale digest [run].
- App mounts, and the Android Back trace over 10 journeys is identical before and after the sweep [run].
- Not proven: a production bundle. `expo export` failed in the scratch copy because its node_modules is a symlink (Metro SHA-1 error), which says nothing about the code. Run it in a normal checkout.

### Batch 1: no readers, no behaviour change (~544 lines)
- Imports: 28 Animated, 39 StatusBar, 55 adminMetricsData, 57 productAgents, 69 generateDailyInsight, 81 sendNotificationTest, 102 ChoiceTile, 106 IconText, 109 OnboardingProgress, 127 OverflowChipRail, 130 TarotArtworkButton, 144 MythologyEntry/MythologyWorld, 145 AstrologyChartFoundation, 146 toAstrologyChartPresentation, 153 getFeatureVisual.
- Types: 340, 341, 357, 411, 413-424, 475-483.
- Constants: 468 adminMetrics, 472-473, 485 contentSources, 1784-1814 astrologyFocusOptions, 1862-1919 rankGuidanceVi, 1929-1992 situationEntries, 2004-2012 adminViews, 2014-2018 mockJobs, 2295-2302.
- Functions: 2252, 2257, 2260, 2278, 2448 buildAstrologyHandoffContext, 2479 buildZodiacHandoffContext, 7492 personaMatchesChatCategory. Inside AccountApp: 3343, 4149, 4197, 4202, 4411, 4506, 4531, 4912, 4924, 4935, 6282.
- Locals and unread props: 7869, 8432, 10080; 7750 backendOptions, 7766 profile, 9706 journalMemory.
- Careful: `contentSources` (485) sits directly before `deckCardImages` (535). Do not remove past it.

### Batch 2: write-only state (~39 lines)
3192 auditResult; 3193 adminView with type 337 and `buildLocalAudit` 2933-2958; 3199 searchText; 3240 astrologyFocus with setters 4864-4868; 3242 astrologyGenerating; 3243 astrologyError with setter 4404; the unused `intent` parameter 2176 (callers 2208, 4837).

Left over, not in the 927 count: 2974 `const { colors }`; props still passed but unread (`backendOptions`, `profile` to ChatScreen; `journalMemory` to JournalScreen, 6922), then re-check 3333 and 2898. After batch 1, `astrologyReport` (3241) is only ever set to null (5495) and read by the zodiac pulse (3318). `promptDrafts` (3191) is only loaded and saved back; it touches user storage, so decide separately.

### Batch 3: unreachable Council hub (~127 lines)
`chatMode "councilHub"` is set only by the dead function at 6282. Remove component 7634-7747, branch 7942-7951, type member 338, imports 103 and 121. Same commit: `navigation/backTargets.ts` `ChatBackSource` and its test (line 40).

### Batch 4: unused styles and copy (217 lines)
- 17 styles, 121 lines: 10827-10856 (seven Home compact/zodiac styles), 11661 lead, 11741 row, 12420 deckStoryBody, and after batch 3 the five councilHub* styles 11774-11806 plus traitRail/traitPill 13467-13486.
- 48 copy keys in two languages, 96 lines, in the object from 1293. The exact list is the diff between App.tsx and s4.tsx.

### Later, separate commit, outside App.tsx
- `features/astrology/AstrologyChartFoundation.tsx` (304 lines) becomes unreachable from index.js after batch 1 [scan].
- Already reachable only from tests or nothing: `a2ui/cardLayout.ts` (38), `features/astrology/chartGeometry.ts` (171, also used by AstrologyChartFoundation).
- a2ui components with no JSX use in the app: OverflowChipRail, StickyActionBar, IconText, ChoiceTile, FeatureTile, GlassTopBar, OnboardingProgress, CalendarDatePicker, EditorialHeader, and FeatureWide after batch 3. `a2ui/__tests__/index.test.tsx` renders several of them, so their tests go too.
- `.native`/`.web` files flagged by the scan are platform variants, not dead.

### Looks dead, keep
- 3228/4400 `astrologyReturnScreen`: written, never read. It is the missing half of the Astrology Back bug (section B).
- Legacy guide page 8036 to ~8250: the 13 visible guides use the new page, but six hidden personas do not, and old chats, journal entries or server content can still reach it. Product decision.
- `astrologyStage`: only "sky" is consumed (6739). Setting report/casting/birth (4042, 4138, 4869) has no effect; Astrology opens on its hub. This is a bug candidate, not dead code.

## B. Navigation

There is no history. Each feature keeps its own return variable, or none. `currentTabOrHome` (4327) turns any non-tab origin into Home, and the final fallback in `backRef` (4445-4489) is Home.

### Wrong today, confirmed by driving the original App with Android Back [run]
| Journey | Back lands on | Expected | Cause |
|---|---|---|---|
| Home > Your sky, or Today's sky | Explore, then Home | Home | 6762 hard-codes `navigate("explore")` |
| Me > Who am I > Make my chart | Explore, then Home | Who am I | 6762, 6961 |
| Home > Ask / Ask about someone > Oracle | Chat list, then Home | Home | goBackInChat 4550, chatBackMode |
| Journal > Oracle (button and launcher) | Chat list, then Home | Journal | same |
| Me > Oracle launcher | Chat list, then Home | Me | same |
| Explore > guides, See all | Home | Explore | fallback in backRef |
| Explore > guide detail (> room) | (detail), Chat list, Home | Explore | chatBackMode |
| Explore > Council | Chat list, Home | Explore | chatBackMode |
| Home > writing prompt | Journal list, then Home | Home (Owner decision) | journalBackStep |
| Me > Other notifications > Open Notifications | Home | that Me section | fallback |

Correct today [run]: Home > Number Map, Home > Notifications, Home and Journal > Tarot, Explore > 78 cards / deck / sky, Me sections > Me overview.

### Wrong by reading the code, not executed [code]
1. Oracle > cast astrology (4869) returns to Explore.
2. Oracle > ask guide / browse guides / open Council (4846, 4851, 4859) does not return to Oracle.
3. Legacy guide page > Council (8009) returns to the list.
4. Council > guide chat (7960-7967) returns to the guide page, then the list.
5. Tarot result > follow-up or card chat (4889-4910) ends at Home; reopening Tarot triggers the unsaved-reading guard.
6. Tarot, Astrology, Numerology, Book quote, Who am I > write in Journal (6733, 6743, 6770, 6786, 6966) returns to Journal, then Home.
7. Astrology > discuss (6753) goes to the guide page; the chart state is unmounted.
8. Who am I / Two systems > Number Map (6963) returns to Explore.
9. Who am I > saved chart (6961) returns to Explore.
10. Premium opened from Astrology, Numerology or Book quote, and Who reads from Numerology (4309, 4318), return to Me, then Home.
11. Book quote > ask guide (4654) returns to the guide page, then the list.
12. Journal entry > source chat (5268, 5274) returns to the chat list.
13. Journal entry > Tarot returns to the Journal list, not the entry.
14. Inbox > item (4127) returns to Home, not Inbox.
15. Generation bubble, notification or push opens Tarot/Astrology by `setScreen` directly (3858, 4037, 4041, 4137, 4395, 6163), so an old return screen or stage history can survive.

Not in scope: a tab change also loses scroll and filters (`FadeInView key={screen}`, 6662).

### Smallest design
Add to `navigation/backTargets.ts`, as pure functions:
- `ReturnPlace`: `{ screen, chatMode?, personaId?, sessionId?, profileSection?, journalEntryId?, tarotStage?, astrologyChartId? }`.
- `pushReturn` (cap ~8, ignore an identical top), `popReturn`, `clearReturns`.
- A chat rule: remember the mode and persona chat was entered with. If the current mode equals the entry mode, Back pops the origin; otherwise use the existing `chatBackMode`.

In App: one `openFrom(place, action)` and one `goBack()`, shared by on-screen arrows and Android Back. Order: dialog, the screen's own inner step, pop origin, today's fallback. A tab press clears the stack. Push and notification openings go through the same function with an explicit origin.

It replaces `tarotReturnScreen`, `astrologyReturnScreen`, `bookQuoteReturnScreen`, `numerologyReturn`, the return half of `numerologyFromTarot`, and `profileReturnsToChat`. Leave `libraryOrigin` for later. Do not clear unsaved Tarot state on a pop. AstrologyExperience has its own BackHandler (~892-906) that runs first; keep it, and change only its `onBack`.

Steps: (1) App mount harness plus tests that record today's behaviour; (2) pure stack with unit tests; (3) Astrology, Oracle and Explore > chat; (4) Journal, Me, Inbox and Premium; (5) push and generation bubble.

Tests: unit tests for push, pop, cap, duplicate, clear, chat-entry rule; App-level tests for each row of the first table and items 5, 8, 10, 13, 14, 15; tab press clears; on-screen arrow and Android Back agree; exit from Home still exits.

Back targets change without layout change, so this may count as a pure bug fix under the design gate [inferred]; the coordinator should confirm. The Home writing-prompt case needs an Owner decision.

## C. Accessibility

Scan of 91 tsx files (preview files excluded): 459 touchables, 27 text inputs.

| Check | Count |
|---|---|
| `allowFontScaling={false}` | 0 |
| `maxFontSizeMultiplier` | 24 (NumerologyTime 20, NumerologyScreen 3, NumerologyReport 1) |
| `numberOfLines` | 72 |
| Declared height under 48 | 66 (26 under 44; 40 at 44-47) |
| Height not resolvable by the scan | 74; about 30 may be small [inferred], the rest look fine |
| Text inputs with placeholder only | 4 |
| Touchables with no role | 7 |
| Fixed-height containers holding text | 31 |

### Rank 1: no layout change
1. **Back has no name on every Me sub-page** [run]. `SubflowTopBar` (a2ui/index.tsx:269-304) is used at App 10225 without `leftLabel`. Its invisible right placeholder is also an unnamed button; render it as a View.
2. **English icon names spoken in the Vietnamese app** [run]. `iconAccessibilityLabel` (a2ui/index.tsx:24) speaks "arrow back" or "trash": App 9781, 9783, and the default in TopBar and IconButton. Make the label required, or localise the default.
3. Unlabelled buttons: App 10467, 10471 (mark read, dismiss); features/council/AiCouncilRoom.tsx:344 (close).
4. Inputs: App 9852, 10289, 10322, 10328.
5. No role: App 10708 (SpreadOptionCard, also no selected state); a2ui/chat.tsx 311, 312, 374, 375, 431, 432 (sheet backdrops and wrappers).
6. `hitSlop` to reach 48 on the 66 targets below. Where chips sit closer than the added slop, areas overlap; those need spacing, so move them to rank 2.

Targets under 44 [scan]:
- App 8112, 8119 (40), 8920 (42), 10463, 10467, 10471 (34)
- a2ui/chatFrame 55, 61, 180 (40)
- AstrologyChartStory 761 (38), 877 (32), 896, 929 (36)
- AiCouncilRoom 317, 552 (40), 433, 436 (38)
- JournalHome 168, NumberMapHomeCard 47 and 50, NumerologyReport 393, NumerologyScreen 357 and 406, ProfileHome 107 and 155, CardLibrary 63 (all 40)

Targets at 44: App 9572; AuthFlow 263, 678, 813, 912; AstrologySignGuide 121; BirthFields 228; ZodiacWheel 617, 625, 635; GuideFitCarry 41, 56, 59; GuideFitChip 38; GuideFitSettingRow 33; TodayCardReflection 54, 63; NumerologyReport 191, 343, 356, 360; NumerologyScreen 298, 301, 414, 444; GoalsScreen 31; OracleRoom 273, 312, 315; OwnerHub 48, 60, 64; ReaderSuggestPanel 195, 201, 233, 242; TarotCardGuide 83; TarotFreeNote 142, 183, 193.

Check by hand: AiCouncilRoom 364, 387 (~24 tall, padding only); chatFrame 154 (~34 with hitSlop); App 8159, 8165 (~36); ChatHub 220; ExploreHome 141, 157.

### Rank 2: needs Owner design approval
Text that may clip at 150-200% [inferred from fixed heights]:
1. Tab bar: height animated to 72, label box 14 tall, one line (a2ui/AdaptiveNavigation.tsx:38, 60, 71).
2. Headers: a2ui/index 590 (56) and 662 (64), App 10998 (56), NumerologyScreen 629 (56).
3. Council participant pills 52/42 and their scroller 68/50 (a2ui/chat.tsx:131, 141, 163).
4. Tarot result dock buttons 52 (TarotResultView 230, 233); Numerology cells 78 (NumerologyScreen 603); Home badge 18 (HomeExperience 181).
5. Truncation by `numberOfLines`, starting with a2ui/chat.tsx (10), App (7), AiCouncilRoom (7), ChatHub (6).
6. Taller chips and minimum text size 12.

Usual fix: `height` to `minHeight` plus vertical padding. It should look the same at 100% [inferred], but changes layout at larger sizes.

## D. Variants and shared set

| Element | Today |
|---|---|
| Back header | At least 14 rendered variants; four icon names plus "<" and "←" as text; icon sizes 18-28; "Quay lại" and "Trở lại" both used |
| Primary button | 32 styles in 27 files, 15 height/radius combinations; heights 40, 48, 50, 52, 54, 56, 58, 64; ivory or gold fill |
| Secondary button | 35 styles in 34 files, 13 combinations |
| Chip / pill | 35 styles in 26 files, 19 combinations; a2ui Chip used 8 times in 3 files |
| Sheet / dialog | 17 `<Modal>` uses plus one `Alert.alert` (App 6707); none, fade and slide animations mixed |
| States | 12 raw ActivityIndicator in 9 files, RitualLoading 2, ChatThinkingIndicator 3; 15 empty styles in 8 files; plain-text failure screens at App 6344-6367 |
| Font sizes | 41 distinct (9 to 96), 112 uses under 12. Most used: 12 (142), 14 (140), 15 (135), 13 (134), 11 (84). The theme defines only 5 |

Style counts come from a name-based scan, so treat them as close estimates.

Header variants: a2ui TopBar, SubflowTopBar, IconButton row (App 9780), ChatRoomHeader (5 screens), Tarot top bar (App 8896), card meaning bar (8918), legacy guide bar (8111), AuthFlow 642 and 753, BookQuote 309, Appearance 31, Numerology 167, Astrology 975, ChartStory 656/1350, MythologyWorld 245, GuideDetail 53, GuestPreview 88.

### Proposed set, in `src/a2ui/`, extending what exists
- `ScreenHeader`: required back label, title, optional right action, min-height 56. Grows from SubflowTopBar. ChatRoomHeader stays separate but uses the same back button.
- `Button`: primary, secondary, quiet, danger; min-height 48 or 56; busy and disabled states. PrimaryButton and SecondaryButton become thin wrappers, so callers move gradually.
- `Chip`: choice, filter, status; min-height 48 touch area; selected state announced.
- `Sheet` and `Dialog` on one Modal frame: backdrop label, Android Back closes, scrolls at large text.
- `StateFrame`: loading, empty, error with retry, limit reached.
- Type scale of 7-8 sizes, minimum 12.

These change visible UI, so the prototype needs Owner approval before code.

### Migration order (one writer per file)
0. App mount harness (test files and jest config only).
1. App.tsx, writer A: dead-code batches 1-2, then 3, then 4. Refresh the catalog digest each time.
2. In parallel, writer B: new a2ui components in new files with tests, after design approval. `a2ui/index.tsx` belongs to B only.
3. App.tsx, writer A: navigation layer, then App-side accessibility labels.
4. Feature folders in parallel, one writer each, no App edits: council + oracle; astrology; numerology + profile; tarot; auth + onboarding; journal + home + explore. Each writer also does the rank 1 fixes in its folder. `a2ui/chat.tsx` and `chatFrame.tsx` belong to the council + oracle writer.
5. App.tsx, writer A: screens still inside App (Inbox, Me, Journal, Tarot last). Legacy guide page after the product decision.

## Not checked
Device behaviour, TalkBack, real large text, production bundle, colour contrast, iOS, and navigation items marked [code].
