#!/usr/bin/env node
// Puts the website online. Run it only after Ali says yes.
//
//   node tools/publish.mjs "Add the Zapier certificate"   builds, checks, uploads, and waits until it's live
//   node tools/publish.mjs --compare                      compares the live site with docs/, file by file
//
// An upload to GitHub is public at once and stays in its history, so everything is built and checked here first.
// The first problem stops it, and the site that is online stays as it was.

import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { privacyRules } from './privacy.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..'), docs = join(root, 'docs');
const json = (f) => JSON.parse(readFileSync(join(root, f), 'utf8'));
const site = json('site.config.json').siteUrl.replace(/\/?$/, '/');
const stop = (why) => { console.error(`STOPPED  ${why}`); process.exit(1); };

if (!/^https:\/\/./.test(site)) stop('siteUrl in site.config.json is empty, so the pages would not know their own address.');
if (process.argv.includes('--compare')) await compare(0);
else { upload(process.argv.slice(2).join(' ').trim()); await compare(12); }

/* ---------- Build, check, upload ---------- */

function upload(message) {
  if (message.length < 8) stop('Say in a few plain words what is new, for example: node tools/publish.mjs "Add the Zapier certificate"');
  const git = ['git', 'C:\\Program Files\\Git\\cmd\\git.exe'].find((g) => !spawnSync(g, ['--version']).error);
  if (!git) stop('Git is missing on this computer. Get it from https://git-scm.com.');
  const ask = (...args) => { const r = spawnSync(git, args, { cwd: root, encoding: 'utf8', maxBuffer: 1e8, env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } }); return { ok: r.status === 0, text: `${r.stdout ?? ''}${r.stderr ?? ''}`.trim() }; };
  const must = (args, why) => { const r = ask(...args); if (!r.ok) stop(`${why}\n${r.text}`); return r.text; };
  const node = (...args) => { if (spawnSync(process.execPath, args, { cwd: root, stdio: 'inherit' }).status) stop('Nothing was uploaded. The old version is still online.'); };

  if (!existsSync(join(root, '.git'))) stop('This folder is not connected to GitHub. Part 6 of AGENTS.md says how it is set up.');
  if (ask('branch', '--show-current').text !== 'main') stop('This folder is not on the main branch, and only main goes online.');
  // Every commit shows its author's address to everyone
  if (!ask('config', 'user.email').text.endsWith('@users.noreply.github.com')) stop('Uploads would show a private email address. Part 6 of AGENTS.md says which one to use.');
  const rules = privacyRules(root, json('content/profile.json'));
  if (!rules.hasNames) stop('The list of private names is not on this computer, so nobody checked whether a name slipped in. Part 2 of AGENTS.md explains it.');

  must(['fetch', '--quiet', 'origin', 'main'], 'GitHub did not answer, or did not accept the sign-in. If this keeps happening, Ali can sign in again with: gh auth login');
  const newer = Number(must(['rev-list', '--count', 'HEAD..origin/main'], 'Git could not compare this folder with GitHub.'));
  if (newer) stop(`GitHub has ${newer} newer ${newer === 1 ? 'change' : 'changes'} than this folder. Get them with "git pull", look at them, and publish again.`);

  node('build.mjs');
  node('tools/check.mjs');
  if (existsSync(resolve(root, '..', 'preview'))) node('build.mjs', '--preview', '--no-media');

  must(['add', '--all'], 'Git could not collect the changed files.');
  const names = must(['ls-files', '-z'], 'Git could not list the files.').replaceAll('\0', '\n');
  for (const [what, text] of [['The message', message], ['A file name', names]]) for (const found of rules.find(text)) stop(`${what} ${found}`);
  if (ask('diff', '--cached', '--quiet').ok) console.log('Nothing changed since the last upload.');
  else must(['commit', '--quiet', '-m', message], 'Git could not save the change.');
  must(['push', '--quiet', 'origin', 'main'], 'The upload did not work, so the old version is still online.');
  console.log('Uploaded. GitHub usually needs a minute or two to show it.');
}

/* ---------- Is it live, and is it the same? ---------- */

async function compare(minutes) {
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [relative(docs, join(dir, e.name)).replace(/\\/g, '/')]));
  const files = walk(docs).filter((f) => !/^(\.nojekyll|CNAME)$/.test(f)), end = Date.now() + minutes * 6e4;
  /** Says what is wrong with a file online, or nothing when it's the same as here. */
  const differs = async (f) => {
    const here = readFileSync(join(docs, f)), video = f.endsWith('.mp4'); // For a video, the size is enough
    try {
      const r = await fetch(`${site}${encodeURI(f.replace(/(^|\/)index\.html$/, '$1'))}?at=${Date.now()}`, { method: video ? 'HEAD' : 'GET', signal: AbortSignal.timeout(60000) });
      if (!r.ok) return `answers ${r.status}`;
      const same = video ? Number(r.headers.get('content-length')) === here.length : Buffer.from(await r.arrayBuffer()).equals(here);
      return same ? '' : 'is not the same as here';
    } catch (e) { return `does not answer (${e.name})`; }
  };
  let left = files.map((f) => [f, '']);
  for (;;) {
    const queue = left.map(([f]) => f), still = [];
    await Promise.all(Array.from({ length: 8 }, async () => { while (queue.length) { const f = queue.shift(), what = await differs(f); if (what) still.push([f, what]); } }));
    left = still;
    if (!left.length || Date.now() > end) break;
    await new Promise((ok) => setTimeout(ok, 10000));
  }
  if (!left.length) return console.log(`Live: ${site} All ${files.length} files are the same online as on this computer.`);
  for (const [f, what] of left.slice(0, 12)) console.error(`DIFFERENT  ${f} ${what}`);
  stop(`${left.length} of ${files.length} files online ${left.length === 1 ? 'differs' : 'differ'} from this computer. Wait ten minutes and run: node tools/publish.mjs --compare`);
}
