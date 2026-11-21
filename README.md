# Virginia Bay

Una città da esplorare in volo nel browser, con bambine e bambini che giocano: girotondi sui grandi viali (che ogni
14 secondi fanno "tutti giù per terra") e rincorse nel quartiere dei giardini.

**Si apre con Chrome o Edge su computer** (serve WebGPU). Tasti: W A S D per volare, Q / E giù e su, mouse per
guardarsi intorno, 1–7 per i panorami (il 7 porta davanti al girotondo del viale sud), Esc per il menu.
Su telefono e tablet: tieni il dito giù per volare, fallo scorrere per girare.

## Da dove viene

Virginia Bay è una versione modificata di **[Atlantis](https://github.com/Noniv/atlantis)** di Maksymilian Dendura,
pubblicata con licenza MIT (vedi [LICENSE](LICENSE)). Il README originale, con la spiegazione di come è stata fatta
la città, è in [README-atlantis.md](README-atlantis.md).

Cosa abbiamo cambiato:
- bambine e bambini animati (`meshKids` in `source/src/plants.js`, `kidPose` e il materiale `KID` in
  `source/src/sh_scene.js`, posizioni in `source/src/city.js`);
- panorama 7 sul girotondo (`source/src/layout.js`);
- nome, testi in italiano e interfaccia viola (`source/template.html`, `source/src/main.js`).

## Ricostruire `index.html`

```
cd source
npm install
npm run build        # index.html compresso
npm run build:dev    # dev.html leggibile, con strumenti di prova
```
