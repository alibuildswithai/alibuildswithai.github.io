# Stopping odd characters from raising SMS costs

AI agents like curly quotes, long dashes and emojis. A single one switches a text to a format that fits 70 characters instead of 160, so the same message is billed as more parts. I designed a small Cloudflare Worker that cleans every AI-written text before it’s sent.

- Client: Skye AI messaging

- My part: I designed it and wrote the code with AI help

- When: 2026

- Status: Working code

- characters in one plain text part: 160

- characters once an odd character gets in: 70

- target for non-standard messages: <5%

## The same sentence, two prices

One curly apostrophe changes how the whole message is counted

- Hi Dana, we can't reach you by phone. Is tomorrow at 10 AM still OK for your roof inspection? Reply YES to confirm.

115 of 160 characters: sent as 1 part
- Hi Dana, we can’t reach you by phone. Is tomorrow at 10 AM still OK for your roof inspection? Reply YES to confirm.

Same 115 characters, limit now 70: sent as 2 parts

Plain texts use an encoding with room for 160 characters per part. One character outside that set moves the whole message to an encoding with [room for 70](https://www.twilio.com/docs/glossary/what-is-ucs-2-character-encoding).

## What the Worker does

- Replaces curly quotes, long dashes and other look-alikes with plain ones, and removes emojis
- Caps the length at 300 to 320 characters
- Logs every message it had to change
- Comes with a guide for setup, testing and troubleshooting

The logs pointed to a second fix. The agent’s own prompt was written in the same style, so it was teaching the model the habit we wanted to remove. I rewrote the prompt as well.

The code and guide are finished. I haven’t measured the savings on a live account, so there’s no figure here.

## Skills used

- [Cloudflare Workers](https://alibuildswithai.github.io/skills/#cloudflare-workers)
- [JavaScript](https://alibuildswithai.github.io/skills/#javascript)
- [REST APIs and integrations](https://alibuildswithai.github.io/skills/#rest-apis)
- [Webhooks](https://alibuildswithai.github.io/skills/#webhooks)
- [GoHighLevel (GHL)](https://alibuildswithai.github.io/skills/#gohighlevel)
- [Prompt engineering](https://alibuildswithai.github.io/skills/#prompt-engineering)
- [Documentation and procedures](https://alibuildswithai.github.io/skills/#technical-writing)

## If you’re hiring for this

- [AI Automation Engineer](https://alibuildswithai.github.io/hire/ai-automation-engineer/)
- [Twilio and Voice AI Specialist](https://alibuildswithai.github.io/hire/twilio-voice-ai-specialist/)

## Related work

[All case studies](https://alibuildswithai.github.io/work/)

### [Why one campaign got 20 of the 27 appointments](https://alibuildswithai.github.io/work/campaign-comparison/)

Same company, very different results. A comparison across 415,772 messages showed what the winner did differently.

Marketing Sales Python and data

### [Looking after 70 Twilio accounts, 40 of them live](https://alibuildswithai.github.io/work/twilio-accounts/)

Numbers, AI calling, carrier registration, SIP trunks, delivery problems and support cases for US clients.

Twilio and SMS AI agents

### [15 A2P 10DLC campaigns approved for 14 US companies](https://alibuildswithai.github.io/work/a2p-10dlc-approvals/)

Mortgage lending, debt help, financial planning, roofing, auto repair and more. The full process, the rejection codes and how I fix them.

Twilio and SMS CRM

Next case study [When to text, and how far ahead to book](https://alibuildswithai.github.io/work/when-to-text/)

## Have a problem like this one?

Available immediately, full time and remote. I can cover US, UK, European, Gulf or Australian hours.

[Email me](mailto:ali.buildswithai@gmail.com) [WhatsApp](https://wa.me/923094777514) [LinkedIn](https://www.linkedin.com/in/aleeh7n) [Resume](https://alibuildswithai.github.io/resume/)
