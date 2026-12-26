// What the characters say (parla.js shows it). Everything here is written beforehand: nothing is made up on the spot and
// nothing Virginia chooses or types leaves the page. To change the talk, change the sentences.
// A topic is Te(id, what she says, the answer, more): the answer is a string, a list to pick from, or a function;
// more.poi: what she can say next, [[words, answer], ...]; more.k: words that lead here when she types; more.gesto: how a
// child moves; more.fai: something that happens in the game after the answer.
const Te = (id, d, r, more = {}) => ({ id, d, r, ...more });
// one row for each of NAMES (bambini.js): favourite animal, sport, dream
const CHI_SONO = [
  ['Il gatto! Il mio si chiama Briciola e dorme nel mio cappello.', 'La ginnastica: so fare la ruota!', 'Da grande voglio curare gli animali.'], // Sofia
  ['Il cammello! Oggi ne ho visti tanti insieme ai Re Magi.', 'La corsa: sono velocissimo sulla neve.', 'Voglio guidare le navi del porto.'], // Omar
  ['Il coniglio, perché ha le orecchie morbidissime.', 'Il pattinaggio: scivolo e ogni tanto cado!', 'Voglio disegnare i libri per bambini.'], // Giulia
  ['Il leone, naturalmente! Si chiama Leo come me.', 'Il calcio: io sto in porta.', 'Voglio fare il pompiere.'], // Leo
  ['Il delfino: sembra che rida sempre.', 'Il nuoto: so fare i tuffi a bomba!', 'Voglio studiare il mare.'], // Emma
  ['La volpe: qui in città ce ne sono alcune, le hai viste?', 'La danza, ma anche il salto con la corda.', 'Voglio fare la scienziata.'], // Amira
  ['La tartaruga: va piano come me la mattina.', 'La bicicletta, quando non c’è la neve.', 'Voglio fare il pasticcere e assaggiare tutto.'], // Pietro
  ['Il cavallo! Vicino al viale ce ne sono due bellissimi.', 'L’equitazione: mi piace andare al trotto.', 'Voglio fare la maestra di equitazione.'], // Marta
  ['L’elefante: ricorda tutto, io invece perdo sempre i guanti.', 'Il basket: devo solo crescere un pochino.', 'Voglio costruire ponti altissimi.'], // Samuel
  ['Il capibara: è tranquillo e va d’accordo con tutti.', 'La pallavolo: urlo “mia!” fortissimo.', 'Voglio fare la pilota di aerei.'], // Chiara
  ['Il pinguino, perché cammina buffo.', 'Lo sci: per ora faccio lo spazzaneve.', 'Voglio andare sulla Luna.'], // Davide
  ['Il gufo: resta sveglio fino a tardi, beato lui!', 'L’arrampicata: arrivo sempre in cima.', 'Voglio scrivere storie di avventura.'], // Nina
  ['Il cane! Il mio si chiama Biscotto e mi ruba le calze.', 'Il calcio: corro tanto e segno poco.', 'Voglio addestrare i cani che salvano le persone.'], // Marco
  ['Lo scoiattolo: nasconde le noci e poi se le dimentica.', 'Il tennis: la pallina finisce sempre sul tetto.', 'Voglio fare la cuoca.'], // Alice
  ['L’aquila: dall’alto vede tutta la città.', 'Il judo: si impara anche a cadere bene.', 'Voglio fare il dottore.'], // Yusuf
  ['La farfalla, ma in inverno mi manca.', 'La danza sul ghiaccio: è il mio sogno!', 'Voglio cantare su un grande palco.'], // Bianca
  ['Il riccio: fuori punge, dentro è un tenerone.', 'Il ping pong: è velocissimo!', 'Voglio inventare giochi nuovi.'], // Elia
  ['La giraffa: vede chi arriva prima di tutti.', 'Il salto in alto: mi alleno sui cuscini.', 'Voglio fare la fotografa di animali.'], // Irene
  ['Il lupo: ulula, ma vuole bene alla sua famiglia.', 'Il rugby: finisco sempre pieno di fango.', 'Voglio fare la guida in montagna.'], // Luca
  ['Il panda: mangia e dorme, che bella vita!', 'La ginnastica: la capriola mi viene perfetta.', 'Voglio fare la trapezista.'], // Zoe
  ['Il polpo: con otto braccia farei otto pupazzi di neve!', 'La pallanuoto: si gioca senza toccare il fondo.', 'Voglio esplorare il fondo del mare.'], // Tommaso
  ['La papera: quando nevica scivola sul ghiaccio!', 'Il nuoto, come le papere.', 'Voglio avere una fattoria.'], // Ada
  ['La tigre: ha le strisce anche sulla pelle, lo sapevi?', 'La corsa a ostacoli.', 'Voglio fare il veterinario dello zoo.'], // Diego
  ['Il pavone: ha la coda più bella di tutte.', 'La scherma: “in guardia!”', 'Voglio fare la stilista.'], // Viola
  ['La rana: salta più lontano di me, ma per poco!', 'Il salto in lungo.', 'Voglio fare l’archeologo e trovare un tesoro.'], // Enea
  ['L’orso polare: lui sì che non ha mai freddo.', 'Il pattinaggio veloce.', 'Voglio studiare le stelle.'], // Maya
];
const INDOVINELLI = [ // the right answer first
  ['Ho il naso di carota e quando arriva il sole divento acqua. Chi sono?', 'Il pupazzo di neve', 'La renna', 'Il coniglio'],
  ['Ha le strisce, ma non è un pigiama. Vive nella savana e galoppa. Chi è?', 'La zebra', 'La giraffa', 'Il leone'],
  ['Va pianissimo, non ha le zampe e porta la casa sulla schiena. Chi è?', 'La lumaca', 'Il gatto', 'Il cavallo'],
  ['Ha quattro gambe, ma non cammina mai. Che cos’è?', 'Il tavolo', 'Il cane', 'La mucca'],
  ['Ha tanti denti, ma non morde mai. Che cos’è?', 'Il pettine', 'Lo squalo', 'Il lupo'],
  ['Più ne togli e più diventa grande. Che cos’è?', 'Il buco', 'La torta', 'La montagna'],
  ['Cade dal cielo, ma non si fa male e non fa rumore. Che cos’è?', 'La neve', 'Il tuono', 'La mela'],
  ['Ha il collo lunghissimo e mangia le foglie in cima agli alberi. Chi è?', 'La giraffa', 'Il criceto', 'La papera'],
  ['Di giorno dorme a testa in giù e di notte vola. Chi è?', 'Il pipistrello', 'La gallina', 'La farfalla'],
];
const BARZELLETTE = [
  'Che cosa dice un muro a un altro muro? Ci vediamo all’angolo!', 'Perché il libro di matematica è triste? Perché ha troppi problemi!', 'Che cosa dice lo zero all’otto? Che bella cintura!',
  'Che cosa dice un pupazzo di neve a un altro? Anche tu senti odore di carota?', 'Che cosa mangia un pupazzo di neve a colazione? I fiocchi… di neve!', 'Perché i pesci non giocano a tennis? Hanno paura della rete!',
];
const E_TU = {
  animale: [['Il cane!', ['Che bello! Un cane ti fa le feste ogni volta che torni.', 'Anche a me piacciono! Sanno sempre quando sei triste.']], ['Il gatto!', ['Miao! I gatti fanno le fusa quando sono contenti.', 'I gatti sono bravissimi a trovare il posto più caldo.']], ['Il cavallo!', ['Allora vai a trovare i cavalli della città: sono vicino ai viali!', 'Lo sai che i cavalli possono dormire in piedi?']]],
  sport: [['Mi piace correre!', ['Allora facciamo una gara fino al lampione… un giorno!', 'Correre sulla neve è più difficile, vero?']], ['Mi piace nuotare!', ['Anche a me! D’inverno però l’acqua dei canali è gelata, brrr!']], ['Mi piacciono tutti!', ['Allora sei una vera campionessa!', 'Brava! L’importante è divertirsi.']]],
  sogno: [['Curare gli animali!', ['Che bel lavoro! Bisogna essere gentili e avere pazienza.']], ['La campionessa!', ['Allora allenati tanto, e io farò il tifo per te!']], ['Non lo so ancora.', ['Non c’è fretta! Puoi cambiare idea tutte le volte che vuoi.']]],
};
const mescola = (a) => shuffle(a.slice());
const novita = () => ['I Re Magi stanno attraversando il deserto. Cerca la stella cometa!', 'I Re Magi sono arrivati alla neve: i cammelli hanno le zampe fredde!', 'I Re Magi sono sul viale, stanno arrivando alla capanna!', 'I Re Magi sono alla capanna! Vai a salutarli.'][chapterOf()];

// a child who walks about; e is one of KD
function dialogoBimbo(e) {
  const P = CHI_SONO[e.n % CHI_SONO.length], I = INDOVINELLI[e.n % INDOVINELLI.length], n = e.name, s = nextStar();
  return {
    nome: n,
    apre: TK.visti.has(n) ? [`Ciao Virginia! Sei tornata!`, `Eccoti! Di che cosa parliamo?`, `Che bello rivederti, Virginia!`] : [`Ciao Virginia! Io sono ${n}.`, `Ciao! Mi chiamo ${n}. Facciamo due chiacchiere?`, `Virginia! Sono ${n}, buon Natale!`],
    temi: mescola([
      Te('animale', 'Qual è il tuo animale preferito?', P[0] + ' E il tuo?', { poi: E_TU.animale, k: /animal|cane|gatt|cavall|cucciol/, gesto: ACT.LAUGH }),
      Te('sport', 'Che sport ti piace?', P[1] + ' E a te?', { poi: E_TU.sport, k: /sport|calcio|nuot|corr|ginnast|danza|palla/ }),
      Te('sogno', 'Che cosa farai da grande?', P[2] + ' E tu?', { poi: E_TU.sogno, k: /grande|lavoro|sogn/, gesto: ACT.CHEER }),
      Te('indovinello', 'Mi fai un indovinello?', I[0], { k: /indovin/, poi: mescola([[I[1], ['Esatto! Sei bravissima!', 'Giusto! Lo sapevi già?'], ACT.CHEER], [I[2], [`Ci sei quasi! La risposta era: ${I[1].toLowerCase()}.`], ACT.LAUGH], [I[3], [`Ahah, no! Era: ${I[1].toLowerCase()}.`], ACT.LAUGH]]) }),
      Te('barzelletta', 'Raccontami una barzelletta!', BARZELLETTE[e.n % BARZELLETTE.length], { k: /barzell|rider|scherz/, gesto: ACT.LAUGH, poi: [['Ahahah!', ['Ahah! La racconto a tutti!', 'Hai una bella risata!'], ACT.LAUGH], ['Non l’ho capita…', ['Non importa! Raccontala a casa e scoprite insieme perché fa ridere.']]] }),
      Te('gioca', 'Giochiamo a palle di neve?', ['Sì! Preparati, arrivo!', 'Va bene! Tre, due, uno…'], { k: /gioc|neve|palle/, gesto: ACT.CHEER, fai: () => { start_(e, 'balls', 10); e.mate = HERO; e.wind = 1.8; } }),
      Te('vieni', 'Vieni con me?', ['Sì, ti seguo! Dove andiamo?', 'Certo! Fai strada tu.'], { k: /vieni|insieme|seguimi|andiamo/, gesto: ACT.CHEER, fai: () => { start_(e, 'follow', 30); } }),
      Te('stella', 'Hai visto una stella d’oro?', () => (s ? `Sì! Ne ho vista una ${s.where}.` : 'Le hai già trovate tutte! Sei un’esploratrice.'), { k: /stell/ }),
      Te('magi', 'Dove sono i Re Magi?', novita, { k: /magi|cammell/ }),
      Te('freddo', 'Hai freddo?', ['Un pochino, ma ho la sciarpa di lana. E tu sei coperta bene?', 'No! Basta saltare e il freddo scappa.'], { k: /fredd|sciarp|cappell/, poi: [['Sì, ho il cappotto!', ['Che bel viola! Ti sta benissimo.']], ['Brrr, un po’!', ['Allora saltiamo insieme! Hop, hop!'], ACT.CHEER]] }),
      Te('regalo', 'Che cosa ti piace del Natale?', ['Stare tutti insieme a tavola. E i biscotti!', 'Le luci sugli alberi, quando fuori è buio.', 'Fare un regalo di nascosto e vedere la faccia di chi lo apre.'], { k: /natale|regal|don[oi]|biscott/ }),
    ]),
    addio: ['Ciao Virginia, a presto!', 'Ciao! Torna a trovarmi!', 'A dopo, Virginia!'],
  };
}

const DIALOGHI = {
  bimbo: (c) => dialogoBimbo(c.kid),
  // children at their games: one of them answers for all
  gioco0: () => ({ nome: 'I bambini del girotondo', apre: ['Giro giro tondo… ciao Virginia!', 'Ciao! Attenta che giriamo!'], temi: [
    Te('canta', 'Che cosa cantate?', 'Giro giro tondo, casca il mondo… e poi tutti giù per terra!', { k: /cant|canzon/ }), Te('testa', 'Non vi gira la testa?', 'Un po’! Per questo ogni tanto ci sediamo per terra.', { k: /testa|gira/ }),
    Te('neve', 'La neve è fredda quando vi sedete?', 'Freddissima! Però ci fa ridere.', { k: /neve|fredd/ }), Te('amici', 'Siete tutti amici?', 'Sì! Ci teniamo per mano, così nessuno resta solo.', { k: /amic/ }) ], addio: ['Ciao! Tutti giù per terra!'] }),
  gioco1: () => ({ nome: 'I bambini che corrono', apre: ['Ciao! Uff… uff… stiamo correndo!', 'Prendici, se ci riesci! Ciao Virginia!'], temi: [
    Te('vince', 'Chi è il più veloce?', 'Oggi io, ieri lei, domani chissà! Cambia sempre.', { k: /veloc|vinc/ }), Te('stanchi', 'Non siete stanchi?', 'Un po’, ma dopo beviamo una cioccolata calda.', { k: /stanc/ }), Te('trucco', 'Mi date un consiglio per correre?', 'Guarda avanti, muovi le braccia e respira bene. Pronti, via!', { k: /corr|consigl/ }) ], addio: ['Ciao! Uno, due, uno, due!'] }),
  gioco2: () => ({ nome: 'I bambini della palla', apre: ['Ciao! Occhio alla palla!', 'Virginia! Stiamo contando i passaggi!'], temi: [
    Te('quanti', 'Quanti passaggi avete fatto?', ['Trentadue, senza farla cadere!', 'Eravamo a venti… e adesso ho perso il conto!'], { k: /quant|passagg/ }), Te('come', 'Come si gioca?', 'Si lancia la palla a chi è di fronte. Se cade, si ricomincia ridendo.', { k: /gioc|come|palla/ }), Te('difficile', 'È difficile con i guanti?', 'Sì! La palla scivola. Il trucco è usare tutte e due le mani.', { k: /guant|diffic/ }) ], addio: ['Ciao! Passa, passa!'] }),
  gioco3: () => ({ nome: 'I bambini della corda', apre: ['Uno, due, tre… ciao Virginia!', 'Ciao! Lei salta e noi giriamo la corda.'], temi: [
    Te('record', 'Qual è il vostro record?', 'Quarantasette salti di fila! Poi le è caduto il cappello.', { k: /record|quant|salt/ }), Te('come', 'Come si fa a non inciampare?', 'Ascolta il rumore della corda per terra: quando fa “toc”, salta!', { k: /come|inciamp/ }), Te('turno', 'Fate a turno?', 'Certo! Ogni venti salti si cambia, così è giusto per tutti.', { k: /turno/ }) ], addio: ['Ciao! Ventuno, ventidue…'] }),
  tris: () => ({ nome: 'I bambini del tris', apre: ['Ciao Virginia! Siamo nel mezzo di una sfida.', 'Shhh… sto pensando! Ah, ciao Virginia!'], temi: [
    Te('trucco', 'Mi dici un trucco?', 'La casella al centro è la più utile: fa parte di quattro file!', { k: /trucc|consigl/ }), Te('gioca', 'Posso giocare anch’io?', 'Certo, siediti! Comincia tu.', { k: /gioc|sfid/, fai: () => play(TRIS) }), Te('perdi', 'Che cosa fai quando perdi?', 'Do la mano, dico “bella partita” e poi chiedo la rivincita!', { k: /perd|vinc/ }) ], addio: ['Ciao! Tocca a me, tocca a me!'] }),
  tombola: () => ({ nome: 'I bambini della tombola', apre: ['Ciao Virginia! Hai portato i fagioli per segnare i numeri?', 'Ventidue! Chi ha il ventidue? Oh, ciao!'], temi: [
    Te('gioca', 'Posso giocare anch’io?', 'Sì, più siamo e meglio è! Prendi una cartella.', { k: /gioc/, fai: () => play(TOMB) }), Te('numeri', 'Quanti sono i numeri?', 'Novanta! E in ogni cartella ce ne sono quindici.', { k: /numer|quant/ }), Te('ambo', 'Che cos’è l’ambo?', 'Sono due numeri nella stessa riga. È il primo premio!', { k: /ambo|prem/ }) ], addio: ['Ciao! Quarantasette…'] }),
  // the Wise Men and those who travel with them
  re0: () => ({ nome: 'Re Melchiorre', apre: ['Buonasera, Virginia. Io sono Melchiorre, e vengo da molto lontano.', 'Una bambina con il cappotto viola! Che gioia incontrarti.'], temi: [
    Te('dono', 'Che cosa c’è nel tuo scrigno?', 'Oro, il dono che si porta ai re. Ma il regalo più bello è il viaggio fatto per amore.', { k: /dono|regal|oro|scrign/ }),
    Te('barba', 'Perché hai la barba bianca?', 'Perché ho compiuto tanti anni! In ogni pelo c’è una storia.', { k: /barba|vecch|anni/ }), Te('strada', 'Come trovate la strada?', 'Guardiamo in alto: la stella cometa cammina davanti a noi.', { k: /strad|stell|comet/ }),
    Te('stanco', 'Sei stanco?', 'Un poco. Ma quando si va verso una cosa bella, i passi pesano meno. Tu che cosa fai quando sei stanca?', { k: /stanc/, poi: [['Mi riposo un po’.', ['Molto saggio! Anche i re si riposano.']], ['Vado avanti!', ['Che coraggio! Ti vorrei nella mia carovana.']]] }) ], addio: ['Che la stella ti accompagni, Virginia.'] }),
  re1: () => ({ nome: 'Re Gaspare', apre: ['Salute a te, Virginia! Sono Gaspare.', 'Buonasera! Hai visto anche tu la grande stella?'], temi: [
    Te('dono', 'Che cosa porti in dono?', 'Incenso. Quando brucia, fa un fumo profumato che sale verso il cielo.', { k: /dono|regal|incens/ }), Te('cammello', 'È difficile stare sul cammello?', 'All’inizio sembra una barca! Il segreto è seguire il suo passo, senza tirare.', { k: /cammell|difficil/ }),
    Te('neve', 'Avevi mai visto la neve?', 'Mai! Nel mio paese c’è la sabbia. Credevo fosse zucchero!', { k: /neve|zuccher/, poi: [['Ahah! L’hai assaggiata?', ['Sì, e non era zucchero! Era fredda come la luna.']], ['Ti piace?', ['Moltissimo. Fa silenzio, proprio come il deserto di notte.']]] }), Te('stelle', 'Conosci le stelle?', 'Le studio da quando ero piccolo come te. Bisogna guardarle con calma: più guardi e più ne vedi.', { k: /stell|ciel/ }) ], addio: ['Buon cammino, piccola esploratrice!'] }),
  re2: () => ({ nome: 'Re Baldassarre', apre: ['Ciao, Virginia! Baldassarre, per servirti.', 'Che bella città! E che bella accoglienza!'], temi: [
    Te('dono', 'Che cosa c’è nel tuo vaso?', 'Mirra: è una resina profumata, preziosa come una medicina.', { k: /dono|regal|mirra|vaso/ }), Te('casa', 'Com’è il tuo paese?', 'Caldo e pieno di colori! La sera ci si siede intorno al fuoco e si raccontano storie.', { k: /paes|casa|dove/ }),
    Te('amici', 'Siete amici, voi tre Re?', 'Siamo partiti da tre paesi diversi e siamo diventati amici lungo la strada.', { k: /amic/ }), Te('corona', 'La corona pesa?', 'Un pochino! Ma alla capanna la tolgo: davanti a un bambino che dorme si entra piano piano.', { k: /coron|pesa/ }) ], addio: ['A presto, Virginia! Segui sempre la tua stella.'] }),
  star: () => ({ nome: 'La guida con la stella', apre: ['Ciao! Io apro la strada a tutta la carovana.'], temi: [
    Te('strada', 'Non ti perdi mai?', 'Quando non sono sicuro mi fermo e chiedo. Chi chiede non si perde.', { k: /perd|strad/ }), Te('stella', 'La tua stella pesa?', 'No, è leggera. La alzo bene, così anche l’ultimo della fila la vede.', { k: /stell|pesa/ }), Te('dove', 'Dove siete adesso?', novita, { k: /dove|arriv/ }) ], addio: ['Buona strada!'] }),
  drummer: () => ({ nome: 'Il piccolo tamburino', apre: ['Pa-rum… oh, ciao! Hai sentito il mio tamburo?'], temi: [
    Te('dono', 'Che cosa porti in dono?', 'Non ho oro né incenso. Così suono la mia musica più bella!', { k: /dono|regal/, poi: [['È un regalo bellissimo!', ['Grazie! Allora suono ancora più forte!']], ['Mi insegni?', ['Certo! Batti le mani: piano, piano, forte! Piano, piano, forte!']]] }), Te('anni', 'Quanti anni hai?', 'Otto! E tu?', { k: /anni/, poi: [['Quasi otto!', ['Allora siamo quasi gemelli!']], ['Indovina!', ['Mmm… cento? Ahah, scherzo!']]] }), Te('stanco', 'Cammini da tanto?', 'Tantissimo! Ma a tempo di musica i piedi vanno da soli.', { k: /cammin|stanc/ }) ], addio: ['Ciao! Pa-rum-pum!'] }),
  torch: () => ({ nome: 'Il portatore di luce', apre: ['Buonasera! Resta pure vicino, qui c’è luce per tutti.'], temi: [
    Te('buio', 'Hai paura del buio?', 'Un tempo sì. Poi ho capito che basta una piccola luce, e qualcuno accanto.', { k: /paura|buio/ }), Te('fuoco', 'La fiaccola scotta?', 'Sì! Per questo la tengo io, che sono grande, e tu resti a guardarla da lì.', { k: /fuoc|scott|fiaccol/ }), Te('dove', 'Dove andate?', novita, { k: /dove/ }) ], addio: ['Buona notte e buona luce!'] }),
  merchant: () => ({ nome: 'Il mercante di stoffe', apre: ['Stoffe, stoffe! Rosse, blu, dorate! Oh, buonasera signorina.'], temi: [
    Te('colore', 'Qual è la stoffa più bella?', 'Il viola come il tuo cappotto! Ci vuole tanta pazienza per fare quel colore.', { k: /stoff|color|viola/ }), Te('costa', 'Quanto costa?', 'Per te? Un sorriso! Ecco, già pagato.', { k: /cost|sold|compr/ }), Te('viaggi', 'Hai visto tanti posti?', 'Cento città! E in ognuna i bambini giocano a rincorrersi, proprio come qui.', { k: /viagg|post|citt/ }) ], addio: ['Buoni affari… cioè, buon Natale!'] }),
  shepherd: () => ({ nome: 'Un pastore', apre: ['Ciao, Virginia! Attenta alle pecore, sono curiose.', 'Buonasera! Anche tu hai visto la luce nel cielo?'], temi: [
    Te('pecore', 'Come si chiamano le tue pecore?', 'Nuvola, Fiocco, Ricciolina e Birba. Birba è quella che scappa sempre!', { k: /pecor|nom/ }), Te('notte', 'Dormi fuori la notte?', 'Sì, sotto le stelle, con le pecore che mi tengono caldo.', { k: /nott|dorm/ }), Te('conta', 'Conti le pecore per dormire?', 'Se le conto mi addormento, e poi chi le guarda?', { k: /cont/ }), Te('regalo', 'Che cosa porti alla capanna?', 'Un po’ di lana morbida e un formaggio. Sono cose semplici, ma scaldano.', { k: /port|regal|dono/ }) ], addio: ['Ciao! Birba, torna qui!'] }),
  woman: () => ({ nome: 'Una signora della carovana', apre: ['Ciao, tesoro! Che piacere incontrarti.', 'Buonasera! Vieni, cammina un po’ con noi.'], temi: [
    Te('viaggio', 'Viaggiate da tanto?', 'Da molti giorni. Ma cantando insieme la strada sembra più corta.', { k: /viagg|tant/ }), Te('mangia', 'Che cosa mangiate in viaggio?', 'Pane, datteri dolcissimi e frutta. Lo dividiamo sempre con chi incontriamo.', { k: /mang|frutt|pane/ }), Te('canta', 'Quali canzoni cantate?', 'Quelle della nostra nonna! Tu ne conosci una di Natale?', { k: /cant|canzon/, poi: [['Sì, tante!', ['Allora cantala stasera a chi vuoi bene.']], ['Me ne insegni una?', ['Comincia piano: “La, la, stella d’argento…” Il resto inventalo tu!']]] }) ], addio: ['Ciao, tesoro. Copriti bene!'] }),
  // at the crib
  mary: () => ({ nome: 'Maria', apre: ['Ciao, Virginia. Vieni piano piano: il bambino dorme.', 'Che bello che sei venuta a trovarci.'], temi: [
    Te('nome', 'Come si chiama il bambino?', 'Si chiama Gesù. È nato in questa notte speciale.', { k: /nom|bambin|gesu/ }), Te('freddo', 'Non ha freddo?', 'No: c’è la paglia, e l’asinello e il bue lo scaldano con il loro respiro.', { k: /fredd|paglia/ }), Te('contenta', 'Sei contenta?', 'Tanto. E sono contenta anche delle persone gentili che passano, come te.', { k: /content|felic/ }), Te('aiuto', 'Posso aiutarti?', 'Sei già di aiuto: parli a bassa voce. Grazie, Virginia.', { k: /aiut/ }) ], addio: ['Ciao, Virginia. Buona notte.'] }),
  joseph: () => ({ nome: 'Giuseppe', apre: ['Benvenuta, Virginia. La capanna è piccola, ma c’è posto per tutti.'], temi: [
    Te('lavoro', 'Che lavoro fai?', 'Il falegname. Vedi quella culla? Era una mangiatoia e l’ho sistemata io.', { k: /lavor|falegn/ }), Te('asino', 'L’asinello è tuo?', 'Sì, ci ha accompagnati per tutto il viaggio. È testardo, ma ha un gran cuore.', { k: /asin|animal/ }), Te('magi', 'Aspettate qualcuno?', novita, { k: /magi|aspett/ }), Te('stella', 'Hai visto che stella?', 'Sì, è proprio sopra di noi. Secondo te è vicina o lontanissima?', { k: /stell/, poi: [['Vicina!', ['Sembra anche a me: quasi si può toccare.']], ['Lontanissima!', ['Eppure la sua luce arriva fin qui. Che meraviglia!']]] }) ], addio: ['Buona notte, Virginia. Torna quando vuoi.'] }),
  // beasts: what they do, not what they say
  cavalli: () => ({ nome: 'I cavalli', apre: ['Hiii! (Un cavallo alza la testa e ti guarda.)'], bestie: 1, temi: [
    Te('carezza', 'Posso farti una carezza?', 'Pfff… (Abbassa il muso piano piano. Vuol dire di sì!)', { k: /carezz|tocc/ }), Te('mela', 'Vuoi una mela?', 'Crunch! (Te la prende dalla mano aperta. Con i cavalli si fa così: mano piatta!)', { k: /mela|mang|fame/ }), Te('corri', 'Sei veloce?', 'Hiii! (Batte lo zoccolo. Al galoppo va più forte di una bicicletta!)', { k: /veloc|corr|galopp/ }), Te('dormi', 'Dormi in piedi?', 'Sbuff… (Chiude un occhio. Sì, i cavalli sanno dormire in piedi!)', { k: /dorm/ }) ], addio: ['Hiii!'] }),
  volpi: () => ({ nome: 'Le volpi', apre: ['Yip! (Una volpe drizza le orecchie.)'], bestie: 1, temi: [
    Te('coda', 'Che bella coda!', 'Yip yip! (La volpe se la avvolge intorno. Di notte le fa da coperta!)', { k: /cod|bell/ }), Te('furba', 'È vero che sei furba?', '(Ti guarda, si gira… e fa finta di niente. Eh sì, è furba!)', { k: /furb/ }), Te('senti', 'Che orecchie grandi!', 'Yip! (Sente un topolino camminare anche sotto la neve.)', { k: /orecch|sent/ }) ], addio: ['Yip!'] }),
  capibara: () => ({ nome: 'I capibara', apre: ['… (Il capibara ti guarda, tranquillissimo.)'], bestie: 1, temi: [
    Te('calmo', 'Sei sempre così calmo?', '… (Mastica piano. Direi proprio di sì.)', { k: /calm|tranquill/ }), Te('amici', 'Hai tanti amici?', 'Uiii! (Il capibara va d’accordo quasi con tutti: uccelli, scimmie, tartarughe…)', { k: /amic/ }), Te('nuota', 'Sai nuotare?', 'Uiii! (È un campione! Ha persino le zampe un po’ palmate.)', { k: /nuot|acqua/ }), Te('topo', 'Ma sei un topo gigante?', '… (Quasi! È il roditore più grande del mondo.)', { k: /topo|grand/ }) ], addio: ['Uiii!'] }),
  camel: () => ({ nome: 'Il cammello', apre: ['Brrruuuh! (Il cammello ti annusa il cappello.)'], bestie: 1, temi: [
    Te('gobba', 'Che cosa c’è nella gobba?', 'Bruuh. (Non acqua, come dicono tutti: c’è grasso, la sua scorta di energia!)', { k: /gobb|acqua/ }), Te('neve', 'Ti piace la neve?', 'Brrr! (Alza una zampa, poi l’altra. Preferiva la sabbia!)', { k: /neve|fredd/ }), Te('stanco', 'Sei stanco?', '(Sbadiglia con una bocca grandissima.)', { k: /stanc/ }) ], addio: ['Bruuuh!'] }),
  donkey: () => ({ nome: 'L’asinello', apre: ['Iii-ooo! (L’asinello muove le orecchie.)'], bestie: 1, temi: [
    Te('carezza', 'Posso accarezzarti?', 'Iii-ooo! (Appoggia la testa sulla tua mano. È morbidissimo.)', { k: /carezz/ }), Te('testardo', 'Sei testardo?', '(Pianta le zampe e non si muove. In verità è prudente: guarda sempre dove mette i piedi!)', { k: /testard/ }), Te('carota', 'Vuoi una carota?', 'Crunch! Iii-ooo! (Ne vorrebbe un’altra.)', { k: /carot|mang|fame/ }) ], addio: ['Iii-ooo!'] }),
  sheep: () => ({ nome: 'Una pecorella', apre: ['Beee! (La pecorella ti viene incontro.)'], bestie: 1, temi: [
    Te('lana', 'Che lana morbida!', 'Beee! (Con la sua lana si fanno le sciarpe. Forse anche la tua!)', { k: /lana|morbid/ }), Te('nome', 'Come ti chiami?', 'Beee-irba! (Ah, allora sei tu quella che scappa!)', { k: /nom/ }), Te('fame', 'Hai fame?', '(Annusa la neve. Cercava l’erba!)', { k: /fame|mang/ }) ], addio: ['Beee!'] }),
  neve: () => ({ nome: 'Il pupazzo di neve', apre: ['Brrr… oh, ciao! Sai che nessuno mi parla mai?', 'Ciao, Virginia! Io non mi muovo, ma ascolto tutto.'], temi: [
    Te('naso', 'Il tuo naso è una carota?', 'Sì! Per favore non dirlo all’asinello.', { k: /nas|carot/ }), Te('caldo', 'Hai paura del sole?', 'No. Quando mi sciolgo divento acqua, poi nuvola, e l’inverno dopo torno neve!', { k: /sol|cald|sciogl/ }), Te('freddo', 'Hai freddo?', 'Io? Io ho caldo! Mi farebbe piacere un gelato.', { k: /fredd|gelat/, poi: [['A che gusto?', ['Neve con pezzetti di neve!']], ['Ahah, sei buffo!', ['Buffo e rotondo: è il mio mestiere!']]] }), Te('solo', 'Ti senti solo?', 'Ogni tanto. Ma oggi no: sei passata tu!', { k: /sol[oa]|trist/ }) ], addio: ['Ciao! Io resto qui, eh.'] }),
  babbo: () => ({ nome: 'Babbo Natale', apre: ['Oh, oh, oh! Ti sento benissimo anche da quassù, Virginia!'], temi: [
    Te('stanco', 'Sei stanco dopo Natale?', 'Un pochino! Adesso faccio un giro tranquillo per guardare le luci.', { k: /stanc/ }), Te('renne', 'Come stanno le renne?', 'Benone! Rudolph ha il naso più lucido che mai.', { k: /renn|rudolph|nas/ }), Te('biscotti', 'Ti piacciono i biscotti?', 'Oh, oh, oh! Guarda la mia pancia e dimmi tu!', { k: /biscott|panci|mang/ }), Te('guida', 'Posso guidare la slitta?', 'Certo! Premi G, o apri i Giochi e scegli la slitta. Tieni forte le redini!', { k: /guid|slitt/ }) ], addio: ['Buon Natale, Virginia! Oh, oh, oh!'] }),
};
// what any of them answers to words typed by hand that match no topic of theirs. First the ones that matter
const PAROLE = [
  [/\d{5,}|indirizz|telefon|password|abito in|abito a |via [a-z]+ \d/, 'Aspetta! L’indirizzo, il telefono e le password sono segreti: non si scrivono nei giochi. Dilli solo alla mamma e al papà.'],
  [/trist|piang|\bho paura|\bmale\b|\baiuto\b|\bsola\b/, 'Mi dispiace. Quando mi sento così, io ne parlo con la mamma o con il papà. Prova anche tu: poi va meglio.'],
  [/stupid|\bscem|\bbrutt|cacca|cretin|\bodio|antipatic/, 'Ehi, usiamo parole gentili! Ricominciamo da capo?'],
  [/robot|computer|intelligen|sei ver|chi ti ha|claude|\bia\b/, 'Io sono un personaggio di questo gioco: le mie risposte le hanno scritte prima. Non penso davvero come fai tu!'],
  [/tancredi|fratell/, 'Tancredi? Il suo castello è di là dal ponte, in fondo al molo!'],
  [/mamma|papa|nonn/, 'Che bello! Salutali da parte mia.'],
  [/\bciao\b|salve|buon|ehi/, 'Ciao, ciao! Che bello parlare con te.'],
  [/come stai|come va|stai bene/, 'Sto benissimo, grazie! E tu?'],
  [/grazie/, 'Prego! Che bambina gentile.'],
  [/ti voglio bene|amic|bell|brav/, 'Che cosa carina! Sei gentile, Virginia.'],
  [/come ti chiami|chi sei|nome/, () => `Sono qui davanti a te: ${TK.D.nome}!`],
  [/\bbene\b|\bsi\b|\bok\b/, 'Evviva! Che bella notizia.'],
  [/scuola|compit|maestr/, 'Adesso ci sono le vacanze! La scuola può aspettare un pochino.'],
];
const NON_SO = ['Questa parola non la conosco ancora. Prova a dirmela in un altro modo!', 'Mmm, non ho capito bene. Scegli una delle domande qui sotto!'];
