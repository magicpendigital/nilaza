# UX analysis: Lời người xưa từ máy chủ (book-quote-server-2026-11-29)

## 0. Header

- Feature plan: `docs/feature-plans/book-quote-server-2026-11-29.json`. Phase B only; phase A has no UI.
- Screens in scope:
  - Trang chủ, thẻ "Lời người xưa";
  - màn "Lời người xưa" (BookQuoteScreen);
  - nút câu sách trong phòng trò chuyện với người dẫn (persona);
  - thẻ chia sẻ câu sách;
  - trang web `/share/quote`.
- Registry check: `docs/design/ARTIFACT_REGISTRY.json` has no entry for these screens, and the design system URL is missing. A new prototype is needed. It follows `apps/mobile/src/theme.ts` and `docs/BRAND_GUIDELINES.md`.
- System impact (Step 1):
  - **Entry points:**
    - Home card;
    - Explore entry;
    - the persona book-line button;
    - the share link `/share/quote`.
    - Back returns to where the user came from, unchanged.
  - **Data:**
    - reads the RPC `get_book_quote_of_day`;
    - writes a device cache (public content);
    - saved quotes keep their text snapshot and are unchanged.
  - **Sharing:** the card carries the line shown on screen. The web page fetches the line of the day instead of embedding the library.
  - **Premium:** the existing `book_quote` Free/Premium switch is unchanged. Saved quotes stay outside the gate.
  - **Offline and guest:**
    - guests read the same line;
    - offline with a cached line shows that line;
    - offline without a cached line hides the Home card and the screen says a connection is needed (Owner decision 3, 29/11).
  - **Accessibility:**
    - loading and error messages are announced;
    - a retry button is reachable;
    - font 150–200% does not cut text.
  - **Linked features:**
    - persona chat (book-line handoff, unchanged limits);
    - Journal ("Viết vào nhật ký").

## 1. User goal

- Who: deeper_mentor_wisdom_seeker and emotional_relationship_reflection first, gen_z_discovery second.
- Job: "Khi tôi mở app buổi sáng hoặc trước khi ngủ, tôi muốn đọc một câu của người xưa cùng lời bình ngắn, để có một ý nhỏ mang theo trong ngày."
- Success in the user's words: "Hôm nay có câu hợp với mình, đọc xong thấy nhẹ đầu."
- What makes them leave:
  - a spinner with no explanation;
  - a blank card;
  - a message that blames them;
  - a different line from the one a friend shared today.

## 2. Entry context

- **Where they come from:**
  - Home, as the daily habit;
  - a friend's share link;
  - a persona chat.
- **Context:** often on mobile data, in a lift or on the bus. The first open of the day may be slow.
- **Tone consequence:** waiting and offline copy stays calm and short. It never sounds like an error the user caused.

## 3. Behaviour model

- The whole screen is read top to bottom in about 30–60 seconds. Attention drops after "Câu hỏi cho bạn", so the actions sit right below it (unchanged layout).
- **Loading:** the server reply is usually under 1 second. The skeleton keeps the layout stable so nothing jumps when the line arrives.
- **Back-out risk:** if loading takes longer than 5 seconds, show "Đang tải lâu hơn thường lệ" and keep the Back button live.
- **Interruptions:**
  - after a lock or app switch, the cached line is shown at once;
  - a refresh happens silently.

## 4. Content discoverability

| Block | Where | How found | Risk |
|---|---|---|---|
| Home card | Home, current slot | Card shows book and the first words of the line (as today) | Card hidden offline with no cache: acceptable by Owner decision 3 |
| Câu, lời bình, câu hỏi | Màn Lời người xưa | Same order as today | None new |
| Saved quotes | Bottom of the screen | Unchanged; also visible offline because they are local | User may think saved quotes vanished offline: they stay visible |
| "Cần kết nối mạng" message | Screen body | Replaces the line; retry button below | Must not hide saved quotes |

## 5. Feedback for async actions

| Action | Immediate | Progress | Result | Failure + retry |
|---|---|---|---|---|
| Open screen (no cache) | Skeleton of date, quote and commentary | After 5 s: "Đang tải lâu hơn thường lệ…" | Line fades in place, no jump | Message "Cần kết nối mạng để xem câu hôm nay" plus "Thử lại"; saved quotes still shown |
| Open screen (cached today) | Line shown at once | None | Same | None |
| Thử lại | Button shows "Đang thử lại…" and is disabled | Skeleton | Line appears and focus moves to the quote | Same message; announce "Chưa kết nối được" |
| Home card | Card shows the cached line, or is hidden until the first load succeeds | None (no skeleton on Home, to keep Home calm) | Card appears when loaded | Hidden |
| Share link on web | Skeleton | None | Line | "Chưa tải được câu hôm nay" plus "Thử lại" and the store link |

## 6. Purchase psychology

- No paywall change. The Free/Premium switch for `book_quote` behaves as today.
- No countdown and no "unlock" copy in the offline state.

## 7. Share moments

- Unchanged: the card holds the line, source and question.
- **Web page:**
  - fetches today's line, so a friend opening the link later the same day sees the same line;
  - on another day, the page shows that day's line, as it does today.
- No personal data in the link.

## 8. States

| State | Design / copy |
|---|---|
| Empty (library has no approved line) | Existing "Nội dung đang được hoàn thiện." |
| Loading short | Skeleton (date line, three quote lines, two commentary lines), no spinner |
| Loading > 5 s | Skeleton plus "Đang tải lâu hơn thường lệ…" |
| Offline, cached line | Normal screen; small note under the date: "Bạn đang ngoại tuyến · câu đã tải hôm nay" |
| Offline, no cached line | Title kept; icon cloud-offline; "Cần kết nối mạng để xem câu hôm nay"; sub-line "Câu mới mỗi ngày được gửi từ máy chủ Nilaza."; button "Thử lại"; saved quotes below |
| Server error | Same as offline without cache, copy "Chưa tải được câu hôm nay" |
| Guest | Same as signed in; saved quotes in memory as today |
| Free / Premium | Unchanged gate |
| Home, no line | Card hidden; nothing else moves |
| Long text | Longest approved line plus commentary; no clipping |
| Font 150% and 200% | Skeleton and message wrap; button full width |
| Reduced motion | No fade; the line simply appears |
| Repeat use | Next day: the cached line is not shown as today's after the offline window |

## 9. Open questions for the Owner

- Offline note wording, "câu đã tải hôm nay". Not blocking.
- Whether the Home card should show a quiet skeleton while loading, or stay hidden until loaded. The proposal is hidden; not blocking.

## 10. Hypotheses for the panel

1. Users accept "Cần kết nối mạng" without feeling the app is broken, because saved quotes remain visible.
2. A skeleton without a spinner feels calmer and faster than a spinner.
3. Hiding the Home card offline goes unnoticed, rather than feeling like a missing feature.
4. The small offline note under the date is enough; nobody needs a banner.

## 11. After the customer panel (Owner approved version 4, 29/11/2026)

The panel record is `docs/customer-reviews/book-quote-server-2026-11-29.md`. Where this section conflicts with sections 4, 5 and 8 above, this section wins.

### Home, offline with no line

- The card is replaced by one muted line with no button: "Lời người xưa · câu hôm nay sẽ hiện khi bạn có mạng."
- This is an Owner choice; it replaces "card hidden".

### Quote screen, offline with no line

- Title: "Câu hôm nay chưa về tới máy".
- Sub-line: "Có mạng lại thì bấm Thử lại nhé. Trong lúc chờ, bạn có thể đọc lại những câu đã lưu."
- Buttons: "Thử lại" and "Đọc câu đã lưu".
- Yesterday's line is not shown (Owner).

### Load error

- Title: "Chưa mở được câu hôm nay".
- Sub-line: "Nilaza đang bận một chút. Bạn thử lại sau ít phút nhé. Trong lúc chờ, câu bạn đã lưu vẫn ở bên dưới."

### Offline with a cached line

Note under the date: "Không có mạng · đây vẫn là câu hôm nay, đã tải sẵn trên máy bạn".

### Loading

- Text from the start: "Đang lấy câu hôm nay…".
- After 5 seconds: "Mạng hơi chậm, câu sẽ hiện ngay khi tải xong."

### Quote screen layout

- "Chia sẻ" sits directly under the source line (48px pill, gold outline).
- At the bottom, three buttons stay in their old order.

### Source line

- One format for every book: "Bản dịch: Nilaza, từ …".
- When the line contains "…", add "· có lược …".

### Saved quotes

- They always say they can be read offline.
- When nothing is saved: "Bạn chưa lưu câu nào. Khi gặp câu hợp với mình, bấm “Lưu câu này” để giữ lại."

### Web `/share/quote`

- **Date in the link:** the link carries the Vietnam date of the shared line. The server returns that date's line for up to 30 days back.
- **Header:**
  - title "Một câu người xưa, gửi bạn.";
  - date line "Câu ngày dd/mm/yyyy · người gửi chọn từ Nilaza";
  - full source including the book name.
- **Labels:**
  - "Câu hỏi cho bạn";
  - "Xem câu cùng ngày của sách khác:" above the chips.
- **CTA:**
  - secondary button "Đọc lời bình trong Nilaza";
  - a one-line benefit above it.
- **Loading:**
  - "Đang lấy câu…";
  - after 5 seconds, the slow note;
  - after 10 seconds, "Thử lại".
- **Error, or a link older than 30 days:**
  - "Chưa mở được câu người bạn đã gửi";
  - "Trong lúc chờ, đây là một câu nhỏ để bạn đọc.";
  - then the approved fallback line, Kinh Pháp Cú · Phẩm Hiền Trí · kệ 82;
  - "Thử lại" as the primary button and "Mở Nilaza trên Google Play" as the secondary.
