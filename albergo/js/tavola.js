// La mappa dell'isola: percorso della strada, coste, confini dei mondi e posto di ogni cosa.
// Le misure sono in "passi" di una mappa larga 1500 e alta 1290, vista dall'alto (y verso chi guarda).
export const PASSO = 0.026, CENTRO = [750, 650];
// centro della strada, due punti per casella (metà e fine), in senso orario dalla casella di partenza
export const STRADA = [[239, 677], [160, 638], [112, 567], [111, 505], [114, 440], [130, 378], [157, 325], [201, 280], [242, 242], [300, 222], [360, 217], [415, 226], [462, 245], [514, 270], [570, 284], [626, 281], [674, 259], [722, 230], [775, 222], [835, 238], [884, 272], [925, 322], [966, 370], [1020, 398], [1075, 415], [1130, 426], [1190, 435], [1252, 452], [1305, 479], [1350, 523], [1378, 579], [1396, 640], [1398, 705], [1382, 770], [1348, 828], [1303, 868], [1248, 895], [1192, 903], [1134, 894], [1080, 876], [1026, 856], [970, 833], [921, 808], [862, 780], [804, 764], [738, 770], [680, 801], [646, 860], [632, 930], [627, 1000], [618, 1064], [588, 1130], [530, 1172], [454, 1168], [395, 1135], [365, 1070], [355, 1000], [355, 925], [357, 850], [348, 787], [333, 735], [290, 700]];
export const COSTA = [[-135, 640], [-140, 430], [-125, 200], [-80, 0], [60, -115], [280, -130], [500, -105], [690, -110], [820, -75], [895, -40], [975, -100], [1240, -135], [1480, -115], [1605, 20], [1640, 250], [1610, 480], [1595, 660], [1650, 840], [1625, 1050], [1520, 1240], [1340, 1365], [1150, 1415], [900, 1410], [650, 1400], [400, 1420], [150, 1405], [-50, 1320], [-125, 1130], [-130, 960], [-85, 835]];
// fuori dalla strada: [zona, confine di inizio, di fine] in caselle, e il punto della costa dove arriva il confine
export const FUORI = [['garage', 30, 33, [-85, 835], [-140, 430]], ['maldive', 2, 6, [-140, 430], [520, -105]], ['banca', 6, 9, [520, -105], [895, -40]], ['parigi', 9, 16, [895, -40], [1600, 690]], ['venezia', 16, 21, [1600, 690], [1040, 1412]], ['egitto', 21, 26, [1040, 1412], [540, 1405]], ['lapponia', 26, 30, [540, 1405], [-85, 835]]];
export const FIUME = [[893, -50], [835, 20], [745, 130], [660, 235], [626, 330], [612, 420], [600, 500], [548, 600], [460, 652], [370, 692], [285, 742], [220, 785], [100, 815], [-20, 832], [-98, 836]];
const RIVA = FIUME.slice(4, 10), MURETTO = [[968, 420], [962, 600], [958, 757]];
// dentro la strada: [mondo, tratti di strada, punti di chiusura]
export const DENTRO = [['cina', [[-0.5, 7]], [RIVA]], ['massa', [[7, 11], [21, 30.5]], [MURETTO, [...RIVA].reverse()]], ['sicilia', [[11, 21]], [[...MURETTO].reverse()]]];
export const FONTANA = [768, 512];
export const CANALE = [[1000, 1222], [1120, 1212], [1250, 1200], [1390, 1155], [1510, 1070], [1590, 965], [1640, 838]];
export const LAGUNA = [[-100, 300], [-95, 150], [-50, 10], [70, -85], [280, -98], [440, -85], [430, -30], [280, -42], [110, -28], [10, 50], [-35, 160], [-50, 300]];
// [cosa, x, y, scala, giro]
export const DECORI = {
  genova: [['lampione', 1030, 205, 1], ['lampione', 1215, 270, 1], ['lampione', 1400, 340, 1], ['albero', 890, 60, 1], ['albero', 1480, 140, 1.1], ['albero', 1570, 290, 1], ['bouganville', 1040, 290, 1.1], ['bouganville', 1220, -40, 1.2], ['basilico', 1200, 325, 1.5], ['basilico', 1060, 200, 1.5], ['basilico', 1420, 260, 1.5], ['albero', 1010, -20, 1], ['bouganville', 1540, 560, 1.1]],
  rovaniemi: [['pino', 255, 850, 1.1], ['pino', 100, 1175, 1.2], ['pino', 500, 1335, 1], ['pino', -60, 1000, 1.4], ['pino', 285, 1350, 1.2], ['pino', 80, 860, 1.3], ['pino', 300, 1240, 0.9], ['lampione', 270, 1010, 1], ['lampione', 160, 1110, 1]],
  grecia: [['ulivo', 445, 110, 1], ['ulivo', -45, 350, 1], ['ulivo', 470, 10, 1], ['bouganville', 25, 180, 1], ['bouganville', 240, 125, 1.1], ['bouganville', 400, 40, 1], ['ombrellone', 420, -20, 0.9]],
  fiabe: [['rosa', 1145, 680, 0.9], ['rosa', 1135, 515, 0.9], ['lilla', 1165, 830, 0.8], ['lilla', 1280, 560, 0.9], ['lecca', 1060, 610, 1], ['lecca', 955, 738, 1], ['lavanda', 1130, 640, 1.4], ['lecca', 1335, 750, 0.9]],
  hawaii: [['palma', 1165, 1135, 1.1], ['palma', 1330, 1085, 1], ['palma', 1490, 1055, 1.1], ['ibisco', 1080, 1150, 1], ['ibisco', 1530, 920, 1], ['ibisco', 1335, 960, 0.9], ['palma', 1355, 1290, 1.2], ['ombrellone', 1420, 1210, 0.9]],
  marrakech: [['palma', 975, 985, 1], ['palma', 745, 965, 1], ['palma', 985, 1290, 1.1], ['palma', 600, 1300, 1], ['arancio', 710, 1110, 0.9], ['bouganville', 1000, 1080, 1], ['lanternina', 830, 1040, 1], ['lanternina', 900, 1040, 1], ['lanternina', 750, 1190, 1]],
  giappone: [['ciliegio', 300, 335, 0.9], ['ciliegio', 450, 325, 0.8], ['ciliegio', 545, 350, 0.8], ['lanterna', 318, 455, 1], ['lanterna', 440, 465, 1], ['bambu', 535, 520, 1], ['acero', 195, 520, 0.9], ['acero', 350, 560, 0.8]],
  londra: [['orologio', 880, 690, 0.95], ['cabina', 735, 700, 1], ['cabina', 560, 680, 0.9], ['albero', 430, 950, 1], ['albero', 440, 830, 0.9], ['lampione', 700, 700, 1], ['lampione', 850, 600, 1], ['albero', 435, 760, 1], ['rose', 600, 880, 1.5], ['rose', 470, 690, 1.5], ['rose', 700, 660, 1.4], ['albero', 650, 420, 0.9], ['albero', 850, 415, 0.9]],
  parigi: [['albero', 890, 60, 1], ['albero', 1040, 290, 0.9], ['albero', 1395, 370, 0.9], ['albero', 1570, 290, 1.1], ['albero', 1220, -40, 1.1], ['albero', 1010, -20, 1], ['albero', 1480, 120, 1.1], ['albero', 1540, 560, 1], ['lampione', 1030, 205, 1], ['lampione', 1215, 270, 1], ['rose', 1200, 325, 1.4], ['rose', 1060, 200, 1.4], ['rose', 1420, 260, 1.4]],
  lapponia: [['pino', 255, 850, 1.1], ['pino', 100, 1175, 1.2], ['pino', 500, 1335, 1], ['pino', -60, 1000, 1.4], ['pino', 285, 1350, 1.2], ['pino', 80, 860, 1.3], ['pino', 300, 1240, 0.9], ['pino', -50, 1180, 1.2]],
  maldive: [['palma', 445, 110, 1], ['palma', -45, 350, 1.1], ['palma', 470, 10, 1.1], ['palma', 25, 180, 0.9], ['ombrellone', 240, 125, 0.9], ['ombrellone', 420, -20, 0.9]],
  sicilia: [['limone', 1145, 680, 0.9], ['arancio', 1135, 515, 0.9], ['limone', 1165, 830, 0.8], ['limone', 1280, 560, 0.9], ['girasoli', 1060, 610, 1.5], ['girasoli', 955, 738, 1.4]],
  venezia: [['lampione', 1165, 1135, 1], ['lampione', 1330, 1085, 1], ['lampione', 1490, 1055, 1], ['lampione', 1080, 1150, 1], ['lampione', 1530, 920, 1], ['rose', 1155, 1105, 1.3], ['rose', 1335, 960, 1.3]],
  egitto: [['palma', 975, 985, 1], ['palma', 745, 965, 1], ['palma', 985, 1290, 1.1], ['palma', 600, 1300, 1], ['palma', 710, 1110, 0.9]],
  cina: [['ciliegio', 300, 335, 0.9], ['ciliegio', 450, 325, 0.8], ['ciliegio', 545, 350, 0.8], ['lanterna', 318, 455, 1], ['lanterna', 440, 465, 1], ['bambu', 535, 520, 1], ['bambu', 195, 520, 0.9]],
  massa: [['ulivo', 430, 945, 0.9], ['ulivo', 730, 625, 0.9], ['ulivo', 890, 700, 1], ['ulivo', 560, 690, 1], ['cipresso', 650, 420, 1], ['cipresso', 850, 415, 1], ['cipresso', 435, 760, 1], ['girasoli', 600, 880, 1.5], ['girasoli', 470, 690, 1.5], ['rose', 700, 660, 1.4]],
};
// terzo tabellone: stessi punti del posto che occupa, con le piante del luogo nuovo
const come = (id, cambi, ...altri) => [...DECORI[id].map(([n, ...r]) => [cambi[n] || n, ...r]), ...altri];
Object.assign(DECORI, {
  newyork: come('parigi', { rose: 'lampione', lampione: 'idrante' }), finlandia: come('lapponia', {}, ['betulla', 160, 1110, 1], ['betulla', -60, 900, 1.1]), sicilia2: come('maldive', { palma: 'limone', ombrellone: 'arancio' }, ['girasoli', 300, 60, 1.4]), cina2: DECORI.cina,
  australia: come('egitto', { palma: 'eucalipto' }, ['eucalipto', 640, 1190, 0.9]), ancona: come('sicilia', { limone: 'ulivo', arancio: 'cipresso' }), maldive2: come('hawaii', { ibisco: 'palma' }),
  venezia2: [['campanile', 880, 690, 0.8], ['lampione', 700, 700, 1], ['lampione', 850, 600, 1], ['lampione', 435, 760, 1], ['lampione', 430, 950, 1], ['lampione', 650, 420, 1], ['lampione', 850, 415, 1], ['rose', 600, 880, 1.5], ['rose', 470, 690, 1.5], ['rose', 700, 660, 1.4]],
});
export const RONDA = {
  mondi: { delfini: [-235, 90], manta: [130, -215], aurora: [330, -330], stormi: [['gabbianoinvolo', 1400, 1120, 4, 4.6, 3.4, 0.55], ['gabbianoinvolo', 100, 0, 2, 4, 3, 0.5], ['colomboinvolo', 1200, 140, 5, 5, 2.6, 0.42]] },
  bay: { delfini: [-235, 90], balena: [1790, 1010], aurora: [330, -330], stormi: [['gabbianoinvolo', 1500, 60, 4, 5, 3.4, 0.55], ['gabbianoinvolo', 100, 0, 2, 4, 3, 0.5], ['colomboinvolo', 1190, 140, 4, 5, 2.6, 0.42]] },
  mondi3: { delfini: [-235, 90], manta: [1770, 1040], aurora: [240, 1640], stormi: [['gabbianoinvolo', 1200, 650, 3, 4.6, 3, 0.5], ['gabbianoinvolo', 1400, 1120, 3, 4.4, 3.2, 0.5], ['colomboinvolo', 1200, 140, 5, 6, 2.6, 0.42]] },
};
