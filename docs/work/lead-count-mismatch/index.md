# 136, 140 or 143? Why three lead counts disagreed

For 1 to 20 March 2026, the client reported 136 leads, the CRM filter showed 140 and the workflow showed 143. Nobody trusts a report when the numbers don’t match, so I traced the difference lead by lead.

- Client: US service business

- My part: I found the cause and made the fix

- When: March 2026

- Status: Fixed

- late leads that missed their tag: 3

- organic leads counted with paid ones: 4

- rules changed, so it can’t happen again: 2

## Where the seven leads went

Leads counted for 1 to 20 March 2026

- Client’s ad report paid leads only 136
- CRM tag filter includes organic leads 140
- Workflow includes three late leads 143

- **143 to 140:** the workflow ran only from 8 AM to 8 PM. Three leads arrived late, so they weren’t tagged in time.
- **140 to 136:** the CRM also counted organic leads, which the ad report doesn’t include.

## What changed

I removed the time window from the tagging step and set a rule that a lead keeps its original source tag for good. Later counts could then match the real number of leads.

## Skills used

- [GoHighLevel (GHL)](https://alibuildswithai.github.io/skills/#gohighlevel)
- [Lead source tracking](https://alibuildswithai.github.io/skills/#lead-tracking)
- [Debugging and root-cause analysis](https://alibuildswithai.github.io/skills/#debugging)
- [CRM data cleaning and tagging](https://alibuildswithai.github.io/skills/#crm-data-hygiene)
- [Dashboards and reporting](https://alibuildswithai.github.io/skills/#reporting)

## If you’re hiring for this

- [GoHighLevel and CRM Specialist](https://alibuildswithai.github.io/hire/gohighlevel-crm-specialist/)
- [Marketing Automation Specialist](https://alibuildswithai.github.io/hire/marketing-automation-specialist/)

## Related work

[All case studies](https://alibuildswithai.github.io/work/)

### [18 reported bookings were really 12 people](https://alibuildswithai.github.io/work/honest-booking-count/)

Bookings were being counted from alerts, and alerts can repeat. We matched them to people and reported the smaller, true number.

CRM Python and data Marketing

### [Why a financial firm kept getting double-booked](https://alibuildswithai.github.io/work/double-bookings/)

The advisors’ Outlook calendar reached the CRM through a feed that refreshed only every 8 to 24 hours.

Integrations CRM

### [First text in 30 seconds, first call within a minute](https://alibuildswithai.github.io/work/speed-to-lead/)

A follow-up sequence that is fast without being annoying, built after one lead complained about four calls in a day.

CRM Marketing AI agents

Next case study [First text in 30 seconds, first call within a minute](https://alibuildswithai.github.io/work/speed-to-lead/)

## Have a problem like this one?

Available immediately, full time and remote. I can cover US, UK, European, Gulf or Australian hours.

[Email me](mailto:ali.buildswithai@gmail.com) [WhatsApp](https://wa.me/923094777514) [LinkedIn](https://www.linkedin.com/in/aleeh7n) [Resume](https://alibuildswithai.github.io/resume/)
