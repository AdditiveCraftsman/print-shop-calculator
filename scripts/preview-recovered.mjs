import http from 'node:http';
import { readFile } from 'node:fs/promises';

const page = await readFile(new URL('../archive/netlify/2026-10-23/index.html', import.meta.url));
// Serve only the archived public page, never repository files or metadata.
const server = http.createServer((request, response) => {
  const path = new URL(request.url, 'http://localhost').pathname;
  if (path === '/favicon.ico') {
    response.writeHead(204).end();
  } else if (path === '/' || path === '/index.html') {
    response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    response.end(page);
  } else {
    response.writeHead(404).end('Not found');
  }
});
server.listen(8766, '127.0.0.1', () => {
  console.log('Recovered prototype preview: http://127.0.0.1:8766/');
  console.log('This is archived behavior with documented gaps, not a rebuilt release.');
});
