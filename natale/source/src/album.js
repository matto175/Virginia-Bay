// The adventure: twelve gold stars hidden in the city, the album of things to do, its grand finale; and the map.
const AL = (() => { let a = {}; try { a = JSON.parse(localStorage.vbNataleAlbum) || {}; } catch {} return { stars: Array.isArray(a.stars) ? a.stars : [], done: Array.isArray(a.done) ? a.done : [], friends: +a.friends || 0, end: !!a.end }; })();
const keepAlbum = () => { store('vbNataleAlbum', JSON.stringify(AL)); badge(); };
const spoke = (k, r, l = 0) => { const s = SPOKES[k]; return [r * cos(s) - l * sin(s), r * sin(s) + l * cos(s)]; };
const STARS = [
  [[3.6, 176.5], 'vicino ai tavoli dei giochi'], [[0, 138.2], 'dietro alla capanna'], [spoke(0, 233, -3), 'sul ponte del viale'], [spoke(3, 50), 'in cima, dietro al grande albero'],
  [spoke(1, 288, -6), 'dove si tirano le palle di neve'], [spoke(2, 398, 2), 'sul ponte a nord-ovest'], [spoke(3, 336, -5), 'nel giardino oltre il grande albero'], [spoke(4, 233, 3), 'sul ponte a nord-est'],
  [spoke(5, 180, 6), 'lungo il viale di destra, dopo la capanna'], [spoke(5, 330, 5), 'nel giardino a sud-est'], [[0, 585], 'in fondo al molo'], [[0, 0], 'nell’accampamento del deserto'],
].map(([p, where], i) => ({ x: p[0], z: p[1], y: 0, where, i, at: 0 }));
{ const i = 1, f = 0.55, dx = WAY[i + 1][0] - WAY[i][0], dz = WAY[i + 1][1] - WAY[i][1], l = hypot(dx, dz); STARS[11].x = WAY[i][0] + dx * f - dz / l * 11; STARS[11].z = WAY[i][1] + dz * f + dx / l * 11; } // by the first camp fire (city.js)
const MISSIONS = [
  ['stelle', 'Trova le 12 stelle d’oro', 'Cammina o vola fino alla luce dorata', 'Ci sono 12 stelle d’oro nascoste in città!'],
  ['amici', 'Conosci 5 bambini', `${mob ? 'Tocca' : 'Clicca'} un bambino per salutarlo`, 'Hai già salutato tutti i bambini?'],
  ['neve', 'Vinci a palle di neve', '10 colpi a segno in un minuto', 'Giochiamo a palle di neve? Aprile dal menu Giochi!'],
  ['slitta', 'Consegna gli 8 doni', 'Guida la slitta negli anelli d’oro', 'Sai che puoi guidare la slitta di Babbo Natale?'],
  ['tris', 'Vinci una partita a tris', 'Contro il bambino, al tavolo dei giochi', 'Al tavolo vicino alla capanna si gioca a tris!'],
  ['tombola', 'Finisci una tombola', 'Da soli o con la famiglia', 'Facciamo una tombola tutti insieme?'],
  ['magi', 'Accompagna i Re Magi alla capanna', 'Seguili fino a Gesù Bambino', 'Segui i Re Magi: portano i doni a Gesù!'],
  ['babbo', 'Chiama Babbo Natale', 'E guardalo passare vicino', 'Se chiami Babbo Natale, lui arriva davvero!'],
].map(([id, title, how, tip]) => ({ id, title, how, tip }));
const done = (id) => AL.done.includes(id), nextStar = () => { let b = null, d = 1e9; for (const s of STARS) if (!AL.stars.includes(s.i)) { const q = hypot(s.x - F[CX], s.z - F[CZ]); if (q < d) { d = q; b = s; } } return b; };
function finish(id) {
  if (done(id)) return; AL.done.push(id); keepAlbum(); const m = MISSIONS.find((m) => m.id === id);
  setTimeout(() => { tell(`Album: ${m.title}. Fatto!`, 5); chime([0, 4, 7, 12, 7, 12, 16], 0.11, 0.11); { const x = F[CX] + 100 * sin(F[YAW]), z = F[CZ] - 100 * cos(F[YAW]); fireShow(4, x, z, F[CY] + 42, 25); if (PM === WALK || !PM) lookTo(x, F[CY] + 48, z, 6); } badge(true); }, PM === SLEIGH || PM === BALLGAME ? 6500 : 1800);
  if (AL.done.length === MISSIONS.length && !AL.end) { AL.end = true; keepAlbum(); setTimeout(finale, 9000); }
}
// everything done: the whole town looks up
function finale() {
  if (menu) { AL.end = false; return; } $('t').style.display === 'grid' && !TB.on && shut(); body.classList.add('fin'); const show = () => body.classList.remove('fin'); setTimeout(() => { addEventListener('pointerdown', show, { once: true }); addEventListener('keydown', show, { once: true }); }, 6000); setTimeout(show, 42000); travel([0, 27, 212, 0, 74, 0], () => { lookAt(0, 27, 212, 0, 74, 0); fireShow(46, 0, 0, 140, 75); tell('Hai completato l’album! Sei la stella di Virginia Bay!', 14); chime([0, 4, 7, 12, 16, 19, 24, 19, 24], 0.16, 0.13); if (sT < 0) callSanta(false); });
}
function badge(pop) { const n = AL.done.length, b = $('ba'); b.textContent = `${n}/${MISSIONS.length}`; if (pop) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); } $('st').textContent = `${AL.stars.length}/${STARS.length}`; }
let starT = 0;
function moveStars(dt, t) {
  const oz = !PM && OW.on, r = PM === SLEIGH ? 13 : PM === WALK || PM === BALLGAME ? 1.5 : 4.2, x = PM === SLEIGH ? DR.x : PM === WALK || PM === BALLGAME || oz ? HERO.x : F[CX], y = PM === SLEIGH ? DR.y : PM === WALK || PM === BALLGAME ? HERO.y + 0.8 : oz ? HERO.y : F[CY], z = PM === SLEIGH ? DR.z : PM === WALK || PM === BALLGAME || oz ? HERO.z : F[CZ]; starT -= dt;
  for (const s of STARS) {
    if (!s.y) { s.y = floorAt(s.x, s.z) + 1.25; if (AL.stars.includes(s.i)) hideAt(s.at); } if (AL.stars.includes(s.i)) continue; const d = hypot(s.x - F[CX], s.z - F[CZ]); if (d > 420) continue;
    putAt(s.at, s.x, s.y + 0.12 * sin(t * 2 + s.i), s.z, 1, qYaw(t * 1.6 + s.i)); if (starT < 0 && d < 160) puff(s.x, s.y - 0.4, s.z, 1, 1.3, t);
    if (!menu && PM !== TRAVEL && PM !== KINGS_ && hypot(s.x - x, (s.y - y) * 0.8, s.z - z) < r) {
      AL.stars.push(s.i); keepAlbum(); hideAt(s.at); puff(s.x, s.y, s.z, 80, 2, t); chime([0, 7, 12, 16, 19], 0.08, 0.12); { const a = F[CX] + 90 * sin(F[YAW]), b = F[CZ] - 90 * cos(F[YAW]); rocket(a, F[CY] + 42, b, 4, FIRE_C[1]); if (PM !== SLEIGH) lookTo(a, F[CY] + 38, b, 4); } HERO.joy = 1.8; const n = AL.stars.length; tell(n === STARS.length ? 'Tutte e 12 le stelle! Che esploratrice!' : `Stella d’oro! ${n} di ${STARS.length}`, 3.5); if (n === STARS.length) finish('stelle');
    }
  }
  if (starT < 0) starT = 0.12;
}
// everything that moves besides the sleigh, the caravan, the tables and the children
function moveWorld(dt, t) { stickDraw(); spread(250); moveStars(dt, t); moveFire(dt); if (!menu) moveBubbles(dt); parlaTick(dt); guFrame(dt, t); }

// ---- the sheets: games, album, map
const shut = () => { $('t').style.display = 'none'; $('t').textContent = ''; sheet = ''; }; let sheet = '';
function open_(name, title, cls = '') { const w = $('t'); w.textContent = ''; w.style.display = 'grid'; sheet = name; release(); const b = el('div', 'set ' + cls), x = el('button', 'shut', '✕'); x.setAttribute('aria-label', 'Chiudi'); x.onclick = shut; b.append(x, el('h2', '', title)); w.append(b); w.onclick = (e) => { if (e.target === w && sheet) shut(); }; return b; }
function openGames() {
  if (sheet === 'g') return shut(); const b = open_('g', 'A cosa giochiamo?'), g = el('div', 'tiles'); b.append(g);
  for (const [t, s, f] of [['Palle di neve', 'Un minuto contro cinque bambini', () => play(BALLGAME)], ['Guida la slitta', 'Consegna otto doni volando negli anelli', () => play(SLEIGH)], ['Tris', 'Contro un bambino, o in due', () => play(TRIS)], ['Tombola', 'Da uno a sei giocatori', () => play(TOMB)], ['Segui i Re Magi', 'Dal deserto fino alla capanna', () => play(KINGS_)], ['Fuochi d’artificio', 'Accendi il cielo sopra di te', () => { const x = F[CX] + 105 * sin(F[YAW]), z = F[CZ] - 105 * cos(F[YAW]); fireShow(12, x, z, F[CY] + 45, 34); lookTo(x, F[CY] + 55, z, 14); }]]) { const e = el('button'); e.append(el('b', '', t), el('span', '', s)); e.onclick = () => { shut(); f(); }; g.append(e); }
}
function openAlbum() {
  if (sheet === 'a') return shut(); const b = open_('a', 'L’album di Virginia'), u = el('ul', 'album'); b.append(el('p', '', AL.done.length === MISSIONS.length ? 'Album completo! Sei la stella di Virginia Bay.' : `Completa le ${MISSIONS.length} avventure: alla fine c’è una sorpresa in cielo.`), u);
  for (const m of MISSIONS) { const li = el('li', done(m.id) ? 'on' : ''), n = m.id === 'stelle' ? ` (${AL.stars.length} di 12)` : m.id === 'amici' ? ` (${min(5, AL.friends)} di 5)` : ''; li.append(el('i', '', done(m.id) ? '★' : '☆'), el('b', '', m.title + n), el('span', '', m.how)); if (!done(m.id)) { const g = el('button', guNow() === m.id ? 'on' : '', guNow() === m.id ? 'La freccia è qui' : 'Indicami'); g.onclick = () => { guPick(m.id); shut(); if (PM && PM !== WALK) leave(); }; li.append(g); } u.append(li); }
  const L = el('div', 'row'); if (AL.end) { const f = el('button', 'btn go', 'Rivedi il gran finale'); f.onclick = () => { shut(); finale(); }; L.append(f); } const a = el('button', 'btn', `Freccia guida: ${GU.off ? 'no' : 'sì'}`); a.onclick = () => { guPick(GU.off ? MISSIONS.find((m) => !done(m.id))?.id || '' : 'no'); shut(); openAlbum(); }; L.append(a); const r = el('button', 'btn', 'Ricomincia l’album'); r.onclick = () => { if (r.dataset.sure) { Object.assign(AL, { stars: [], done: [], friends: 0, end: false }); for (const e of KD) e.friend = 0; keepAlbum(); shut(); openAlbum(); } else { r.dataset.sure = 1; r.textContent = 'Sicura? Premi ancora'; } }; L.append(r); b.append(L);
}
const PLACES = [['La capanna', 0.8, 163, PI], ['Il grande albero', ...spoke(0, 50), PI], ['Tavoli dei giochi', 0, 196, PI], ['Palle di neve', ARENA.x, ARENA.z, atan2(ARENA.dx, ARENA.dz)], ['I cavalli', -11, 277.5, -2.02], ['Il porto', 0, 520, 0], ['Il ponte per Tancredi', 0, 630, 0], ['Il deserto', STARS[11].x - 7, STARS[11].z + 5, 1.2]];
function openMap() {
  if (sheet === 'm') return shut(); const b = open_('m', 'Dove andiamo?', 'map'), cols = el('div', 'cols'), side = el('div', 'side'), box = el('div', 'mapbox'), c = document.createElement('canvas'), N = 720, S = N / 1560, X = (x) => N * 0.42 + x * S, Z = (z) => N * 0.4 + z * S; c.width = c.height = N; box.append(c); cols.append(box, side); b.append(cols);
  const g = c.getContext('2d'), ring = (f, col) => { g.beginPath(); for (let i = 0; i <= 180; i++) { const t = i / 180 * TAU, r = typeof f === 'function' ? f(t) : f; g[i ? 'lineTo' : 'moveTo'](X(r * cos(t)), Z(r * sin(t))); } g.fillStyle = col; g.fill(); };
  g.fillStyle = '#16356b'; g.fillRect(0, 0, N, N); ring((t) => min(1500, coastR(t)), '#dfe8f5'); g.save(); g.clip(); g.fillStyle = '#e3bf86'; g.beginPath(); g.moveTo(X(400), Z(-190)); g.lineTo(N, Z(-560)); g.lineTo(N, N); g.lineTo(X(300), N); g.lineTo(X(330), Z(290)); g.fill(); g.restore();
  for (const [f, col] of [[RB.out, '#6fa4dc'], [RB.gar, '#eef4fc'], [RB.cho, '#6fa4dc'], [RB.chi, '#eef4fc'], [RB.mid, '#6fa4dc'], [RB.civ, '#f7f2e6'], [RB.moat, '#6fa4dc'], [85, '#efe3c4']]) ring(f, col);
  g.strokeStyle = '#c9b48c'; g.lineWidth = 7; for (const s of SPOKES) { g.beginPath(); g.moveTo(X(60 * cos(s)), Z(60 * sin(s))); g.lineTo(X(425 * cos(s)), Z(425 * sin(s))); g.stroke(); } g.lineWidth = 6; g.beginPath(); g.moveTo(X(0), Z(420)); g.lineTo(X(0), Z(605)); g.stroke(); g.strokeStyle = '#b070ff'; g.beginPath(); g.moveTo(X(0), Z(612)); g.lineTo(X(0), Z(676)); g.stroke();
  g.setLineDash([3, 7]); g.strokeStyle = '#b3761f'; g.lineWidth = 3; g.beginPath(); WAY.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](X(p[0]), Z(p[1]))); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#1f7a3a'; for (const k of [0, 1, 2]) { g.beginPath(); g.moveTo(X(0), Z(0) - 34 + k * 9); g.lineTo(X(0) + 9 + k * 5, Z(0) - 12 + k * 11); g.lineTo(X(0) - 9 - k * 5, Z(0) - 12 + k * 11); g.fill(); }
  const dot = (x, z, r, col) => { g.beginPath(); g.arc(X(x), Z(z), r, 0, TAU); g.fillStyle = col; g.fill(); g.strokeStyle = '#0b1733'; g.lineWidth = 2; g.stroke(); }, me = HERO.seen ? HERO : { x: F[CX], z: F[CZ] };
  for (const s of STARS) if (!AL.stars.includes(s.i)) { g.fillStyle = '#ffcf3a'; g.strokeStyle = '#7a4a00'; g.lineWidth = 1.5; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * PI / 5 - PI / 2, r = i % 2 ? 4.5 : 10; g[i ? 'lineTo' : 'moveTo'](X(s.x) + r * cos(a), Z(s.z) + r * sin(a)); } g.closePath(); g.fill(); g.stroke(); }
  if (abs(me.x) < 900 && abs(me.z) < 900) dot(me.x, me.z, 8, '#9a4ad0');
  const D_ = []; const at = (t, x, z, f, cls = '') => D_.push({ t, f, cls, x: X(x) / N * 100, y: Z(z) / N * 100 }), put_ = ({ t, x, y, f, cls }, no) => { const k = no + 1, e = el('button', cls, k), l = el('button', 'place ' + cls); l.append(el('b', '', k), t); e.setAttribute('aria-label', t); e.style.left = `${x}%`; e.style.top = `${y}%`; e.onclick = l.onclick = () => { shut(); f(); }; box.append(e); side.append(l); };
  for (const [t, x, z, y] of PLACES) at(t, x, z, () => goPlace(x, z, y)); at('Re Magi', cLead[0], cLead[2], () => play(KINGS_), 'live'); for (let n = 0; n < 60; n++) for (const p of D_) for (const q of D_) if (p !== q) { const dx = q.x - p.x + 1e-3, dy = q.y - p.y, d = hypot(dx, dy); if (d < 8.6) { const m = (8.6 - d) / 4 / d; p.x -= dx * m; p.y -= dy * m; q.x += dx * m; q.y += dy * m; } } D_.forEach(put_); side.append(el('p', '', 'Le stelle d’oro sono quelle da trovare. Il pallino viola sei tu.'));
  const v = el('div', 'row'); side.append(el('p', '', 'Oppure guarda dall’alto:'), v); [['Tutta la città', 0], ['Il viale', 1], ['I canali', 2], ['Sotto l’albero', 3], ['I tetti', 4], ['La costa', 5]].forEach(([t, i]) => { const e = el('button', 'btn', t); e.onclick = () => { shut(); home = FREE; toggleText(); const p = POSES[i]; travel(p, () => lookAt(...p)); }; v.append(e); });
}
