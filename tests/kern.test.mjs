import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { WORKOUTS, AUFWAERMEN } from '../js/daten/workouts.js';
import { FIGUREN } from '../js/daten/figuren.js';
import { UEBUNGEN, uebung, QUELLEN } from '../js/daten/uebungen.js';
import * as R from '../js/kern/regeln.js';
import * as T from '../js/kern/timer.js';
import * as F from '../js/kern/format.js';

const T0 = 1_800_000_000_000;
const ctx = (max = { klimmzug: 10, liegestuetz: 20 }, mehr = {}) => ({ knie: false, wechselzeit: 30, basis: (id) => R.basis(id, [], Object.fromEntries(Object.entries(max).map(([k, wert]) => [k, { wert, zeit: T0 }])), T0), ...mehr });
const w = (id) => WORKOUTS.find((x) => x.id === id);
const start = (wo, c = ctx(), warm = false) => T.neu({ workout: wo, abschnitte: [...R.vorlauf(warm ? 5 : 0), ...R.plan(wo, c)], jetzt: T0, id: 'e1' });
/** Spielt ein Workout mit künstlicher Zeit durch. Ticks kommen unregelmäßig wie im Browser. */
function durch(z, { satz = 40000, takt = 137 } = {}) {
  let t = T0; const signale = []; let i = -1, seit = 0;
  while (z.fertig === null && t < T0 + 3 * 3600e3) {
    t += takt; signale.push(...T.tick(z, t));
    if (z.fertig !== null) break;
    if (z.i !== i) { i = z.i; seit = t; }
    const a = T.jetziger(z);
    if ((a.typ === 'arbeit' && a.dauer === null && t - seit >= satz) || (a.typ === 'amrap' && t - seit >= 90000)) { signale.push(...T.weiter(z, t)); seit = t; }
  }
  return { t, signale };
}

test('Alle Workouts laufen komplett durch und speichern jeden Satz', () => {
  for (const wo of WORKOUTS) {
    const z = start(wo); const { signale } = durch(z);
    assert.ok(z.komplett, wo.id); assert.equal(signale.at(-1), 'ende', wo.id);
    const soll = z.ab.filter((a) => a.typ === 'arbeit').reduce((s, a) => s + (a.teile ? a.teile : [a]).reduce((n, x) => n + (x.seite === 'beide' ? 2 : 1), 0), 0);
    if (wo.art !== 'amrap') assert.equal(z.saetze.length, soll, wo.id); else assert.ok(z.runden > 4, wo.id);
    assert.equal(new Set(z.saetze.map((s) => s.id)).size, z.saetze.length, wo.id);
  }
});

test('EMOM 12 weicht nach 12 Minuten höchstens 0,2 s ab', () => {
  const z = start(w('emom12')); const { t } = durch(z, { takt: 100 });
  assert.equal(z.fertig - z.begonnen, 720000);
  assert.ok(t - z.fertig <= 200);
  assert.ok(z.saetze.every((s) => s.zustand === 'bestaetigt'));
});

test('EMOM mit Unterbrechung: Uhr stimmt, verpasste Sätze sind offen', () => {
  const z = start(w('emom12')); T.tick(z, T0 + 10050); T.tick(z, T0 + 20000);
  T.tick(z, T0 + 10000 + 200000); // 3 Minuten weg
  assert.equal(z.saetze.length, 3); assert.ok(z.saetze.every((s) => s.zustand === 'offen' && s.wert === null));
  assert.equal(T.anzeige(z, T0 + 210000).sek, 40);
  T.tick(z, T0 + 10000 + 720100); assert.equal(T.gesamt(z, 0), 720000);
});

test('Pause hält die Uhr an, Fortsetzen verschiebt sie', () => {
  const z = start(w('emom12')); T.tick(z, T0 + 10000); T.pausieren(z, T0 + 30000);
  assert.deepEqual(T.tick(z, T0 + 500000), []); assert.equal(T.anzeige(z, T0 + 500000).sek, 40);
  T.fortsetzen(z, T0 + 100000); assert.equal(T.anzeige(z, T0 + 100000).sek, 40);
  T.tick(z, T0 + 100000 + 40000 + 660000 ); assert.equal(T.gesamt(z, 0), 720000);
});

test('Nach Absturz: pausiert am Anfang des Abschnitts, AMRAP behält die Zeit', () => {
  let z = start(w('emom12')); T.tick(z, T0 + 10000); T.tick(z, T0 + 95000);
  z = T.wiederherstellen(JSON.parse(JSON.stringify(z)), T0 + 9e6);
  assert.equal(z.pause, T0 + 9e6); assert.equal(T.anzeige(z, T0 + 9e6).sek, 60); assert.equal(z.saetze.length, 1);
  T.fortsetzen(z, T0 + 9e6 + 5000); T.tick(z, T0 + 1e8); assert.equal(T.gesamt(z, 0), 720000);
  let a = start(w('amrap10')); T.tick(a, T0 + 10000); T.tick(a, T0 + 130000); T.weiter(a, T0 + 130000);
  a = T.wiederherstellen(JSON.parse(JSON.stringify(a)), T0 + 9e6);
  assert.equal(T.anzeige(a, T0 + 9e6).sek, 480); assert.equal(a.runden, 1); assert.equal(T.gesamt(a, T0 + 9e6), 120000);
});

test('Signale: 3-2-1, Start, Pause, Seite, Ende', () => {
  const { signale } = durch(start(w('zirkel3030')));
  for (const s of ['zaehlen', 'start', 'pause', 'seite', 'ende']) assert.ok(signale.includes(s), s);
  const z = start(w('klassik')); const s = [];
  for (let t = T0; t <= T0 + 10000; t += 100) s.push(...T.tick(z, t));
  assert.deepEqual(s, ['zaehlen', 'zaehlen', 'zaehlen', 'start']);
});

test('Max-Runde: offen bis zur Bestätigung, Wechselzeit 0 möglich', () => {
  const z = start(w('klassik'), ctx(undefined, { wechselzeit: 0 }));
  assert.ok(!z.ab.some((a) => a.typ === 'wechsel'));
  T.tick(z, T0 + 10000); T.weiter(z, T0 + 40000);
  assert.equal(z.saetze[0].zustand, 'offen'); assert.equal(z.saetze[0].wert, null); assert.equal(T.jetziger(z).uebung, 'goblet');
  T.eintragen(z, z.saetze[0].id, 9); assert.equal(z.saetze[0].wert, 9);
});

test('Zurück löscht keine Werte, Überspringen markiert', () => {
  const z = start(w('klassik')); T.tick(z, T0 + 10000); T.weiter(z, T0 + 40000); T.eintragen(z, z.saetze[0].id, 9);
  T.zurueck(z, T0 + 45000); assert.equal(T.jetziger(z).uebung, 'klimmzug');
  T.weiter(z, T0 + 80000); assert.equal(z.saetze.length, 1); assert.equal(z.saetze[0].wert, 9);
  T.ueberspringen(z, T0 + 81000); T.ueberspringen(z, T0 + 82000);
  assert.equal(z.saetze[1].zustand, 'uebersprungen'); assert.equal(z.saetze[1].wert, null);
});

test('Tausch mitten im Workout wirkt ab jetzt und bleibt am Platz', () => {
  const z = start(w('klassik')); T.tick(z, T0 + 10000); T.weiter(z, T0 + 40000);
  const neu = { ...z.workout, uebungen: z.workout.uebungen.map((e, i) => (i === 1 ? R.getauscht(e, 'ausfallschritt') : e)) };
  T.tauschen(z, 1, neu, R.plan(neu, ctx()), T0 + 45000);
  assert.equal(T.jetziger(z).typ, 'wechsel'); assert.equal(T.naechster(z).uebung, 'ausfallschritt');
  assert.equal(z.ab.filter((a) => a.uebung === 'ausfallschritt').length, 6); assert.ok(!z.ab.some((a) => a.uebung === 'goblet'));
  assert.equal(z.saetze[0].uebung, 'klimmzug');
  // Auf der zweiten Seite tauschen: Satz beginnt mit neuer Übung von vorn
  T.tick(z, T0 + 70000); T.weiter(z, T0 + 90000); assert.equal(T.jetziger(z).seite, 'rechts');
  const n2 = { ...neu, uebungen: neu.uebungen.map((e, i) => (i === 1 ? R.getauscht(e, 'goblet_stuhl') : e)) };
  T.tauschen(z, 1, n2, R.plan(n2, ctx()), T0 + 91000);
  assert.equal(T.jetziger(z).uebung, 'goblet_stuhl'); assert.equal(z.saetze.length, 1);
});

test('Tausch achtet auf Muster und Stangenhöhe', () => {
  const t = R.tauschbar('klimmzug', w('klassik')).map((u) => u.id);
  assert.ok(t.includes('chinup') && t.includes('kb_rudern') && !t.includes('rudern_stange') && !t.includes('swing'));
});

test('Prozente und Leiter für 0, 1, 3, 10', () => {
  assert.deepEqual([0, 1, 3, 10].map((m) => R.prozent(m, 50)), [1, 1, 1, 5]);
  assert.deepEqual([1, 3, 5, 10].map((m) => R.leiterPlan(m)), [{ hoch: 1, durch: 2 }, { hoch: 1, durch: 4 }, { hoch: 2, durch: 3 }, { hoch: 5, durch: 1 }]);
  const a = R.anpassen(w('emom12'), ctx({ klimmzug: 0, liegestuetz: 10 }));
  assert.equal(a.workout.uebungen[0].u, 'negativ'); assert.equal(R.vorgabe(a.workout.uebungen[0], ctx()), 3);
});

test('Bestwert: 6 Wochen, danach letzter bekannter; EMOM zieht nie nach unten', () => {
  const s = (wert, tage, maximal, zustand = 'bestaetigt') => ({ uebung: 'klimmzug', wert, zustand, maximal, zeit: T0 - tage * R.TAG });
  assert.deepEqual(R.basis('klimmzug', [s(12, 60, true), s(8, 10, true), s(4, 1, false)], {}, T0), { wert: 8, quelle: 'frisch' });
  assert.deepEqual(R.basis('klimmzug', [s(12, 60, true), s(4, 1, false)], { klimmzug: { wert: 6, zeit: T0 - 90 * R.TAG } }, T0), { wert: 12, quelle: 'alt' });
  assert.equal(R.basis('klimmzug', [s(20, 1, true, 'offen')], {}, T0).quelle, 'standard');
  assert.equal(R.basis('chinup', [s(8, 1, true)], {}, T0).wert, 8);
});

test('Knie schonen und Stange hoch: kein fertiges Workout verlangt Umbau oder tiefe Kniebeugen', () => {
  for (const wo of WORKOUTS) {
    const { workout } = R.anpassen(wo, ctx(undefined, { knie: true, stangeHoch: true }));
    for (const e of workout.uebungen) { assert.ok(wo.fest || !uebung(e.u).knieErsatz, wo.id); assert.notEqual(uebung(e.u).stange, 'niedrig', wo.id); }
    assert.deepEqual(R.reihenfolge(workout), [], wo.id);
  }
  const eigen = R.anpassen({ ...w('klassik'), eigen: true }, ctx(undefined, { knie: true }));
  assert.equal(eigen.workout.uebungen[1].u, 'goblet');
});

test('Standard: 5 min Aufwärmen, 2 Runden, danach einmal der Abschluss', () => {
  const z = start(w('standard'), ctx(), true);
  assert.equal(z.ab.filter((a) => a.typ === 'aufwaermen').reduce((s, a) => s + a.dauer, 0), 300);
  durch(z); assert.ok(z.komplett);
  assert.equal(z.saetze.filter((s) => s.uebung === 'klimmzug').length, 2); assert.equal(z.saetze.filter((s) => s.uebung === 'pike').length, 1);
  assert.deepEqual([...new Set(z.saetze.map((s) => s.uebung))], ['klimmzug', 'liegestuetz', 'ausfallschritt', 'rudern_hoch', 'dips_stuhl', 'wandsitz', 'hollow', 'pike', 'seitstuetz']);
});

test('Nirgends lange Wartezeit: Pausen höchstens 45 s', () => {
  for (const wo of WORKOUTS) for (const a of R.plan(wo, ctx())) if (a.typ === 'wechsel') assert.ok(a.dauer <= 45, wo.id);
});

test('Wochensätze: links und rechts zählen als ein Satz, EMOM nicht', () => {
  const e = [{ id: 'a', workout: { art: 'max' } }, { id: 'b', workout: { art: 'emom' } }];
  const s = (einheit, uebung, seite, tage = 1) => ({ einheit, uebung, seite, i: 0, runde: 1, wert: 5, zustand: 'bestaetigt', zeit: T0 - tage * R.TAG });
  const r = R.wochenSaetze([s('a', 'kb_rudern', 'links'), s('a', 'kb_rudern', 'rechts'), s('b', 'klimmzug', null), s('a', 'liegestuetz', null, 9)], e, T0);
  assert.equal(r.ziehen, 1); assert.equal(r.druecken, 0);
});

test('Reihenfolge-Regeln melden Verstöße, auch beim Rundenwechsel', () => {
  for (const wo of WORKOUTS) assert.deepEqual(R.reihenfolge(wo), [], wo.id);
  const b = (...u) => R.reihenfolge({ art: 'max', runden: 2, uebungen: u.map((x) => ({ u: x })) }).map((x) => x.art);
  assert.deepEqual(b('klimmzug', 'goblet', 'liegestuetz', 'chinup'), ['muster']);
  assert.deepEqual(b('klimmzug', 'goblet', 'liegestuetz', 'swing'), ['griff']);
  assert.deepEqual(b('klimmzug', 'liegestuetz', 'swing'), ['griff']);
  assert.deepEqual(b('klimmzug', 'liegestuetz', 'rudern_stange', 'hollow'), ['hoehe']);
});

test('Ganzkörper: fünf Muster (kurz: mindestens vier), Dauer passt', () => {
  for (const wo of WORKOUTS.filter((x) => x.gruppe === 'ganz')) {
    const min = R.dauer(wo, ctx()) / 60, ziel = +wo.id.split('_')[2];
    assert.ok(R.musterVon(wo).size >= (ziel === 10 ? 4 : 5), wo.id);
    assert.ok(Math.abs(min - ziel) <= (ziel === 30 ? 6 : 2), `${wo.id}: ${min}`);
  }
  assert.equal(R.dauer(w('klassik'), ctx()), 1095); assert.equal(R.dauer(w('zirkel4020'), ctx()), 1200); assert.equal(R.dauer(w('tabata'), ctx()), 240); assert.equal(R.dauer(w('zirkel3030'), ctx()), 1080);
});

test('Rekorde und Vorschläge', () => {
  const s = (id, wert, zeit, mehr = {}) => ({ id, uebung: 'klimmzug', wert, zeit, zustand: 'bestaetigt', einheit: 'a', runde: 1, maximal: true, ...mehr });
  assert.deepEqual([...R.rekorde([s('1', 5, 1), s('2', 7, 2), s('3', 9, 3, { zustand: 'offen', wert: null }), s('4', 7, 4)])], ['2']);
  assert.equal(R.rekorde([s('1', 20, 1, { uebung: 'swing' }), s('2', 30, 2, { uebung: 'swing' })]).size, 0);
  const v = R.vorschlagAus([s('1', 8, 1), s('2', 5, 2, { runde: 3 })], [{ id: 'a', workoutId: 'k' }], 'k');
  assert.equal(v('klimmzug', 1), 8); assert.equal(v('klimmzug', 3), 5); assert.equal(v('klimmzug', 2), 5);
});

test('+1 nach Erfolg, −1 erst nach zweimal weniger', () => {
  const e = (id, zeit) => ({ id, zeit, workoutId: 'emom12', workout: w('emom12') });
  const s = (einheit, wert, zustand = 'bestaetigt') => ({ einheit, uebung: 'klimmzug', vorgabe: 5, wert, zustand });
  assert.deepEqual(R.anpassungen(e('b', 2), [s('b', 5)], [e('b', 2)]), [{ uebung: 'klimmzug', um: 1 }]);
  assert.deepEqual(R.anpassungen(e('b', 2), [s('b', 4)], [e('b', 2)]), []);
  assert.deepEqual(R.anpassungen(e('b', 2), [s('a', 4), s('b', 4)], [e('a', 1), e('b', 2)]), [{ uebung: 'klimmzug', um: -1 }]);
  assert.deepEqual(R.anpassungen(e('b', 2), [s('b', null, 'offen')], [e('b', 2)]), []);
});

test('Sicherung: Format 1 lädt, kaputte Dateien werden abgelehnt', () => {
  const roh = readFileSync(new URL('./daten/sicherung-format1.json', import.meta.url), 'utf8');
  const d = F.lesen(roh); assert.ok(d.einheiten.length >= 2 && d.saetze.length > 10);
  assert.throws(() => F.lesen('{kaputt'), /lesbare/); assert.throws(() => F.lesen('{"app":"x"}'), /gehört nicht/);
  assert.throws(() => F.lesen(JSON.stringify({ ...d, format: 99 })), /neuer/);
  const k = structuredClone(d); k.saetze[3].wert = 'viele'; assert.throws(() => F.lesen(JSON.stringify(k)), /Satz Nummer 4/);
  const m = F.zusammen(d, d); assert.equal(m.saetze.length, d.saetze.length); assert.equal(m.einheiten.length, d.einheiten.length);
});

test('Daten sind vollständig', () => {
  assert.equal(new Set(WORKOUTS.map((x) => x.id)).size, WORKOUTS.length);
  for (const x of WORKOUTS) { assert.ok(F.workoutGueltig(x), x.id); x.uebungen.forEach((e) => assert.notEqual(uebung(e.u).muster, 'unbekannt')); }
  for (const u of UEBUNGEN) { assert.ok(u.technik.ablauf.split(/[.!?](?:\s|$)/).filter(Boolean).length <= 3, u.id); u.technik.quellen.forEach((q) => assert.ok(QUELLEN[q], q)); }
});

test('Offline-Liste enthält jede Datei, Versionen stimmen überein', () => {
  const wurzel = new URL('../', import.meta.url);
  const sw = readFileSync(new URL('sw.js', wurzel), 'utf8');
  const liste = [...sw.match(/const DATEIEN = \[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  // Jede Übung und jede Aufwärmübung hat eine Figur, und jede Figur liegt offline bereit.
  const figuren = [...sw.match(/const FIGUREN = \[([\s\S]*?)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  assert.deepEqual([...figuren].sort(), Object.keys(FIGUREN).sort());
  for (const id of [...UEBUNGEN.map((u) => u.id), ...AUFWAERMEN.map((x) => x[2])]) assert.ok(figuren.includes(id), id);
  for (const f of figuren.flatMap((n) => [`${n}.webp`, `${n}-klein.webp`])) assert.ok(existsSync(new URL(`bilder/${f}`, wurzel)), f);
  const alle = ['js', 'css', 'icons'].flatMap((o) => readdirSync(new URL(o + '/', wurzel), { recursive: true }).filter((f) => /\.\w+$/.test(f)).map((f) => `${o}/${f}`));
  for (const f of [...alle, 'index.html', 'manifest.webmanifest']) assert.ok(liste.includes(f), f);
  for (const f of liste.filter((x) => x !== './')) assert.ok(existsSync(new URL(f, wurzel)), f);
  assert.equal(sw.match(/VERSION = '([^']+)'/)[1], readFileSync(new URL('js/version.js', wurzel), 'utf8').match(/'([^']+)'/)[1]);
});
