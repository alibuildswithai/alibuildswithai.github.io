// Compares a job post with the skills list. Runs only in the visitor's browser.
(() => {
  'use strict';
  const d = document, $ = (s, el = d) => el.querySelector(s);
  const data = JSON.parse($('#match-data').textContent);
  const form = $('[data-match]'), box = $('#post'), out = $('[data-match-out]'), empty = out.innerHTML;
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const nice = (s) => esc(s).replace(/'/g, '\u2019');
  const re = (word) => new RegExp(`(?<![a-z0-9+#&])${word.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '[ -]')}(?:'s|s)?(?![a-z0-9+#])`, 'g');

  /** Names that are also normal words (Make, Slack) count only when they are used as a name. */
  const isName = (text, at, word) => {
    if (!/[A-Z]/.test(text[at])) return false;
    const before = text.slice(Math.max(0, at - 14), at), after = text.slice(at + word.length, at + word.length + 6);
    return /[,/(&|+:]\s*$|\b(and|or|with|via|using|in|on|like|use|as)\s+$/i.test(before) || /^(\.com|\s*[,/)&|+]|\s+(and|or)\b|\s*$|\s*[.\n])/.test(after);
  };

  function analyse(source) {
    const text = source.replace(/[\u2018\u2019]/g, "'").replace(/[\u2010-\u2015]/g, '-');
    let rest = text.toLowerCase();
    const words = [];
    const add = (kind, item, names) => names.forEach((w) => words.push({ kind, item, w }));
    data.skills.forEach((s) => add('have', s, [s.n, ...s.a]));
    data.langs.forEach((s) => add('lang', s, [s.n, ...s.a]));
    data.not.forEach((s) => add('not', s, [s.n, ...s.a]));
    words.sort((a, b) => b.w.length - a.w.length);
    const found = new Map();
    for (const { kind, item, w } of words) {
      const r = re(w);
      for (let m; (m = r.exec(rest));) {
        if (item.m && /^[a-z]+$/i.test(w) && !isName(text, m.index, w)) continue;
        if (!found.has(item)) found.set(item, { kind, item, at: m.index });
        // Hide it, so "voice AI" isn't counted again as "AI"
        rest = rest.slice(0, m.index) + '\u0001'.repeat(m[0].length) + rest.slice(m.index + m[0].length);
      }
    }
    const all = [...found.values()].sort((a, b) => a.at - b.at), low = text.toLowerCase();
    const rules = data.rules.filter((x) => x.a.some((w) => re(w).test(low)));
    const years = /(?:at least |minimum (?:of )?)?(\d{1,2})(?:\s*(?:-|to)\s*\d{1,2})?\s*(\+)?\s*(?:years?|yrs?)\b(?=[^.\n]{0,60}(?:experience|building|working|in |with |as |of ))/i.exec(text);
    return { have: all.filter((x) => x.kind === 'have').map((x) => x.item), langs: all.filter((x) => x.kind === 'lang').map((x) => x.item), not: all.filter((x) => x.kind === 'not').map((x) => x.item), good: rules.filter((x) => x.t !== 'gap'), gaps: rules.filter((x) => x.t === 'gap'), years: years && Number(years[1]) > 1 ? years[1] + (years[2] ?? '') : '' };
  }

  const ICON = { yes: 'M4 12.5l5 5L20 6.5', gap: 'M12 5v9M12 19v.01' };
  const row = (tone, body) => `<li class="${tone}"><svg class="i" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON[tone]}"/></svg><div>${body}</div></li>`;
  const links = (list) => list.map(([t, h]) => `<a href="${esc(h)}">${nice(t)}</a>`).join('');

  function render(post) {
    if (!post.trim()) { out.innerHTML = empty; return; }
    const r = analyse(post);
    const gaps = [...r.gaps.map((x) => nice(x.s)), ...(r.years ? [data.years.replace('{n}', r.years)] : []), ...r.not.map((x) => `<b>${nice(x.n)}</b>: ${x.s ? nice(x.s) : `not used yet. ${x.r.length ? `The nearest I have: ${links(x.r)}` : ''}`}`)];
    const n = r.have.length + r.not.length;
    let h = `<h2>${n ? `${r.have.length} of the ${n} skills I recognise are ones I have` : 'I couldn\u2019t find skills I recognise'}</h2><p>${n ? 'It only matches words, so read the links before you decide.' : 'Try pasting the requirements part of the post, or look at the <a href="../hire/">role pages</a>.'}</p>`.replace('../hire/', data.hire);
    if (r.have.length) h += `<h3>What I have</h3><ul>${r.have.map((x) => row('yes', `<b>${nice(x.n)}</b> <span>${nice(x.l)}</span><br>${x.p.length ? links(x.p) : `<span>${nice(x.o ?? '')}</span>`}`)).join('')}</ul>`;
    const also = [...r.good.map((x) => nice(x.s) + (x.h ? ` <a href="${esc(x.h)}">See more</a>` : '')), ...r.langs.map((x) => nice(x.s))];
    if (also.length) h += `<h3>The rest of the post</h3><ul>${also.map((x) => row('yes', x)).join('')}</ul>`;
    if (gaps.length) h += `<h3>Worth knowing before we talk</h3><ul>${gaps.map((x) => row('gap', x)).join('')}</ul>`;
    if (n) h += `<div class="btns"><button class="btn line" type="button" data-copy-result><span>Copy this result</span></button></div>`;
    out.innerHTML = h;
    const b = $('[data-copy-result]', out);
    if (b) b.addEventListener('click', () => window.copyText([`Ali Hassan and this job post`, `Has: ${r.have.map((x) => x.n).join(', ')}`, also.length && [...r.good, ...r.langs].map((x) => x.s).join('\n'), gaps.length && `Worth knowing: ${$$text(gaps)}`, location.protocol.startsWith('http') && `Proof: ${new URL(data.skillsPage, location.href).href}`].filter(Boolean).join('\n\n'), b));
  }
  const $$text = (list) => { const t = d.createElement('div'); return list.map((x) => { t.innerHTML = x; return t.textContent; }).join('\n'); };

  form.addEventListener('submit', (e) => { e.preventDefault(); render(box.value); if (innerWidth < 900) out.scrollIntoView(); });
  $('[data-sample]').addEventListener('click', () => { box.value = data.sample; render(box.value); });
  $('[data-clear]').addEventListener('click', () => { box.value = ''; render(''); box.focus(); });
  let sent = '';
  try { sent = sessionStorage.getItem('job-post') ?? ''; sessionStorage.removeItem('job-post'); } catch { /* private window */ }
  if (sent.trim()) { box.value = sent; render(sent); }
  form.hidden = false;
})();
