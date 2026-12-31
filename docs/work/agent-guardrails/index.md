# Fixing an AI agent that made promises

A US septic service company used a voice agent and a text agent for enquiries, including emergencies. The text agent had started to promise things it couldn’t know, such as when a truck would arrive. I worked on finding out why and rewriting the rules.

- Client: US septic service company

- My part: I worked on it with the Skye AI team

- When: 2026

- Status: Delivered

- call transcripts read in full: 9

- double texts found across 15 threads: 34

- arrival times it may promise without a confirmed booking: 0

## What the transcripts showed

- Arrival times that nobody had confirmed
- Callback numbers that were never read back
- 34 double texts across 15 conversations
- Instructions that contradicted each other, such as a 30-word limit that the required fee notice couldn’t fit into

The last one matters most. When two rules can’t both be followed, the model picks one, and you don’t get to choose which.

## The rules that replaced them

These are the limits I now start from for any service business agent:

From my prompt library

Limits section of an agent prompt

```
LIMITS
- Never state or imply dispatch, an arrival time or a confirmed booking unless the booking tool has returned success.
- If you don't know, say so and offer a call back from the team.
- Confirm the best callback number on every call. Read it back.
- If the caller asks for a person, transfer. If nobody answers, take a message and tell them when to expect a reply.
- If the caller says stop, no thanks or take me off your list, use the opt-out tool and end politely.
```

> He’s punctual, respectful, and always looking for a better way to solve a problem, especially with AI agents, where there’s rarely one right answer.

[Mueez Khan](https://alibuildswithai.github.io/recommendations/#mueez-khan) Marketing Professional, Customer Success Management, CRM Consultant LinkedIn recommendation, 29 Sep 2026

## Skills used

- [Prompt engineering](https://alibuildswithai.github.io/skills/#prompt-engineering)
- [Assistable AI](https://alibuildswithai.github.io/skills/#assistable-ai)
- [GoHighLevel (GHL)](https://alibuildswithai.github.io/skills/#gohighlevel)
- [AI voice agents](https://alibuildswithai.github.io/skills/#ai-voice-agents)
- [AI chat and text agents](https://alibuildswithai.github.io/skills/#ai-chat-agents)
- [AI agent testing and guardrails](https://alibuildswithai.github.io/skills/#ai-safety)
- [Debugging and root-cause analysis](https://alibuildswithai.github.io/skills/#debugging)

## If you’re hiring for this

- [AI Automation Engineer](https://alibuildswithai.github.io/hire/ai-automation-engineer/)
- [Twilio and Voice AI Specialist](https://alibuildswithai.github.io/hire/twilio-voice-ai-specialist/)

## Related work

[All case studies](https://alibuildswithai.github.io/work/)

### [The failure nobody could see](https://alibuildswithai.github.io/work/silent-failure/)

An AI receptionist was taking after-hours calls, but some of its summaries never reached the team. Nothing showed an error.

AI agents Twilio and SMS Integrations

### [A complete AI sales system for a personal training studio](https://alibuildswithai.github.io/work/ai-sales-system/)

It texts and calls new leads, asks the qualifying questions, books the consultation, sends reminders and follows up with no-shows. Watch the 3-minute demo.

AI agents CRM Marketing

### [Arabic and English AI receptionists for four industries](https://alibuildswithai.github.io/work/arabic-receptionists/)

Sara, Noura, Faisal and Reem: four receptionist designs for Saudi businesses, built around local habits as much as language.

AI agents Design

Next case study [Why a financial firm kept getting double-booked](https://alibuildswithai.github.io/work/double-bookings/)

## Have a problem like this one?

Available immediately, full time and remote. I can cover US, UK, European, Gulf or Australian hours.

[Email me](mailto:ali.buildswithai@gmail.com) [WhatsApp](https://wa.me/923094777514) [LinkedIn](https://www.linkedin.com/in/aleeh7n) [Resume](https://alibuildswithai.github.io/resume/)
