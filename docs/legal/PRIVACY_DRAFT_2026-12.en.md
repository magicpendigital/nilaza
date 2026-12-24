# Privacy policy: draft changes, December 2026

**Draft — not published; awaiting the lawyer.**

This file lists **proposed changes only** against [privacy.md](../../apps/web/src/content/legal/en/privacy.md) (updated 2026-11-28). The public page is **not edited** until the Owner approves publication. The Vietnamese version says the same thing: [PRIVACY_DRAFT_2026-12.vi.md](PRIVACY_DRAFT_2026-12.vi.md). This is not legal advice; every wording depends on the lawyer's answers ([question packet](LAWYER_QUESTION_PACKET.vi.md)). Square brackets mark what is not decided or waits for the Owner to fill in; curly braces {…} mark a value to be filled in at publication.

Changes take effect only when the matching feature is really switched on. The policy must not promise what the app does not yet do: each block below belongs to its own release lot and is published only after that lot has run and been verified. Every technical promise that is so far only a design (immediate unsubscribe, the access log, case-by-case opening, the append-only history, purging of usage events) carries its condition next to it: publish only after that mechanism has run and been verified; if not, state the real current situation.

---

## 1. Section "Waitlist", second paragraph (line 21): the marketing sentence

**Current text**

> Email is used for launch news and early access opportunities according to your consent. Confirmation/update delivery is a separate step; app accounts are not automatically added to marketing. Once campaigns are active, update emails will include an unsubscribe method and unsubscribe/bounce/complaint states are preserved. Raw emails and form content are not included in analytics events.

**Proposed text** (only the clause "app accounts are not automatically added to marketing" changes; the rest stays)

> Email is used for launch news and early access opportunities according to your consent. Confirmation/update delivery is a separate step. An app account is not automatically added to the promotional email list: Nilaza sends promotional email only if you answer "Yes" to the promotional email question (see the section "Promotional email for app users" below). Once campaigns are active, update emails will include an unsubscribe method, and the unsubscribe, undeliverable-email and spam-report states are preserved. Email addresses and form content are not included in analytics events.

**Reason:** keeps the meaning (no automatic signup) and adds the path to a valid signup. If the lawyer allows a default with opt-out in Vietnam, this sentence must be rewritten.

---

## 2. New section: "Promotional email for app users"

*Internal note (not published):* the "[QC]" label and the email limit: awaiting the lawyer's confirmation against the original text of Decree 91/2020.

**Current text:** none.

**Proposed text**

> When you sign up, Nilaza asks you one separate question: do you want promotional email (one-minute lessons, the weekly rhythm, product news). You must choose "Yes" or "No"; neither option is pre-selected. Choosing "No" still gives you the full Nilaza experience.
> - **Label and unsubscribe:** promotional email sent to users in Vietnam carries the label "[QC]" and a one-tap unsubscribe button. Unsubscribing applies to emails sent afterwards {immediately / within at most N working days: state the exact figure the system reaches once verified}.
> - **Changing your mind:** you can change your answer at any time in Settings. If you choose "No", Nilaza may ask once more, at a moment when you have just finished using a helpful feature; after that Nilaza will not ask again. [awaiting the lawyer, question (c)(2); if the lawyer does not accept it, the re-ask is dropped]
> - **Volume:** at most [number] promotional emails a week [Owner decides].
> - **Not promotional:** emails about your account, security and changes to the terms are still sent even if you choose "No" [classification awaiting the lawyer, question (a)].

---

## 3. New section: "In-app inbox"

**Current text:** none.

**Proposed text**

> Nilaza provides every account with an inbox inside the app: a welcome note, short readings, guides to features and gentle reminders you set. The inbox is part of the service, so it is on by default and does not need a "Yes" to the promotional email question. The inbox {does not contain offers or invitations to buy a plan / may contain notices about plans; this kind can be switched off in Settings}. You can switch off each kind in Settings. The inbox lives only in the app; its content is not additionally sent by email unless you have agreed to receive promotional email.

*Condition for publication:* choose one of the two wordings in braces before publishing; publish only after the per-kind switch has run and been verified.

---

## 4. New section: "Consent evidence we keep"

**Current text:** the "Waitlist" section only says Nilaza stores the "consent time/version" of the web form.

**Proposed text**

> Each time you answer the promotional email question, change your mind or unsubscribe, Nilaza records one history line with: your answer (Yes or No), the time, the version of the wording you saw, where you answered (for example the signup screen or Settings), and the language. History lines can only be added, there is no function to edit them; if you change your mind, Nilaza adds a new line. Purpose: to show that you agreed or withdrew, and to never send promotional email to someone who declined.
> - **How long we keep it:** [period, awaiting the lawyer and the Owner].
> - **When you delete your account:** [awaiting the lawyer: the consent history is deleted with the account, or the minimum part is kept for how long and containing what].

*Condition for publication:* write "cannot be edited" only once the blocking trigger has run and been verified; until then write only "can only be added, no edit function".

---

## 5. New section: "Usage events, without content"

**Current text:** nothing about the app's usage events. (The "Waitlist" section only says that email addresses and form content are not included in analytics events.)

**Proposed text** (publish only after the lawyer has answered question (b) and the app starts sending events)

> The app sends Nilaza very short usage events so we know which features are used and where people stop, for example "opened the Tarot screen" or "finished the first guide". Each event holds only the event name and a few short values (feature, screen, language, app version; for some events also a button, a variant, a Yes/No answer and the version of the consent wording), plus a random install ID (not your name or email; when you sign in, the server links it to your account). The account ID is not inside the event the app sends.
> - **Never in an event:** text you type (questions, journal, chat, search words), birth date, time or place, name, email, phone number, information about other people, the card you drew, numbers calculated, AI-written content, precise location, advertising ID.
> - **Used for:**
>   - Improving the app.
>   - Reminders or suggestions that fit what you have done (for example a journal reminder if you wrote on several days in a row): only if you agree, and you can switch them off in Settings [awaiting the lawyer].
>   - Neither reads your content.
> - **Consent and switching off:** [awaiting the lawyer: how consent is requested, where to switch off in Settings].
> - **How long we keep it:** [period, awaiting the lawyer and the Owner]. When you delete your account, the events linked to your account and the events with the same install ID not yet linked to an account are deleted [awaiting open question 3 of the data design; publish only after the deletion function has been extended and verified].

---

## 6. New section: "When Nilaza staff can see your data"

**Condition for publication:** publish only after the case-by-case opening mechanism and the access log have run and been verified; if not, state the real current situation.

**Current text:** the policy does not yet say what Nilaza staff can see.

**Proposed text**

> A small number of staff members are given administrator access. It has two levels:
> - **Level 1, account and usage information:** email, plan status and transactions, the features you have used, emails sent to you. Every time a profile is viewed it is recorded: who viewed it, when, and which part.
> - **Level 2, your private content** (text in the Journal, conversations, Tarot questions, birth date, time and place, and information you enter about other people): staff do **not** see this in day-to-day work. It is opened only case by case with a specific reason: you ask for help, suspected abuse (for example an abuse report or suspected payment fraud), or a legal request. For each opening a reason must be written first, access lasts only a short time, and it is logged. The access log does not contain what you wrote.
>
> Please note:
> - Safety reports only (when the safety filter steps in): staff authorised to review incidents can see the description, which may quote you; this part is deleted when you delete your account.
> - A very small number of people have technical access to the database to run the system; Nilaza {describe how this access is limited and logged, once verified}.
> - Some data (for example saved Number Map reports) is on your phone and staff cannot see it.
> - **How long we keep the access log:** [period, awaiting the lawyer and the Owner]. When you delete your account, the access log keeps only a hash of your user ID, with no email or name [awaiting the lawyer's confirmation of this description].

**Note:** this is option "A", chosen by the Owner on 29/11/2026. Journal content may fall under point c, clause 1, Article 4 of Decree 356/2025 (private life, personal secrets; per the luatvietnam.vn transcription, not checked against the Official Gazette); the access-control rules, procedures or security measures this may require are awaiting the lawyer's confirmation and, if required, are added to this block.

---

## 7. Section "Deleting your account": consequences of the changes above

Changes only if blocks 4, 5 and 6 are published; final wording awaits the lawyer.

**Current text:** the section says Nilaza removes the plan status and asks RevenueCat to delete the customer record; the page [Delete your account and data](/en/account-deletion) lists what is deleted and what is kept. That page already has an item "technical logs of AI calls"; the new items below are separate so they are not confused with it.

**Proposed text:** add to that page's "Data deleted" list, as separate items:
- app usage events (signed in) and events with the same install ID;
- the answer to the promotional email question and the consent history;
- the in-app inbox.

Keep the existing item "technical logs of AI calls" as it is. Add to "Data kept": [the minimum part of the consent history and of the access log, if the lawyer confirms it must be kept; describe exactly which part and for how long].

---

## Note on the update date

When publishing, change `updatedAt` of `privacy.md` in both languages in the same edit, and update the Data safety form on Google Play (an Owner task).

---

## 8. Section "Combined Numerology Map report": add Google as processor of the quality check (drafted 21 Dec 2026)

**Condition to publish (mandatory):** publish only when Google's AI check actually runs in the report path (lots J2/J3 of the [AI judge dossier](../proposals/AI_JUDGE_PRODUCTION_2026-12-20.vi.md)), each step approved by the Owner and verified; shadow mode already sends text, so it must also be published before or together. The policy must not describe something the app does not yet do. The Owner agreed **in principle** (21 Dec 2026) to sending report text to Google; no feature is switched on.

**Current text:** this section says the report is written by Anthropic's Claude model, or else a DeepSeek model via OpenRouter, and that your account ID is not sent to the model provider.

**Proposed:** add a bullet right after "Processing":

> - **Quality check by Google AI:** before showing you the report, Nilaza's server sends **the text of the report just written** (per chapter or whole) to Google's Decisions API (Google LLC) so an independent AI model can check whether any sentence promises something with certainty, touches sensitive topics (money, health, pregnancy, marriage, lifespan), blames fate, or is frightening. Google processes the data on Nilaza's behalf under Nilaza's paid account. The text sent is AI-written from the numbers you chose to send; it **does not** include your name, birth date, email or account ID. Nilaza does not store this text on its server after the check; the server only records technical results (flagged or not, category, time, cost). [awaiting the lawyer: whether Google may use this text to improve its products under the paid-tier terms, and where Nilaza keeps proof of those terms; write "not used for training" only after reading the current terms verbatim. This is NOT yet verified.]

Internal notes (not for publication):
- The text sent is the generated report, **not** the original inputs; because it derives from the user's numbers, Nilaza treats it as personal data even though it cannot link it to an account on Google's side.
- If the check later extends to other features (chat, Tarot, journal) the text will be far more sensitive: the relevant section must be changed and approved separately, not automatically.
- Shadow vs real mode is the Owner's decision at lot J1; the wording above is right for both.
- The English wording has not been checked word by word against the lawyer questions; re-check on publication.

---

## 9. New section: "Oracle conversations: where they are kept and when they are deleted" (drafted 25 Dec 2026)

**Condition to publish (mandatory):** publish before, or together with, the app version that has "Chat history", because that version deletes user data on its own. The points in square brackets must be checked first.

**Current text:** the section "Information you choose to provide" only says in general that local storage or syncing depends on the version; nothing is said about deletion dates.

**Proposed text**

> **Where it is kept.** Your Oracle chat history is kept on this device. Nilaza does not sync that history to your account and keeps no server copy to restore it from. Signing out does not delete it. "Export data on this device" includes it.
>
> **What is sent to get a reply.** Each time you send a message, the app sends Nilaza's server that message, up to the 8 most recent messages of the open conversation (each cut at 1,500 characters), and the nickname, goals and tone in your profile. The server asks an AI model, run by a provider that processes data on Nilaza's behalf, to write the reply. Nilaza's server does not store the text of Oracle conversations [publish only after checking that the AI tracing setting in use keeps no text]. The server records technical information linked to your account (time, language, request type, outcome) and, when the safety filter steps in, the type of warning, without your words. If you move from Oracle to a guide or the Council, what you send there is stored like any other conversation. AI providers may keep what you send for a time; deleting in the app does not delete that.
>
> **How long AI providers keep it.** According to their own documents (read on 25 December 2026):
> - **Anthropic** (main model): deletes what is sent and the replies within 30 days. If Anthropic's safety systems flag a conversation as breaking its usage policy, the content is kept for up to 2 years and the classification scores for up to 7 years; the law may also require longer. Not used to train models by default.
> - **OpenRouter** (fallback when the main model cannot answer, which passes the request to a host running a DeepSeek model): Nilaza requires hosts that run in zero data retention mode and collect no data. According to OpenRouter that mode still has exceptions: temporary in-memory caching, some hosts may keep content to detect abuse, and content suspected of being unlawful may be kept for review.
> - [keep only if enabled for Oracle] **Google (Gemini)**, paid tier: keeps it for 55 days to detect violations; not used to improve Google products.
> - [keep only if enabled for Oracle] **OpenAI:** keeps abuse monitoring logs for up to 30 days; not used to train models by default.
>
> **How many and for how long.**
> - Each Oracle conversation keeps only the 40 most recent messages.
> - History keeps 20 conversations, counting the open one. These are not deleted by age.
> - Beyond 20, the conversation whose last message from you is oldest moves to "Archived".
> - An archived conversation is due for deletion on the latest of three dates: 90 days after your last message; 90 days after you press "Keep for 90 days from today"; 14 days after it moved to "Archived".
> - From its due date, it is deleted when you open the app and cannot be recovered. If you do not open the app, it stays on the device.
> - Writing again in an archived conversation brings it back to History. Reading alone does not change the date.
>
> **Deleting it yourself.** You can delete one conversation (the open one too) or "Delete earlier chats". "Clear chats" in your profile also deletes Oracle history. "Delete data on this device" and deleting your account also delete the history on the phone you are using. What you saved to your Journal stays in your Journal.
>
> These dates apply to Oracle only. On the server, Nilaza does not currently delete conversations with guides or the Council automatically.

Internal notes (not for publication):
- **Google Play Data safety: this deletion rule changes no answer.** Sent messages are already declared as "Other in-app messages" ([27 Nov receipt](../release/PLAY_CONSOLE_SETUP_2026-11-27.vi.md)). History that stays on the device needs no declaration: Google says data "only processed locally on the user's device and not sent off device does not need to be disclosed" ([help page](https://support.google.com/googleplay/android-developer/answer/10787469), read 25 Dec 2026; the page was cut off, so that the form asks no retention period is not fully confirmed).
- **Retention sources** (read 25 Dec 2026 with a web reading tool; check verbatim before publishing): [Anthropic retention](https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data) (updated 1 Jul 2026) and [training](https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training); `claude-sonnet-5-5` is not on the list of models with their own retention rule ([API docs](https://platform.claude.com/docs/en/manage-claude/api-and-data-retention)); [OpenRouter privacy](https://openrouter.ai/privacy) and [zero data retention](https://openrouter.ai/docs/guides/features/zdr); [OpenAI](https://developers.openai.com/api/docs/guides/your-data); [Gemini terms](https://ai.google.dev/gemini-api/terms) and [abuse monitoring](https://ai.google.dev/gemini-api/docs/usage-policies).
- **Check before publishing: which provider Oracle actually uses.** The list follows the code default; the Admin configuration decides and was not read. The [Owner queue](../OWNER_QUEUE.md) (noted 22 Dec) says the Sonnet route is still a draft and Anthropic's data level is "personal" (M1, M2): if unchanged, Oracle may be going through the fallback rather than Anthropic.
- **Gemini:** enable only with billing on. On the free tier Google uses content to improve its products and people may read it.
- **DeepSeek called directly** (not through OpenRouter): do not enable for Oracle without changing this section. [DeepSeek's policy](https://cdn.deepseek.com/policies/en-US/deepseek-privacy-policy.html) gives no fixed period, stores data in China and allows user input to train models; it does not speak about the API specifically.
- **OpenRouter:** no fixed period is stated for its own logs. Suggested Owner check: content logging off and "ZDR only", which drops hosts that keep content for abuse detection (a setting, Owner action).
- **Not verified:** the AI tracing setting in use on the server; Android device-to-device transfer (the app turns `allowBackup` off); deletion on the due date on a real phone.
