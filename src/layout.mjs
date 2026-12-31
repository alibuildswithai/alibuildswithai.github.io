// The page shell: head, header, footer.
import { createHash } from 'node:crypto';
import { html, raw, curlQuotes, fmtDate } from './lib.mjs';
import { icon, mark } from './icons.mjs';

const NAV = [['Work', '/work/'], ['Builds', '/builds/'], ['Experience', '/experience/'], ['Skills', '/skills/'], ['Certifications', '/certifications/'], ['Reviews', '/recommendations/'], ['About', '/about/']];

const START = "(function(d){d.classList.add('js');try{var t=localStorage.getItem('theme');if(t)d.dataset.theme=t}catch(e){}})(document.documentElement)";
const SPECULATION = JSON.stringify({ prerender: [{ where: { and: [{ href_matches: '/*' }, { not: { selector_matches: '[download],[target=_blank],[data-zoom]' } }] }, eagerness: 'moderate' }] });
const sha = (s) => `'sha256-${createHash('sha256').update(s).digest('base64')}'`;
const CSP = ["default-src 'none'", "img-src 'self' data:", "style-src 'self'", "style-src-attr 'unsafe-inline'", "font-src 'self'", `script-src 'self' ${sha(START)} ${sha(SPECULATION)} 'inline-speculation-rules'`, "media-src 'self'", "connect-src 'self'", "manifest-src 'self'", "base-uri 'none'", "form-action 'none'"].join('; ');

export function renderPage(ctx, page) {
  const { data, mode } = ctx;
  const { profile: p, config } = data;
  const url = ctx.abs(page.path);
  const image = page.og ?? 'home';
  const ogFile = data.hasOg(image) ? `/assets/generated/og/${image}.jpg` : null;
  const ogUrl = ogFile && ctx.abs(ogFile);
  const current = (href) => (page.path === href || (href !== '/' && page.path.startsWith(href)) ? html` aria-current="${page.path === href ? 'page' : 'true'}"` : '');
  const links = (cls) => html`<ul class="${cls}">${NAV.map(([t, h]) => html`<li><a href="${ctx.to(h)}"${current(h)}>${t}</a></li>`)}</ul>`;

  const head = html`<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${mode === 'deploy' && html`<meta http-equiv="Content-Security-Policy" content="${raw(CSP)}">`}
<title>${page.title}</title>
<meta name="description" content="${page.description}">
<meta name="author" content="${p.name}">
${page.noindex ? html`<meta name="robots" content="noindex">` : html`<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">`}
${url && !page.noindex && html`<link rel="canonical" href="${url}">`}
${mode === 'deploy' && page.path === '/' && config.googleVerification && html`<meta name="google-site-verification" content="${config.googleVerification}">`}
<meta property="og:site_name" content="${config.siteName}">
<meta property="og:type" content="${page.type ?? 'website'}">
<meta property="og:title" content="${page.ogTitle ?? page.title}">
<meta property="og:description" content="${page.description}">
<meta property="og:locale" content="en_US">
${url && html`<meta property="og:url" content="${url}">`}
${ogUrl && html`<meta property="og:image" content="${ogUrl}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${page.ogAlt ?? page.ogTitle ?? page.title}"><meta name="twitter:image" content="${ogUrl}">`}
<meta name="twitter:card" content="${ogUrl ? 'summary_large_image' : 'summary'}">
<meta name="theme-color" content="#0e1d52">
<link rel="icon" href="${ctx.asset('generated/favicon.svg')}" type="image/svg+xml">
<link rel="icon" href="${ctx.asset('generated/icon-48.png')}" sizes="48x48" type="image/png">
<link rel="apple-touch-icon" href="${ctx.asset('generated/icon-180.png')}">
${mode === 'deploy' && html`<link rel="manifest" href="${ctx.to('/site.webmanifest')}">`}
${!page.noindex && html`<link rel="alternate" type="text/markdown" title="This page as plain text" href="${ctx.to(`${page.path}index.md`)}">`}
${ctx.siteUrl && html`<link rel="alternate" type="application/feed+json" title="${config.siteName}: new work" href="${ctx.to('/feed.json')}">`}
<link rel="me" href="${p.links.linkedin}">
${mode === 'deploy' && ['funnel-display', 'funnel-sans'].map((f) => html`<link rel="preload" href="${ctx.asset(`fonts/${f}.woff2`)}" as="font" type="font/woff2" crossorigin>`)}
<link rel="stylesheet" href="${ctx.asset('site.css')}">
<script>${raw(START)}</script>
${mode === 'deploy' && html`<script type="speculationrules">${raw(SPECULATION)}</script>`}
<script src="${ctx.asset('site.js')}" defer></script>
${page.schema && html`<script type="application/ld+json">${raw(JSON.stringify(page.schema).replace(/</g, '\\u003c'))}</script>`}`;

  const header = html`<header class="site" id="top"><div class="wrap"><a class="brand" href="${ctx.to('/')}"${page.path === '/' ? html` aria-current="page"` : ''}>${mark(26, 'h')}<span>${p.shortName}</span></a><nav class="main-nav" aria-label="Main">${links('nav')}</nav><div class="tools"><button type="button" class="round theme" data-theme-toggle hidden><span class="to-dark">${icon('moon', 19)}</span><span class="to-light">${icon('sun', 19)}</span><span class="sr" data-theme-label>Dark theme</span></button><a class="btn glass small" href="${ctx.to('/resume/')}"${current('/resume/')}>Resume</a><a class="btn white small" href="${ctx.to('/contact/')}"${current('/contact/')}>Contact</a><button type="button" class="round menu-open" popovertarget="menu" aria-label="Menu">${icon('menu', 22)}</button></div></div></header>
<nav id="menu" popover aria-label="Menu"><div class="menu-top"><b>${p.shortName}</b><button type="button" class="round" popovertarget="menu" popovertargetaction="hide" aria-label="Close menu">${icon('cross', 22)}</button></div>${links('menu-list')}<ul class="menu-list"><li><a href="${ctx.to('/hire/')}"${current('/hire/')}>Roles I fit</a></li><li><a href="${ctx.to('/match/')}"${current('/match/')}>Check a job post</a></li><li><a href="${ctx.to('/resume/')}"${current('/resume/')}>Resume</a></li><li><a href="${ctx.to('/contact/')}"${current('/contact/')}>Contact</a></li></ul></nav>`;

  const col = (title, items) => html`<div><h2>${title}</h2><ul>${items.map(([t, h]) => html`<li>${/^https?:/.test(h) ? ctx.link(h, t) : html`<a href="${/^mailto:|^tel:/.test(h) ? h : ctx.to(h)}">${t}</a>`}</li>`)}</ul></div>`;
  const footer = html`<footer class="site-foot"><div class="foot-scene" aria-hidden="true"><img class="only-light" src="${ctx.asset('generated/street-day.svg')}" alt="" width="1600" height="440" loading="lazy" decoding="async"><img class="only-dark" src="${ctx.asset('generated/street-night.svg')}" alt="" width="1600" height="440" loading="lazy" decoding="async"></div><div class="foot-body"><div class="wrap"><div class="foot-brand">${mark(30, 'f')}<p><b>${p.brand}</b><br>${p.name}, ${p.location.city}, ${p.location.country}</p><p>${p.oneLine}</p></div>${col('Look around', [...NAV.slice(0, 4), ['Certifications', '/certifications/'], ['Reviews', '/recommendations/'], ['About me', '/about/']])}${col('For recruiters', [['Roles I fit', '/hire/'], ['Check a job post', '/match/'], ['Resume', '/resume/'], ['Straight answers', '/about/#answers'], ['Contact', '/contact/']])}${col('Reach me', [[p.email, `mailto:${p.email}`], [p.phone, `tel:+${p.phoneDigits}`], ['LinkedIn', p.links.linkedin], ['Himalayas', p.links.himalayas], ...(config.bookingUrl ? [['Book a call', config.bookingUrl]] : []), ['Save my contact card', '/ali-hassan.vcf']])}</div><div class="wrap foot-end"><p>Updated ${raw(`<time datetime="${data.updated}">${fmtDate(data.updated, true)}</time>`)}. No trackers and no cookies.${config.githubUrl && html` See ${ctx.link(config.githubUrl, 'how this site is made')}.`}</p><p>For AI assistants: <a href="${ctx.to('/llms.txt')}">llms.txt</a>, <a href="${ctx.to('/llms-full.txt')}">full text</a>, <a href="${ctx.to('/resume.json')}">resume.json</a></p></div></div></footer>`;

  const doc = html`<!doctype html>
<html lang="en">
<head>
${head}
</head>
<body class="${page.cls ?? ''}" data-zone="${p.location.timeZone}" data-city="${p.location.city}">
<a class="skip" href="#main">Skip to the content</a>
${header}
<main id="main" tabindex="-1">
${page.body}
</main>
${footer}
${page.zoom !== false && html`<dialog class="zoom-box" data-zoom-box aria-label="Larger picture"><form method="dialog"><button type="submit" class="round" aria-label="Close">${icon('cross', 22)}</button></form><p></p></dialog>`}
${page.scripts}
</body>
</html>
`;
  return curlQuotes(doc.__html).replace(/\n{2,}/g, '\n');
}
