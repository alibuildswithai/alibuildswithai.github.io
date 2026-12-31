#!/usr/bin/env node
// Builds the whole site. No packages to install, only Node 22 or newer.
//
//   node build.mjs              the website, in docs/, the folder GitHub Pages shows
//   node build.mjs --preview    a copy that opens with a double click, in ../preview/
//   node build.mjs --no-media   skips the share images and the PDF
//
// The public address is siteUrl in site.config.json. For a test, SITE_URL replaces it.

import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { loadData } from './src/data.mjs';
import { keepWords, makeCtx } from './src/lib.mjs';
import { renderPage } from './src/layout.mjs';
import { street } from './src/art.mjs';
import { faviconSvg } from './src/icons.mjs';
import * as machine from './src/machine.mjs';
import { RESUME_FILE, resumeDocx, resumeJson, resumePage, resumeText } from './src/resume.mjs';
import home from './src/pages/home.mjs';
import builds from './src/pages/builds.mjs';
import contact, { notFound } from './src/pages/contact.mjs';
import { casePage, workIndex } from './src/pages/work.mjs';
import { about, certifications, experience, recommendations, skills } from './src/pages/profile.mjs';
import { hireIndex, matchPage, rolePage } from './src/pages/hire.mjs';

export const root = dirname(fileURLToPath(import.meta.url));
const read = (...p) => readFileSync(join(root, ...p), 'utf8');
const hash = (v, n = 8) => createHash('sha256').update(v).digest('hex').slice(0, n);
const write = (file, content) => { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, content); };
/** Writes only when something changed, so generated files don't show up as edits. */
const writeIfNew = (file, content) => { if (!existsSync(file) || !readFileSync(file).equals(Buffer.from(content))) write(file, content); };
/** The old icon format, with one PNG inside. Software that doesn't read the page asks for /favicon.ico. */
const icoFrom = (png, size) => { const h = Buffer.alloc(22); h[2] = h[4] = h[10] = 1; h[6] = h[7] = size; h[12] = 32; h.writeUInt32LE(png.length, 14); h[18] = 22; return Buffer.concat([h, png]); };

/* ---------- Styles and scripts ---------- */

const STYLES = ['base', 'shell', 'home', 'parts', 'pages', 'visuals', 'print'];

/** `@dark{...}` is a shorthand: it applies for dark systems and for the theme button. */
function expandDark(css) {
  for (;;) {
    const at = css.indexOf('@dark{');
    if (at < 0) return css;
    let depth = 0, end = at + 5;
    do { if (css[end] === '{') depth++; if (css[end] === '}') depth--; end++; } while (depth && end < css.length);
    const body = css.slice(at + 6, end - 1);
    css = `${css.slice(0, at)}@media(prefers-color-scheme:dark){:root:not([data-theme=light]){${body}}}:root[data-theme=dark]{${body}}${css.slice(end)}`;
  }
}
const shrinkCss = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '').split(/("[^"]*")/).map((part, i) => (i % 2 ? part : part.replace(/\s+/g, ' ').replace(/ ?([{};,]) ?/g, '$1').replace(/: /g, ':').replace(/;}/g, '}'))).join('').trim();
const shrinkJs = (js) => js.replace(/^\s*\/\/.*$/gm, '').replace(/^\s+/gm, '').replace(/\n{2,}/g, '\n').trim() + '\n';

/* ---------- Pages ---------- */

export function allPages(ctxFor) {
  const { data } = ctxFor('/');
  const at = (path, fn, ...rest) => fn(ctxFor(path), ...rest);
  return [
    at('/', home), at('/work/', workIndex), ...data.work.map((w) => at(`/work/${w.slug}/`, casePage, w)),
    at('/builds/', builds), at('/experience/', experience), at('/skills/', skills), at('/certifications/', certifications),
    at('/recommendations/', recommendations), at('/about/', about), at('/hire/', hireIndex), ...data.roles.map((r) => at(`/hire/${r.slug}/`, rolePage, r)),
    at('/match/', matchPage), at('/resume/', resumePage), at('/contact/', contact), at('/404/', notFound),
  ];
}

export function build({ mode = 'deploy', out = join(root, 'docs'), siteUrl = '' } = {}) {
  const started = performance.now();
  const data = loadData(root);
  const assets = join(root, 'assets');
  const gen = (f) => join(assets, 'generated', f);

  // Pictures drawn by code
  writeIfNew(gen('favicon.svg'), faviconSvg);
  const font = readFileSync(join(assets, 'fonts', 'funnel-display.woff2')).toString('base64');
  for (const night of [false, true]) {
    const svg = street(night).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace(/ class="[^"]*"| aria-hidden="true"| focusable="false"/g, '').replace(/(<svg[^>]*>)/, `$1<style>@font-face{font-family:"Funnel Display";src:url(data:font/woff2;base64,${font}) format("woff2");font-weight:300 800}</style>`);
    writeIfNew(gen(`street-${night ? 'night' : 'day'}.svg`), svg);
  }

  // Styles and scripts. Fonts named in the styles get the same version number as the preload links.
  const hashes = new Map();
  const assetHash = (file) => {
    if (!hashes.has(file)) {
      const full = join(assets, file);
      if (!existsSync(full)) throw new Error(`Missing file: assets/${file}`);
      hashes.set(file, hash(readFileSync(full)));
    }
    return hashes.get(file);
  };
  let css = shrinkCss(expandDark(STYLES.map((s) => read('src', 'styles', `${s}.css`)).join('\n')));
  if (mode === 'deploy') css = css.replace(/url\((fonts\/[^)]+)\)/g, (_, f) => `url(${f}?v=${assetHash(f)})`);
  const js = shrinkJs(read('src', 'scripts', 'site.js')), matchJs = shrinkJs(read('src', 'scripts', 'match.js'));
  hashes.set('site.css', hash(css)); hashes.set('site.js', hash(js)); hashes.set('match.js', hash(matchJs));

  const ctxFor = (path) => makeCtx({ path, mode, siteUrl, assetHash, data });
  const pages = allPages(ctxFor);
  const homeCtx = ctxFor('/');

  // Start clean, but leave the folder itself so an open window or server keeps working.
  mkdirSync(out, { recursive: true });
  for (const f of readdirSync(out)) if (f !== 'assets') rmSync(join(out, f), { recursive: true, force: true });
  const wanted = new Set(['site.css', 'site.js', 'match.js']);
  const skip = /^generated[\\/](manifest\.json|resume-size\.json|.*\.pdf)$/;
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
  for (const file of walk(assets)) {
    const rel = relative(assets, file);
    if (skip.test(rel)) continue;
    wanted.add(rel);
    const to = join(out, 'assets', rel), a = statSync(file), b = existsSync(to) ? statSync(to) : null;
    if (!b || a.size !== b.size || a.mtimeMs > b.mtimeMs) { mkdirSync(dirname(to), { recursive: true }); cpSync(file, to); }
  }
  if (existsSync(join(out, 'assets'))) for (const file of walk(join(out, 'assets'))) if (!wanted.has(relative(join(out, 'assets'), file))) rmSync(file);
  write(join(out, 'assets', 'site.css'), css);
  write(join(out, 'assets', 'site.js'), js);
  write(join(out, 'assets', 'match.js'), matchJs);

  const texts = [];
  let biggest = [0, ''];
  for (const page of pages) {
    const ctx = ctxFor(page.path);
    if (!page.noindex) page.schema = machine.schemaFor(ctx, page);
    const doc = renderPage(ctx, page);
    page.html = doc;
    write(join(out, page.path === '/404/' ? '404.html' : join(page.path, 'index.html')), keepWords(doc));
    const size = gzipSync(doc).length;
    if (size > biggest[0]) biggest = [size, page.path];
    if (page.noindex) continue;
    // A plain text copy of every page, for people and AI tools that prefer it
    const here = page.path.split('/').filter(Boolean);
    const clean = (href) => {
      if (/^(https?|mailto|tel):/.test(href)) return href;
      const [p, h] = href.split('#');
      if (!p) return `#${h}`;
      const parts = [...here];
      for (const s of p.split('?')[0].split('/')) { if (s === '..') parts.pop(); else if (s && s !== '.') parts.push(s); }
      const path = `/${parts.join('/').replace(/(^|\/)index\.html$/, '')}`;
      const full = /\.[a-z0-9]+$/i.test(path) || path === '/' ? path : `${path}/`;
      return (ctx.abs(full) ?? full) + (h ? `#${h}` : '');
    };
    const md = machine.toMarkdown(doc, clean);
    write(join(out, page.path, 'index.md'), md);
    texts.push([page, md]);
  }

  // Resume
  const file = (ext) => join(out, `${RESUME_FILE}.${ext}`);
  write(file('docx'), resumeDocx(data, siteUrl));
  write(file('txt'), resumeText(data, siteUrl));
  write(join(out, 'resume.json'), JSON.stringify(resumeJson(data, siteUrl), null, 1));
  if (existsSync(gen('resume.pdf'))) cpSync(gen('resume.pdf'), file('pdf'));

  // For search engines, AI assistants and address books
  write(join(out, 'robots.txt'), machine.robots(homeCtx));
  write(join(out, 'llms.txt'), machine.llms(homeCtx, pages));
  write(join(out, 'llms-full.txt'), `${machine.llms(homeCtx, pages)}\n${texts.map(([p, md]) => `\n\n---\n\nPage: ${homeCtx.abs(p.path) ?? p.path}\n\n${md}`).join('')}`);
  write(join(out, 'site.webmanifest'), machine.manifest(homeCtx));
  write(join(out, '.well-known', 'security.txt'), machine.securityTxt(homeCtx));
  write(join(out, 'ali-hassan.vcf'), machine.vcard(homeCtx, readFileSync(join(assets, 'img', 'ali-square-512.jpg'))));
  if (siteUrl) { write(join(out, 'sitemap.xml'), machine.sitemap(homeCtx, pages)); write(join(out, 'feed.json'), machine.feed(homeCtx)); }
  if (mode === 'deploy') {
    write(join(out, '.nojekyll'), '');
    if (existsSync(gen('icon-48.png'))) write(join(out, 'favicon.ico'), icoFrom(readFileSync(gen('icon-48.png')), 48));
    // GitHub Pages keeps an own domain in this file. A github.io address doesn't need it.
    const host = siteUrl && new URL(siteUrl).hostname;
    if (host && !host.endsWith('.github.io')) write(join(out, 'CNAME'), `${host}\n`);
  }

  const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
  console.log(`Built ${pages.length} pages in ${Math.round(performance.now() - started)} ms (${mode}${siteUrl ? `, ${siteUrl}` : ', no address yet'}). Styles ${kb(gzipSync(css).length)}, script ${kb(gzipSync(js).length)}, largest page ${kb(biggest[0])} (${biggest[1]}), all compressed.`);
  return { pages, data, out };
}

/* ---------- Command line ---------- */

async function run(option) {
  const siteUrl = (process.env.SITE_URL || JSON.parse(read('site.config.json')).siteUrl || '').trim().replace(/\/?$/, (m, i) => (i ? '/' : ''));
  if (!option('--no-media')) {
    const { media } = await import('./tools/media.mjs');
    await media({ root, siteUrl });
  }
  build(option('--preview') ? { mode: 'preview', out: resolve(root, '..', 'preview'), siteUrl } : { siteUrl });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { await run((name) => process.argv.includes(name)); } catch (e) {
    // Mostly this is a small mistake in the content. The checker explains those, all at once.
    const { status } = spawnSync(process.execPath, [join(root, 'tools', 'check.mjs'), '--content'], { stdio: ['ignore', 'ignore', 'inherit'] });
    if (!status) console.error(e.constructor === Error ? `FAILED  ${e.message}` : e.stack);
    console.error('The website was not built.');
    process.exit(1);
  }
}
