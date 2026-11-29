# Customer review: google-sign-in-2026-11-29 - Đăng nhập Google trên Android

- Phase: pre-design
- Date: 2026-11-29
- Orchestrator: Claude Code (Opus 5.5), side session started by the coordinator session
- Feature plan: docs/feature-plans/google-sign-in-2026-11-29.json
- Material: https://claude.ai/artifact/UyhXpoqEUT3RMFJzgPUJ8y#page-google-signin-2026-11-29 (panel-only page: boards Main, States, Notes; two layouts A and B, Google-unavailable, busy, network error, cancel, font 150%, home after sign-in). Registry entry `google-signin-panel-2026-11-29`, status superseded.
- Design actually used: the approved board `SignIn.dc.html` on page `thiet-ke-lai` of the same canvas (Owner decision 29/11, see "Decisions for the Owner").
- Evidence channel: prototype (code_audit, web_export, native_device: unverified)
- Personas run (each Sonnet 5.5, effort high):
  - gen_z_discovery_customer_qa_agent;
  - emotional_reflection_customer_qa_agent;
  - wisdom_mentor_customer_qa_agent;
  - premium_buyer_customer_qa_agent.
- Persona skipped: social_sharer_customer_qa_agent. Sign-in and sign-up have no share moment, and this task changes no share surface.
- **Status of all findings: synthetic hypothesis, not validated with real users.**

## Scenarios

- **S1** (all): "Bạn đã có tài khoản Nilaza bằng email từ tháng trước. Hôm nay đổi điện thoại Android, mở Nilaza, muốn vào lại nhanh nhất."
  - Done when: the persona knows which button to press and trusts that the old journal will be there.
- **S2** (all): "Bạn mới rút lá Tarot hôm nay khi chưa đăng nhập, giờ muốn tạo tài khoản để giữ lại."
  - Done when: the persona knows whether the reading is kept.
- **S3** (all): the Google picker is cancelled, the network is off, or the phone has no Google Play services.

## Persona summaries

### gen_z_discovery_customer_qa_agent

- **First 5 seconds:** Google on top (layout A) is what other apps do; fastest path.
- **Where I would drop off:** Play-unavailable state that still shows an active-looking button with a technical message.
- **Never discovered:** that Google opens the same account when the Gmail matches.
- **Would pay or refuse:** not reached.
- **Tone:** "Bản build chưa có Google" reads technical.
- **Top 3 changes:** one line under the Google button about the existing account; hide or dim the button when Google cannot work; plain-language errors.

### emotional_reflection_customer_qa_agent

- **First 5 seconds:** calm and dark; layout A with a reassurance line.
- **Where I would drop off:** the network-error state with a red border and "!", which feels alarming.
- **Never discovered:** whether the reading drawn as a guest is saved or only "kept".
- **Would pay or refuse:** not reached.
- **Tone:** wants the error to say that typed text is kept; home after sign-in should not show the private question or the full Gmail.
- **Top 3 changes:** gentle error style; one clear message on the guest reading; privacy on home.

### wisdom_mentor_customer_qa_agent

- **First 5 seconds:** prefers layout B (email form first, Google below) for a returning email user.
- **Where I would drop off:** an account created with Google on a phone without Google: no password, dead end.
- **Never discovered:** how to set a password later.
- **Would pay or refuse:** not reached.
- **Tone:** "nhé" slightly cutesy; "Hồ sơ" vs "tài khoản" inconsistent.
- **Top 3 changes:** say how to set a password ("Quên mật khẩu?" via email); prove the right account after sign-in ("Đã khôi phục: 14 mục nhật ký"); consistent words.

### premium_buyer_customer_qa_agent

- **First 5 seconds:** prefers layout B; fears a mis-tap on Google creates a second, empty account without Premium.
- **Where I would drop off:** a different Gmail opening an empty account with no explanation.
- **Never discovered:** whether Premium follows the email account or the Google account.
- **Would pay or refuse:** would refuse to keep paying if Premium seemed lost after switching sign-in method (hypothesis).
- **Tone:** broken diacritics in serif headings in the screenshots (local render artefact without fonts).
- **Top 3 changes:** a designed "different email" case; say Premium stays with the account; check diacritics on the canvas.

## Merged findings

| ID | Severity | Status | Raised by | Screen or state | Finding | Change requested |
|---|---|---|---|---|---|---|
| F1 | P1 | observed_on_prototype | all four | Sign-in, before tapping Google | Nothing says Google opens the existing account when the email matches, or what happens with a different Gmail | One line under the Google button; a designed different-email case; prove the account after sign-in |
| F2 | P1 | observed_on_prototype | all four | Sign-up and home after sign-in | The guest reading is described as both "kept" and "Xem và lưu" | One clear message |
| F3 | P1 | hypothesis | wisdom (P1), premium (P2) | Account created with Google, phone without Google | No password; dead end | "Quên mật khẩu?" to set a password via email; say so |
| F4 | P2 | observed_on_prototype | all four | Sign-in | The data line ("chỉ nhận tên, email, ảnh đại diện") appears on sign-up only | Add it to sign-in |
| F5 | P2 | observed_on_prototype | all four | Sign-up vs sign-in | 18+ handled by a checkbox on email, a small footer on Google | One rule for both paths |
| F6 | P2 | observed_on_prototype | gen_z, premium, wisdom | Google unavailable | Button still looks active; message technical | Hide or dim; plain words |
| F7 | P2 | hypothesis | three of four | Picker cancelled, long spinner | Not shown | Cancel returns quietly; timeout message |
| F8 | P2 | observed_on_prototype | three of four | Font 150% | Small links; legal line not visible | Check large text |
| F9 | P2 | observed_on_prototype | gen_z, wisdom, emotional | Network error | Speaks only of Google; alarming style | Neutral wording; say typed text is kept |
| F10 | P2 | observed_on_prototype | emotional | Home after sign-in | Shows the private question and full Gmail | Hide both |
| F11 | P2 | observed_on_prototype | premium, gen_z (P3), wisdom | Headings, logo | Broken diacritics and logo | Local render artefact; confirm on the canvas |
| F12 | P3 | observed_on_prototype | all | Copy | "Hồ sơ" vs "tài khoản", "nhé", technical labels | Consistent plain wording |

## Debate

- Not run as a round. Before the designer round, the Owner settled the layout on 29/11/2026: sign-in follows the approved board `SignIn.dc.html` on page `thiet-ke-lai`, with "Tiếp tục với Google" below the email form and shown only when Google sign-in works. The A/B split (gen_z and emotional for A, wisdom and premium for B) is closed in favour of B. Dissent from gen_z and emotional is recorded.
- The Owner also said not to add frames or layouts outside the canvas. Findings that would add text or states not on the board are therefore listed as proposals for the Owner, not built.

| ID | Outcome under the approved board |
|---|---|
| F1 | Not built: no line under the button on the board. Same verified email is merged into the existing account by Supabase (documented behaviour; not tested on the Singapore project). Different Gmail opens a new, empty account. Proposal 1 for the Owner. |
| F2 | Resolved by the code, not the board: the panel prototype wrongly showed a private question on home. In the app, the guest draw is a daily card without a question; after any sign-in, home shows the existing GuestCarryCard and opening it saves the draw to the account. No copy change. To verify on the build. |
| F3 | The board has "Quên mật khẩu?". Setting a first password by email reset on a Google-only account is documented by Supabase but not tested on the Singapore project; it is step 8 of the Owner test list. Proposal 2 (a line saying so) for the Owner. |
| F4 | Not built: no data line on the board. Proposal 3. The privacy page gets a sign-in section instead (proposal in `docs/release/GOOGLE_SIGN_IN_PRIVACY_REVIEW_2026-11-29.vi.md`). |
| F5 | Sign-in: the board's footer "Tiếp tục nghĩa là bạn từ 18 tuổi…" is the consent; `adult_confirmed_at` is stored on first Google sign-in. Sign-up: the Google button sits under the existing 18+ checkbox and needs it ticked, using the existing error text. |
| F6 | Built as on the board: the button is hidden when Google cannot work (not Android, no client ID, no native module). If Play services are missing at tap time, the existing error text spot shows a plain message. |
| F7 | Cancel returns to the screen with no error. The busy label uses the existing button busy pattern. |
| F8 | Uses the existing auth styles that already scale with system font; not verified at 150% on a device. |
| F9 | Errors use the existing error text spot; typed email is kept. Wording: plain, mentions the connection, not Google internals. |
| F10 | Not applicable: home shows neither the question nor the Gmail (see F2). |
| F11 | Artefact of local screenshots; the canvas board renders correctly. |
| F12 | Copy follows the board exactly. |

## Decisions for the Owner

- Owner decision 29/11/2026 (relayed by the coordinator session): "thiết kế chính vẫn phải nằm trên trang Thiêt kế lại Tarot & Astrology, Tất cả nội dung trên Tarot - L1 và Đăng nhập Google phải đồng bộ và theo khung đã chốt trên Thiết kế lại Tarot & Astrology."
- Proposals still open (each would add text not on the approved board, so none is built):
  1. One line under "Tiếp tục với Google": "Dùng đúng Gmail của tài khoản cũ để vào lại nhật ký của bạn." (F1)
  2. A line after a first Google sign-in, or on the account screen: "Muốn đăng nhập bằng email? Đặt mật khẩu qua Quên mật khẩu." (F3)
  3. A data line near the Google button: "Nilaza chỉ nhận tên, email và ảnh đại diện; không đăng gì lên Google." (F4)
- Rejected P0/P1: none rejected. F1 and F3 are deferred to the Owner as proposals 1 and 2; F2 was based on a wrong prototype home.
- Still hypotheses to test on the build or with real users: account merge by email on the Singapore project; password set by reset on a Google-only account; cancel and timeout behaviour; font 150%; TalkBack order.

## Feature plan fields

customerReview: {personas: ["gen_z_discovery_customer_qa_agent", "emotional_reflection_customer_qa_agent", "wisdom_mentor_customer_qa_agent", "premium_buyer_customer_qa_agent"], recordPath: "docs/customer-reviews/google-sign-in-2026-11-29.md", purchasePsychology: "No paywall or price change. Premium follows the Supabase account, so the same verified Gmail keeps Premium; a different Gmail is a new account without Premium (proposal 1 would say so). No pressure copy on sign-in.", shareMotivation: "None: sign-in has no share moment; social_sharer skipped."}
