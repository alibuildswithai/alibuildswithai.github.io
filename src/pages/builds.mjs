import { html } from '../lib.mjs';
import { icon } from '../icons.mjs';
import { pageHead, section, contactBand, more } from '../components.mjs';

const jump = (items) => html`<nav class="jump" aria-label="On this page"><ul>${items.map(([t, id]) => html`<li><a href="#${id}">${t}</a></li>`)}</ul></nav>`;

export default (ctx) => {
  const b = ctx.data.builds, t = ctx.data.page('builds'), intro = (k) => ctx.data.fill(b.intro[k]);
  const picture = (w) => { const [iw, ih] = ctx.data.imageSize(w.image), src = ctx.asset(`img/${w.image}`); return html`<a class="peek" href="${src}" data-zoom><img src="${src}" alt="${w.alt}" width="${iw}" height="${ih}" loading="lazy" decoding="async"><span>Screenshot${icon('zoom', 15)}</span></a>`; };
  const workflow = (w) => html`<article class="flow-card" id="wf-${w.id}"><h3>${w.name}</h3><p><b>${w.shows}.</b> ${w.what}</p><div class="canvas"><ol>${w.steps.map((s) => html`<li>${s}</li>`)}</ol>${picture(w)}${w.note && html`<p class="note">${w.note}</p>`}</div></article>`;
  const kind = { voice: ['wave', 'Voice'], text: ['chat', 'Text'], tool: ['route', 'Tool'] };
  return {
    path: '/builds/', title: t.title, ogTitle: t.share, description: t.description,
    body: html`${pageHead(ctx, { trail: [['Builds']], title: t.heading, lead: t.lead, extra: jump([['Workflows', 'workflows'], ['Patterns', 'patterns'], ['AI agents', 'agents'], ['Integrations', 'integrations'], ['Code', 'code'], ['Templates', 'templates']]) })}
${section('workflows', 'GoHighLevel workflows', html`<div class="flow-cards">${b.workflows.map(workflow)}</div>`, { intro: intro('workflows') })}
${section('patterns', 'What an automation can cover', html`<ol class="stages">${b.patterns.map((p) => html`<li><h3>${p.stage}</h3><ul>${p.items.map((i) => html`<li>${i}</li>`)}</ul></li>`)}</ol>`, { cls: 'tint', intro: intro('patterns') })}
${section('agents', 'AI voice and chat agents', html`<div class="agents">${b.agents.map((a) => html`<article><header><span class="face">${icon(kind[a.kind][0], 22)}</span><div><h3>${a.name}</h3><p class="for">${kind[a.kind][1]}. ${a.for}</p></div></header><p>${a.job}</p><p>${a.detail}</p>${a.href && more(ctx, a.href, 'Read the case')}</article>`)}</div>
<div class="two"><div><h3>How I build one</h3><ol class="steps">${b.agentMethod.map((s) => html`<li><b>${s.t}</b><span>${s.d}</span></li>`)}</ol></div><div class="rules"><h3>Rules I write into every prompt</h3><ul>${b.agentRules.map((r) => html`<li>${icon('check', 18)}<span>${r}</span></li>`)}</ul></div></div>`, { intro: intro('agents') })}
${section('integrations', 'Integrations', html`<ul class="links-map">${b.integrations.map((x) => html`<li><p class="pair-of"><b>${x.a}</b><span class="wire"><span class="sr"> connected with </span></span><b>${x.b}</b></p><p><span class="how">${x.how}.</span> ${x.d}</p></li>`)}</ul>`, { cls: 'tint' })}
${section('code', 'Code', html`<div class="code-cards">${b.code.map((c) => html`<article><h3>${c.name}</h3><p class="for">${c.size}</p><p>${c.d}</p><ul class="dash">${c.points.map((p) => html`<li>${p}</li>`)}</ul>${c.href && more(ctx, c.href, 'Read the case')}</article>`)}</div><p class="note">${b.codeNote}</p>`)}
${section('templates', 'Templates', html`<div class="code-cards">${b.templates.map((t) => html`<article><h3>${t.name}</h3><p>${t.d}</p>${t.href && html`<p>${ctx.link(t.href, html`${t.cta}${icon('out', 17)}`, 'more')}</p>`}</article>`)}</div>`, { cls: 'tint' })}
${contactBand(ctx, { title: 'Need something like this?' })}`,
  };
};
