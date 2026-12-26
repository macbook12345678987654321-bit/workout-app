// Offline: Alles liegt im Cache. Eine neue Version übernimmt erst, wenn du „Jetzt laden“ tippst.
const VERSION = '1.1.0';
const CACHE = `wechselsatz-${VERSION}`;
// Die Figuren sind groß und ändern sich selten. Nur wenn sie neu berechnet wurden, diese Nummer erhöhen.
const BILDER = 'wechselsatz-bilder-1';
const DATEIEN = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css',
  'js/app.js', 'js/seiten.js', 'js/training.js', 'js/teile.js', 'js/grafiken.js', 'js/speicher.js', 'js/ton.js', 'js/version.js',
  'js/daten/uebungen.js', 'js/daten/figuren.js', 'js/daten/workouts.js', 'js/kern/regeln.js', 'js/kern/timer.js', 'js/kern/format.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
];
const FIGUREN = [
  'klimmzug', 'chinup', 'negativ', 'rudern_stange', 'rudern_hoch', 'kb_rudern', 'liegestuetz',
  'liegestuetz_eng', 'kb_druecken', 'clean_press', 'goblet', 'goblet_stuhl', 'kniebeuge', 'kniebeuge_stuhl',
  'ausfallschritt', 'ausfallschritt_kb', 'swing', 'kreuzheben', 'kreuzheben_schritt', 'glute_bridge', 'bridge_einbeinig',
  'hollow', 'superman', 'plank', 'seitstuetz', 'knieheben', 'beinheben', 'front_lever',
  'pike', 'dips_stuhl', 'stepup', 'wandsitz', 'bergsteiger', 'w_armkreisen', 'w_hueftbeugen',
  'w_handgelenke', 'w_marsch', 'w_katze', 'w_liegestuetz', 'w_schultern', 'w_hang',
].flatMap((n) => [`bilder/${n}.webp`, `bilder/${n}-klein.webp`]);
const frisch = (d) => new Request(d, { cache: 'reload' });
/** Holt fehlende Figuren einzeln. Bricht das Netz ab, bleibt das Geholte und der Rest kommt beim nächsten Öffnen. */
async function bilderHolen() {
  const b = await caches.open(BILDER);
  for (const d of FIGUREN) if (!(await b.match(d))) { try { await b.add(frisch(d)); } catch { return; } }
}
self.addEventListener('install', (e) => e.waitUntil((async () => { await (await caches.open(CACHE)).addAll(DATEIEN.map(frisch)); await bilderHolen(); })()));
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('wechselsatz-') && k !== CACHE && k !== BILDER) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('message', (e) => { if (e.data === 'jetzt-laden') self.skipWaiting(); if (e.data === 'bilder-holen') e.waitUntil(bilderHolen()); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const treffer = (await c.match(e.request, { ignoreSearch: true })) ?? (await (await caches.open(BILDER)).match(e.request));
    if (treffer) return treffer;
    if (e.request.mode === 'navigate') return (await c.match('index.html')) ?? fetch(e.request);
    return fetch(e.request);
  })());
});
