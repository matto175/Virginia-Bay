// Words: short sentences, for a child who reads alone (Virginia, 7) and one who is read to (Tancredi, 6)
export const TESTI = {
  virginia: {
    titolo: 'Perlamarina', sotto: 'Il castello delle sirene, in fondo al mare. I pesci qui parlano, e ti stanno aspettando!',
    aiuto: 'Muovi il comando rotondo a sinistra per nuotare, anche in diagonale. Trascina il mare per guardarti intorno. Dal computer: frecce o WASD, Spazio per salire, C per scendere, E per cantare e parlare.',
    intro: ['Ondina', 'Ciao Virginia! Io sono Ondina, una sirena piccola. Questa bolla magica ti fa respirare sott’acqua. Il nostro castello è al buio: le sue perle sono sparse nel mare. Ci aiuti?'],
    inizia: 'Sì, vi aiuto!', casa: 'Torna a Virginia Bay', azione: 'Canta', monta: 'Arcobalena',
    chi: {
      ondina: ['Ondina', ['Segui la freccia d’oro: ti porta sempre nel posto giusto!', 'Se canti, i coralli si accendono. Prova!', 'Hai visto Gommolo? Cambia colore ogni momento!']],
      regina: ['Regina Madreperla', ['Benvenuta a Perlamarina, Virginia. Ogni perla che trovi accende una torre.', 'Una regina ascolta tutti, anche i pesci più piccoli.', 'Il mare è grande, ma qui sei sempre a casa.']],
      lira: ['Lira', ['Noi sirene cantiamo per salutare il mattino.', 'Vuoi imparare la nostra canzone?']],
      corallina: ['Corallina', ['Io curo il giardino dei coralli. I coralli sono animali, lo sapevi?', 'Lira canta, io tengo il tempo con la coda!']],
      conchiglione: ['Conchiglione', ['Alt! Chi nuota là? Ah, sei tu, Virginia! Passa pure.', 'Suono la mia conchiglia quando arriva un amico.']],
      tuffolo: ['Tuffolo', ['Nessuno è veloce come un cavalluccio felice!', 'Quando vuoi, rifacciamo la corsa!']],
    },
    imprese: {
      perle: ['Le perle della Regina', 'Trova 8 perle: ognuna accende una torre'], pesci: ['I pesci parlanti', 'Rispondi agli indovinelli di 5 pesci'], magiche: ['Creature magiche', 'Fai amicizia con 4 creature'],
      canzone: ['La canzone delle sirene', 'Ripeti le note sulle conchiglie'], piccoli: ['I pesciolini smarriti', 'Riporta 5 pesciolini al nido'], corsa: ['La corsa dei cavallucci', 'Passa in tutti gli anelli'], festa: ['La festa di Perlamarina', 'Torna dalla Regina al castello'] },
  },
  tancredi: {
    titolo: 'Gli abissi di Re Tenaglia', sotto: 'In fondo al mare c’è una rocca nera. Ci abita un re brontolone con una chela gigante!',
    aiuto: 'Muovi il comando rotondo a sinistra per nuotare, anche in diagonale. Trascina il mare per guardarti intorno. Dal computer: frecce o WASD, Spazio per salire, C per scendere, E per le bolle, R per salire su Gattaglia.',
    intro: ['Ammiraglio Ondoforte', 'Tancredi! Re Tenaglia ha chiuso i delfini nelle gabbie e vuole il mare tutto per sé. La tua spada qui lancia bolle magiche: chi viene colpito fa solo un giro in una bolla. Vieni ad aiutarci?'],
    inizia: 'Andiamo!', casa: 'Torna al Castello di Tancredi', azione: 'Bolla', monta: 'Gattaglia',
    chi: {
      ammiraglio: ['Ammiraglio Ondoforte', ['Segui la freccia d’oro, Tancredi!', 'Se lo squalo arriva veloce, nuota di lato!', 'I granchi fanno i duri, ma soffrono il solletico.']],
      marina: ['Marina', ['I delfini ridono sempre, anche quando hanno paura.', 'Tancredi, sei il più coraggioso del mare!']],
      onda: ['Spruzzo', ['Gattaglia nuota meglio di me. Che invidia!', 'Quando vuoi, rifacciamo la corsa!']],
      brillo: ['Brillo il pesce lanterna', ['Io faccio luce nel buio. Ho una lampadina sulla testa!', 'Nella fossa vive Dentone. Ha un dente che gli fa tanto male.']],
    },
    imprese: {
      tuoni: ['Le conchiglie del tuono', 'Trova 6 conchiglie: la tua spada farà bolle più grandi'], granchi: ['I granchi di guardia', 'Chiudi 6 granchi nelle bolle'], delfini: ['Libera i delfini', 'Apri 3 gabbie con le bolle'],
      squalo: ['Lo squalo Dentone', 'Attento! Colpiscilo con 3 bolle'], corsa: ['La corsa di Gattaglia', 'Passa in tutti gli anelli'], re: ['La sfida di Re Tenaglia', 'Affronta il re davanti alla sua rocca'] },
  },
};
export const INDOVINELLI = {
  bolla: ['Bolla', 'Ciao! Io mi gonfio quando ho paura. Indovina: quante braccia ha un polpo?', ['Otto', 'Quattro', 'Cento'], 0, 'Giusto! Otto braccia: può abbracciare otto amici!'],
  pinna: ['Professor Pinna', 'Ehm, ehm! Domanda: qual è l’animale più grande di tutto il mare?', ['Lo squalo', 'La balenottera azzurra', 'Il granchio'], 1, 'Bravissima! È anche più grande dei dinosauri che conosciamo meglio!'],
  fiamma: ['Fiammella', 'Ti piacciono le mie pinne? Dimmi: i delfini respirano acqua o aria?', ['Acqua', 'Aria', 'Limonata'], 1, 'Sì! Salgono su a respirare, proprio come te!'],
  righetto: ['Righetto', 'Una riga, due righe... mi perdo sempre! Chi porta i piccoli nella pancia, tra i cavallucci marini?', ['Il papà', 'La nonna', 'Nessuno'], 0, 'Esatto! Nei cavallucci ci pensa il papà!'],
  sogliola: ['Nonna Sogliola', 'Sono piatta come un biscotto, cara! Dove ho gli occhi?', ['Sulla coda', 'Tutti e due dallo stesso lato', 'Non ne ho'], 1, 'Brava, cara! Così vedo tutto anche quando sto sdraiata!'],
};
export const MAGICHE = { lunaluce: ['Lunaluce', 'Sulla schiena ha un cielo di stelle. Dicono che la notte, in mare, la porti lei.'], volpinna: ['Volpinna', 'Un po’ volpe e un po’ pesce. La sua coda lascia una scia luminosa.'], gommolo: ['Gommolo', 'Cambia colore quando cambia umore. Adesso è contentissimo!'], fiorbalena: ['Fiorbalena', 'Una balena piccola con un giardino sulla schiena. I fiori crescono quando ride.'] };
