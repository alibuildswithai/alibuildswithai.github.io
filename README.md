# Ali Hassan's portfolio

![Ali Hassan, AI Automation & Integrations Engineer](assets/generated/og/home.jpg)

I'm Muhammad Ali Hassan, an AI automation and integrations engineer in Lahore, Pakistan. I build GoHighLevel systems and AI voice and chat agents for US businesses. This is the code and content of my portfolio website: case studies, the workflows and agents behind them, skills with proof, certificates, recommendations and a one-page resume.

**Hiring?** The website is the quickest way to judge my work: **[alibuildswithai.github.io](https://alibuildswithai.github.io/)**. You can also write to me at ali.buildswithai@gmail.com or on [LinkedIn](https://www.linkedin.com/in/aleeh7n).

## If you want to see how it's made

I build automations for a living, so I treated my own website as one.

- **Every fact has one home.** Numbers, certificates, jobs and quotes live in small JSON files. One new line for a certificate updates the certificates page, the skills it proves, the resume, and the data that search engines and AI assistants read.
- **It refuses to publish mistakes.** Before anything goes live, a checker reads every page. It looks for broken links, a number that differs between two pages, a quote that isn't word for word, a client's name where it doesn't belong, somebody else's email or phone number, and pictures with camera data inside. If it finds one problem, nothing is uploaded and the old version stays online.
- **One resume, five formats.** The web page, PDF, Word file, plain text and JSON come from the same content. The build stops when it no longer fits on one page.
- **People and software read the same thing.** Every page is complete before a script runs. There is structured data, a plain text copy of each page, and an `llms.txt` for AI assistants.
- **Nothing to install.** Node.js builds everything in about a second. No framework, no packages, no trackers and no cookies.
- **AI does the upkeep.** I made it with Claude Code, from my own material and decisions. [AGENTS.md](AGENTS.md) is the guide it follows: I hand over a new certificate or project, it updates the site, tests it and shows me before anything goes live.

## Run it

You need [Node.js](https://nodejs.org) 22 or newer.

```
node build.mjs             builds the website into docs/
node tools/check.mjs       checks facts, links, privacy and size
node tools/serve.mjs       shows it at http://localhost:8150
node tools/look.mjs --test tests every page in a real browser (Edge or Chrome)
```

## Where things are

| Folder | What's inside |
|---|---|
| `content/` | Every fact and sentence, as JSON |
| `src/` | Page templates, charts, drawings, styles and two small scripts |
| `assets/` | Pictures, videos and fonts |
| `tools/` | The checker, the browser tests, the picture tool and the publisher |
| `docs/` | The finished website, made by the build. GitHub Pages shows this folder. |

## Use

The text, pictures, videos and resume are mine and the people's who appear in them, so please don't reuse those. You're welcome to learn from the code. The fonts are [Funnel Display](https://fonts.google.com/specimen/Funnel+Display), [Funnel Sans](https://fonts.google.com/specimen/Funnel+Sans) and [Carlito](https://fonts.google.com/specimen/Carlito), under the SIL Open Font License. Their licenses are next to the font files.
