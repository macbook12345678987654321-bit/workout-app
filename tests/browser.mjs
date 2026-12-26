// Klickt die ganze App im echten Browser durch. Aufruf: npm run test:browser. Bilder landen in $BILDER, sonst in tests/bilder.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { cpus } from 'node:os';
import { AsyncLocalStorage } from 'node:async_hooks';
import { server } from './server.mjs';
import { WORKOUTS } from '../js/daten/workouts.js';
import { UEBUNGEN } from '../js/daten/uebungen.js';
import { FIGUREN } from '../js/daten/figuren.js';
const { chromium } = createRequire('/')('playwright');
const BILDER = process.env.BILDER ?? new URL('./bilder', import.meta.url).pathname; mkdirSync(BILDER, { recursive: true });
const nurName = process.argv[2];

let bearbeiten = (p, b) => b;
const s = server(), s2 = server((p, b) => bearbeiten(p, b)); await Promise.all([s, s2].map((x) => new Promise((r) => x.listen(0, r))));
const adresse = (x) => `http://localhost:${x.address().port}/workout-app/`, URL_ = adresse(s);
const browser = await chromium.launch({ args: ['--autoplay-policy=user-gesture-required'] });
const ergebnis = [], lokal = new AsyncLocalStorage();
const IPHONE = { width: 390, height: 844 }, KLEIN = { width: 320, height: 568 };

async function neu({ groesse = IPHONE, dunkel = false, uhr = true, eingerichtet = true, sw = 'block', url = URL_ } = {}) {
  const k = await browser.newContext({ viewport: groesse, hasTouch: true, isMobile: true, deviceScaleFactor: 2, colorScheme: dunkel ? 'dark' : 'light', serviceWorkers: sw, locale: 'de-DE', timezoneId: 'Europe/Berlin', acceptDownloads: true });
  const fehler = lokal.getStore(), p = await k.newPage();
  p.on('pageerror', (e) => fehler.push(`Seite: ${e.message}`)); p.on('console', (m) => { if (m.type() === 'error') fehler.push(`Konsole: ${m.text()}`); });
  if (uhr) await p.clock.install({ time: new Date('2026-12-28T18:00:00+01:00') });
  await p.goto(url);
  if (eingerichtet) { await p.getByRole('button', { name: 'Los geht’s' }).tap(); await p.getByRole('heading', { name: 'Mein Standard' }).waitFor(); }
  return { k, p };
}
const tap = (p, a, x) => p.locator(`[data-a="${a}"]${x === undefined ? '' : `[data-x="${x}"]`}`).first().tap();
const bild = (p, name, voll = false) => p.screenshot({ path: `${BILDER}/${name}.png`, fullPage: voll });
/** Nichts ragt seitlich heraus, Touch-Flächen sind groß genug, nichts Wichtiges ist abgeschnitten. */
async function layout(p, wo, min = 48) {
  const m = await p.evaluate((min) => {
    if (document.querySelector('.training') && !document.querySelector('#seit')?.offsetHeight && document.querySelector('#seit')?.textContent) return [`Zeit seit dem letzten Satz ausgeblendet`];
    const b = document.documentElement.clientWidth, raus = [];
    const oben = document.querySelector('.blatt') ?? document.querySelector('.pausenschirm') ?? document.querySelector('#app');
    for (const e of oben.querySelectorAll('button, input, select, textarea, h1, h2, b, p, output')) {
      const r = e.getBoundingClientRect(); if (!r.width || e.closest('svg') || e.type === 'file') continue;
      if (r.right > b + 1 || r.left < -1) raus.push(`${e.tagName} ragt heraus: ${e.textContent.slice(0, 30)}`);
      if (e.tagName === 'BUTTON' && (r.height < min - 0.5 || r.width < min - 0.5) && !e.matches('.t-chip')) raus.push(`Knopf zu klein (${Math.round(r.width)}×${Math.round(r.height)}): ${e.getAttribute('aria-label') ?? e.textContent.slice(0, 30)}`);
    }
    for (const e of oben.querySelectorAll('.z-name')) if (e.getBoundingClientRect().width < 56) raus.push(`Name zu schmal: ${e.textContent}`);
    const t = document.querySelector('.t-mitte'); if (t && t.scrollHeight > t.clientHeight + 1) raus.push(`Mitte abgeschnitten: ${t.scrollHeight} > ${t.clientHeight}`);
    return raus;
  }, min);
  assert.deepEqual(m, [], wo);
}
async function starten(p, id, warm = false) {
  await tap(p, 'seite', 'workouts');
  const g = WORKOUTS.find((w) => w.id === id)?.gruppe ?? 'eigen';
  await tap(p, 'w-gruppe', g); await tap(p, 'vorbereiten', id); await tap(p, 'los', `${id}|${warm ? 1 : 0}`);
  await p.locator('.training').waitFor();
}
async function vor(p, sek) { await p.clock.runFor(Math.round(sek * 1000)); }
/** Spielt ein Workout bis zum Ende durch. Offene Sätze springen vor, feste Zeiten laufen Schlag für Schlag. */
async function durchspielen(p, { eintragen = true, zeig, vollerTakt = false } = {}) {
  let vorher = '';
  for (let n = 0; ; n++) {
    if (n > 900) throw new Error('Workout endet nicht');
    const l = await p.evaluate(() => { const t = document.querySelector('.training'); return t && { art: t.dataset.art, gross: t.querySelector('.gross').innerText, arbeit: t.matches('.ph-arbeit'), offen: !!t.querySelector('.eintrag [data-a=stimmt]'), bild: t.className + t.querySelector('.t-name, .t-teile')?.textContent + t.querySelector('.t-kopf span').firstChild.textContent }; });
    if (!l) return;
    if (zeig && l.bild !== vorher) { await zeig(p); vorher = l.bild; }
    if (eintragen && l.offen) await tap(p, 'stimmt');
    if (l.arbeit && ['max', 'saetze', 'leiter', 'amrap'].includes(l.art)) { await p.clock.fastForward(l.art === 'amrap' ? 55000 : 40000); await vor(p, 0.2); if (await p.locator('.training [data-a=weiter]').count()) await tap(p, 'weiter'); }
    else if (vollerTakt) await vor(p, 5);
    else for (let i = 0; i < (l.art === 'emom' ? 6 : 2); i++) await p.clock.fastForward(2500);
  }
}
const liste = [];
/** allein: misst echte Zeit oder ändert den Server und läuft deshalb nicht neben anderen. */
const test = (name, f, { allein = false } = {}) => { if (!nurName || name.includes(nurName)) liste.push({ name, f, allein }); };
async function ausfuehren({ name, f }) {
  const t = Date.now(), fehler = [];
  try { await lokal.run(fehler, f); assert.deepEqual(fehler, []); ergebnis.push([true, name]); console.log(`✓ ${name} (${((Date.now() - t) / 1000).toFixed(1)} s)`); }
  catch (e) { ergebnis.push([false, name]); console.log(`✗ ${name}\n  ${e.message.split('\n').slice(0, 14).join('\n  ')}`); }
}

for (const [wie, opt] of [['hell', {}], ['dunkel', { dunkel: true }], ['klein', { groesse: KLEIN }], ['klein-dunkel', { groesse: KLEIN, dunkel: true }]]) {
  test(`Alle Seiten: ${wie}`, async () => {
    const { k, p } = await neu({ ...opt, eingerichtet: false });
    await layout(p, 'Willkommen'); await bild(p, `${wie}-01-willkommen`, true);
    await tap(p, 'frage-aus', 'klimmzug'); await tap(p, 'frage-an', 'klimmzug'); await p.locator('[data-a=frage][data-x=klimmzug][data-um="1"]').tap(); await tap(p, 'eingerichtet');
    await layout(p, 'Start'); await bild(p, `${wie}-02-start`, true);
    for (const z of [10, 20, 30]) { await tap(p, 'f-zeit', z); for (const g of ['stange', 'kettlebell', 'beides']) { await tap(p, 'f-geraet', g); assert.ok(await p.locator('section:last-of-type .treffer .karte').count() > 0, `${z}/${g}`); } }
    await tap(p, 'f-zeit', 20); assert.equal(await p.locator('.treffer .karte').count(), 3); await tap(p, 'f-alle'); assert.ok(await p.locator('.treffer .karte').count() > 3); await layout(p, 'Alle Treffer');
    await tap(p, 'seite', 'workouts');
    for (const g of ['ganz', 'cali', 'kb', 'fest', 'eigen']) { await tap(p, 'w-gruppe', g); await layout(p, `Workouts ${g}`); await bild(p, `${wie}-03-workouts-${g}`, true); }
    for (const w of WORKOUTS) { await tap(p, 'w-gruppe', w.gruppe); await tap(p, 'vorbereiten', w.id); await layout(p, w.id); if (['standard', 'klassik', 'emom12'].includes(w.id)) await bild(p, `${wie}-04-vor-${w.id}`, true); await tap(p, 'seite', 'workouts'); }
    await tap(p, 'seite', 'verlauf'); await layout(p, 'Verlauf leer'); await p.locator('.leer .film[data-bild]').waitFor(); await bild(p, `${wie}-07-verlauf-leer`); await tap(p, 'v-teil', 'fortschritt'); await layout(p, 'Fortschritt leer');
    await tap(p, 'seite', 'mehr'); await layout(p, 'Mehr'); await bild(p, `${wie}-05-mehr`, true);
    for (const x of ['knie', 'stangeHoch', 'technik', 'tonVorrang', 'tonErsatz', 'ansage']) { const l = p.locator(`[data-a=schalter][data-x=${x}]`), v = await l.getAttribute('aria-checked'); await l.tap(); assert.notEqual(await l.getAttribute('aria-checked'), v); await l.tap(); }
    await tap(p, 'uebungen'); await layout(p, 'Übungen'); await p.waitForFunction(() => [...document.images].slice(0, 6).every((i) => i.complete && i.naturalWidth)); await bild(p, `${wie}-08-uebungen`, true);
    for (const m of ['ziehen', 'druecken', 'alle']) { if (!(await p.locator(`[data-a=f-muster][data-x=${m}]`).count())) continue; await tap(p, 'f-muster', m); await layout(p, `Übungen ${m}`); }
    const ids = await p.locator('[data-a=technik]').evaluateAll((l) => l.map((e) => e.dataset.x)); assert.equal(ids.length, UEBUNGEN.length);
    for (const id of ids) { await tap(p, 'technik', id); await p.locator(`.blatt .film[data-film=${id}][data-bild]`).waitFor(); assert.ok(await p.locator('.blatt .muskeln').count(), id); await layout(p, id); if (id === 'klimmzug') await bild(p, `${wie}-06-technik`); await p.locator('.blatt [data-a=blatt-zu]').tap(); }
    await k.close();
  });
}

test('Leiste unten bleibt auf jeder Seite an ihrem Platz', async () => {
  const { k, p } = await neu(), c = await k.newCDPSession(p);
  // Wie als App auf dem iPhone: mit Kamera-Insel oben und Balken unten. Den App-Modus kennt Chrome im Test nicht, deshalb gilt die Regel dafür hier immer.
  await c.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 59, bottom: 34 } });
  await p.route('**/app.css', async (r) => { const a = await r.fetch(), css = await a.text(); assert.ok(css.includes('@media (display-mode: standalone)')); await r.fulfill({ response: a, body: css.replace('@media (display-mode: standalone)', '@media all') }); });
  await p.reload(); await p.locator('nav').waitFor();
  const miss = () => p.evaluate(() => { const r = document.querySelector('nav').getBoundingClientRect(); return { nav: [r.top, r.bottom, r.height], seite: document.documentElement.getBoundingClientRect().height}; });
  const erst = await miss();
  for (const [a, x] of [['seite', 'workouts'], ['w-gruppe', 'eigen'], ['w-gruppe', 'uebungen'], ['seite', 'verlauf'], ['v-teil', 'fortschritt'], ['seite', 'mehr'], ['seite', 'verlauf'], ['seite', 'start']]) {
    await tap(p, a, x); await p.evaluate(() => scrollTo(0, 99999)); const m = await miss(); assert.deepEqual(m.nav, erst.nav, `${a} ${x}`); assert.equal(m.nav[1], IPHONE.height); assert.ok(m.seite >= IPHONE.height, `${x}: Seite nur ${m.seite} hoch`);
  }
  await tap(p, 'seite', 'verlauf'); await bild(p, 'iphone-60-leiste-verlauf'); await starten(p, 'klassik'); assert.ok(await p.evaluate(() => document.documentElement.getBoundingClientRect().height >= innerHeight), 'Training zu kurz'); await k.close();
});

test('Figuren bewegen sich, jede Figur ist vollständig', async () => {
  const { k, p } = await neu({ uhr: false });
  const dichte = await p.evaluate(async (ids) => { const aus = {}; // Jedes der 20 Bilder jeder Figur muss etwas zeigen, und das erste muss sich von anderen unterscheiden.
    for (const id of ids) { const b = new Image(); b.src = `bilder/${id}.webp`; await b.decode(); const c = new OffscreenCanvas(b.naturalWidth / 8, b.naturalHeight / 8), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0, c.width, c.height);
      const f = Array.from({ length: 20 }, (_, n) => x.getImageData((n % 4) * 70, Math.floor(n / 4) * 52.5, 70, 52).data), voll = f.map((d) => d.filter((v, i) => i % 4 === 3 && v > 200).length);
      aus[id] = { groesse: [b.naturalWidth, b.naturalHeight], voll: Math.min(...voll), anders: Math.max(...f.map((d) => d.reduce((s, v, i) => s + (Math.abs(v - f[0][i]) > 40 ? 1 : 0), 0))) }; } return aus; }, Object.keys(FIGUREN));
  for (const [id, d] of Object.entries(dichte)) { assert.deepEqual(d.groesse, [2240, 2100], id); assert.ok(d.voll > 80, `${id}: leeres Bild`); assert.ok(d.anders > 15, `${id}: bewegt sich nicht (${d.anders})`); }
  await tap(p, 'seite', 'workouts'); await tap(p, 'w-gruppe', 'uebungen'); await tap(p, 'technik', 'liegestuetz'); const f = p.locator('.blatt .film'); await f.and(p.locator('[data-bild]')).waitFor();
  const gesehen = new Set(); for (let i = 0; i < 40; i++) { gesehen.add(await f.getAttribute('data-bild')); await p.waitForTimeout(80); } assert.ok(gesehen.size > 8, `nur ${gesehen.size} Bilder gesehen`);
  await p.emulateMedia({ reducedMotion: 'reduce' }); await p.waitForTimeout(200); const still = await f.getAttribute('data-bild'); await p.waitForTimeout(900); assert.equal(await f.getAttribute('data-bild'), still, 'Bewegung reduzieren'); await p.emulateMedia({ reducedMotion: null });
  await p.locator('.blatt [data-a=blatt-zu]').tap(); await starten(p, 'klassik', true); await p.locator('.t-bild .film[data-film=w_armkreisen][data-bild]').waitFor(); await k.close();
});

for (const [wie, groesse] of [['iPhone', IPHONE], ['320 px', KLEIN]]) test(`Mein Standard komplett: ${wie}`, async () => {
  const { k, p } = await neu({ groesse }), kurz = groesse === KLEIN ? 'klein' : 'iphone', gesehen = new Set();
  await tap(p, 'vorbereiten', 'standard'); assert.match(await p.locator('.sicher').innerText(), /Stange auf hoch stellen \(138 cm\)[\s\S]*Bolzen[\s\S]*Stuhl/);
  await tap(p, 'los', 'standard|1'); await p.locator('.ph-warm').waitFor(); await layout(p, 'Aufwärmen', 48); await bild(p, `${kurz}-10-aufwaermen`);
  await vor(p, 301); assert.equal(await p.locator('.t-phase').innerText(), 'Bereit machen'); await layout(p, 'Bereit', 52); await vor(p, 10);
  await durchspielen(p, { zeig: async () => {
    await layout(p, await p.locator('.t-mitte').innerText(), 52);
    const n = `${await p.locator('.t-phase').innerText()}-${await p.locator('.t-kopf span').first().innerText().then((t) => t.split(' ·')[0])}`; if (!gesehen.has(n)) { gesehen.add(n); await bild(p, `${kurz}-11-standard-${gesehen.size}`); }
    if (await p.locator('.ph-arbeit').count()) { const f = await p.evaluate(() => { const r = document.querySelector('.gross').getBoundingClientRect(); const z = parseFloat(getComputedStyle(document.querySelector('#zeit')).fontSize); return { oben: r.top / innerHeight, zahl: (z * 0.72) / innerWidth }; }); assert.ok(f.oben > 0.64, `Fertig zu weit oben: ${f.oben}`); assert.ok(f.zahl > 0.24, `Zahl zu klein: ${f.zahl}`); }
  } });
  assert.equal(await p.locator('h1').innerText(), 'Geschafft'); await bild(p, `${kurz}-12-geschafft`, true); await layout(p, 'Abschluss');
  if (await p.locator('[data-a=alle-stimmen]').count()) await tap(p, 'alle-stimmen'); assert.equal(await p.locator('.chip.offen').count(), 0); assert.equal(await p.locator('.chip').count(), 18); // 2 Runden × 7 Werte, dazu 4 im Abschluss
  await p.locator('#notiz').fill('Lief gut <b>&'); await tap(p, 'speichern'); await p.locator('.chip').first().waitFor(); await bild(p, `${kurz}-13-einheit`, true);
  await tap(p, 'seite', 'verlauf'); assert.match(await p.locator('.karte').innerText(), /Mein Standard[\s\S]*Lief gut <b>&/); await k.close();
});

for (const w of WORKOUTS.filter((x) => x.id !== 'standard')) test(`Durchlauf: ${w.name} (${w.art})`, async () => {
  const { k, p } = await neu(); await starten(p, w.id); let n = 0; const phasen = new Set();
  await durchspielen(p, { vollerTakt: ['emom12', 'zirkel4020', 'tabata'].includes(w.id), zeig: async () => { const ph = await p.locator('.t-phase').innerText(); if (!phasen.has(ph)) { phasen.add(ph); await layout(p, `${w.id} ${ph}`, 52); if (['emom12', 'zirkel4020', 'amrap10', 'leiter', 'tabata', 'gk_saetze_10', 'klassik'].includes(w.id)) await bild(p, `art-${w.id}-${++n}`); } } });
  await tap(p, 'speichern'); await p.locator('#notiz').waitFor();
  const d = await p.evaluate(() => new Promise((ok) => { const r = indexedDB.open('wechselsatz'); r.onsuccess = () => { const t = r.result.transaction(['einheiten', 'saetze', 'laufendesWorkout']); const e = t.objectStore('einheiten').getAll(), s = t.objectStore('saetze').getAll(), l = t.objectStore('laufendesWorkout').get('jetzt'); t.oncomplete = () => ok({ e: e.result, s: s.result, l: l.result }); }; }));
  assert.equal(d.e.length, 1); assert.ok(d.e[0].komplett); assert.ok(d.s.length > 3); assert.equal(d.l, undefined);
  if (w.id === 'emom12') assert.ok(Math.abs(d.e[0].dauer - 720) <= 0.2);
  await k.close();
});

test('Eintragen, Tauschen, Zurück, Auslassen, Pause, Beenden', async () => {
  const { k, p } = await neu(); await starten(p, 'klassik'); await vor(p, 10.2); await vor(p, 20); await tap(p, 'weiter');
  await tap(p, 'weiter'); assert.equal(await p.locator('.t-phase').innerText(), 'Wechsel', 'Doppeltipp überspringt nichts');
  assert.match(await p.locator('.eintrag').innerText(), /Vorschlag/); await bild(p, 'iphone-20-wechsel-vorschlag');
  const wert = () => p.locator('.e-zeile output').first().innerText().then((t) => parseInt(t)); const v = await wert();
  await p.locator('[data-a=wert][data-um="1"]').first().tap(); assert.equal(await wert(), v + 1); assert.match(await p.locator('.eintrag').innerText(), /gespeichert/);
  await tap(p, 'plus15'); await vor(p, 31); assert.equal(await p.locator('.t-phase').innerText(), 'Wechsel');
  await tap(p, 'blatt', 'tausch'); await layout(p, 'Tausch'); await bild(p, 'iphone-21-tauschen'); await tap(p, 'blatt', 'tausch2|1:kniebeuge_stuhl'); await tap(p, 'tauschen', '1:kniebeuge_stuhl|heute');
  await vor(p, 15); assert.match(await p.locator('.t-name').innerText(), /Kniebeugen zum Stuhl/); await vor(p, 10); await tap(p, 'weiter');
  await vor(p, 31); await vor(p, 2); await p.locator('.t-chip').tap(); await layout(p, 'Nachtragen'); await tap(p, 'stimmt'); // ohne Eintrag weiter: Nachtragen im Satz
  await tap(p, 'ueberspringen'); await vor(p, 2); await tap(p, 'zurueck'); assert.equal(await p.locator('.t-phase').innerText(), 'Arbeit');
  await tap(p, 'pause'); await layout(p, 'Pause', 64); await bild(p, 'iphone-22-pause'); const z = await p.locator('#zeit').innerText(); await vor(p, 60); assert.equal(await p.locator('#zeit').innerText(), z); await tap(p, 'weiterlaufen');
  await p.locator('.t-kopf [data-x=beenden]').tap(); await bild(p, 'iphone-23-beenden'); await tap(p, 'beenden'); assert.equal(await p.locator('h1').innerText(), 'Beendet');
  await p.locator('.chip').first().tap(); await p.locator('[data-a=satz-wert][data-um="-1"]').tap(); await tap(p, 'satz-stimmt'); await tap(p, 'speichern'); await p.locator('.unter', { hasText: 'früher beendet' }).waitFor();
  await k.close();
});

test('Absturz mitten im Workout: fortsetzen ohne Verlust', async () => {
  const { k, p } = await neu(); await starten(p, 'klassik'); await vor(p, 10.2); await vor(p, 20); await tap(p, 'weiter'); await tap(p, 'stimmt'); await vor(p, 31); await vor(p, 7); await p.waitForTimeout(100);
  await p.close(); const q = await k.newPage(); const fehler = lokal.getStore(); q.on('pageerror', (e) => fehler.push(e.message)); await q.clock.install({ time: new Date('2026-12-28T19:00:00+01:00') }); await q.goto(URL_);
  assert.match(await q.locator('main').innerText(), /Workout fortsetzen\?/); await bild(q, 'iphone-24-fortsetzen'); await tap(q, 'fortsetzen'); await q.locator('.pausenschirm').waitFor(); await tap(q, 'weiterlaufen');
  assert.match(await q.locator('.t-name').innerText(), /Goblet Squat zum Stuhl/); await q.clock.runFor(3000); await durchspielen(q); assert.ok(await q.locator('.chip.bestaetigt').count() >= 14); await k.close();
});

test('0 Klimmzüge: Negative Klimmzüge als Ersatz', async () => {
  const { k, p } = await neu(); await tap(p, 'seite', 'mehr'); for (let i = 0; i < 6; i++) await p.locator('[data-a=startwert][data-x=klimmzug][data-um="-1"]').tap();
  await tap(p, 'seite', 'workouts'); await tap(p, 'w-gruppe', 'fest'); await tap(p, 'vorbereiten', 'emom12'); assert.match(await p.locator('main').innerText(), /Negative Klimmzüge statt Klimmzüge/); await k.close();
});

test('Baukasten: kopieren, ändern, Hinweise, speichern, starten, löschen', async () => {
  const { k, p } = await neu(); await tap(p, 'seite', 'workouts'); await tap(p, 'w-gruppe', 'fest'); await tap(p, 'vorbereiten', 'emom12'); await tap(p, 'w-kopieren', 'emom12'); await layout(p, 'Baukasten');
  await p.locator('#b-name').fill('Mein <EMOM>'); await tap(p, 'blatt', 'b-dazu'); await layout(p, 'Übung dazu'); await tap(p, 'b-dazu', '|rudern_stange'); assert.match(await p.locator('main').innerText(), /Beide Stangenhöhen/); assert.match(await p.locator('main').innerText(), /beide „Ziehen“/); await bild(p, 'iphone-30-baukasten', true);
  await tap(p, 'b-weg', '3'); await tap(p, 'blatt', 'b-tausch|1'); await tap(p, 'b-tauschen', '1|glute_bridge'); await tap(p, 'b-hoch', '2'); await tap(p, 'b-runter', '1'); assert.match(await p.locator('.gut').innerText(), /Reihenfolge passt/);
  for (const a of ['max', 'saetze', 'zirkel', 'amrap', 'leiter', 'tabata', 'emom']) { await tap(p, 'b-art', a); await layout(p, a); } await tap(p, 'b-einmal', '2'); await p.locator('[data-a=b-feld][data-x=runden][data-um="1"]').tap(); await p.locator('[data-a=b-soll][data-x="1"][data-um="1"]').tap();
  await tap(p, 'b-speichern'); await p.getByRole('heading', { name: 'Mein <EMOM>' }).waitFor(); const los = p.locator('[data-a=los]').last(); await los.tap(); await durchspielen(p); await tap(p, 'speichern');
  await tap(p, 'seite', 'workouts'); await tap(p, 'vorbereiten'); await p.getByRole('button', { name: 'Löschen' }).tap(); await tap(p, 'w-loeschen'); await p.getByText('noch keine eigenen').waitFor(); assert.equal(await p.locator('.karte').count(), 0); await k.close();
});

test('Sicherung laden, Kurven, Rekorde, Export, Ersetzen, kaputte Datei', async () => {
  const { k, p } = await neu(), datei = new URL('./daten/sicherung-format1.json', import.meta.url).pathname;
  await tap(p, 'seite', 'mehr'); await p.locator('#import').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"app":"wechselsatz"') }); await p.getByText('keine lesbare Sicherung').waitFor();
  await p.locator('#import').setInputFiles(datei); await p.locator('.blatt').waitFor(); await layout(p, 'Import'); await bild(p, 'iphone-40-import'); await tap(p, 'import-dazu'); await p.getByText('Sicherung ergänzt').waitFor();
  await tap(p, 'seite', 'verlauf'); assert.equal(await p.locator('.karte').count(), 4); await bild(p, 'iphone-41-verlauf', true); await tap(p, 'v-teil', 'fortschritt'); await layout(p, 'Fortschritt'); await bild(p, 'iphone-42-fortschritt', true); await p.locator('.punkt').first().tap(); await p.locator('#f-uebung').selectOption('hollow');
  await tap(p, 'v-teil', 'einheiten'); await p.locator('.karte').first().tap(); await layout(p, 'Einheit'); await p.getByRole('button', { name: 'Einheit löschen' }).tap(); await tap(p, 'e-loeschen'); await p.locator('.karte').first().waitFor(); assert.equal(await p.locator('.karte').count(), 3);
  await tap(p, 'seite', 'mehr'); const [d] = await Promise.all([p.waitForEvent('download'), tap(p, 'export')]); const j = JSON.parse(readFileSync(await d.path(), 'utf8')); assert.equal(j.format, 1); assert.equal(j.einheiten.length, 3); await p.getByText('Sicherung erstellt').waitFor();
  await p.locator('#import').setInputFiles(datei); await tap(p, 'import-ersetzen'); await p.getByText('Sicherung geladen').waitFor(); await tap(p, 'seite', 'verlauf'); assert.equal(await p.locator('.karte').count(), 4); assert.equal(await p.locator('.offen-w').count(), 1); await p.reload(); await tap(p, 'seite', 'verlauf'); assert.equal(await p.locator('.karte').count(), 4); await k.close();
});

test('Ton: Reihenfolge, Zeitpunkt, hörbares Signal, Ersatzweg', async () => {
  const { k, p } = await neu({ uhr: false });
  await p.evaluate(() => { // Misst, was wirklich am Ausgang ankommt
    window.pegel = []; const echt = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (ziel, ...r) { if (ziel instanceof AudioDestinationNode) { const a = ziel.context.createAnalyser(); a.fftSize = 2048; echt.call(this, a); const d = new Float32Array(2048), f = new Float32Array(1024), t = setInterval(() => { a.getFloatTimeDomainData(d); const m = Math.max(...d.map(Math.abs)); if (m > 0.05) { a.getFloatFrequencyData(f); window.pegel.push({ laut: +m.toFixed(2), hz: Math.round(f.indexOf(Math.max(...f)) * ziel.context.sampleRate / 2048) }); } }, 20); setTimeout(() => clearInterval(t), 1500); } return echt.call(this, ziel, ...r); };
  });
  await tap(p, 'seite', 'mehr'); await tap(p, 'ton-test'); await p.waitForTimeout(1400); const pegel = await p.evaluate(() => window.pegel);
  assert.ok(pegel.length > 10 && Math.max(...pegel.map((x) => x.laut)) > 0.3, 'Kein Signal'); for (const hz of [660, 830, 990]) assert.ok(pegel.some((x) => Math.abs(x.hz - hz) < 30), `${hz} Hz fehlt`);
  await starten(p, 'tabata'); await p.waitForTimeout(10600);
  const l = await p.evaluate(async () => (await import(new URL('js/ton.js', location.href).href)).protokoll); const start = l.filter((x) => x.name !== 'ende');
  assert.deepEqual(start.map((x) => x.name), ['zaehlen', 'zaehlen', 'zaehlen', 'start']); const ab = start.map((x) => start[3].zeit - x.zeit); [3000, 2000, 1000, 0].forEach((x, i) => assert.ok(Math.abs(ab[i] - x) < 200, `Ton ${i}: ${ab[i]}`)); assert.ok(start.every((x) => x.weg === 'web'));
  await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); // Rückkehr in die App
  await p.waitForTimeout(18200); const l2 = await p.evaluate(async () => (await import(new URL('js/ton.js', location.href).href)).protokoll); assert.equal(l2.at(-1).weg, 'datei', 'Nach Rückkehr zuerst Ersatzweg');
  await tap(p, 'zurueck'); await p.waitForTimeout(100); assert.equal(await p.evaluate(async () => { const t = await import(new URL('js/ton.js', location.href).href); t.spiele('runde'); return t.protokoll.at(-1).weg; }), 'web', 'Nach Tippen wieder Web Audio');
  writeFileSync(`${BILDER}/ton-messung.json`, JSON.stringify({ tonTest: { lautesterWert: Math.max(...pegel.map((x) => x.laut)), frequenzen: [...new Set(pegel.map((x) => x.hz))] }, abstandZumStartInMs: ab }, null, 1)); await k.close();
}, { allein: true });

test('Echte Uhr: 60 s im EMOM weichen höchstens 0,2 s ab, auch bei träger App', async () => {
  const { k, p } = await neu({ uhr: false }); await starten(p, 'emom12'); await tap(p, 'weiter'); const l = async () => p.evaluate(async () => (await import(new URL('js/ton.js', location.href).href)).protokoll);
  await p.evaluate(() => { const t = setInterval(() => { const e = Date.now() + 80; while (Date.now() < e); }, 150); setTimeout(() => clearInterval(t), 61000); }); await p.waitForTimeout(61000);
  const s = (await l()).filter((x) => x.name === 'start'); const d = s.at(-1).zeit - s[0].zeit; assert.ok(Math.abs(d - 60000) <= 200, `${d} ms`); await k.close();
}, { allein: true });

test('Offline und Update ohne Datenverlust, nie im Workout', async () => {
  const { k, p } = await neu({ uhr: false, sw: 'allow', url: adresse(s2) }); await p.waitForFunction(() => navigator.serviceWorker.controller); await tap(p, 'seite', 'mehr'); await p.locator('[data-a=startwert][data-x=klimmzug][data-um="1"]').tap(); await p.waitForTimeout(100);
  await k.setOffline(true); await p.reload(); await p.getByRole('heading', { name: 'Mein Standard' }).waitFor(); await p.locator('.held .film[data-bild]').waitFor(); await starten(p, 'kurz'); await p.locator('.t-bild .film[data-bild]').waitFor(); await bild(p, 'iphone-50-offline');
  assert.equal(await p.evaluate(async () => (await (await caches.open('wechselsatz-bilder-1')).keys()).length), Object.keys(FIGUREN).length * 2);
  await k.setOffline(false); bearbeiten = (d, b) => (['sw.js', 'js/version.js'].includes(d) ? Buffer.from(b.toString().replace(/'\d+\.\d+\.\d+'/, "'9.9.9'")) : b);
  await p.evaluate(async () => { await (await navigator.serviceWorker.getRegistration()).update(); }); await p.waitForFunction(async () => (await navigator.serviceWorker.getRegistration()).waiting);
  await p.waitForTimeout(300); assert.equal(await p.locator('.update').count(), 0, 'Meldung im Workout'); await tap(p, 'weiter'); await p.waitForTimeout(1100); await tap(p, 'weiter'); await p.locator('.t-kopf [data-x=beenden]').tap(); await tap(p, 'beenden'); await tap(p, 'speichern');
  await p.locator('.update').waitFor(); await bild(p, 'iphone-51-update'); await Promise.all([p.waitForEvent('load'), tap(p, 'update')]); await tap(p, 'seite', 'mehr'); assert.match(await p.locator('main').innerText(), /Version 9\.9\.9/); assert.match(await p.locator('[data-a=startwert][data-x=klimmzug]').first().locator('..').innerText(), /6/);
  await tap(p, 'seite', 'verlauf'); assert.equal(await p.locator('.karte').count(), 1); bearbeiten = (d, b) => b; await k.close();
}, { allein: true });

const neben = liste.filter((x) => !x.allein);
await Promise.all(Array.from({ length: Math.min(cpus().length, 6) }, async () => { while (neben.length) await ausfuehren(neben.shift()); }));
await Promise.all(liste.filter((y) => y.allein).map(ausfuehren)); // stören sich gegenseitig nicht: wenig Last, eigener Server fürs Update
await browser.close(); s.close(); s2.close();
const ok = ergebnis.filter((x) => x[0]).length; console.log(`\n${ok} von ${ergebnis.length} Tests bestanden`);
process.exit(ok === ergebnis.length ? 0 : 1);
