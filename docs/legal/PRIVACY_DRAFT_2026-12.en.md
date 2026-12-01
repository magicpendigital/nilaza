# Privacy policy: draft changes, December 2026

**Draft — not published; awaiting the lawyer.**

This file lists **proposed changes only** against [privacy.md](../../apps/web/src/content/legal/en/privacy.md) (updated 2026-11-28). The public page is **not edited** until the Owner approves publication. The Vietnamese version says the same thing: [PRIVACY_DRAFT_2026-12.vi.md](PRIVACY_DRAFT_2026-12.vi.md). This is not legal advice; every wording depends on the lawyer's answers ([question packet](LAWYER_QUESTION_PACKET.vi.md)). Square brackets mark what is not decided.

Changes take effect only when the matching feature is really switched on. The policy must not promise what the app does not yet do: each block below belongs to its own release lot and is published only after that lot has run.

---

## 1. Section "Waitlist", second paragraph (line 21): the marketing sentence

**Current text**

> Email is used for launch news and early access opportunities according to your consent. Confirmation/update delivery is a separate step; app accounts are not automatically added to marketing. Once campaigns are active, update emails will include an unsubscribe method and unsubscribe/bounce/complaint states are preserved. Raw emails and form content are not included in analytics events.

**Proposed text** (only the clause "app accounts are not automatically added to marketing" changes; the rest stays)

> Email is used for launch news and early access opportunities according to your consent. Confirmation/update delivery is a separate step. App accounts are not automatically added to promotional email: Nilaza sends it only if you answer "Yes" to the promotional email question (see the section "Promotional email for app users" below). Once campaigns are active, update emails will include an unsubscribe method, and unsubscribe, undeliverable and spam-report states are preserved. Email addresses and form content are not included in analytics events.

**Reason:** keeps the meaning (no automatic signup) and adds the path to a valid signup. If the lawyer allows a default with opt-out in Vietnam, this sentence must be rewritten.

---

## 2. New section: "Promotional email for app users"

**Current text:** none.

**Proposed text**

> When you sign up, Nilaza asks you one separate question: do you want promotional email (one-minute lessons, the weekly rhythm, product news). You must choose "Yes" or "No"; neither option is pre-selected. Choosing "No" still gives you the full Nilaza experience.
> - **Label and unsubscribe:** promotional email sent to users in Vietnam carries the label [QC] and a one-tap unsubscribe button. Unsubscribing takes effect immediately.
> - **Changing your mind:** you can change your answer at any time in Settings. Nilaza may ask once more at a moment when the app has just given you something of value; if you chose "No", Nilaza does not ask a third time.
> - **Volume:** at most [number] promotional emails a week [Owner decides].
> - **Not promotional:** emails about your account, security, payment receipts and changes to the terms are still sent even if you choose "No".

---

## 3. New section: "In-app inbox"

**Current text:** none.

**Proposed text**

> Nilaza gives every account an inbox inside the app: a welcome note, short readings, guides to features and gentle reminders you set. The inbox is part of the service, so it is on by default and does not need a "Yes" to the promotional email question. You can switch off each kind in Settings. The inbox lives only in the app; its content is not sent out by email unless you have agreed to receive email.

---

## 4. New section: "Consent evidence we keep"

**Current text:** the "Waitlist" section only says Nilaza stores the "consent time/version" of the web form.

**Proposed text**

> Each time you answer the promotional email question, change your mind or unsubscribe, Nilaza records one history line with: your answer (Yes or No), the time, the version of the wording you saw, where you answered (for example the signup screen or Settings), and the language. A history line cannot be edited; if you change your mind, Nilaza adds a new line. Purpose: to show that you agreed or withdrew, and to never email someone who declined.
> - **How long we keep it:** [period, awaiting the lawyer and the Owner].
> - **When you delete your account:** [awaiting the lawyer: the consent history is deleted with the account, or the minimum part is kept for how long and containing what].

---

## 5. New section: "Usage events, without content"

**Current text:** nothing about the app's usage events. (The "Waitlist" section only says that email addresses and form content are not included in analytics events.)

**Proposed text** (publish only after the lawyer has answered question (b) and the app starts sending events)

> The app sends Nilaza very short usage events so we know which features are used and where people stop, for example "opened the Tarot screen" or "finished the first guide". Each event holds only the event name and a few short values (feature code, screen code, language, app version), plus an anonymous install ID. When you are signed in, the server links the event to your account; the account ID is not inside the event the app sends.
> - **Never in an event:** text you type (questions, journal, chat, search words), birth date, time or place, name, email, phone number, information about other people, the card you drew, numbers calculated, AI-written content, precise location, advertising ID.
> - **Used for:** improving the app, and sending reminders or suggestions that fit what you have done (for example a journal reminder if you wrote on several days), not for reading your content.
> - **Consent and switching off:** [awaiting the lawyer: how consent is requested, where to switch off in Settings].
> - **How long we keep it:** [period, awaiting the lawyer and the Owner]. When you delete your account, the events linked to it are deleted.

---

## 6. New section: "When Nilaza staff can see your data"

**Current text:** the policy does not yet say what Nilaza staff can see.

**Proposed text**

> A small number of staff members are given administrator access. It has two levels:
> - **Account and usage information:** email, plan status and transactions, the features you have used, emails sent to you. Every time a profile is viewed it is recorded: who viewed it, when, and which part.
> - **Your private content** (text in the Journal, conversations, Tarot questions, birth date, time and place, and information you enter about other people): staff do **not** see this in day-to-day work. It is opened only case by case with a specific reason: you ask for help, suspected abuse, or a legal request. For each opening a reason must be written first, access lasts only a short time, and it is logged. The access log does not contain what you wrote.
> - Some data (for example saved Number Map reports) is on your phone and staff cannot see it.
> - **How long we keep the access log:** [period, awaiting the lawyer and the Owner]. When you delete your account, the log keeps only a one-way hash that does not reveal who you are.

**Note:** this is option "A", chosen by the Owner on 29/11/2026. If the lawyer requires extra access rules, procedures or security measures for sensitive data (Decree 356/2025, Article 4), they are added to this block.

---

## 7. Section "Deleting your account": consequences of the changes above

Changes only if blocks 4, 5 and 6 are published; final wording awaits the lawyer.

**Current text:** the section says Nilaza removes the plan status and asks RevenueCat to delete the customer record; the page [Delete your account and data](/en/account-deletion) lists what is deleted and what is kept.

**Proposed text:** add to that page's "Data deleted" list: the answer to the promotional email question and the in-app inbox, and usage events linked to the account; add to "Data kept": [the minimum part of the consent history and of the access log, if the lawyer confirms it must be kept; describe exactly which part and for how long].

---

## Note on the update date

When publishing, change `updatedAt` of `privacy.md` in both languages in the same edit, and update the Data safety form on Google Play (an Owner task).
