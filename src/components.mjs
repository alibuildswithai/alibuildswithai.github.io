// Pieces used on more than one page.
import { html, raw, fmtDate, fmtNum, list } from './lib.mjs';
import { icon } from './icons.mjs';
import { cover } from './art.mjs';
import { visual } from './visuals.mjs';

/** A button that is really a link. kind: "main", "plain" or "line". */
export const button = (ctx, href, label, kind = 'main', ic = '', attrs = '') => {
  const ext = /^https?:/.test(href);
  const url = /^(https?|mailto|tel):/.test(href) ? href : ctx.to(href);
  return html`<a class="btn ${kind}" href="${url}"${ext && html` target="_blank" rel="noopener"`}${attrs && raw(' ' + attrs)}>${ic && icon(ic, 19)}<span>${label}</span>${ext && html`<span class="sr"> (opens in a new tab)</span>`}</a>`;
};

export const more = (ctx, href, label) => html`<a class="more" href="${/^https?:/.test(href) ? href : ctx.to(href)}">${label}${icon('arrow', 18)}</a>`;

export const crumbs = (ctx, items) => html`<nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="${ctx.to('/')}">Home</a></li>${items.map(([label, href]) => html`<li>${href ? html`<a href="${ctx.to(href)}">${label}</a>` : html`<span aria-current="page">${label}</span>`}</li>`)}</ol></nav>`;

/** The blue band at the top of every inner page. */
export const pageHead = (ctx, { trail = [], title, lead, art, extra, cls = '' }) => html`<header class="head sky ${cls}"><div class="wrap${art ? ' split' : ''}"><div class="head-text">${trail.length > 0 && crumbs(ctx, trail)}<h1>${title}</h1>${lead && html`<p class="lead">${ctx.md(lead)}</p>`}${extra}</div>${art && html`<div class="head-art">${art}</div>`}</div></header>`;

export const section = (id, title, body, { cls = '', intro, link, level = 2 } = {}) => html`<section class="band ${cls}"${id && html` id="${id}"`} aria-labelledby="${id}-t"><div class="wrap"><div class="sec-top"><h2 id="${id}-t">${title}</h2>${intro && html`<p class="intro">${intro}</p>`}${link}</div>${body}</div></section>`;

const topicNames = { 'ai-agents': 'AI agents', crm: 'CRM', twilio: 'Twilio and SMS', python: 'Python and data', marketing: 'Marketing', sales: 'Sales', integrations: 'Integrations', security: 'Security', research: 'Research' };
export const topicName = (t) => topicNames[t] ?? t;
export const topicList = Object.keys(topicNames);

export const workCard = (ctx, w, level = 3, cls = '') => html`<article class="card ${cls}" data-topics="${w.topics.join(' ')}"><div class="card-art" style="view-transition-name:art-${w.slug}">${raw(cover(w.art, `c-${w.slug}`))}</div><div class="card-text">${raw(`<h${level}>`)}<a href="${ctx.to(`/work/${w.slug}/`)}">${w.title}</a>${raw(`</h${level}>`)}<p>${w.card}</p><p class="tags">${w.topics.slice(0, 3).map((t) => html`<span>${topicName(t)}</span>`)}${w.state.startsWith('Design') && html`<span class="state">Design</span>`}</p></div></article>`;

const sourceLabel = (r) => ({ linkedin: 'LinkedIn recommendation', letter: 'Reference letter', chat: 'Team chat' })[r.source];

/** One quote as a message. text = a shorter word-for-word part, otherwise the full recommendation. */
export const quote = (ctx, id, { text, full = false, cls = '', linkName = true } = {}) => {
  const r = ctx.data.recBy.get(id);
  const words = full ? r.text : [text ?? r.pull ?? r.text[0]];
  const lit = (p) => { const i = full && r.pull ? p.indexOf(r.pull) : -1; return i < 0 ? p : html`${p.slice(0, i)}<mark>${r.pull}</mark>${p.slice(i + r.pull.length)}`; };
  const name = linkName ? html`<a href="${ctx.to(`/recommendations/#${id}`)}">${r.name}</a>` : r.name;
  return html`<figure class="quote ${cls}"><blockquote>${words.map((p) => html`<p>${lit(p)}</p>`)}</blockquote><figcaption><b>${name}</b><span>${r.role}</span><small>${icon('check', 15)}${sourceLabel(r)}, ${fmtDate(r.date)}</small></figcaption></figure>`;
};

const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** Video with captions and a transcript whose lines jump to that moment. */
export const video = (ctx, name, { id = 'video' } = {}) => {
  const { file, poster, width: w, height: h, title, note, chapters, seconds } = ctx.data.videoBy.get(name);
  const base = file.replace(/\.mp4$/, '');
  const cues = ctx.data.captions(`${base}.en.vtt`);
  return html`<div class="video" id="${id}"><div class="film"><video controls preload="none" playsinline width="${w}" height="${h}" poster="${ctx.asset(`img/${poster}`)}" aria-label="${title}" data-video><source src="${ctx.asset(`video/${file}`)}" type="video/mp4"><track kind="captions" srclang="en" label="English" src="${ctx.asset(`video/${base}.en.vtt`)}" default><a href="${ctx.asset(`video/${file}`)}">Download the video</a></video><button type="button" class="play-big" data-big-play hidden>${icon('play', 22)}<span>Play<span class="sr"> the video</span>, ${seconds < 55 ? `${Math.round(seconds)} sec` : `${Math.round(seconds / 60)} min`}</span></button></div>${note && html`<p class="video-note">${note}</p>`}${chapters && html`<ol class="chapters">${chapters.map((c) => html`<li><button type="button" data-seek="${c.at}"><time>${clock(c.at)}</time>${c.t}</button></li>`)}</ol>`}<details class="transcript"><summary>Read the transcript</summary><div>${cues.map((c) => html`<p><button type="button" data-seek="${c.start}" data-end="${c.end}"><time>${clock(c.start)}</time><span class="sr">Play from here</span></button><span>${c.text}</span></p>`)}</div></details></div>`;
};

export const skillChips = (ctx, ids) => html`<ul class="chips">${ids.map((id) => html`<li><a href="${ctx.to(`/skills/#${id}`)}">${ctx.data.skillBy.get(id).name}</a></li>`)}</ul>`;

/** Turns the content blocks of a case study into HTML. */
export const blocks = (ctx, items) => items.map((b) => {
  if (b.p) return html`<p>${ctx.md(b.p)}</p>`;
  if (b.list) return html`<ul class="dash">${b.list.map((x) => html`<li>${ctx.md(x)}</li>`)}</ul>`;
  if (b.steps) return html`<ol class="steps">${b.steps.map((s) => html`<li><b>${s.t}</b><span>${ctx.md(s.d)}</span></li>`)}</ol>`;
  if (b.visual) return visual(b.visual, ctx);
  if (b.note) return html`<p class="note">${ctx.md(b.note)}</p>`;
  if (b.tags) return html`<ul class="chips plain">${b.tags.map((t) => html`<li>${t}</li>`)}</ul>`;
  if (b.clients) return ctx.data.config.showClientNames ? html`<div class="companies" id="companies"><ul>${ctx.data.clients.names.map((n) => html`<li>${n}</li>`)}</ul><p class="note">${ctx.data.clients.note}</p></div>` : html`<p id="companies">The companies are named on request.</p>`;
  if (b.cite) return html`<div class="cite"><p><cite>${b.cite.title}</cite></p><p>${b.cite.authors}</p><p>${b.cite.venue}, ${fmtDate(b.cite.date, true)}</p><p>${ctx.link(b.cite.href, `DOI: ${b.cite.doi}`)}</p></div>`;
  throw new Error(`Unknown block: ${JSON.stringify(b).slice(0, 80)}`);
});

export const whatsapp = (ctx, text = '') => `https://wa.me/${ctx.data.profile.phoneDigits}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

export const contactButtons = (ctx, kind = 'plain') => {
  const p = ctx.data.profile;
  return html`<div class="btns">${button(ctx, `mailto:${p.email}`, 'Email me', kind === 'plain' ? 'white' : 'main', 'mail')}${ctx.data.config.bookingUrl && button(ctx, ctx.data.config.bookingUrl, 'Book a call', 'glass', 'calendar')}${button(ctx, whatsapp(ctx), 'WhatsApp', 'glass', 'whatsapp')}${button(ctx, p.links.linkedin, 'LinkedIn', 'glass', 'linkedin')}${button(ctx, '/resume/', 'Resume', 'glass', 'file')}</div>`;
};

/** "Available immediately, full time and remote. I can cover US, UK, European, Gulf or Australian hours." */
export const offer = (ctx) => { const a = ctx.data.profile.availability; return `${ctx.data.config.openToWork ? `${a.start}, ${a.offer}. ` : ''}${a.cover}`; };

/** The last band before the footer. */
export const contactBand = (ctx, { title = 'Have a role or a project in mind?', text } = {}) => {
  return html`<section class="band contact-band" aria-labelledby="talk"><div class="wrap"><h2 id="talk">${title}</h2><p class="lead">${text ?? offer(ctx)}</p>${contactButtons(ctx)}<p class="now" data-now hidden></p></div></section>`;
};

/** "GoHighLevel, HubSpot and Zapier" from skill ids */
export const skillNames = (ctx, ids) => list(ids.map((i) => ctx.data.skillBy.get(i).name));

export const metric = (m) => html`<div><dt>${m.t}</dt><dd>${/^\d{4,}$/.test(m.n) ? fmtNum(m.n) : m.n}</dd></div>`;
