// Suoni sintetizzati: nessun file da caricare.
let ctx = null, acceso = true;
export const suono = { attivo: () => acceso, accendi(v) { acceso = v; } };
const nota = (f, t = 0, d = 0.16, tipo = 'triangle', v = 0.12, f2 = 0) => {
  const o = ctx.createOscillator(), g = ctx.createGain(), a = ctx.currentTime + t; o.type = tipo; o.frequency.setValueAtTime(f, a); if (f2) o.frequency.exponentialRampToValueAtTime(f2, a + d);
  g.gain.setValueAtTime(0.0001, a); g.gain.exponentialRampToValueAtTime(v, a + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, a + d); o.connect(g).connect(ctx.destination); o.start(a); o.stop(a + d + 0.02);
};
const SUONI = {
  dado: () => { for (let i = 0; i < 7; i++) nota(260 + Math.random() * 260, i * 0.09, 0.05, 'square', 0.05); },
  auto: () => { nota(90, 0, 0.7, 'sawtooth', 0.05, 230); nota(230, 0.65, 0.5, 'sawtooth', 0.04, 80); },
  soldi: () => [988, 1319].forEach((f, i) => nota(f, i * 0.08, 0.25)),
  paga: () => [520, 390, 300].forEach((f, i) => nota(f, i * 0.1, 0.2)),
  costruisci: () => { for (let i = 0; i < 4; i++) nota(170 + i * 70, i * 0.14, 0.09, 'square', 0.07); [523, 659, 784].forEach((f, i) => nota(f, 0.65 + i * 0.07, 0.35)); },
  no: () => { nota(220, 0, 0.25, 'sawtooth', 0.06); nota(165, 0.22, 0.4, 'sawtooth', 0.06); },
  si: () => [659, 880].forEach((f, i) => nota(f, i * 0.1, 0.25)),
  notte: () => nota(1175, 0, 0.6, 'sine', 0.08),
  campanello: () => { nota(1568, 0, 0.5, 'sine', 0.12); nota(1568, 0.16, 0.7, 'sine', 0.1); },
  crollo: () => nota(200, 0, 0.8, 'sawtooth', 0.08, 40),
  festa: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => nota(f, i * 0.13, 0.4, 'triangle', 0.14)),
};
export function contesto() { ctx ||= new AudioContext(); if (ctx.state === 'suspended') ctx.resume(); return ctx; }
export function suona(nome) { if (!acceso) return; try { contesto(); SUONI[nome](); } catch { /* senza audio si gioca lo stesso */ } }
