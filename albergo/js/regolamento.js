// Il regolamento che si legge nel gioco, con parole nostre.
export function regolamento({ MONDI, ICONE, TINTE, NOME_AUTO, PAGA_BANCA, soldi }) {
  const icona = (t) => `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="${TINTE[t]}"/><path transform="translate(4.800 4.800) scale(.6)" fill="#fff" fill-rule="evenodd" d="${ICONE[t]}"/></svg>`;
  const c = (t, nome, testo) => `<div>${icona(t)}<p><strong>${nome}</strong><br>${testo}</p></div>`;
  return `<h2>Come si gioca</h2>
<p>Sei in viaggio con la tua ${NOME_AUTO} su un'isola che ha dentro ${Object.keys(MONDI).length} mondi. Compra terreni, costruisci alberghi e fai pagare le notti a chi si ferma da te. Vince l'ultimo che resta in gioco, quando tutti gli altri hanno finito soldi e terreni.</p>
<h3>Prima di partire</h3>
<p>Si gioca da 2 a 4 sullo stesso computer, a turno. In 2 o in 3 ognuno comincia con ${soldi(16000)}, in 4 con ${soldi(12000)}. Comincia il più giovane.</p>
<h3>Il tuo turno</h3>
<ol><li>Tira il dado e vai avanti di quel numero.</li><li>Se la casella è occupata, vai alla prima libera più avanti.</li><li>Se ti fermi davanti all'ingresso di un albergo non tuo, paghi le notti.</li><li>Poi fai l'azione della casella, se vuoi.</li><li>Se hai fatto 6, giochi un altro turno.</li></ol>
<h3>Le caselle</h3>
<div class="caselle">
${c('V', 'Terreno in vendita', 'Puoi comprare uno dei due terreni accanto, se non ha ancora edifici. Se è già di un altro giocatore, glielo prendi pagandogli metà prezzo: non può dire di no.')}
${c('P', 'Permesso di costruire', 'Scegli un tuo terreno e quanti edifici vuoi, poi tira il dado dei permessi.')}
${c('I', 'Ingresso in regalo', 'Metti gratis un ingresso a uno dei tuoi alberghi.')}
${c('R', 'Costruzione in regalo', 'Aggiungi gratis un edificio. Se ci sono già tutti, ricevi il parco giochi.')}
${c('F', 'Partenza', 'Non succede niente. Ti godi il panorama.')}
</div>
<h3>Il dado dei permessi</h3>
<ul><li><strong>Verde ✓</strong> (3 facce su 6): permesso concesso, paghi il prezzo.</li><li><strong>Rosso ✕</strong>: permesso rifiutato, riprovi un'altra volta.</li><li><strong>A di Albergo</strong>: costruisci gratis.</li><li><strong>×2</strong>: permesso concesso, ma paghi il doppio.</li></ul>
<p>Il primo edificio è sempre quello principale. Se il permesso arriva, devi costruire: se i soldi non bastano, vai all'asta.</p>
<h3>La banca e il Comune</h3>
<ul><li><strong>Linea rossa, la banca:</strong> ogni volta che la passi ricevi ${soldi(PAGA_BANCA)}.</li><li><strong>Linea gialla, il Comune:</strong> ogni volta che la passi puoi comprare un ingresso per ciascuno dei tuoi alberghi.</li></ul>
<h3>Gli ingressi</h3>
<p>Senza ingresso nessuno può entrare, quindi nessuno paga. Serve almeno l'edificio principale. In ogni casella ci sta un solo ingresso: se dall'altra parte della strada c'è un albergo di un altro, chi arriva prima blocca il posto. Vicino alla banca e al Comune, dove il marciapiede è grigio, non si mettono ingressi.</p>
<h3>Gli ospiti</h3>
<p>Chi si ferma davanti al tuo ingresso tira il dado: il numero dice quante notti resta. Il conto è notti per prezzo di una notte. Più stelle ha l'albergo, più costa: ogni edificio vale una stella, il parco giochi dà l'ultima.</p>
<h3>I parchi giochi</h3>
<p>Quando un albergo ha tutti gli edifici, all'inizio di un tuo turno puoi comprare il suo parco giochi. Non serve il permesso.</p>
<h3>L'asta</h3>
<p>Se non riesci a pagare devi vendere un terreno o un albergo intero, con i suoi ingressi. Gli altri fanno offerte e vince la più alta. Se nessuno offre, l'albergo viene smontato e il terreno torna in vendita.</p>
<h3>Bancarotta</h3>
<p>Chi resta senza soldi e senza terreni esce dal gioco. Se avete cominciato in 3 o in 4 e restate in due, la banca smette di dare soldi.</p>
<h3>Partita breve</h3>
<p>È una regola nostra: dopo 12 giri di tavolo vince chi ha di più, contando soldi, terreni, edifici, parchi e ingressi al prezzo pieno.</p>
<h3>Giocare contro il computer</h3>
<p>Nel menu scegli quanto è bravo: facile, normale o difficile. Il computer non bara mai: ha gli stessi dadi e gli stessi prezzi. Quello facile spende tutto e si dimentica gli ingressi. Quello difficile mette da parte i soldi per le notti e sceglie bene dove costruire.</p>
<h3>Comandi</h3>
<p>Trascina per girare intorno all'isola, usa la rotella per avvicinarti. Tocca un mondo per vedere i suoi prezzi. Tocca un animale per conoscerlo: riesci a scoprirli tutti? Se il gioco va a scatti, spegni Grafica alta. Invio o spazio premono il pulsante rosso. La partita si salva da sola a ogni turno, su questo computer.</p>
<h3>Visitare l'isola</h3>
<p>Con <b>A piedi</b> cammini tra gli alberghi: usa le frecce oppure tocca dove vuoi andare. Davanti a una porta premi <b>Entra</b>. Intanto la partita ti aspetta. Con <b>In auto</b> guardi la strada dalla tua ${NOME_AUTO}, e con <b>Mappa</b> arrivi subito in un luogo.</p>
`;
}
