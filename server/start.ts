import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { resolve, sep, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnvFile } from 'node:process';
import { handleAI } from './ai';
import { webRequest, sendResponse } from './http';

if (existsSync('.env')) loadEnvFile('.env');
const root = fileURLToPath(new URL('../dist/', import.meta.url));
const types: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.pdf': 'application/pdf', '.txt': 'text/plain; charset=utf-8', '.ico': 'image/x-icon' };
const server = createServer(async (incoming, outgoing) => {
  try {
    const request = webRequest(incoming);
    const url = new URL(request.url);
    if (url.pathname === '/api/ai') return await sendResponse(await handleAI(request, process.env), outgoing);
    if (!['GET', 'HEAD'].includes(request.method)) return await sendResponse(new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } }), outgoing);
    let path = resolve(root, '.' + decodeURIComponent(url.pathname));
    if (path !== root.slice(0, -1) && !path.startsWith(root.endsWith(sep) ? root : root + sep)) return await sendResponse(new Response('Not found', { status: 404 }), outgoing);
    let status = 200;
    try { if ((await stat(path)).isDirectory()) path = resolve(path, 'index.html'); await stat(path); }
    catch { path = resolve(root, '404.html'); status = 404; }
    const contents = request.method === 'HEAD' ? null : await readFile(path);
    await sendResponse(new Response(contents, { status, headers: {
      'Content-Type': types[extname(path)] || 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Cache-Control': path.includes(`${sep}_astro${sep}`) ? 'public, max-age=31536000, immutable' : 'no-cache',
    } }), outgoing);
  } catch { await sendResponse(new Response('The request could not be completed.', { status: 400 }), outgoing); }
});
server.listen(Number(process.env.PORT) || 4321, process.env.HOST || '0.0.0.0', () => console.log(`Fieldwork AI is running at http://${process.env.HOST || '0.0.0.0'}:${Number(process.env.PORT) || 4321}.`));
process.on('SIGTERM', () => server.close());
