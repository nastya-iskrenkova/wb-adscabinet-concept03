import { createHash, timingSafeEqual } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { realpath, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pipeline } from 'node:stream/promises';

const password = process.env.PREVIEW_PASSWORD;
if (!password) {
  console.error('Укажите PREVIEW_PASSWORD перед запуском превью.');
  process.exit(1);
}

const root = await realpath(fileURLToPath(new URL('.', import.meta.url)));
const entryFiles = new Set([
  '/index.html', '/attention-lab.html', '/attention.css', '/attention.js',
  '/assistant.js', '/create-modal.js', '/research.js', '/hand-cursor.svg',
]);
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
};

const digest = value => createHash('sha256').update(value).digest();
const expected = digest('preview:' + password);

function isAuthorized(header) {
  const credentials = /^Basic ([A-Za-z0-9+/]+={0,2})$/i.exec(header ?? '');
  return credentials !== null &&
    timingSafeEqual(expected, digest(Buffer.from(credentials[1], 'base64')));
}

const server = createServer(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (!isAuthorized(req.headers.authorization)) {
    res.writeHead(401, { 'WWW-Authenticate': 'Basic realm="Ads Cabinet Preview", charset="UTF-8"' });
    res.end('Authentication required.');
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  try {
    const url = new URL(req.url, 'http://localhost');
    const path = url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname);
    const contentType = mime[extname(path)];
    const isAsset = /^\/assets\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_.-]+$/.test(path);
    if (!contentType || (!entryFiles.has(path) && !isAsset)) {
      res.writeHead(404).end();
      return;
    }

    const file = await realpath(resolve(root, '.' + path));
    const info = await stat(file);
    if (!file.startsWith(root + sep) || !info.isFile()) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { 'Content-Type': contentType, 'Content-Length': info.size });
    if (req.method === 'HEAD') res.end();
    else await pipeline(createReadStream(file), res);
  } catch (error) {
    if (res.headersSent) res.destroy();
    else res.writeHead(error instanceof URIError ? 400 : 404).end();
  }
});

const host = process.env.HOST || '127.0.0.1';
const port = Number(process.env.PORT ?? 5173);
server.listen(port, host, () => {
  console.log(`Превью с паролем запущено на http://${host}:${server.address().port}/`);
});
