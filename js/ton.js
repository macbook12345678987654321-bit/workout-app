// Töne. Erster Weg: Web Audio. Ersatzweg: kleine Audiodateien, die hier berechnet werden.
// Grund: In installierten iPhone-Apps kann Web Audio nach der Rückkehr stumm bleiben, obwohl der Status „running“ ist (WebKit 291892).
const TOENE = { // [Frequenz, Beginn, Dauer]
  zaehlen: [[660, 0, 0.12]], start: [[990, 0, 0.45]], pause: [[520, 0, 0.18], [390, 0.2, 0.3]],
  seite: [[780, 0, 0.14], [780, 0.2, 0.14]], ziel: [[880, 0, 0.12], [1100, 0.15, 0.2]], runde: [[880, 0, 0.1]],
  ende: [[660, 0, 0.2], [830, 0.22, 0.2], [990, 0.44, 0.6]],
};
let ctx = null, veraltet = true, dateien = null, opt = { vorrang: false, weg: 'auto' };
export const protokoll = []; // für Tests: welche Töne kamen wann und auf welchem Weg

export function einstellen(o) {
  opt = o;
  try { if (navigator.audioSession) navigator.audioSession.type = o.vorrang ? 'playback' : 'ambient'; } catch { /* ältere Safari-Versionen */ }
}
function wav(noten) {
  const rate = 22050, n = Math.ceil(rate * (Math.max(...noten.map(([, b, d]) => b + d)) + 0.05));
  const b = new DataView(new ArrayBuffer(44 + n * 2));
  const t = (o, s) => [...s].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)));
  t(0, 'RIFF'); b.setUint32(4, 36 + n * 2, true); t(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true);
  b.setUint32(24, rate, true); b.setUint32(28, rate * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); t(36, 'data'); b.setUint32(40, n * 2, true);
  for (const [f, von, d] of noten) for (let i = 0; i < d * rate; i++) {
    const h = Math.min(1, i / 200, (d * rate - i) / 800);
    b.setInt16(44 + (Math.floor(von * rate) + i) * 2, Math.sin((2 * Math.PI * f * i) / rate) * h * 20000, true);
  }
  return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
}
/** Bei jedem Tippen aufrufen: Nur dann erlaubt das iPhone Töne. Nach der Rückkehr wird alles neu aufgebaut. */
export function freischalten() {
  if (!dateien) {
    dateien = Object.fromEntries(Object.entries(TOENE).map(([k, n]) => [k, new Audio(wav(n))]));
    for (const a of Object.values(dateien)) { a.muted = true; a.play().then(() => { a.pause(); a.currentTime = 0; a.muted = false; }).catch(() => { a.muted = false; }); }
  }
  if (!veraltet && ctx?.state === 'running') return;
  try { ctx?.close(); } catch { /* schon zu */ }
  const K = window.AudioContext ?? window.webkitAudioContext;
  if (!K) return;
  ctx = new K(); ctx.resume?.(); veraltet = false;
}
export const zurueckgekehrt = () => { veraltet = true; };
export function spiele(name) {
  const noten = TOENE[name]; if (!noten) return;
  const perDatei = opt.weg === 'datei' || veraltet || ctx?.state !== 'running';
  protokoll.push({ name, zeit: Date.now(), weg: perDatei ? 'datei' : 'web' }); if (protokoll.length > 500) protokoll.shift();
  if (perDatei) { const a = dateien?.[name]; if (a) { a.muted = false; a.currentTime = 0; a.play().catch(() => {}); } return; }
  const jetzt = ctx.currentTime + 0.01;
  for (const [f, von, d] of noten) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = f; o.connect(g).connect(ctx.destination);
    g.gain.setValueAtTime(0, jetzt + von); g.gain.linearRampToValueAtTime(0.6, jetzt + von + 0.01);
    g.gain.setValueAtTime(0.6, jetzt + von + d - 0.03); g.gain.linearRampToValueAtTime(0, jetzt + von + d);
    o.start(jetzt + von); o.stop(jetzt + von + d);
  }
}
export function sprich(text) {
  if (!('speechSynthesis' in window)) return;
  const s = new SpeechSynthesisUtterance(text); s.lang = 'de-DE'; speechSynthesis.cancel(); speechSynthesis.speak(s);
}
