#!/usr/bin/env node
// Prepares a picture for the website: crops, covers private details, resizes and saves it as WebP.
// It also takes a picture of a PDF page, for certificates.
//
//   node tools/image.mjs "<picture or PDF>" <name> [options]     saves assets/img/<name>.webp
//
//   --width=1600             the widest it may be (it is never made bigger)
//   --crop=x,y,w,h           keep only this part
//   --cover=x,y,w,h[,color]  puts a solid box over something private. Repeat it for more boxes.
//                            Solid boxes, never blur: blurred text can sometimes be read again.
//                            The numbers are pixels of the original. With a % sign they are parts
//                            of its width and height: --crop=0,0,94%,82%
//   --page=1                 for a PDF: which page
//   --turn=90                turns it clockwise first (90, 180 or 270), for a sideways scan
//   --quality=82             1 to 100
//   --look=<file.jpg>        also saves a JPG copy somewhere else, to look at before publishing
//
// The new file carries no camera data. Always look at the result before using it.

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { findBrowser, openBrowser } from './browser.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2), [file, name] = args.filter((a) => !a.startsWith('--'));
const all = (k) => args.filter((a) => a.startsWith(`--${k}=`)).map((a) => a.slice(k.length + 3));
const stop = (text) => { console.error(text); process.exit(1); };
const box = (s) => {
  const [x, y, w, h, color = '#1c2b63'] = s.split(',').map((v) => v.trim()), at = [x, y, w, h];
  if (!at.every((v) => /^\d+(\.\d+)?%?$/.test(v ?? ''))) stop(`"${s}" needs four numbers: left, top, width, height. Pixels, or parts with a % sign.`);
  return { at, color };
};
const type = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.bmp': 'image/bmp', '.avif': 'image/avif', '.pdf': 'application/pdf' }[extname(file ?? '').toLowerCase()];

if (!file || !/^[a-z0-9-]+$/.test(name ?? '') || !type) stop('Use it like this: node tools/image.mjs "C:\\path\\picture.png" my-picture --width=1600\nThe name may have small letters, numbers and hyphens. The picture must be PNG, JPG, WebP, GIF, BMP, AVIF or PDF.');
if (all('turn')[0] && !/^(90|180|270)$/.test(all('turn')[0])) stop('--turn can be 90, 180 or 270.');
if (!existsSync(file)) stop(`There is no file here: ${file}`);
const exe = findBrowser();
if (!exe) stop('This needs Edge or Chrome on the computer.');

const job = { turn: +(all('turn')[0] ?? 0), width: +(all('width')[0] ?? 1600), quality: +(all('quality')[0] ?? 82) / 100, crop: all('crop')[0] ? box(all('crop')[0]) : null, covers: all('cover').map(box) };
const browser = await openBrowser(exe);
const show = async (type, base64) => {
  await browser.show(`<!doctype html><img id="p" src="data:${type};base64,${base64}">`, 800, 600);
  await browser.run('document.getElementById("p").decode()');
};

/** Finds the page in a picture of the PDF viewer: the largest area that isn't the grey around it. */
const findPage = () => browser.run(`(() => {
  const p = document.getElementById('p'), W = p.naturalWidth, H = p.naturalHeight;
  const g = Object.assign(document.createElement('canvas'), { width: W, height: H }).getContext('2d');
  g.drawImage(p, 0, 0);
  const d = g.getImageData(0, 0, W, H).data;
  const paper = (x, y) => { const i = (y * W + x) * 4; return Math.abs(d[i] - d[0]) + Math.abs(d[i + 1] - d[1]) + Math.abs(d[i + 2] - d[2]) > 36; };
  const share = (n, is) => { let k = 0, all = 0; for (let i = 0; i < n; i += 4) { all++; k += is(i); } return k / all; };
  let best = null, from = -1;
  for (let y = 0; y <= H; y++) {
    const is = y < H && share(W, (x) => paper(x, y)) > 0.08;
    if (is && from < 0) from = y;
    if (!is && from >= 0) { if (!best || y - from > best.h) best = { y: from, h: y - from }; from = -1; }
  }
  if (!best || best.h < 150) return null;
  const side = (x) => share(best.h, (y) => paper(x, best.y + y)) > 0.5;
  let a = 0, b = W - 1;
  while (a < W && !side(a)) a++;
  while (b > a && !side(b)) b--;
  // Two pixels less on every side, so the shadow around the page stays out
  return { x: a + 2, y: best.y + 2, w: b - a - 3, h: best.h - 4, whole: a > 0 && b < W - 1 && best.y + best.h < H };
})()`);

/** Opens the PDF large enough to read. Two pictures in a row that are the same mean it has finished drawing. */
async function showPdf(number) {
  const sides = [...readFileSync(file, 'latin1').matchAll(/\/MediaBox\s*\[\s*([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)/g)].map((m) => Math.max(m[3] - m[1], m[4] - m[2])).filter((n) => n > 0);
  let zoom = sides.length ? Math.min(300, (2300 / Math.max(...sides)) * 75) : 200;
  for (let i = 0; i < 6; i++, zoom *= 0.75) {
    await browser.call('Emulation.setDeviceMetricsOverride', { width: 2600, height: 2600, deviceScaleFactor: 1, mobile: false });
    await browser.call('Page.navigate', { url: 'about:blank' });
    await browser.call('Page.navigate', { url: `${pathToFileURL(resolve(file)).href}#page=${number}&toolbar=0&navpanes=0&scrollbar=0&zoom=${Math.floor(zoom)}` });
    let now = '', last;
    for (let n = 0; n < 20; n++) {
      await new Promise((r) => setTimeout(r, 700));
      last = now;
      now = (await browser.call('Page.captureScreenshot', { format: 'png' })).data;
      if (n > 2 && now === last) break;
    }
    await show('image/png', now);
    const page = await findPage();
    if (page?.whole) return page;
  }
  throw new Error('No whole page was found in this PDF. Open it, take a screenshot and use that instead.');
}

try {
  if (type === 'application/pdf') job.part = await showPdf(+(all('page')[0] ?? 1));
  else await show(type, readFileSync(file).toString('base64'));
  const r = await browser.run(`((job) => {
    const p = document.getElementById('p'), part = job.part ?? { x: 0, y: 0, w: p.naturalWidth, h: p.naturalHeight };
    const full = document.createElement('canvas'), side = job.turn % 180 !== 0, W = full.width = side ? part.h : part.w, H = full.height = side ? part.w : part.h;
    const at = (b) => b.at.map((v, i) => Math.round(v.endsWith('%') ? parseFloat(v) / 100 * (i % 2 ? H : W) : +v));
    const f = full.getContext('2d');
    f.translate(W / 2, H / 2);
    f.rotate(job.turn * Math.PI / 180);
    f.drawImage(p, part.x, part.y, part.w, part.h, -part.w / 2, -part.h / 2, part.w, part.h);
    f.resetTransform();
    for (const c of job.covers) { f.fillStyle = c.color; f.fillRect(...at(c)); }
    const [x, y, cw, ch] = job.crop ? at(job.crop) : [0, 0, W, H];
    const w = Math.min(job.width, cw), h = Math.round(ch * w / cw);
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.drawImage(full, x, y, cw, ch, 0, 0, w, h);
    return { was: [full.width, full.height], now: [w, h], webp: c.toDataURL('image/webp', job.quality), jpg: c.toDataURL('image/jpeg', 0.9) };
  })(${JSON.stringify(job)})`);
  const bytes = (s) => Buffer.from(s.split(',')[1], 'base64');
  const out = join(root, 'assets', 'img', `${name}.webp`), webp = bytes(r.webp);
  writeFileSync(out, webp);
  console.log(`Saved assets/img/${name}.webp: ${r.now.join(' x ')} pixels (the original is ${r.was.join(' x ')}), ${Math.round(webp.length / 1024)} KB, ${job.covers.length} covered ${job.covers.length === 1 ? 'spot' : 'spots'}.`);
  if (webp.length > 400 * 1024) console.log('That is heavy. Try a smaller --width or a lower --quality.');
  if (all('look')[0]) { writeFileSync(all('look')[0], bytes(r.jpg)); console.log(`A copy to look at: ${all('look')[0]}`); }
} finally { await browser.close(); }
