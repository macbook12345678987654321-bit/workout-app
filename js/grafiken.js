// 3D-Figuren. Die Bilder sind vorab berechnet (werkzeug/figuren), hier werden sie nur abgespielt.
import { FIGUREN, BOGEN } from './daten/figuren.js';

export const MUSKELN = { lat: 'Breiter Rücken', nacken: 'Oberer Rücken', ruecken: 'Unterer Rücken', brust: 'Brust', schulter: 'Schultern', bizeps: 'Bizeps', trizeps: 'Trizeps', unterarm: 'Unterarme und Griff', bauch: 'Bauch', schraeg: 'Seitlicher Bauch', gesaess: 'Gesäß', quadrizeps: 'Vorderer Oberschenkel', beinbeuger: 'Hinterer Oberschenkel', wade: 'Waden' };
export const muskelnVon = (id) => FIGUREN[id] ?? { haupt: [], hilfe: [] };
const pfad = (id, klein) => `bilder/${id}${klein ? '-klein' : ''}.webp`;

/** Bewegte Figur. */
export const film = (id, name) => (FIGUREN[id] ? `<canvas class="film" width="${BOGEN.breite}" height="${BOGEN.hoehe}" data-film="${id}" role="img" aria-label="${name}: Bewegung"></canvas>` : '');
/** Kleines Standbild in der Endhaltung. Nur Schmuck, der Name steht daneben. */
export const mini = (id) => `<span class="mini">${FIGUREN[id] ? `<img src="${pfad(id, true)}" alt="" loading="lazy" decoding="async">` : ''}</span>`;

const geladen = new Map(), ruhig = matchMedia('(prefers-reduced-motion: reduce)');
function hole(id) {
  let b = geladen.get(id);
  if (b) { geladen.delete(id); geladen.set(id, b); return b; }
  b = new Image(); b.src = pfad(id); b.onerror = () => geladen.delete(id); geladen.set(id, b);
  // Ein Bogen braucht ausgepackt rund 19 MB. Mehr als drei bleiben deshalb nicht im Speicher.
  if (geladen.size > 3) geladen.delete(geladen.keys().next().value);
  return b;
}
export const vorladen = (id) => { if (FIGUREN[id]) hole(id); };

/** Welches Bild gehört zu diesem Zeitpunkt? Hin, halten, zurück, halten. */
export function bildNummer(id, ms) {
  const f = FIGUREN[id], n = BOGEN.bilder;
  if (f.kreis) return Math.floor(((ms % f.tempo[0]) / f.tempo[0]) * n);
  const [hin, oben, her, unten] = f.tempo, t = ms % (hin + oben + her + unten), sanft = (x) => x * x * (3 - 2 * x);
  const x = t < unten ? 0 : t < unten + hin ? sanft((t - unten) / hin) : t < unten + hin + oben ? 1 : 1 - sanft((t - unten - hin - oben) / her);
  return Math.round(x * (n - 1));
}
function male(c, jetzt) {
  const id = c.dataset.film, b = hole(id);
  if (!b.complete || !b.naturalWidth) return;
  const n = ruhig.matches ? (FIGUREN[id].kreis ? 6 : BOGEN.bilder - 1) : bildNummer(id, jetzt);
  if (c.dataset.bild === String(n)) return;
  const x = c.getContext('2d'), { breite: w, hoehe: h, spalten: s } = BOGEN;
  x.clearRect(0, 0, w, h); x.drawImage(b, (n % s) * w, Math.floor(n / s) * h, w, h, 0, 0, w, h); c.dataset.bild = n;
}
let laeuft = false;
/** Nach jedem Neuzeichnen aufrufen. Läuft nur, solange eine Figur zu sehen ist. */
export function filme() {
  const da = () => document.querySelectorAll('canvas.film');
  da().forEach((c) => male(c, performance.now()));
  if (laeuft || !da().length) return;
  laeuft = true;
  const schritt = (t) => { const l = da(); if (!l.length) { laeuft = false; return; } l.forEach((c) => male(c, t)); requestAnimationFrame(schritt); };
  requestAnimationFrame(schritt);
}
