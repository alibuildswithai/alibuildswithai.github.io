// Shows the built site at http://localhost:8150 while working on it: node tools/serve.mjs [folder] [port]
// Add --base /name/ to test it the way GitHub serves a project site.
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp4': 'video/mp4', '.vtt': 'text/vtt; charset=utf-8', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.md': 'text/markdown; charset=utf-8', '.pdf': 'application/pdf', '.xml': 'application/xml', '.vcf': 'text/vcard', '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', '.webmanifest': 'application/manifest+json' };

export function serve({ folder, port = 0, base = '/' }) {
  const root = resolve(folder);
  const server = createServer((req, res) => {
    let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const missing = () => { const page = join(root, '404.html'); res.writeHead(404, { 'content-type': TYPES['.html'] }); res.end(existsSync(page) ? readFileSync(page) : 'Not found'); };
    if (!path.startsWith(base)) return missing();
    path = path.slice(base.length - 1);
    let file = normalize(join(root, path));
    if (!file.startsWith(root)) return missing();
    if (existsSync(file) && statSync(file).isDirectory()) {
      if (!path.endsWith('/')) { res.writeHead(301, { location: `${base.slice(0, -1)}${path}/` }); return res.end(); }
      file = join(file, 'index.html');
    }
    if (!existsSync(file)) return missing();
    const type = TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream', size = statSync(file).size;
    const range = /bytes=(\d*)-(\d*)/.exec(req.headers.range ?? '');
    if (range) {
      const from = range[1] ? Number(range[1]) : size - Number(range[2]), to = range[1] && range[2] ? Number(range[2]) : size - 1;
      res.writeHead(206, { 'content-type': type, 'accept-ranges': 'bytes', 'content-range': `bytes ${from}-${to}/${size}`, 'content-length': to - from + 1 });
      return createReadStream(file, { start: from, end: to }).pipe(res);
    }
    if (/text|json|javascript|svg|xml/.test(type) && /gzip/.test(req.headers['accept-encoding'] ?? '')) { res.writeHead(200, { 'content-type': type, 'content-encoding': 'gzip', 'cache-control': 'no-cache' }); return res.end(gzipSync(readFileSync(file))); }
    res.writeHead(200, { 'content-type': type, 'accept-ranges': 'bytes', 'content-length': size, 'cache-control': 'no-cache' });
    createReadStream(file).pipe(res);
  });
  return new Promise((ok) => server.listen(port, '127.0.0.1', () => ok({ url: `http://localhost:${server.address().port}${base}`, close: () => server.close() })));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), b = args.indexOf('--base');
  const base = b >= 0 ? args.splice(b, 2)[1] : '/';
  const { url } = await serve({ folder: args[0] ?? join(dirname(fileURLToPath(import.meta.url)), '..', 'docs'), port: Number(args[1] ?? 8150), base });
  console.log(`Open ${url}`);
}
