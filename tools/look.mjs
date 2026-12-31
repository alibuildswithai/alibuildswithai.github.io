#!/usr/bin/env node
// Shows the finished pages the way visitors see them, and tests them in a real browser.
//
//   node tools/look.mjs /certifications/ /about/   pictures of these pages in .look/, plus the tests
//   node tools/look.mjs --test                     the tests on every page, without pictures
//
// Every page is opened on a computer and on a phone, in the light and the dark theme.
// Add --only=phone, --only=dark or --only=computer-light to do less.
//
// The tests: nothing is wider than the screen, every picture loads, no script errors, and every
// piece of text is easy to read against the real pixels behind it (WCAG AA).
// Build the site first. Needs Edge or Chrome.

import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inflateSync } from 'node:zlib';
import { findBrowser, openBrowser } from './browser.mjs';
import { serve } from './serve.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const docs = join(root, 'docs'), folder = join(root, '.look');
const args = process.argv.slice(2);
const only = args.find((a) => a.startsWith('--only='))?.slice(7) ?? '';
const wanted = args.filter((a) => !a.startsWith('--'));

if (!existsSync(join(docs, 'index.html'))) { console.error('There is no website to look at yet. Run: node build.mjs'); process.exit(1); }
if (!findBrowser()) { console.error('Edge or Chrome is missing on this computer.'); process.exit(1); }
if (!wanted.length && !args.includes('--test')) { console.error('Name the pages to look at, for example: node tools/look.mjs /certifications/ /\nOr test every page: node tools/look.mjs --test'); process.exit(1); }

const everyPage = (dir = docs) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name === 'assets' ? [] : everyPage(join(dir, e.name))) : e.name === 'index.html' ? [`/${relative(docs, dir).replace(/\\/g, '/')}/`.replace('//', '/')] : e.name === '404.html' ? ['/404.html'] : []));
const pages = wanted.length ? wanted.map((p) => (/\.html$/.test(p) ? p : `/${p.replace(/^\/|\/$/g, '')}/`.replace('//', '/'))) : everyPage();

// A long page is cut into columns that stand side by side in one picture
const VIEWS = [
  { name: 'computer-light', theme: 'light', width: 1440, column: 1900, scale: 0.75, columns: 1 },
  { name: 'computer-dark', theme: 'dark', width: 1440, column: 1900, scale: 0.75, columns: 1 },
  { name: 'phone-light', theme: 'light', width: 400, column: 1500, scale: 0.8, columns: 5 },
  { name: 'phone-dark', theme: 'dark', width: 400, column: 1500, scale: 0.8, columns: 5 },
].filter((v) => v.name.includes(only));

/* ---------- Reading a screenshot ---------- */

/** Turns a PNG into a function that gives the colour at a point. */
function pixels(png) {
  let at = 8, width = 0, height = 0, kind = 0;
  const parts = [];
  while (at < png.length) {
    const length = png.readUInt32BE(at), type = png.toString('latin1', at + 4, at + 8), body = png.subarray(at + 8, at + 8 + length);
    if (type === 'IHDR') { width = body.readUInt32BE(0); height = body.readUInt32BE(4); kind = body[9]; }
    if (type === 'IDAT') parts.push(body);
    at += length + 12;
  }
  const n = kind === 6 ? 4 : 3, row = width * n, raw = inflateSync(Buffer.concat(parts)), out = Buffer.alloc(row * height);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (row + 1)], from = y * (row + 1) + 1, to = y * row;
    for (let x = 0; x < row; x++) {
      const left = x >= n ? out[to + x - n] : 0, up = y ? out[to + x - row] : 0, corner = x >= n && y ? out[to + x - row - n] : 0;
      let v = raw[from + x];
      if (filter === 1) v += left;
      else if (filter === 2) v += up;
      else if (filter === 3) v += (left + up) >> 1;
      else if (filter === 4) { const p = left + up - corner, a = Math.abs(p - left), b = Math.abs(p - up), c = Math.abs(p - corner); v += a <= b && a <= c ? left : b <= c ? up : corner; }
      out[to + x] = v & 255;
    }
  }
  return (x, y) => { if (x < 0 || y < 0 || x >= width || y >= height) return null; const i = (y * width + x) * n; return [out[i], out[i + 1], out[i + 2]]; };
}
const linear = (v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const light = ([r, g, b]) => 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
const contrast = (a, b) => { const x = light(a), y = light(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

/* ---------- What runs inside the page ---------- */

const SETTLE = `(async () => {
  for (const i of document.images) i.loading = 'eager';
  await Promise.race([Promise.all([...document.images].map((i) => i.decode().catch(() => 0))), new Promise((r) => setTimeout(r, 3000))]);
  await new Promise((r) => setTimeout(r, 250));
  scrollTo(0, 0);
  const doc = document.documentElement;
  return {
    height: doc.scrollHeight,
    wide: doc.scrollWidth > innerWidth ? doc.scrollWidth : 0,
    broken: [...document.images].filter((i) => i.offsetParent && !i.naturalWidth).map((i) => i.getAttribute('src')),
    cut: [...document.querySelectorAll('.nb')].filter((s) => { const q = s.getBoundingClientRect(); return (q.width && q.right > innerWidth + 1) || /flex|grid/.test(getComputedStyle(s.parentElement).display); }).map((s) => s.textContent),
  };
})()`;

/** Every visible piece of text: its colour, its size and where it stands. */
const TEXTS = `(() => {
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const colour = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  for (const d of document.querySelectorAll('details')) d.open = true;
  const out = [], walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let t; (t = walk.nextNode()); ) {
    const e = t.parentElement;
    if (!t.nodeValue.trim() || !e || e.closest('script,style,noscript,svg text,video,[popover]:not(:popover-open),dialog:not([open])') || !e.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
    const range = document.createRange(); range.selectNodeContents(t);
    let boxes = [...range.getClientRects()].slice(0, 8).map((b) => [b.left, b.top, b.right, b.bottom]), alpha = 1, forReaders = false;
    for (let x = e; x && x !== document.documentElement; x = x.parentElement) {
      const c = getComputedStyle(x); alpha *= +c.opacity;
      if (c.clipPath.startsWith('inset(50%') || (c.position === 'absolute' && x.offsetWidth <= 1)) forReaders = true;
      if (x !== document.body && x !== e && /auto|scroll|hidden|clip/.test(c.overflowX + c.overflowY)) { const q = x.getBoundingClientRect(); boxes = boxes.map((b) => [Math.max(b[0], q.left), Math.max(b[1], q.top), Math.min(b[2], q.right), Math.min(b[3], q.bottom)]); }
    }
    // Only the part of a line that can be seen, not what is scrolled out of its box
    boxes = boxes.filter((b) => b[2] - b[0] > 3 && b[3] - b[1] > 6);
    if (forReaders || !boxes.length) continue;
    const s = getComputedStyle(e), size = parseFloat(s.fontSize);
    out.push({ text: t.nodeValue.trim().slice(0, 50), colour: colour(s.webkitTextFillColor || s.color), alpha, large: size >= 24 || (size >= 18.66 && +s.fontWeight >= 700), boxes: boxes.map((b) => [b[0] + scrollX, b[1] + scrollY, b[2] - b[0], b[3] - b[1]]), where: (e.closest('[class]')?.getAttribute('class') ?? '').slice(0, 40) + ' ' + e.tagName.toLowerCase() });
  }
  return { out, height: document.documentElement.scrollHeight };
})()`;
const HIDE_TEXT = `(() => { const s = document.createElement('style'); s.id = 'look-hide'; s.textContent = '*,*::before,*::after,::placeholder{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;text-decoration-color:transparent!important}svg.i{visibility:hidden!important}'; document.head.append(s); })()`;
const SHOW_TEXT = `document.getElementById('look-hide')?.remove()`;

/* ---------- One view: all pages, one browser ---------- */

async function run(view, url) {
  const b = await openBrowser(), problems = [], files = [];
  let path = '', texts = 0;
  const say = (what) => problems.push(`${path}  ${what}`);
  await b.call('Runtime.enable'); await b.call('Log.enable');
  b.on('Runtime.exceptionThrown', (e) => say(`script error: ${e.exceptionDetails.exception?.description ?? e.exceptionDetails.text}`));
  b.on('Log.entryAdded', ({ entry }) => { if (entry.level === 'error') say(`${entry.text} ${entry.url ?? ''}`); });
  await b.call('Page.setBypassCSP', { enabled: true });
  await b.call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: view.theme }, { name: 'prefers-reduced-motion', value: 'reduce' }] });

  const readable = async () => {
    const { out, height } = await b.run(TEXTS), worst = new Map();
    await b.run(HIDE_TEXT);
    texts += out.length;
    for (let top = 0; top < height; top += 3000) {
      const h = Math.min(3000, height - top), here = out.flatMap((t) => t.boxes.filter((q) => q[1] >= top && q[1] < top + h).map((q) => [t, q]));
      if (!here.length) continue;
      const at = pixels(Buffer.from((await b.call('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true, captureBeyondViewport: true, clip: { x: 0, y: top, width: view.width, height: h, scale: 1 } })).data, 'base64'));
      for (const [t, [x, y, w, tall]] of here) {
        const found = [];
        for (let i = 0; i <= 14; i++) for (let j = 1; j <= 5; j++) {
          const back = at(Math.round(x + (w * i) / 14), Math.round(y - top + (tall * j) / 6));
          if (!back) continue;
          const a = t.colour[3] * t.alpha;
          found.push(contrast([0, 1, 2].map((k) => t.colour[k] * a + back[k] * (1 - a)), back));
        }
        if (!found.length) continue;
        const r = found.sort((m, n) => m - n)[Math.floor(found.length * 0.08)], need = t.large ? 3 : 4.5;
        if (r < need && r < (worst.get(t.where)?.r ?? 99)) worst.set(t.where, { r, need, text: t.text });
      }
    }
    await b.run(SHOW_TEXT);
    for (const [where, w] of worst) say(`hard to read, ${w.r.toFixed(2)} and it needs ${w.need}: "${w.text}" (${where})`);
  };

  try {
    for (path of pages) {
      await b.open(url + path.slice(1), view.width, view.width < 700 ? 860 : 900, 1, view.width < 700);
      const page = await b.run(SETTLE);
      if (page.wide) say(`is ${page.wide} px wide on a ${view.width} px screen`);
      for (const src of page.broken) say(`a picture doesn't load: ${src}`);
      for (const s of page.cut) say(`words that must stay on one line are cut off or stand in a flex box: "${s}"`);
      if (!args.includes('--test')) {
        const shots = [];
        for (let y = 0; y < page.height; y += view.column) shots.push((await b.call('Page.captureScreenshot', { format: 'jpeg', quality: 88, captureBeyondViewport: true, clip: { x: 0, y, width: view.width, height: Math.min(view.column, page.height - y), scale: view.scale } })).data);
        files.push([path, shots]);
      }
      await readable();
      // The example on the home page starts at night and ends in the morning. Test the text on both skies.
      if (await b.run(`(() => { const all = document.querySelector('[data-all]'); all?.click(); return !!all; })()`)) { await new Promise((r) => setTimeout(r, 2700)); await readable(); }
    }
    for (const [p, shots] of files) {
      const name = p.replace(/^\/|\/$|\.html$/g, '').replace(/\//g, '-') || 'home';
      for (let i = 0; i * view.columns < shots.length; i++) {
        const set = shots.slice(i * view.columns, (i + 1) * view.columns), file = join(folder, `${name}-${view.name}-${i + 1}.jpg`);
        if (set.length === 1) { writeFileSync(file, Buffer.from(set[0], 'base64')); continue; }
        const w = Math.round(view.width * view.scale), width = set.length * (w + 16) - 16, height = Math.round(view.column * view.scale);
        await b.show(`<style>*{margin:0}body{display:flex;gap:16px;align-items:start;background:#888}img{display:block}</style>${set.map((s) => `<img src="data:image/jpeg;base64,${s}">`).join('')}`, width, height);
        writeFileSync(file, await b.shot('jpeg', width, height, 86));
      }
    }
  } finally { await b.close(); }
  return { view, problems: [...new Set(problems)], texts };
}

/* ---------- Result ---------- */

rmSync(folder, { recursive: true, force: true });
if (!args.includes('--test')) mkdirSync(folder, { recursive: true });
const { url, close } = await serve({ folder: docs });
const queue = [...VIEWS], results = [];
// Two browsers at a time, so the computer stays usable
await Promise.all([1, 2].map(async () => { while (queue.length) results.push(await run(queue.shift(), url)); }));
close();

let failed = 0;
for (const { view, problems, texts } of results.sort((a, b) => VIEWS.indexOf(a.view) - VIEWS.indexOf(b.view))) {
  failed += problems.length;
  console.log(`${view.name.padEnd(15)} ${pages.length} ${pages.length === 1 ? 'page' : 'pages'}, ${texts} pieces of text, ${problems.length ? `${problems.length} to fix` : 'all good'}`);
  for (const p of problems) console.log(`   ${p}`);
}
if (existsSync(folder)) { console.log('\nLook at every one of these pictures:'); for (const f of readdirSync(folder).sort()) console.log(`   .look/${f}`); }
process.exit(failed ? 1 : 0);
