// Timer-Kern für alle Arten. Kennt weder Oberfläche noch Uhr: Die Zeit (ms) kommt immer von außen.
// Der Zustand ist reines JSON und lässt sich jederzeit speichern.
import { uebung, KETTLEBELL_KG } from '../daten/uebungen.js';

const VERSPAETET = 3000; // Wurde ein Abschnitt so viel später erkannt, war die App weg: Satz bleibt offen.

export function neu({ workout, abschnitte, jetzt, id, workoutId = workout.id }) {
  return { v: 1, id, workoutId, workout, ab: abschnitte, i: 0, start: jetzt, pause: null, lebt: jetzt, begonnen: null, pausiert: 0,
    saetze: [], frueh: false, gezaehlt: null, runden: 0, zusatz: 0, fertig: null, komplett: false, notiz: '' };
}
export const jetziger = (z) => z.ab[z.i];
export const naechster = (z, ab = z.i + 1) => z.ab.slice(ab).find((a) => a.typ === 'arbeit' || a.typ === 'amrap') ?? null;
const zeit = (z, jetzt) => z.pause ?? jetzt;

export function anzeige(z, jetzt) {
  const a = jetziger(z);
  const verstrichen = Math.max(0, zeit(z, jetzt) - z.start);
  if (!a || a.dauer === null) return { hoch: true, sek: Math.floor(verstrichen / 1000), verstrichen };
  const rest = Math.max(0, a.dauer * 1000 - verstrichen);
  return { hoch: false, sek: Math.ceil(rest / 1000), verstrichen, rest };
}
export const gesamt = (z, jetzt) => (z.begonnen === null ? 0 : (z.fertig ?? zeit(z, jetzt)) - z.begonnen - z.pausiert);

/** Speichert einen Satz. Ein schon bestätigter Wert bleibt erhalten, wenn man zurückgeht. */
function ablegen(z, schluessel, daten) {
  const alt = z.saetze.find((s) => s.schluessel === schluessel);
  if (alt?.zustand === 'bestaetigt') { alt.zeit = daten.zeit; alt.dauer = daten.dauer; return; }
  const u = uebung(daten.uebung);
  const satz = { id: `${z.id}-${schluessel}`, einheit: z.id, schluessel, einheitWert: u.einheit, gewicht: u.kb ? KETTLEBELL_KG : 0, maximal: false, ...daten };
  if (alt) Object.assign(alt, satz); else z.saetze.push(satz);
}
const seitenVon = (x) => (x.seite === 'beide' ? ['links', 'rechts'] : [x.seite ?? null]);

function satzEnde(z, a, ende, { verpasst = false, uebersprungen = false } = {}) {
  const dauer = Math.max(0, Math.round((ende - z.start) / 1000));
  if (a.teile) {
    a.teile.forEach((t) => seitenVon(t).forEach((seite, k) => ablegen(z, `${z.i}.${t.i}.${k}`, { uebung: t.uebung, i: t.i, runde: a.runde, seite, zeit: ende, dauer,
      vorgabe: t.soll, vorschlag: t.soll, wert: uebersprungen ? null : t.soll, zustand: uebersprungen ? 'uebersprungen' : 'bestaetigt' })));
    return;
  }
  const art = z.workout.art;
  const hold = uebung(a.uebung).einheit === 'sek';
  seitenVon(a).forEach((seite, k) => {
    const s = { uebung: a.uebung, i: a.i, runde: a.runde, schluss: !!a.schluss, seite, zeit: ende, dauer, vorgabe: a.soll, maximal: !!a.maximal, vorschlag: a.vorschlag, wert: null, zustand: 'offen' };
    if (hold && art !== 'emom') s.vorschlag = Math.max(1, dauer);
    if (uebersprungen) s.zustand = 'uebersprungen';
    else if (art === 'tabata') s.zustand = 'ohne';
    else if ((art === 'emom' || art === 'saetze') && !verpasst) {
      s.vorschlag = hold && art === 'saetze' ? dauer : a.soll;
      s.wert = s.vorschlag; s.zustand = 'bestaetigt';
    }
    ablegen(z, `${z.i}.${a.i}.${k}`, s);
  });
}

function betreten(z, beginn) {
  z.i++; z.start = beginn; z.frueh = false; z.gezaehlt = null;
  const a = jetziger(z);
  if (!a) { z.fertig = beginn; z.komplett = true; return 'ende'; }
  if (z.begonnen === null && (a.typ === 'arbeit' || a.typ === 'amrap')) z.begonnen = beginn;
  if (a.typ === 'arbeit' && a.seite === 'rechts' && z.ab[z.i - 1]?.uebung === a.uebung && z.ab[z.i - 1].seite === 'links') return 'seite';
  return a.typ === 'arbeit' || a.typ === 'amrap' ? 'start' : 'pause';
}

/** Rechnet den Stand aus Zeitstempeln neu aus. Gibt die Signale zurück, die jetzt klingen sollen. */
export function tick(z, jetzt) {
  const signale = [];
  if (z.fertig !== null || z.pause !== null) return signale;
  z.lebt = jetzt;
  for (;;) {
    const a = jetziger(z);
    if (!a || a.dauer === null) break;
    const ende = z.start + a.dauer * 1000;
    if (jetzt < ende) break;
    if (a.typ === 'arbeit' && !z.frueh) satzEnde(z, a, ende, { verpasst: jetzt - ende > VERSPAETET });
    signale.push(betreten(z, ende)); // Der nächste Abschnitt beginnt exakt am Ende des letzten: keine Abweichung.
    if (z.fertig !== null) return signale.slice(-1);
  }
  const raus = signale.slice(-1);
  const a = jetziger(z);
  const { rest, verstrichen } = anzeige(z, jetzt);
  if (a.typ === 'arbeit' && a.soll && !z.frueh && uebung(a.uebung).einheit === 'sek' && verstrichen >= a.soll * 1000 && a.gemeldet !== z.start) {
    a.gemeldet = z.start; raus.push('ziel');
    if (z.workout.art === 'emom') { satzEnde(z, a, z.start + a.soll * 1000); z.frueh = true; }
  }
  if (a.dauer !== null && a.dauer >= 5) {
    const n = Math.ceil(rest / 1000);
    if (n >= 1 && n <= 3 && z.gezaehlt !== n) { z.gezaehlt = n; raus.push('zaehlen'); }
  }
  return raus;
}

/** Großer Knopf: Satz fertig, Seite wechseln, Stufe fertig, Runde fertig oder „Jetzt starten“. */
export function weiter(z, jetzt) {
  if (z.fertig !== null || z.pause !== null) return [];
  const a = jetziger(z);
  if (a.typ === 'amrap') {
    z.runden++;
    a.teile.forEach((t) => seitenVon(t).forEach((seite, k) => ablegen(z, `r${z.runden}.${t.i}.${k}`, { uebung: t.uebung, i: t.i, runde: z.runden, seite, zeit: jetzt, dauer: null,
      vorgabe: t.soll, vorschlag: t.soll, wert: t.soll, zustand: 'bestaetigt' })));
    return ['runde'];
  }
  if (a.typ === 'arbeit') {
    if (a.dauer !== null) { // Feste Zeit: früher fertig, der Rest ist Pause.
      if (!z.frueh) { satzEnde(z, a, jetzt); z.frueh = true; }
      return [];
    }
    satzEnde(z, a, jetzt);
  }
  return [betreten(z, jetzt)];
}

export function ueberspringen(z, jetzt) {
  if (z.fertig !== null) return [];
  const a = jetziger(z);
  if (a.typ === 'amrap') return [];
  const t = zeit(z, jetzt);
  if (a.typ === 'arbeit' && !z.frueh) satzEnde(z, a, t, { uebersprungen: true });
  if (a.typ === 'aufwaermen' && z.pause === null) { // Aufwärmen als Ganzes überspringen
    while (z.ab[z.i + 1]?.typ === 'aufwaermen') z.i++;
  }
  const s = betreten(z, t);
  if (z.pause !== null && z.fertig === null) z.start = z.pause;
  return [s];
}

/** Zurück: kurz nach Beginn zum vorigen Satz, sonst an den Anfang des jetzigen. Löscht keine Werte. */
export function zurueck(z, jetzt) {
  if (z.fertig !== null) return;
  const a = jetziger(z);
  const t = zeit(z, jetzt);
  if (a.typ === 'amrap') {
    if (z.runden > 0) { z.saetze = z.saetze.filter((s) => s.runde !== z.runden); z.runden--; }
    return;
  }
  let ziel = z.i;
  if (a.typ !== 'arbeit' || t - z.start < 3000) {
    for (let k = z.i - 1; k >= 0; k--) if (z.ab[k].typ === 'arbeit') { ziel = k; break; }
  }
  z.i = ziel; z.start = t; z.frueh = false; z.gezaehlt = null;
}

export function pausieren(z, jetzt) { if (z.pause === null && z.fertig === null) z.pause = jetzt; }
export function fortsetzen(z, jetzt) {
  if (z.pause === null) return;
  const d = jetzt - z.pause;
  z.start += d; if (z.begonnen !== null) z.pausiert += d;
  z.pause = null; z.lebt = jetzt;
}
export function verlaengern(z, sek = 15) { const a = jetziger(z); if (a?.typ === 'wechsel') { a.dauer += sek; z.gezaehlt = null; } }

export function beenden(z, jetzt) { if (z.fertig === null) { z.fertig = zeit(z, jetzt); z.pause = null; } }

/** Nach Absturz: pausiert am Anfang des letzten Abschnitts. Beim AMRAP bleibt die verstrichene Zeit erhalten. */
export function wiederherstellen(z, jetzt) {
  if (z.fertig !== null) return z;
  const bis = z.pause ?? z.lebt;
  const vorher = jetziger(z).typ === 'amrap' ? Math.max(0, bis - z.start) : 0;
  // Beim Neustart eines Abschnitts zählt seine abgebrochene Zeit nicht zur Gesamtdauer.
  if (z.begonnen !== null) z.pausiert += Math.max(0, jetzt - bis) + (jetziger(z).typ === 'amrap' ? 0 : Math.max(0, bis - z.start));
  z.start = jetzt - vorher; z.pause = jetzt; z.lebt = jetzt; z.frueh = false; z.gezaehlt = null;
  return z;
}

/** Tauscht eine Übung ab dem nächsten passenden Satz. `neuAb` ist der neu berechnete Plan ohne Vorlauf. */
export function tauschen(z, i, neuesWorkout, neuAb, jetzt) {
  const a = jetziger(z);
  z.workout = neuesWorkout;
  if (a.typ === 'amrap') { a.teile = neuAb[0].teile; return; }
  if (neuesWorkout.art === 'leiter') {
    const teile = neuAb[0].teile;
    for (let k = z.i; k < z.ab.length; k++) if (z.ab[k].teile) z.ab[k].teile = z.ab[k].teile.map((t) => (t.i === i ? { ...teile[i], soll: i === 0 ? t.soll : teile[i].soll } : t));
    return;
  }
  const k = z.ab.findIndex((s, n) => n >= z.i && s.typ === 'arbeit' && s.i === i);
  if (k < 0) return;
  const runde = z.ab[k].runde;
  const von = z.ab.slice(0, k + 1).findIndex((s) => s.typ === 'arbeit' && s.i === i && s.runde === runde);
  const neuVon = neuAb.findIndex((s) => s.typ === 'arbeit' && s.i === i && s.runde === runde);
  // Die erste Seite ist schon gemacht: Der Satz beginnt mit der neuen Übung noch einmal.
  if (von < z.i) z.saetze = z.saetze.filter((s) => !(s.i === i && s.runde === runde));
  z.ab = [...z.ab.slice(0, von), ...neuAb.slice(neuVon)];
  if (von <= z.i) { z.i = von; z.start = zeit(z, jetzt); z.frueh = false; z.gezaehlt = null; }
}

export function eintragen(z, id, wert) {
  const s = z.saetze.find((x) => x.id === id);
  if (s) { s.wert = Math.max(0, Math.min(999, Math.round(wert))); s.zustand = 'bestaetigt'; }
}
/** Letzter Satz dieser Übung vor dem jetzigen. Die andere Seite desselben Satzes zählt nicht. */
export const letzterSatz = (z, a) => z.saetze.filter((s) => s.uebung === a.uebung && !(s.i === a.i && s.runde === a.runde) && s.zustand !== 'uebersprungen').sort((a, b) => b.zeit - a.zeit)[0] ?? null;
/** Sätze der letzten Arbeitsphase (eine oder zwei Seiten). */
export function letzteSaetze(z) {
  const l = [...z.saetze].sort((a, b) => b.zeit - a.zeit)[0];
  return l ? z.saetze.filter((s) => s.i === l.i && s.runde === l.runde) : [];
}
/** AMRAP: Rundenzahl am Ende berichtigen. */
export function rundenSetzen(z, n) {
  const a = z.ab.find((x) => x.typ === 'amrap');
  if (!a || n < 0 || n > 200) return;
  while (z.runden > n) { z.saetze = z.saetze.filter((s) => s.runde !== z.runden); z.runden--; }
  while (z.runden < n) {
    z.runden++;
    a.teile.forEach((t) => seitenVon(t).forEach((seite, k) => ablegen(z, `r${z.runden}.${t.i}.${k}`, { uebung: t.uebung, i: t.i, runde: z.runden, seite, zeit: z.fertig, dauer: null, vorgabe: t.soll, vorschlag: t.soll, wert: t.soll, zustand: 'bestaetigt' })));
  }
}
