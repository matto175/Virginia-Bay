// I tre livelli del computer. Nessun livello bara: dadi, prezzi e regole sono uguali per tutti, cambiano solo le scelte.
import { MONDI, confinanti } from './dati.js';
import { sceltaComputer } from './motore.js';

export const LIVELLI = { facile: 'Facile', normale: 'Normale', difficile: 'Difficile' };

// Facile: spende senza tenere da parte niente, sceglie a caso, si dimentica molti ingressi e alle aste si arrende presto.
export function sceltaFacile(partita, p, d, caso = Math.random) {
  const g = partita.s.giocatori[p], uno = (l) => l[Math.floor(caso() * l.length)];
  switch (d.tipo) {
    case 'compra': { const ok = d.mondi.filter((m) => m.da === null); return ok.length && caso() < 0.8 ? uno(ok).id : null; }
    case 'permesso': { const id = uno(d.mondi), n = 1 + Math.floor(caso() * 2); return caso() < 0.8 ? { id, n } : null; }
    case 'ingresso': { if (caso() < (d.costo ? 0.7 : 0.3)) return null; const id = uno(d.mondi); return { id, casella: uno(d.posti[id]) }; }
    case 'regalo': return uno(d.mondi);
    case 'lancia': return d.parchi.length && caso() < 0.5 ? { parco: uno(d.parchi) } : {};
    case 'vendi': return uno(d.mondi);
    case 'offri': return caso() < 0.6 && d.minimo <= Math.min(d.max, partita.valore(d.id) * 0.4) ? d.minimo : 0;
    default: return {};
  }
}

// Difficile: conta quanto rende ogni spesa e tiene da parte i soldi per le notti che rischia di pagare.
// Un ingresso rende a ogni giro, da ciascun avversario, circa il prezzo di una notte.
export const TESTA = { riserva: 850, paura: 3, giri: 10, attesi: 4, terreni: 1, asta: 1.3, doppio: 0.6, dispetto: 0.55 };
export function sceltaDifficile(partita, p, d, caso = Math.random, T = TESTA) {
  const s = partita.s, g = s.giocatori[p], altri = partita.vivi().filter((q) => q !== p), notte = (id, n) => (n ? MONDI[id].notte[n - 1] : 0);
  const conto = Object.values(s.ingressi).filter((id) => s.mondi[id].di !== null && s.mondi[id].di !== p).reduce((a, id) => a + partita.prezzoNotte(id), 0);
  const peggio = Math.max(0, ...Object.values(s.ingressi).filter((id) => s.mondi[id].di !== null && s.mondi[id].di !== p).map((id) => partita.prezzoNotte(id)));
  const tengo = T.riserva + T.paura * Math.min(peggio * 3, conto); // soldi da non toccare
  const durata = s.giri ? Math.max(1, Math.min(T.giri, s.giri - s.giro)) : T.giri;
  const rende = (id, n, ingressi) => notte(id, n) * ingressi * altri.length * durata;
  const attesi = (id) => partita.quantiIngressi(id) + Math.min(T.attesi, partita.postiIngresso(id).length);
  const guadagno = (id, n) => { const e = partita.stelle(id); return rende(id, e + n, attesi(id)) - rende(id, e, attesi(id)); };
  const pieno = (id) => MONDI[id].notte.length, meglio = (l, f) => l.map((x) => [f(x), x]).sort((a, b) => b[0] - a[0])[0];
  switch (d.tipo) {
    case 'lancia': { const f = d.parchi.filter((id) => g.soldi - MONDI[id].parco >= tengo && (s.giri || guadagno(id, 1) > MONDI[id].parco)); return f.length ? { parco: meglio(f, (id) => guadagno(id, 1) / MONDI[id].parco)[1] } : {}; }
    case 'compra': {
      const vuoti = partita.miei(p).filter((id) => !s.mondi[id].edifici).length;
      const ok = d.mondi.filter((m) => g.soldi - m.costo - (vuoti ? 0 : MONDI[m.id].edifici[0] * 0.5) >= tengo * 0.5 && (vuoti < T.terreni || m.da !== null));
      if (!ok.length) return null;
      return meglio(ok, (m) => (rende(m.id, pieno(m.id), attesi(m.id)) * (m.da !== null ? 1 + T.dispetto : 1)) / (m.costo + partita.costoEdifici(m.id, 9) + MONDI[m.id].parco))[1].id;
    }
    case 'permesso': {
      const idee = [];
      for (const id of d.mondi) for (let n = 1; n <= MONDI[id].edifici.length - s.mondi[id].edifici; n++) {
        const c = partita.costoEdifici(id, n), resto = g.soldi - c;
        if (resto >= tengo && resto - c >= -T.doppio * c) idee.push({ id, n, v: guadagno(id, n) - (s.giri ? 0 : c * 0.5) });
        else if (n === 1 && !partita.miei(p).some((x) => s.mondi[x].edifici) && resto >= 200) idee.push({ id, n, v: 1 });
      }
      const b = idee.length && meglio(idee, (x) => x.v)[1];
      return b && b.v > 0 ? { id: b.id, n: b.n } : null;
    }
    case 'ingresso': {
      const id = meglio(d.mondi, (x) => partita.prezzoNotte(x) + 0.3 * notte(x, pieno(x)))[1];
      if (d.costo && g.soldi - d.costo < Math.min(tengo, 500)) return null;
      // toglie il posto agli altri, e sceglie le caselle che gli avversari stanno per raggiungere
      const c = meglio(d.posti[id], (k) => confinanti(k).filter((x) => x !== id).reduce((a, x) => a + (s.mondi[x].di === null ? 0.3 : s.mondi[x].di === p ? -0.5 : 1), 0)
        + altri.reduce((a, q) => { const v = (k - s.giocatori[q].casella + 31) % 31; return a + (v >= 1 && v <= 6 ? 0.8 : v <= 12 && v ? 0.3 : 0); }, 0) + caso() * 0.1)[1];
      return { id, casella: c };
    }
    case 'regalo': return meglio(d.mondi, (id) => guadagno(id, 1) + (s.mondi[id].edifici < MONDI[id].edifici.length ? partita.costoEdifici(id, 1) : MONDI[id].parco))[1];
    case 'vendi': {
      if (d.permesso && !s.mondi[d.permesso].edifici) return d.permesso; // il costo cade insieme al terreno
      const basta = d.mondi.filter((id) => g.soldi + partita.valore(id) * 0.6 >= d.debito);
      return basta.length ? meglio(basta, (id) => -rende(id, partita.stelle(id), partita.quantiIngressi(id)) - partita.valore(id) * 0.2)[1] : meglio(d.mondi, (id) => partita.valore(id))[1];
    }
    case 'offri': {
      const vale = Math.max(partita.valore(d.id) * T.asta, Math.min(partita.valore(d.id) * 1.3, rende(d.id, partita.stelle(d.id), partita.quantiIngressi(d.id))));
      const tetto = Math.min(d.max - Math.min(tengo, 800), vale);
      return d.minimo <= tetto ? d.minimo : 0;
    }
    default: return {};
  }
}

export const decide = (partita, p, d, caso) => ({ facile: sceltaFacile, difficile: sceltaDifficile }[partita.s.livello] || sceltaComputer)(partita, p, d, caso);
