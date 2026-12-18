---
title: "Privacy"
description: "We only promise data controls verified in the version you are using."
locale: en
slug: privacy
updatedAt: 2026-12-18
---

Nilaza is for people aged 18 and over. This page says what Nilaza collects, who it sends it to, where it is kept and how you delete it. What Nilaza has not been able to confirm is listed in its own section, "What Nilaza has not confirmed", not hidden in the other sections.

## Summary

- You create an account with an email or a Google account. Your profile, Journal, conversations and readings are kept on your phone and, when you sign in, on Nilaza's server.
- Many features use AI (chat with Guides, Oracle, Council, Tarot, Astrology, Numerology, the daily message). When you use one, that feature's content goes through Nilaza's server to a third-party AI provider abroad. The section "AI in Nilaza" says what each feature sends.
- The AI features do not receive the birth date, time or place you entered. Some receive star positions or numbers already calculated from them (see "Birth date, time and place").
- Nilaza has not been able to confirm a few things, for example how long AI providers keep data and who on the Nilaza team can open your content. See "What Nilaza has not confirmed".
- You can delete your account and the data on the server: see "Deleting your account".

## Account and sign-in

You can create an account with an email and password or, on Android, with your Google account. Sign-in is handled by the service Supabase on Nilaza's behalf.

- **Email sign-in:** Nilaza stores your email, the name you enter and when you confirmed you are 18 or older. Passwords are handled by Supabase; Nilaza's own code does not store or read your password.
- **Google sign-in:** Google shares with Nilaza only the name, email and profile picture link of the Google account you pick, plus an identifier for that account. Nilaza keeps only the picture link and does not download the picture. Nilaza does not post to Google and does not access your Gmail, Drive, contacts or other Google data. If your Google email matches a confirmed Nilaza account, both sign-in methods use the same account.
- **Emails sent to you at sign-in:** confirmation and password-reset emails are sent through the email service Resend, on Nilaza's behalf. Resend receives your email address and the content of those emails.
- An account created with Google has no Nilaza password. You can set one through "Forgot password?" to sign in with email.
- You can remove Nilaza's access in your Google account settings at any time. This does not delete your Nilaza account; to delete it, see "Deleting your account".

## Information you provide and where it is kept

Depending on the feature, data may include your nickname, the goals and conversation tone you choose, your birth profile, questions, conversations, spreads, saved readings and Journal entries. Where each kind is kept:

- **Profile (nickname, goals, conversation tone) and birth profile:** kept on your phone and synced to Nilaza's server when you sign in.
- **Journal:** kept on your phone; when you are signed in and online, it is also synced to the server.
- **Chats with Guides and the Council:** kept on the server as plain text, not encrypted separately for each user; your phone also keeps a copy.
- **Chats with the Oracle:** kept only on this phone (messages are still sent to the AI to get a reply).
- **AI Tarot and Astrology readings:** kept on the server. For Tarot this includes the question you typed, the cards and the interpretation; for Astrology, the reading that was created.
- **Saved Number Map reports:** only on this phone.
- **Technical events on the server:** when you use an AI feature, the server records the time, the feature name, language, the model used and the day's attempts, to enforce usage limits and monitor quality. For the daily message this event also records the goals and conversation tone you chose.
- **Safety events:** when the safety filter steps in, Nilaza records the kind of incident, its handling status and a description that may quote you. The description is removed when you delete your account.

Nilaza's server uses Supabase, located in Singapore. Data between the app and the server travels over HTTPS. On your phone you can export or delete data under **Me → Privacy & data → Export or delete data on this device**.

## Sensitive data

Do not enter information you do not want processed. Nilaza does not request AI-provider API keys in the mobile app. Journal entries, questions and conversations can contain very private things; think before sending them to an AI feature.

## Birth date, time and place

The birth date, time and place you enter are used to calculate your chart and Numerology numbers on your phone.

- **Storage:** kept on your phone; when you sign in, your birth profile (date, time if you know it, place, time zone and the version of the wording you agreed to) is also synced to Nilaza's server.
- **Zodiac message on the home screen:** when the app can reach the server, it sends one function on Nilaza's server your birth date, time, place and time zone, your nickname, goals and conversation tone, plus up to your 5 newest Journal entries (title, type, mood label and time; not the text of the entry). This function only works out the Sun sign from the birth date and **does not call an AI model**. In the database the server records only the date, the sign, how complete the profile is and the number of Journal entries; it does not record the titles or the birth place.
- **With AI:** no AI feature receives your birth date, time or place as entered, nor latitude, longitude or time zone. Only AI Astrology ("Deep reading") and asking a follow-up from an Astrology reading receive positions already calculated (for example the signs of the planets, houses and aspects), and AI Numerology receives the numbers already calculated. Because these positions and numbers are calculated from your birth date, time and place, they can hint at part of that information.

## AI in Nilaza

AI features run only when you use them. Your phone does not call an AI provider directly: the request goes to Nilaza's server, which prepares the content and sends it to the AI provider; your account ID and email are not sent along. What each feature sends:

- **Chat with Guides and the Oracle:** your message and the last few turns of that conversation; the nickname, goals and conversation tone you chose in your profile; the current date and time in Vietnam. If you tap to ask a follow-up from something in the app, such as a Tarot or Astrology reading, today's message or a quote, it also sends the question you asked then, the cards or main placements and the summary of that content. It does not send your birth date, time, place or Journal content.
- **Council:** your question, the latest turns of the Council session, and your goals and conversation tone (not your nickname).
- **Tarot:** the AI steps (reading, note, reading-style suggestion) send your question and the cards you drew.
- **AI Astrology:** the positions already calculated and the question you typed (if any). The question is used only for that request and is not stored with the reading.
- **AI Number Map (Private message, Full report):** the numbers already calculated; see the two sections below.
- **Today's message:** your nickname, goals, conversation tone and the mood label of your newest Journal entry from the last 24 hours (the label only, never the title or what you wrote).
- **Guide and Council suggestions:** see the section below.

**AI providers.** Nilaza uses several providers, currently DeepSeek, Xiaomi, Anthropic, Google (Gemini) and OpenAI; some requests go through OpenRouter, an intermediary service. When one provider has an error, Nilaza may switch to another. This list may change with Nilaza's configuration. The providers process content under their own terms.

**Do they keep your content?** When sending chat messages through OpenRouter, Nilaza asks to use only providers whose policy is not to store or collect data. What each provider actually keeps, and for how long, depends on its own terms, and Nilaza has not confirmed this for each provider or for direct connections.

The same provider list and the same unconfirmed points above apply to the Council, Tarot, Astrology and other readings. The Notebook is not open yet; Nilaza will say so clearly before it opens.

## Transfer of data abroad

Your data is processed abroad:

- Nilaza's server (Supabase) is located in Singapore;
- the AI providers named above are based and run servers abroad; Nilaza has not confirmed each place where they process data;
- RevenueCat (subscription management), Resend (sign-in emails), Expo (push notifications) and Google (sign-in and Google Play) are also parties abroad.

If you do not want your content processed this way, do not use that AI feature.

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

- **You are in control:** the first time, the app shows an explanation and waits for your answer before reading any message for this purpose. The switch is under **Me → Personalisation → Guide and Council suggestions** (on by default). When you turn it off, the app sends no suggestion request and Nilaza does not read your messages for this purpose.
- **Data read:** your newest message and at most two earlier messages of yours (at most 3 messages, each cut at 1,200 characters), plus the list of codes of the Guides you can open at that moment.
- **Processing:** Nilaza's server asks an AI model (a provider that processes data on Nilaza's behalf, using the default provider and model of chat with Guides) to score how well the story fits each Guide. The model returns only scores and one topic code from a fixed list; every word you read in a suggestion is written in advance by the app. The AI is also used to notice when what you share seems heavy or private; in that case Nilaza makes no suggestion and stays quiet for 24 hours. This is not an assessment or diagnosis of your mental health. A message with crisis signals is still answered with the 115 support card as usual and is never replaced by a suggestion.
- **Stored on the server:** Nilaza does **not** store the text of the messages read for this purpose or any summary. (Your chat messages are still saved like any other conversation, separately from this feature.) The server records one technical event linked to your account: whether a suggestion was made and why (including the reason "what you shared seems heavy or private"), the topic code, a private-topic flag, the code of the suggested Guide, processing time, the model used and its confidence. The topic code is recorded even when Nilaza decides not to show a suggestion (for example health, loss or being controlled). For the carried-over summary the server records only the reason, processing time and summary length, not the text; there is also a counter of the day's attempts. The technical log of each AI call (time, model, text length; none of your words) is kept for about 30 days. All of this is deleted when you delete your account.
- **Bringing context to a new chat:** when you tap "Open a new chat", the box "Bring your last message and a summary of the previous conversation" is ticked by default. As soon as the new room opens (if you sent at least 2 messages in the old chat), Nilaza asks AI to read up to the last 8 turns of the current conversation (yours and the Guide's, each cut at 600 characters) to write a summary of at most 600 characters. This request runs even if you untick the box afterwards; if you untick it, the result is discarded and nothing is sent to the new Guide. If the summary cannot be made or cannot be used, the app sends up to the last 3 messages of the conversation instead (labelled by who spoke; lines with crisis signals are dropped). What is sent travels with the messages you send to the new Guide in that chat (until you start another chat), and you can tap "View" to read exactly that. Nilaza does not store the summary as a separate item; the message you send is saved like any other message.
- **On your phone:** the app remembers only codes and times: the switch, whether you saw the notice, when a suggestion last appeared, the times you chose "Stay here" (with the Guide code and topic code) and the rest period between suggestions, plus an event log on the device that records outcome codes (for example whether a suggestion was shown, and a coded reason; it is not sent to the server). It stores no message text and no label about you. This data is lost when you uninstall the app or clear its data.

## Notifications

- **Reminders you set on your phone** run on the phone itself; nothing is sent anywhere.
- **Push notifications:** if you allow notifications, the app may get a push token from the Expo service and send it to Nilaza's server, stored with your language, time zone, platform and notification choices. When Nilaza sends a push notification, its title and text pass through Expo's push service. You can turn notifications off at any time in your phone's settings.

## Buying Premium

- **Payment:** handled by Google Play. Nilaza never receives or stores your card number or payment details.
- **Subscription-management provider:** Nilaza uses **RevenueCat** (RevenueCat, Inc.) to confirm purchases with Google Play and track the plan's status. When you buy or restore, the app sends RevenueCat your Nilaza user ID (a random identifier, not your email or name). RevenueCat receives from Google Play and stores the purchase history for that ID: the plan bought, purchase time, period, renewal or cancellation status, plus the technical details a purchase needs to work. RevenueCat processes this data on Nilaza's behalf.
- **On Nilaza's servers:** we store your account's plan status (whether Premium is active, its status, period end date, product ID, and test or live store environment) to unlock Premium features. We do not store the price, your email, or payment details in this record.
- **Encryption in transit:** data between the app, Google Play, RevenueCat, and Nilaza's servers travels over HTTPS.

## How long data is kept

- Nilaza has not set an automatic deletion period for profiles, Journal entries, conversations, saved readings and technical events. This data stays on the server until you delete it or delete your account.
- The technical log of each AI call (time, model, text length; none of your text): the retention period is set to 30 days by default.
- The log of payment notifications: 90 days, then deleted automatically.
- The count of waitlist form submissions: at most one day.
- AI providers and system backups: Nilaza has not confirmed these; see the next section.

## What Nilaza has not confirmed

- **Who on the Nilaza team can open your content.** Nilaza has not confirmed which mechanism decides who may open your content, when, and how each opening is recorded. What is known: staff with permission to review safety incidents can see the incident description (which may quote you), and the technical operators have access to the database on the server. If there is something you want to keep private, think before sending it.
- **What AI providers keep and for how long.** See "AI in Nilaza".
- **Backups.** Nilaza has not confirmed whether the system has any backup containing what you told it, or how long it would be kept.
- **Where providers process data.** See "Transfer of data abroad".
- **After you delete.** Nilaza has not confirmed what system backups, AI providers, Resend or Expo still keep after you delete your account.

When one of these points is confirmed, this page will be updated.

## Deleting your account

In the app, go to **Me › Account › Delete account** if your version has this item; if not, follow the instructions on [Delete your account and data](/en/account-deletion).

When you delete your account, Nilaza removes your sign-in account, profile, birth profile, synced Journal, chats with Guides and the Council, Tarot spreads, saved Astrology readings, usage events and technical logs linked to the account, and the plan status on the server. Nilaza also asks RevenueCat to delete the customer record and purchase history linked to your user ID. Google Play keeps its own transaction records under Google's policies, and **the subscription is not cancelled automatically**: cancel it in Google Play.

Data stored only on your phone is lost when you uninstall the app or clear its data. The full list of what is deleted and what is kept is on [Delete your account and data](/en/account-deletion). After deletion you cannot get it back.

## Contact

To ask about your data or request deletion, email [magicpendigital@gmail.com](mailto:magicpendigital@gmail.com) from the address you sign in to Nilaza with, so Nilaza knows which account it is.

## Changes to this policy

The update date is at the top of this page. When Nilaza adds or changes a feature in a way that changes what data is sent or stored, this page is updated at the same time.
