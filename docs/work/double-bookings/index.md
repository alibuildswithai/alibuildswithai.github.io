# Why a financial firm kept getting double-booked

Leads kept booking times when the advisors were already busy. The CRM wasn’t broken and neither was Outlook. The problem was the slow road between them.

- Client: US financial advisory firm

- My part: I worked on it with the Skye AI team

- When: August 2026

- Status: Plan delivered

- before a new meeting reached the CRM: 8 to 24 h

- ways to fix it, with trade-offs: 2

- test plan to prove the fix: 1

## Where the time went

The route a meeting took before the booking page knew about it

1. Outlook An advisor adds a meeting.
2. Subscribed feed Read-only, and refreshed every 8 to 24 hours. The fault is here
3. Google Calendar Shows whatever the feed last delivered.
4. GoHighLevel Still offers the time as free.

Until the next refresh, the booking page had no way to know the advisor was busy.

## Two ways out

- **A calendar sync service** that copies meetings across as private “busy” blocks. Quick to set up, about 20 to 30 minutes, but it adds another tool.
- **A direct Microsoft connection**, approved by the firm’s own administrator. Cleaner, but it depends on their IT approval.

Both options were written up in plain language, with test steps and a fallback, ready for the client meeting.

I don’t have a record of which option the firm chose, so this page covers the diagnosis and the plan.

> He can jump on a call with a US business owner and explain exactly what’s going on in plain English, which is rare.

[Michaell Nichols](https://alibuildswithai.github.io/recommendations/#michaell-nichols) Co-Founder at Skye AI LinkedIn recommendation, 5 Oct 2026

## Skills used

- [GoHighLevel (GHL)](https://alibuildswithai.github.io/skills/#gohighlevel)
- [Calendars and booking systems](https://alibuildswithai.github.io/skills/#calendar-integrations)
- [Google Calendar](https://alibuildswithai.github.io/skills/#google-calendar)
- [Outlook and Microsoft 365 calendars](https://alibuildswithai.github.io/skills/#microsoft-365)
- [Debugging and root-cause analysis](https://alibuildswithai.github.io/skills/#debugging)
- [Client calls and communication](https://alibuildswithai.github.io/skills/#client-communication)

## If you’re hiring for this

- [Implementation and Onboarding Specialist](https://alibuildswithai.github.io/hire/implementation-onboarding-specialist/)
- [GoHighLevel and CRM Specialist](https://alibuildswithai.github.io/hire/gohighlevel-crm-specialist/)

## Related work

[All case studies](https://alibuildswithai.github.io/work/)

### [136, 140 or 143? Why three lead counts disagreed](https://alibuildswithai.github.io/work/lead-count-mismatch/)

The client, the CRM and the workflow each reported a different number for the same 20 days. All three were right.

CRM Marketing

### [The failure nobody could see](https://alibuildswithai.github.io/work/silent-failure/)

An AI receptionist was taking after-hours calls, but some of its summaries never reached the team. Nothing showed an error.

AI agents Twilio and SMS Integrations

### [18 reported bookings were really 12 people](https://alibuildswithai.github.io/work/honest-booking-count/)

Bookings were being counted from alerts, and alerts can repeat. We matched them to people and reported the smaller, true number.

CRM Python and data Marketing

Next case study [Looking after 70 Twilio accounts, 40 of them live](https://alibuildswithai.github.io/work/twilio-accounts/)

## Have a problem like this one?

Available immediately, full time and remote. I can cover US, UK, European, Gulf or Australian hours.

[Email me](mailto:ali.buildswithai@gmail.com) [WhatsApp](https://wa.me/923094777514) [LinkedIn](https://www.linkedin.com/in/aleeh7n) [Resume](https://alibuildswithai.github.io/resume/)
