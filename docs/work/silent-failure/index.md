# The failure nobody could see

An AI agent answered after-hours calls for a US service business and texted a summary to the team. Some summaries never arrived, and no system reported a problem. I worked on finding the cause, then on an audit of everything around it.

- Client: US service business

- My part: I worked on it with the Skye AI team

- When: August 2026

- Status: Delivered

- characters: the text limit that hid the fault: 1,600

- findings, ranked by risk: 18

- phases in the repair plan: 3

## Following the message

When something disappears without an error, I follow it from the start and check each handover.

Every step worked. The last one dropped long messages without saying so.

1. Phone call The agent answers and takes the details.
2. Webhook The call summary is sent to the CRM.
3. Workflow The summary is joined with the caller’s details.
4. Text message Anything over 1,600 characters was dropped, with no error. The fault is here
5. The team Short summaries arrived. Long ones didn’t.

Twilio doesn’t send a text body longer than [1,600 characters](https://www.twilio.com/docs/api/errors/21617). The longest calls made the longest summaries, so the most detailed ones were the most likely to vanish.

## The fix, and what else turned up

A hard limit on the summary length means every alert now gets through. The same audit listed 17 more findings, such as caller surnames that weren’t captured and no backup when a text fails.

18 findings by severity

- Critical 2
- High 5
- Medium 7
- Low 4

The plan had three phases: this week, two weeks and 30 days, so the client could see what would change and when.

> I was on the CSM team, and whenever something broke on the tech side, Ali was my guy.

[Daniel Ricalday](https://alibuildswithai.github.io/recommendations/#daniel-ricalday) Customer Success Architect, B2B SaaS LinkedIn recommendation, 30 Sep 2026

## Skills used

- [Assistable AI](https://alibuildswithai.github.io/skills/#assistable-ai)
- [GoHighLevel (GHL)](https://alibuildswithai.github.io/skills/#gohighlevel)
- [Twilio](https://alibuildswithai.github.io/skills/#twilio)
- [Webhooks](https://alibuildswithai.github.io/skills/#webhooks)
- [Debugging and root-cause analysis](https://alibuildswithai.github.io/skills/#debugging)
- [Workflow and account audits](https://alibuildswithai.github.io/skills/#workflow-auditing)
- [AI voice agents](https://alibuildswithai.github.io/skills/#ai-voice-agents)
- [Documentation and procedures](https://alibuildswithai.github.io/skills/#technical-writing)

## If you’re hiring for this

- [Twilio and Voice AI Specialist](https://alibuildswithai.github.io/hire/twilio-voice-ai-specialist/)
- [AI Automation Engineer](https://alibuildswithai.github.io/hire/ai-automation-engineer/)
- [Implementation and Onboarding Specialist](https://alibuildswithai.github.io/hire/implementation-onboarding-specialist/)

## Related work

[All case studies](https://alibuildswithai.github.io/work/)

### [Fixing an AI agent that made promises](https://alibuildswithai.github.io/work/agent-guardrails/)

A text agent was inventing arrival times for emergency customers. Reading nine calls and the full text history showed why.

AI agents

### [A Python and Claude audit system that reads a whole CRM](https://alibuildswithai.github.io/work/crm-audit-system/)

Exports every workflow and conversation, looks for dead ends and weak scripts, and turns them into a ranked list of fixes.

Python and data CRM Integrations

### [Looking after 70 Twilio accounts, 40 of them live](https://alibuildswithai.github.io/work/twilio-accounts/)

Numbers, AI calling, carrier registration, SIP trunks, delivery problems and support cases for US clients.

Twilio and SMS AI agents

Next case study [What gets a reply: a study of 203,829 texts](https://alibuildswithai.github.io/work/what-gets-a-reply/)

## Have a problem like this one?

Available immediately, full time and remote. I can cover US, UK, European, Gulf or Australian hours.

[Email me](mailto:ali.buildswithai@gmail.com) [WhatsApp](https://wa.me/923094777514) [LinkedIn](https://www.linkedin.com/in/aleeh7n) [Resume](https://alibuildswithai.github.io/resume/)
