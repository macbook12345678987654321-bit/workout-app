// Kleine Bausteine für alle Seiten.
import { uebung, QUELLEN, MUSTER } from './daten/uebungen.js';
import { film, muskelnVon, MUSKELN } from './grafiken.js';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const uhr = (sek) => { const s = Math.max(0, Math.round(sek)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
export const minuten = (sek) => `${Math.max(1, Math.round(sek / 60))} min`;
export const datum = (ms) => new Date(ms).toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
export const einheitWort = (id) => (uebung(id).einheit === 'sek' ? 's' : 'Wdh.');

const PFADE = {
  uebungen: 'M12 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4M5 11h14M12 11v5M12 16l-4 5M12 16l4 5', zeit: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 2', geraet: 'M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12', liste: 'M9 6h11M9 12h11M9 18h11M4 6h.5M4 12h.5M4 18h.5', runden: 'M20 12a8 8 0 1 1-3-6.200M20 3v4h-4',
  start: 'M4 11 12 4l8 7v9h-5v-6H9v6H4z', workouts: 'M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12', verlauf: 'M4 20V10M10 20V4M16 20v-8M21 20H3', mehr: 'M4 7h16M4 12h16M4 17h16',
  arbeit: 'M7 4v16l13-8z', wechsel: 'M4 9h14l-4-4M20 15H6l4 4', pause: 'M8 5v14M16 5v14', zurueck: 'M15 5l-7 7 7 7', weiter: 'M9 5l7 7-7 7', zu: 'M6 6l12 12M18 6 6 18',
  tausch: 'M7 4v14l-3-3M17 20V6l3 3', hilfe: 'M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2M12 18v.5', ueber: 'M5 5l8 7-8 7zM17 5v14', hoch: 'M12 19V5M6 11l6-6 6 6', runter: 'M12 5v14M6 13l6 6 6-6',
  rekord: 'M12 3l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 16.9 6.4 20l1.3-6.2L3 9.5l6.3-.7z', achtung: 'M12 4 2.5 20h19zM12 10v5M12 17.5v.5', ok: 'M5 13l4 4L19 7',
};
export const icon = (n) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${PFADE[n]}"/></svg>`;
export const knopf = (a, text, { x = '', k = '', i = '', label = '', aus = false } = {}) =>
  `<button type="button" class="k ${k}" data-a="${a}"${x !== '' ? ` data-x="${esc(x)}"` : ''}${label ? ` aria-label="${esc(label)}"` : ''}${aus ? ' disabled' : ''}>${i ? icon(i) : ''}${text ? `<span>${text}</span>` : ''}</button>`;
export const wahl = (a, optionen, jetzt, label) => `<div class="wahl" role="group" aria-label="${esc(label)}">${optionen.map(([w, t]) => `<button type="button" data-a="${a}" data-x="${esc(w)}" aria-pressed="${String(w) === String(jetzt)}">${esc(t)}</button>`).join('')}</div>`;
export const schalter = (feld, an, titel, text = '') => `<button type="button" class="schalter" role="switch" aria-checked="${an}" data-a="schalter" data-x="${feld}"><span class="s-text"><b>${titel}</b>${text ? `<small>${text}</small>` : ''}</span><span class="s-stand">${an ? 'An' : 'Aus'}</span><i></i></button>`;
export const zaehler = (a, x, wert, { label, einheit = '', klein = '' }) => `<div class="zaehler"><span class="z-name">${esc(label)}${klein ? `<small>${esc(klein)}</small>` : ''}</span>
  <button type="button" data-a="${a}" data-x="${esc(x)}" data-um="-1" aria-label="${esc(label)}: weniger">−</button><output>${wert}${einheit ? `<small>${einheit}</small>` : ''}</output><button type="button" data-a="${a}" data-x="${esc(x)}" data-um="1" aria-label="${esc(label)}: mehr">+</button></div>`;
export const hinweis = (text, art = 'info') => `<p class="hinweis ${art}">${icon(art === 'info' ? 'hilfe' : 'achtung')}<span>${text}</span></p>`;

export function technik(id) {
  const u = uebung(id), t = u.technik;
  if (!t) return '';
  const m = muskelnVon(id), namen = (l) => l.map((x) => MUSKELN[x]).join(', ');
  return `<div class="buehne">${film(id, u.name)}</div>${m.haupt.length ? `<p class="muskeln"><span><i class="punkt-haupt"></i><b>Vor allem:</b> ${namen(m.haupt)}</span>${m.hilfe.length ? `<span><i class="punkt-hilfe"></i><b>Hilft mit:</b> ${namen(m.hilfe)}</span>` : ''}</p>` : ''}<p>${esc(t.ablauf)}</p><dl class="technik"><dt>Häufiger Fehler</dt><dd>${esc(t.fehler)}</dd><dt>Leichter</dt><dd>${esc(t.leichter)}</dd><dt>Schwerer</dt><dd>${esc(t.schwerer)}</dd></dl>
  <p class="klein">Muster: ${esc(MUSTER[u.muster])}. Abgeglichen mit: ${t.quellen.map((q) => (QUELLEN[q][1] ? `<a href="${QUELLEN[q][1]}" target="_blank" rel="noopener">${esc(QUELLEN[q][0])}</a>` : esc(QUELLEN[q][0]))).join(', ')}.</p>`;
}
export const satzName = (s) => `${s.schluss ? 'Ende' : `R${s.runde}`}${s.seite ? (s.seite === 'links' ? ' links' : ' rechts') : ''}`;
/** Sätze als antippbare Kästchen, nach Übung sortiert. */
export function saetzeListe(saetze, rekorde = new Set()) {
  const namen = [...new Set(saetze.map((s) => s.uebung))];
  return namen.map((n) => `<section class="uebung-saetze"><h3>${esc(uebung(n).name)} <small>${uebung(n).einheit === 'sek' ? 'Sekunden' : 'Wiederholungen'}</small></h3><div class="chips">${saetze.filter((s) => s.uebung === n).sort((a, b) => a.runde - b.runde || (a.seite ?? '').localeCompare(b.seite ?? '')).map((s) => {
    const wort = { offen: 'offen', uebersprungen: 'ausgelassen', ohne: 'nicht gezählt' }[s.zustand];
    return `<button type="button" class="chip ${s.zustand}" data-a="satz" data-x="${esc(s.id)}"><small>${satzName(s)}</small><b>${wort ? (s.zustand === 'offen' ? '?' : '–') : s.wert}</b><small>${wort ?? (rekorde.has(s.id) ? `${icon('rekord')}Rekord` : s.vorgabe ? `Ziel ${s.vorgabe}` : '&nbsp;')}</small></button>`;
  }).join('')}</div></section>`).join('');
}
