// Prove delle regole e partite simulate: node prove/regole.mjs
import assert from 'node:assert/strict';
import { MONDI, TABELLONI, scegliTabellone, CASELLE, casellePerMondo, FACCE } from '../js/dati.js';
import { Partita, nuovoStato, sceltaComputer } from '../js/motore.js';
import { STRADA } from '../js/tavola.js';
import { PIAZZE, tuttePiazze, poligono, distanza } from '../js/piante.js';
import { decide } from '../js/computer.js';
const nomi = (n) => Array.from({ length: n }, (_, i) => ({ nome: 'G' + i, colore: i, cpu: true }));
const dadi = (lista) => () => { assert(lista.length, 'dadi finiti'); return lista.shift(); };
const D = (n) => (n - 0.5) / 6, F = (f) => (FACCE.indexOf(f) + 0.5) / 6;
const banco = (n, tiri, scelte = {}) => {
  const ev = [], st = nuovoStato(nomi(n));
  const p = new Partita(st, { scegli: async (q, d) => { const f = scelte[d.tipo]; return typeof f === 'function' ? f(q, d) : f; }, evento: async (t, d) => ev.push([t, d]) }, dadi(tiri));
  return { p, st, ev, G: st.giocatori };
};
scegliTabellone('mondi', 1); // le prove delle regole usano i numeri della prima edizione, che servono ancora alle partite salvate
let ok = 0; const prova = async (nome, f) => { await f(); ok++; console.log('ok', nome); };
for (const id in MONDI) assert.equal(MONDI[id].notte.length, MONDI[id].edifici.length + 1, id);
for (const id in MONDI) assert(casellePerMondo(id).some((c) => CASELLE[c].tipo === 'V'), id + ' senza vendita');

await prova('compra un terreno e paga la banca', async () => { const { p, st, G } = banco(2, [D(3)], { compra: 'maldive' }); await p.turno(0); assert.equal(st.mondi.maldive.di, 0); assert.equal(G[0].soldi, 14500); });
await prova('esproprio a metà prezzo, al proprietario', async () => { const { p, st, G } = banco(2, [D(3)], { compra: 'maldive' }); st.mondi.maldive.di = 1; await p.turno(0); assert.equal(st.mondi.maldive.di, 0); assert.equal(G[0].soldi, 15250); assert.equal(G[1].soldi, 16750); });
await prova('niente esproprio se ci sono edifici', async () => { const { p, st } = banco(2, [D(3)], { compra: (q, d) => { assert.deepEqual(d.mondi.map((m) => m.id), ['cina']); return null; } }); Object.assign(st.mondi.maldive, { di: 1, edifici: 1 }); await p.turno(0); assert.equal(st.mondi.maldive.di, 1); });
for (const [f, soldi, ed] of [['verde', 16000 - 3400, 2], ['rosso', 16000, 0], ['regalo', 16000, 2], ['doppio', 16000 - 6800, 2]])
  await prova('permesso ' + f, async () => { const { p, st, G } = banco(2, [D(2), F(f)], { permesso: { id: 'maldive', n: 2 } }); st.mondi.maldive.di = 0; await p.turno(0); assert.equal(st.mondi.maldive.edifici, ed); assert.equal(G[0].soldi, soldi); });
await prova('casella occupata: si va alla successiva', async () => { const { p, G } = banco(2, [D(2)]); G[1].casella = 1; await p.turno(0); assert.equal(G[0].casella, 2); });
await prova('con il 6 si gioca ancora', async () => { const { p, G } = banco(2, [D(6), D(1)]); await p.turno(0); assert.equal(G[0].casella, 6); });
await prova('la banca paga 2000 a chi passa', async () => { const { p, G } = banco(2, [D(2)]); G[0].casella = 5; await p.turno(0); assert.equal(G[0].casella, 7); assert.equal(G[0].soldi, 18000); });
await prova('la prima uscita dalla partenza non fa incassare', async () => { const { p, G } = banco(2, [D(1)]); await p.turno(0); assert.equal(G[0].soldi, 16000); });
await prova('al Comune un ingresso per ciascun albergo', async () => { const { p, st, G } = banco(2, [D(4)], { ingresso: (q, d) => ({ id: d.mondi[0], casella: d.posti[d.mondi[0]][0] }) }); G[0].casella = 23; for (const m of ['egitto', 'lapponia', 'sicilia']) st.mondi[m].di = 0; st.mondi.egitto.edifici = st.mondi.lapponia.edifici = 1; await p.turno(0); assert.equal(Object.keys(st.ingressi).length, 2); assert.equal(G[0].soldi, 15700); });
await prova('un solo ingresso per casella, mai sulle grigie', async () => { const { p, st } = banco(2, []); st.ingressi[3] = 'maldive'; assert(!p.postiIngresso('cina').includes(3)); for (const g of [0, 7]) for (const m in MONDI) assert(!p.postiIngresso(m).includes(g)); });
await prova('chi si ferma paga notti per prezzo', async () => { const { p, st, G } = banco(2, [D(2), D(4)]); Object.assign(st.mondi.maldive, { di: 1, edifici: 2 }); st.ingressi[1] = 'maldive'; await p.turno(0); assert.equal(G[0].soldi, 15000); assert.equal(G[1].soldi, 17000); });
await prova('dal proprio albergo non si paga', async () => { const { p, st, G } = banco(2, [D(2)]); Object.assign(st.mondi.maldive, { di: 0, edifici: 2 }); st.ingressi[1] = 'maldive'; await p.turno(0); assert.equal(G[0].soldi, 16000); });
await prova('regalo: edificio, poi parco giochi', async () => { const { p, st, G } = banco(2, [D(1), D(1)], { regalo: 'sicilia' }); G[0].casella = 9; st.mondi.sicilia.di = 0; await p.turno(0); assert.equal(st.mondi.sicilia.edifici, 1); G[0].casella = 9; st.mondi.sicilia.edifici = 3; await p.turno(0); assert.equal(st.mondi.sicilia.parco, true); assert.equal(G[0].soldi, 16000); });
await prova('asta: debito pagato e atto al compratore', async () => { const { p, st, G } = banco(3, [D(2), D(6)], { vendi: 'cina', offri: (q, d) => (q === 2 && !d.offerta ? 2000 : 0) }); G[0].soldi = 100; Object.assign(st.mondi.maldive, { di: 1, edifici: 1 }); st.ingressi[1] = 'maldive'; Object.assign(st.mondi.cina, { di: 0, edifici: 1 }); await p.turno(0); assert.equal(st.mondi.cina.di, 2); assert.equal(st.mondi.cina.edifici, 1); assert.equal(G[0].soldi, 100 + 2000 - 900); assert.equal(G[1].soldi, 16900); });
await prova('nessuna offerta: demolito; bancarotta; in due niente banca', async () => { const { p, st, G } = banco(3, [D(2), D(6)], { vendi: 'cina', offri: 0 }); G[0].soldi = 100; Object.assign(st.mondi.maldive, { di: 1, edifici: 1 }); st.ingressi[1] = 'maldive'; Object.assign(st.mondi.cina, { di: 0, edifici: 1 }); st.ingressi[20] = 'cina'; await p.turno(0); assert.deepEqual(st.mondi.cina, { di: null, edifici: 0, parco: false }); assert(!(20 in st.ingressi)); assert(G[0].fuori); assert.equal(G[1].soldi, 16100); assert(st.senzaBanca); });
await prova('permesso doppio non pagabile: si vende il terreno e il costo cade', async () => { const { p, st, G } = banco(2, [D(2), F('doppio')], { permesso: { id: 'maldive', n: 1 }, vendi: 'maldive', offri: (q, d) => (d.offerta ? 0 : 500) }); G[0].soldi = 2500; st.mondi.maldive.di = 0; await p.turno(0); assert.equal(st.mondi.maldive.di, 1); assert.equal(st.mondi.maldive.edifici, 0); assert.equal(G[0].soldi, 3000); });

await prova('una partita salvata prima usa i valori vecchi', async () => { assert.equal(MONDI.maldive.edifici.length, 3); assert.equal(MONDI.maldive.terreno, 1500); assert.equal(nuovoStato(nomi(2)).edizione, 1); });
scegliTabellone('mondi');
await prova('prezzi ed edifici come nel gioco da tavolo', async () => {
  const v = { parigi: [3500, 250, 12000, 5000, 1200, 4], lapponia: [2000, 150, 5000, 2000, 500, 3], maldive: [500, 100, 1800, 250, 600, 1], cina: [1000, 100, 5000, 250, 400, 3], egitto: [1500, 100, 3900, 1000, 300, 3], sicilia: [2500, 200, 9800, 3000, 600, 4], massa: [3000, 250, 10900, 4000, 750, 5], venezia: [2500, 200, 12000, 2500, 1000, 5] };
  for (const t in TABELLONI) { scegliTabellone(t); for (const id in MONDI) { const m = MONDI[id]; assert.deepEqual([m.terreno, m.ingresso, m.edifici.reduce((a, b) => a + b), m.parco, m.notte.at(-1), m.edifici.length], v[m.posto], id); assert.equal(m.notte.length, m.edifici.length + 1); assert.equal(m.pezzi.length, m.edifici.length); assert(PIAZZE[m.posto].length >= m.edifici.length); } }
  scegliTabellone('mondi');
});

await prova('pianta: piazzole staccate fra loro e fuori dalla strada', async () => {
  const l = tuttePiazze(), bordo = (q) => q.flatMap((a, i) => { const b = q[(i + 1) % q.length]; return [0, 0.25, 0.5, 0.75].map((t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); });
  for (const [n, a] of l) { for (const [x, y] of STRADA) assert(distanza(x, y, a) > 61, n + ' è troppo vicina alla strada: ' + distanza(x, y, a)); for (const [o, b] of l) if (o !== n) for (const [x, y] of bordo(b)) assert(distanza(x, y, a) > 0.9, n + ' tocca ' + o); }
});

// Partite intere fra computer: arrivano in fondo? I soldi restano in ordine?
for (const [n, giri] of [[2, 0], [3, 0], [4, 0], [2, 12], [4, 12]]) {
  const turni = [], vince = Array(n).fill(0), presi = {}; let lunghe = 0;
  for (let k = 0; k < 1500; k++) {
    let t = 0; const st = nuovoStato(nomi(n), { giri });
    const p = new Partita(st, { scegli: async (q, d) => sceltaComputer(p, q, d), evento: async (e, d) => {
      if (e === 'turno' && ++t > 3000) { st.fine = true; st.vincitore = -1; }
      for (const g of st.giocatori) assert(g.soldi >= 0 && Number.isInteger(g.soldi), e);
      for (const m of Object.values(st.mondi)) assert(m.di === null || !st.giocatori[m.di].fuori);
    } });
    await p.gioca(); turni.push(t);
    if (st.vincitore < 0) { lunghe++; continue; }
    vince[st.vincitore]++; for (const id of p.miei(st.vincitore)) presi[id] = (presi[id] || 0) + 1;
  }
  turni.sort((a, b) => a - b);
  console.log(`${n} giocatori, giri ${giri || 'senza limite'}: turni mediani ${turni[750]}, 90% entro ${turni[1350]}, max ${turni[1499]}, infinite ${lunghe}, vittorie ${vince}`, giri ? '' : presi);
}
await prova('livelli: il difficile batte il normale, il normale batte il facile, senza bloccarsi', async () => {
  for (const tav of ['mondi', 'bay', 'mondi3']) { scegliTabellone(tav);
    for (const [bravo, meno] of [['difficile', 'normale'], ['normale', 'facile']]) {
      let v = 0, fatte = 0;
      for (let k = 0; k < 600; k++) { let t = 0; const st = nuovoStato(nomi(2)), p = new Partita(st, { scegli: async (q, d) => { st.livello = q === k % 2 ? bravo : meno; return decide(p, q, d); }, evento: async (e) => { if (e === 'turno' && ++t > 3000) { st.fine = true; st.vincitore = -1; } } }); await p.gioca(); if (st.vincitore >= 0) { fatte++; v += st.vincitore === k % 2; } }
      assert(fatte > 590, 'partite infinite'); assert(v / fatte > 0.58, `${bravo} vince solo ${v / fatte}`);
    } }
  scegliTabellone('mondi');
});
await prova('una partita salvata senza livello continua come normale', async () => { const st = nuovoStato(nomi(2)); delete st.livello; const p = new Partita(st, { scegli: async (q, d) => decide(p, q, d), evento: async () => {} }); await p.gioca(); assert(st.fine); });
await prova('terzo tabellone: stesse caselle e prezzi, luoghi dei ragazzi, e gli altri due non cambiano', async () => {
  const { pianta } = await import('../js/piante.js'), foto = () => JSON.stringify([CASELLE, MONDI, Object.values(PIAZZE).flat().map(pianta)]);
  scegliTabellone('mondi'); const uno = foto(); scegliTabellone('bay'); const due = foto(); const { tavola } = await import('../js/dati.js'); assert(!tavola.gira);
  scegliTabellone('mondi3'); assert(tavola.gira); const dove = { newyork: 'parigi', finlandia: 'lapponia', sicilia2: 'maldive', cina2: 'cina', australia: 'egitto', ancona: 'sicilia', venezia2: 'massa', maldive2: 'venezia' };
  for (const id in dove) { assert.equal(MONDI[id].posto, dove[id]); assert.equal(MONDI[id].pezzi.length, MONDI[id].edifici.length, id); assert.equal(PIAZZE[dove[id]].length, MONDI[id].pezzi.length); } assert.equal(Object.keys(MONDI).length, 8);
  for (let k = 0; k < 300; k++) { const st = nuovoStato(nomi(4), { giri: 12 }), p = new Partita(st, { scegli: async (q, d) => sceltaComputer(p, q, d), evento: async () => {} }); await p.gioca(); assert(st.fine && st.tabellone === 'mondi3'); }
  scegliTabellone('mondi'); assert.equal(foto(), uno); scegliTabellone('bay'); assert.equal(foto(), due); scegliTabellone('mondi');
});
await prova("Alberg's Bay: stesse caselle e stessi prezzi, luoghi diversi", async () => {
  const prima = CASELLE.map((c) => [c.tipo, c.fuori, c.dentro]), primo = TABELLONI.mondi.mondi; scegliTabellone('bay');
  assert.equal(Object.keys(MONDI).length, 8);
  CASELLE.forEach((c, i) => ['fuori', 'dentro'].forEach((l, j) => assert.equal(c[l] && MONDI[c[l]].posto, prima[i][j + 1])));
  for (const id in MONDI) { const a = MONDI[id], b = primo[a.posto]; assert(!(id in primo)); assert.deepEqual([a.terreno, a.edifici, a.parco, a.notte], [b.terreno, b.edifici, b.parco, b.notte]); assert.equal(a.pezzi.length, a.edifici.length); }
  for (let k = 0; k < 300; k++) { const st = nuovoStato(nomi(4), { giri: 12 }), p = new Partita(st, { scegli: async (q, d) => sceltaComputer(p, q, d), evento: async () => {} }); await p.gioca(); assert(st.fine && st.tabellone === 'bay'); }
  scegliTabellone('mondi');
});
await prova('musiche: battute intere, un accordo per battuta, una per ogni luogo', async () => {
  const { BRANI, leggiNote, accordo, parte } = await import('../js/musica.js');
  for (const t in TABELLONI) for (const id in TABELLONI[t].mondi) assert(BRANI[id], 'manca la musica di ' + id);
  for (const [id, b] of Object.entries(BRANI)) for (const q of new Set(b.forma)) { const l = leggiNote(b[q]), c = b[q.toLowerCase()].split(' '); assert.equal(l.length, c.length, `${id} ${q}: accordi`); l.forEach((x, i) => { assert.equal(x.reduce((a, [, d]) => a + d, 0), b.m, `${id} ${q} battuta ${i + 1}`); for (const [n] of x) assert(n === null || (n >= 59 && n <= 92), id); assert(accordo(c[i]).r >= 36); }); assert(parte(b, q).note.every((n) => n.every((v) => typeof v === 'string' || Number.isFinite(v)))); }
});
console.log(ok, 'prove passate');
