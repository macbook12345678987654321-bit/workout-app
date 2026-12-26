// Offline: Alles liegt im Cache. Eine neue Version übernimmt erst, wenn du „Jetzt laden“ tippst.
const VERSION = '1.0.0';
const CACHE = `wechselsatz-${VERSION}`;
const DATEIEN = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css',
  'js/app.js', 'js/seiten.js', 'js/training.js', 'js/teile.js', 'js/grafiken.js', 'js/speicher.js', 'js/ton.js', 'js/version.js',
  'js/daten/uebungen.js', 'js/daten/workouts.js', 'js/kern/regeln.js', 'js/kern/timer.js', 'js/kern/format.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(DATEIEN.map((d) => new Request(d, { cache: 'reload' }))))));
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('wechselsatz-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('message', (e) => { if (e.data === 'jetzt-laden') self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const treffer = await c.match(e.request, { ignoreSearch: true });
    if (treffer) return treffer;
    if (e.request.mode === 'navigate') return (await c.match('index.html')) ?? fetch(e.request);
    return fetch(e.request);
  })());
});
