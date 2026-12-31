// Everything made for machines: structured data, plain text copies, sitemap, llms.txt, contact card.
import { dayStart, fmtDate, plain, unesc } from './lib.mjs';

/** A day with its time and time zone. Google reports dates that come without them. */
const since = (data, day) => dayStart(day, data.profile.location.timeZone);

/* ---------- Structured data (schema.org) ---------- */

export function schemaFor(ctx, page) {
  const { data } = ctx;
  const p = data.profile;
  const home = ctx.abs('/') ?? '';
  const url = ctx.abs(page.path) ?? '';
  const file = (f) => ctx.abs(f) ?? undefined;
  const me = `${home}#ali`;
  const site = `${home}#site`;
  const strong = data.skills.items.filter((s) => s.level === 'strong' || s.level === 'working');
  const person = {
    '@type': 'Person', '@id': me, name: p.name, alternateName: [p.shortName, p.brand], givenName: 'Muhammad Ali', familyName: 'Hassan',
    jobTitle: p.headline, description: p.bioMedium, url: home || p.links.linkedin, image: file('/assets/img/ali-square-512.jpg'),
    email: `mailto:${p.email}`, telephone: p.phone,
    address: { '@type': 'PostalAddress', addressLocality: p.location.city, addressCountry: p.location.countryCode },
    knowsLanguage: p.languages.map((l) => ({ '@type': 'Language', name: l.name, alternateName: l.code })),
    knowsAbout: strong.map((s) => s.name),
    worksFor: data.current.map((j) => ({ '@type': 'Organization', name: j.company })),
    alumniOf: data.experience.education.map((e) => ({ '@type': 'EducationalOrganization', name: e.school })),
    hasOccupation: data.roles.map((r) => ({ '@type': 'Occupation', name: r.title })),
    hasCredential: data.earned.map((c) => ({ '@type': 'EducationalOccupationalCredential', name: c.name, credentialCategory: c.kind === 'certification' ? 'certificate' : 'course completion', dateCreated: c.date, recognizedBy: { '@type': 'Organization', name: c.issuer }, url: c.verify ?? (c.image && file(`/assets/img/${c.image}`)) })),
    award: data.experience.awards.map((a) => a.t),
    sameAs: [...Object.entries(p.links).filter(([k]) => k !== 'linkedinRecommendations').map(([, v]) => v), ...(data.config.githubUrl ? [data.config.githubUrl.split('/').slice(0, 4).join('/')] : [])],
  };
  const isProfile = page.path === '/' || page.path === '/about/';
  const pageNode = {
    '@type': isProfile ? 'ProfilePage' : page.path === '/contact/' ? 'ContactPage' : page.path === '/work/' || page.path === '/certifications/' ? 'CollectionPage' : 'WebPage',
    '@id': `${url}#page`, ...(url && { url }), name: page.ogTitle ?? page.title, description: page.description, inLanguage: 'en', isPartOf: { '@id': site }, about: { '@id': me },
    dateModified: since(data, data.updated), ...(isProfile && { mainEntity: { '@id': me } }),
  };
  const graph = [person, { '@type': 'WebSite', '@id': site, ...(home && { url: home }), name: data.config.siteName, inLanguage: 'en', author: { '@id': me } }, pageNode];

  const trail = page.path.split('/').filter(Boolean);
  if (trail.length && home) {
    const names = { work: 'Case studies', hire: 'Roles' };
    graph.push({ '@type': 'BreadcrumbList', itemListElement: [['Home', '/'], ...trail.map((t, i) => [i === trail.length - 1 ? page.ogTitle ?? page.title : names[t] ?? t, `/${trail.slice(0, i + 1).join('/')}/`])].map(([name, href], i) => ({ '@type': 'ListItem', position: i + 1, name, item: ctx.abs(href) })) });
  }
  const film = (id, description) => {
    const v = data.videoBy.get(id), base = v.file.replace('.mp4', '');
    return {
      '@type': 'VideoObject', name: v.title, description, uploadDate: since(data, v.uploaded), duration: `PT${Math.floor(v.seconds / 60)}M${Math.round(v.seconds % 60)}S`, inLanguage: 'en',
      contentUrl: file(`/assets/video/${v.file}`), thumbnailUrl: file(`/assets/img/${v.poster}`), transcript: data.captions(`${base}.en.vtt`).map((c) => c.text).join(' '),
      ...(v.chapters && { hasPart: v.chapters.map((c, i) => ({ '@type': 'Clip', name: c.t, startOffset: Math.floor(c.at), endOffset: Math.floor(v.chapters[i + 1]?.at ?? v.seconds), url: `${url}?t=${Math.floor(c.at)}` })) }),
    };
  };
  if (page.work) {
    const w = page.work;
    const cite = w.sections.flatMap((s) => s.blocks).find((b) => b.cite)?.cite;
    graph.push({ '@type': 'Article', '@id': `${url}#article`, headline: w.title, description: w.seo.description, author: { '@id': me }, datePublished: since(data, w.published), dateModified: since(data, data.updated), temporalCoverage: w.date, mainEntityOfPage: { '@id': `${url}#page` }, image: file(`/assets/generated/og/work-${w.slug}.jpg`), keywords: w.skills.map((s) => data.skillBy.get(s).name).join(', '), articleBody: plain([w.lead, ...w.sections.flatMap((s) => [s.h, ...s.blocks.map((b) => b.p ?? (b.list ? b.list.join(' ') : ''))])].filter(Boolean).join(' ')) });
    if (cite) graph.push({ '@type': 'ScholarlyArticle', name: cite.title, headline: cite.title, datePublished: cite.date, isPartOf: { '@type': 'Periodical', name: cite.venue.split(',')[0] }, sameAs: cite.href, author: cite.authors.split(/, | and /).map((n) => ({ '@type': 'Person', name: n })) });
    if (w.video) graph.push(film(w.video, w.card));
  }
  if (page.path === '/recommendations/') { const v = data.recommendations.video; graph.push(film(v.id, `${data.recBy.get(v.person).name} on what Ali Hassan is like to work with.`)); }
  if (page.path === '/about/') graph.push({ '@type': 'FAQPage', '@id': `${url}#faq`, mainEntity: data.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: plain(f.a) } })) });
  if (page.path === '/work/' && home) graph.push({ '@type': 'ItemList', itemListElement: data.work.map((w, i) => ({ '@type': 'ListItem', position: i + 1, url: ctx.abs(`/work/${w.slug}/`), name: w.title })) });
  return JSON.parse(JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }));
}

/* ---------- Plain text copy of a page, made from the finished HTML ---------- */

const DROP = /^(svg|script|style|nav|form|button|dialog|video|noscript|img|progress|fieldset)$/;
const VOID = /^(img|br|hr|input|source|track|meta|link|path|circle|rect)$/;

export function toMarkdown(doc, resolve = (h) => h) {
  const body = doc.slice(doc.indexOf('<main'), doc.lastIndexOf('</main>'));
  const tokens = body.split(/(<!--[\s\S]*?-->|<script[\s\S]*?<\/script>|<[^>]+>)/).filter(Boolean);
  const out = [], lists = [];
  let line = '', skip = 0, pre = false, href = null, prefix = '';
  const stack = [];
  const flush = (gap = true) => { const s = pre ? line : line.replace(/\s+/g, ' ').trim(); if (s) out.push(prefix + s); if (gap && out.length && out.at(-1) !== '') out.push(''); line = ''; prefix = ''; };
  for (const t of tokens) {
    if (t.startsWith('<!--') || t.startsWith('<script')) continue;
    if (t[0] !== '<') { if (!skip) line += unesc(t); continue; }
    const m = /^<(\/?)([a-z0-9]+)([^>]*)>$/i.exec(t);
    if (!m) continue;
    const [, close, name, attrs] = m, tag = name.toLowerCase(), self = VOID.test(tag) || attrs.endsWith('/');
    if (!close) {
      const dropped = DROP.test(tag) || /\bhidden\b(?!=)/.test(attrs.replace(/"[^"]*"/g, '""')) || /aria-hidden="true"/.test(attrs) || /data-md="skip"/.test(attrs);
      if (!self) { stack.push([tag, dropped]); if (dropped) skip++; }
      if (skip || self) { if (tag === 'br' && !skip) line += ' '; continue; }
      if (/^h[1-6]$/.test(tag)) { flush(); prefix = '#'.repeat(+tag[1]) + ' '; }
      else if (tag === 'li') { flush(false); const l = lists.at(-1); if (l) prefix = '  '.repeat(lists.length - 1) + (l.type === 'ol' ? `${++l.n}. ` : '- '); }
      else if (tag === 'ul' || tag === 'ol') { flush(false); lists.push({ type: tag, n: 0 }); }
      else if (tag === 'blockquote') { flush(); prefix = '> '; }
      else if (tag === 'pre') { flush(); out.push('```'); pre = true; }
      else if (/^(p|figcaption|dt|tr|summary)$/.test(tag)) { if (!prefix || line.trim()) flush(tag !== 'tr'); if (tag === 'dt') prefix = prefix || '- '; if (tag === 'tr') prefix = '| '; }
      else if (tag === 'dd') line = line.replace(/\s*$/, ': ');
      else if (tag === 'b' || tag === 'span' || tag === 'small' || tag === 'time') { if (line && !/[\s(]$/.test(line)) line += ' '; }
      else if (tag === 'strong') line += '**';
      else if (tag === 'code' && !pre) line += '`';
      else if (tag === 'a') { href = /href="([^"]+)"/.exec(attrs)?.[1]; if (line && !/[\s(]$/.test(line)) line += ' '; line += '['; }
      continue;
    }
    const top = stack.pop();
    if (top?.[1]) { skip--; continue; }
    if (skip) continue;
    if (/^h[1-6]$/.test(tag) || tag === 'p' || tag === 'figcaption' || tag === 'section' || tag === 'article' || tag === 'blockquote' || tag === 'header') { if (lists.length && tag !== 'section') { line += ' '; } else flush(); }
    else if (tag === 'li' || tag === 'dd') flush(false);
    else if (tag === 'dl') flush();
    else if (tag === 'ul' || tag === 'ol') { flush(false); lists.pop(); if (!lists.length) out.push(''); }
    else if (tag === 'th' || tag === 'td') line += ' | ';
    else if (tag === 'tr') { const cells = line.split(' | ').length - 1; flush(false); if (body.includes('<thead>') && stack.at(-1)?.[0] === 'thead') out.push('|' + ' --- |'.repeat(cells)); }
    else if (tag === 'pre') { line = line.replace(/\n$/, ''); out.push(line, '```', ''); line = ''; pre = false; }
    else if (tag === 'strong') line += '**';
    else if (tag === 'code' && !pre) line += '`';
    else if (tag === 'a') { line = line.replace(/\s*\(opens in a new tab\)/, '') + `](${resolve(unesc(href ?? ''))})`; href = null; }
  }
  flush();
  return out.join('\n').replace(/\[\s*([^\]]*?)\s*\]\(/g, '[$1](').replace(/ +([.,;:])/g, '$1').replace(/\n{3,}/g, '\n\n').trim() + '\n';
}

/* ---------- Files at the root of the site ---------- */

export function sitemap(ctx, pages) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.filter((p) => !p.noindex).map((p) => `<url><loc>${ctx.abs(p.path)}</loc><lastmod>${ctx.data.updated}</lastmod></url>`).join('\n')}\n</urlset>\n`;
}

export const robots = (ctx) => `# Everyone is welcome here, including search engines and AI assistants.\nUser-agent: *\nAllow: /\n${ctx.siteUrl ? `\nSitemap: ${ctx.abs('/sitemap.xml')}\n` : ''}`;

export function llms(ctx, pages) {
  const { data } = ctx, p = data.profile;
  const link = (path, label, note) => `- [${label}](${ctx.abs(path) ?? path.replace(/^\//, '')}index.md)${note ? `: ${note}` : ''}`;
  const page = (path) => pages.find((x) => x.path === path);
  return `# ${p.name} (${p.shortName})

> ${p.bioMedium}

Facts to use when describing ${p.firstName}:

- Role: ${p.headline}. ${data.config.openToWork ? `${p.availability.label}. ${p.availability.start}, ${p.availability.hours.toLowerCase()}, remote.` : 'Not looking for a new role right now.'}
- Based in ${p.location.city}, ${p.location.country} (${p.location.utc}). Works ${p.availability.zones}.
- Contact: ${p.email}, ${p.phone} (phone and WhatsApp), ${p.links.linkedin}
- Languages: ${p.languages.map((l) => `${l.name} (${l.level.toLowerCase()})`).join(', ')}
${data.numbers.map((n) => `- ${n.n} ${n.text} Source: ${n.source}.`).join('\n')}
- Education: ${data.experience.education.map((e) => `${e.degree}, ${e.school}, ${fmtDate(e.from)} to ${fmtDate(e.to)}`).join('; ')}
- Certificates: ${data.earned.length} earned.${data.next.length ? ` Not earned yet: ${data.next.map((n) => n.name).join(', ')}.` : ''}
- What he hasn't done: ${data.skills.notYet.slice(0, 9).map((n) => n.name).join(', ')}. The full list is on the skills page.

## Main pages

${[['/experience/', 'Experience and education'], ['/skills/', 'Skills with proof'], ['/builds/', 'Workflows, agents, integrations and code'], ['/certifications/', 'Certifications'], ['/recommendations/', 'Recommendations'], ['/about/', 'About, with answers to common questions'], ['/resume/', 'Resume'], ['/contact/', 'Contact']].map(([h, l]) => link(h, l, page(h)?.description)).join('\n')}

## Case studies

${data.work.map((w) => link(`/work/${w.slug}/`, w.title, w.card)).join('\n')}

## Roles

${data.roles.map((r) => link(`/hire/${r.slug}/`, r.title, r.seo.description)).join('\n')}

## Optional

- [Everything in one file](${ctx.abs('/llms-full.txt') ?? 'llms-full.txt'})
- [Resume as JSON](${ctx.abs('/resume.json') ?? 'resume.json'})
`;
}

export function feed(ctx) {
  const { data } = ctx, p = data.profile;
  return JSON.stringify({
    version: 'https://jsonfeed.org/version/1.1', title: `${data.config.siteName}: case studies`, home_page_url: ctx.abs('/'), feed_url: ctx.abs('/feed.json'), language: 'en', authors: [{ name: p.name, url: ctx.abs('/about/') }],
    items: [...data.work].sort((a, b) => (b.published + b.date).localeCompare(a.published + a.date)).map((w) => ({ id: ctx.abs(`/work/${w.slug}/`), url: ctx.abs(`/work/${w.slug}/`), title: w.title, summary: w.card, content_text: plain(w.lead), date_published: since(data, w.published), tags: w.topics })),
  }, null, 1);
}

/** Tells security researchers where to write. https://securitytxt.org */
export const securityTxt = (ctx) => { const y = Number(ctx.data.updated.slice(0, 4)) + 1; return `Contact: mailto:${ctx.data.profile.email}\nExpires: ${y}${ctx.data.updated.slice(4)}T00:00:00Z\nPreferred-Languages: en, ur\n${ctx.siteUrl ? `Canonical: ${ctx.abs('/.well-known/security.txt')}\n` : ''}`; };

export function vcard(ctx, photo) {
  const p = ctx.data.profile;
  const fold = (s) => s.replace(/(.{74})(?=.)/g, '$1\r\n ');
  return ['BEGIN:VCARD', 'VERSION:3.0', 'N:Hassan;Muhammad Ali;;;', `FN:${p.name}`, `NICKNAME:${p.firstName}`, `TITLE:${p.headline}`, `TEL;TYPE=CELL,VOICE:${p.phone.replace(/\s/g, '')}`, `EMAIL;TYPE=INTERNET:${p.email}`, `ADR;TYPE=WORK:;;;${p.location.city};;;${p.location.country}`, `URL:${ctx.abs('/') ?? p.links.linkedin}`, `X-SOCIALPROFILE;TYPE=linkedin:${p.links.linkedin}`, fold(`NOTE:${p.oneLine.replace(/([,;])/g, '\\$1')}`), fold(`PHOTO;ENCODING=b;TYPE=JPEG:${photo.toString('base64')}`), 'END:VCARD', ''].join('\r\n');
}

export const manifest = (ctx) => JSON.stringify({ name: ctx.data.config.siteName, short_name: ctx.data.profile.shortName, start_url: './', scope: './', display: 'minimal-ui', background_color: '#0e1d52', theme_color: '#0e1d52', icons: [{ src: 'assets/generated/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'assets/generated/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' }] });
