# A complete AI sales system for a personal training studio

A US personal training studio runs Facebook ads for adults over 40. Every lead needs a quick reply, a few careful questions and a booked phone consultation, without the owner chasing everyone by hand. I built the whole system, from the form to the no-show follow-up.

- Client: US personal training studio

- My part: I built the whole system myself

- When: 2026

- Status: Delivered

- steps from the first form to the recorded outcome: 7

- qualifying questions, asked one at a time: 4

- for the owner to record who showed up: 1 click

Three minutes, with captions. Private details are covered.

Read the transcript

Hi. In this video I’m going to give you a complete overview

of the AI sales and marketing system that we’ve built.

What this system actually does is it gives owners complete freedom

to go over the high-level stuff and big decisions for their businesses.

Rather than spending a lot of hours going over the leads,

the AI is going to handle all the things,

and owners just have to give 15 or 10 minutes a day to overview the system,

for just a couple of months in the beginning.

Also, what this system does is it works for the owners 24/7.

We are going to send a message to the lead, telling them about the details,

and after that we’re going to check if they reply.

If they reply, we’re going to classify them based on all that information.

We’re also going to provide the pipeline to the owners,

so they can see what’s happening under the hood.

After that, we’re going to give them an AI call.

This AI is going to gather all the details, ask them qualifying questions,

qualify them and book them on the calendar straight away.

So this is Appointment Booked. What it does is,

after the AI has qualified the lead, gathered all the details and booked them on the calendar,

the automation in the back end is going to send the owner an internal SMS

with all the details that it has gathered.

It’s going to give them the time of the appointment, meeting location, name, phone and email,

qualifying questions, and call summary as well.

Consultation reminder, or appointment reminder:

it gives a confirmation SMS and email to the owner and the lead as well.

After that, it’s going to give a 24-hour reminder to the owner as well as the lead,

like “You have your appointment within 24 hours.”

It’s going to move them to the qualifying questions section.

It’s going to ask them a couple of questions.

We can ask however many questions we want, but we would definitely recommend

that there should be three, or at max four, so that we don’t lose the interest of the lead.

After that, we’re going to use the tools to send the questions to the CRM,

and we are going to confirm the details.

Then we are going to book their appointment.

It has all the tools that we have built in the back end,

and the appointment is seamlessly and smoothly booked

on the Google calendar that is integrated in the back end.

So this is pretty much the stack that we use for all our AI agent builds and all of the systems.

So, that’s all from my side. If you have any questions, you can let me know,

and we can also go over to a meeting and discuss this over the call as well.

Thank you, and have a nice day.

## One lead, seven steps

What happens to every lead

1. Capture A Facebook form starts the workflow, which assigns and tags the lead.
2. First contact A text that uses the lead’s own form answer. No reply means an email and an AI call.
3. Sort the reply Interested, not interested, call me back or stop. Each has its own next step.
4. Follow up Separate workflows for days 2, 3, 4, 7 and 14.
5. Book The agent books the calendar and the owner gets the answers with a call summary.
6. Remind A confirmation, then reminders 24 hours, 1 hour and 10 minutes before.
7. Record the outcome The owner answers “Did they show?” with one click. A no starts a rebooking sequence.

## The voice agent, Kayla

Kayla answers and makes calls for the studio. She greets inbound and outbound callers differently, mirrors how the person talks, and keeps replies under 40 words.

- **Tasks in order:** greet, give the reason for the call, ask the questions, move to booking, confirm contact details, book, close.
- **Tools:** save answers, check availability, book, record the reply status, mark not interested, opt out, schedule a callback.
- **Firm rules:** she books phone consultations only, never offers an in-person session and never stacks questions.
- **Limits:** 30 minutes at most, ends after 60 seconds of silence, detects voicemail and leaves a message, then sends the result to the CRM.

The voice comes from ElevenLabs and the transcription from Deepgram. Kimi K2.6 runs the voice conversations and Claude Haiku 4.5 runs the text ones.

[Open larger](https://alibuildswithai.github.io/assets/img/agent-prompt.webp)

Part of a production agent prompt: tone, empathy and style rules

## “Did they show?”

Most systems stop at the booking. Thirty minutes after each appointment, the owner or sales advisor gets one question with three links: they showed, they showed but haven’t decided, or they didn’t show. The answer updates the pipeline. A no-show goes straight into a rebooking sequence by text and email.

One click tells the system what to do next

Did they show?

- Yes The lead moves forward in the pipeline
- Yes, but undecided Follow-up continues with a different message
- No A rebooking sequence starts by text and email

I don’t have booking figures for this studio to show, so this page is about the build. For results, see [the 353 appointments](https://alibuildswithai.github.io/work/353-appointments/).

> No matter what I threw at him, he’d figure it out and explain it in a way that actually made sense.

[Daniel Ricalday](https://alibuildswithai.github.io/recommendations/#daniel-ricalday) Customer Success Architect, B2B SaaS LinkedIn recommendation, 30 Sep 2026

## Skills used

- [GoHighLevel (GHL)](https://alibuildswithai.github.io/skills/#gohighlevel)
- [Assistable AI](https://alibuildswithai.github.io/skills/#assistable-ai)
- [Twilio](https://alibuildswithai.github.io/skills/#twilio)
- [ElevenLabs](https://alibuildswithai.github.io/skills/#elevenlabs)
- [Claude](https://alibuildswithai.github.io/skills/#claude)
- [AI voice agents](https://alibuildswithai.github.io/skills/#ai-voice-agents)
- [AI chat and text agents](https://alibuildswithai.github.io/skills/#ai-chat-agents)
- [Facebook and Instagram lead forms](https://alibuildswithai.github.io/skills/#facebook-lead-forms)
- [Prompt engineering](https://alibuildswithai.github.io/skills/#prompt-engineering)
- [Appointment setting](https://alibuildswithai.github.io/skills/#appointment-setting)
- [Lead qualification](https://alibuildswithai.github.io/skills/#lead-qualification)

## If you’re hiring for this

- [AI Automation Engineer](https://alibuildswithai.github.io/hire/ai-automation-engineer/)
- [GoHighLevel and CRM Specialist](https://alibuildswithai.github.io/hire/gohighlevel-crm-specialist/)
- [Marketing Automation Specialist](https://alibuildswithai.github.io/hire/marketing-automation-specialist/)
- [Implementation and Onboarding Specialist](https://alibuildswithai.github.io/hire/implementation-onboarding-specialist/)

## Related work

[All case studies](https://alibuildswithai.github.io/work/)

### [The booking system behind 353 appointments in one month](https://alibuildswithai.github.io/work/353-appointments/)

Follow-up stopped after three days and quiet leads were lost. I rebuilt the whole path, from the first text to no-show recovery.

AI agents CRM Marketing

### [Three lead sources, several reps, one pipeline](https://alibuildswithai.github.io/work/outdoor-living-contractor/)

A complete lead-to-consultation system for an outdoor living contractor, with a voice agent that books the right rep for each area.

AI agents CRM Integrations

### [Fixing an AI agent that made promises](https://alibuildswithai.github.io/work/agent-guardrails/)

A text agent was inventing arrival times for emergency customers. Reading nine calls and the full text history showed why.

AI agents

Next case study [15 A2P 10DLC campaigns approved for 14 US companies](https://alibuildswithai.github.io/work/a2p-10dlc-approvals/)

## Have a problem like this one?

Available immediately, full time and remote. I can cover US, UK, European, Gulf or Australian hours.

[Email me](mailto:ali.buildswithai@gmail.com) [WhatsApp](https://wa.me/923094777514) [LinkedIn](https://www.linkedin.com/in/aleeh7n) [Resume](https://alibuildswithai.github.io/resume/)
