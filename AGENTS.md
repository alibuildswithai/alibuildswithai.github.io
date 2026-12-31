# How to update this website

This is the portfolio of Muhammad Ali Hassan. **Ali doesn't edit code.** He hands over something new, such as a certificate, a project, a letter, a number or a video, and expects the finished website to show it everywhere it belongs, as good as the rest. This guide is for the AI, or the person, who does that work.

The site is plain HTML that Node.js makes from JSON files. There are no packages to install.

1. [The steps for every update](#1-the-steps-for-every-update)
2. [Rules that come first](#2-rules-that-come-first)
3. [Add or change something](#3-add-or-change-something)
4. [Parts of a case study](#4-parts-of-a-case-study)
5. [How it should look](#5-how-it-should-look)
6. [Publish](#6-publish)
7. [How it's built](#7-how-its-built)

## 1. The steps for every update

1. **Study the new material yourself.** Open every picture at full size, read every page, watch every video to the end. Find out what it proves and whether it shows anything private.
2. **Change the right file in `content/`.** [Part 3](#3-add-or-change-something) says which one.
3. **Find what the news makes untrue.** Search `content/` for the old number, the old title, "planned" and "not yet". `content/reminders.json` lists the sentences that age.
4. **Write a line in `CHANGELOG.md`** under a heading with today's date, `## YYYY-MM-DD`, newest first. That date is the "Updated" date visitors and search engines see.
5. **Build and check.** On Windows, one command builds the site, checks it and makes the copy that opens with a double click:

   ```powershell
   powershell -ExecutionPolicy Bypass -File tools\build.ps1
   ```

   On other computers: `node build.mjs`, then `node tools/check.mjs`.
6. **Fix everything the checker reports.** It explains each problem in plain words. Never weaken a rule to get past it.
7. **Look at every page you changed.** This saves pictures of the pages on a computer and a phone, light and dark, into `.look/`. It also tests for text that is cut off or hard to read, missing pictures and script errors:

   ```powershell
   node tools/look.mjs /certifications/ /about/
   ```

   Open every picture it saves.
8. **Tell Ali what changed**, in plain words: what is new, where to see it, and what you left out and why. On his computer, `Open my website.html` in the folder above opens the new copy.
9. **Publish only after he says yes.** See [part 6](#6-publish).

Take ownership. Ask Ali only what nobody else can answer, such as whether something may be public, where a number comes from, or a missing date or link. Put all questions in one message.

On his computer, Node isn't on the path. The build script finds it by itself. For the other commands, write `& "$env:USERPROFILE\.website-tools\node\node.exe"` in place of `node`. On a new computer, install Node.js 22 or newer from nodejs.org. Share images, the PDF and the pictures in step 7 also need Edge or Chrome.

## 2. Rules that come first

### Only what's true

Employers check, and one false line can cost him a job.

- Every claim needs a source you have seen: a signed letter, a certificate, an export, a screenshot or a public page. If the only source is Ali's word, ask for the exact figure and how he knows it.
- Never round up, and never raise a date, a title or a skill level. Titles and dates match signed letters.
- Don't undersell him either. When the proof supports a strong line, write the strong line.
- Write "I built" for his own work and "I worked on" where a team did it.
- Keep the honest half of a claim, such as "including snapshot deployments" or "alone or with the team".
- A plan is not a result. A certificate is `earned` only when it exists. What he hasn't done yet is listed openly in `skills.json`, under `notYet`.
- Other people's words stay word for word, mistakes included.

### Nothing private

This repository is public, so this covers content, comments, file names and commit messages too.

- Never publish a customer's or lead's name, phone number, email or address, an account ID, a token or key, an ID or passport number, a date of birth, a home address, past pay, or another person's contact details. Never publish a signed letter or a filled-in form.
- Describe clients by industry: "a US roofing company". Their names may appear in one place only, the approvals list from `content/clients.json`, and never next to a result or a problem.
- Every picture goes through `tools/image.mjs`. Cover private details with solid boxes, never with blur. Then look at the result at full size, corners and browser tabs included.
- Ali keeps a private file with more rules outside this repository: names that must never appear, and numbers that may not be used. On his computer, the `update-portfolio` skill in his Portfolio folder says where it is. Read it before you add a number, a client or a claim. If you can't open it, ask him.

### Plain words

The reader is a busy recruiter, often on a phone.

- First person, short sentences, everyday words. Explain a technical term the first time it appears.
- Say what happened and what it led to. No slogans and no filler. The checker has a list of words it refuses.
- No dashes as punctuation: no long dash, no spaced hyphen, no double hyphen. Use a full stop, a comma, a colon or brackets. Write ranges with "to".
- Say "resume".
- A heading says something: "Following the message", not "The challenge".
- Give a number once, where it counts. Don't repeat it in every section.

## 3. Add or change something

Every file in `content/` starts with a `_help` line that explains it, except the case studies, which [part 4](#4-parts-of-a-case-study) covers. Follow the layout of the entries that are already there: one line for a short entry.

| What's new | Where it goes |
|---|---|
| Certificate or course | `content/certifications.json` |
| Recommendation or review | `content/recommendations.json` |
| Project or case study | `content/work/<slug>.json` |
| Small project | `content/builds.json`, `short` |
| Workflow, pattern, agent, integration, script or template | `content/builds.json` |
| Headline number | `content/numbers.json`, and every place that repeats it |
| Skill, language or gap | `content/skills.json` |
| Job, education, award, volunteering | `content/experience.json` |
| Resume | `content/resume.json` |
| Kind of job he applies for | `content/roles.json` |
| Question recruiters ask | `content/faq.json` |
| Words at the top of a page, Google title and description | `content/pages.json` |
| Contact details, links, availability, services, first screen, about text, the introduction recruiters copy | `content/profile.json` |
| Open to work, client names, public address, calendar link, link to the code, code for Google Search Console | `site.config.json` |
| What the job match page looks for | `content/match.json` |
| Example conversation on the home page | `content/demo-lead.json` |
| Video | `content/videos.json` |

Text in these files can use `**bold**`, `` `code` `` and `[links](/skills/)`. Links inside the site start and end with a slash.

### A certificate or course

Add one line to `items` in `content/certifications.json`:

```json
{ "id": "zapier-ai-automation", "name": "The name exactly as printed", "issuer": "Zapier", "date": "2027-02-14", "status": "earned", "kind": "certification", "area": "automation", "verify": "https://...", "skills": ["zapier"], "resume": true }
```

| Field | What to write |
|---|---|
| `id` | Small letters and hyphens. It's part of the page address, so don't change it later. |
| `issuer` | Spelled the same way as in other entries from the same issuer. |
| `date` | The day printed on the certificate. |
| `status` | `earned`, `in-progress` or `planned`. |
| `kind` | `certification` for an exam or assessment he passed, `course` for a completed course. |
| `area` | `ai`, `automation`, `security`, `programming`, `business` or `people`. |
| `verify` | The public page where an employer can check it. Open it in a private window first. It must work without signing in, and show nothing private. |
| `image` | Only when there is no such page: a picture of the certificate, as below. |
| `credentialId` | The ID, when it helps an employer check it. |
| `skills` | Ids from `skills.json`. The certificate becomes proof for each one. |
| `resume` | `true` puts it on the resume too. |

No public page? Make a picture from the file. This reads PDFs too:

```powershell
node tools/image.mjs "C:\path\certificate.pdf" cert-issuer-name --width=1400 --look="$env:TEMP\look.jpg"
```

Look at the copy. Cover private details with `--cover`, cut an empty margin with `--crop`, turn a sideways scan with `--turn`, and write `"image": "cert-issuer-name.webp"` in the entry.

Then:

- **Was it on the `next` list?** If that entry was this exact certificate, delete it there. If it stands for several, such as "Make certifications", keep it while more are planned.
- **Is it something the site says he doesn't have yet?** The GoHighLevel exam is mentioned in the FAQ, a role page and the `notYet` list. `reminders.json` names every place. Rewrite those sentences, then delete the reminder.
- **Is the issuer new?** If recruiters know the name, add it to `wellKnown`, in the order it should be named.
- **Is the resume still one page?** The build picks the largest text size that fits, and stops when it would get too small to read. Take off an older certificate if needed.

These update by themselves: the count and the page, the home page, About, the skills it proves, all five resume files, and the data for search engines and AI assistants.

### A recommendation or review

Add it to `items` in `content/recommendations.json`. Copy the text exactly, one paragraph per line in `text`, and take the role, relation and date from LinkedIn.

- `source`: `linkedin` when it's public there, `letter` or `chat` for others. Those need Ali's OK first.
- `pull`: the best sentence, copied word for word out of the text. It gets highlighted.
- `topics`: ids from `topicNames`. They become the filter buttons.
- `featured`: a number puts it on the home page, in that order.
- Does it name a client? Leave out that whole sentence and add `"excerpt": true`. The page then says "Shortened".

Good quotes can also go on a case study (`quotes`) or a role page (`quote`). The checker compares every quote with the original text.

### A case study

1. Copy the most similar file in `content/work/`. The file name is the `slug`, and becomes the address `/work/<slug>/`. Don't rename it later, because people will have the link.
2. Fill in the fields:

| Field | What to write |
|---|---|
| `title` | What happened, in a few words: "The failure nobody could see". |
| `short` | The name used in lists and links. |
| `card` | One or two sentences for the card. |
| `lead` | The whole story in two or three sentences: the problem, his part, the result. |
| `featured` | 1 is the big story on the home page, 2 to 7 are the six cards. Leave it out for the others. |
| `date`, `period` | When the work happened: `2027-02` for sorting, and the words people read. |
| `published` | The day it goes online here, such as `2027-02-14`, for search engines. It never changes after that. |
| `client`, `part`, `state` | The industry, his role ("I built this", "I worked on it with the Skye AI team"), and the status ("Live", "Delivered", "Design"). |
| `metrics` | Two or three real numbers: `n` and `t`. |
| `topics` | For the filters: `ai-agents`, `crm`, `twilio`, `python`, `marketing`, `sales`, `integrations`, `security`, `research`. |
| `skills`, `roles`, `related` | Ids from `skills.json`, slugs from `roles.json`, and three other case studies. |
| `art` | The drawing on the cover. See [part 4](#4-parts-of-a-case-study). |
| `sections` | Two to four, each with a heading `h` and `blocks`. At least one chart or diagram that explains the idea. |
| `quotes` | Word for word, from `recommendations.json`. Can be empty. |
| `seo` | `title` up to 70 characters and `description` of 70 to 170, with the words someone would search for. |

3. Connect it. Add `work:<slug>` to the `proof` of the skills it shows, add the slug to `work` on the role pages it fits, and to `related` of similar cases.
4. Use the full build, which also makes its share image. `--no-media` skips that.

### A headline number

Change `n` in `content/numbers.json`, with its `text` and `source`. Then search all of `content/` for the old number, the resume included. The checker finds leftover copies through the `same` pattern, but it can't see a number written in words. The lit windows in the city on the home page follow the appointments number by themselves.

### A skill, language or gap

Skills are in `content/skills.json`. Each needs an honest `level` (`strong`, `working`, `used` or `basics`), a `group`, the other names people use for it in `aliases`, and `proof`: `work:<slug>`, `builds:<section>`, `cert:<id>`, `rec:<id>` or `exp:<id>`. Set `ambiguous` to `true` when the name is also an ordinary word, like Make or Clay.

The search box, the job match page and the data for search engines all read this list. When he learns something from `notYet`, delete it there.

### A new job, title or date

Newest first in `content/experience.json`, with dates as `2027-01` or `present`. Then change `content/resume.json`, whose dates have to agree. Search `profile.json`, `pages.json`, `faq.json`, `match.json` and `roles.json` for the old employer and title, and set new dates in `reminders.json`.

If he takes a job and stops looking, set `openToWork` to `false` in `site.config.json`, and read `availability` in `profile.json` and the first FAQ answers again.

### The resume

`content/resume.json` makes the web page, PDF, Word file, plain text and JSON. It's a general resume for automation, CRM, marketing and sales jobs, so keep the inbound, outbound and lead management lines. It has to stay on one page: when something goes in, shorten something else. Use standard headings and plain text, with no tables, icons or photos, because applicant tracking systems read it.

### A picture

```powershell
node tools/image.mjs "C:\path\screenshot.png" workflow-new-name --width=1600 --cover=10,20,300,40 --look="$env:TEMP\look.jpg"
```

The file goes to `assets/img/` as WebP, without camera data. Numbers can be pixels or parts, such as `--crop=0,0,94%,82%`. Always write a real `alt` text that says what the picture shows.

### A video

Put three files in place: the video in `assets/video/` as MP4 (H.264, up to 1280 pixels wide, under 25 MB), its captions next to it with the same name ending in `.en.vtt`, and a still picture in `assets/img/` with the same shape. Add an entry to `content/videos.json`, then set `video` to its id in the case study. Longer recordings are better as a link. To send someone to one moment in a video, add the second to the address: `/work/ai-sales-system/?t=71`.

### A new kind of role

An entry in `content/roles.json` makes a page at `/hire/<slug>/`. `need` is what such a job usually asks for, `have` is his true evidence, and `honest` says where he still has a gap. Read a few real job posts first, so the needs match.

## 4. Parts of a case study

**Blocks**, in the order they should appear:

| Block | Example |
|---|---|
| Paragraph | `{ "p": "Text with **bold** and [links](/skills/)." }` |
| List | `{ "list": ["First", "Second"] }` |
| Numbered steps | `{ "steps": [{ "t": "Discovery", "d": "What happens." }] }` |
| Remark in a box | `{ "note": "Something worth knowing." }` |
| Small labels | `{ "tags": ["Book", "Reschedule"] }` |
| Publication | `{ "cite": { "title": "", "authors": "", "venue": "", "date": "2025-06-30", "href": "", "doi": "" } }` |
| Chart or diagram | `{ "visual": { "kind": "bars", ... } }` |

**Charts and diagrams.** They are real text, so everyone can read them, search engines included. Each needs a `caption` that says what it shows. `tone` is `good` (green) or `bad` (red).

| `kind` | Use it for | Fields |
|---|---|---|
| `bars` | Comparing amounts | `rows: [{ label, value, note?, tone?, soft? }]`, `unit?`, `max?` |
| `dots` | A part of a small group, "12 of 18" | `total`, `on`, `onLabel`, `offLabel` |
| `spans` | Before and after over time | `rows: [{ label, tone, parts: [{ t, w, off?, soft? }] }]`, `w` is the length |
| `axis` | A timeline | `points: [{ at, t }]` |
| `flow` | Steps in a row, and where one broke | `nodes: [{ t, d }]`, `breakAt?` (counts from 0) |
| `branches` | One question, different paths | `from`, `to: [{ t, d, tone? }]` |
| `merge` | Three sources that become one path | `from` (three), `via`, `to` |
| `sequence` | Messages between systems | `actors`, `messages: [{ from, to, t, d, back?, both? }]` |
| `table` | Exact facts side by side | `head`, `rows` |
| `code` | A prompt or a piece of code | `label`, `code`, `wrap: true` for plain sentences |
| `sms` | How one curly quote doubles a text | none |
| `image` | One screenshot | `src`, `alt` |
| `images` | Screenshots in a row | `items: [{ src, alt, caption }]` |

**Cover drawings** (`art`). Each shows the result itself, not decoration. Pick the one that tells the story:

| `kind` | Shows |
|---|---|
| `bars` with `values` | Two or three percentages compared |
| `dots` with `total`, `on` | Some of a group |
| `people` with `from`, `to` | A count that shrank to the real people |
| `counts` with three `values` | Totals that should have matched |
| `marks` with `n` | A city with that many lit windows |
| `approvals` with `n`, `apps` with `n` | That many approved cards, or apps |
| `accounts` with `n`, `on` | Accounts, and how many are live |
| `nodes` with `n` | A system of connected parts |
| `thread`, `promise`, `arabic` | A conversation |
| `clock`, `delay` | Speed, or something that came late |
| `scan`, `needle` | A search through a lot of data, or the one fault in it |
| `merge`, `break`, `fall` | Paths that join, a link that broke, repeated messages |
| `chars`, `lookalike` | Text encoding, a fake web address |

None fits? Add a new one to `COVERS` in `src/art.mjs`: 480 by 300, flat shapes, the colours at the top of that file, no text smaller than 20. New charts go in `src/visuals.mjs`.

## 5. How it should look

The idea behind the design: a lead arrives at 8:42 PM, the shops are closed, and the system answers. Night blue turns into a morning sky. Buttons, cards and quotes have the shape of message bubbles.

- **Colours** are in `src/styles/base.css`. Night and sky blues, a peach horizon, white pages. Green only for booked or good, coral only for a gap or a lost lead. Every colour has a partner for the dark theme.
- **Type:** Funnel Display for headings, Funnel Sans for text, both stored on the site. Text is 16 to 17 pixels, never under 13, with lines under about 70 characters.
- **Phones first.** Everything has to work 320 pixels wide, with 44 pixel touch targets and visible focus.
- Content never waits for scrolling or a script to appear. Movement stops for people who ask their system for less of it.
- Don't add tiny capital labels, numbers as decoration, coloured edges on cards, gradient text, emoji, pop-ups, trackers, cookies or outside scripts and fonts.
- Before you add a new kind of section, use one that's there.

After any change to a style or a template, test every page, one theme at a time (about a minute each):

```powershell
node tools/look.mjs --test --only=light
node tools/look.mjs --test --only=dark
```

## 6. Publish

The website is online at <https://alibuildswithai.github.io/>. GitHub Pages shows the `docs/` folder of the `main` branch, and that folder is what the build makes. **An upload is public at once, and GitHub keeps every old version.** So check first and upload second. Deleting something later doesn't make it private again.

**Every update**, after Ali's yes:

```powershell
node tools/publish.mjs "Add the Zapier certificate"
```

It builds and checks everything, saves the change in git, uploads it, and waits until every file online is the same as the one here. That takes a few minutes. The first problem stops it, and the old version stays online. The words in quotes become public too: a few plain words, no client and no private detail. Then open the live page and look at what's new.

- **"GitHub has newer changes"** means somebody changed the site from another place. Get them with `git pull`, look at them, and publish again.
- **GitHub doesn't accept the sign-in?** Ali signs in himself, with `gh auth login` in a terminal. Never ask him for a password or a code.
- **Another computer** needs Git, GitHub CLI, Node.js, Ali's sign-in, a copy from `git clone`, and his private list of names. Commits show an email address to everyone, so set the one GitHub made for this: `git config user.email "376014009+alibuildswithai@users.noreply.github.com"`.
- **You can only open a pull request**, as in many cloud tools? Build, check, and include `docs/`. The site changes when Ali merges it. A pull request is public from the first second as well.

Run `node tools/check.mjs --links` now and then. It opens every outside link and names the ones that stopped working.

**Google Search Console** shows Ali which pages Google lists and what people searched for. Google knows the site is his through `googleVerification` in `site.config.json`, which becomes a line on the home page. Never take it off. Google comes back to read the sitemap by itself, so an update needs no extra step there.

**An own domain:** Ali buys it. Put the new address in `siteUrl` in `site.config.json` and publish. Every page, the sitemap, the share pictures and the resume then use it, and the build writes the `CNAME` file that GitHub Pages needs. In the repository, enter the domain under Settings, Pages, "Custom domain", and set the DNS records as GitHub describes there. Change the address in `README.md`, in this part, and in the About box of the repository too. Then add the new address in Google Search Console, with the same Google account, and send it the new sitemap.

**How it was set up**, on 31 December 2026: a public repository called `alibuildswithai.github.io`, because that name gives the shortest address. This folder is its `main` branch, and nothing else goes there, because the folders above it hold private files. Under Settings, Pages, the source is "Deploy from a branch", `main`, `/docs`.

**Another host:** set `siteUrl`, build, and upload what is inside `docs/`.

## 7. How it's built

| Where | What |
|---|---|
| `content/` | Every fact and every sentence. Most updates happen only here. |
| `site.config.json` | Switches for the whole site |
| `assets/` | Pictures, videos, fonts. The build makes `generated/` (share images, icons, the PDF), and only again when its content changed. |
| `docs/` | The finished website. The build makes it, so never edit it by hand. |
| `build.mjs` | Builds the site into `docs/` in about a second |
| `src/data.mjs` | Loads the content and connects it: counts, proof, lookups |
| `src/pages/`, `src/components.mjs`, `src/layout.mjs` | The pages and their shared parts |
| `src/visuals.mjs`, `src/art.mjs`, `src/icons.mjs` | Charts, drawings, icons |
| `src/resume.mjs`, `src/docx.mjs` | The resume in five formats |
| `src/machine.mjs`, `src/og.mjs` | Structured data, `llms.txt`, contact card, share images |
| `src/styles/`, `src/scripts/` | Joined, shrunk and named after their content by the build |
| `tools/check.mjs`, `tools/privacy.mjs` | Everything that must be true, and what may never be public |
| `tools/publish.mjs` | Checks, uploads, and waits until the new version is live |
| `tools/look.mjs` | Pictures and tests in a real browser |
| `tools/image.mjs` | Prepares pictures and certificates |
| `tools/build.ps1` | Build, check and preview in one go, on Windows |
| `tools/serve.mjs` | Shows `docs/` at http://localhost:8150 |

Good to know:

- `node build.mjs --preview` makes the copy that opens with a double click, in `../preview/`.
- `node tools/check.mjs --content` checks the JSON files alone, in a moment.
- `node build.mjs --no-media` skips the share images and the PDF. It's quick for trying things out. Publishing always does the full build. The checker refuses a PDF or share image that is older than the content.
- Figures in page texts, such as `{cases}` or `{certificates}`, are filled in by the build. `{Roles}` gives the word instead of the figure. Don't type a count by hand.
- In the styles, `@dark{ ... }` covers both dark systems and the theme button.
- The pages only run scripts the build knows about, so inline scripts need no extra work and outside ones are blocked.
- Without `siteUrl`, the build leaves out what needs an address: the sitemap, the feed and full links.
- The build rewrites every page in `docs/`, so read a change with `git diff -- content src tools`.
