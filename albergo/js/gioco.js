// Interfaccia: collega le regole (motore.js) alla scena 3D (scena.js).
import { MONDI, TABELLONI, EDIZIONE, tavola, scegliTabellone, CASELLE, NOMI_TIPO, NOME_AUTO, confinanti, casellePerMondo, PAGA_BANCA } from './dati.js';
import { Partita, nuovoStato } from './motore.js';
import { decide, LIVELLI } from './computer.js';
import { Scena } from './scena.js';
import { CURIOSITA, daScoprire } from './animali.js';
import { TASTI } from './visita.js';
import { PASSO, CENTRO, FONTANA } from './tavola.js';
import { piazzaDi } from './modelli.js';
import { pianta, poligono } from './piante.js';
import { suona, suono } from './suoni.js';
import { musica } from './musica.js';
import { ICONE, TINTE } from './icone.js';
import { regolamento } from './regolamento.js';

const $ = (id) => document.getElementById(id);
let COLORI = TABELLONI.mondi.auto, nomiAnimali = new Set();
const soldi = (n) => n.toLocaleString('it-IT', { useGrouping: 'always' });
const el = (tag, attr = {}, ...figli) => { const e = document.createElement(tag); for (const k in attr) k.startsWith('on') ? (e[k] = attr[k]) : k === 'style' ? (e.style.cssText = attr[k]) : e.setAttribute(k, attr[k]); e.append(...figli.filter((f) => f != null)); return e; };
const memoria = { leggi(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, scrivi(k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; /* navigazione privata o memoria piena */ } } };

// il tabellone scelto: nome, colori della pagina e delle auto
function vesti(nome, edizione) { scegliTabellone(nome, edizione); const t = TABELLONI[tavola.nome]; COLORI = t.auto; document.body.classList.toggle('bay', tavola.nome === 'bay'); document.body.classList.toggle('mondi3', tavola.nome === 'mondi3'); $('titolo').replaceChildren(...(tavola.nome === 'bay' ? [...t.titolo].map((l, i) => el('span', { class: 'l' + (i % 4) }, l)) : [t.titolo])); $('titolo').setAttribute('aria-label', t.titolo); }
vesti(memoria.leggi('albergoTabellone') || 'mondi');
let scena, partita = null, viva = 0, ritmo = 1, salta = null;
try { scena = new Scena($('scena')); $('attesa').hidden = true; } catch (e) { console.error(e); $('attesa').textContent = 'Questo browser non riesce a mostrare il 3D. Prova con Chrome, Edge, Firefox o Safari aggiornati.'; }

const G = (p) => partita.s.giocatori[p];
const tinta = (p) => `--c:${COLORI[G(p).colore].c};--i:${COLORI[G(p).colore].i}`;
const mondo = (id) => MONDI[id];
// pausa che si può saltare toccando il pannello
const pausa = (ms) => new Promise((ok) => { const t = setTimeout(fine, ms / ritmo); function fine() { clearTimeout(t); salta = null; ok(); } salta = fine; });
const tempoLettura = (t) => 900 + t.length * 32;

function aggiorna() {
  $('giocatori').replaceChildren(...partita.s.giocatori.map((g, p) => el('div', { class: 'g' + (p === partita.s.turno ? ' attivo' : '') + (g.fuori ? ' fuori' : ''), style: tinta(p) }, el('b', {}, g.nome), el('strong', {}, g.fuori ? 'Bancarotta' : soldi(g.soldi)))));
}
let tAvviso; function avviso(testo, p = null, ms = 1700) { const a = $('avviso'); a.style.cssText = p === null ? '' : tinta(p); a.textContent = testo; a.classList.add('su'); clearTimeout(tAvviso); tAvviso = setTimeout(() => a.classList.remove('su'), ms / ritmo); }

// ---------- dadi
const PUNTI = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
const GIRA = { 1: [0, 0], 6: [0, 180], 2: [0, -90], 5: [0, 90], 3: [-90, 0], 4: [90, 0] };
const FACCIA = { verde: ['#1f9d63', '✓'], rosso: ['#d42a35', '✕'], regalo: ['#a63fc4', 'A'], doppio: ['#ef7d1a', '×2'] };
function dado(permesso) {
  const c = el('div', { class: 'cubo' + (permesso ? ' permesso' : '') }), ordine = ['verde', 'verde', 'rosso', 'regalo', 'verde', 'doppio'];
  for (let n = 1; n <= 6; n++) { const f = el('i', { class: 'f' + n }); if (permesso) { f.style.background = FACCIA[ordine[n - 1]][0]; f.textContent = FACCIA[ordine[n - 1]][1]; } else PUNTI[n].forEach((q) => f.append(el('u', { style: `grid-area:${Math.ceil(q / 3)}/${((q - 1) % 3) + 1}` }))); c.append(f); }
  const d = el('div', { class: 'dado' }, c);
  d.lancia = async (esito) => { const n = permesso ? ordine.indexOf(esito) + 1 : esito, [x, y] = GIRA[n]; suona('dado'); const fine = `rotateX(${x - 14}deg) rotateY(${y + (Math.abs(x) ? 0 : 16)}deg) rotateZ(${Math.abs(x) ? 14 : 0}deg)`; await c.animate([{ transform: `translateY(-26px) rotateX(${x - 734}deg) rotateY(${y + 1096}deg) rotateZ(0deg)` }, { transform: fine }], { duration: 950 / ritmo, easing: 'cubic-bezier(.2,.8,.3,1)' }).finished; c.style.transform = fine; };
  return d;
}

// ---------- pannello: mostra(p, titolo, testo, pulsanti, dado)
function mostra(p, titolo, testo = '', azioni = [], d = null) {
  const q = $('pannello'); q.hidden = false; q.className = (d ? '' : 'senza') + (azioni.length === 1 ? ' uno' : ''); q.style.cssText = p === null ? '' : tinta(p);
  q.replaceChildren(...[d, el('div', {}, el('h2', {}, titolo), testo && el('p', {}, testo)), azioni.length ? el('div', { class: 'azioni' }, ...azioni) : null].filter(Boolean));
}
const pulsante = (testo, f, { sotto = '', grande = false, id = null, off = false, premuto = null } = {}) => { const b = el('button', { type: 'button', class: (grande ? 'grande' : '') + (id ? ' mondo' : ''), onclick: f }, testo, sotto && el('small', {}, sotto)); if (id) b.style.setProperty('--m', scuro(mondo(id).colore)); if (premuto !== null) b.setAttribute('aria-pressed', premuto); b.disabled = off; return b; };
const scuro = (c) => { const n = parseInt(c.slice(1), 16); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v * 0.72).toString(16).padStart(2, '0')).join(''); };
const aspetta = (f) => new Promise((ok) => f(ok));
async function racconta(p, titolo, testo = '', d = null, extra = 0) { mostra(p, titolo, testo, [], d); await pausa((G(p).cpu ? 0.75 : 1) * tempoLettura(titolo + testo) + extra); }

// ---------- le domande ai giocatori
const DOMANDE = {
  lancia: (p, d) => aspetta((ok) => { scena.tutto(); mostra(p, `${G(p).nome}, tocca a te!`, d.parchi.length ? 'Puoi completare un albergo con il suo parco giochi, poi tira il dado.' : 'Tira il dado e parti.', [pulsante('Tira il dado', () => ok({}), { grande: true }), ...d.parchi.map((id) => pulsante(`Costruisci ${mondo(id).parcoNome}`, () => ok({ parco: id }), { id, sotto: `${mondo(id).nome}: ${soldi(mondo(id).parco)}` }))], dado()); }),
  notti: (p, d) => aspetta((ok) => { suona('campanello'); mostra(p, `Benvenuto ${mondo(d.id).dove}!`, `${mondo(d.id).albergo} è di ${G(d.padrone).nome}. Una notte costa ${soldi(partita.prezzoNotte(d.id))}. Tira il dado: quante notti resti?`, [pulsante('Tira il dado delle notti', () => ok({}), { grande: true })], dado()); }),
  compra: (p, d) => aspetta((ok) => mostra(p, 'Terreno in vendita', `Hai ${soldi(G(p).soldi)}. Quale terreno vuoi comprare?`, [...d.mondi.map((m) => pulsante(mondo(m.id).nome, () => ok(m.id), { id: m.id, sotto: m.da === null ? `Costa ${soldi(m.costo)}, una notte da ${soldi(mondo(m.id).notte[0])}` : `Lo prendi a ${G(m.da).nome} per ${soldi(m.costo)}` })), pulsante('Non compro', () => ok(null))])),
  permesso: (p, d) => aspetta((ok) => {
    const uno = (id) => { scena.guarda(scena.piazzole[id][0].position, 24); const gia = partita.s.mondi[id].edifici, max = mondo(id).edifici.length - gia, a = [];
      for (let n = 1; n <= max; n++) { const costo = partita.costoEdifici(id, n); a.push(pulsante(n === 1 ? mondo(id).pezzi[gia] : `${n} edifici insieme`, () => ok({ id, n }), { id, sotto: soldi(costo), off: costo > G(p).soldi })); }
      mostra(p, `Costruire ${mondo(id).dove}`, `Che cosa chiedi al Comune? Hai ${soldi(G(p).soldi)}. Se esce ×2 paghi il doppio!`, [...a, d.mondi.length > 1 ? pulsante('Altro terreno', tutti) : null, pulsante('Non costruisco', () => ok(null))].filter(Boolean), dado(true)); };
    const tutti = () => mostra(p, 'Permesso di costruire', 'Su quale terreno?', [...d.mondi.map((id) => pulsante(mondo(id).nome, () => uno(id), { id, sotto: `Prossimo: ${soldi(partita.costoEdifici(id, 1))}` })), pulsante('Non costruisco', () => ok(null))]);
    d.mondi.length === 1 ? uno(d.mondi[0]) : tutti();
  }),
  ingresso: (p, d) => aspetta((ok) => {
    let id = d.mondi[0], k = 0; const fine = (r) => { scena.evidenzia([]); scena.suCasella = null; ok(r); };
    const fai = () => { const posti = d.posti[id], c = posti[k], altro = confinanti(c).find((x) => x !== id), di = altro && partita.s.mondi[altro].di; scena.evidenzia(posti, c); scena.guarda(scena.casella(c), 27); scena.suCasella = (x) => { k = posti.indexOf(x); fai(); };
      mostra(p, d.costo ? `Un ingresso per ${mondo(id).nome}: ${soldi(d.costo)}` : 'Un ingresso in regalo!', `Tocca un cerchio sulla strada. ${di != null && di !== p ? `Qui blocchi ${mondo(altro).nome}, di ${G(di).nome}!` : 'Chi si ferma lì paga le notti.'}`, [...(d.mondi.length > 1 ? d.mondi.map((x) => pulsante(mondo(x).nome, () => { id = x; k = 0; fai(); }, { id: x, premuto: x === id })) : []), pulsante('◀ Prima', () => { k = (k + posti.length - 1) % posti.length; fai(); }), pulsante('Mettilo qui', () => fine({ id, casella: c }), { grande: true }), pulsante('Dopo ▶', () => { k = (k + 1) % posti.length; fai(); }), pulsante('No, grazie', () => fine(null))]); };
    fai();
  }),
  regalo: (p, d) => aspetta((ok) => mostra(p, 'Costruzione in regalo!', 'Scegli dove: è gratis.', [...d.mondi.map((id) => pulsante(mondo(id).nome, () => ok(id), { id, sotto: partita.finiti(id) ? mondo(id).parcoNome : mondo(id).pezzi[partita.s.mondi[id].edifici] })), pulsante('Non costruisco', () => ok(null))])),
  vendi: (p, d) => aspetta((ok) => mostra(p, 'I soldi non bastano', `Devi pagare ${soldi(d.debito)} ma hai ${soldi(G(p).soldi)}. Scegli che cosa mettere all'asta.`, d.mondi.map((id) => pulsante(mondo(id).nome, () => ok(id), { id, sotto: id === d.permesso ? 'Se lo vendi non paghi il permesso' : `Vale ${soldi(partita.valore(id))}` })))),
  offri: (p, d) => aspetta((ok) => { const v = [d.minimo, d.minimo + 400, d.minimo + 900, d.minimo + 1900].filter((x) => x <= d.max); mostra(p, `Asta: ${mondo(d.id).nome}. ${G(p).nome}, quanto offri?`, `${d.capo === null ? 'Nessuna offerta ancora' : `${G(d.capo).nome} offre ${soldi(d.offerta)}`}. L'albergo vale ${soldi(partita.valore(d.id))}, tu hai ${soldi(d.max)}.`, [...v.map((x) => pulsante(soldi(x), () => ok(x))), pulsante('Passo', () => ok(0), { grande: true })]); }),
};

// ---------- quello che succede
const EVENTI = {
  salva: () => { if (!memoria.scrivi('albergoPartita', partita.s) && !avvisato) { avvisato = true; avviso('Questo browser non riesce a salvare: la partita vale finché la pagina resta aperta', null, 6000); } },
  turno: async ({ p }) => { scena.turno = p; aggiorna(); scena.tutto(); avviso(`Tocca a ${G(p).nome}`, p); await pausa(900); },
  dado: async ({ p, n }) => { let d = document.querySelector('#pannello .dado'); if (!d || d.querySelector('.permesso')) d = dado(); mostra(p, `${G(p).nome} tira il dado…`, '', [], d); await d.lancia(n); mostra(p, `È uscito ${n}!`, n === 6 ? 'Con il 6, dopo, giochi ancora.' : '', [], d); await pausa(650); },
  ancora: ({ p }) => { avviso('Hai fatto 6: giochi ancora!', p); return pausa(1100); },
  muovi: async ({ p, da, via, saltate }) => { suona('auto'); if (saltate) avviso('Casella occupata: avanti fino alla prossima!', p); await scena.muoviAuto(p, da, via); },
  banca: async ({ p, soldi: q }) => { suona('soldi'); aggiorna(); avviso(`La banca ti dà ${soldi(q)}`, p); scena.coriandoli(scena.punto(7, 3), 40); await pausa(1200); },
  comune: async ({ p }) => { avviso('Hai passato il Comune', p); await pausa(900); },
  ingresso: async ({ p, id, casella, costo }) => { aggiorna(); suona('si'); const o = scena.mettiIngresso(id, casella, COLORI[G(p).colore].c); await scena.sorgi(o, id); await racconta(p, `Nuovo ingresso per ${mondo(id).nome}!`, costo ? `Pagato ${soldi(costo)}.` : 'Era gratis.'); },
  sosta: async ({ p, padrone, id, notti, prezzo, totale }) => { const d = document.querySelector('#pannello .dado') || dado(); mostra(p, `${G(p).nome} dorme ${mondo(id).dove}…`, '', [], d); await d.lancia(notti); mostra(p, `${notti} ${notti === 1 ? 'notte' : 'notti'} ${mondo(id).dove}`, `Una notte costa ${soldi(prezzo)}.`, [], d);
    await scena.soggiorno(p, id, notti, (n) => { suona('notte'); avviso(`Notte ${n}: ${n} × ${soldi(prezzo)} = ${soldi(n * prezzo)}`, padrone, 1500); }); await racconta(p, `Il conto: ${soldi(totale)}`, `${G(p).nome} paga ${G(padrone).nome}.`, d); },
  pagato: async ({ p, a, dato, manca }) => { aggiorna(); if (dato) suona(a === null ? 'paga' : 'soldi'); if (manca) await racconta(p, 'I soldi sono finiti', `Pagato ${soldi(dato)}, mancavano ${soldi(manca)}.`); },
  bancarotta: async ({ p, senzaBanca }) => { aggiorna(); scena.auto[p].visible = false; scena.ombra(); suona('crollo'); await racconta(p, `${G(p).nome} è in bancarotta`, senzaBanca ? 'Restano in due: da adesso la banca non dà più soldi.' : 'La sua macchina torna in garage.', null, 900); },
  comprato: async ({ p, id, da, costo }) => { aggiorna(); suona('soldi'); scena.padrone(id, partita.s.mondi[id]); scena.guarda(scena.piazzole[id][0].position, 20); await racconta(p, `Il terreno ${mondo(id).dove} è di ${G(p).nome}!`, da === null ? `Terreno comprato per ${soldi(costo)}. Dal prossimo turno puoi costruire.` : `${G(da).nome} riceve ${soldi(costo)} e deve cedere il terreno.`); },
  permesso: async ({ p, id, n, faccia, costo }) => { const d = dado(true); mostra(p, 'Che cosa dirà il Comune?', `${n} ${n === 1 ? 'edificio' : 'edifici'} ${mondo(id).dove}`, [], d); await pausa(400); await d.lancia(faccia); suona(faccia === 'rosso' ? 'no' : 'si');
    const [t, s] = { verde: ['Permesso concesso!', `Paghi ${soldi(costo)}.`], rosso: ['Permesso rifiutato!', 'Riprova sulla prossima casella con il casco.'], regalo: ['Costruisci gratis!', 'Offre il Comune.'], doppio: ['Concesso, ma paghi il doppio!', `Il conto è ${soldi(costo)}.`] }[faccia]; await racconta(p, t, s, d); },
  costruito: async ({ p, id, da, n }) => { aggiorna(); for (let i = da; i < da + n; i++) { if (!i) scena.padrone(id, { ...partita.s.mondi[id], di: null }); suona('costruisci'); mostra(p, mondo(id).pezzi[i], `Si costruisce ${mondo(id).dove}!`); await scena.sorgi(scena.mettiEdificio(id, i), id); } scena.padrone(id, partita.s.mondi[id]); scena.coriandoli(scena.piazzole[id][0].position); const m = partita.finiti(id); await racconta(p, `${mondo(id).albergo}: ${partita.stelle(id)} ${partita.stelle(id) === 1 ? 'stella' : 'stelle'}`, `Adesso una notte costa ${soldi(partita.prezzoNotte(id))}.${m && !partita.s.mondi[id].parco ? ' Manca solo il parco giochi!' : ''}`); },
  parco: async ({ p, id, costo }) => { aggiorna(); suona('costruisci'); await scena.sorgi(scena.mettiParco(id), id); scena.padrone(id, partita.s.mondi[id]); suona('festa'); scena.coriandoli(scena.piazzole[id][0].position, 140); await racconta(p, `${mondo(id).albergo} è completo!`, `C'è ${mondo(id).parcoNome}. Una notte costa ${soldi(partita.prezzoNotte(id))}.`); },
  asta: async ({ p, id }) => { suona('campanello'); scena.guarda(scena.piazzole[id][0].position, 22); await racconta(p, `All'asta il terreno ${mondo(id).dove}!`, `Lo vende ${G(p).nome}. Vale ${soldi(partita.valore(id))}.`); },
  offerta: async ({ p, offerta }) => { avviso(`${G(p).nome} offre ${soldi(offerta)}`, p); await pausa(800); },
  passa: async ({ p }) => { avviso(`${G(p).nome} passa`, p, 900); await pausa(500); },
  venduto: async ({ p, a, id, offerta }) => { aggiorna(); suona('soldi'); scena.padrone(id, partita.s.mondi[id], partita.s); await racconta(a, `Venduto! Adesso è di ${G(a).nome}`, `${G(p).nome} riceve ${soldi(offerta)}.`); },
  demolito: async ({ p, id }) => { suona('crollo'); await scena.crolla(id); scena.padrone(id, partita.s.mondi[id]); await racconta(p, 'Nessuno ha fatto offerte', `Il terreno ${mondo(id).dove} torna in vendita.`); },
  niente: async ({ p, tipo, perche }) => racconta(p, NOMI_TIPO[tipo], perche),
  fine: async ({ vincitore }) => { memoria.scrivi('albergoPartita', null); memoria.scrivi('albergoPartitaId', null); aggiorna(); $('pannello').hidden = true; scena.tutto(); suona('festa'); avviso(`Ha vinto ${G(vincitore).nome}!`, vincitore, 6000); for (let i = 0; i < 4; i++) scena.coriandoli(scena.punto(i * 8 + 4, 0), 160); await pausa(2600);
    const ordine = partita.s.giocatori.map((g, p) => p).sort((a, b) => (b === vincitore) - (a === vincitore) || partita.patrimonio(b) - partita.patrimonio(a));
    foglio(el('h2', {}, `Ha vinto ${G(vincitore).nome}!`), el('p', {}, partita.s.giri ? 'La partita breve la vince chi ha di più, contando soldi, terreni e alberghi.' : 'È il proprietario di alberghi più bravo di tutta l\'isola.'), el('div', { class: 'finale' }, ...ordine.map((p) => el('div', { style: tinta(p) }, el('span', {}, G(p).nome), el('span', {}, G(p).fuori ? 'Bancarotta' : soldi(partita.patrimonio(p)))))), el('div', { class: 'fila' }, el('button', { onclick: () => { $('foglio').close(); alMenu(); } }, 'Un\'altra partita'))); },
};

function avvia(stato) {
  const io3 = ++viva, fermo = new Promise(() => {}), ok = (f) => async (...a) => { await attesaVisita; if (io3 !== viva) return fermo; const r = await f(...a); return io3 !== viva ? fermo : r; };
  document.body.classList.remove('in-menu'); $('barra').hidden = false; scena.vetrina = false; scena.misura(); scena.azzera(); scena.luce(0); scena.meta.a = 0;
  nomiAnimali = daScoprire(); partita = new Partita(stato, {
    scegli: ok(async (p, d) => { if (!G(p).cpu) return DOMANDE[d.tipo](p, d); if (d.tipo === 'lancia') mostra(p, `Gioca ${G(p).nome}`, 'Il computer sta pensando…', [], dado()); await pausa(d.tipo === 'offri' ? 350 : 700); return decide(partita, p, d); }),
    evento: ok((t, d) => EVENTI[t](d)),
  });
  scena.turno = stato.turno; scena.prepara(stato, stato.giocatori.map((g) => COLORI[g.colore].c)); scena.tutto(); aggiorna(); partita.gioca();
}

// ---------- menu
// cambia tabellone: l'isola si rimonta, quindi prima si mostra l'attesa
async function cambia(nome, edizione = EDIZIONE) {
  if (nome === tavola.nome && edizione === tavola.edizione) return; viva++; partita = null; $('attesa').hidden = false; $('menu').inert = true; await new Promise((ok) => setTimeout(ok, 60));
  vesti(nome, edizione); memoria.scrivi('albergoTabellone', nome); scena.monta(); $('attesa').hidden = true; $('menu').inert = false; disegnaTavole(); disegnaPosti();
}
function disegnaTavole() {
  $('tavole').replaceChildren(...Object.entries(TABELLONI).map(([k, t]) => { const n = el('input', { type: 'radio', name: 'tavola', value: k, id: 'tavola-' + k }); n.checked = k === tavola.nome; n.onchange = async () => { suona('si'); tieniPosti(); await cambia(k); alMenu(); $('tavola-' + k).focus(); }; return el('label', { class: k }, n, el('span', {}, el('b', {}, t.nome), el('small', {}, t.luoghi))); }));
}
const leggiPosti = () => COLORI.map((c, i) => ({ nome: $('nome' + i).value.trim(), tipo: document.querySelector(`[name=tipo${i}]:checked`).value }));
const tieniPosti = () => memoria.scrivi('albergoPosti', leggiPosti());
function alMenu() {
  if (tavola.edizione !== EDIZIONE) return void cambia(tavola.nome).then(alMenu); // dopo una partita con i prezzi di prima
  nomiAnimali = daScoprire();
  viva++; salta = null; $('pannello').hidden = true; $('barra').hidden = true; $('avviso').classList.remove('su'); document.body.classList.add('in-menu'); $('b-continua').hidden = !salvata(); contaSalvate();
  // sullo sfondo, l'isola con tutti gli alberghi
  const st = nuovoStato([0, 1, 2, 3].map((c) => ({ nome: '', colore: c }))); let q = 0; for (const id in MONDI) st.mondi[id] = { di: q++ % 4, edifici: MONDI[id].edifici.length, parco: true }; st.ingressi = {}; for (const id in MONDI) { const c = casellePerMondo(id).filter((x) => !(x in st.ingressi)); st.ingressi[c[Math.floor(c.length / 2)]] = id; } st.giocatori.forEach((g, i) => (g.casella = [3, 9, 18, 28][i]));
  scena.evidenzia([]); scena.prepara(st, COLORI.map((c) => c.c)); scena.azzera(); scena.vetrina = true; scena.misura(); const largo = innerWidth > 820; Object.assign(scena.meta, { x: largo ? -9 * scena.S : 0, y: 0, z: scena.S, d: scena.lontano * (largo ? 0.92 : 1), e: 0.6 });
}
const salvata = () => { const s = memoria.leggi('albergoPartita'); return s && s.v === 2 && !s.fine && s.giocatori?.length > 1 ? s : null; };
// ---------- partite salvate
// La partita in corso si salva da sola a ogni turno (albergoPartita). Qui stanno quelle messe da parte: [{ n, partita, nome, quando, stato }]
const QUANTE = 12; let avvisato = false;
const buona = (s) => s && s.v === 2 && s.giocatori?.length > 1 && s.mondi;
const salvate = () => { const l = memoria.leggi('albergoSalvate'); return Array.isArray(l) ? l.filter((q) => buona(q?.stato)) : []; };
const partitaId = () => { let n = memoria.leggi('albergoPartitaId'); if (!n) memoria.scrivi('albergoPartitaId', (n = Date.now())); return n; };
const contaSalvate = () => { const n = salvate().length; $('b-salvate').textContent = n ? `Partite salvate (${n})` : 'Partite salvate'; };
// il primo numero libero: "Salvataggio 1", "Salvataggio 2"…
const nomeNuovo = (l) => { let n = 1; while (l.some((q) => q.nome.toLowerCase() === `salvataggio ${n}`)) n++; return `Salvataggio ${n}`; };
const nomeSolito = (s) => s.giocatori.map((g) => g.nome).join(', ').slice(0, 60);
const data = (n) => new Date(n).toLocaleString('it-IT', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
// stessa partita e stesso nome: si aggiorna la riga di prima, senza riempire l'elenco di copie. Con il massimo raggiunto non cancella nulla: dice "piena"
function mettiDaParte(nome) {
  const s = salvata(); if (!s) return 'vuota'; const id = partitaId(), l = salvate(), i = l.findIndex((q) => q.partita === id && q.nome === nome), riga = { n: Date.now(), partita: id, nome, quando: Date.now(), stato: s };
  if (i >= 0) l.splice(i, 1); else if (l.length >= QUANTE) return 'piena'; return memoria.scrivi('albergoSalvate', [riga, ...l]) ? 'fatto' : 'no';
}
// prima di cominciare o riprendere un'altra partita, quella in corso va nell'elenco, se non c'è già uguale
function nonPerdere() { const s = salvata(); if (!s || s.giocatori.every((g) => g.casella < 0)) return 'fatto'; const id = partitaId(), testo = JSON.stringify(s); if (salvate().some((q) => q.partita === id && JSON.stringify(q.stato) === testo)) return 'fatto'; return mettiDaParte(`${nomeSolito(s)} (in sospeso)`); }
const PERCHE = { piena: `L'elenco è pieno: ci stanno ${QUANTE} partite. Cancellane una e riprova.`, no: 'Questo browser non riesce a salvare. Succede nella navigazione privata o quando la memoria è piena.', vuota: 'Non c\'è ancora niente da salvare: aspetta l\'inizio del turno.' };
async function riprendiSalvata(q) {
  const esito = nonPerdere(); if (esito !== 'fatto') { avviso(PERCHE[esito], null, 5000); return elencoSalvate(PERCHE[esito]); }
  const s = structuredClone(q.stato); $('foglio').close(); suona('si'); if (document.body.classList.contains('in-menu')) tieniPosti(); memoria.scrivi('albergoPartitaId', q.partita); memoria.scrivi('albergoPartita', s); await cambia(s.tabellone || 'mondi', s.edizione || 1); avvia(s);
}
function elencoSalvate(detto = '') {
  const inGioco = !document.body.classList.contains('in-menu') && partita && !partita.s.fine, l = salvate(), pezzi = [el('h2', {}, inGioco ? 'Salva la partita' : 'Partite salvate')];
  if (inGioco) {
    const n = el('input', { type: 'text', id: 'nome-salvataggio', maxlength: 60, autocomplete: 'off' }); n.value = nomeNuovo(l); const mia = l.find((q) => q.partita === partitaId()), salva = (nome) => { const r = mettiDaParte(nome); if (r === 'fatto') { suona('soldi'); avviso(`Salvata: ${nome}`); } elencoSalvate(r === 'fatto' ? `Fatto! Partita salvata: ${nome}.` : PERCHE[r]); };
    const f = el('form', { class: 'nuovo-salvataggio' }, el('label', {}, 'Nome del salvataggio', n), el('button', { class: 'grande' }, 'Salva'), mia ? el('button', { type: 'button', onclick: () => salva(mia.nome) }, `Aggiorna ${mia.nome}`) : null);
    f.onsubmit = (e) => { e.preventDefault(); salva(n.value.trim() || nomeNuovo(l)); };
    pezzi.push(el('p', {}, 'Scegli il nome che vuoi e premi Salva. Puoi fare più salvataggi della stessa partita e tornare a quello che preferisci. Si riprende dall\'inizio del turno.'), f);
  }
  pezzi.push(el('p', { role: 'status' }, el('b', {}, detto)));
  if (l.length) pezzi.push(el('ul', { class: 'partite' }, ...l.map((q) => {
    const s = q.stato, cancella = el('button', { 'aria-label': `Cancella ${q.nome}` }, 'Cancella'); let sicuro = false;
    cancella.onclick = () => { if (!sicuro) { sicuro = true; cancella.textContent = 'Cancello davvero?'; return; } memoria.scrivi('albergoSalvate', salvate().filter((x) => x.n !== q.n)); contaSalvate(); elencoSalvate('Partita cancellata.'); };
    return el('li', {}, el('div', {}, el('b', {}, q.nome), el('small', {}, `${TABELLONI[s.tabellone || 'mondi'].nome}, ${data(q.quando)}`), el('small', {}, s.giocatori.map((g) => `${g.nome} ${g.fuori ? 'in garage' : soldi(g.soldi)}`).join(', '))), el('button', { class: 'grande', onclick: () => riprendiSalvata(q) }, 'Riprendi'), cancella);
  }))); else if (!inGioco) pezzi.push(el('p', {}, 'Qui trovi le partite che salvi. Mentre giochi premi il pulsante Salva, in alto.'));
  pezzi.push(el('p', {}, 'Le partite restano in questo browser, su questo dispositivo.')); foglio(...pezzi);
}
const macchinina = (c) => { const d = el('div'); d.innerHTML = `<svg viewBox="0 0 60 30" aria-hidden="true"><path d="M3 20l2-7 12-3 8-5h12l7 6 11 3 3 6-2 3H5z" fill="${c}" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><path d="M22 11l5-4h8l5 4z" fill="#bfe0f2"/><circle cx="16" cy="23" r="5.500" fill="#17171c" stroke="#fff" stroke-width="2"/><circle cx="46" cy="23" r="5.500" fill="#17171c" stroke="#fff" stroke-width="2"/></svg>`; return d.firstChild; };
const livelloScelto = () => document.querySelector('[name=livello]:checked')?.value || 'normale';
// la scelta del livello serve solo se gioca almeno un computer
function mostraLivello() { $('livello').hidden = !leggiPosti().some((q) => q.tipo === 'cpu'); }
{ const v = memoria.leggi('albergoLivello');
  $('livelli').replaceChildren(...Object.entries(LIVELLI).map(([k, t]) => { const n = el('input', { type: 'radio', name: 'livello', value: k, id: 'l-' + k }); n.checked = k === (LIVELLI[v] ? v : 'normale'); n.onchange = () => memoria.scrivi('albergoLivello', k); return el('label', {}, n, el('span', {}, t)); })); }
function disegnaPosti() {
  const v = memoria.leggi('albergoPosti') || [];
  $('posti').replaceChildren(...COLORI.map((c, i) => { const tipo = v[i]?.tipo || (i < 2 ? 'persona' : 'vuoto'); const r = el('div', { class: 'posto' + (tipo === 'vuoto' ? ' vuoto' : '') }, macchinina(c.c), el('input', { type: 'text', id: 'nome' + i, maxlength: 14, 'aria-label': `Nome, ${NOME_AUTO} ${c.nome}`, autocomplete: 'off', placeholder: `${NOME_AUTO} ${c.nome}` }), el('div', { class: 'sceglie', role: 'group', 'aria-label': `Chi guida la ${NOME_AUTO} ${c.nome}` }, ...[['persona', 'Persona'], ['cpu', 'Computer'], ['vuoto', 'Nessuno']].map(([k, t]) => { const n = el('input', { type: 'radio', name: 'tipo' + i, value: k, id: `t${i}-${k}` }); n.checked = k === tipo; n.onchange = () => { r.classList.toggle('vuoto', k === 'vuoto'); mostraLivello(); if (k === 'cpu') $('livello').scrollIntoView({ block: 'end', behavior: 'smooth' }); }; return el('label', {}, n, el('span', {}, t)); }))); r.querySelector('input').value = v[i]?.nome || ''; return r; }), el('p', { class: 'chi' }, 'Comincia il primo della lista: di solito il più giovane.'));
  mostraLivello();
}
$('iscrizione').onsubmit = (e) => {
  e.preventDefault(); const posti = leggiPosti(); memoria.scrivi('albergoPosti', posti);
  const chi = posti.map((q, i) => ({ nome: q.nome || `${NOME_AUTO} ${COLORI[i].nome}`, colore: i, cpu: q.tipo === 'cpu', usa: q.tipo !== 'vuoto' })).filter((q) => q.usa);
  if (chi.length < 2) { avviso('Servono almeno due giocatori'); return; }
  const esito = nonPerdere(); if (esito === 'piena') return elencoSalvate(PERCHE.piena); memoria.scrivi('albergoPartitaId', Date.now()); // la partita di prima non si perde
  suona('si'); avvia(nuovoStato(chi, { giri: +document.querySelector('[name=durata]:checked').value, livello: livelloScelto() }));
};
$('b-continua').onclick = async () => { const s = salvata(); if (s) { suona('si'); tieniPosti(); await cambia(s.tabellone || 'mondi', s.edizione || 1); avvia(s); } };

// ---------- fogli: regole, elenco degli alberghi, atto di proprietà
function foglio(...c) { $('foglio-dentro').replaceChildren(...c); $('foglio').open || $('foglio').showModal(); $('foglio-dentro').scrollTop = 0; }
$('foglio-chiudi').onclick = () => $('foglio').close();
$('foglio').onclick = (e) => { if (e.target === $('foglio')) $('foglio').close(); };
const stelle = (n) => el('span', { class: 'st', 'aria-label': `${n} stelle` }, '★'.repeat(n));
function atto(id) {
  const m = mondo(id), s = partita?.s.mondi[id] || { di: null, edifici: 0 }, ora = partita ? partita.stelle(id) : 0, riga = (a, b) => el('tr', {}, el('td', {}, a), el('td', {}, soldi(b)));
  const t = el('div', { class: 'atto' }, el('header', {}, el('b', {}, m.albergo), `${m.nome}. ${s.di === null ? 'Terreno in vendita' : `È di ${G(s.di).nome}`}`), el('div', { class: 'due' }, el('table', {}, riga('Terreno', m.terreno), riga('Preso a un altro', m.terreno / 2), riga('Un ingresso', m.ingresso), ...m.pezzi.map((n, i) => riga(`${i + 1}. ${n}`, m.edifici[i])), riga('Parco giochi', m.parco)), el('table', {}, el('tr', {}, el('th', {}, 'Notti'), ...[1, 2, 3, 4, 5, 6].map((n) => el('th', {}, String(n)))), ...m.notte.map((q, i) => el('tr', { class: i + 1 === ora ? 'ora' : '' }, el('td', {}, stelle(i + 1)), ...[1, 2, 3, 4, 5, 6].map((n) => el('td', {}, soldi(q * n))))))));
  t.style.setProperty('--m', scuro(m.colore)); const b = el('button', { onclick: elenco }, 'Tutti gli alberghi'); b.style.marginTop = '14px'; foglio(t, b);
}
function elenco() { foglio(el('h2', {}, 'Gli alberghi dell\'isola'), el('div', { class: 'atti' }, ...Object.keys(MONDI).map((id) => { const s = partita?.s.mondi[id], b = el('button', { onclick: () => atto(id) }, el('b', {}, mondo(id).nome), mondo(id).albergo, el('br'), !s || s.di === null ? `In vendita a ${soldi(mondo(id).terreno)}` : `Di ${G(s.di).nome}, stelle: ${partita.stelle(id)}`); b.style.setProperty('--m', scuro(mondo(id).colore)); return b; }))); }
const regole = () => { const d = el('div'); d.innerHTML = regolamento({ MONDI, ICONE, TINTE, NOME_AUTO, PAGA_BANCA, soldi }); foglio(d); };

$('b-regole').onclick = $('b-regole2').onclick = regole; $('b-atti').onclick = elenco; $('b-esci').onclick = alMenu;
// ---------- a piedi, in macchina, mappa
// durante la visita la partita aspetta: gli eventi ripartono quando si torna al gioco
let attesaVisita = null, riprendi = null, daMenu = false, notteVisita = false;
const nomeLuogo = (id) => (MONDI[id] ? mondo(id).nome : { comune: 'Il Comune', banca: 'La Banca', fontana: 'La fontana' }[id]);
function iniziaVisita(dove) {
  if (scena.visita) return; daMenu = document.body.classList.contains('in-menu'); attesaVisita = new Promise((ok) => { riprendi = ok; }); notteVisita = false; $('v-notte').setAttribute('aria-pressed', false);
  document.body.classList.remove('in-menu'); document.body.classList.add('in-visita'); $('visita').hidden = false; $('v-fine').textContent = daMenu ? 'Torna al menu' : 'Torna al gioco'; scena.iniziaVisita(dove); barraVisita(); suona('si');
}
function finisciVisita() {
  if (!scena.visita) return; scena.finisciVisita(); if (notteVisita) scena.luce(0); document.body.classList.remove('in-visita'); $('visita').hidden = true; viaAnimale(); if (daMenu) document.body.classList.add('in-menu'); attesaVisita = null; riprendi(); (daMenu ? $('b-esplora') : $('b-visita')).focus();
}
let qui = {};
function targhetta(q) { // dove si trova il pupazzetto
  qui = q; const w = MONDI[q.id], s = !daMenu && w && partita ? partita.s.mondi[q.id] : null; $('visita').style.setProperty('--c', w ? w.colore : '#fff');
  const cosa = !w ? nomeLuogo(q.id) || 'Per strada' : typeof q.i === 'number' ? w.pezzi[q.i] : q.i === 'parco' ? w.parcoNome[0].toUpperCase() + w.parcoNome.slice(1) : w.nome;
  const chi = s ? (s.di === null ? `Terreno in vendita a ${soldi(w.terreno)}.` : `Di ${G(s.di).nome}${s.edifici ? `, una notte costa ${soldi(partita.prezzoNotte(q.id))}` : ''}.`) : '';
  $('visita').querySelector('h2').textContent = cosa; $('visita').querySelector('p').textContent = [w && cosa !== w.nome ? `${w.nome}.` : '', chi, q.stanza ? 'Guardati intorno, poi esci dalla porta.' : scena.visita?.volo ? 'Trascina per girare intorno.' : matchMedia('(pointer: coarse)').matches ? 'Tocca dove vuoi andare, trascina per guardare.' : 'Cammina con le frecce o cliccando, trascina per guardare.'].filter(Boolean).join(' ');
  $('v-porta').hidden = !(q.entra || q.stanza) || scena.visita?.volo; $('v-porta').textContent = q.stanza ? 'Esci' : 'Entra';
}
const barraVisita = () => { $('v-piedi').hidden = !scena.visita.volo; targhetta(qui); };
const porta = () => { const v = scena.visita; if (!v || v.volo) return; if (qui.stanza) { v.esci(); suona('auto'); } else if (qui.entra) { v.entra(qui.id, qui.i); suona('campanello'); } };
$('v-porta').onclick = porta; $('v-fine').onclick = finisciVisita; $('v-mappa').onclick = () => mappa(); $('b-visita').onclick = () => iniziaVisita(scena.auto[scena.turno] ? luogoAttuale() : 'fontana'); $('b-esplora').onclick = () => iniziaVisita('fontana');
$('v-piedi').onclick = () => { scena.visita.volo = false; barraVisita(); };
$('v-notte').onclick = async (e) => { notteVisita = !notteVisita; e.currentTarget.setAttribute('aria-pressed', notteVisita); const n = notteVisita; await scena.tempo(0.8, (t) => { if (scena.visita && n === notteVisita) scena.luce(n ? t : 1 - t); }); };
// si parte dal luogo più vicino alla macchina di turno
function luogoAttuale() { const p = scena.auto[scena.turno].position; let m = 1e9, r = 'fontana'; for (const id in MONDI) { const d = scena.piazzole[id][0].position.distanceTo(p); if (d < m) { m = d; r = id; } } return r; }
function vaiA(id, piedi) {
  if (piedi) { if (scena.visita) { scena.visita.vai(id); barraVisita(); } else iniziaVisita(id); return; }
  const v = scena.visita; if (v) { if (v.stanza) v.esci(); v.volo = true; } const p = MONDI[id] ? scena.piazzole[id][0].position : id === 'fontana' ? scena.luogo(FONTANA) : scena[id === 'comune' ? 'com' : 'ban'].position; scena.azzera(); scena.guarda(p, 16); if (v) { qui = { id, i: null, entra: false, stanza: false }; barraVisita(); }
}
$('b-auto').onclick = (e) => { scena.daAuto = !scena.daAuto; e.currentTarget.setAttribute('aria-pressed', scena.daAuto); scena.guidaMano = 0; if (scena.daAuto) { scena.fuoco = false; if (partita && partita.s.giocatori[scena.turno]?.fuori) avviso('Questa macchina è in garage'); } else { scena.azzera(); scena.tutto(); } };
$('b-mappa').onclick = () => mappa();
let modoMappa = 'piedi';
// dove stanno i nomi sulla mappa, distanziati perché si tocchino bene anche sul telefono
const CARTELLI = { maldive: [70, 365], parigi: [1260, 85], cina: [375, 565], sicilia: [1185, 555], massa: [800, 765], lapponia: [90, 1300], egitto: [870, 1245], venezia: [1290, 1230] };
function mappa() {
  const K = (p) => `${(p.x / PASSO + CENTRO[0]).toFixed(0)},${(p.z / PASSO + CENTRO[1]).toFixed(0)}`, GI = tavola.gira, X0 = -200, Y0 = GI ? -180 : -190, W = 1900, H = 1670, via = (l) => 'M' + l.map(K).join('L') + 'Z', at = ([a, b], x = GI ? 1500 - a : a, y = GI ? 1300 - b : b) => `left:${(((x - X0) / W) * 100).toFixed(1)}%;top:${(((y - Y0) / H) * 100).toFixed(1)}%`, inPartita = partita && !(scena.visita ? daMenu : document.body.classList.contains('in-menu'));
  const d = el('div', { class: 'mappa' }), strada = via(scena.traccia);
  d.innerHTML = `<svg viewBox="${X0} ${Y0} ${W} ${H}" aria-hidden="true"><g${GI ? ' transform="rotate(180 750 650)"' : ''}><path d="${via(scena.costa(0))}" fill="#f2dca6" stroke="#fff" stroke-width="16"/>${Object.keys(MONDI).map((id) => `<path d="${via(scena.confini[id])}" fill="${mondo(id).colore}" fill-opacity=".55" stroke="#fffaf0" stroke-width="5"/>`).join('')}${[...new Set(Object.values(scena.vasche))].map((a) => `<path d="${via(a)}" fill="#3fb7c9"/>`).join('')}${Object.keys(MONDI).map((id) => mondo(id).edifici.map((_, i) => { const q = piazzaDi(id, i), c = pianta(q); return `<path d="M${poligono(q).map((a) => a.map(Math.round)).join('L')}Z" fill="#fffaf0" fill-opacity=".85" stroke="${mondo(id).colore}" stroke-width="6"/><text${GI ? ` transform="rotate(180 ${c.x} ${c.y})"` : ''} x="${c.x}" y="${c.y}" dy=".36em" text-anchor="middle" font-size="58" font-weight="900" fill="${scuro(mondo(id).colore)}">${i + 1}</text>`; }).join('')).join('')}<path d="${strada}" fill="none" stroke="#fffaf0" stroke-width="104" stroke-linejoin="round"/><path d="${strada}" fill="none" stroke="#3a3d45" stroke-width="82" stroke-linejoin="round"/><path d="${strada}" fill="none" stroke="#fffaf0" stroke-width="5" stroke-dasharray="26 26"/>${inPartita ? scena.auto.map((a, i) => (a.visible ? `<circle cx="${K(a.position).split(',')[0]}" cy="${K(a.position).split(',')[1]}" r="27" fill="${COLORI[partita.s.giocatori[i].colore].c}" stroke="#fff" stroke-width="8"/>` : '')).join('') : ''}</g></svg>`;
  const vai = (id) => { $('foglio').close(); vaiA(id, modoMappa === 'piedi'); };
  for (const id in MONDI) { const s = inPartita ? partita.s.mondi[id] : null, b = el('button', { style: at(CARTELLI[mondo(id).posto]), onclick: () => vai(id) }, mondo(id).nome, s && s.di !== null ? el('small', {}, G(s.di).nome) : null); b.style.setProperty('--m', scuro(mondo(id).colore)); d.append(b); }
  for (const [id, o] of [['comune', [500, 1075]], ['banca', [650, 70]], ['fontana', [790, 480]]]) d.append(el('button', { class: 'pic', style: at(o), onclick: () => vai(id) }, { comune: 'Comune', banca: 'Banca', fontana: 'Fontana' }[id]));
  if (scena.visita) { const v = scena.visita, p = v.stanza ? v.fuori : v.o.position; d.append(el('i', { style: at(K(p).split(',').map(Number)), title: 'Sei qui' })); }
  const modi = el('div', { class: 'modi', role: 'group', 'aria-label': 'Come vuoi vederlo' }, ...[['piedi', 'A piedi'], ['alto', "Dall'alto"]].map(([k, t]) => { const n = el('input', { type: 'radio', name: 'modo', value: k, id: 'modo-' + k }); n.checked = modoMappa === k; n.onchange = () => { modoMappa = k; }; return el('label', {}, n, el('span', {}, t)); }));
  foglio(el('div', { class: 'testa-mappa' }, el('h2', {}, 'Dove andiamo?'), modi), d);
}
addEventListener('keydown', (e) => { const v = scena?.visita; if (!v || $('foglio').open || e.ctrlKey || e.metaKey || e.altKey) return; if (TASTI[e.code]) { e.preventDefault(); if (v.volo) { v.volo = false; barraVisita(); } v.tasti.add(TASTI[e.code]); } else if (e.code === 'KeyE' || ((e.key === 'Enter' || e.key === ' ') && !e.target.closest('button'))) { e.preventDefault(); if (!e.repeat) porta(); } else if (e.code === 'KeyM') mappa(); else if (e.key === 'Escape') finisciVisita(); });
addEventListener('keyup', (e) => { if (TASTI[e.code]) scena?.visita?.tasti.delete(TASTI[e.code]); }); addEventListener('blur', () => scena?.visita?.tasti.clear());

$('b-vista').onclick = () => { scena.azzera(); scena.tutto(); };
$('b-veloce').onclick = (e) => { ritmo = ritmo === 1 ? 2.2 : 1; scena.velocita = ritmo; e.currentTarget.setAttribute('aria-pressed', ritmo > 1); };
// grafica: alta se il computer ce la fa; la scelta fatta a mano vale sempre
const grafica = (alta) => { $('b-grafica').setAttribute('aria-pressed', alta); scena?.qualita(alta); };
$('b-grafica').onclick = () => { const alta = !scena.alta; scena.automatica = false; memoria.scrivi('albergoGrafica', alta); grafica(alta); };
// animali da toccare, con l'elenco di quelli già scoperti
let tempoAnimale; const viaAnimale = () => { $('animale').hidden = true; };
const schedaAnimale = (chi) => { const [nome, testo] = CURIOSITA[chi], visti = new Set((memoria.leggi('albergoAnimali') || []).filter((n) => nomiAnimali.has(n))), nuovo = !visti.has(nome); visti.add(nome); memoria.scrivi('albergoAnimali', [...visti]); const el = $('animale'); el.querySelector('b').textContent = nome; el.querySelector('p').textContent = testo; el.querySelector('small').textContent = visti.size === nomiAnimali.size ? 'Li hai scoperti tutti!' : `${nuovo ? 'Nuovo! ' : ''}Animali scoperti: ${visti.size} di ${nomiAnimali.size}`; el.hidden = false; suona(nuovo ? 'si' : 'campanello'); clearTimeout(tempoAnimale); tempoAnimale = setTimeout(viaAnimale, 11000); };
$('animale').querySelector('button').onclick = viaAnimale;
$('b-suono').onclick = () => { suono.accendi(!suono.attivo()); memoria.scrivi('albergoSuoni', suono.attivo()); $('b-suono').setAttribute('aria-pressed', suono.attivo()); };
suono.accendi(memoria.leggi('albergoSuoni') !== false); $('b-suono').setAttribute('aria-pressed', suono.attivo());
// musica: nel menu quella dell'isola, in gioco quella del luogo dove si trova la macchina di turno, a piedi quella del luogo visitato
const tastiMusica = () => ['b-musica', 'b-musica2'].forEach((b) => $(b).setAttribute('aria-pressed', musica.attiva()));
$('b-musica').onclick = $('b-musica2').onclick = () => { musica.accendi(!musica.attiva()); memoria.scrivi('albergoMusica', musica.attiva()); tastiMusica(); };
musica.accendi(memoria.leggi('albergoMusica') !== false); tastiMusica();
musica.segui(() => { if (scena?.visita) return [MONDI[qui.id] ? qui.id : musica.brano() || 'isola', true]; if (!partita || document.body.classList.contains('in-menu')) return ['isola', musica.brano() !== 'isola']; const c = CASELLE[partita.s.giocatori[partita.s.turno]?.casella]; return [c?.fuori || c?.dentro || 'isola', false]; });
for (const e of ['pointerup', 'keydown']) addEventListener(e, () => musica.avvia(), { once: true }); // i browser fanno partire l'audio solo dopo un tocco
$('b-salva').onclick = $('b-salvate').onclick = () => elencoSalvate();
contaSalvate();
$('pannello').addEventListener('click', (e) => { if (!e.target.closest('button')) salta?.(); });
addEventListener('keydown', (e) => { if (scena?.visita) return; if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest('button, input, dialog') && !document.body.classList.contains('in-menu') && !$('foglio').open) { e.preventDefault(); const b = document.querySelector('#pannello .grande'); b ? b.click() : salta?.(); } });
if (scena) { const scelta = memoria.leggi('albergoGrafica'); scena.automatica = scelta === null; scena.suGrafica = (alta) => $('b-grafica').setAttribute('aria-pressed', alta); grafica(scelta ?? true); scena.suAnimale = schedaAnimale; scena.suVisita = targhetta; scena.suMondo = (id) => { if (scena.visita) vaiA(id, true); else if (!scena.vetrina) atto(id); }; scena.suDisco = (c) => { if (!scena.vetrina && !scena.visita) avviso(`${NOMI_TIPO[CASELLE[c].tipo]}${confinanti(c).length ? ': ' + confinanti(c).map((id) => mondo(id).nome).join(' e ') : ''}`); }; disegnaTavole(); disegnaPosti(); alMenu(); document.fonts?.ready.then(() => { for (const id in scena.etichette) delete scena.etichette[id].userData.c; if (scena.vetrina) alMenu(); }); }
globalThis.albergo = { scena, get partita() { return partita; } }; // per le prove
