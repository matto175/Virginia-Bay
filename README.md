# Virginia Bay

Una città da esplorare in volo nel browser, piena di vita: più di cento bambine e bambini che giocano sui grandi viali
(girotondi che ogni 14 secondi fanno "tutti giù per terra", rincorse, palla, salto della corda) e, nei prati dei
giardini, cavalli, volpi e capibara che passeggiano.

**Si apre con Chrome o Edge su computer** (serve WebGPU). Tasti: W A S D per volare, Q / E giù e su, mouse per
guardarsi intorno, 1–8 per i panorami (il 7 porta davanti al girotondo del viale sud, l'8 dai cavalli), Esc per il menu.
Su telefono e tablet: tieni il dito giù per volare, fallo scorrere per girare.

## Da dove viene

Virginia Bay è una versione modificata di **[Atlantis](https://github.com/Noniv/atlantis)** di Maksymilian Dendura,
pubblicata con licenza MIT (vedi [LICENSE](LICENSE)). Il README originale, con la spiegazione di come è stata fatta
la città, è in [README-atlantis.md](README-atlantis.md).

Cosa abbiamo cambiato:
- bambine e bambini animati con quattro giochi (`meshKids` in `source/src/plants.js`, `kidPose` e il materiale `KID` in
  `source/src/sh_scene.js`, posizioni in `source/src/city.js`);
- cavalli, volpi e capibara (`meshAnimals`, `aniPose`, materiale `ANIMAL`), in radure tenute libere da alberi e fiori;
- panorami 7 e 8 (`source/src/layout.js`);
- nome, testi in italiano e interfaccia viola (`source/template.html`, `source/src/main.js`).

## Ricostruire `index.html`

```
cd source
npm install
npm run build        # index.html compresso
npm run build:dev    # dev.html leggibile, con strumenti di prova
```
