// Dati del gioco: i mondi, i prezzi e le caselle. Per cambiare un prezzo basta toccare qui.
// notte[i] = prezzo di UNA notte quando l'albergo ha i+1 stelle (edifici costruiti + parco giochi).
// Prezzi e numero di edifici sono quelli del gioco da tavolo, edizione 2023-2024.
const PRIMO = {
  parigi:   { nome: 'Parigi', dove: 'a Parigi',        albergo: 'Grand Hotel Mille Luci', colore: '#8e7cc3', terreno: 3500, edifici: [5000, 3000, 2250, 1750], parco: 5000, ingresso: 250, notte: [200, 400, 600, 800, 1200],
              pezzi: ['Palazzo Mille Luci', 'Palazzo dei Fiori', 'Palazzo della Musica', 'Palazzo dei Pittori'], parcoNome: 'la giostra dei cavalli' },
  lapponia: { nome: 'Lapponia', dove: 'in Lapponia',      albergo: 'Rifugio Aurora',         colore: '#5bb8d6', terreno: 2000, edifici: [2600, 1200, 1200], parco: 2000, ingresso: 150, notte: [100, 100, 250, 500],
              pezzi: ['Grande Baita', 'Baita delle Renne', 'Baita del Camino'], parcoNome: 'il villaggio degli igloo' },
  maldive:  { nome: 'Maldive', dove: 'alle Maldive',       albergo: 'Atollo Conchiglia',      colore: '#18b6a4', terreno: 500, edifici: [1800], parco: 250, ingresso: 100, notte: [400, 600],
              pezzi: ['Capanna Regina', 'Capanna del Corallo', 'Capanna della Tartaruga'], parcoNome: 'lo scivolo nella laguna' },
  cina:     { nome: 'Cina', dove: 'in Cina',          albergo: 'Pagoda del Drago Gentile', colore: '#d9432f', terreno: 1000, edifici: [2200, 1400, 1400], parco: 250, ingresso: 100, notte: [50, 50, 100, 400],
              pezzi: ['Grande Pagoda', 'Pagoda del Tè', 'Pagoda dei Bambù'], parcoNome: 'il giardino delle lanterne' },
  egitto:   { nome: 'Egitto', dove: 'in Egitto',        albergo: 'Palazzo del Faraone',    colore: '#e0a32e', terreno: 1500, edifici: [2400, 1000, 500], parco: 1000, ingresso: 100, notte: [100, 100, 200, 300],
              pezzi: ['Palazzo del Faraone', 'Casa della Regina', 'Casa dei Gatti'], parcoNome: "l'oasi dei cammelli" },
  sicilia:  { nome: 'Sicilia', dove: 'in Sicilia',       albergo: 'Villa dei Limoni',       colore: '#e2c21f', terreno: 2500, edifici: [3600, 2600, 1800, 1800], parco: 3000, ingresso: 200, notte: [150, 300, 300, 450, 600],
              pezzi: ['Villa dei Limoni', 'Casa delle Arance', 'Casa del Mare', "Casa dei Fichi d'India"], parcoNome: 'il teatro dei pupi' },
  massa:    { nome: 'Massa Martana', dove: 'a Massa Martana', albergo: 'Locanda delle Mura',     colore: '#7fa650', terreno: 3000, edifici: [3300, 2200, 1800, 1800, 1800], parco: 4000, ingresso: 250, notte: [150, 300, 300, 300, 450, 750],
              pezzi: ['Locanda delle Mura', 'Casa del Fornaio', "Casa dell'Olivo", 'Casa del Mulino', 'Casa della Fontana'], parcoNome: 'il presepe di ghiaccio' },
  venezia:  { nome: 'Venezia', dove: 'a Venezia',       albergo: 'Palazzo delle Gondole',  colore: '#e27d9a', terreno: 2500, edifici: [3500, 2500, 2500, 1750, 1750], parco: 2500, ingresso: 200, notte: [200, 350, 500, 500, 650, 1000],
              pezzi: ['Palazzo delle Gondole', 'Palazzo delle Maschere', 'Palazzo del Leone', 'Palazzo del Vetro', 'Palazzo dei Merletti'], parcoNome: 'il molo delle gondole' },
};
for (const id in PRIMO) PRIMO[id].posto = id;

// I valori usati fino al 29/12/2026: servono solo a finire le partite salvate prima (edizione 1)
export const EDIZIONE = 2;
const PRIMA = {
  parigi: { terreno: 3000, edifici: [3800, 2500, 2500, 2000], parco: 3000, ingresso: 250, notte: [250, 400, 600, 800, 1200] },
  lapponia: { terreno: 2000, edifici: [2400, 1500, 1500], parco: 1500, ingresso: 150, notte: [150, 300, 450, 600] },
  maldive: { terreno: 1500, edifici: [2200, 1200, 1200], parco: 1200, ingresso: 150, notte: [150, 250, 350, 550] },
  cina: { terreno: 2500, edifici: [3000, 2000, 2000], parco: 2000, ingresso: 200, notte: [200, 350, 500, 800] },
  egitto: { terreno: 2000, edifici: [2600, 1500, 1500], parco: 1500, ingresso: 150, notte: [150, 300, 450, 700] },
  sicilia: { terreno: 1500, edifici: [2000, 1200, 1200], parco: 1200, ingresso: 150, notte: [150, 250, 350, 550] },
  massa: { terreno: 1000, edifici: [1800, 800, 800], parco: 800, ingresso: 100, notte: [100, 200, 300, 450] },
  venezia: { terreno: 2500, edifici: [3500, 2500, 2500, 1750], parco: 2500, ingresso: 200, notte: [200, 350, 500, 650, 1000] },
};

// Alberg's Bay: stessi prezzi e stessi posti del primo tabellone ("posto" dice di chi prende il terreno), luoghi nuovi
const su = (posto, d) => { const { terreno, edifici, parco, ingresso, notte } = PRIMO[posto]; return { posto, terreno, edifici, parco, ingresso, notte, ...d }; };
const SECONDO = {
  genova:    su('parigi',   { nome: 'Genova', dove: 'a Genova', albergo: 'Palazzo della Lanterna', colore: '#e0694a', pezzi: ['Palazzo della Lanterna', 'Casa del Basilico', 'Casa dei Marinai', 'Casa della Focaccia'], parcoNome: "l'acquario dei delfini" }),
  rovaniemi: su('lapponia', { nome: 'Rovaniemi', dove: 'a Rovaniemi', albergo: 'Villaggio di Babbo Natale', colore: '#3f9fd0', pezzi: ['Casa di Babbo Natale', 'Igloo di Vetro', 'Baita degli Elfi'], parcoNome: 'la slitta dei regali' }),
  grecia:    su('maldive',  { nome: 'Grecia', dove: 'in Grecia', albergo: 'Terrazza delle Cupole Blu', colore: '#3f7fd6', pezzi: ['Terrazza delle Cupole', 'Casa della Cupola', 'Casa del Tramonto'], parcoNome: 'il tempio delle stelle' }),
  giappone:  su('cina',     { nome: 'Giappone', dove: 'in Giappone', albergo: 'Castello dei Ciliegi', colore: '#e0567e', pezzi: ['Castello dei Ciliegi', 'Locanda del Tè', 'Locanda delle Lanterne'], parcoNome: 'il laghetto delle carpe' }),
  marrakech: su('egitto',   { nome: 'Marrakech', dove: 'a Marrakech', albergo: 'Palazzo delle Mille Lampade', colore: '#e08a2e', pezzi: ['Palazzo delle Lampade', 'Casa delle Spezie', 'Casa della Cupola Blu'], parcoNome: 'il mercato delle spezie' }),
  fiabe:     su('sicilia',  { nome: 'Regno delle Fiabe', dove: 'nel Regno delle Fiabe', albergo: "Castello dell'Arcobaleno", colore: '#b06ad6', pezzi: ["Castello dell'Arcobaleno", 'Casa Fungo', 'Casa di Marzapane', 'Casa delle Fate'], parcoNome: 'la giostra delle tazze' }),
  londra:    su('massa',    { nome: 'Londra', dove: 'a Londra', albergo: 'Hotel del Grande Orologio', colore: '#b8433a', pezzi: ['Hotel del Grande Orologio', 'Casa della Porta Rossa', 'Casa della Porta Verde', 'Casa dei Libri', 'Casa del Tè'], parcoNome: 'la grande ruota' }),
  hawaii:    su('venezia',  { nome: 'Hawaii', dove: 'alle Hawaii', albergo: 'Villaggio Ibisco', colore: '#1fa88e', pezzi: ['Grande Capanna Ibisco', 'Capanna del Surf', 'Capanna delle Onde', 'Capanna del Vulcano', 'Capanna della Tartaruga'], parcoNome: "l'onda dei surfisti" }),
};

// Terzo tabellone, revisione del 30/12: stessa pianta vista dal lato opposto (gira: true), otto luoghi scelti dai ragazzi.
// "paese" sposta e rimpicciolisce il paesaggio, se quello del posto non va bene: [x, y, scala]
const TERZO = {
  maldive2:   su('venezia',  { nome: 'Maldive', dove: 'alle Maldive', albergo: 'Atollo Conchiglia', colore: '#18b6a4', pezzi: ['Capanna Regina', 'Capanna del Corallo', 'Capanna della Tartaruga', 'Capanna della Manta', 'Capanna delle Stelle Marine'], parcoNome: 'lo scivolo nella laguna' }),
  australia:  su('egitto',   { nome: 'Australia', dove: 'in Australia', albergo: 'Fattoria del Canguro', colore: '#e0803a', pezzi: ['Fattoria del Canguro', 'Casa del Koala', 'Casa del Surf'], parcoNome: 'il giardino dei koala' }),
  finlandia:  su('lapponia', { nome: 'Finlandia', dove: 'in Finlandia', albergo: 'Baita dei Mille Laghi', colore: '#5bb8d6', pezzi: ['Baita dei Mille Laghi', 'Casa della Sauna', 'Casa dei Mirtilli'], parcoNome: 'la pista di ghiaccio' }),
  sicilia2:   su('maldive',  { nome: 'Sicilia', dove: 'in Sicilia', albergo: 'Villa dei Limoni', colore: '#e2c21f', pezzi: ['Villa dei Limoni'], parcoNome: 'il teatro dei pupi', paese: [160, -14, 0.62] }),
  newyork:    su('parigi',   { nome: 'New York', dove: 'a New York', albergo: 'Grattacielo delle Stelle', colore: '#3f6fc9', pezzi: ['Grattacielo delle Stelle', 'Palazzo dei Taxi Gialli', 'Casa dei Mattoni Rossi', 'Teatro delle Luci'], parcoNome: 'il luna park' }),
  ancona:     su('sicilia',  { nome: 'Ancona', dove: 'ad Ancona', albergo: 'Hotel del Conero', colore: '#7fa650', pezzi: ['Hotel del Conero', 'Casa del Faro', 'Casa dei Pescatori', 'Casa dei Girasoli'], parcoNome: 'la spiaggia delle Due Sorelle' }),
  venezia2:   su('massa',    { nome: 'Venezia', dove: 'a Venezia', albergo: 'Palazzo delle Gondole', colore: '#e27d9a', pezzi: PRIMO.venezia.pezzi, parcoNome: 'il molo delle gondole' }),
  cina2:      su('cina',     { nome: 'Cina', dove: 'in Cina', albergo: PRIMO.cina.albergo, colore: '#d9432f', pezzi: PRIMO.cina.pezzi, parcoNome: PRIMO.cina.parcoNome }),
};

// I tre tabelloni. MONDI e CASELLE contengono sempre quello scelto.
export const TABELLONI = {
  mondi: { nome: 'Il mondo degli alberghi', titolo: 'Albergo', luoghi: 'Parigi, Cina, Egitto, Venezia…', mondi: PRIMO, auto: [{ nome: 'rossa', c: '#d8202a', i: '#fff' }, { nome: 'gialla', c: '#ffc61a', i: '#17324a' }, { nome: 'blu', c: '#2368d8', i: '#fff' }, { nome: 'bianca', c: '#f4f6fa', i: '#17324a' }] },
  bay:   { nome: "Alberg's Bay", titolo: "Alberg's Bay", luoghi: 'Hawaii, Giappone, Londra, le Fiabe…', mondi: SECONDO, auto: [{ nome: 'viola', c: '#7434c4', i: '#fff' }, { nome: 'lilla', c: '#cfa6f2', i: '#3a1d63' }, { nome: 'gialla', c: '#ffc61a', i: '#17324a' }, { nome: 'blu', c: '#2368d8', i: '#fff' }] },
  mondi3: { nome: 'Il mondo degli alberghi, 30 dicembre', titolo: 'Il mondo degli alberghi', luoghi: 'New York, Australia, Ancona, Finlandia…', mondi: TERZO, gira: true, auto: [{ nome: 'azzurra', c: '#4fb4ee', i: '#17324a' }, { nome: 'verde acqua', c: '#1fbfa6', i: '#17324a' }, { nome: 'gialla', c: '#ffc61a', i: '#17324a' }, { nome: 'viola', c: '#7434c4', i: '#fff' }] },
};
export const MONDI = {}, tavola = { nome: null, edizione: EDIZIONE, gira: false };

// Tipi: V vendita, P permesso, I ingresso in regalo, R edificio in regalo, F partenza (nessuna azione)
const T = 'FPVPVPIPVVRVPVPVPVIPVVPVRPPPVIP';
const tra = (i, a, b) => i >= a && i <= b;
const fuori = (i) => (tra(i, 2, 5) ? 'maldive' : tra(i, 9, 15) ? 'parigi' : tra(i, 16, 20) ? 'venezia' : tra(i, 21, 25) ? 'egitto' : tra(i, 26, 29) ? 'lapponia' : null);
const dentro = (i) => (tra(i, 1, 6) ? 'cina' : tra(i, 11, 20) ? 'sicilia' : tra(i, 8, 10) || tra(i, 21, 24) || i >= 28 ? 'massa' : null);
export const CASELLE = [...T].map((tipo) => ({ tipo, fuori: null, dentro: null }));
export const chiSta = (posto) => Object.keys(MONDI).find((id) => MONDI[id].posto === posto) || null;
export function scegliTabellone(nome, edizione = EDIZIONE) {
  tavola.nome = TABELLONI[nome] ? nome : 'mondi'; tavola.edizione = edizione; tavola.gira = !!TABELLONI[tavola.nome].gira; // gira: la mappa si guarda dal lato opposto
  for (const id in MONDI) delete MONDI[id];
  for (const [id, m] of Object.entries(TABELLONI[tavola.nome].mondi)) { const v = { ...m, ...(edizione === 1 ? PRIMA[m.posto] : {}) }; MONDI[id] = { ...v, pezzi: v.pezzi.slice(0, v.edifici.length) }; }
  CASELLE.forEach((c, i) => { c.fuori = chiSta(fuori(i)); c.dentro = chiSta(dentro(i)); });
}
scegliTabellone('mondi');
export const N = CASELLE.length;
export const LINEA_BANCA = 7;              // la linea rossa sta prima di questa casella
export const LINEA_COMUNE = 26;            // la linea gialla sta prima di questa casella
export const GRIGIE = new Set([0, 7]); // marciapiede grigio da tutti e due i lati: qui non si mettono ingressi
export const PAGA_BANCA = 2000;
export const NOMI_TIPO = { V: 'Terreno in vendita', P: 'Permesso di costruire', I: 'Ingresso in regalo', R: 'Costruzione in regalo', F: 'Partenza' };
// Le sei facce del dado dei permessi (scelte da noi: nel libretto non è scritto quante sono)
export const FACCE = ['verde', 'verde', 'verde', 'rosso', 'regalo', 'doppio'];
export const soldiIniziali = (n) => (n === 4 ? 12000 : 16000);
export const confinanti = (i) => [CASELLE[i].fuori, CASELLE[i].dentro].filter(Boolean);
export const casellePerMondo = (id) => CASELLE.map((c, i) => i).filter((i) => !GRIGIE.has(i) && confinanti(i).includes(id));
export const NOME_AUTO = 'Saetta'; // provvisorio: il nome lo inventano i bambini
