// Role pages for recruiters, and the job match tool.
import { html, raw, withA } from '../lib.mjs';
import { icon } from '../icons.mjs';
import { pageHead, section, workCard, quote, skillChips, contactBand, button, more } from '../components.mjs';

export const hireIndex = (ctx) => { const t = ctx.data.page('hire'); return {
  path: '/hire/', title: t.title, ogTitle: t.share, description: t.description,
  body: html`${pageHead(ctx, { trail: [['Roles']], title: t.heading, lead: t.lead })}
<section class="band" aria-label="Roles"><div class="wrap"><ul class="roles tall">${ctx.data.roles.map((r) => html`<li><a href="${ctx.to(`/hire/${r.slug}/`)}"><b>${r.title}</b><span>Also: ${r.also.slice(0, 4).join(', ')}</span>${icon('arrow', 24)}</a></li>`)}</ul></div></section>
<section class="band tint" aria-labelledby="own"><div class="wrap"><h2 id="own">Have the job post in front of you?</h2><p class="intro">Paste it into the match tool and see the fit line by line.</p><div class="btns">${button(ctx, '/match/', 'Check a job post', 'main', 'search')}</div></div></section>${contactBand(ctx)}`,
}; };

export const rolePage = (ctx, r) => {
  const steps = (m) => html`<div><h2>${m.title}</h2><ol class="steps">${m.steps.map((s) => html`<li><b>${s.t}</b><span>${s.d}</span></li>`)}</ol></div>`;
  return {
    path: `/hire/${r.slug}/`, og: `hire-${r.slug}`, title: `${r.seo.title} | Ali Hassan`, ogTitle: `Hiring ${withA(r.title)}? Ali Hassan`, description: r.seo.description, role: r,
    body: html`${pageHead(ctx, { trail: [['Roles', '/hire/'], [r.title]], title: r.title, lead: r.lead, art: quote(ctx, r.quote.id, { text: r.quote.text, cls: 'on-sky' }), extra: html`<div class="btns">${button(ctx, '/resume/', 'Resume', 'white', 'file')}${button(ctx, '/contact/', 'Talk to me', 'glass', 'mail')}</div>` })}
${section('evidence', 'What the job needs, and what I have', html`<ul class="evidence">${r.evidence.map((e) => html`<li><h3>${e.need}</h3><p>${e.have}</p>${more(ctx, e.href, 'See the proof')}</li>`)}</ul>`)}
${r.method && html`<section class="band peach" aria-label="How I would work"><div class="wrap two">${steps(r.method)}${steps(r.plan)}</div></section>`}
${section('work', 'Work that shows it', html`<div class="cards${r.work.length % 3 ? ' pairs' : ''}">${r.work.map((s) => workCard(ctx, ctx.data.workBy.get(s)))}</div>`, { cls: 'tint' })}
${section('skills', 'Skills for this role', html`${skillChips(ctx, r.skills)}<div class="honest"><h3>Worth knowing before we talk</h3><p>${r.honest}</p></div><p class="also">I also fit these titles: ${r.also.join(', ')}.</p>`)}
${contactBand(ctx, { title: 'Want to talk about the role?' })}`,
  };
};

export const matchPage = (ctx) => {
  const { skills: s, match: m } = ctx.data, t = ctx.data.page('match');
  const levels = Object.fromEntries(s.levels.map((l) => [l.id, l.name]));
  const link = (ref) => { const p = ctx.data.proof(ref); return [p.label, ctx.to(p.href)]; };
  // "GoHighLevel (GHL)" is also looked for as "GoHighLevel" and as "GHL"
  const words = (x) => { const [, before, inside] = /^(.+?) \((.+)\)$/.exec(x.name) ?? []; return [...new Set([before, inside, ...x.aliases].filter(Boolean).map((w) => w.toLowerCase()))]; };
  const data = {
    skills: s.items.map((x) => ({ i: x.id, n: x.name, a: words(x), v: x.level, l: levels[x.level], ...(x.ambiguous && { m: 1 }), ...(x.note && { o: x.note }), p: x.proof.slice(0, 2).map(link) })),
    langs: s.languages.map((x) => ({ n: x.name, a: words(x), s: x.say })),
    not: s.notYet.map((x) => ({ n: x.name, a: words(x), s: x.say, r: x.near.map((i) => [ctx.data.skillBy.get(i).name, ctx.to(`/skills/#${i}`)]) })),
    rules: m.rules.map((r) => ({ a: r.any, s: ctx.data.fill(r.say), t: r.tone, h: r.href && ctx.to(r.href) })),
    years: ctx.md(ctx.data.fill(m.years)).__html,
    sample: m.sample,
    hire: ctx.to('/hire/'),
    skillsPage: ctx.to('/skills/'),
  };
  return {
    path: '/match/', title: t.title, ogTitle: t.share, description: t.description,
    body: html`${pageHead(ctx, { trail: [['Check a job post']], title: t.heading, lead: t.lead })}
<section class="band" aria-label="Job match tool"><div class="wrap match-grid"><form data-match hidden><label for="post">Job post</label><textarea id="post" rows="16" placeholder="Paste the whole job description here"></textarea><div class="btns"><button class="btn main" type="submit">${icon('search', 19)}<span>Check the fit</span></button><button class="btn line" type="button" data-sample><span>Try an example</span></button><button class="btn line" type="button" data-clear><span>Clear</span></button></div><p class="quiet">The text stays in this browser tab. Nothing is sent or saved.</p></form><div class="match-out" data-match-out aria-live="polite"><div class="empty"><h2>Your result appears here</h2><p>It looks for ${s.items.length} skills and tools, plus hours, location, experience and languages. It matches words, so treat it as a quick first look. The links lead to the real evidence.</p><noscript><p>This tool needs JavaScript. The <a href="${ctx.to('/hire/')}">role pages</a> show the same evidence.</p></noscript></div></div></div></section>${contactBand(ctx, { title: 'Good fit? Let me know' })}`,
    scripts: html`<script type="application/json" id="match-data">${raw(JSON.stringify(data).replace(/</g, '\\u003c'))}</script><script src="${ctx.asset('match.js')}" defer></script>`,
  };
};
