# UX analysis: Đăng nhập Google trên Android (google-sign-in-2026-11-29)

## 0. Header

- Feature plan: `docs/feature-plans/google-sign-in-2026-11-29.json`.
- Screens in scope:
  - màn Đăng nhập (`AuthFlow`, view `signIn`), theo board `SignIn.dc.html` trên trang `thiet-ke-lai`;
  - màn Tạo tài khoản (`AuthFlow`, view `signUp`): cùng khung SignIn (board `google-signin-Main`, hàng 14): Tên, Email, Mật khẩu, ô 18+, nút Tạo tài khoản, rồi "hoặc" và nút Google dưới form.
  - các trạng thái Google: board `google-signin-States` (hàng 14 trang `thiet-ke-lai`, canvas v92).
- Registry: `signin-android-2026-11-29` (owner-approved 29/11/2026) for the layout; `google-signin-states-2026-11-29` (draft, built on the Owner's instruction of 29/11/2026) for the Google states. The old page `google-signin-panel-2026-11-29` is empty and only documents the panel.
- System impact (Step 1):
  - **Entry points:** Welcome → Đăng nhập; Welcome → Tạo tài khoản; any screen that asks to sign in. Back on Đăng nhập returns to Welcome (the board adds a back button on sign-in, which today has none).
  - **Data:** Supabase Auth creates or reuses the account. Same verified email links to the existing account (Supabase automatic identity linking). `adult_confirmed_at` is written in user metadata on first Google sign-in when missing. The app stores no Google token.
  - **Sharing:** none.
  - **Premium:** follows the Supabase account (RevenueCat app user id = Supabase user id). Same Gmail keeps Premium; a different Gmail is a new account.
  - **Offline and guest:** offline shows the existing network error; the guest daily card carries over by the existing GuestCarryCard after any sign-in.
  - **Accessibility:** the Google button has a label and role button; busy state is announced through the label; touch height 52.
  - **Linked features:** Account deletion (works the same for Google accounts), Forgot password (sets a first password on a Google-only account; to verify on staging).

## 1. User goal

Come back into Nilaza on a new or reinstalled Android phone with the fewest steps, or create an account without typing a password, and keep the journal and the reading already started.

## 2. Entry context

Usually right after install or after a sign-out, often at night (emotional_reflection) or in a short break (gen_z). The user wants to get back to something personal; fear of losing the journal is the main emotion.

## 3. Behaviour model

People who signed up with email look at the form first; people who never had an account look for "Google". The board serves the first group first (form at the top) and keeps Google one thumb-reach below the divider. Nobody reads the legal footer; the 18+ line must be short.

## 4. Discoverability

- The Google button is visible without scrolling on a 390×844 screen.
- The button only appears when it works (Android, client ID configured, native module present). No dead button.
- "Xem trước nội dung, chưa cần đăng nhập" stays visible at the bottom when guest preview is enabled.

## 5. Async feedback

- Tap → the button shows a spinner and "Đang mở Google…"; the email form is dimmed and locked until the picker returns.
- Picker cancelled → back to the screen, no error.
- Error → a short notice directly under the Google button (board rule); typed email is kept. Network and configuration errors use the alert style, missing Play services the calm info style.
- Success → the same path as email sign-in (app moves to its signed-in home).

## 6. Purchase psychology

No paywall, price or upsell on sign-in. Account identity is what keeps Premium; this must never be blurred by copy that promises restoration Nilaza cannot do for a different Gmail.

## 7. Share

None.

## 8. States

| State | Behaviour |
|---|---|
| Default, Google available | Board layout with the Google button below the divider |
| Google not available (iOS, web, no client ID, no native module) | Button and "hoặc" divider hidden; email form only |
| Busy (picker open or token exchange) | Spinner and "Đang mở Google…", email form dimmed and locked |
| Cancelled | Silent return |
| Play services missing or outdated | Info notice under the Google button: use email above |
| Network error | Alert notice under the Google button: check the network and tap Google again |
| Configuration error (wrong SHA-1 or client) | Alert notice under the Google button: try later or use email |
| Sign-up without 18+ ticked | The 18+ message under the Google button; Google not started |
| Large font 150% | Existing scroll container; not verified on a device |

## 9. Open questions

- Copy proposals 1–3 in `docs/customer-reviews/google-sign-in-2026-11-29.md` (account line, password line, data line): Owner decides; none is on the board.
- Whether "Quên mật khẩu?" sets a first password for a Google-only account on the Singapore project.

## 10. Hypotheses

- Returning email users are not confused by Google sitting below the form (Owner choice B).
- Same-Gmail users land in their old account and see their journal.

## 11. After panel

Owner settled the board on 29/11/2026 and asked that all Google frames follow it ("Google ở trên cùng" dropped). Implementation follows `SignIn.dc.html` and the row-14 boards; differences forced by the existing app (the one-colour Google icon from the app icon set, the logo component size, the system font fallback, no language menu on sign-in and sign-up as on the board) are listed in the PR and the final report. Whether Google sign-in should ask the 18+ question separately stays with the Owner.
