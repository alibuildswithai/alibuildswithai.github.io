# A Python and Claude audit system that reads a whole CRM

With dozens of client accounts, faults hide. A broken workflow or a weak AI script can lose leads for weeks before anyone notices. I built a repeatable audit: Python pulls everything out of GoHighLevel, Claude helps find the gaps, and I check each finding by hand before anything changes.

- Client: Skye AI and its client accounts

- My part: I designed it, built it with AI help and tested it on real accounts

- When: 2026

- Status: In use

- actions in 98 workflows exported with 0 failures: 5,448

- messages exported from one account: 465,861

- published workflows with no trigger, found in one account: 60

## Why checking by hand doesn’t work

One client account can hold a hundred workflows and thousands of steps. Checking it by hand means opening every one, and things still get missed. I wanted a check that covers everything, every time.

## How it works

The audit, from export to fix

1. Export Python scripts pull workflows, conversations and call transcripts, with authorized account access.
2. Organize Each workflow becomes JSON with an index and spreadsheets. Phone numbers are masked in reports.
3. Review Claude, through Claude Code and MCP, looks for dead ends, missing triggers, weak scripts and repeat messages.
4. Check by hand I confirm every finding in the account before it counts.
5. Fix Workflows, message copy and agent instructions are corrected, worst problems first.

The hard part was making the export reliable. The scripts handle:

- Paging and rate limits, with parallel downloads that share one limit
- Up to five retries with longer waits each time, and a 30-second timeout
- Exports that pick up where they stopped after an interruption
- Credentials read from the environment, never written in the code
- Personal data masked in reports, so only the last digits of a phone number show

## What it found

One export covered 98 workflows, 22 triggers and 5,448 actions with 0 failures. Another pulled 23,839 conversations and 465,861 messages from a single account. In one account, 60 published workflows turned out to have no trigger at all, which gave the team a clean-up list.

Export summaries from the scripts, with account details covered

Workflow export, 19 September 2026 [Original screenshot](https://alibuildswithai.github.io/assets/img/proof-workflow-export.webp)

```
"summary": {
  "totalWorkflows": 98,
  "published": 76,
  "draft": 22,
  "totalTriggers": 22,
  "totalActions": 5448,
  "failed": 0
}
```

Conversation export, 16 September 2026 [Original screenshot](https://alibuildswithai.github.io/assets/img/proof-sms-export.webp)

```
"summary": {
  "totalConversations": 23839,
  "totalSmsMessages": 465861
}
```

The same process is behind several other stories on this site: [a repeat-text problem](https://alibuildswithai.github.io/work/repeat-texts/), [a booking count that was too high](https://alibuildswithai.github.io/work/honest-booking-count/) and [a search for missed opt-outs](https://alibuildswithai.github.io/work/opt-out-audit/).

## What comes next

I’ve designed the next version: a local database, 28 rule checks, AI grading and a client-ready report. It’s a design, not a finished product, and I’m building toward it.

Did I write this Python myself? I designed what it should do, built it with AI help, tested it on real accounts, and I can walk you through how it works.

> Loving these detail audit reports gents. Very helpful. thanks!

[Mike Nichols](https://alibuildswithai.github.io/recommendations/#mike-audit) Co-Founder and COO, Skye AI Team chat, Sep 2026

> He even built a GHL audit system with his own Python code and MCP with Claude Code.

[Daniel Ricalday](https://alibuildswithai.github.io/recommendations/#daniel-ricalday) Customer Success Architect, B2B SaaS LinkedIn recommendation, 30 Sep 2026

## Skills used

- [Python](https://alibuildswithai.github.io/skills/#python)
- [REST APIs and integrations](https://alibuildswithai.github.io/skills/#rest-apis)
- [Model Context Protocol (MCP)](https://alibuildswithai.github.io/skills/#mcp)
- [Claude](https://alibuildswithai.github.io/skills/#claude)
- [Claude Code](https://alibuildswithai.github.io/skills/#claude-code)
- [GoHighLevel (GHL)](https://alibuildswithai.github.io/skills/#gohighlevel)
- [JSON](https://alibuildswithai.github.io/skills/#json)
- [VS Code](https://alibuildswithai.github.io/skills/#vs-code)
- [Workflow and account audits](https://alibuildswithai.github.io/skills/#workflow-auditing)
- [Prompt engineering](https://alibuildswithai.github.io/skills/#prompt-engineering)

## If you’re hiring for this

- [AI Automation Engineer](https://alibuildswithai.github.io/hire/ai-automation-engineer/)
- [GoHighLevel and CRM Specialist](https://alibuildswithai.github.io/hire/gohighlevel-crm-specialist/)
- [Implementation and Onboarding Specialist](https://alibuildswithai.github.io/hire/implementation-onboarding-specialist/)

## Related work

[All case studies](https://alibuildswithai.github.io/work/)

### [Cutting repeat texts by more than 90%](https://alibuildswithai.github.io/work/repeat-texts/)

Leads were slipping from one campaign into another and getting the same message twice. An audit of 17,923 conversations showed the fixes were holding.

CRM Python and data Marketing

### [Reading 465,861 messages to check that “stop” means stop](https://alibuildswithai.github.io/work/opt-out-audit/)

A quality check of a whole recruiting campaign: opt-outs, timing, delivery and repeats across 23,839 conversations.

Python and data CRM Twilio and SMS

### [The failure nobody could see](https://alibuildswithai.github.io/work/silent-failure/)

An AI receptionist was taking after-hours calls, but some of its summaries never reached the team. Nothing showed an error.

AI agents Twilio and SMS Integrations

Next case study [A complete AI sales system for a personal training studio](https://alibuildswithai.github.io/work/ai-sales-system/)

## Have a problem like this one?

Available immediately, full time and remote. I can cover US, UK, European, Gulf or Australian hours.

[Email me](mailto:ali.buildswithai@gmail.com) [WhatsApp](https://wa.me/923094777514) [LinkedIn](https://www.linkedin.com/in/aleeh7n) [Resume](https://alibuildswithai.github.io/resume/)
