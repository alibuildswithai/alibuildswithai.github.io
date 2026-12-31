# Things I’ve built

The working parts behind the case studies: workflows, agents, integrations, code and templates. The screenshots are from live accounts, checked so nobody’s details show.

## GoHighLevel workflows

Nine from the library, redrawn so you can read them. Each one has the real screenshot with it.

### Call now

Speed to lead. Reaches a new lead as soon as it arrives.

1. Webhook receives the lead
2. Find the contact, or create it
3. AI call
4. Wait five minutes
5. Second AI call
6. Text message

[Screenshot](https://alibuildswithai.github.io/assets/img/workflow-call-now.webp)

The AI call steps are switched off in this copy.

### Opt-in follow-ups

A long journey. Follows up eight times and reads every reply.

1. Lead enters
2. Eight timed touchpoints
3. Wait for a reply after each
4. Sort the reply
5. AI call or next touch

[Screenshot](https://alibuildswithai.github.io/assets/img/workflow-opt-in-follow-ups.webp)

### Weekly follow-ups

Long-term nurture. Stays in touch without texting everyone on the same day.

1. Long-term lead enters
2. Check status
3. Split by weekday
4. Message on that day
5. Repeat until a reply

[Screenshot](https://alibuildswithai.github.io/assets/img/workflow-weekly-follow-ups.webp)

### Booking reminders

Preventing no-shows. Helps people turn up to what they booked.

1. Appointment confirmed
2. Team told
3. Timed reminders
4. Check it’s still booked before each one

[Screenshot](https://alibuildswithai.github.io/assets/img/workflow-booking-reminders.webp)

### Cancelled bookings

Recovery. Gives people who cancelled an easy way back.

1. Appointment cancelled
2. First text
3. Wait for a reply
4. More texts, spaced out
5. Quiet leads join weekly follow-up

[Screenshot](https://alibuildswithai.github.io/assets/img/workflow-cancelled-bookings.webp)

### Self-schedule webhook

Agent to calendar. Lets an AI agent book the callback a caller asked for.

1. Agent calls the webhook
2. Find the contact, or create it
3. Book the appointment
4. Tag as self callback

[Screenshot](https://alibuildswithai.github.io/assets/img/workflow-self-schedule.webp)

### Response status tool

A custom tool for an AI agent. Marks a lead as replied, so no other automation talks over it.

1. Agent calls the webhook
2. Find the contact
3. Mark as responded

[Screenshot](https://alibuildswithai.github.io/assets/img/workflow-response-status.webp)

### Email reply alert

Internal alerts. Makes sure an answer by email gets seen.

1. Customer replies by email
2. Add a tag
3. Alert the team

[Screenshot](https://alibuildswithai.github.io/assets/img/workflow-email-reply-alert.webp)

### Disqualified lead

A clean pipeline. Stops everything for a lead who isn’t a fit.

1. Stage changes to Disqualified
2. Remove the AI tag
3. Add the disqualified tag
4. Leave all workflows

[Screenshot](https://alibuildswithai.github.io/assets/img/workflow-disqualified-lead.webp)

## What an automation can cover

The parts I choose from when I design a system. Few businesses need all of them.

### Capture
  - Facebook lead forms
  - Website forms
  - Estimate tools
  - Imported lists
  - Missed-call text-back
  - Find or create the contact

### First response
  - Text in 30 seconds
  - AI call within a minute
  - Second call after 20 minutes
  - Sending windows by time zone

### Follow-up
  - Daily for the first 6 to 14 days
  - 10 touchpoints over 30 days
  - Then weekly, by weekday

### Sort replies
  - Interested
  - Not interested
  - Call me back
  - Stop
  - Any reply ends the sequence

### Book
  - One master calendar
  - Assignment by area and service
  - Phone or in-person rules
  - A limit on how far ahead people can book

### Protect
  - Confirmation
  - Reminders at 24 hours, 2 hours and 30 minutes
  - C to confirm, R to reschedule
  - No-show check by text

### Recover
  - No-show sequence
  - Cancellation sequence
  - Win-back messages
  - Service reminders at 190 and 350 days

### Look after
  - Global opt-out
  - Stop on SMS errors
  - Team alerts
  - Review requests
  - Daily digest
  - Reporting tags

## AI voice and chat agents

Built with Assistable AI, Retell AI, CloseBot and ElevenLabs, connected to GoHighLevel and Twilio.

### Kayla

Voice. Personal training studio

Answers and calls sign-ups, asks four questions and books a phone consultation.

Empathy rules, separate greetings for inbound and outbound calls, and tools for booking, callbacks and opt-out.

[Read the case](https://alibuildswithai.github.io/work/ai-sales-system/)

### Sofia

Voice. Outdoor living contractor

Qualifies homeowners and books site visits.

11 tools, from checking availability to after-hours alerts for the team.

[Read the case](https://alibuildswithai.github.io/work/outdoor-living-contractor/)

### After-hours receptionist

Voice. Service business

Takes calls when the office is closed and texts a summary to the team.

The story behind its hardest fault is a case study.

[Read the case](https://alibuildswithai.github.io/work/silent-failure/)

### Clinic text assistant

Text. Medical clinic

Answers questions and books by text.

Hands legal and insurance questions to a person, and gives no medical advice.

### Recruiting agent

Voice. Financial advisor recruiting

Runs discovery calls with financial advisors.

Structured questions in a script that sounds natural.

### Outbound agent

Voice. Telecom and security reseller

Introduces the company and books a call.

Handles an objection in two steps: acknowledge it, then ask a question.

### Call transfer tool

Tool. Any phone agent

Sends Russian-speaking callers to the right person.

Routing by language, in the middle of a call.

### Sara, Noura, Faisal and Reem

Voice. Four Saudi businesses

Receptionists in Saudi Arabic, with English on request.

Designs, not yet live.

[Read the case](https://alibuildswithai.github.io/work/arabic-receptionists/)

### How I build one

1. Collect what the business knows Questions, documents and website pages go into NotebookLM.
2. Test the answers first A custom GPT made from those sources shows what’s missing before any call.
3. Write the prompt in sections Identity, tone, rules, tasks, tools and objections.
4. Connect the CRM fields The agent knows what’s already on file and doesn’t ask again.
5. Build its tools Webhooks to check availability, book, update a contact, opt out and alert the team.
6. Set the limits No invented prices, times or promises, and a clear route to a person.
7. Test with awkward callers Then read the transcripts, and correct.

### Rules I write into every prompt

- Confirm what’s already on file instead of asking for it again.
- Never book without a clear yes to the day and time.
- Ask one question per reply, short enough to say aloud.
- Read phone numbers back digit by digit.
- Give price ranges only, and leave the exact figure to the consultation.
- Never promise dispatch, arrival times or cover that the agent can’t check.
- For a clinic: no medical advice, and send emergencies to the emergency number.

## Integrations

- GoHighLevel connected with Zoho CRM

Zapier and webhooks. New and booked leads reach the sales team, under the right owner.
- GoHighLevel connected with HubSpot

Zapier and native tools. Contact data, plus a consent funnel built in HubSpot.
- GoHighLevel connected with Spectora

Zapier, one way. A new inspection client becomes a contact.
- GoHighLevel connected with Priceguide AI

Webhook. An estimate request starts the follow-up.
- GoHighLevel connected with AI agents

Webhooks and custom tools. Availability, booking, reply status and opt-out.
- GoHighLevel connected with Twilio

Native and SIP. Texts, AI calls and imported numbers.
- Claude connected with GoHighLevel data

MCP and Python exports. Account audits.
- Google Calendar connected with Outlook

Sync service or Microsoft approval. Fixing double bookings.

## Code

### export_conversations.py

About 1,260 lines of Python

Exports texts, calls, emails, social and web chat for one account. Read-only.

- Up to 5 retries, with longer waits each time
- Parallel downloads that share one rate limit
- Picks up where it stopped
- Phone numbers masked in reports

### ghl_workflow_export.py

About 970 lines of Python

Exports every workflow’s triggers and steps to JSON, with an index, spreadsheets and an audit report.

- 98 workflows and 5,448 steps in one run, with no failures
- Credentials read from the environment, never written in the code

### SMS clean-up Worker

Cloudflare Worker, with a guide

Cleans and shortens AI-written texts before they’re sent.

- Replaces characters that raise the cost of a text
- Logs every change

[Read the case](https://alibuildswithai.github.io/work/sms-cleanup-worker/)

I design these tools, test them on real accounts and use AI to help write the code. I can walk you through how they work.

## Templates

### Client onboarding form

Everything Twilio and the carriers ask for, collected in one go: business identity, website, message samples and consent.

[Open the template](https://docs.google.com/document/d/1G7MLpJHo9rKGiad7DJwAxXLrcAQJKhlFSjq3TIX_p3c/edit)

### AI receptionist training checklist

Six layers to teach before launch: business identity, services and pricing, question library, calendar and booking logic, no-show follow-up, and when to hand over to a person.

### Onboarding form in English and Arabic

Prepared for an automation service, with every question in both languages.

## Need something like this?

Available immediately, full time and remote. I can cover US, UK, European, Gulf or Australian hours.

[Email me](mailto:ali.buildswithai@gmail.com) [WhatsApp](https://wa.me/923094777514) [LinkedIn](https://www.linkedin.com/in/aleeh7n) [Resume](https://alibuildswithai.github.io/resume/)
