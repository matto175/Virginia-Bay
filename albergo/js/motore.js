// Motore del gioco: solo regole, niente grafica.
// io.scegli(giocatore, domanda) restituisce la scelta; io.evento(tipo, dati) mostra cosa è successo.
import { MONDI, tavola, CASELLE, N, LINEA_BANCA, LINEA_COMUNE, PAGA_BANCA, FACCE, soldiIniziali, confinanti, casellePerMondo } from './dati.js';

export const nuovoStato = (giocatori, { giri = 0, primo = 0, livello = 'normale' } = {}) => ({
  v: 2, tabellone: tavola.nome, edizione: tavola.edizione, livello, giri, giro: 1, primo, turno: primo, fine: false, vincitore: null, senzaBanca: false, inizio: giocatori.length,
  giocatori: giocatori.map((g) => ({ nome: g.nome, colore: g.colore, cpu: !!g.cpu, soldi: soldiIniziali(giocatori.length), casella: -1, fuori: false })),
  mondi: Object.fromEntries(Object.keys(MONDI).map((id) => [id, { di: null, edifici: 0, parco: false }])),
  ingressi: {}, // casella -> mondo
});

export class Partita {
  constructor(stato, io, caso = Math.random) { this.s = stato; this.io = io; this.caso = caso; }

  // ---- domande sullo stato
  vivi() { return this.s.giocatori.map((g, i) => i).filter((i) => !this.s.giocatori[i].fuori); }
  miei(p) { return Object.keys(MONDI).filter((id) => this.s.mondi[id].di === p); }
  stelle(id) { const m = this.s.mondi[id]; return m.edifici + (m.parco ? 1 : 0); }
  prezzoNotte(id) { const s = this.stelle(id); return s ? MONDI[id].notte[s - 1] : 0; }
  finiti(id) { return this.s.mondi[id].edifici === MONDI[id].edifici.length; }
  postiIngresso(id) { return casellePerMondo(id).filter((c) => !(c in this.s.ingressi)); }
  quantiIngressi(id) { return Object.values(this.s.ingressi).filter((x) => x === id).length; }
  costoEdifici(id, n) { const e = this.s.mondi[id].edifici; return MONDI[id].edifici.slice(e, e + n).reduce((a, b) => a + b, 0); }
  valore(id) {
    const m = this.s.mondi[id], d = MONDI[id];
    return d.terreno + d.edifici.slice(0, m.edifici).reduce((a, b) => a + b, 0) + (m.parco ? d.parco : 0) + this.quantiIngressi(id) * d.ingresso;
  }
  patrimonio(p) { return this.s.giocatori[p].soldi + this.miei(p).reduce((a, id) => a + this.valore(id), 0); }
  parchiPossibili(p) {
    return this.miei(p).filter((id) => this.finiti(id) && !this.s.mondi[id].parco && MONDI[id].parco <= this.s.giocatori[p].soldi);
  }

  // ---- svolgimento
  dado() { return 1 + Math.floor(this.caso() * 6); }
  async gioca() {
    while (!this.s.fine) {
      await this.io.evento('salva', {});
      await this.turno(this.s.turno);
      this.controllaFine();
      if (!this.s.fine) this.avanti();
    }
    await this.io.evento('fine', { vincitore: this.s.vincitore });
  }
  avanti() {
    const n = this.s.giocatori.length;
    do {
      this.s.turno = (this.s.turno + 1) % n;
      if (this.s.turno === this.s.primo) this.s.giro++;
    } while (this.s.giocatori[this.s.turno].fuori);
    if (this.s.giri && this.s.giro > this.s.giri) {
      this.s.fine = true;
      this.s.vincitore = this.vivi().sort((a, b) => this.patrimonio(b) - this.patrimonio(a))[0];
    }
  }
  controllaFine() {
    const v = this.vivi();
    if (v.length === 1) { this.s.fine = true; this.s.vincitore = v[0]; }
  }

  async turno(p) {
    const g = this.s.giocatori[p];
    await this.io.evento('turno', { p });
    for (;;) {
      for (;;) { // prima del lancio si possono comprare i parchi giochi
        const r = await this.io.scegli(p, { tipo: 'lancia', parchi: this.parchiPossibili(p) });
        if (!r || !r.parco) break;
        if (!this.parchiPossibili(p).includes(r.parco)) continue;
        g.soldi -= MONDI[r.parco].parco; this.s.mondi[r.parco].parco = true;
        await this.io.evento('parco', { p, id: r.parco, costo: MONDI[r.parco].parco });
      }
      const n = this.dado();
      await this.io.evento('dado', { p, n });
      await this.muovi(p, n);
      await this.sosta(p);
      if (g.fuori) return;
      await this.azione(p);
      if (g.fuori || n !== 6) return;
      await this.io.evento('ancora', { p });
    }
  }

  async muovi(p, n) {
    const g = this.s.giocatori[p], da = g.casella;
    const occupata = (c) => this.vivi().some((q) => q !== p && this.s.giocatori[q].casella === c);
    let passi = n;
    while (occupata((da + passi) % N)) passi++;
    const via = Array.from({ length: passi }, (_, k) => (da + 1 + k) % N);
    g.casella = via[passi - 1];
    await this.io.evento('muovi', { p, da, via, saltate: passi - n });
    if (via.includes(LINEA_BANCA)) {
      if (!this.s.senzaBanca) { g.soldi += PAGA_BANCA; await this.io.evento('banca', { p, soldi: PAGA_BANCA }); }
    }
    if (via.includes(LINEA_COMUNE)) await this.comune(p);
  }

  async comune(p) {
    const g = this.s.giocatori[p];
    await this.io.evento('comune', { p });
    for (const id of this.miei(p)) {
      const posti = this.postiIngresso(id), costo = MONDI[id].ingresso;
      if (!this.s.mondi[id].edifici || !posti.length || g.soldi < costo) continue;
      const c = await this.io.scegli(p, { tipo: 'ingresso', mondi: [id], posti: { [id]: posti }, costo });
      if (!c || !posti.includes(c.casella)) continue;
      g.soldi -= costo;
      await this.mettiIngresso(p, id, c.casella, costo);
    }
  }
  async mettiIngresso(p, id, casella, costo) {
    this.s.ingressi[casella] = id;
    await this.io.evento('ingresso', { p, id, casella, costo });
  }

  async sosta(p) {
    const c = this.s.giocatori[p].casella, id = this.s.ingressi[c];
    if (!id) return;
    const padrone = this.s.mondi[id].di;
    if (padrone === null || padrone === p) return;
    await this.io.scegli(p, { tipo: 'notti', id, padrone });
    const notti = this.dado(), prezzo = this.prezzoNotte(id);
    await this.io.evento('sosta', { p, padrone, id, notti, prezzo, totale: notti * prezzo });
    await this.paga(p, notti * prezzo, padrone);
  }

  // Paga un debito; se i soldi non bastano si vende all'asta. Con "permesso" il debito cade se si vende quel terreno.
  async paga(p, quanto, a, permesso = null) {
    const g = this.s.giocatori[p];
    while (g.soldi < quanto && this.miei(p).length) {
      const id = await this.io.scegli(p, { tipo: 'vendi', mondi: this.miei(p), debito: quanto, a, permesso });
      const scelto = this.miei(p).includes(id) ? id : this.miei(p)[0];
      await this.asta(p, scelto);
      if (scelto === permesso) return false;
    }
    const dato = Math.min(g.soldi, quanto);
    g.soldi -= dato;
    if (a !== null) this.s.giocatori[a].soldi += dato;
    await this.io.evento('pagato', { p, a, dato, manca: quanto - dato });
    if (g.soldi === 0 && !this.miei(p).length) await this.bancarotta(p);
    return true;
  }
  async bancarotta(p) {
    const g = this.s.giocatori[p];
    g.fuori = true; g.casella = -1;
    if (this.s.inizio > 2 && this.vivi().length === 2) this.s.senzaBanca = true;
    await this.io.evento('bancarotta', { p, senzaBanca: this.s.senzaBanca && this.vivi().length === 2 });
  }

  async asta(p, id) {
    const n = this.s.giocatori.length;
    let dentro = Array.from({ length: n - 1 }, (_, k) => (p + 1 + k) % n).filter((q) => !this.s.giocatori[q].fuori);
    let offerta = 0, capo = null;
    await this.io.evento('asta', { p, id });
    while (dentro.length && !(dentro.length === 1 && dentro[0] === capo)) {
      const q = dentro[0], minimo = offerta + 100, max = this.s.giocatori[q].soldi;
      const r = max >= minimo ? +(await this.io.scegli(q, { tipo: 'offri', id, venditore: p, minimo, max, offerta, capo })) || 0 : 0;
      if (r >= minimo && r <= max) { offerta = r; capo = q; dentro.push(dentro.shift()); await this.io.evento('offerta', { p: q, id, offerta }); }
      else { dentro.shift(); await this.io.evento('passa', { p: q, id }); }
    }
    if (capo === null) {
      Object.assign(this.s.mondi[id], { di: null, edifici: 0, parco: false });
      for (const c in this.s.ingressi) if (this.s.ingressi[c] === id) delete this.s.ingressi[c];
      await this.io.evento('demolito', { p, id });
    } else {
      this.s.giocatori[capo].soldi -= offerta; this.s.giocatori[p].soldi += offerta;
      this.s.mondi[id].di = capo;
      await this.io.evento('venduto', { p, a: capo, id, offerta });
    }
  }

  async azione(p) {
    const g = this.s.giocatori[p], tipo = CASELLE[g.casella].tipo;
    if (tipo === 'V') {
      const mondi = confinanti(g.casella).filter((id) => !this.s.mondi[id].edifici && this.s.mondi[id].di !== p)
        .map((id) => ({ id, da: this.s.mondi[id].di, costo: this.s.mondi[id].di === null ? MONDI[id].terreno : MONDI[id].terreno / 2 }));
      if (!mondi.length) return this.io.evento('niente', { p, tipo, perche: 'Qui intorno non ci sono terreni liberi.' });
      const buoni = mondi.filter((m) => m.costo <= g.soldi);
      if (!buoni.length) return this.io.evento('niente', { p, tipo, perche: 'I soldi non bastano per comprare.' });
      const id = await this.io.scegli(p, { tipo: 'compra', mondi: buoni });
      const m = buoni.find((x) => x.id === id);
      if (!m) return;
      g.soldi -= m.costo;
      if (m.da !== null) this.s.giocatori[m.da].soldi += m.costo;
      this.s.mondi[id].di = p;
      await this.io.evento('comprato', { p, ...m });
    } else if (tipo === 'P') {
      const mondi = this.miei(p).filter((id) => !this.finiti(id) && this.costoEdifici(id, 1) <= g.soldi);
      if (!mondi.length) return this.io.evento('niente', { p, tipo, perche: this.miei(p).length ? 'Adesso non puoi costruire altro.' : 'Per costruire ti serve prima un terreno.' });
      const r = await this.io.scegli(p, { tipo: 'permesso', mondi });
      if (!r || !mondi.includes(r.id)) return;
      const liberi = MONDI[r.id].edifici.length - this.s.mondi[r.id].edifici;
      let n = Math.max(1, Math.min(r.n | 0, liberi));
      while (this.costoEdifici(r.id, n) > g.soldi) n--;
      const faccia = FACCE[Math.floor(this.caso() * 6)], base = this.costoEdifici(r.id, n);
      const costo = faccia === 'regalo' || faccia === 'rosso' ? 0 : faccia === 'doppio' ? base * 2 : base;
      await this.io.evento('permesso', { p, id: r.id, n, faccia, costo });
      if (faccia === 'rosso') return;
      if (costo && !(await this.paga(p, costo, null, r.id))) return;
      await this.costruisci(p, r.id, n);
    } else if (tipo === 'I') {
      const posti = {};
      for (const id of this.miei(p)) if (this.s.mondi[id].edifici && this.postiIngresso(id).length) posti[id] = this.postiIngresso(id);
      if (!Object.keys(posti).length) return this.io.evento('niente', { p, tipo, perche: 'Per mettere un ingresso ti serve un albergo.' });
      const r = await this.io.scegli(p, { tipo: 'ingresso', mondi: Object.keys(posti), posti, costo: 0 });
      if (r && posti[r.id]?.includes(r.casella)) await this.mettiIngresso(p, r.id, r.casella, 0);
    } else if (tipo === 'R') {
      const mondi = this.miei(p).filter((id) => !this.finiti(id) || !this.s.mondi[id].parco);
      if (!mondi.length) return this.io.evento('niente', { p, tipo, perche: 'Per costruire ti serve prima un terreno.' });
      const id = await this.io.scegli(p, { tipo: 'regalo', mondi });
      if (!mondi.includes(id)) return;
      if (this.finiti(id)) { this.s.mondi[id].parco = true; await this.io.evento('parco', { p, id, costo: 0 }); }
      else await this.costruisci(p, id, 1);
    } else await this.io.evento('niente', { p, tipo, perche: 'Sei alla partenza: goditi il panorama.' });
  }
  async costruisci(p, id, n) {
    const da = this.s.mondi[id].edifici;
    this.s.mondi[id].edifici += n;
    await this.io.evento('costruito', { p, id, da, n });
  }
}

// ---- Il giocatore guidato dal computer, livello normale (gli altri sono in computer.js)
export function sceltaComputer(partita, p, d, caso = Math.random) {
  const s = partita.s, g = s.giocatori[p];
  const resa = (id) => MONDI[id].notte[Math.min(partita.stelle(id), MONDI[id].notte.length - 1)];
  const migliore = (ids) => [...ids].sort((a, b) => resa(b) - resa(a))[0];
  switch (d.tipo) {
    case 'lancia': { const f = d.parchi.find((id) => g.soldi - MONDI[id].parco > 1500); return f ? { parco: f } : {}; }
    case 'compra': {
      const ok = d.mondi.filter((m) => g.soldi - m.costo >= 1500);
      if (!ok.length || (partita.miei(p).length >= 3 && caso() < 0.5)) return null;
      return ok.sort((a, b) => MONDI[b.id].notte[1] / b.costo - MONDI[a.id].notte[1] / a.costo + (caso() - 0.5) * 0.1)[0].id;
    }
    case 'permesso': {
      const id = d.mondi.sort((a, b) => partita.stelle(a) - partita.stelle(b))[0];
      let n = MONDI[id].edifici.length - s.mondi[id].edifici;
      while (n > 1 && g.soldi - partita.costoEdifici(id, n) < 2000) n--;
      return g.soldi - partita.costoEdifici(id, n) >= 300 ? { id, n } : null;
    }
    case 'ingresso': {
      if (d.costo && g.soldi - d.costo < 300) return null;
      const id = migliore(d.mondi), posti = d.posti[id];
      const contesi = posti.filter((c) => confinanti(c).some((x) => x !== id && s.mondi[x].di !== null && s.mondi[x].di !== p));
      const lista = contesi.length ? contesi : posti;
      return { id, casella: lista[Math.floor(caso() * lista.length)] };
    }
    case 'regalo': return migliore(d.mondi);
    case 'vendi': return [...d.mondi].sort((a, b) => partita.valore(a) - partita.valore(b)).find((id) => g.soldi + partita.valore(id) * 0.5 >= d.debito) || d.mondi.sort((a, b) => partita.valore(b) - partita.valore(a))[0];
    case 'offri': {
      const tetto = Math.min(d.max - 300, Math.round((partita.valore(d.id) * 0.7) / 100) * 100);
      return d.minimo <= tetto ? Math.min(tetto, d.minimo + 100 * Math.floor(caso() * 5)) : 0;
    }
    default: return {};
  }
}
