// Le musiche: una per ogni luogo e una per il menu, suonate dal browser senza file da caricare.
// Popolari o di autori antichi, quindi libere: Parigi "Sur le pont d'Avignon", Lapponia "Tempus adest floridum", Cina "Mo Li Hua",
// Rovaniemi "Jingle Bells" (J. Pierpont, 1857), Giappone "Sakura", Londra "London Bridge". Le altre sono scritte per questo gioco.
// Nota: nome, ottava, punto, durata in ottavi. "-" è una pausa, "|" divide le battute. Un accordo per battuta; "5" = solo fondamentale e quinta.
import { contesto } from './suoni.js';

const VOLUME = 0.5, ALMENO = 25; // secondi che una musica dura prima di cambiare luogo
export const BRANI = {
  isola: { bpm: 112, m: 8, voce: 'flauto', base: 'bossa', forma: 'AABA', a: 'C Am Dm G C Em G C', b: 'F F C C Dm Dm G G',
    A: 'E5.3 G5.1 A5.2 G5.2 | E5.3 D5.1 C5.4 | D5.3 E5.1 F5.2 A5.2 | G5.6 -.2 | E5.3 G5.1 A5.2 C6.2 | B5.3 A5.1 G5.4 | F5.2 E5.2 D5.2 B4.2 | C5.6 -.2',
    B: 'A5.3 G5.1 F5.2 A5.2 | C6.4 A5.4 | G5.3 F5.1 E5.2 G5.2 | C6.4 G5.4 | F5.3 E5.1 D5.2 F5.2 | A5.4 F5.4 | G5.2 A5.2 B5.2 D6.2 | G5.6 -.2' },
  parigi: { bpm: 92, m: 4, voce: 'fisarmonica', base: 'passo', forma: 'AABA', a: 'F C F C F C F C', b: 'F C C F F C C F',
    A: 'F5.1 F5.1 F5.2 | G5.1 G5.1 G5.2 | A5.1 Bb5.1 C6.1 F5.1 | E5.1 F5.1 G5.1 C5.1 | F5.1 F5.1 F5.2 | G5.1 G5.1 G5.2 | A5.1 Bb5.1 C6.1 F5.1 | G5.1 E5.1 F5.2',
    B: 'A5.1 A5.1 C6.2 | Bb5.1 A5.1 G5.2 | G5.1 G5.1 Bb5.2 | A5.1 G5.1 F5.2 | A5.1 A5.1 C6.2 | Bb5.1 A5.1 G5.2 | C5.1 D5.1 E5.1 G5.1 | F5.4' },
  lapponia: { bpm: 100, m: 8, voce: 'campana', base: 'arpa', forma: 'AAB', a: 'G G D G', b: 'G G D G D G G C G',
    A: 'G5.2 G5.2 G5.2 A5.2 | G5.2 G5.2 D5.4 | E5.2 D5.2 E5.2 F#5.2 | G5.4 G5.4',
    B: 'D6.2 C6.2 B5.2 A5.2 | B5.2 A5.2 G5.4 | E5.2 D5.2 E5.2 F#5.2 | G5.4 G5.4 | D5.2 D5.2 E5.2 F#5.2 | G5.2 G5.2 A5.4 | D6.2 C6.2 B5.2 A5.2 | G5.4 C6.4 | G5.8' },
  maldive: { bpm: 104, m: 8, voce: 'marimba', base: 'bossa', forma: 'AABA', a: 'C C Dm G C Am G C', b: 'F C G C F C G C',
    A: 'G5.2 -.1 E5.1 G5.2 A5.2 | G5.1 E5.1 D5.2 C5.4 | D5.2 -.1 E5.1 F5.2 D5.2 | G5.6 -.2 | G5.2 -.1 E5.1 G5.2 C6.2 | A5.1 G5.1 E5.2 A5.4 | G5.1 F5.1 E5.1 D5.1 E5.2 D5.2 | C5.6 -.2',
    B: 'C6.1 C6.1 A5.2 F5.2 A5.2 | G5.1 A5.1 G5.2 E5.4 | F5.1 F5.1 D5.2 B4.2 D5.2 | E5.6 -.2 | C6.1 C6.1 A5.2 F5.2 A5.2 | G5.1 A5.1 C6.2 E6.4 | D6.1 C6.1 B5.2 A5.2 B5.2 | C6.6 -.2' },
  cina: { bpm: 76, m: 8, voce: 'corda', base: 'arpa', forma: 'AB', a: 'Am G Am G C Am C C', b: 'G C G C Am G5',
    A: 'E5.2 E5.1 G5.1 A5.1 C6.1 C6.1 A5.1 | G5.2 G5.1 A5.1 G5.4 | E5.2 E5.1 G5.1 A5.1 C6.1 C6.1 A5.1 | G5.2 G5.1 A5.1 G5.4 | G5.2 G5.2 G5.2 E5.1 G5.1 | A5.2 A5.2 G5.4 | E5.2 D5.1 E5.1 G5.2 E5.1 D5.1 | C5.2 C5.1 D5.1 C5.4',
    B: 'E5.1 D5.1 C5.1 E5.1 D5.3 E5.1 | G5.2 A5.1 C6.1 G5.4 | D5.2 E5.1 G5.1 D5.1 E5.1 C5.1 A4.1 | G4.4 A4.2 C5.2 | D5.3 E5.1 C5.1 D5.1 C5.1 A4.1 | G4.8' },
  egitto: { bpm: 96, m: 8, voce: 'flauto', base: 'tamburo', forma: 'AAB', a: 'D5 D5 D5 D5 D5 G5 D5 D5', b: 'D5 D5 G5 D5 D5 D5 D5 D5',
    A: 'D5.2 Eb5.1 F#5.1 G5.2 F#5.2 | A5.3 G5.1 F#5.2 Eb5.2 | F#5.1 G5.1 F#5.1 Eb5.1 D5.2 Eb5.2 | D5.6 -.2 | A5.2 Bb5.1 A5.1 G5.2 F#5.2 | G5.3 A5.1 Bb5.2 A5.2 | G5.1 F#5.1 Eb5.1 F#5.1 Eb5.2 D5.2 | D5.6 -.2',
    B: 'D6.2 C6.1 Bb5.1 A5.4 | Bb5.1 A5.1 G5.1 Bb5.1 A5.4 | C6.2 Bb5.1 A5.1 G5.4 | A5.1 G5.1 F#5.1 Eb5.1 F#5.4 | D6.2 C6.1 Bb5.1 A5.4 | Bb5.1 A5.1 G5.1 Bb5.1 A5.4 | G5.1 F#5.1 Eb5.2 F#5.2 Eb5.2 | D5.6 -.2' },
  sicilia: { bpm: 168, m: 6, voce: 'mandolino', base: 'passo', forma: 'AABB', a: 'Am Am E Am Am Dm E Am', b: 'C C G G Am Dm E Am',
    A: 'E5.1 F5.1 E5.1 A5.2 E5.1 | C5.1 D5.1 E5.1 A4.3 | B4.1 C5.1 D5.1 G#4.2 B4.1 | A4.3 E5.3 | E5.1 F5.1 E5.1 A5.2 C6.1 | B5.1 A5.1 G5.1 F5.3 | E5.1 D5.1 C5.1 B4.1 C5.1 G#4.1 | A4.6',
    B: 'G5.1 G5.1 G5.1 C6.2 G5.1 | E5.1 F5.1 G5.1 E5.3 | F5.1 F5.1 F5.1 B5.2 F5.1 | D5.1 E5.1 F5.1 D5.3 | E5.1 E5.1 E5.1 A5.2 E5.1 | D5.1 E5.1 F5.1 A5.3 | G#5.1 A5.1 B5.1 E5.1 F5.1 D5.1 | C5.2 B4.1 A4.3' },
  massa: { bpm: 116, m: 6, voce: 'flauto', base: 'arpa', forma: 'AABA', a: 'G G C D G C D G', b: 'G Am D G Em D D G',
    A: 'D5.2 G5.1 B5.2 A5.1 | G5.3 D5.3 | E5.2 G5.1 C6.2 B5.1 | A5.6 | B5.2 A5.1 G5.2 F#5.1 | E5.3 C6.3 | B5.2 G5.1 A5.2 F#5.1 | G5.6',
    B: 'D6.2 B5.1 D6.2 B5.1 | C6.3 A5.3 | C6.2 A5.1 C6.2 A5.1 | B5.3 G5.3 | E5.2 F#5.1 G5.2 E5.1 | A5.3 D5.3 | C6.2 B5.1 A5.2 F#5.1 | G5.6' },
  venezia: { bpm: 88, m: 6, voce: 'mandolino', base: 'arpa', forma: 'AABA', a: 'D D Em A D Bm A D', b: 'G D G D G D A D',
    A: 'F#5.3 A5.2 G5.1 | F#5.3 D5.3 | E5.3 G5.2 F#5.1 | E5.6 | F#5.3 A5.2 D6.1 | C#6.3 B5.3 | A5.2 G5.1 F#5.2 E5.1 | D5.6',
    B: 'B5.3 D6.2 B5.1 | A5.3 F#5.3 | G5.3 B5.2 G5.1 | F#5.6 | B5.3 D6.2 B5.1 | A5.3 F#5.2 D5.1 | E5.2 F#5.1 G5.2 C#5.1 | D5.6' },
  genova: { bpm: 144, m: 6, voce: 'fisarmonica', base: 'passo', forma: 'AABA', a: 'F C F F F Gm C F', b: 'Bb F C F Bb F C F',
    A: 'F5.2 A5.1 C6.2 A5.1 | Bb5.2 G5.1 C6.3 | A5.2 F5.1 G5.2 E5.1 | F5.3 C5.3 | F5.2 A5.1 C6.2 A5.1 | D6.2 Bb5.1 G5.3 | C6.2 Bb5.1 G5.2 E5.1 | F5.6',
    B: 'D6.2 D6.1 Bb5.2 D6.1 | C6.3 A5.3 | Bb5.2 Bb5.1 G5.2 Bb5.1 | A5.3 F5.3 | D6.2 D6.1 Bb5.2 D6.1 | C6.2 A5.1 F5.3 | E5.2 G5.1 Bb5.2 E5.1 | F5.6' },
  rovaniemi: { bpm: 176, m: 8, voce: 'campana', base: 'sonagli', forma: 'AB', a: 'G G G G C G Am D G G G G C G D G', b: 'G G G C C D D G G G G C C D D G',
    A: 'B5.2 B5.2 B5.4 | B5.2 B5.2 B5.4 | B5.2 D6.2 G5.3 A5.1 | B5.8 | C6.2 C6.2 C6.3 C6.1 | C6.2 B5.2 B5.2 B5.1 B5.1 | B5.2 A5.2 A5.2 B5.2 | A5.4 D6.4 | B5.2 B5.2 B5.4 | B5.2 B5.2 B5.4 | B5.2 D6.2 G5.3 A5.1 | B5.8 | C6.2 C6.2 C6.3 C6.1 | C6.2 B5.2 B5.2 B5.1 B5.1 | D6.2 D6.2 C6.2 A5.2 | G5.8',
    B: 'D5.2 B5.2 A5.2 G5.2 | D5.6 D5.1 D5.1 | D5.2 B5.2 A5.2 G5.2 | E5.8 | E5.2 C6.2 B5.2 A5.2 | F#5.8 | D6.2 D6.2 C6.2 A5.2 | B5.8 | D5.2 B5.2 A5.2 G5.2 | D5.8 | D5.2 B5.2 A5.2 G5.2 | E5.6 E5.2 | E5.2 C6.2 B5.2 A5.2 | D6.2 D6.2 D6.2 D6.2 | E6.2 D6.2 C6.2 A5.2 | G5.4 D6.4' },
  grecia: { bpm: 120, m: 8, voce: 'mandolino', base: 'passo', forma: 'AABA', a: 'Dm A A Dm Dm Gm A Dm', b: 'Dm Bb Gm A Dm Bb A Dm',
    A: 'A5.2 F5.2 D5.2 F5.2 | E5.3 F5.1 E5.4 | G5.2 E5.2 C#5.2 E5.2 | D5.3 E5.1 D5.4 | A5.2 Bb5.1 A5.1 G5.2 F5.2 | G5.3 A5.1 G5.4 | F5.1 E5.1 D5.1 F5.1 E5.2 C#5.2 | D5.6 -.2',
    B: 'D6.2 C6.1 Bb5.1 A5.4 | Bb5.2 A5.1 G5.1 F5.4 | G5.1 A5.1 Bb5.2 A5.2 G5.2 | A5.8 | D6.2 C6.1 Bb5.1 A5.4 | Bb5.2 A5.1 G5.1 F5.4 | E5.1 F5.1 G5.2 E5.2 C#5.2 | D5.6 -.2' },
  giappone: { bpm: 72, m: 8, voce: 'corda', base: 'rada', forma: 'A', a: 'A5 A5 A5 F5 A5 E5 A5 F5 A5 E5 A5 A5 F5 E5',
    A: 'A5.2 A5.2 B5.4 | A5.2 A5.2 B5.4 | A5.2 B5.2 C6.2 B5.2 | A5.2 B5.1 A5.1 F5.4 | E5.2 C5.2 E5.2 F5.2 | E5.2 E5.1 C5.1 B4.4 | A5.2 B5.2 C6.2 B5.2 | A5.2 B5.1 A5.1 F5.4 | E5.2 C5.2 E5.2 F5.2 | E5.2 E5.1 C5.1 B4.4 | A5.2 A5.2 B5.4 | A5.2 A5.2 B5.4 | E5.2 F5.2 B5.1 A5.1 F5.2 | E5.8' },
  marrakech: { bpm: 126, m: 6, voce: 'corda', base: 'tamburo', forma: 'AAB', a: 'A5 A5 D5 A5 A5 D5 A5 A5', b: 'A5 D5 A5 A5 A5 A5 A5 A5',
    A: 'E5.2 F5.1 E5.2 D5.1 | C#5.2 D5.1 C#5.1 Bb4.1 A4.1 | D5.2 E5.1 F5.2 E5.1 | E5.6 | G5.2 F5.1 E5.2 D5.1 | F5.2 E5.1 D5.2 C#5.1 | D5.1 C#5.1 Bb4.1 C#5.2 Bb4.1 | A4.6',
    B: 'A5.3 G5.1 F5.1 E5.1 | F5.2 E5.1 D5.3 | G5.2 F5.1 E5.1 D5.1 C#5.1 | D5.2 F5.1 E5.3 | A5.3 G5.1 F5.1 E5.1 | F5.1 G5.1 F5.1 E5.3 | D5.2 C#5.1 Bb4.2 C#5.1 | A4.6' },
  fiabe: { bpm: 132, m: 6, voce: 'campana', base: 'valzer', forma: 'AABA', a: 'C C F G G C G C', b: 'Am Am Dm G C F G G',
    A: 'G5.2 E6.2 D6.2 | C6.4 G5.2 | A5.2 F6.2 E6.2 | D6.6 | B5.2 G6.2 F6.2 | E6.4 C6.2 | D6.2 C6.2 B5.2 | C6.6',
    B: 'E6.4 C6.2 | A5.6 | F6.4 D6.2 | B5.6 | G6.4 E6.2 | C6.4 A5.2 | B5.2 D6.2 F6.2 | E6.2 D6.2 B5.2' },
  londra: { bpm: 120, m: 8, voce: 'flauto', base: 'passo', forma: 'AABA', a: 'C C G C C C G C', b: 'C F G C C F C G',
    A: 'G5.3 A5.1 G5.2 F5.2 | E5.2 F5.2 G5.4 | D5.2 E5.2 F5.4 | E5.2 F5.2 G5.4 | G5.3 A5.1 G5.2 F5.2 | E5.2 F5.2 G5.4 | D5.4 G5.4 | E5.2 C5.6',
    B: 'C6.3 B5.1 A5.2 G5.2 | A5.2 F5.2 C6.4 | B5.3 A5.1 G5.2 F5.2 | G5.2 E5.2 G5.4 | C6.3 B5.1 A5.2 G5.2 | A5.2 B5.2 C6.4 | E5.4 C5.4 | D5.4 G4.4' },
  hawaii: { bpm: 84, m: 8, voce: 'ukulele', base: 'bossa', forma: 'AABA', a: 'C C F G C G G C', b: 'F C F C F C G C',
    A: 'E5.4 G5.2 E5.2 | D5.6 C5.2 | A4.4 C5.2 E5.2 | D5.8 | E5.4 G5.2 C6.2 | B5.4 A5.4 | G5.2 F5.2 E5.2 D5.2 | C5.8',
    B: 'A5.4 C6.2 A5.2 | G5.8 | F5.4 A5.2 F5.2 | E5.8 | A5.4 C6.2 A5.2 | G5.4 E5.4 | D5.2 E5.2 F5.2 B4.2 | C5.8' },
  newyork: { bpm: 120, m: 8, voce: 'fisarmonica', base: 'bossa', forma: 'AABA', a: 'C Am Dm G C Am G C', b: 'F C Dm G',
    A: 'E5.1 G5.1 A5.1 G5.1 C6.2 A5.2 | G5.1 E5.1 C5.2 E5.4 | F5.1 A5.1 C6.1 A5.1 F5.2 D5.2 | G5.6 -.2 | E5.1 G5.1 A5.1 G5.1 C6.2 A5.2 | G5.1 E5.1 C5.2 A4.4 | D5.1 E5.1 F5.2 B4.2 D5.2 | C5.6 -.2',
    B: 'A5.2 A5.1 G5.1 F5.4 | G5.2 G5.1 F5.1 E5.4 | D5.1 E5.1 F5.1 A5.1 D6.4 | B5.2 A5.2 G5.4' },
  australia: { bpm: 104, m: 8, voce: 'flauto', base: 'passo', forma: 'AABA', a: 'G C G D G C D G', b: 'C G C D',
    A: 'G5.2 B5.2 D6.2 B5.2 | C6.2 A5.2 E5.4 | D5.2 G5.2 B5.2 G5.2 | A5.6 -.2 | G5.2 B5.2 D6.2 B5.2 | C6.2 B5.2 A5.2 E5.2 | F#5.2 A5.2 C6.2 A5.2 | G5.6 -.2',
    B: 'E5.1 G5.1 C6.2 E6.4 | D6.2 B5.2 G5.4 | E5.1 G5.1 C6.2 B5.2 A5.2 | D6.6 -.2' },
  ancona: { bpm: 160, m: 6, voce: 'fisarmonica', base: 'passo', forma: 'AABB', a: 'D A D A D G A D', b: 'G D A D',
    A: 'D5.1 F#5.1 A5.1 A5.2 F#5.1 | E5.1 A5.1 C#6.1 C#6.3 | D6.2 A5.1 F#5.2 D5.1 | E5.6 | D5.1 F#5.1 A5.1 A5.2 F#5.1 | G5.1 B5.1 D6.1 D6.3 | C#6.2 A5.1 E5.2 C#5.1 | D5.6',
    B: 'B5.2 G5.1 B5.2 D6.1 | A5.2 F#5.1 D5.3 | E5.2 F#5.1 G5.2 E5.1 | F#5.3 D5.3' },
};
for (const [id, q] of [['finlandia', 'lapponia'], ['sicilia2', 'sicilia'], ['cina2', 'cina'], ['venezia2', 'venezia'], ['maldive2', 'maldive']]) BRANI[id] = BRANI[q]; // stesso luogo, stessa musica

// ---------- dallo scritto alle note: [inizio in secondi, strumento, frequenza, durata, forza]
const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const suoneria = (n) => SEMI[n[0]] + (n[1] === '#' ? 1 : n[1] === 'b' ? -1 : 0);
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
export const leggiNote = (s) => s.split('|').map((b) => b.trim().split(/\s+/).map((x) => { const [n, d] = x.split('.'); return [n === '-' ? null : suoneria(n) + 12 * (+n.at(-1) + 1), +d]; }));
export const accordo = (c) => { const r = suoneria(c), vuoto = c.endsWith('5'), m = c.endsWith('m'); return { r: 36 + r + (r < 4 ? 12 : 0), n: vuoto ? [0, 7, 12] : m ? [0, 3, 7] : [0, 4, 7] }; };
export function parte(b, quale) {
  const e = 30 / b.bpm, note = [], battute = leggiNote(b[quale]), giri = b[quale.toLowerCase()].split(' '); let t = 0;
  battute.forEach((l, i) => {
    let q = t; for (const [n, d] of l) { if (n !== null) note.push([q, b.voce, hz(n), d * e, 0.3]); q += d * e; }
    const { r, n } = accordo(giri[i]), M = b.m, metti = (o, s, m, d, v) => note.push([t + o * e, s, m && hz(m), d * e, v]), su = r + (r < 43 ? 24 : 12);
    const insieme = (o, d, v = 0.055) => n.forEach((x) => metti(o, 'pizzico', su + x, d, v));
    if (b.base === 'passo') { const g = M === 6 ? [0, 3] : M === 4 ? [0, 2] : [0, 2, 4, 6], x = M === 6 ? 2 : 1; g.forEach((o, k) => { metti(o, 'basso', r + (k % 2 ? 7 : 0), 1.4, 0.2); insieme(o + x, 0.8); }); }
    else if (b.base === 'valzer') { metti(0, 'basso', r, 3, 0.2); insieme(2, 1.4, 0.04); insieme(4, 1.4, 0.04); }
    else if (b.base === 'bossa') { metti(0, 'basso', r, 2.6, 0.2); metti(3, 'basso', r + 7, 1, 0.13); metti(4, 'basso', r + 7, 2.6, 0.18); for (const o of [1, 3, 6]) insieme(o, 1, 0.045); for (let o = 0; o < M; o += 2) metti(o + 1, 'spazzola', 0, 0.3, 0.02); }
    else if (b.base === 'tamburo') { metti(0, 'basso', r, 2, 0.2); const g = M === 6 ? [[0, 1], [2, 0], [3, 1], [5, 0]] : [[0, 1], [1, 0], [3, 0], [4, 1], [6, 0]]; for (const [o, forte] of g) metti(o, forte ? 'pelle' : 'spazzola', forte ? 40 : 0, 0.6, forte ? 0.2 : 0.035); metti(M / 2, 'pizzico', su + 7, 1.5, 0.05); }
    else if (b.base === 'rada') { metti(0, 'basso', r, 6, 0.16); metti(2, 'pizzico', su, 3, 0.06); metti(4, 'pizzico', su + 7, 3, 0.05); }
    else { metti(0, 'basso', r, M * 0.8, 0.18); const g = [n[0], n[1], n[2], n[1]]; for (let o = 0; o < M; o++) metti(o, 'pizzico', su + (M === 6 ? [n[0], n[1], n[2], n[0] + 12, n[2], n[1]][o] : g[o % 4]), 1.2, 0.05); if (b.base === 'sonagli') for (let o = 0; o < M; o += 2) metti(o, 'sonaglio', 0, 0.5, o % 4 ? 0.02 : 0.035); }
    t += M * e;
  });
  return { note: note.sort((x, y) => x[0] - y[0]), dura: t };
}

// ---------- strumenti
const VOCI = { // onda: ampiezza delle armoniche; a = attacco; coda = secondi di risonanza (0 = nota tenuta); v = vibrato
  flauto: { onda: [1, 0.22, 0.09, 0.03], a: 0.04, v: 5, f: 0.5 }, fisarmonica: { onda: [1, 0.55, 0.5, 0.3, 0.24, 0.14, 0.1], a: 0.03, doppia: 7, f: 0.4 },
  campana: { onda: [1, 0, 0.18, 0, 0, 0.1], a: 0.003, coda: 1.5, f: 1.1 }, marimba: { onda: [1, 0, 0, 0.35], a: 0.003, coda: 0.5, f: 1.7 }, corda: { onda: [1, 0.6, 0.36, 0.26, 0.16, 0.1], a: 0.003, coda: 1.1, f: 1.2 },
  mandolino: { onda: [1, 0.5, 0.45, 0.2, 0.2], a: 0.003, coda: 0.7, doppia: 6, f: 0.85 }, ukulele: { onda: [1, 0.5, 0.2, 0.1], a: 0.004, coda: 1.2, v: 4, f: 1.2 }, pizzico: { onda: [1, 0.35, 0.12], a: 0.004, coda: 0.45 }, basso: { onda: [1, 0.3, 0.1], a: 0.008, coda: 0.9 },
};
export function banco(ctx) { // il mixer: tutto passa da qui, un po' di eco e un limite per non gracchiare
  const entra = ctx.createGain(), dolce = ctx.createBiquadFilter(), eco = ctx.createDelay(1), giro = ctx.createGain(), quanta = ctx.createGain(), limite = ctx.createDynamicsCompressor(), vol = ctx.createGain();
  dolce.type = 'lowpass'; dolce.frequency.value = 4200; eco.delayTime.value = 0.27; giro.gain.value = 0.28; quanta.gain.value = 0.2; vol.gain.value = VOLUME; limite.threshold.value = -16; limite.ratio.value = 5;
  entra.connect(dolce); dolce.connect(limite); dolce.connect(eco); eco.connect(giro).connect(eco); eco.connect(quanta).connect(limite); limite.connect(vol).connect(ctx.destination);
  const onde = {}; for (const k in VOCI) { const o = VOCI[k].onda; onde[k] = ctx.createPeriodicWave(new Float32Array(o.length + 1), new Float32Array([0, ...o])); }
  const rumore = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate), d = rumore.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return { ctx, entra, onde, rumore };
}
export function suonaNota({ ctx, onde, rumore }, uscita, [, s, f, dura, forza], t) {
  const g = ctx.createGain(); g.connect(uscita); g.gain.setValueAtTime(0.0001, t);
  if (s === 'spazzola' || s === 'sonaglio') { const n = ctx.createBufferSource(), h = ctx.createBiquadFilter(); n.buffer = rumore; h.type = 'highpass'; h.frequency.value = s === 'sonaglio' ? 6500 : 3000; n.connect(h).connect(g); g.gain.linearRampToValueAtTime(forza, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09); n.start(t); n.stop(t + 0.1); return; }
  if (s === 'pelle') { const o = ctx.createOscillator(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(65, t + 0.12); o.connect(g); g.gain.linearRampToValueAtTime(forza, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25); o.start(t); o.stop(t + 0.27); return; }
  const V = VOCI[s], picco = forza * (V.f || 0.8), fine = V.coda ? t + Math.min(V.coda, dura + 0.35) : t + dura * 0.92;
  g.gain.linearRampToValueAtTime(picco, t + V.a);
  if (V.coda) g.gain.exponentialRampToValueAtTime(0.0001, fine); else { g.gain.setValueAtTime(picco * 0.85, Math.max(t + V.a, fine - 0.06)); g.gain.linearRampToValueAtTime(0.0001, fine); }
  for (const c of V.doppia ? [-V.doppia, V.doppia] : [0]) {
    const o = ctx.createOscillator(); o.setPeriodicWave(onde[s]); o.frequency.value = f; o.detune.value = c; o.connect(g); o.start(t); o.stop(fine + 0.02);
    if (V.v && dura > 0.4) { const l = ctx.createOscillator(), q = ctx.createGain(); l.frequency.value = V.v; q.gain.setValueAtTime(0, t); q.gain.linearRampToValueAtTime(11, t + 0.35); l.connect(q).connect(o.detune); l.start(t); l.stop(fine + 0.02); }
  }
}

// ---------- chi suona: ogni quarto di secondo scrive le note del secondo che viene
let mixer = null, orologio = 0, accesa = true, pronta = false, dove = () => ['isola', false], ora = null, pista = null;
export const musica = { attiva: () => accesa, accendi(v) { accesa = v; v ? parti() : ferma(); }, segui(f) { dove = f; }, brano: () => (orologio ? ora?.id : null), avvia() { pronta = true; parti(); } };
function ferma(dolce = 0.25) { clearInterval(orologio); orologio = 0; if (pista) { const t = mixer.ctx.currentTime; pista.gain.setTargetAtTime(0, t, dolce / 3); const p = pista; setTimeout(() => p.disconnect(), 1500 + dolce * 1000); pista = null; } }
function parti() {
  if (!accesa || !pronta || orologio || document.hidden) return;
  try { const ctx = contesto(); mixer ||= banco(ctx); scegli(dove()[0], ctx.currentTime + 0.1); orologio = setInterval(scrivi, 250); } catch { /* senza audio si gioca lo stesso */ }
}
function scegli(id, t) {
  if (pista) { const p = pista; p.gain.setTargetAtTime(0, mixer.ctx.currentTime, 0.25); setTimeout(() => p.disconnect(), 2500); }
  pista = mixer.ctx.createGain(); pista.connect(mixer.entra); id = BRANI[id] ? id : 'isola'; ora = { id, k: 0, da: t, inizio: t, i: 0, p: parte(BRANI[id], BRANI[id].forma[0]) };
}
function scrivi() {
  const t = mixer.ctx.currentTime, [id, subito] = dove(), meta = BRANI[id] ? id : 'isola';
  if (mixer.ctx.state !== 'running') return;
  if (meta !== ora.id && subito) scegli(meta, t + 0.5); // a piedi la musica cambia appena si arriva
  if (ora.da + ora.p.dura < t - 1) ora.da = t + 0.1; // la scheda era ferma: riprende da qui
  while (ora.da + (ora.p.note[ora.i]?.[0] ?? ora.p.dura) < t + 1.2) {
    if (ora.i < ora.p.note.length) { const n = ora.p.note[ora.i++], q = ora.da + n[0]; if (q > t - 0.05) suonaNota(mixer, pista, n, Math.max(q, t)); continue; }
    const fine = ora.da + ora.p.dura; if (meta !== ora.id && fine - ora.inizio > ALMENO) { const vecchia = pista; pista = null; scegli(meta, fine + 0.4); setTimeout(() => vecchia.disconnect(), 5000); continue; }
    const b = BRANI[ora.id]; ora.k = (ora.k + 1) % b.forma.length; ora.p = parte(b, b.forma[ora.k]); ora.da = fine; ora.i = 0;
  }
}
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => (document.hidden ? ferma() : parti()));
