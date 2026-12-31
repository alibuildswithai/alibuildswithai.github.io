import { html, raw, fmtDate } from '../lib.mjs';
import { icon } from '../icons.mjs';
import { cover } from '../art.mjs';
import { pageHead, workCard, blocks, quote, skillChips, video, contactBand, metric, topicName, topicList, more } from '../components.mjs';

export const workIndex = (ctx) => {
  const { work, builds } = ctx.data;
  const t0 = ctx.data.page('work');
  // A topic gets a filter only if it shows a different set of cases from the ones before it
  const set = (t) => work.filter((w) => w.topics.includes(t)).map((w) => w.slug).join();
  const used = topicList.filter((t, i) => set(t) && topicList.findIndex((x) => set(x) === set(t)) === i);
  return {
    path: '/work/', title: t0.title, ogTitle: t0.share, description: t0.description,
    body: html`${pageHead(ctx, { trail: [['Work']], title: t0.heading, lead: t0.lead })}
<section class="band" aria-label="All case studies"><div class="wrap"><div class="filters" data-filter="topics" hidden><button type="button" aria-pressed="true" data-value="">All <small>${work.length}</small></button>${used.map((t) => html`<button type="button" aria-pressed="false" data-value="${t}">${topicName(t)} <small>${work.filter((w) => w.topics.includes(t)).length}</small></button>`)}</div><p class="sr" role="status" data-filter-status></p><div class="cards" data-filter-list>${work.map((w, i) => workCard(ctx, w, 2, i === 0 ? 'feature' : ''))}</div></div></section>
<section class="band tint" aria-labelledby="short"><div class="wrap"><div class="sec-top"><h2 id="short">Shorter projects</h2></div><dl class="shorts">${builds.short.map((s) => html`<div><dt>${s.t}</dt><dd>${ctx.md(s.d)}</dd></div>`)}</dl></div></section>${contactBand(ctx)}`,
  };
};

export const casePage = (ctx, w) => {
  const { workBy, roleBy, work } = ctx.data;
  const i = work.indexOf(w);
  const next = work[(i + 1) % work.length];
  const facts = [['Client', w.client], ['My part', w.part], ['When', w.period ?? fmtDate(w.date, true)], ['Status', w.state]];
  return {
    path: `/work/${w.slug}/`, og: `work-${w.slug}`, type: 'article', title: `${w.seo.title} | Ali Hassan`.length <= 62 ? `${w.seo.title} | Ali Hassan` : w.seo.title, ogTitle: w.title, description: w.seo.description, work: w,
    body: html`<article class="case">${pageHead(ctx, { trail: [['Work', '/work/'], [w.short]], title: w.title, lead: w.lead, cls: 'case-head', art: html`<div class="case-art" style="view-transition-name:art-${w.slug}">${raw(cover(w.art, `h-${w.slug}`))}</div>` })}
<div class="band"><div class="wrap case-grid"><aside class="case-side" aria-label="Project facts"><dl class="facts">${facts.map(([t, d]) => html`<div><dt>${t}</dt><dd>${d}</dd></div>`)}</dl></aside>
<div class="case-main"><dl class="metrics">${w.metrics.map(metric)}</dl>${w.video && html`<section class="case-video" aria-label="Video">${video(ctx, w.video)}</section>`}${w.sections.map((s) => html`<section><h2>${s.h}</h2>${blocks(ctx, s.blocks)}</section>`)}${(w.quotes ?? []).map((q) => quote(ctx, q.id, { text: q.text }))}
<div class="case-end"><div><h2>Skills used</h2>${skillChips(ctx, w.skills)}</div>${w.roles?.length > 0 && html`<div><h2>If you're hiring for this</h2><ul class="links">${w.roles.map((r) => html`<li>${more(ctx, `/hire/${r}/`, roleBy.get(r).title)}</li>`)}</ul></div>`}</div></div></div></div></article>
<section class="band tint" aria-labelledby="related"><div class="wrap"><div class="sec-top"><h2 id="related">Related work</h2>${more(ctx, '/work/', 'All case studies')}</div><div class="cards">${w.related.map((s) => workCard(ctx, workBy.get(s)))}</div><p class="up-next"><span>Next case study</span> <a href="${ctx.to(`/work/${next.slug}/`)}">${next.title}${icon('arrow', 20)}</a></p></div></section>${contactBand(ctx, { title: 'Have a problem like this one?' })}`,
  };
};
