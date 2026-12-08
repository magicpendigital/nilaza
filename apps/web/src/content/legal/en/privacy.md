---
title: "Privacy"
description: "We only promise data controls verified in the version you are using."
locale: en
slug: privacy
updatedAt: 2026-12-09
---

## Information you choose to provide

Depending on the feature, data may include profile details, birth profile, questions, conversations, readings, saved insights, and journal entries. Local or synced storage depends on the version and is shown in the app.

## Sensitive data

Do not enter information you do not want processed. Nilaza does not request AI-provider API keys in the mobile app.

## Waitlist

When the form is ready and you actively consent, Nilaza stores your email, language, interest, campaign information in UTM parameters and the consent time/version to record a prelaunch signup request. Data is processed through the Supabase backend; the browser cannot read the email list. Only a successful recorded response confirms the request was saved; a connection-unavailable notice does not collect email.

Email is used for launch news and early access opportunities according to your consent. Confirmation/update delivery is a separate step; app accounts are not automatically added to marketing. Once campaigns are active, update emails will include an unsubscribe method and unsubscribe/bounce/complaint states are preserved. Raw emails and form content are not included in analytics events.

To block automated mass submissions, the server counts form submissions from each network address (at most 10 per hour). Nilaza does not store the original network address, only a one-way hash together with the submission count; records older than one day are deleted at the next count.

To remove your email from the waitlist, email [magicpendigital@gmail.com](mailto:magicpendigital@gmail.com) from the address you signed up with, subject "Leave the Nilaza waitlist".

## Numerology private message (when the feature is switched on)

This section applies only once Nilaza switches on the "Private message" feature for Premium accounts. Until then, the app sends nothing for this feature.

- **You choose to send:** the app sends only after you tap "Send" in the explanation box.
- **Data sent:** the Numerology numbers computed on your phone (for example your life path, personal year and month), the codes of the content blocks and the language. Your name, birth date, birth year and age are **not** sent.
- **Processing:** Nilaza's server joins the text of prepared content blocks and asks an AI model (through the provider OpenRouter) to write one short message. Your account ID is not sent to the model provider.
- **Storage:** Nilaza does **not** store the message, the numbers or the block codes. The server records only the day's attempts and technical details (time, language, number of blocks, model used) to keep the limit of one message a day and to monitor service quality.

## Number Map full report (when the feature is switched on)

This section applies only once Nilaza switches on the "Full report" feature for Premium accounts. Until then, the app sends nothing for this feature. Part 1 of the report is put together on your phone and is not sent anywhere.

- **You choose to send:** the app sends only after you tap "Send" in the explanation box.
- **Data sent:** the Numerology numbers computed on your phone, the digits present in your birth chart (not how often they repeat), the full or empty lines, the codes of the content blocks and the language. Your name, birth date, birth year and age are **not** sent.
- **Processing:** Nilaza's server joins the text of prepared content blocks and asks an AI model to write the report: first a Claude model from the provider Anthropic; if that fails, a DeepSeek model through the provider OpenRouter. These providers process the data on behalf of Nilaza. Your account ID is not sent to the model provider.
- **Storage:** the report is **saved on your phone**, is included in "Export data" and can be deleted under "Saved reports". Nilaza does **not** store the report text, the numbers or the block codes on its servers; the server records only the day's attempts and technical details (time, language, number of parts, number of blocks, model used) to keep the daily report limit and to monitor service quality.

## Guide suggestions in chat (from the app version that has this feature)

This section applies only to app versions that show the "A suggestion from Nilaza" line in a chat with a Guide. Older app versions send nothing for this feature. Council suggestions are not switched on yet; this section will be updated before they are.

- **You are in control:** the first time, the app shows an explanation and waits for your answer before reading any message for this purpose. The switch is under **Me → Guide and Council suggestions** (on by default). When you turn it off, the app sends no suggestion request and Nilaza does not read your messages for this purpose.
- **Data read:** your newest message and at most two earlier messages of yours (at most 3 messages, each cut at 1,200 characters), plus the list of codes of the Guides you can open at that moment.
- **Processing:** Nilaza's server asks an AI model (a provider that processes data on Nilaza's behalf, using the default provider and model of chat with Guides) to score how well the story fits each Guide. The model returns only scores and one topic code from a fixed list; every word you read in a suggestion is written in advance by the app. The AI is also used to notice when what you share seems heavy or private; in that case Nilaza makes no suggestion and stays quiet for 24 hours. This is not an assessment or diagnosis of your mental health. A message with crisis signals is still answered with the 115 support card as usual and is never replaced by a suggestion.
- **Stored on the server:** Nilaza does **not** store the text of the messages read for this purpose or any summary. (Your chat messages are still saved like any other conversation, separately from this feature.) The server records one technical event linked to your account: whether a suggestion was made and why (including the reason "what you shared seems heavy or private"), the topic code, a private-topic flag, the code of the suggested Guide, processing time, the model used and its confidence. The topic code is recorded even when Nilaza decides not to show a suggestion (for example health, loss or being controlled). For the carried-over summary the server records only the reason, processing time and summary length, not the text; there is also a counter of the day's attempts. The technical log of each AI call (time, model, text length; none of your words) is kept for about 30 days. All of this is deleted when you delete your account.
- **Bringing context to a new chat:** when you tap "Open a new chat", the box "Bring your last message and a summary of the previous conversation" is ticked by default. As soon as the new room opens (if you sent at least 2 messages in the old chat), Nilaza asks AI to read up to the last 8 turns of the current conversation (yours and the Guide's, each cut at 600 characters) to write a summary of at most 600 characters. This request runs even if you untick the box afterwards; if you untick it, the result is discarded and nothing is sent to the new Guide. If the summary cannot be made or cannot be used, the app sends up to the last 3 messages of the conversation instead (labelled by who spoke; lines with crisis signals are dropped). What is sent travels with the messages you send to the new Guide in that chat (until you start another chat), and you can tap "View" to read exactly that. Nilaza does not store the summary as a separate item; the message you send is saved like any other message.
- **On your phone:** the app remembers only codes and times: the switch, whether you saw the notice, when a suggestion last appeared, the times you chose "Stay here" (with the Guide code and topic code) and the rest period between suggestions, plus an event log on the device that records outcome codes (for example whether a suggestion was shown, and a coded reason; it is not sent to the server). It stores no message text and no label about you. This data is lost when you uninstall the app or clear its data.

## Buying Premium

- **Payment:** handled by Google Play. Nilaza never receives or stores your card number or payment details.
- **Subscription-management provider:** Nilaza uses **RevenueCat** (RevenueCat, Inc.) to confirm purchases with Google Play and track the plan's status. When you buy or restore, the app sends RevenueCat your Nilaza user ID (a random identifier, not your email or name). RevenueCat receives from Google Play and stores the purchase history for that ID: the plan bought, purchase time, period, renewal or cancellation status, plus the technical details a purchase needs to work. RevenueCat processes this data on Nilaza's behalf.
- **On Nilaza's servers:** we store your account's plan status (whether Premium is active, its status, period end date, product ID, and test or live store environment) to unlock Premium features. We do not store the price, your email, or payment details in this record.
- **Encryption in transit:** data between the app, Google Play, RevenueCat, and Nilaza's servers travels over HTTPS.

## Deleting your account

When you delete your account, Nilaza removes the plan status from its servers and asks RevenueCat to delete the customer record and purchase history linked to your user ID. Google Play keeps its own transaction records under Google's policies, and **the subscription is not cancelled automatically**: cancel it in Google Play.

How to delete your account and what is deleted: see [Delete your account and data](/en/account-deletion).
