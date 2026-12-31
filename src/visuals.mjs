// Charts and diagrams used inside case studies. Each is real text in HTML, so it can be
// read by people, screen readers, search engines and AI assistants alike.
import { html, raw, fmtNum } from './lib.mjs';
import { icon } from './icons.mjs';

const figure = (kind, caption, body, more = '') => html`<figure class="viz viz-${kind}${more && ' ' + more}">${caption && html`<figcaption>${caption}</figcaption>`}${body}</figure>`;
const tone = (t) => (t === 'good' ? ' good' : t === 'bad' ? ' bad' : '');

const V = {
  spans: (v) => figure('spans', v.caption, html`<dl>${v.rows.map((r) => html`<div><dt>${r.label}</dt><dd>${r.parts.map((p) => html`<span class="part${tone(r.tone)}${p.off ? ' off' : ''}${p.soft ? ' soft' : ''}" style="--w:${p.w}">${p.t}</span>`)}</dd></div>`)}</dl>`),

  flow: (v) => figure('flow', v.caption, html`<ol class="n${v.nodes.length}">${v.nodes.map((n, i) => html`<li class="${v.breakAt === i ? 'broken' : ''}"><b>${n.t}</b><span>${n.d}</span>${v.breakAt === i && html`<i class="cut">${icon('cross', 16)}<span class="sr">The fault is here</span></i>`}</li>`)}</ol>`, v.nodes.length > 4 ? 'tall' : ''),

  branches: (v) => figure('branches', v.caption, html`<div class="tree"><p class="root">${v.from}</p><ul>${v.to.map((b) => html`<li class="${tone(b.tone).trim()}"><b>${b.t}</b><span>${b.d}</span></li>`)}</ul></div>`),

  bars: (v) => {
    const max = v.max ?? Math.max(...v.rows.map((r) => r.value));
    const total = v.rows.reduce((a, r) => a + r.value, 0);
    return figure('bars', v.caption, html`<ul>${v.rows.map((r) => html`<li${!v.unit && !v.max && html` title="${r.label}: ${((r.value / total) * 100).toFixed(r.value / total > 0.995 || r.value / total < 0.02 ? 1 : 0)}% of ${fmtNum(total)}"`}><span class="l">${r.label}${r.note && html` <small>${r.note}</small>`}</span><span class="track"><i class="${tone(r.tone).trim()}${r.soft ? ' soft' : ''}" style="--v:${((r.value / max) * 100).toFixed(2)}%"></i><b>${fmtNum(r.value)}${v.unit ?? ''}</b></span></li>`)}</ul>`);
  },

  dots: (v) => figure('dots', v.caption, html`<p class="dots" role="img" aria-label="${v.on} of ${v.total}">${Array.from({ length: v.total }, (_, i) => html`<i class="${i < v.on ? 'on' : ''}"></i>`)}</p><p class="key"><span><i class="on"></i>${v.onLabel}</span><span><i></i>${v.offLabel}</span></p>`),

  table: (v, ctx) => figure('table', v.caption, html`<section class="scroll" tabindex="0" aria-label="${v.caption}"><table><thead><tr>${v.head.map((h) => html`<th scope="col">${h}</th>`)}</tr></thead><tbody>${v.rows.map((r) => html`<tr>${r.map((c, i) => (i ? html`<td data-l="${v.head[i]}">${ctx.md(c)}</td>` : html`<th scope="row">${ctx.md(c)}</th>`))}</tr>`)}</tbody></table></section>`),

  axis: (v) => figure('axis', v.caption, html`<ol>${v.points.map((p) => html`<li><span class="at">${p.at}</span><b>${p.t}</b></li>`)}</ol>`),

  merge: (v) => figure('merge', v.caption, html`<div class="merge"><ul class="from">${v.from.map((x) => html`<li>${x}</li>`)}</ul>${raw('<svg class="join" viewBox="0 0 80 180" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30C50 30 30 90 80 90M0 90H80M0 150C50 150 30 90 80 90"/></svg>')}<ol class="via">${v.via.map((x) => html`<li>${x}</li>`)}</ol><p class="to">${v.to}</p></div>`),

  sequence: (v) => figure('seq', v.caption, html`<section class="scroll" tabindex="0" aria-label="${v.caption}"><div class="seq" style="--n:${v.actors.length}"><div class="actors" aria-hidden="true">${v.actors.map((a) => html`<b>${a}</b>`)}</div><div class="lines" aria-hidden="true">${v.actors.map(() => html`<i></i>`)}</div><ol>${v.messages.map((m) => { const a = Math.min(m.from, m.to), b = Math.max(m.from, m.to); return html`<li class="${m.to < m.from ? 'left' : ''}${m.back ? ' back' : ''}${m.both ? ' both' : ''}"><span style="grid-column:${2 * a + 2}/${2 * b + 2}"><span class="route">${v.actors[m.from]} to ${v.actors[m.to]}: </span><b>${m.t}</b> <small>${m.d}</small></span></li>`; })}</ol></div></section>`),

  code: (v) => figure('code', v.caption, html`<div class="codebox"><p>${v.label}<button type="button" class="copy" data-copy-code hidden>${icon('copy', 16)}<span>Copy</span></button></p>${v.wrap ? html`<pre class="wrap"><code>${v.code.split('\n').map((line) => html`<span>${line}
</span>`)}</code></pre>` : html`<pre tabindex="0"><code>${v.code}</code></pre>`}</div>`),

  sms: (v) => {
    const plain = "Hi Dana, we can't reach you by phone. Is tomorrow at 10 AM still OK for your roof inspection? Reply YES to confirm.";
    const curly = plain.replace("'", '\u2019');
    const n = plain.length, parts = Math.ceil(n / 67);
    const row = (t, cap, max, count, cls) => html`<li class="${cls}"><p class="sms"><samp>${raw(t.split(/(['\u2019])/).map((c) => (/['\u2019]/.test(c) ? `<mark>${c}</mark>` : c)).join(''))}</samp></p><p class="count"><span class="segs">${Array.from({ length: count }, (_, i) => { const used = count === 1 ? n : i < count - 1 ? 67 : n - 67 * (count - 1); return html`<i style="--v:${((used / max) * 100).toFixed(0)}%"></i>`; })}</span><b>${cap}</b></p></li>`;
    return figure('sms', v.caption, html`<ul>${row(plain, html`${n} of 160 characters: sent as 1 part`, 160, 1, 'good')}${row(curly, html`Same ${n} characters, limit now 70: sent as ${parts} parts`, 67, parts, 'bad')}</ul>`);
  },

  image: (v, ctx) => shot(ctx, v),

  images: (v, ctx) => figure('images', v.caption, html`<div class="pair">${v.items.map((x) => (x.code
    ? html`<div class="codebox"><p>${x.label}, ${x.date}${ctx.link(`/assets/img/${x.src}`, 'Original screenshot', 'mini')}</p><pre tabindex="0"><code>${x.code}</code></pre></div>`
    : shot(ctx, x)))}</div>`),
};

/** A screenshot that opens larger in place, or as a plain image without scripts. */
export function shot(ctx, { src, alt, caption, cls = '', eager = false }) {
  const [w, h] = ctx.data.imageSize(src);
  return html`<figure class="viz shot ${cls}"><a href="${ctx.asset(`img/${src}`)}" data-zoom style="--w:${w}px"><img src="${ctx.asset(`img/${src}`)}" alt="${alt}" width="${w}" height="${h}"${eager ? '' : html` loading="lazy"`} decoding="async"><span class="zoom">${icon('zoom', 18)}<span class="sr">Open larger</span></span></a>${caption && html`<figcaption>${caption}</figcaption>`}</figure>`;
}

export const visual = (v, ctx) => {
  if (!V[v.kind]) throw new Error(`Unknown visual kind "${v.kind}"`);
  return V[v.kind](v, ctx);
};
export const visualKinds = Object.keys(V);
