// Der Bildschirm während des Workouts.
import { uebung } from './daten/uebungen.js';
import { ARTEN } from './daten/workouts.js';
import * as T from './kern/timer.js';
import { film, mini } from './grafiken.js';
import { esc, uhr, icon, knopf, einheitWort } from './teile.js';

const seiteWort = (s) => ({ links: 'links', rechts: 'rechts', beide: 'je Seite' })[s] ?? '';
export const mitVorgabe = (id, soll, seite) => {
  const u = uebung(id), s = seiteWort(seite);
  return `${soll ? `<b class="soll">${soll}${u.einheit === 'sek' ? ' s' : ''}</b> ` : ''}${esc(u.name)}${s ? ` <em>${s}</em>` : ''}`;
};
export const nameVon = (a) => (a?.teile ? a.teile.map((t) => `${t.soll} ${uebung(t.uebung).name}`).join(', ') : a ? `${a.soll ? `${a.soll}${uebung(a.uebung).einheit === 'sek' ? ' s' : ''} ` : ''}${uebung(a.uebung).name}${a.seite ? ` ${seiteWort(a.seite)}` : ''}` : '');

/** Eintragen des letzten Satzes: − Wert + je Seite, dazu „Stimmt“. */
export function eintragBlock(z) {
  const l = T.letzteSaetze(z).filter((s) => s.zustand === 'offen' || s.zustand === 'bestaetigt');
  if (!l.length) return '';
  const offen = l.some((s) => s.zustand === 'offen');
  return `<div class="eintrag ${offen ? 'ist-offen' : ''}">${l[0].seite ? `<p class="e-titel">${esc(uebung(l[0].uebung).name)}</p>` : ''}${l.map((s) => `<div class="e-zeile"><span class="e-name">${s.seite ? { links: 'Links', rechts: 'Rechts' }[s.seite] : esc(uebung(s.uebung).name)}<small>${s.zustand === 'offen' ? 'Vorschlag' : `${icon('ok')}gespeichert`}</small></span>
    <button type="button" data-a="wert" data-x="${esc(s.id)}" data-um="-1" aria-label="weniger">−</button><output class="${s.zustand}">${s.zustand === 'offen' ? s.vorschlag : s.wert}<small>${einheitWort(s.uebung)}</small></output><button type="button" data-a="wert" data-x="${esc(s.id)}" data-um="1" aria-label="mehr">+</button></div>`).join('')}
    ${offen ? knopf('stimmt', 'Stimmt', { k: 'hell', i: 'ok' }) : ''}</div>`;
}

export function phase(z) {
  const a = T.jetziger(z);
  if (a.typ === 'wechsel') return ['wechsel', z.workout.art === 'tabata' ? 'Pause' : 'Wechsel', 'wechsel'];
  if (a.typ === 'bereit') return ['wechsel', 'Bereit machen', 'wechsel'];
  if (a.typ === 'aufwaermen') return ['warm', 'Aufwärmen', 'wechsel'];
  if (z.frueh) return ['pause', 'Pause', 'pause'];
  return ['arbeit', 'Arbeit', 'arbeit'];
}

export function trainingSeite(z, jetzt, S, info) {
  const a = T.jetziger(z), [klasse, wort, ic] = phase(z), art = z.workout.art;
  const naechste = T.naechster(z);
  const nachher = klasse !== 'arbeit' && a.typ !== 'arbeit';
  const gezeigt = nachher ? naechste : a;
  const letzteRunde = art === 'leiter' ? z.ab.filter((x) => x.typ === 'arbeit').length : z.workout.runden;
  const runde = art === 'amrap' ? `Runde ${z.runden + 1}` : art === 'leiter' ? `Stufe ${gezeigt?.runde ?? 1} von ${letzteRunde}` : art === 'saetze' ? `Satz ${gezeigt?.runde ?? 1} von ${letzteRunde}` : `Runde ${gezeigt?.runde ?? letzteRunde} von ${letzteRunde}`;
  const rundeText = gezeigt?.schluss ? 'Abschluss' : runde;
  const maximal = gezeigt?.maximal;
  const swing = maximal && uebung(gezeigt.uebung).grenze;

  let mitte = `<div class="t-phase">${icon(ic)}<span>${wort}</span></div>`;
  if (a.typ === 'aufwaermen') mitte += `<h1 class="t-name">${esc(a.name)}</h1><div class="t-zeit" id="zeit"></div>${S.einst.technik && a.bild ? `<div class="t-bild">${film(a.bild, a.name)}</div>` : ''}<p class="t-info">${esc(a.text)}</p>`;
  else if (gezeigt?.teile) mitte += `<div class="t-zeit" id="zeit"></div>${art === 'leiter' ? `<p class="t-info">Durchgang ${gezeigt.durchgang}, ${gezeigt.stufe} ${gezeigt.stufe === 1 ? 'Wiederholung' : 'Wiederholungen'}</p>` : ''}<ol class="t-teile">${gezeigt.teile.map((t) => `<li>${mitVorgabe(t.uebung, t.soll, t.seite)}</li>`).join('')}</ol>${S.einst.technik ? `<button type="button" class="t-minis" data-a="blatt" data-x="technik" aria-label="Technik ansehen">${[...new Set(gezeigt.teile.map((t) => t.uebung))].slice(0, 4).map(mini).join('')}</button>` : ''}`;
  else if (!gezeigt) mitte += '<h1 class="t-name">Gleich geschafft</h1><div class="t-zeit" id="zeit"></div>';
  else mitte += `<h1 class="t-name">${nachher ? '<small>Gleich</small>' : ''}${mitVorgabe(gezeigt.uebung, gezeigt.soll, gezeigt.seite)}</h1><div class="t-zeit" id="zeit"></div>${S.einst.technik ? `<button type="button" class="t-bild" data-a="blatt" data-x="technik" aria-label="Technik ansehen">${film(gezeigt.uebung, uebung(gezeigt.uebung).name)}</button>` : ''}`;

  if (gezeigt?.uebung && a.typ !== 'aufwaermen' && (a.typ !== 'wechsel' || art === 'tabata')) {
    const letzter = info.letzter(gezeigt), best = info.best(gezeigt.uebung);
    if (maximal) mitte += `<p class="t-info">${letzter !== undefined ? `Letztes Mal <b>${letzter}</b> · ` : ''}Bestwert <b>${best ?? '–'}</b></p>`;
    if (maximal && a.typ === 'arbeit') mitte += `<p class="t-warn">${swing ? `Höchstens ${S.einst.grenze}. Hör auf, sobald der Schwung nachlässt.` : 'Hör auf, wenn du die nächste Wiederholung nicht mehr sauber schaffst.'}</p>`;
  }
  if (a.typ === 'arbeit' && a.uebung) {
    const v = T.letzterSatz(z, a);
    mitte += `<p class="t-seit" id="seit" data-zeit="${v && !z.frueh ? v.zeit : ''}"></p>`;
  }
  const eintragen = art !== 'amrap' && art !== 'tabata' && art !== 'leiter';
  if (eintragen && (a.typ === 'wechsel' || z.frueh)) mitte += eintragBlock(z);
  else if (eintragen && a.typ === 'arbeit') {
    const l = T.letzteSaetze(z).filter((s) => s.i !== a.i || s.runde !== a.runde), offen = l.some((s) => s.zustand === 'offen');
    if (l.length && (offen || art === 'emom' || art === 'saetze')) mitte += `<button type="button" class="t-chip" data-a="blatt" data-x="eintrag">${offen ? icon('achtung') + 'Offen' : icon('ok') + 'Gespeichert'}: ${esc(uebung(l[0].uebung).name)} ${offen ? '' : l.map((s) => s.wert ?? '–').join(' / ')} <u>${offen ? 'eintragen' : 'ändern'}</u></button>`;
  }
  const danach = nachher ? null : naechste;
  const danachText = art === 'amrap' ? '' : danach ? `Danach: <b>${esc(nameVon(danach))}</b>` : nachher ? '' : 'Danach: <b>Geschafft</b>';

  let gross;
  if (a.typ === 'aufwaermen') gross = knopf('ueberspringen', 'Aufwärmen überspringen', { k: 'gross' });
  else if (a.typ === 'wechsel' || a.typ === 'bereit') gross = knopf('weiter', gezeigt ? 'Jetzt starten' : 'Fertig', { k: 'gross' });
  else if (a.typ === 'amrap') gross = knopf('weiter', `Runde fertig<small>${z.runden} geschafft</small>`, { k: 'gross' });
  else if (art === 'leiter') gross = knopf('weiter', 'Stufe fertig', { k: 'gross' });
  else if (z.frueh) gross = '<p class="gross ruhe">Geht von selbst weiter</p>';
  else {
    const folge = z.ab[z.i + 1];
    gross = knopf('weiter', a.dauer === null && a.seite === 'links' && folge?.uebung === a.uebung && folge.seite === 'rechts' ? 'Seite wechseln' : 'Fertig', { k: 'gross' });
  }
  const tauschId = gezeigt?.uebung ?? null;
  return `<main class="training ph-${klasse}" data-art="${art}">
    <header class="t-kopf">${knopf('blatt', '', { x: 'beenden', i: 'zu', label: 'Workout beenden', k: 'rund' })}<div><b>${esc(z.workout.name)}</b><span>${a.typ === 'aufwaermen' ? `Übung ${z.i + 1} von ${z.ab.filter((x) => x.typ === 'aufwaermen').length}` : rundeText} · <span id="gesamt"></span></span></div>${knopf('pause', '', { i: 'pause', label: 'Pause', k: 'rund' })}</header>
    <div class="t-mitte">${mitte}</div>
    <footer class="t-fuss"><p class="t-danach">${danachText}</p>
      ${a.typ === 'aufwaermen' ? '' : `<div class="t-reihe">${knopf('zurueck', art === 'amrap' ? 'Runde zurück' : 'Zurück', { i: 'zurueck', aus: a.typ === 'bereit' })}
      ${a.typ === 'wechsel' && art !== 'tabata' ? knopf('plus15', '+15 s') : art !== 'amrap' ? knopf('ueberspringen', 'Auslassen', { i: 'ueber', aus: a.typ === 'wechsel' || a.typ === 'bereit' }) : ''}
      ${gezeigt ? knopf('blatt', 'Tauschen', { x: 'tausch', i: 'tausch' }) : ''}
      ${S.einst.technik && (tauschId || gezeigt?.teile) ? knopf('blatt', 'Technik', { x: 'technik', i: 'hilfe' }) : ''}</div>`}
      ${gross}</footer></main>`;
}

/** Nur die Zahlen, zehnmal pro Sekunde. */
export function zahlen(z, jetzt, wurzel) {
  const setze = (id, t) => { const e = wurzel.querySelector(id); if (e && e.textContent !== t) e.textContent = t; };
  setze('#zeit', uhr(T.anzeige(z, jetzt).sek)); setze('#gesamt', uhr(Math.floor(T.gesamt(z, jetzt) / 1000)));
  const s = wurzel.querySelector('#seit');
  if (s?.dataset.zeit) setze('#seit', `Seit dem letzten Satz dieser Übung: ${uhr(((z.pause ?? jetzt) - s.dataset.zeit) / 1000)} min`);
}
export const artName = (w) => ARTEN[w.art].name;
