// Runs Edge or Chrome without a window, through the browser's own control protocol. No extra packages needed.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function findBrowser() {
  const { env } = process;
  const win = [env['ProgramFiles(x86)'], env.ProgramFiles, env.LOCALAPPDATA].filter(Boolean).flatMap((p) => [join(p, 'Microsoft', 'Edge', 'Application', 'msedge.exe'), join(p, 'Google', 'Chrome', 'Application', 'chrome.exe')]);
  const other = ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'];
  return [env.BROWSER_PATH, ...win, ...other].find((p) => p && existsSync(p));
}

export async function openBrowser(exe = findBrowser()) {
  const profile = mkdtempSync(join(tmpdir(), 'site-media-'));
  const args = ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-sync', '--hide-scrollbars', '--force-color-profile=srgb', ...(process.env.CI ? ['--no-sandbox'] : []), 'about:blank'];
  const child = spawn(exe, args, { stdio: 'ignore' });
  const portFile = join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 150 && !existsSync(portFile); i++) await sleep(100);
  if (!existsSync(portFile)) { child.kill(); throw new Error('the browser did not start'); }
  await sleep(150);
  const [port, path] = readFileSync(portFile, 'utf8').trim().split('\n');
  const ws = new WebSocket(`ws://127.0.0.1:${port.trim()}${path.trim()}`);
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = () => no(new Error('no connection to the browser')); });
  let id = 0;
  const waiting = new Map(), events = new Map();
  // Without this, a browser that crashes would leave the build waiting for ever
  const gone = new Promise((_, no) => { ws.onclose = () => { const e = new Error('the browser closed'); for (const w of waiting.values()) w.no(e); waiting.clear(); no(e); }; });
  gone.catch(() => {});
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) { const { ok, no } = waiting.get(m.id); waiting.delete(m.id); if (m.error) no(new Error(m.error.message)); else ok(m.result); } else events.get(m.method)?.(m.params);
  };
  const send = (method, params = {}, sessionId) => new Promise((ok, no) => { waiting.set(++id, { ok, no }); ws.send(JSON.stringify({ id, method, params, sessionId })); });
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const call = (method, params) => send(method, params, sessionId);
  await call('Page.enable');
  const file = join(profile, 'page.html');
  const run = async (expression) => {
    const { result, exceptionDetails: e } = await call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (e) throw new Error(e.exception?.description ?? e.text);
    return result.value;
  };
  return {
    call, run,
    on: (event, fn) => events.set(event, fn),
    async open(url, width, height, scale = 1, mobile = false) {
      await call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile });
      const loaded = new Promise((ok) => events.set('Page.loadEventFired', ok));
      await call('Page.navigate', { url });
      await Promise.race([loaded, gone]);
      await run('document.fonts.ready.then(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1)))))');
    },
    async show(html, width, height) { writeFileSync(file, html); await this.open(pathToFileURL(file).href, width, height); },
    async shot(type, width, height, quality) { return Buffer.from((await call('Page.captureScreenshot', { format: type, quality, clip: { x: 0, y: 0, width, height, scale: 1 } })).data, 'base64'); },
    async close() { try { await Promise.race([send('Browser.close'), sleep(2000)]); } catch { /* already gone */ } ws.close(); await sleep(300); child.kill(); for (let i = 0; i < 5; i++) { try { rmSync(profile, { recursive: true, force: true }); break; } catch { await sleep(400); } } },
  };
}
