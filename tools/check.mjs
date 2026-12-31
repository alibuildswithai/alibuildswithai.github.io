#!/usr/bin/env node
// Checks the content and the finished website before anything goes live.
//
//   node tools/check.mjs            checks content/ and docs/
//   node tools/check.mjs --links    also opens every outside link and reports the ones that don't answer
//   node tools/check.mjs --content  checks only content/, without a finished website
//
// tools/publish.mjs runs this before every upload. If anything fails, nothing is uploaded and the old version stays online.

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, posix, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { coverKinds } from '../src/art.mjs';
import { loadData } from '../src/data.mjs';
import { unesc } from '../src/lib.mjs';
import { RESUME_FILE } from '../src/resume.mjs';
import { visualKinds } from '../src/visuals.mjs';
import { outdated } from './media.mjs';
import { privacyRules } from './privacy.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'docs');
const problems = [], notes = [];
const bad = (where, what) => problems.push([where, what]);
const count = { pages: 0, links: 0, pictures: 0, files: 0 };

const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (/^(node_modules|\.git|\.look|docs)$/.test(e.name) ? [] : e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
const slash = (p) => p.replace(/\\/g, '/');

/* ---------- 1. Content files ---------- */

let data;
try { data = loadData(root); } catch (e) { console.error(`FAILED  ${e.message}`); process.exit(1); }

const isDay = (s) => /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(s) && !Number.isNaN(Date.parse(s));
const isMonth = (s) => /^\d{4}-(0[1-9]|1[0-2])$/.test(s);
const need = (item, keys, where) => { for (const k of keys) if (item[k] === undefined || item[k] === '' || (Array.isArray(item[k]) && !item[k].length)) bad(where, `"${k}" is missing`); };
const known = (map, ids, where, kind) => { for (const id of ids ?? []) if (!map.has(id)) bad(where, `there is no ${kind} called "${id}"`); };
const unique = (items, key, where) => { const seen = new Set(); for (const x of items) { if (seen.has(x[key])) bad(where, `"${x[key]}" is used twice`); seen.add(x[key]); } };
const picture = (file, where) => { if (!file || !existsSync(join(root, 'assets', 'img', file))) bad(where, `assets/img/${file} is missing`); };
const straight = (s) => String(s).replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"');
const fullText = (r) => [r.pull, r.excerpt, ...[r.text].flat()].filter(Boolean).join('\n');
/** A quote has to be word for word, because it carries someone's name. */
const wordForWord = (q, where) => {
  const r = data.recBy.get(q.id);
  if (!r) return bad(where, `there is no recommendation called "${q.id}"`);
  if (q.text && !straight(fullText(r)).includes(straight(q.text))) bad(where, `this quote is not word for word what ${r.name} wrote: "${q.text}"`);
};

for (const w of data.work) {
  const at = `content/work/${w.slug}.json`;
  need(w, ['slug', 'title', 'short', 'card', 'lead', 'date', 'published', 'topics', 'skills', 'art', 'sections', 'seo'], at);
  if (!existsSync(join(root, at))) bad(at, 'the file name and the slug must be the same');
  if (!isMonth(w.date) && !isDay(w.date)) bad(at, 'date must look like 2027-01');
  if (w.published && !isDay(w.published)) bad(at, 'published must be the day it goes online here, like 2027-01-31');
  known(data.skillBy, w.skills, at, 'skill'); known(data.roleBy, w.roles, at, 'role'); known(data.workBy, w.related, at, 'case study');
  (w.quotes ?? []).forEach((q) => wordForWord(q, at));
}
for (const c of data.certifications.items) {
  const at = `certifications.json, ${c.id}`;
  need(c, ['id', 'name', 'issuer', 'status', 'kind', 'area'], at);
  if (!/^(earned|in-progress|planned)$/.test(c.status)) bad(at, 'status must be earned, in-progress or planned');
  if (!/^(certification|course)$/.test(c.kind)) bad(at, 'kind must be certification or course');
  if (c.status === 'earned' && !isDay(c.date ?? '')) bad(at, 'an earned certificate needs its date, like 2027-01-31');
  if (c.status === 'earned' && c.date > new Date(Date.now() + 864e5).toISOString().slice(0, 10)) bad(at, 'the date is in the future');
  if (!data.certifications.areas.some((a) => a.id === c.area)) bad(at, `there is no area called "${c.area}"`);
  if (c.verify && !/^https:\/\//.test(c.verify)) bad(at, 'verify must start with https://');
  if (c.image) picture(c.image, at);
  if (c.status === 'earned' && !c.verify && !c.image) bad(at, 'has no link (verify) and no picture (image), and the page promises one of them. Ask Ali for the link or the certificate file.');
  known(data.skillBy, c.skills, at, 'skill');
}
unique([...data.certifications.items, ...data.certifications.next], 'id', 'certifications.json');
for (const r of data.recommendations.items) need(r, ['id', 'name', 'role', 'relation', 'date', 'source', 'text'], `recommendations.json, ${r.id}`);
for (const r of data.recommendations.items) if (r.pull && !straight([r.text].flat().join('\n')).includes(straight(r.pull))) bad(`recommendations.json, ${r.id}`, 'the highlighted sentence is not in the full text');
unique(data.recommendations.items, 'id', 'recommendations.json');
for (const s of data.skills.items) {
  const at = `skills.json, ${s.id}`;
  need(s, ['id', 'name', 'level', 'group'], at);
  if (!data.skills.levels.some((l) => l.id === s.level)) bad(at, `there is no level called "${s.level}"`);
  if (!data.skills.groups.some((g) => g.id === s.group)) bad(at, `there is no group called "${s.group}"`);
  for (const p of s.proof) try { data.proof(p); } catch { bad(at, `the proof "${p}" points to nothing`); }
}
unique(data.skills.items, 'id', 'skills.json');
for (const n of data.skills.notYet) known(data.skillBy, n.near, `skills.json, not yet: ${n.name}`, 'skill');
for (const r of data.roles) {
  const at = `roles.json, ${r.slug}`;
  need(r, ['slug', 'title', 'lead', 'evidence', 'work', 'skills', 'quote', 'honest', 'seo'], at);
  known(data.workBy, r.work, at, 'case study'); known(data.skillBy, r.skills, at, 'skill'); wordForWord(r.quote, at);
}
for (const kind of ['work', 'teaching', 'earlier']) for (const e of data.experience[kind]) {
  const at = `experience.json, ${e.id}`;
  need(e, ['id', 'company', 'title', 'points'], at);
  if ((e.from && !isMonth(e.from)) || (e.to && e.to !== 'present' && !isMonth(e.to))) bad(at, 'dates must look like 2027-01, or "present"');
  if (e.from && e.to && e.to !== 'present' && e.from > e.to) bad(at, 'it ends before it starts');
  known(data.skillBy, e.skills, at, 'skill');
}
// The resume and the site have to agree about each job
for (const j of data.resume.experience) {
  const same = data.experience.work.find((e) => e.company === j.company);
  if (!same) bad('resume.json', `${j.company} is not in experience.json`);
  else if (same.from !== j.from || same.to !== j.to) bad('resume.json', `the dates for ${j.company} differ from experience.json`);
}
for (const n of data.numbers) need(n, ['id', 'n', 'text', 'short', 'source', 'href'], `numbers.json, ${n.id}`);
for (const v of data.videos) {
  const at = `videos.json, ${v.id}`;
  need(v, ['id', 'title', 'file', 'poster', 'width', 'height', 'seconds', 'uploaded'], at);
  if (v.uploaded && !isDay(v.uploaded)) bad(at, 'uploaded must be the day it goes online here, like 2027-01-31');
  for (const f of [`video/${v.file}`, `video/${v.file?.replace(/\.mp4$/, '')}.en.vtt`, `img/${v.poster}`]) if (!existsSync(join(root, 'assets', f))) bad(at, `assets/${f} is missing`);
}
// The parts of a case study: drawings, charts, pictures and videos
const BLOCKS = ['p', 'list', 'steps', 'visual', 'note', 'tags', 'clients', 'cite'];
for (const w of data.work) {
  const at = `content/work/${w.slug}.json`;
  if (w.video && !data.videoBy.has(w.video)) bad(at, `there is no video called "${w.video}" in videos.json`);
  if (w.art && !coverKinds.includes(w.art.kind)) bad(at, `there is no drawing called "${w.art.kind}". Choose from: ${coverKinds.join(', ')}`);
  for (const b of (w.sections ?? []).flatMap((s) => s.blocks ?? [])) {
    const v = b.visual;
    if (!BLOCKS.some((k) => b[k])) bad(at, `this block has no known type: ${JSON.stringify(b).slice(0, 80)}`);
    if (!v) continue;
    if (!visualKinds.includes(v.kind)) bad(at, `there is no chart called "${v.kind}". Choose from: ${visualKinds.join(', ')}`);
    if (!v.caption) bad(at, `the "${v.kind}" chart has no caption`);
    for (const x of v.kind === 'image' ? [v] : v.kind === 'images' ? v.items : []) picture(x.src, at);
  }
}
for (const w of data.builds.workflows) picture(w.image, `builds.json, ${w.id}`);
if (!data.numberBy.has(data.profile.flagship.number)) bad('profile.json, flagship', `there is no number called "${data.profile.flagship.number}"`);
// Sentences that are only true for a while
const today = new Date().toISOString().slice(0, 10);
for (const r of data.reminders) if (r.until < today) notes.push(`Read this again, it may be out of date since ${r.until}: ${r.what}. See ${r.where.join(', ')}. Then set a new date in content/reminders.json.`);

// Dashes and filler. Quotes from other people stay as they were written.
const FILLER = /\b(spearhead\w*|leverag\w+|passionate|results-driven|cutting-edge|seamless\w*|synerg\w+|game-chang\w+|revolutioni[sz]\w+|unlock\w* (?:the|your|new|growth|potential|value)|elevate\w*|empower\w*|delve\w*|lorem ipsum)\b/i;
const strings = (v, path = '') => (typeof v === 'string' ? [[path, v]] : v && typeof v === 'object' ? Object.entries(v).flatMap(([k, x]) => (k === '_help' ? [] : strings(x, path ? `${path}.${k}` : k))) : []);
for (const file of walk(join(root, 'content'))) {
  const name = slash(relative(join(root, 'content'), file));
  for (const [path, s] of strings(JSON.parse(readFileSync(file, 'utf8')))) {
    if (name === 'recommendations.json' && /\.(text|pull|excerpt)/.test(path)) continue;
    if (/quote/.test(path) || /^sample/.test(path)) continue;
    if (/[\u2013\u2014\u2015]|\s--?\s/.test(s.replace(/\b([A-Z][a-z]{2} \d{4}) - (?=[A-Z][a-z]{2} \d{4}|Present)/g, '$1 to ')) && !/\.(code|a)$/.test(path)) bad(`${name}, ${path}`, `has a dash used as punctuation: "${s.slice(0, 80)}"`);
    if (FILLER.test(s) && !/aliases/.test(path)) bad(`${name}, ${path}`, `has a filler word: "${FILLER.exec(s)[0]}"`);
    if (/\bCVs?\b/.test(s) && !/aliases|\.any/.test(path)) bad(`${name}, ${path}`, 'says CV. Ali uses "resume".');
  }
}

if (process.argv.includes('--content')) finish('The content files are fine.');

/* ---------- 2. The finished pages ---------- */

if (!existsSync(join(out, 'index.html'))) { console.error('FAILED  There is no website to check yet. Run: node build.mjs'); process.exit(1); }
const files = new Set(walk(out).map((f) => slash(relative(out, f))));
const htmlFiles = [...files].filter((f) => f.endsWith('.html'));
const attr = (tag, name) => { const m = new RegExp(`\\s${name}(?:="([^"]*)")?(?=[\\s/>])`).exec(tag); return m ? unesc(m[1] ?? '') : null; };
const kb = (n) => Math.round(n / 1024);
const pages = new Map(), outside = new Map();
// The public address of this build, read back from the home page
const canonical = /<link rel="canonical" href="([^"]+)"/.exec(readFileSync(join(out, 'index.html'), 'utf8'))?.[1] ?? '';
const basePath = canonical ? new URL(canonical).pathname : '/';

for (const f of htmlFiles) {
  const doc = readFileSync(join(out, f), 'utf8');
  const tags = doc.replace(/<!--[\s\S]*?-->/g, '').match(/<[a-z][^>]*>/gi) ?? [];
  const ids = tags.map((t) => attr(t, 'id')).filter((x) => x !== null);
  const visible = unesc(doc.replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1>/g, ' ').replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, (t) => (/^<\/?(b|i|em|strong|a|span|code|mark|small|q|time|sup|sub)\b/.test(t) ? '' : '\n')));
  pages.set(f, { doc, tags, ids: new Set(ids), visible });
  const twice = ids.filter((x, i) => ids.indexOf(x) !== i);
  if (twice.length) bad(f, `the id "${twice[0]}" is used twice`);
}

/** Where a link inside a page leads: [file, anchor], or null for links to other sites. */
const lead = (from, href) => {
  // A full address of this same site counts as a link inside it
  const inside = canonical && href.startsWith(canonical) ? basePath + href.slice(canonical.length) : href;
  if (/^(https?:)?\/\//.test(inside)) return null;
  const [path, hash] = inside.split('#');
  const clean = decodeURI(path.split('?')[0]);
  if (!clean) return [from, hash];
  const full = clean.startsWith('/') ? clean.replace(basePath, '') : posix.normalize(posix.join(posix.dirname(from), clean));
  const file = full === '.' || full === './' || full === '' ? 'index.html' : full.endsWith('/') ? `${full}index.html` : full;
  return [file.replace(/^\.\//, ''), hash];
};

const titles = new Map(), descriptions = new Map();
for (const [f, { doc, tags, visible }] of pages) {
  count.pages++;
  const title = unesc(/<title>([^<]*)<\/title>/.exec(doc)?.[1] ?? ''), description = attr(tags.find((t) => /^<meta name="description"/.test(t)) ?? '', 'content') ?? '';
  const hidden = /<meta name="robots" content="noindex">/.test(doc);
  if (title.length < 10 || title.length > 70) bad(f, `the title has ${title.length} characters (10 to 70 is right): "${title}"`);
  if (!hidden && (description.length < 70 || description.length > 170)) bad(f, `the description has ${description.length} characters (70 to 170 is right)`);
  if (titles.has(title)) bad(f, `has the same title as ${titles.get(title)}`); titles.set(title, f);
  if (!hidden) { if (descriptions.has(description)) bad(f, `has the same description as ${descriptions.get(description)}`); descriptions.set(description, f); }
  if (!/<html lang="en"/.test(doc)) bad(f, 'the page has no language');
  if (canonical && !hidden && !/<link rel="canonical"/.test(doc)) bad(f, 'has no canonical address');

  // The picture people see when the page is shared
  const share = attr(tags.find((t) => /^<meta property="og:image"/.test(t)) ?? '', 'content');
  if (canonical && !hidden && !share) bad(f, 'has no share picture');
  if (share) { const to = lead(f, share); if (!to || !files.has(to[0])) bad(f, `the share picture doesn't exist: ${share}`); }

  const heads = [...doc.matchAll(/<h([1-6])\b/g)].map((m) => +m[1]);
  if (heads.filter((h) => h === 1).length !== 1) bad(f, `has ${heads.filter((h) => h === 1).length} main headings. It needs exactly one.`);
  heads.forEach((h, i) => { if (i && h > heads[i - 1] + 1) bad(f, `a heading jumps from level ${heads[i - 1]} to ${h}`); });

  for (const t of tags) {
    const tag = /^<([a-z0-9]+)/i.exec(t)[1].toLowerCase();
    if (tag === 'img') {
      count.pictures++;
      if (attr(t, 'alt') === null) bad(f, `a picture has no description: ${attr(t, 'src')}`);
      if (attr(t, 'src') !== null && (!attr(t, 'width') || !attr(t, 'height'))) bad(f, `a picture has no size: ${attr(t, 'src')}`);
    }
    if (tag === 'a' && attr(t, 'target') === '_blank' && !/noopener/.test(attr(t, 'rel') ?? '')) bad(f, `an outside link has no rel="noopener": ${attr(t, 'href')}`);
    const links = [attr(t, 'href'), attr(t, 'src'), attr(t, 'poster'), attr(t, 'data-zoom'), ...(attr(t, 'srcset') ?? '').split(',').map((s) => s.trim().split(' ')[0])].filter(Boolean);
    for (const href of links) {
      if (/^(mailto:|tel:|data:)/.test(href)) continue;
      const to = lead(f, href);
      if (!to) { if (tag === 'a' || tag === 'link') outside.set(href, f); continue; }
      count.links++;
      if (!files.has(to[0])) bad(f, `a link leads to a page or file that doesn't exist: ${href}`);
      else if (to[1] && pages.has(to[0]) && !pages.get(to[0]).ids.has(to[1])) bad(f, `a link leads to a part of a page that doesn't exist: ${href}`);
    }
  }
  for (const [, tag, attrs, inner] of doc.matchAll(/<(a|button)\b([^>]*)>([\s\S]*?)<\/\1>/g)) {
    if (!/aria-label="[^"]+"/.test(attrs) && !inner.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<img[^>]*alt="([^"]*)"[^>]*>/g, '$1').replace(/<[^>]+>/g, '').trim()) bad(f, `a ${tag === 'a' ? 'link' : 'button'} has no name: ${attrs.slice(0, 80)}`);
  }
  for (const [, json] of doc.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    let parts = [];
    try { parts = JSON.parse(json)['@graph'] ?? []; } catch { bad(f, 'the data for search engines is broken'); }
    // Google reports these when they come without a time and a time zone
    for (const x of parts) if (x['@type'] !== 'ScholarlyArticle') for (const k of ['datePublished', 'dateModified', 'uploadDate']) if (x[k] && !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d[+-]\d\d:\d\d$/.test(x[k])) bad(f, `gives search engines a date without its time and time zone: ${k} ${x[k]}`);
  }

  const slip = /\[object |\bundefined\b|\bNaN\b|\*\*|\]\(\/|\]\(https/.exec(visible);
  if (slip) bad(f, `shows a mistake: "${visible.slice(Math.max(0, slip.index - 40), slip.index + 40).replace(/\s+/g, ' ')}"`);
  const size = gzipSync(doc).length;
  if (size > 70 * 1024) bad(f, `is heavy: ${kb(size)} KB compressed`);
}

// The same headline number everywhere
const everywhere = [...[...pages].map(([f, p]) => [f, p.visible]), ...[`${RESUME_FILE}.txt`, 'llms.txt', 'resume.json'].filter((f) => files.has(f)).map((f) => [f, readFileSync(join(out, f), 'utf8')])];
for (const n of data.numbers) if (n.same) for (const [f, text] of everywhere) for (const m of text.matchAll(new RegExp(n.same, 'g'))) if (m[1] !== n.n) bad(f, `says "${m[0]}", but numbers.json says ${n.n}`);

// Client names belong in the list of approvals and nowhere else, so no result or problem is tied to a name
const listPage = /^(work\/a2p-10dlc-approvals\/index\.(html|md)|llms-full\.txt)$/;
for (const f of files) if (/\.(html|md|txt|json|vtt)$/.test(f) && !listPage.test(f)) { const s = readFileSync(join(out, f), 'utf8'); for (const name of data.clients.names) { const short = name.replace(/,? (LLC|Inc\.?)( \(.*\))?$/, ''); if (s.includes(short)) bad(f, `names a client outside the approvals list: ${short}`); } }

// Files that must be there
for (const f of [`${RESUME_FILE}.pdf`, `${RESUME_FILE}.docx`, `${RESUME_FILE}.txt`, 'resume.json', 'ali-hassan.vcf', 'robots.txt', 'llms.txt', 'llms-full.txt', 'site.webmanifest', 'favicon.ico', '404.html', '.well-known/security.txt', ...(canonical ? ['sitemap.xml', 'feed.json'] : [])]) if (!files.has(f)) bad(f, 'is missing');
const pdf = files.has(`${RESUME_FILE}.pdf`) ? readFileSync(join(out, `${RESUME_FILE}.pdf`)) : null;
if (pdf) { const n = pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length ?? 0; if (n !== 1) bad(`${RESUME_FILE}.pdf`, `has ${n} pages. It must be one.`); }
// A mistake in the content can stop this comparison. Then the mistake is already on the list.
try { for (const f of outdated({ root, data, siteUrl: canonical })) bad(`assets/generated/${f}`, 'is missing or older than the content. Run node build.mjs, without --no-media, on a computer with Edge or Chrome.'); } catch (e) { if (!problems.length) throw e; }

// Google takes the site out of Ali's Search Console when this line goes missing
const proof = data.config.googleVerification;
if (proof && !pages.get('index.html').tags.some((t) => /^<meta name="google-site-verification"/.test(t) && attr(t, 'content') === proof)) bad('index.html', 'has lost the line that shows Google who owns the site. See googleVerification in site.config.json.');

// Weight
const LIMIT ={ css: 80, js: 40, webp: 400, jpg: 500, png: 300, svg: 120, woff2: 60, mp4: 25000 };
for (const f of files) {
  count.files++;
  const ext = f.split('.').pop(), size = kb(statSync(join(out, f)).size);
  if (LIMIT[ext] && size > LIMIT[ext]) bad(f, `is ${size} KB. The limit for ${ext} files is ${LIMIT[ext]} KB.`);
}

/* ---------- 3. Privacy ---------- */

const rules = privacyRules(root, data.profile);
if (!rules.hasNames) notes.push('The list of private names is not on this computer, so names were not checked. All other privacy checks ran.');
const readable = /\.(html|md|txt|json|js|mjs|css|vtt|xml|svg|vcf|yml|yaml|webmanifest|ps1)$/;

const look = (label, file) => {
  let s = readFileSync(file, 'utf8').replace(/data:[^;,"')]+;base64,[A-Za-z0-9+/=]+/g, '');
  if (file.endsWith('.vcf')) s = s.replace(/^PHOTO[\s\S]*?(?=^END)/m, '');
  for (const what of rules.find(s, { phones: /\.(html|md|txt|json|vtt|vcf)$/.test(file), secrets: !label.endsWith('tools/privacy.mjs') })) bad(label, what);
};
for (const f of files) if (readable.test(f)) look(f, join(out, f));
for (const file of walk(root)) { const f = slash(relative(root, file)); if (readable.test(f)) look(`source, ${f}`, file); }
// Photos can carry the place and phone they were taken with
for (const f of files) if (/\.(jpe?g|webp|png)$/.test(f)) { const s = readFileSync(join(out, f)).toString('latin1'); if (/Exif\0\0|EXIF[\s\S]{4}(?:II|MM)|GPSLatitude|eXIf/.test(s)) bad(f, 'still has camera data inside. Save it again with tools/image.mjs.'); }

/* ---------- 4. Outside links, only when asked ---------- */

if (process.argv.includes('--links')) {
  const list = [...outside].filter(([h]) => !canonical || !h.startsWith(canonical));
  const quiet = /linkedin\.com|credly\.com/; // These refuse programs, so a person has to look
  const queue = [...list];
  const one = async ([href, f]) => {
    if (quiet.test(href)) { notes.push(`Open this one yourself, it blocks programs: ${href}`); return; }
    try {
      const r = await fetch(href, { redirect: 'follow', signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'Mozilla/5.0 (link check)' } });
      if (r.status === 404 || r.status === 410 || r.status >= 500) bad(f, `an outside link answers ${r.status}: ${href}`);
      else if (!r.ok) notes.push(`${r.status} from ${href}. Open it yourself to be sure.`);
    } catch (e) { notes.push(`No answer from ${href} (${e.name}). Open it yourself to be sure.`); }
  };
  await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length) await one(queue.shift()); }));
}

finish(`All checks passed: ${count.pages} pages, ${count.links} links, ${count.pictures} pictures, ${count.files} files.`);

/* ---------- Result ---------- */

function finish(allGood) {
  for (const n of [...new Set(notes)]) console.log(`Note    ${n}`);
  for (const [where, what] of problems) console.error(`FAILED  ${where}: ${what}`);
  if (problems.length) console.error(`\n${problems.length} ${problems.length === 1 ? 'thing needs' : 'things need'} fixing before this goes live.`);
  else console.log(allGood);
  process.exit(problems.length ? 1 : 0);
}
