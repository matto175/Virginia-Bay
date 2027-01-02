// Music and sounds, all synthesised: a slow sea of chords with a few harp notes, never the same twice
let C = null, out, rev, on = (() => { try { return localStorage.mareMusica !== 'no'; } catch { return true; } })(), timer = 0, mood = 0; const H = { virginia: [[0, 4, 7, 11], [9, 12, 16, 19], [5, 9, 12, 16], [7, 11, 14, 17]], tancredi: [[0, 3, 7, 10], [8, 12, 15, 19], [5, 8, 12, 15], [7, 10, 14, 17]] };
const hz = (n, b = 220) => b * 2 ** (n / 12);
export const acceso = () => on;
export function avvia(chi) {
  if (C) { C.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; C = new A(); out = C.createGain(); out.gain.value = on ? 0.5 : 0; out.connect(C.destination);
  rev = C.createConvolver(); const n = C.sampleRate * 2.6, b = C.createBuffer(2, n, C.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2.6; } rev.buffer = b; const rg = C.createGain(); rg.gain.value = 0.55; rev.connect(rg).connect(out);
  const s = C.createBufferSource(), nb = C.createBuffer(1, C.sampleRate * 4, C.sampleRate), d = nb.getChannelData(0); let v = 0; for (let i = 0; i < d.length; i++) { v += (Math.random() * 2 - 1) * 0.02; v *= 0.995; d[i] = v; } s.buffer = nb; s.loop = true; const g = C.createGain(); g.gain.value = 0.35; const f = C.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 320; s.connect(f).connect(g).connect(out); s.start();
  let k = 0, next = C.currentTime + 0.2; const L = H[chi] || H.virginia, base = chi === 'tancredi' ? 146.8 : 174.6; const step = () => { while (next < C.currentTime + 1.5) { const ch = L[Math.floor(k / 8) % 4]; if (k % 8 === 0) ch.forEach((n, i) => pad(hz(n, base / 2), next + i * 0.05, 5.2, 0.035)); if (Math.random() < (mood ? 0.85 : 0.5)) nota(ch[Math.floor(Math.random() * 4)] + (Math.random() < 0.4 ? 12 : 0), next, mood ? 0.07 : 0.045, base * 2, 1.8); if (mood && k % 4 === 0) colpo(next); k++; next += mood ? 0.36 : 0.6; } }; step(); timer = setInterval(step, 400);
  document.addEventListener('visibilitychange', () => { if (document.hidden) C.suspend(); else C.resume(); });
}
export const tensione = (v) => { mood = v ? 1 : 0; };
export function muta() { on = !on; try { localStorage.mareMusica = on ? 'si' : 'no'; } catch {} if (C) out.gain.setTargetAtTime(on ? 0.5 : 0, C.currentTime, 0.1); return on; }
function voce(type, f, t, a, d, v, to) { const o = C.createOscillator(), g = C.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(out); g.connect(rev); o.start(t); o.stop(t + d + 0.05); }
const pad = (f, t, d, v) => { voce('sine', f, t, 1.6, d, v); voce('triangle', f * 1.004, t, 1.8, d, v * 0.5); };
const colpo = (t) => voce('sine', 90, t, 0.01, 0.35, 0.16, 45);
export const nota = (n, t, v = 0.12, b = 440, d = 1.4) => { if (!C) return; t ??= C.currentTime; voce('sine', hz(n, b), t, 0.008, d, v); voce('sine', hz(n, b) * 2, t, 0.005, d * 0.5, v * 0.3); };
export const arpa = (l, gap = 0.09, v = 0.1) => { if (C) l.forEach((n, i) => nota(n, C.currentTime + i * gap, v)); };
export const bolla = () => { if (C) { const t = C.currentTime; voce('sine', 300, t, 0.01, 0.16, 0.14, 900); voce('sine', 500, t + 0.06, 0.01, 0.14, 0.08, 1400); } };
export const pop = () => { if (C) { const t = C.currentTime; voce('sine', 900, t, 0.004, 0.12, 0.18, 200); } };
export const tonfo = () => { if (C) voce('triangle', 160, C.currentTime, 0.01, 0.4, 0.25, 50); };
export function leggi(s) { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(s); u.lang = 'it-IT'; u.rate = 0.92; u.pitch = 1.1; const v = speechSynthesis.getVoices().find((q) => q.lang.startsWith('it')); if (v) u.voice = v; speechSynthesis.speak(u); return true; } catch { return false; } }
export const zitto = () => { try { speechSynthesis.cancel(); } catch {} };
