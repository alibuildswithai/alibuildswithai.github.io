// Small helpers shared by every template. No dependencies.

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const UNESC = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" };
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
export const unesc = (v) => String(v ?? '').replace(/&(?:amp|lt|gt|quot|#39);/g, (c) => UNESC[c]);

/** Marks a string as safe HTML. Use only for markup made by the templates. */
export const raw = (v) => ({ __html: String(v ?? ''), toString() { return this.__html; } });

const put = (v) => {
  if (v === null || v === undefined || v === false || v === true) return '';
  if (Array.isArray(v)) return v.map(put).join('');
  if (typeof v === 'object' && '__html' in v) return v.__html;
  return esc(v);
};

/** Tagged template: everything put into it is escaped unless it is raw() or another html``. */
export function html(parts, ...values) {
  let out = '';
  parts.forEach((p, i) => { out += p + (i < values.length ? put(values[i]) : ''); });
  return raw(out);
}

/** "an AI Automation Engineer", "a Sales Development Representative" */
export const withA = (s) => `${/^[AEIOU]/i.test(s) ? 'an' : 'a'} ${s}`;

export const slugify = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** "2025-09-23" gives "23 Sep 2025". "2025-09" gives "Sep 2025". "2025" gives "2025". */
export function fmtDate(iso, long = false) {
  if (!iso) return '';
  const [y, m, d] = String(iso).split('-').map(Number);
  const name = m ? (long ? MONTHS_LONG : MONTHS)[m - 1] : '';
  return [d || '', name, y].filter(Boolean).join(' ');
}

/** "Sep 2025 to Present" */
export const fmtRange = (from, to) => [fmtDate(from), to === 'present' ? 'Present' : fmtDate(to)].filter(Boolean).join(' to ');

/** The start of a day in a time zone, the way search engines want a date: "2026-12-31T00:00:00+05:00". */
export const dayStart = (day, timeZone) => `${day}T00:00:00${new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'longOffset' }).formatToParts(new Date(`${day}T00:00:00Z`)).find((x) => x.type === 'timeZoneName').value.slice(3) || '+00:00'}`;

export const timeTag = (iso, long) => html`<time datetime="${iso}">${fmtDate(iso, long)}</time>`;

export const fmtNum = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

/** Plain text version of the light markup used in content files. */
export const plain = (s) => String(s ?? '')
  .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
  .replace(/\*\*([^*]+)\*\*/g, '$1')
  .replace(/`([^`]+)`/g, '$1');

export const list = (items, last = ' and ') => (items.length < 2 ? items.join('') : items.slice(0, -1).join(', ') + last + items.at(-1));

/**
 * The page context. Everything that depends on where a page sits goes through here,
 * so the same content works at a domain root, in a GitHub project folder,
 * and as a copy that opens with a double click.
 */
export function makeCtx({ path, mode, siteUrl, assetHash, data }) {
  const is404 = path === '/404/';
  const depth = path.split('/').filter(Boolean).length;
  const rootPath = siteUrl ? new URL(siteUrl).pathname.replace(/\/?$/, '/') : './';
  // GitHub shows the 404 page at any address, so it needs links from the site root.
  const base = is404 && mode === 'deploy' && siteUrl ? rootPath : is404 && mode === 'deploy' ? './' : depth === 0 ? './' : '../'.repeat(depth);
  const ctx = {
    path, mode, siteUrl, data,
    /** Link to a page or file on this site. Takes "/work/x/" or "/work/#top". */
    to(target) {
      const [p, hash] = target.split('#');
      if (!p) return `#${hash}`;
      const isPage = p.endsWith('/');
      const page = is404 && p === '/404/' ? '' : p.replace(/^\//, '');
      if (isPage && p === path && hash) return `#${hash}`;
      return base + page + (isPage && mode === 'preview' ? 'index.html' : '') + (hash ? `#${hash}` : '');
    },
    asset(file) {
      const h = mode === 'deploy' ? assetHash?.(file) : '';
      return `${base}assets/${file}${h ? `?v=${h}` : ''}`;
    },
    /** Full address, or null while the site has no address yet. */
    abs: (target) => (siteUrl ? siteUrl.replace(/\/$/, '') + target : null),
    /** Light markup in content: **bold**, `code`, [text](link). Internal links start with "/". */
    md(s) {
      let out = esc(s);
      out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
      out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
      out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, text, href) => ctx.link(unesc(href), raw(text)).__html);
      return raw(out);
    },
    link(href, label, cls = '') {
      const c = cls ? html` class="${cls}"` : '';
      if (/^https?:/.test(href)) return html`<a href="${href}"${c} rel="noopener" target="_blank">${label}<span class="sr"> (opens in a new tab)</span></a>`;
      if (/^(mailto|tel):/.test(href)) return html`<a href="${href}"${c}>${label}</a>`;
      return html`<a href="${ctx.to(href)}"${c}>${label}</a>`;
    },
  };
  return ctx;
}

const SKIP = /^(code|pre|samp|textarea)$/;
const BLOCK = /^(p|div|li|ul|ol|h[1-6]|section|article|aside|header|footer|main|nav|figure|figcaption|td|th|tr|table|dt|dd|dl|blockquote|button|option|label|br|hr|summary|details|title|text|q|cite)$/;

const TAGS = /(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->|<[^>]+>)/;

/** Turns straight quotes into curly ones in visible text, and keeps "8:42 PM" on one line. Content files keep plain quotes. */
export function curlQuotes(doc) {
  let prev = ' ';
  let skip = 0;
  return doc.split(TAGS).map((part) => {
    if (!part) return part;
    if (part[0] === '<') {
      const m = /^<(\/?)([a-z0-9]+)/i.exec(part);
      if (m) {
        const tag = m[2].toLowerCase();
        if (SKIP.test(tag)) skip = Math.max(0, skip + (m[1] ? -1 : part.endsWith('/>') ? 0 : 1));
        if (BLOCK.test(tag)) prev = ' ';
      }
      return part;
    }
    if (skip) { prev = part.at(-1); return part; }
    const text = part.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/(\d) (?=[AP]M\b)/g, '$1\u00a0');
    let out = '';
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      const opens = /[\s([{\u201c\u2018]/.test(prev);
      if (c === '"') out += opens ? '\u201c' : '\u201d';
      else if (c === "'") out += opens && !/\d/.test(text[i + 1] ?? '') ? '\u2018' : '\u2019';
      else out += c;
      prev = out.at(-1);
    }
    return out;
  }).join('');
}

const VOID = /^(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/;

/** Keeps short hyphenated words on one line: "no-show" in running text, and all of them in a heading. */
export function keepWords(doc) {
  const open = [];
  return doc.split(TAGS).map((part) => {
    if (part[0] === '<') {
      const m = /^<(\/?)([a-z0-9]+)/i.exec(part), tag = m?.[2].toLowerCase();
      if (m && !VOID.test(tag) && !/\/>$|^<s(cript|tyle)/i.test(part)) { if (m[1]) open.pop(); else open.push(tag); }
      return part;
    }
    if (!part.includes('-')) return part;
    const heading = open.some((t) => /^h[1-3]$/.test(t));
    if (!heading && !/^(p|dd|td|span)$/.test(open.at(-1))) return part;
    return part.replace(/[\w\u2019]+(?:-[\w\u2019]+)+/g, (w) => (w.length < 17 && (heading || /^.{1,3}-/.test(w)) ? `<span class="nb">${w}</span>` : w));
  }).join('');
}
