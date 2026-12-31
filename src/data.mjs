// Loads every content file once and adds the lookups the templates need.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const readJson = (file) => {
  try { return JSON.parse(readFileSync(file, 'utf8')); } catch (e) { throw new Error(`${file}: ${e.message}`); }
};

const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
const numberWord = (n) => WORDS[n] ?? String(n);

const by = (items, key = 'id') => new Map(items.map((x) => [x[key], x]));

/** Width and height of a WebP, JPG or PNG, read from the file itself. */
function sizeOf(file) {
  const b = readFileSync(file);
  if (b.toString('latin1', 8, 12) === 'WEBP') {
    const kind = b.toString('latin1', 12, 16);
    if (kind === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
    if (kind === 'VP8L') { const v = b.readUInt32LE(21); return [(v & 0x3fff) + 1, ((v >> 14) & 0x3fff) + 1]; }
    return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  }
  if (b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  for (let i = 2; i < b.length - 9;) {
    if (b[i] !== 0xff) { i++; continue; }
    const m = b[i + 1];
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    i += 2 + b.readUInt16BE(i + 2);
  }
  throw new Error(`${file}: the image size could not be read`);
}

const seconds = (t) => t.split(':').reduce((a, v) => a * 60 + Number(v), 0);
const remember = (fn) => { const seen = new Map(); return (key) => { if (!seen.has(key)) seen.set(key, fn(key)); return seen.get(key); }; };

export function loadData(root) {
  const c = (name) => readJson(join(root, 'content', `${name}.json`));
  const config = readJson(join(root, 'site.config.json'));
  const d = {
    config,
    profile: c('profile'), numbers: c('numbers').items, experience: c('experience'), certifications: c('certifications'),
    recommendations: c('recommendations'), skills: c('skills'), builds: c('builds'), roles: c('roles').items, faq: c('faq').items,
    demo: c('demo-lead'), clients: c('clients'), match: c('match'), resume: c('resume'), videos: c('videos').items, reminders: c('reminders').items,
  };
  d.work = readdirSync(join(root, 'content', 'work')).filter((f) => f.endsWith('.json')).map((f) => readJson(join(root, 'content', 'work', f)))
    .sort((a, b) => (a.featured ?? 99) - (b.featured ?? 99) || String(b.date).localeCompare(String(a.date)));
  d.workBy = by(d.work, 'slug');
  d.skillBy = by(d.skills.items);
  d.certBy = by(d.certifications.items);
  d.recBy = by(d.recommendations.items);
  d.roleBy = by(d.roles, 'slug');
  d.numberBy = by(d.numbers);
  d.videoBy = by(d.videos);
  d.linkedinRecs = d.recommendations.items.filter((r) => r.source === 'linkedin');
  d.earned = d.certifications.items.filter((x) => x.status === 'earned').sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));
  d.next = [...d.certifications.items.filter((x) => x.status !== 'earned'), ...(d.certifications.next ?? [])];
  const e = d.experience;
  d.expBy = by([...e.work, ...e.teaching, ...e.earlier, ...e.education]);
  d.current = e.work.filter((j) => j.to === 'present');

  // Counts in the page texts are filled in here, so they never go out of date: "{skills} skills"
  const issuers = d.certifications.wellKnown.filter((name) => d.earned.some((x) => x.issuer.includes(name)));
  const facts = {
    cases: d.work.length, skills: d.skills.items.length, certificates: d.earned.length, linkedin: d.linkedinRecs.length, reviews: d.recommendations.items.length,
    roles: d.roles.length, workflows: d.builds.workflows.length, issuers: issuers.slice(0, 5).join(', '), employer: d.current[0]?.company, appointments: d.numberBy.get('appointments')?.n,
  };
  d.fill = (s) => s?.replace(/\{(\w+)\}/g, (all, k) => { const low = k[0].toLowerCase() + k.slice(1); return low in facts ? (k === low ? facts[k] : numberWord(facts[low])) : all; });
  const pages = c('pages');
  d.page = (name) => { if (!pages[name]) throw new Error(`content/pages.json has no page called "${name}"`); return Object.fromEntries(Object.entries(pages[name]).map(([k, v]) => [k, d.fill(v)])); };

  // Certificates count as proof for the skills they cover, without listing them twice by hand.
  // The newest exam comes right after the best piece of work, because pages show only the first few.
  for (const s of d.skills.items) {
    const certs = d.earned.filter((x) => x.skills?.includes(s.id)), exam = certs.find((x) => x.kind === 'certification');
    const [best, ...rest] = s.proof ?? [];
    s.proof = [...new Set([best, exam && `cert:${exam.id}`, ...rest, ...certs.map((x) => `cert:${x.id}`)].filter(Boolean))];
  }

  const sections = { workflows: 'Workflow library', patterns: 'Automation patterns', agents: 'AI agents', integrations: 'Integrations', code: 'Code', templates: 'Templates' };
  /** Turns "work:silent-failure" into a link and a label. */
  d.proof = (ref) => {
    const [kind, id] = ref.split(':');
    if (kind === 'work') return { kind: 'Case study', href: `/work/${id}/`, label: d.workBy.get(id).short };
    if (kind === 'builds') return { kind: 'Builds', href: `/builds/#${id}`, label: sections[id] };
    if (kind === 'cert') return { kind: 'Certificate', href: `/certifications/#${id}`, label: d.certBy.get(id).name };
    if (kind === 'rec') return { kind: 'Recommendation', href: `/recommendations/#${id}`, label: d.recBy.get(id).name };
    if (kind === 'exp') return { kind: 'Experience', href: `/experience/#${id}`, label: d.expBy.get(id).company ?? d.expBy.get(id).school };
    throw new Error(`Unknown proof "${ref}"`);
  };
  // The site's date is the newest entry in the changelog, so it only changes when something was updated.
  d.updated = /^## (\d{4}-\d{2}-\d{2})/m.exec(readFileSync(join(root, 'CHANGELOG.md'), 'utf8'))?.[1];
  if (!d.updated) throw new Error('CHANGELOG.md needs an entry that starts with "## YYYY-MM-DD"');
  // The text size the PDF was printed at, so the Word and web versions match it
  const sizeFile = join(root, 'assets', 'generated', 'resume-size.json');
  d.resumeSize = existsSync(sizeFile) ? JSON.parse(readFileSync(sizeFile, 'utf8')) : 9.6;
  d.imageSize = remember((file) => sizeOf(join(root, 'assets', 'img', file)));
  d.captions = remember((file) => readFileSync(join(root, 'assets', 'video', file), 'utf8').replace(/\r/g, '').split('\n\n')
    .map((b) => /([\d:.]+) --> ([\d:.]+).*\n([\s\S]+)/.exec(b)).filter(Boolean).map((m) => ({ start: seconds(m[1]), end: seconds(m[2]), text: m[3].trim().replace(/\n/g, ' ') })));
  d.hasOg = (name) => existsSync(join(root, 'assets', 'generated', 'og', `${name}.jpg`));
  return d;
}
