// Steuerung: Zustand, Eingaben, Uhr, Offline-Dienst.
import { uebung } from './daten/uebungen.js';
import { WORKOUTS } from './daten/workouts.js';
import * as R from './kern/regeln.js';
import * as T from './kern/timer.js';
import * as F from './kern/format.js';
import * as DB from './speicher.js';
import * as Ton from './ton.js';
import * as Seiten from './seiten.js';
import { trainingSeite, zahlen, nameVon } from './training.js';
import { icon, knopf, esc } from './teile.js';
import { filme, vorladen } from './grafiken.js';

const STANDARD = { eingerichtet: false, wechselzeit: 30, grenze: 30, knie: true, stangeHoch: true, technik: true, aufwaermen: 5, tonVorrang: false, tonErsatz: false, ansage: false, installWeg: false, gesichertBei: 0, gesichertAm: 0, startwerte: {}, anpassung: {} };
const app = document.querySelector('#app');
const kennung = () => crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
const istIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const installiert = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

const S = {
  seite: 'start', arg: null, zurueckZu: 'start', einst: structuredClone(STANDARD), eigene: [], einheiten: [], saetze: [], lauf: null, blatt: null, meldung: null,
  filter: { zeit: 20, geraet: 'beides', alle: false }, muster: 'alle', gruppe: 'ganz', vTeil: 'einheiten', fUebung: null, fPunkt: null, fragen: { klimmzug: 5, liegestuetz: 15 }, frisch: null, erledigt: new Set(), bau: null, import: null, update: null,
  wachbar: 'wakeLock' in navigator,
  get installieren() { return istIOS && !installiert && !this.einst.installWeg; },
  workout(id) { return this.eigene.find((w) => w.id === id) ?? WORKOUTS.find((w) => w.id === id); },
  satz(id) { return this.lauf?.saetze.find((s) => s.id === id) ?? this.saetze.find((s) => s.id === id); },
  sicherungFaellig() { return this.einheiten.length - this.einst.gesichertBei >= 10; },
  ctx(w) {
    const merker = new Map(), roh = R.vorschlagAus(this.saetze, this.einheiten, w.id);
    return { knie: this.einst.knie, stangeHoch: this.einst.stangeHoch, wechselzeit: this.einst.wechselzeit, delta: this.einst.anpassung[w.id],
      basis: (id) => { if (!merker.has(id)) merker.set(id, R.basis(id, this.saetze, this.einst.startwerte)); return merker.get(id); },
      vorschlag: ['max', 'zirkel'].includes(w.art) ? (id, r, s) => { const v = roh(id, r, s); return v !== undefined && uebung(id).grenze ? Math.min(v, this.einst.grenze) : v; } : undefined };
  },
};

// ---------- Zeichnen ----------
let gezeichnet = '';
function malen() {
  const z = S.lauf, imTraining = S.seite === 'training' && z && z.fertig === null;
  let h;
  if (!S.einst.eingerichtet) h = `<main class="seite">${Seiten.einrichten(S)}</main>`;
  else if (imTraining) h = trainingSeite(z, Date.now(), S, trainingsInfo()) + (z.pause !== null ? Seiten.pausenSchirm(z) : '');
  else {
    if (S.seite === 'training') S.seite = z ? 'abschluss' : 'start';
    const inhalt = { start: () => Seiten.start(S), workouts: () => Seiten.workouts(S), vorbereitung: () => Seiten.vorbereitung(S, S.workout(S.arg)), baukasten: () => Seiten.baukasten(S, S.bau), verlauf: () => Seiten.verlauf(S), einheit: () => Seiten.einheit(S, S.arg), abschluss: () => Seiten.abschluss(S), mehr: () => Seiten.mehr(S) }[S.seite]();
    const bereich = { vorbereitung: S.zurueckZu, baukasten: 'workouts', einheit: 'verlauf' }[S.seite] ?? S.seite;
    h = `${S.update && !(z && z.fertig === null) && S.seite !== 'abschluss' ? `<div class="update" role="status"><span>Neue Version ist da</span>${knopf('update', 'Jetzt laden')}</div>` : ''}<main class="seite">${inhalt}</main>
      ${S.seite === 'abschluss' ? '' : `<nav class="leiste" aria-label="Bereiche">${[['start', 'Start'], ['workouts', 'Workouts'], ['verlauf', 'Verlauf'], ['mehr', 'Mehr']].map(([s, t]) => `<button type="button" data-a="seite" data-x="${s}"${bereich === s ? ' aria-current="page"' : ''}>${icon(s)}<span>${t}</span></button>`).join('')}</nav>`}`;
  }
  if (S.blatt) h += Seiten.blatt(S);
  if (S.meldung) h += `<div class="meldung" role="status">${esc(S.meldung)}</div>`;
  const ort = `${S.seite}|${S.arg}|${S.einst.eingerichtet}`, scroll = ort === gezeichnet ? scrollY : 0, blattScroll = app.querySelector('.blatt')?.scrollTop ?? 0, wahlScroll = [...app.querySelectorAll('.wahl')].map((e) => e.scrollLeft);
  const fokus = document.activeElement?.dataset?.a ? [document.activeElement.dataset.a, document.activeElement.dataset.x, document.activeElement.dataset.um] : null;
  app.innerHTML = h;
  document.body.classList.toggle('im-training', !!imTraining);
  if (imTraining) { zahlen(z, Date.now(), app); einpassen(); const n = T.naechster(z); if (S.einst.technik && (n?.uebung || n?.bild)) vorladen(n.uebung ?? n.bild); }
  filme();
  scrollTo(0, scroll); if (ort === gezeichnet) app.querySelectorAll('.wahl').forEach((e, i) => { e.scrollLeft = wahlScroll[i] ?? 0; });
  gezeichnet = ort;
  if (S.blatt) app.querySelector('.blatt').scrollTop = blattScroll;
  if (fokus) [...app.querySelectorAll(`[data-a="${fokus[0]}"]`)].find((e) => e.dataset.x === fokus[1] && e.dataset.um === fokus[2])?.focus({ preventScroll: true });
}
/** Passt nicht alles auf den Bildschirm, fällt das Unwichtigste zuerst weg. Zeit, Übung und Knopf bleiben immer. */
function einpassen() {
  const m = app.querySelector('.t-mitte');
  for (const k of ['ohne-bild', 'eng', 'sehr-eng', 'ohne-seit']) { if (m.scrollHeight <= m.clientHeight) return; m.classList.add(k); }
}
addEventListener('resize', () => { if (S.seite === 'training') malen(); });
const trainingsInfo = () => {
  const ctx = S.ctx({ id: S.lauf.workoutId, art: S.lauf.workout.art });
  const hoechst = (id) => { const l = [...S.saetze, ...S.lauf.saetze].filter((s) => s.uebung === id && s.zustand === 'bestaetigt').map((s) => s.wert); const st = S.einst.startwerte[id]?.wert; if (st !== undefined) l.push(st); return l.length ? Math.max(...l) : undefined; };
  return { letzter: (a) => ctx.vorschlag?.(a.uebung, a.runde, a.seite), best: hoechst };
};
let meldungsUhr;
function melde(t) { S.meldung = t; clearTimeout(meldungsUhr); meldungsUhr = setTimeout(() => { S.meldung = null; malen(); }, 4000); malen(); }
function gehe(seite, arg = null) { S.seite = seite; S.arg = arg; S.blatt = null; malen(); }

// ---------- Uhr ----------
let uhrwerk = null, zuletztGesichert = 0, schreibt = Promise.resolve();
function sichern() {
  const z = S.lauf ? structuredClone(S.lauf) : null; zuletztGesichert = Date.now();
  schreibt = schreibt.then(() => DB.laufSpeichern(z)).catch((e) => { console.error(e); S.meldung = 'Speichern hat nicht geklappt. Ist der Speicher voll?'; });
  return schreibt;
}
function klingeln(signale) {
  for (const s of signale) {
    Ton.spiele(s);
    if (S.einst.ansage && ['pause', 'start'].includes(s) && S.lauf?.fertig === null) {
      const a = T.jetziger(S.lauf), n = a.typ === 'wechsel' || a.typ === 'bereit' ? T.naechster(S.lauf) : S.lauf.workout.art === 'emom' ? a : null;
      if (n && !n.teile) Ton.sprich(nameVon(n));
    }
  }
}
function schlag() {
  const z = S.lauf;
  if (!z || S.seite !== 'training' || z.fertig !== null) return;
  const jetzt = Date.now(), vorher = `${z.i}|${z.frueh}`, signale = T.tick(z, jetzt);
  klingeln(signale);
  if (`${z.i}|${z.frueh}` !== vorher || z.fertig !== null) { sichern(); if (z.fertig !== null) { S.blatt = null; S.seite = 'abschluss'; anhalten(); } malen(); }
  else { zahlen(z, jetzt, app); if (jetzt - zuletztGesichert > 5000) sichern(); }
}
function laufen() { clearInterval(uhrwerk); uhrwerk = setInterval(schlag, 100); wachBleiben(); }
function anhalten() { clearInterval(uhrwerk); uhrwerk = null; schloss?.release().catch(() => {}); schloss = null; }
let schloss = null;
async function wachBleiben() {
  if (!('wakeLock' in navigator)) { S.wachbar = false; return; }
  if (document.visibilityState !== 'visible' || !S.lauf || S.seite !== 'training') return;
  try { schloss = await navigator.wakeLock.request('screen'); S.wachbar = true; }
  catch { if (S.wachbar) { S.wachbar = false; melde('Der Bildschirm kann ausgehen. Tippe ihn ab und zu an.'); } }
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') { Ton.zurueckgekehrt(); if (uhrwerk) { schlag(); wachBleiben(); } dienst?.update().catch(() => {}); }
  else if (S.lauf) sichern();
});
addEventListener('pagehide', () => { if (S.lauf) sichern(); });

// ---------- Eingaben ----------
const grenze = (n, a, b) => Math.min(b, Math.max(a, n));
const einstSpeichern = () => DB.einstellungenSpeichern(S.einst);
let letztesWeiter = 0;
const auftrag = {
  seite: (x) => { const [s, a] = x.split('|'); if (s === 'verlauf' || s === 'einheit') S.fPunkt = null; gehe(s, a ?? null); },
  blatt: (x) => { S.blatt = x; malen(); }, 'blatt-zu': () => { S.blatt = null; malen(); },
  'install-weg': async () => { S.einst.installWeg = true; await einstSpeichern(); malen(); },
  'f-zeit': (x) => { S.filter.zeit = +x; S.filter.alle = false; malen(); }, 'f-geraet': (x) => { S.filter.geraet = x; S.filter.alle = false; malen(); }, 'f-alle': () => { S.filter.alle = true; malen(); }, 'f-muster': (x) => { S.muster = x; malen(); },
  uebungen: () => { S.gruppe = 'uebungen'; gehe('workouts'); },
  'w-gruppe': (x) => { S.gruppe = x; malen(); }, 'v-teil': (x) => { S.vTeil = x; malen(); }, 'f-punkt': (x) => { S.fPunkt = x; malen(); },
  vorbereiten: (x) => { S.zurueckZu = S.seite === 'workouts' ? 'workouts' : 'start'; gehe('vorbereitung', x); },
  technik: (x) => { S.blatt = `technik-id|${x}`; malen(); },
  vorgabe: (x, um) => {
    const [id, u] = x.split('|'), w = S.workout(id), e = R.anpassen(w, S.ctx(w)).workout.uebungen.find((q) => q.u === u);
    const m = (S.einst.anpassung[id] ??= {}), schritt = e.s ? 5 : 1, vor = R.vorgabe(e, S.ctx(w));
    m[u] = (m[u] ?? 0) + um * schritt; if (R.vorgabe(e, S.ctx(w)) === vor) m[u] -= um * schritt;
    einstSpeichern(); malen();
  },
  // Workout
  los: (x) => {
    if (S.lauf) return;
    const [id, warm] = x.split('|'), w0 = S.workout(id), ctx = S.ctx(w0), { workout } = R.anpassen(w0, ctx);
    S.lauf = T.neu({ workout: structuredClone(workout), workoutId: id, abschnitte: [...R.vorlauf(warm === '1' ? S.einst.aufwaermen : 0), ...R.plan(workout, ctx)], jetzt: Date.now(), id: kennung() });
    sichern(); S.seite = 'training'; laufen(); malen();
  },
  weiter: () => {
    const z = S.lauf, jetzt = Date.now();
    if (jetzt - letztesWeiter < 1000) return; letztesWeiter = jetzt;
    klingeln(T.tick(z, jetzt)); if (z.fertig === null) klingeln(T.weiter(z, jetzt));
    S.blatt = null; if (z.fertig !== null) { S.seite = 'abschluss'; anhalten(); }
    sichern(); malen();
  },
  ueberspringen: () => {
    const z = S.lauf, jetzt = Date.now(); if (jetzt - letztesWeiter < 500) return; letztesWeiter = jetzt;
    klingeln(T.ueberspringen(z, jetzt)); if (z.fertig !== null) { S.seite = 'abschluss'; anhalten(); } sichern(); malen();
  },
  zurueck: () => { T.zurueck(S.lauf, Date.now()); sichern(); malen(); },
  plus15: () => { T.verlaengern(S.lauf); sichern(); malen(); },
  pause: () => { T.pausieren(S.lauf, Date.now()); sichern(); malen(); },
  weiterlaufen: () => { T.fortsetzen(S.lauf, Date.now()); sichern(); wachBleiben(); malen(); },
  fortsetzen: () => { S.seite = S.lauf.fertig === null ? 'training' : 'abschluss'; if (S.lauf.fertig === null) laufen(); malen(); },
  'lauf-beenden': () => { T.beenden(S.lauf, Date.now()); sichern(); gehe('abschluss'); },
  beenden: () => { T.beenden(S.lauf, Date.now()); anhalten(); sichern(); gehe('abschluss'); },
  verwerfen: async () => { S.lauf = null; anhalten(); await sichern(); gehe('start'); },
  wert: (x, um) => { const s = S.lauf.saetze.find((q) => q.id === x); T.eintragen(S.lauf, x, (s.zustand === 'offen' ? s.vorschlag : s.wert) + um); sichern(); malen(); },
  stimmt: () => { T.letzteSaetze(S.lauf).filter((s) => s.zustand === 'offen').forEach((s) => T.eintragen(S.lauf, s.id, s.vorschlag)); if (S.blatt === 'eintrag') S.blatt = null; sichern(); malen(); },
  'alle-stimmen': () => { S.lauf.saetze.filter((s) => s.zustand === 'offen').forEach((s) => T.eintragen(S.lauf, s.id, s.vorschlag)); sichern(); malen(); },
  satz: (x) => { S.blatt = `satz|${x}`; malen(); },
  'satz-wert': async (x, um) => { const s = S.satz(x); await satzSetzen(s, (s.zustand === 'bestaetigt' ? s.wert : s.vorschlag ?? 0) + um); malen(); },
  'satz-stimmt': async (x) => { const s = S.satz(x); if (s.zustand !== 'bestaetigt') await satzSetzen(s, s.vorschlag ?? 0); S.blatt = null; malen(); },
  'z-runden': (x, um) => { T.rundenSetzen(S.lauf, S.lauf.runden + um); sichern(); malen(); },
  'z-zusatz': (x, um) => { S.lauf.zusatz = grenze(S.lauf.zusatz + um, 0, 999); sichern(); malen(); },
  speichern: async () => {
    const z = S.lauf, amrap = z.workout.art === 'amrap';
    const e = { id: z.id, workoutId: z.workoutId, workout: z.workout, zeit: z.begonnen ?? z.fertig, dauer: Math.round(T.gesamt(z, 0) / 1000), komplett: z.komplett, notiz: z.notiz, ...(amrap ? { runden: z.runden, zusatz: z.zusatz } : {}) };
    await schreibt;
    try { await DB.einheitSpeichern(e, z.saetze); } catch (f) { console.error(f); return melde('Speichern hat nicht geklappt. Deine Werte sind noch da. Versuch es noch einmal.'); }
    S.einheiten.push(e); S.saetze.push(...z.saetze); S.lauf = null; S.frisch = e.id; gehe('einheit', e.id);
  },
  tauschen: async (x) => {
    const [paar, wann] = x.split('|'), [i, u] = [+paar.split(':')[0], paar.split(':')[1]], z = S.lauf, jetzt = Date.now();
    const neu = { ...z.workout, uebungen: z.workout.uebungen.map((e, k) => (k === i ? R.getauscht(e, u) : e)) };
    T.tauschen(z, i, neu, R.plan(neu, S.ctx({ ...neu, id: z.workoutId })), jetzt);
    if (wann === 'immer') {
      const alt = S.workout(z.workoutId), eigen = { ...structuredClone(neu), eigen: true };
      if (alt?.eigen) { eigen.id = alt.id; eigen.name = alt.name; S.eigene = S.eigene.map((w) => (w.id === alt.id ? eigen : w)); }
      else { eigen.id = `eigen-${kennung()}`; eigen.name = `${alt?.name ?? neu.name} (eigen)`; delete eigen.gruppe; S.eigene.push(eigen); }
      await DB.workoutSpeichern(eigen);
    }
    S.blatt = null; sichern(); malen();
  },
  // Verlauf
  anpassen: async (x) => { const [id, u, um] = x.split('|'), e = S.einheiten.find((q) => q.id === id), m = (S.einst.anpassung[e.workoutId] ??= {}); m[u] = (m[u] ?? 0) + +um; S.erledigt.add(id + u); await einstSpeichern(); melde(`${uebung(u).name}: nächstes Mal ${+um > 0 ? 'eine mehr' : 'eine weniger'}.`); },
  'e-loeschen': async (id) => { await DB.einheitLoeschen(id, S.saetze.filter((s) => s.einheit === id)); S.einheiten = S.einheiten.filter((e) => e.id !== id); S.saetze = S.saetze.filter((s) => s.einheit !== id); S.einst.gesichertBei = Math.min(S.einst.gesichertBei, S.einheiten.length); await einstSpeichern(); gehe('verlauf'); },
  // Baukasten
  'w-neu': () => { S.bau = { id: `eigen-${kennung()}`, name: 'Mein Workout', art: 'max', eigen: true, runden: 3, pause: S.einst.wechselzeit, uebungen: [{ u: 'klimmzug' }, { u: 'goblet_stuhl' }, { u: 'liegestuetz' }] }; gehe('baukasten'); },
  'w-kopieren': (x) => { const w0 = S.workout(x), ctx = S.ctx(w0), w = structuredClone(R.anpassen(w0, ctx).workout); delete w.gruppe; if (w.art === 'max') w.pause = R.pauseVon(w, ctx); S.bau = { ...w, id: `eigen-${kennung()}`, name: `${w.name} (eigen)`, eigen: true }; gehe('baukasten'); },
  'w-bearbeiten': (x) => { S.bau = structuredClone(S.workout(x)); gehe('baukasten'); },
  'w-loeschen': async (x) => { await DB.workoutLoeschen(x); S.eigene = S.eigene.filter((w) => w.id !== x); S.gruppe = 'eigen'; gehe('workouts'); },
  'b-art': (x) => { const b = S.bau; b.art = x; if (x === 'amrap') b.minuten ??= 10; else if (x === 'leiter') b.stufen ??= 5; else b.runden ??= 3; if (x === 'zirkel') { b.arbeit = 40; b.pause = 20; } else if (x === 'tabata') { b.arbeit = 20; b.pause = 10; b.runden = 4; } else if (['max', 'saetze'].includes(x)) b.pause = S.einst.wechselzeit; else delete b.pause; vorgabenRichten(b); malen(); },
  'b-feld': (f, um) => { const [schritt, min, max] = { minuten: [1, 1, 60], stufen: [1, 1, 10], runden: [1, 1, 12], arbeit: [5, 10, 180], pause: [5, S.bau.art === 'max' || S.bau.art === 'saetze' ? 0 : 5, 180] }[f]; S.bau[f] = grenze((S.bau[f] ?? 30) + um * schritt, min, max); malen(); },
  'b-soll': (i, um) => { const e = S.bau.uebungen[i]; if (e.p) e.p = grenze(e.p + um * 5, 10, 100); else if (e.s) e.s = grenze(e.s + um * 5, 5, S.bau.art === 'emom' ? 55 : 300); else e.w = grenze(e.w + um, 1, 200); malen(); },
  'b-hoch': (i) => { const l = S.bau.uebungen; [l[+i - 1], l[i]] = [l[i], l[+i - 1]]; malen(); }, 'b-runter': (i) => { const l = S.bau.uebungen; [l[+i + 1], l[i]] = [l[i], l[+i + 1]]; malen(); },
  'b-weg': (i) => { S.bau.uebungen.splice(+i, 1); malen(); },
  'b-einmal': (i) => { const e = S.bau.uebungen[i]; if (e.einmal) delete e.einmal; else e.einmal = true; malen(); },
  'b-tauschen': (x) => { const [i, u] = x.split('|'); S.bau.uebungen[i] = R.getauscht(S.bau.uebungen[i], u); vorgabenRichten(S.bau); S.blatt = null; malen(); },
  'b-dazu': (x) => { S.bau.uebungen.push({ u: x.split('|')[1] }); vorgabenRichten(S.bau); S.blatt = null; malen(); },
  'b-speichern': async () => { const b = S.bau; b.name = b.name.trim() || 'Mein Workout'; await DB.workoutSpeichern(b); S.eigene = [...S.eigene.filter((w) => w.id !== b.id), b]; S.gruppe = 'eigen'; S.zurueckZu = 'workouts'; gehe('vorbereitung', b.id); },
  // Mehr
  schalter: (f) => { S.einst[f] = !S.einst[f]; if (f.startsWith('ton')) tonEinstellen(); malen(); return einstSpeichern(); },
  'e-zahl': (f, um) => { S.einst[f] = f === 'aufwaermen' ? grenze(S.einst[f] + um, 1, 15) : f === 'wechselzeit' ? grenze(S.einst[f] + um * 5, 0, 90) : grenze(S.einst[f] + um * 5, 10, 100); malen(); return einstSpeichern(); },
  startwert: (id, um) => { S.einst.startwerte[id] = { wert: grenze((S.einst.startwerte[id]?.wert ?? uebung(id).standard) + um, 0, 200), zeit: Date.now() }; malen(); return einstSpeichern(); },
  'ton-test': () => { Ton.spiele('ende'); if (S.einst.ansage) Ton.sprich('Der Ton funktioniert'); },
  frage: (id, um) => { S.fragen[id] = grenze(S.fragen[id] + um, 0, 200); malen(); }, 'frage-aus': (id) => { S.fragen[id] = null; malen(); }, 'frage-an': (id) => { S.fragen[id] = uebung(id).standard; malen(); },
  eingerichtet: async () => { for (const [k, v] of Object.entries(S.fragen)) if (v !== null) S.einst.startwerte[k] = { wert: v, zeit: Date.now() }; S.einst.eingerichtet = true; await einstSpeichern(); gehe('start'); },
  export: exportieren,
  'import-dazu': () => uebernehmen(F.zusammen({ einstellungen: S.einst, eigeneWorkouts: S.eigene, einheiten: S.einheiten, saetze: S.saetze }, S.import), 'Sicherung ergänzt.'),
  'import-ersetzen': () => uebernehmen({ ...S.import, einstellungen: { ...F.einstellungenSaeubern(S.import.einstellungen, STANDARD), eingerichtet: true } }, 'Sicherung geladen.'),
  update: () => { if (S.lauf && S.lauf.fertig === null) return; neuLaden = true; S.update.postMessage('jetzt-laden'); },
};
async function satzSetzen(s, wert) {
  if (S.lauf?.saetze.includes(s)) { T.eintragen(S.lauf, s.id, wert); await sichern(); return; }
  s.wert = grenze(Math.round(wert), 0, 999); s.zustand = 'bestaetigt'; await DB.satzAendern(s);
}
/** Beim Wechsel der Art brauchen Übungen eine Vorgabe oder gerade keine. */
function vorgabenRichten(b) {
  const braucht = ['emom', 'saetze', 'amrap', 'leiter'].includes(b.art);
  b.uebungen = b.uebungen.map((e, i) => {
    if (!braucht) return { u: e.u, ...(e.einmal ? { einmal: true } : {}) };
    if (e.p || e.w || e.s) return e;
    const u = uebung(e.u);
    if (b.art === 'leiter' && i === 0) return { ...e, p: 50 };
    return u.einheit === 'sek' ? { ...e, s: 30 } : ['klimmzug', 'chinup', 'liegestuetz', 'liegestuetz_eng', 'pike'].includes(e.u) ? { ...e, p: 50 } : { ...e, w: u.standard };
  });
}
const tonEinstellen = () => Ton.einstellen({ vorrang: S.einst.tonVorrang, weg: S.einst.tonErsatz ? 'datei' : 'auto' });

async function exportieren() {
  const einst = { ...S.einst, gesichertBei: S.einheiten.length, gesichertAm: Date.now() };
  const text = JSON.stringify(F.sicherung({ einstellungen: einst, eigeneWorkouts: S.eigene, einheiten: S.einheiten, saetze: S.saetze }));
  const name = `wechselsatz-${new Date().toISOString().slice(0, 10)}.json`, datei = new File([text], name, { type: 'application/json' });
  try {
    if (istIOS && navigator.canShare?.({ files: [datei] })) await navigator.share({ files: [datei] });
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(datei); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000); }
  } catch (e) { return melde(e.name === 'AbortError' ? 'Nicht gesichert.' : 'Die Sicherung hat nicht geklappt.'); }
  S.einst = einst; await einstSpeichern(); melde('Sicherung erstellt.');
}
async function uebernehmen(d, text) {
  try { await DB.ersetzen(d); } catch (e) { console.error(e); return melde('Das Laden hat nicht geklappt. Es wurde nichts geändert.'); }
  S.einst = d.einstellungen; S.eigene = d.eigeneWorkouts; S.einheiten = d.einheiten; S.saetze = d.saetze; S.blatt = null; S.import = null; tonEinstellen(); melde(text);
}

let halten = null, gehalten = false;
const druecke = (el) => auftrag[el.dataset.a]?.(el.dataset.x ?? '', el.dataset.um ? +el.dataset.um : undefined);
app.addEventListener('click', (e) => {
  const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
  Ton.freischalten();
  if (gehalten && el.dataset.um) { gehalten = false; return; }
  druecke(el);
});
// Gedrückt halten zählt schnell weiter.
app.addEventListener('pointerdown', (e) => {
  const el = e.target.closest('[data-um]'); gehalten = false; clearInterval(halten); if (!el) return;
  const { a, x, um } = el.dataset, ab = Date.now();
  halten = setInterval(() => { if (Date.now() - ab < 450) return; gehalten = true; auftrag[a](x ?? '', +um); }, 90);
});
for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, () => clearInterval(halten));
app.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches?.('g[data-a]')) druecke(e.target); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && S.blatt) auftrag['blatt-zu'](); });
app.addEventListener('input', (e) => {
  if (e.target.id === 'b-name') S.bau.name = e.target.value;
  if (e.target.id === 'notiz') { const id = e.target.dataset.id; if (id === 'lauf') { S.lauf.notiz = e.target.value; sichern(); } else { const x = S.einheiten.find((q) => q.id === id); x.notiz = e.target.value; DB.einheitAendern(x); } }
});
app.addEventListener('change', async (e) => {
  if (e.target.id === 'f-uebung') { S.fUebung = e.target.value; S.fPunkt = null; malen(); }
  if (e.target.id === 'import' && e.target.files[0]) {
    try { S.import = F.lesen(await e.target.files[0].text()); S.blatt = 'import'; malen(); } catch (f) { melde(f.message); }
  }
});

// ---------- Start ----------
let dienst = null, neuLaden = false;
async function offline() {
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (neuLaden) location.reload(); });
  try {
    dienst = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
    const da = () => { if (dienst.waiting && navigator.serviceWorker.controller) { S.update = dienst.waiting; if (S.seite !== 'training') malen(); } };
    da(); dienst.active?.postMessage('bilder-holen');
    dienst.addEventListener('updatefound', () => { const n = dienst.installing; n.addEventListener('statechange', () => { if (n.state === 'installed') da(); }); });
  } catch (e) { console.warn('Offline-Betrieb nicht verfügbar', e); }
}
try {
  await DB.oeffnen();
  const d = await DB.alles();
  S.einst = d.einstellungen ? { ...structuredClone(STANDARD), ...d.einstellungen } : structuredClone(STANDARD);
  S.eigene = d.eigeneWorkouts; S.einheiten = d.einheiten; S.saetze = d.saetze;
  if (d.lauf) { S.lauf = T.wiederherstellen(d.lauf, Date.now()); sichern(); }
  tonEinstellen(); navigator.storage?.persist?.().catch(() => {});
  malen(); offline();
} catch (e) {
  console.error(e);
  app.innerHTML = '<main class="seite"><h1>Das hat nicht geklappt</h1><p>Der Speicher lässt sich nicht öffnen. Schließ die App ganz und öffne sie neu. Im privaten Modus funktioniert sie nicht.</p></main>';
}
