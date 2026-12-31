// One resume, five versions: web page, print (PDF), Word, plain text and JSON.
import { html, raw, esc, fmtDate } from './lib.mjs';
import { icon } from './icons.mjs';
import { pageHead, button, contactBand } from './components.mjs';
import { makeDocx } from './docx.mjs';

export const RESUME_FILE = 'Muhammad-Ali-Hassan-Resume';
const range = (a, b) => `${fmtDate(a)} - ${b === 'present' ? 'Present' : fmtDate(b)}`;

/** Everything the versions need, in reading order. */
export function resumeModel(data, siteUrl) {
  const { profile: p, resume: r } = data;
  const site = siteUrl ? siteUrl.replace(/^https?:\/\//, '').replace(/\/$/, '') : '';
  const certs = data.earned.filter((c) => c.resume);
  const issuers = [...new Set(certs.map((c) => c.issuer))];
  return {
    name: p.name, headline: r.headline, subhead: r.subhead,
    contact: [
      { t: `${p.location.city}, ${p.location.country} (${p.location.utc})` },
      { t: p.phone, href: `tel:+${p.phoneDigits}` },
      { t: p.email, href: `mailto:${p.email}` },
      { t: p.links.linkedin.replace('https://www.', ''), href: p.links.linkedin },
      ...(site ? [{ t: site, href: siteUrl }] : []),
    ],
    summary: r.summary,
    skills: [...r.skills, { t: 'Languages', d: p.languages.map((l) => `${l.name} (${l.level.toLowerCase()})`).join(', ') }],
    experience: r.experience.map((e) => ({ ...e, when: range(e.from, e.to) })),
    other: r.other,
    projects: r.projects,
    education: r.education.map((e) => ({ ...e, when: range(e.from, e.to) })),
    publication: r.publication,
    certs: issuers.map((i) => ({ issuer: i, items: certs.filter((c) => c.issuer === i).map((c) => ({ t: c.name, href: c.verify, year: c.date.slice(0, 4) })) })),
    availability: `${p.availability.start}. ${p.availability.hours}, ${p.availability.zones}.`,
  };
}

const a = (x) => (x.href ? html`<a href="${x.href}">${x.t}</a>` : x.t);

/** The resume itself, used on the page and in the PDF. */
const sheet = (m, h) => {
  const H = (t) => raw(`<h${h}>${esc(t)}</h${h}>`);
  return html`<header><p class="r-name">${m.name}</p><p class="r-head">${m.headline}</p><p class="r-sub">${m.subhead}</p><p class="r-contact">${m.contact.map((c, i) => html`${i > 0 && html` <span>|</span> `}${a(c)}`)}</p></header>
<section>${H('Summary')}<p>${m.summary}</p></section>
<section class="r-skills">${H('Skills')}${m.skills.map((s) => html`<p><b>${s.t}:</b> ${s.d}</p>`)}</section>
<section>${H('Experience')}${m.experience.map((e) => html`<div class="r-job"><p class="r-line"><b>${e.title}</b><span>${e.when}</span></p><p class="r-at">${e.company}, ${e.place}</p><ul>${e.points.map((p) => html`<li>${p}</li>`)}</ul></div>`)}<p class="r-other">${m.other}</p></section>
<section>${H('Projects')}${m.projects.map((p) => html`<p><b>${p.t}:</b> ${p.d}</p>`)}</section>
<section>${H('Education')}${m.education.map((e) => html`<p class="r-line"><span><b>${e.t}</b>, ${e.at}</span><span>${e.when}</span></p>${e.d && html`<p>${e.d}</p>`}`)}<p>${m.publication}</p></section>
<section>${H('Certifications')}<p>${m.certs.map((g, i) => html`${i > 0 && '; '}<b>${g.issuer}:</b> ${g.items.map((c, k) => html`${k > 0 && ', '}${a(c)}`)} (${[...new Set(g.items.map((c) => c.year))].join(', ')})`)}</p></section>
`;
};

/** A few lines a recruiter can paste into a message to the hiring manager. */
const passOn = (ctx) => {
  const { profile: p, config } = ctx.data;
  const text = `${p.introduction}${config.openToWork ? ` ${p.availability.start}, ${p.availability.offer}.` : ''}`;
  const where = [...(ctx.siteUrl ? [`Portfolio: ${ctx.siteUrl}`, `Resume: ${ctx.abs('/resume/')}`] : []), `LinkedIn: ${p.links.linkedin}`, `Email: ${p.email}`, `Phone and WhatsApp: ${p.phone}`];
  return html`<section class="band tint" id="pass-on" aria-labelledby="pass-on-t"><div class="wrap two"><div><h2 id="pass-on-t">Passing me on?</h2><p>Here's a short introduction to paste into a message or your applicant system.</p></div><div class="letter"><p>${text}</p><p>${where.map((x, i) => html`${i > 0 && raw('<br>')}${x}`)}</p><button type="button" class="copy" data-copy="${raw([text, '', ...where].map(esc).join('&#10;'))}" hidden>${icon('copy', 17)}<span>Copy this text</span></button></div></div></section>`;
};

export const resumePage = (ctx) => {
  const m = resumeModel(ctx.data, ctx.siteUrl), t = ctx.data.page('resume');
  const file = (ext) => `/${RESUME_FILE}.${ext}`;
  const dl = (ext, label, kind) => button(ctx, file(ext), label, kind, 'download', 'download');
  return {
    path: '/resume/', cls: 'resume-page', title: t.title, ogTitle: t.share, description: t.description,
    body: html`${pageHead(ctx, { trail: [['Resume']], title: t.heading, lead: t.lead, extra: html`<div class="btns">${dl('pdf', 'PDF', 'white')}${dl('docx', 'Word', 'glass')}${dl('txt', 'Plain text', 'glass')}<button class="btn glass" type="button" data-print hidden>${icon('print', 19)}<span>Print</span></button></div>` })}
<section class="band" aria-label="Resume"><div class="wrap"><article class="sheet" style="--size:${ctx.data.resumeSize}pt">${sheet(m, 2)}</article></div></section>
${passOn(ctx)}${contactBand(ctx, { title: 'Want to go through it together?' })}`,
  };
};

/** Standalone page that the PDF is printed from. */
export const resumePrint = (data, siteUrl, fonts = '', size = data.resumeSize) => {
  const m = resumeModel(data, siteUrl);
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(m.name)} - Resume</title><meta name="author" content="${esc(m.name)}"><style>${fonts}
@page{size:Letter;margin:.42in .55in}
*{box-sizing:border-box;margin:0;padding:0}
body{font:${size}pt/1.25 Carlito,Calibri,Arial,sans-serif;color:#111;-webkit-print-color-adjust:exact}
a{color:#111;text-decoration:none}
.r-name{font-size:2.1em;font-weight:700;line-height:1.1}
.r-head{font-size:1.22em;font-weight:700;color:#1b3fae;margin-top:1pt}
.r-sub{color:#333}
.r-contact{margin-top:2pt}.r-contact span{color:#777}
section{margin-top:5pt}
h2{font-size:1.08em;text-transform:uppercase;letter-spacing:.4pt;color:#1b3fae;border-bottom:.75pt solid #9db0dc;padding-bottom:.5pt;margin-bottom:2pt}
.r-line{display:flex;justify-content:space-between;gap:12pt}
.r-line>span:last-child{white-space:nowrap}
.r-at{color:#333}
.r-job{margin-top:3.5pt}.r-job:first-of-type{margin-top:0}
ul{padding-left:11pt}li{margin-top:.5pt}
.r-other{margin-top:3pt}
</style></head><body>${sheet(m, 2).__html}</body></html>`;
};

export function resumeText(data, siteUrl) {
  const m = resumeModel(data, siteUrl);
  const out = [m.name.toUpperCase(), m.headline, m.subhead, m.contact.map((c) => c.t).join(' | '), ''];
  const sec = (t, lines) => out.push(t.toUpperCase(), ...lines, '');
  sec('Summary', [m.summary]);
  sec('Skills', m.skills.map((s) => `${s.t}: ${s.d}`));
  sec('Experience', [...m.experience.flatMap((e, i) => [...(i ? [''] : []), `${e.title}`, `${e.company}, ${e.place}`, e.when, ...e.points.map((p) => `* ${p}`)]), '', m.other]);
  sec('Projects', m.projects.map((p) => `${p.t}: ${p.d}`));
  sec('Education', [...m.education.flatMap((e) => [`${e.t}, ${e.at}, ${e.when}`, ...(e.d ? [e.d] : [])]), m.publication]);
  sec('Certifications', m.certs.flatMap((g) => g.items.map((c) => `${c.t}, ${g.issuer}, ${c.year}${c.href ? `, ${c.href}` : ''}`)));
  return out.join('\r\n').trim() + '\r\n';
}

export function resumeDocx(data, siteUrl) {
  const m = resumeModel(data, siteUrl);
  const d = [];
  d.push({ style: 'Name', runs: [m.name] }, { style: 'Headline', runs: [m.headline] }, { style: 'Sub', runs: [m.subhead] });
  d.push({ style: 'Contact', runs: m.contact.flatMap((c, i) => [...(i ? ['  |  '] : []), c]) });
  const H = (t) => d.push({ style: 'Heading1', runs: [t] });
  const labelled = (t, s) => d.push({ runs: [{ t: `${t}: `, bold: true }, s] });
  H('Summary'); d.push({ runs: [m.summary] });
  H('Skills'); m.skills.forEach((s) => labelled(s.t, s.d));
  H('Experience');
  for (const e of m.experience) {
    d.push({ style: 'Job', runs: [{ t: e.title, bold: true }, { tab: true }, e.when] }, { style: 'At', runs: [`${e.company}, ${e.place}`] });
    e.points.forEach((p) => d.push({ style: 'Point', bullet: true, runs: [p] }));
  }
  d.push({ style: 'Other', runs: [m.other] });
  H('Projects'); m.projects.forEach((p) => labelled(p.t, p.d));
  H('Education');
  for (const e of m.education) { d.push({ style: 'Line', runs: [{ t: e.t, bold: true }, `, ${e.at}`, { tab: true }, e.when] }); if (e.d) d.push({ runs: [e.d] }); }
  d.push({ runs: [m.publication] });
  H('Certifications');
  d.push({ runs: m.certs.flatMap((g, i) => [...(i ? ['; '] : []), { t: `${g.issuer}: `, bold: true }, ...g.items.flatMap((c, k) => [...(k ? [', '] : []), c]), ` (${[...new Set(g.items.map((c) => c.year))].join(', ')})`]) });
  return makeDocx(d, { title: `${m.name} - Resume`, author: m.name, subject: m.headline, size: Math.floor(data.resumeSize * 2) / 2 });
}

/** The open JSON Resume format, so other tools can import it. https://jsonresume.org/schema */
export function resumeJson(data, siteUrl) {
  const { profile: p, resume: r } = data;
  const paper = data.work.flatMap((w) => w.sections).flatMap((s) => s.blocks).find((b) => b.cite)?.cite;
  const end = (d) => (d === 'present' ? undefined : d);
  return {
    $schema: 'https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json',
    basics: { name: p.name, label: r.headline, email: p.email, phone: p.phone, url: siteUrl || p.links.linkedin, summary: r.summary, location: { city: p.location.city, countryCode: p.location.countryCode }, profiles: [{ network: 'LinkedIn', username: p.links.linkedin.split('/').pop(), url: p.links.linkedin }, { network: 'ORCID', username: p.links.orcid.split('/').pop(), url: p.links.orcid }, { network: 'Himalayas', username: p.links.himalayas.split('@').pop(), url: p.links.himalayas }] },
    work: r.experience.map((e) => ({ name: e.company, position: e.title, location: e.place, startDate: e.from, endDate: end(e.to), highlights: e.points })),
    education: r.education.map((e) => ({ institution: e.at, area: e.t, startDate: e.from, endDate: e.to })),
    certificates: data.earned.map((c) => ({ name: c.name, issuer: c.issuer, date: c.date, url: c.verify ?? (c.image && siteUrl ? `${siteUrl.replace(/\/$/, '')}/assets/img/${c.image}` : undefined) })),
    publications: paper ? [{ name: paper.title, publisher: paper.venue, releaseDate: paper.date, url: paper.href }] : [],
    skills: r.skills.map((s) => ({ name: s.t, keywords: s.d.split(', ') })),
    languages: p.languages.map((l) => ({ language: l.name, fluency: l.level })),
    references: data.linkedinRecs.map((x) => ({ name: x.name, reference: x.text.join(' ') })),
    projects: data.work.map((w) => ({ name: w.short, description: w.card, url: siteUrl ? `${siteUrl.replace(/\/$/, '')}/work/${w.slug}/` : undefined, keywords: w.topics })),
    meta: { lastModified: `${data.updated}T00:00:00` },
  };
}
