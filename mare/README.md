# Il mondo sott'acqua

Una pagina sola, valida per i due giochi, senza niente da scaricare a parte:

- `?chi=virginia`: **Perlamarina**, dal gioco Virginia Bay di Natale. Pesci parlanti e magici, sirene, tritoni e il castello della
  Regina. Sette avventure.
- `?chi=tancredi`: **Gli abissi di Re Tenaglia**, da [Tancredi's Castle](https://github.com/matto175/Tancredis-Castle). Granchi, meduse,
  lo squalo Dentone e la rocca del re. Sei avventure.

Personaggi, luoghi e storie sono originali. Nessuno si fa male: le bolle fanno il solletico e chi perde ci riprova.

Comandi: il cerchio a sinistra (o W A S D e le frecce) per nuotare, i pulsanti a destra per salire, scendere, cavalcare e agire.
"Portami" accompagna verso la prossima tappa. La partita si salva da sola sul dispositivo (`vbMare`, `tcMare` in localStorage).

Ci si arriva dai due giochi: dal menu, o dal pulsante "Tuffati sott'acqua!" che compare mentre si nuota (`porte.js` nei due repository).
"Torna a Virginia Bay" o "Torna al Castello di Tancredi", nel menu, riporta al gioco di partenza.

Usa WebGL 2 con [three.js](https://threejs.org) (licenza MIT). Per ricostruire `index.html`: `cd source`, `npm install`, `node build.mjs`.
