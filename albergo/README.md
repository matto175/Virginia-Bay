# Albergo, il mondo degli alberghi

Gioco da tavolo in 3D per la famiglia: da 2 a 4 giocatori sullo stesso computer, anche contro il computer (facile, normale, difficile: `js/computer.js`).

Si apre `index.html` da un sito (per esempio GitHub Pages); con il doppio clic sul file i browser bloccano i moduli. In locale: `npx serve`.

- `js/dati.js`: mondi, prezzi, caselle, nome delle macchine (`NOME_AUTO`)
- `js/motore.js`: le regole, senza grafica
- `js/scena.js`, `js/modelli.js`, `js/kit.js`: isola, edifici, animali e auto
- `js/gioco.js`, `js/regolamento.js`: pulsanti, turni e regolamento
- `npm test`: prove delle regole e partite simulate

Usa [three.js](https://threejs.org) 0.170.0 (licenza MIT), caricato da jsDelivr.

## I tre tabelloni

Si sceglie dal menu: "Il mondo degli alberghi", "Alberg's Bay" o "Il mondo degli alberghi, 30 dicembre". Hanno la stessa strada, le stesse regole e gli stessi prezzi. In `js/dati.js` il campo `posto` dice quale terreno occupa ogni luogo; `js/modelli2.js` contiene gli edifici di Alberg's Bay e `js/tavola.js` la mappa.

Il terzo tabellone (`mondi3`) è la stessa mappa vista dal lato opposto: `tavola.gira` è vero e la scena gira telecamera, paesaggi e numeri. I suoi edifici stanno in `js/modelli3.js`.

La pianta sta in `js/piante.js`, cioè posizione, misura e numero di ogni piazzola, dei parchi giochi, della Banca e del Comune. È la stessa del cartellone stampato: si cambia solo qui, e palazzi e percorsi a piedi si adattano.

## Animali e grafica

- `js/animali.js`: le forme degli animali, dove vivono, come si muovono e le curiosità da toccare.
- `js/materie.js`: tegole, legno, pietra, erba, sabbia, neve e acqua, disegnate dallo shader.
- Grafica alta (ombre negli angoli e bagliori) si alleggerisce da sola se il computer fatica, oppure con il pulsante in alto.

## Visita

- `js/visita.js`: il pupazzetto, dove può camminare, la strada più corta e gli interni degli alberghi.
- La partita si ferma durante la visita e riprende dallo stesso punto.
- Prezzi, tariffe e numero di edifici sono quelli del gioco da tavolo (edizione 2023-2024). Le partite salvate prima del 29/12/2026 finiscono con i valori di allora (`PRIMA` in `js/dati.js`).

## Musica e salvataggi

`js/musica.js` contiene una musica per ogni luogo e una per l'isola, scritte come note e suonate dal browser. Sei sono melodie popolari o antiche, libere da diritti; le altre sono nuove.

La partita in corso si salva a ogni turno (`albergoPartita` nel browser). Con "Salva" se ne mettono da parte fino a 12 (`albergoSalvate`); quella in corso ci finisce da sola quando se ne comincia o se ne riprende un'altra.
