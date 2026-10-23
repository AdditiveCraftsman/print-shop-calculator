import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const built = process.argv.includes('--dist');
const root = fileURLToPath(new URL(built ? '../dist/' : '../', import.meta.url));
const port = Number(process.env.PORT || 4173);
const server = http.createServer(async (request, response) => {
  const pathname = new URL(request.url, 'http://localhost').pathname;
  const relative = pathname === '/' ? 'index.html' : pathname.slice(1);
  if (pathname === '/favicon.ico') { response.writeHead(204).end(); return; }
  // Deliberately serve only application assets, not repository files or metadata.
  if (relative !== 'index.html' && !/^src\/[a-z-]+\.(js|css)$/.test(relative)) { response.writeHead(404).end('Not found'); return; }
  try {
    const body = await readFile(path.join(root, relative));
    const mime = relative.endsWith('.js') ? 'text/javascript' : relative.endsWith('.css') ? 'text/css' : 'text/html';
    response.writeHead(200, { 'Content-Type': `${mime}; charset=utf-8`, 'Cache-Control': 'no-store' }); response.end(body);
  } catch { response.writeHead(404).end('Not found'); }
});
server.listen(port, '127.0.0.1', () => console.log(`Print Shop Calculator (${built ? 'production build' : 'source'}): http://127.0.0.1:${port}/`));
