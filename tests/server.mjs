// Kleiner Testserver. Liegt in einem Unterordner wie auf GitHub Pages.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
const TYP = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', png: 'image/png', webp: 'image/webp' };
export function server(aendern = (p, b) => b) {
  return createServer(async (q, a) => {
    let p = new URL(q.url, 'http://x').pathname;
    if (!p.startsWith('/workout-app/') || p.includes('..')) { a.writeHead(404).end(); return; }
    p = p.slice(13) || 'index.html';
    try { const b = await readFile(new URL(`../${p}`, import.meta.url)); a.writeHead(200, { 'content-type': TYP[p.split('.').pop()] ?? 'text/plain', 'cache-control': 'max-age=600' }).end(aendern(p, b)); } catch { a.writeHead(404).end(); }
  });
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) server().listen(8080, () => console.log('http://localhost:8080/workout-app/'));
