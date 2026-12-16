import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { readFile, realpath, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pipeline } from 'node:stream/promises';

const password = process.env.PREVIEW_PASSWORD;
const passwordHash = process.env.PREVIEW_PASSWORD_SHA256;
const passwordRequired = process.env.PREVIEW_PUBLIC !== '1';
if (passwordRequired && !password && !/^[a-f0-9]{64}$/i.test(passwordHash ?? '')) {
  console.error('Укажите PREVIEW_PASSWORD или PREVIEW_PASSWORD_SHA256 перед запуском превью.');
  process.exit(1);
}

const root = await realpath(fileURLToPath(new URL('.', import.meta.url)));
const loginTemplate = await readFile(resolve(root, 'preview-login.html'), 'utf8');
const loginPages = new Set(['/', '/index.html', '/attention-lab.html']);
const sessions = new Map();
const sessionLifetime = 8 * 60 * 60;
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
const expected = passwordRequired
  ? (password ? digest(password) : Buffer.from(passwordHash, 'hex'))
  : null;

function isAuthorized(header) {
  const token = /(?:^|;\s*)ads_preview=([a-f0-9]{64})(?:;|$)/.exec(header ?? '')?.[1];
  return token && (sessions.get(token) ?? 0) > Date.now();
}

function showLogin(res, status, message = '') {
  const body = loginTemplate
    .replace('{{input-status}}', message ? 'aria-invalid="true" aria-describedby="login-error"' : '')
    .replace('{{error}}', message ? `<p class="error" id="login-error" role="alert">${message}</p>` : '');
  res.writeHead(status, {
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'",
    'Referrer-Policy': 'no-referrer',
  }).end(body);
}

async function signIn(req, res, url) {
  let body = '';
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 8192) {
      res.writeHead(413).end();
      return;
    }
  }
  const submitted = new URLSearchParams(body).get('password') ?? '';
  if (!timingSafeEqual(expected, digest(submitted))) {
    showLogin(res, 401, 'Неверный пароль. Попробуйте ещё раз.');
    return;
  }

  const now = Date.now();
  for (const [token, expiry] of sessions) {
    if (expiry <= now) sessions.delete(token);
  }
  const token = randomBytes(32).toString('hex');
  sessions.set(token, now + sessionLifetime * 1000);
  const secure = host === '127.0.0.1' ? '' : '; Secure';
  res.writeHead(303, {
    Location: url.pathname + url.search,
    'Set-Cookie': `ads_preview=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${sessionLifetime}${secure}`,
  }).end();
}

const server = createServer(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/healthz' && (req.method === 'GET' || req.method === 'HEAD')) {
      res.writeHead(204).end();
      return;
    }
    if (passwordRequired && req.method === 'POST' && loginPages.has(url.pathname)) {
      await signIn(req, res, url);
      return;
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }
    if (passwordRequired && !isAuthorized(req.headers.cookie)) {
      if (loginPages.has(url.pathname)) showLogin(res, 401);
      else res.writeHead(401).end();
      return;
    }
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
  console.log(`Превью запущено на http://${host}:${server.address().port}/`);
});
