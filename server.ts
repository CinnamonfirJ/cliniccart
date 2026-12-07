/**
 * Production server for hosts that run a Node process (Pxxl web service, Render, a VPS): serves the built store from
 * dist/ and POST /api/check with the same handler Vercel runs as a function. No per-request time limit, so a check that
 * waits on a cold PennyHound gateway still finishes.
 *
 *   npm run build && npm start      (PORT defaults to 3000; env: PENNYHOUND_API_KEY, PENNYHOUND_GATEWAY)
 */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import checkHandler from './api/check';

const DIST = join(dirname(fileURLToPath(import.meta.url)), 'dist');
const PORT = Number(process.env.PORT ?? 3000);
const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

async function file(path: string) {
  try {
    if ((await stat(path)).isFile()) return await readFile(path);
  } catch {
    /* not found */
  }
  return null;
}

createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', 'http://x');
  if (url.pathname === '/api/check') return checkHandler(req, res);
  if (url.pathname === '/health') {
    res.writeHead(200, { 'content-type': 'text/plain' });
    return res.end('ok');
  }
  if (url.pathname.startsWith('/api/')) {
    res.writeHead(404, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ error: 'route not found' }));
  }
  const safe = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, '');
  const path = join(DIST, safe);
  const body = path.startsWith(DIST) ? await file(path) : null;
  if (body) {
    const immutable = url.pathname.startsWith('/assets/');
    res.writeHead(200, { 'content-type': TYPES[extname(path).toLowerCase()] ?? 'application/octet-stream', 'cache-control': immutable ? 'public, max-age=31536000, immutable' : 'public, max-age=300' });
    return res.end(body);
  }
  // hash routing means every page is index.html
  const index = await file(join(DIST, 'index.html'));
  res.writeHead(index ? 200 : 503, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache' });
  res.end(index ?? 'Run `npm run build` first.');
}).listen(PORT, '0.0.0.0', () => console.log(`ClinicCart on :${PORT}`));
