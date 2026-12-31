// What may never become public. The checker uses these rules for every file,
// and publish.mjs uses them for the message and the file names that go with an upload.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const EMAIL = /[a-z0-9._%+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+/gi;
const PHONE = /\+\d[\d\s().-]{8,17}\d|\(?\b\d{3}\)?[ .-]\d{3}[ .-]\d{4}\b/g;
const SECRETS = [
  ['a national ID number', /\b\d{5}-\d{7}-\d\b/],
  ['a Twilio ID or key', /\b(?:AC|SK|CN|BN|BU|QE|CU|MG|PN|VA)[0-9a-f]{32}\b/],
  ['an access token', /\beyJ[\w-]{20,}\.[\w-]{10,}|\bsk-[\w-]{20,}|\bpit-[0-9a-f-]{30,}|\bAIza[\w-]{35}|\bgh[pousr]_\w{36}|\bgithub_pat_\w{30,}|\bxox[abprs]-[\w-]{10,}|\bBearer [\w.-]{20,}/],
  ['a street address', /\b\d+\s+(?:[A-Z][a-z]+\s){1,3}(?:Street|Road|Avenue|Boulevard|Lane)\b/],
];
const digits = (s) => s.replace(/\D/g, '');
// Example numbers that can't belong to anyone: the 555 01xx range
const invented = (p) => /555-?01\d\d$/.test(p.replace(/[\s().]/g, '')) || /^1?\d{3}55501\d\d$/.test(digits(p));

/** The rules for this site. `hasNames` is false on a computer that doesn't have Ali's private list of names. */
export function privacyRules(root, profile) {
  // The list lives in Ali's private folder, outside this one, and is never published.
  const listFile = [process.env.PRIVATE_NAMES, resolve(root, '..', '..', '99 Private - Fix Before Sharing', 'PRIVATE - Names the website must never show.txt')].find((f) => f && existsSync(f)) ?? '';
  const words = listFile ? readFileSync(listFile, 'utf8').split(/\r?\n/).map((s) => s.trim()).filter((s) => s && s[0] !== '#') : [];
  const wordRule = words.length ? new RegExp(`(?<![A-Za-z])(?:${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '[\\s\\u00a0]+')).join('|')})(?![A-Za-z])`, 'i') : null;
  /** Says in plain words what a text shows that it shouldn't. */
  const find = (text, { phones = true, secrets = true } = {}) => {
    const found = [];
    for (const m of text.match(EMAIL) ?? []) if (m.toLowerCase() !== profile.email && !/@example\.(com|org|net)$|@users\.noreply\.github\.com$/i.test(m)) found.push(`shows an email address that isn't Ali's job address: ${m}`);
    if (phones) for (const m of text.match(PHONE) ?? []) if (!digits(m).endsWith(profile.phoneDigits.slice(2)) && !invented(m) && !/^0+$/.test(digits(m))) found.push(`shows a phone number that isn't Ali's: ${m}`);
    if (secrets) for (const [what, rule] of SECRETS) if (rule.test(text)) found.push(`shows ${what}: ${rule.exec(text)[0].slice(0, 12)}...`);
    const name = wordRule?.exec(text);
    if (name) found.push(`has a name or phrase from the private list: ${name[0]}`);
    return found;
  };
  return { find, hasNames: words.length > 0 };
}
