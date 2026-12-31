// Makes the files that need a browser: share images, app icons and the PDF resume.
// Uses Edge or Chrome if one is installed. Only files whose content changed are made again.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadData } from '../src/data.mjs';
import { faviconSvg } from '../src/icons.mjs';
import { ogPages } from '../src/og.mjs';
import { resumePrint } from '../src/resume.mjs';
import { findBrowser, openBrowser } from './browser.mjs';

const uri = (file, type) => `data:${type};base64,${readFileSync(file).toString('base64')}`;

const folder = (root) => join(root, 'assets', 'generated');
const hashOf = (job) => createHash('sha256').update(job.html).digest('hex').slice(0, 16);
/** Which content each file was made from, as a fingerprint. */
const madeFrom = (root) => { const f = join(folder(root), 'manifest.json'); return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {}; };

function jobsFor(root, data, siteUrl) {
  const font = (f) => uri(join(root, 'assets', 'fonts', f), 'font/woff2');
  const fonts = `@font-face{font-family:"Funnel Display";src:url(${font('funnel-display.woff2')});font-weight:300 800}@font-face{font-family:"Funnel Sans";src:url(${font('funnel-sans.woff2')});font-weight:300 800}`;
  const carlito = [400, 700].map((w) => `@font-face{font-family:Carlito;font-weight:${w};src:url(${uri(join(root, 'src', 'fonts', `carlito-${w}.woff2`), 'font/woff2')})}`).join('');

  const jobs = [];
  for (const [name, html] of ogPages(data, { fonts, face: uri(join(root, 'assets', 'img', 'ali-face-192.webp'), 'image/webp') })) jobs.push({ file: `og/${name}.jpg`, html, run: async (b) => { await b.show(html, 1200, 630); return b.shot('jpeg', 1200, 630, 86); } });
  for (const s of [48, 180, 192, 512]) {
    // Phones round the corners themselves, so the large icons are square to the edge
    const html = `<!doctype html><style>*{margin:0}svg{display:block;width:${s}px;height:${s}px}</style>${s === 48 ? faviconSvg : faviconSvg.replace('rx="220"', '')}`;
    jobs.push({ file: `icon-${s}.png`, html, run: async (b) => { await b.show(html, s, s); await b.call('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } }); const img = await b.shot('png', s, s); await b.call('Emulation.setDefaultBackgroundColorOverride', {}); return img; } });
  }
  // One page is a promise: the largest text size that fits is used. If even the smallest doesn't fit, the build says so.
  const SIZES = [10.4, 10.2, 10, 9.8, 9.6, 9.4];
  const resume = resumePrint(data, siteUrl, carlito, SIZES[0]);
  jobs.push({
    file: 'resume.pdf', html: resume, run: async (b) => {
      for (const size of SIZES) {
        await b.show(resumePrint(data, siteUrl, carlito, size), 816, 1056);
        const { data: pdf } = await b.call('Page.printToPDF', { printBackground: true, preferCSSPageSize: true, generateTaggedPDF: true, displayHeaderFooter: false });
        const file = Buffer.from(pdf, 'base64'), pages = file.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length ?? 0;
        if (pages === 1) { console.log(`Resume: one page at ${size} pt.`); writeFileSync(join(folder(root), 'resume-size.json'), `${size}\n`); return file; }
      }
      throw Object.assign(new Error('The resume no longer fits on one page at a readable size. Shorten content/resume.json.'), { content: true });
    },
  });
  return jobs;
}

/** Files that are missing or show older content than the site. A PDF made before the site had an address still counts as current. */
export function outdated({ root, data, siteUrl = '' }) {
  const made = madeFrom(root), jobs = [...jobsFor(root, data, siteUrl), ...(siteUrl ? jobsFor(root, data, '') : [])];
  const current = new Set(jobs.filter((j) => made[j.file] === hashOf(j) && existsSync(join(folder(root), j.file))).map((j) => j.file));
  return [...new Set(jobs.map((j) => j.file))].filter((f) => !current.has(f));
}

export async function media({ root, siteUrl = '' }) {
  const out = folder(root), og = join(out, 'og'), manifestFile = join(out, 'manifest.json');
  mkdirSync(og, { recursive: true });
  const old = madeFrom(root), jobs = jobsFor(root, loadData(root), siteUrl);
  const todo = jobs.filter((j) => old[j.file] !== hashOf(j) || !existsSync(join(out, j.file)));
  const keep = new Set(jobs.map((j) => j.file));
  for (const f of readdirSync(og)) if (!keep.has(`og/${f}`)) rmSync(join(og, f));
  if (todo.length) {
    const exe = findBrowser(), names = todo.map((j) => j.file).join(', ');
    if (!exe) { console.warn(`No Edge or Chrome found, so these were not updated: ${names}`); return; }
    let browser;
    try {
      browser = await openBrowser(exe);
      for (const j of todo) writeFileSync(join(out, j.file), await j.run(browser));
    } catch (e) {
      if (e.content) throw e;
      // The site can go online without it. The checker still refuses files that are out of date.
      console.warn(`The browser stopped (${e.message}), so these were not updated: ${names}`);
      return;
    } finally { await browser?.close(); }
    console.log(`Made ${todo.length} of ${jobs.length} images and documents.`);
  }
  const now = JSON.stringify(Object.fromEntries(jobs.map((j) => [j.file, hashOf(j)])), null, 1) + '\n';
  if (!existsSync(manifestFile) || readFileSync(manifestFile, 'utf8') !== now) writeFileSync(manifestFile, now);
}
