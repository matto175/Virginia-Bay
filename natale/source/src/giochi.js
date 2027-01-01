// Things to do: walking with Virginia, driving the sleigh, travelling with the Wise Men, noughts and crosses, the tombola, snowballs.
// PM is what is being played (0: flying freely); its panel is #y in template.html.
const FREE = 0, KINGS_ = 1, SLEIGH = 2, TRIS = 3, TOMB = 4, WALK = 5, BALLGAME = 6, TRAVEL = 7; let PM = FREE, home = WALK; // home: how she gets about when no game is on, on foot or flying
const local = (t, x, z) => [t.x + x * cos(t.yaw) + z * sin(t.yaw), t.z - x * sin(t.yaw) + z * cos(t.yaw)];
const speak = (s, rate = 0.95, pitch = 1.1) => { try { if (musicOff()) return; const v = voice(); if (!v) return; const u = new SpeechSynthesisUtterance(s); u.voice = v; u.lang = v.lang; u.rate = rate; u.pitch = pitch; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch {} };

// an Italian voice installed on this device; browsers load the list only after the first question
let voiceIt = null; const voice = () => { try { return voiceIt ||= speechSynthesis.getVoices().find((v) => v.localService && /^it/i.test(v.lang)); } catch { return null; } }; voice(); try { speechSynthesis.addEventListener('voiceschanged', voice); } catch {}

// ---- noughts and crosses. cell k = row * 3 + column, rows towards the open side; 1 candy cane (X), 2 wreath (O)
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const SKILL = [[0.45, 0.2, 0.2], [0.9, 0.75, 0.5], [1, 1, 1]]; // how often a child completes a line, blocks one, takes the centre
const G3 = { b: new Uint8Array(9), age: new Float64Array(9), turn: 1, first: 1, mode: 'auto', lv: 1, wait: 1.5, over: 0, win: null, score: [0, 0, 0], reach: [0, 0], joy: [0, 0] };
const winLine = (b) => LINES.find(([x, y, z]) => b[x] && b[x] === b[y] && b[x] === b[z]);
function minimax(b, me, p) { // the best score for `me` with p to move
  const w = winLine(b); if (w) return b[w[0]] === me ? 10 : -10; let best = null; for (let i = 0; i < 9; i++) if (!b[i]) { b[i] = p; const s = minimax(b, me, 3 - p) * 0.95; b[i] = 0; if (best === null || (p === me ? s > best : s < best)) best = s; } return best === null ? 0 : best;
}
function think(b, p, lv) {
  const S = SKILL[lv], open = []; for (let i = 0; i < 9; i++) if (!b[i]) open.push(i); const makes = (q) => open.find((i) => { b[i] = q; const w = winLine(b); b[i] = 0; return w; });
  let m = Math.random() < S[0] ? makes(p) : undefined; if (m === undefined && Math.random() < S[1]) m = makes(3 - p); if (m !== undefined) return m;
  if (lv === 2) { let bs = -1e9, c = []; for (const i of open) { b[i] = p; const s = minimax(b, p, 3 - p); b[i] = 0; if (s > bs + 1e-6) { bs = s; c = [i]; } else if (s > bs - 1e-6) c.push(i); } return c[(Math.random() * c.length) | 0]; }
  if (!b[4] && Math.random() < S[2]) return 4; return open[(Math.random() * open.length) | 0];
}
const names3 = () => (G3.mode === 'two' ? ['Bastoncini', 'Ghirlande'] : ['Tu', 'Il bambino']);
function new3(first = 1) { G3.b.fill(0); G3.turn = G3.first = first; G3.over = 0; G3.win = null; G3.wait = 1.1; G3.joy = [0, 0]; say3(); }
function say3(s) {
  if (PM !== TRIS) return; const [a, b] = names3(), S = G3.score; $('y1').textContent = s || (G3.mode === 'two' ? (G3.turn === 1 ? 'Tocca ai bastoncini' : 'Tocca alle ghirlande') : G3.turn === 1 ? `Tocca a te: ${mob ? 'tocca' : 'clicca'} una casella` : 'Il bambino ci pensa…');
  $('y2').textContent = `${a} ${S[0]} · ${b} ${S[1]} · Pari ${S[2]}`;
}
function put3(k) {
  if (G3.b[k] || G3.over) return; const p = G3.turn; G3.b[k] = p; G3.age[k] = 0; G3.reach[p - 1] = 1; G3.turn = 3 - p; G3.wait = 1.3 + Math.random() * 0.9; if (PM === TRIS) chime([p === 1 ? 7 : 3], 0, 0.12);
  const w = winLine(G3.b), full = G3.b.every((v) => v);
  if (w || full) {
    G3.over = 1; G3.ended = performance.now(); G3.win = w || null; G3.wait = PM === TRIS ? 1e9 : 4; if (w) G3.joy[p - 1] = 1;
    if (PM === TRIS) { const S = G3.score; S[w ? p - 1 : 2]++; const me = w && (p === 1 || G3.mode === 'two'); say3(!w ? 'Pari! Bravi tutti e due' : G3.mode === 'two' ? `Tris! Vincono ${p === 1 ? 'i bastoncini' : 'le ghirlande'}` : p === 1 ? 'Tris! Hai vinto!' : 'Questa volta fa tris il bambino. Rivincita?'); chime(me ? [0, 4, 7, 12, 16] : w ? [7, 4, 0] : [4, 4], 0.12); if (me) { if (G3.mode === 'cpu') finish('tris'); const t = TABLES[0]; puff(t.x, LAND + 1, t.z, 70, 2.6, F[TIME]); } }
  } else say3();
}
function moveTables(dt, t) {
  const T0 = TABLES[0], T1 = TABLES[1]; if (hypot(F[CX] - T0.x, F[CZ] - T0.z) > 320 && PM !== TRIS) return;
  G3.wait -= dt;
  if (G3.wait < 0) { if (G3.over) new3(3 - G3.first); else if (G3.mode === 'auto' || (G3.mode === 'cpu' && G3.turn === 2)) put3(think(G3.b, G3.turn, G3.mode === 'auto' ? 1 : G3.lv)); }
  let nX = 0, nO = 0; const c = cos(T0.yaw / 2), s = sin(T0.yaw / 2);
  for (let k = 0; k < 9; k++) {
    const p = G3.b[k]; if (!p) continue; G3.age[k] += dt; const a = min(1, G3.age[k] / 0.45), y = LAND + 0.02 + T_TOP + 0.03 + 0.32 * (1 - a) * (1 - a) + (G3.win && G3.win.includes(k) ? 0.05 + 0.05 * sin(t * 6 + k) : 0), [x, z] = local(T0, (k % 3 - 1) * T_CELL, (floor(k / 3) - 1) * T_CELL);
    putAt(p === 1 ? T0.X + nX++ : T0.O + nO++, x, y, z, 1.05, [0, s, 0, c]);
  }
  while (nX < 5) hideAt(T0.X + nX++); while (nO < 5) hideAt(T0.O + nO++);
  for (let i = 0; i < 2; i++) { G3.reach[i] = max(0, G3.reach[i] - dt * 1.1); G3.joy[i] = max(0, G3.joy[i] - dt * 0.25); kidDo(T0, i, sin(PI * min(1, G3.reach[i])) ** 0.7 || 0, min(1, G3.joy[i] * 3)); }
  for (let i = 0; i < 4; i++) { const q = (t * 0.21 + i * 0.27) % 1; TB.cheer[i] = max(0, TB.cheer[i] - dt * 0.3); kidDo(T1, i, q < 0.12 ? sin(PI * q / 0.12) : 0, min(1, TB.cheer[i] * 2)); }
}
const kB = new Uint32Array(1), kidDo = (t, i, reach, joy) => { kB[0] = rgb(0.13 + i * 0.27, joy, reach, 5 / 255); Q.writeBuffer(bInst, (t.kids + i) * 48 + 32, kB); };
// the cell under the pointer: the camera's ray meets the table top
function cellAt(px, py) {
  const U = UB[V_MAIN], u = (px / canvas.offsetWidth * 2 - 1) * U[O_RIGHT + 3], v = (1 - py / canvas.offsetHeight * 2) * TANH, d = [0, 1, 2].map((i) => U[O_FWD + i] + U[O_RIGHT + i] * u + U[O_UP + i] * v), h = LAND + T_TOP + 0.05, k = (h - F[CY]) / d[1], t = TABLES[0]; if (!(k > 0)) return -1;
  const X = F[CX] + d[0] * k - t.x, Z = F[CZ] + d[2] * k - t.z, x = X * cos(t.yaw) - Z * sin(t.yaw), z = X * sin(t.yaw) + Z * cos(t.yaw), i = round(x / T_CELL) + 1, j = round(z / T_CELL) + 1; return i < 0 || i > 2 || j < 0 || j > 2 ? -1 : j * 3 + i;
}
const mine3 = () => !G3.over && (G3.mode === 'two' || G3.turn === 1);

// ---- the tombola: real rules, all at one screen; people and children of the city (played by the computer)
const TB = { pl: [], out: [], left: [], won: [], cheer: [0, 0, 0, 0], auto: 0, on: false, self: true, top: 5, fast: false };
const PRIZES = [['Ambo', 10], ['Terna', 15], ['Quaterna', 20], ['Cinquina', 30], ['Tombola', 60]];
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
function card() { // 3 rows of 9, five numbers a row; tens by column, 1 to 3 in each
  const n = Array(9).fill(1); for (let k = 0; k < 6;) { const c = (Math.random() * 9) | 0; if (n[c] < 3) { n[c]++; k++; } }
  const room = [5, 5, 5], C = Array.from({ length: 3 }, () => Array(9).fill(0));
  for (const c of shuffle([...Array(9).keys()]).sort((a, b) => n[b] - n[a])) {
    const rows = shuffle([0, 1, 2]).sort((a, b) => room[b] - room[a]).slice(0, n[c]).sort(), lo = c * 10 || 1, hi = c === 8 ? 90 : c * 10 + 9, N = shuffle(Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)).slice(0, n[c]).sort((a, b) => a - b);
    rows.forEach((r, i) => { C[r][c] = N[i]; room[r]--; });
  }
  return room.some((r) => r) ? card() : C;
}
const CITY = ['Sofia', 'Omar', 'Giulia', 'Leo', 'Amira', 'Pietro'];
function tombSetup() {
  const w = $('t'); w.textContent = ''; TB.on = false; TB.auto = 0; let L; try { L = JSON.parse(store('vbTombola')); } catch {} if (!Array.isArray(L) || !L.length) L = [['Virginia', 1], ['Papà', 1], ['Sofia', 0], ['Omar', 0]];
  const box = el('div', 'set'), list = el('div', 'list'), cards = el('select'); [1, 2, 3].forEach((n) => { const o = el('option', '', n === 1 ? '1 cartella a testa' : `${n} cartelle a testa`); o.value = n; cards.append(o); }); cards.value = store('vbCartelle') || 1; cards.setAttribute('aria-label', 'Cartelle per giocatore');
  const read = () => [...list.children].map((r) => [r.querySelector('input').value.trim() || 'Giocatore', +r.querySelector('select').value]);
  const draw = (L) => { list.textContent = ''; L.forEach(([n, h], i) => { const r = el('div'), a = el('input'), s = el('select'), x = el('button', 'x', '✕'); a.value = n; a.maxLength = 14; a.setAttribute('aria-label', 'Nome'); [['Gioca qui', 1], ['Bambino del gioco', 0]].forEach(([t, v]) => { const o = el('option', '', t); o.value = v; s.append(o); }); s.value = h; s.setAttribute('aria-label', 'Chi gioca'); x.setAttribute('aria-label', 'Togli'); x.onclick = () => { const q = read(); q.splice(i, 1); draw(q); }; r.append(a, s); if (L.length > 1) r.append(x); list.append(r); }); add.style.display = L.length < 6 ? '' : 'none'; };
  const add = el('button', 'btn', '+ Aggiungi un giocatore'), go = el('button', 'btn go', 'Comincia'); add.onclick = () => { const q = read(); q.push([CITY.find((c) => !q.some((p) => p[0] === c)) || 'Amico', 0]); draw(q); };
  go.onclick = () => { const q = read(); store('vbTombola', JSON.stringify(q)); store('vbCartelle', cards.value); tombStart(q, +cards.value); };
  const len = el('select'); [['Partita breve, fino alla cinquina', 5], ['Partita lunga, fino alla tombola', 6]].forEach(([t, v]) => { const o = el('option', '', t); o.value = v; len.append(o); }); len.value = store('vbDurata') || 5; len.setAttribute('aria-label', 'Durata'); const save = () => { TB.top = +len.value; store('vbDurata', len.value); };
  const quick = el('button', 'btn go', 'Gioca subito'); quick.onclick = () => { save(); tombStart(read(), +cards.value); TB.run.onclick(); }; go.className = 'btn'; const start = go.onclick; go.onclick = () => { save(); start(); };
  const more = el('details', 'more'); more.append(el('summary', '', 'Scegli i giocatori'), list, add, cards, len, go); box.append(el('h2', '', 'La tombola di Natale'), el('p', '', 'Da uno a sei giocatori, tutti davanti a questo schermo.'), quick, more); w.append(box); draw(L);
}
function tombStart(L, n) {
  const w = $('t'); w.textContent = ''; Object.assign(TB, { on: true, out: [], left: shuffle(Array.from({ length: 90 }, (_, i) => i + 1)), won: [], auto: 0, wait: 0 });
  TB.pl = L.map(([name, human]) => ({ name, human, sweets: 0, cards: Array.from({ length: n }, card) }));
  const G = el('div', 'game'), side = el('div', 'side'), main = el('div', 'main'); TB.ball = el('div', 'ball', '?'); TB.msg = el('p', 'msg', 'Pronti? Estrai il primo numero!'); TB.msg.setAttribute('role', 'status'); TB.btn = el('button', 'btn go', 'Estrai un numero'); TB.btn.onclick = extract; TB.run = el('button', 'btn', 'Estrai da solo'); TB.run.onclick = () => { TB.auto = TB.auto ? 0 : 1; TB.wait = 0.2; TB.run.textContent = TB.auto ? 'Ferma' : 'Estrai da solo'; }; TB.pace = el('button', 'btn', TB.fast ? 'Ritmo: veloce' : 'Ritmo: calmo'); TB.pace.onclick = () => { TB.fast = !TB.fast; TB.pace.textContent = TB.fast ? 'Ritmo: veloce' : 'Ritmo: calmo'; };
  const lab = el('label', 'self'), ck = el('input'); ck.type = 'checkbox'; ck.checked = TB.self; ck.onchange = () => { TB.self = ck.checked; if (TB.self) paintCards(true); }; lab.append(ck, ' Copri i numeri da solo');
  TB.prz = el('ul', 'prz'); PRIZES.slice(0, TB.top - 1).forEach(([p, c]) => { const li = el('li'); li.append(el('b', '', p), el('span', '', `${c} caramelle`)); TB.prz.append(li); }); side.append(TB.ball, TB.msg, TB.btn, TB.run, TB.pace, lab, TB.prz);
  const all = el('div', 'cards'); for (const p of TB.pl) { p.box = el('section', p.human ? 'pl' : 'pl cpu'); p.tag = el('h3', '', p.name); p.box.append(p.tag); p.cells = []; for (const C of p.cards) { const g = el('div', 'card'); for (const r of C) for (const v of r) { const b = el(v && p.human ? 'button' : 'i', v ? 'n' : '', v || ''); if (v) { p.cells.push([v, b]); if (p.human) b.onclick = () => { if (TB.out.includes(v)) { b.className = 'n on'; chime([5], 0, 0.08); } }; } g.append(b); } p.box.append(g); } all.append(p.box); }
  const board = el('div', 'board'); TB.cell = [0]; for (let i = 1; i <= 90; i++) { const c = el('i', '', i); TB.cell.push(c); board.append(c); } main.append(all, board); G.append(side, main); w.append(G); TB.btn.focus();
}
function paintCards(all) { for (const p of TB.pl) for (const [v, b] of p.cells) if (TB.out.includes(v) && b.className !== 'n on') b.className = TB.self || !p.human ? 'n on' : 'n hot'; }
function extract() {
  if (!TB.on || !TB.left.length) return; const v = TB.left.pop(); TB.out.push(v); TB.ball.textContent = v; TB.ball.classList.remove('pop'); void TB.ball.offsetWidth; TB.ball.classList.add('pop'); TB.cell.forEach((c) => c && c.classList.remove('now')); TB.cell[v].className = 'on now'; paintCards(); chime([9], 0, 0.1);
  const lv = TB.won.length, need = lv + 2, has = (p) => p.cards.some((C) => { const rows = C.map((r) => r.filter((x) => x && TB.out.includes(x)).length); return need < 6 ? rows.some((n) => n >= need) : rows.every((n) => n === 5); }), W = TB.pl.filter(has); let said = `${v}`;
  if (W.length) {
    const [name, sweets] = PRIZES[lv], who = W.map((p) => p.name).join(' e '); TB.won.push(who); const each = floor(sweets / W.length); W.forEach((p) => { p.sweets += each; }); TB.pl.forEach((p) => { p.tag.textContent = `${p.name} · ${p.sweets} caramelle`; });
    const li = TB.prz.children[lv]; li.className = 'on'; li.lastChild.textContent = who; TB.msg.textContent = `${name}! ${who}, ${each} caramelle`; said = `${v}. ${name} per ${who}!`; chime(need === 6 ? [0, 4, 7, 12, 7, 12, 16, 19] : [0, 4, 7], 0.12); TB.cheer = TB.cheer.map(() => 1); TB.wait = TB.fast ? 3.5 : 7;
    const t = TABLES[1]; puff(t.x, LAND + 1, t.z, 60, 3.4, F[TIME]);
    if (need === TB.top) { TB.on = false; TB.pace.style.display = 'none'; const top = max(...TB.pl.map((p) => p.sweets)); TB.msg.textContent += `. In testa: ${TB.pl.filter((p) => p.sweets === top).map((p) => p.name).join(' e ')}, con ${top} caramelle.`; TB.btn.textContent = 'Giochiamo ancora'; TB.btn.onclick = tombSetup; TB.run.style.display = 'none'; finish('tombola'); }
  } else { TB.msg.textContent = `È uscito il ${v}. ${90 - TB.out.length} numeri nel cestino.`; TB.wait = TB.fast ? 1.5 : 4.5; }
  speak(said);
}

// ---- playing: camera, panel, input
const CHAP = ['I Re Magi attraversano il deserto dietro alla stella cometa', 'Ecco la neve! La carovana arriva a Virginia Bay', 'Lungo il viale, verso la capanna…', 'Gaspare, Melchiorre e Baldassarre portano i doni a Gesù Bambino']; let chap = -1;
const btns = (L) => { const b = $('y3'); b.textContent = ''; for (const [t, f, on] of L) { const e = el('button', on ? 'on' : '', t); e.onclick = () => { e.blur(); f(); }; b.append(e); } };
function play(m) {
  if (PM === m) { if (m === KINGS_) nextChapter(); return; }
  if (sheet) shut(); if (PM) leave(true); if (document.pointerLockElement) document.exitPointerLock(); release(); PM = m; canvas.className = '';
  if (m === WALK) { home = WALK; body.classList.add('w'); toggleText(); canvas.className = 'd'; if (!HERO.seen) placeHero(1.4, 171, PI); WC.cut = 1; return; }
  body.classList.add('y'); $('y1').textContent = $('y2').textContent = ''; $('ar').style.display = m === SLEIGH ? '' : 'none'; btns([]); $('y').className = 'm' + m; note.className = '';
  if (m === KINGS_) { shotI = 0; shotT = 0; shotCut = true; chap = -1; btns([['Prossima tappa', nextChapter], ['Cambia visuale', () => { shotI++; shotT = 0; shotCut = true; }]]); }
  if (m === SLEIGH) { startDrive(); DR.cut = 1; DR.tx = DR.ty = 0; mx = innerWidth / 2; my = innerHeight / 2; sleighBtns(); DR.onHit = hit; tell(mob ? 'Usa il comando rotondo: segui la freccia d’oro!' : 'Sposta il mouse o usa il comando rotondo: segui la freccia d’oro!', 6); }
  if (m === TRIS) { G3.mode = 'cpu'; G3.score = [0, 0, 0]; new3(); trisBtns(); }
  if (m === BALLGAME) { startMatch(); canvas.className = 'c'; body.classList.add('w'); btns([['Ricomincia', startMatch]]); }
  if (m === TOMB) { $('t').style.display = 'grid'; tombSetup(); }
  shotT = 0;
}
const sleighBtns = () => btns([[`Aiuto: ${easy ? 'sì' : 'no'}`, () => { easy = !easy; store('vbAiuto', easy ? 1 : 0); sleighBtns(); tell(easy ? 'Le renne ti aiutano a trovare gli anelli' : 'Ora guidi tutto tu: più veloce!', 3); }], ['Lascia un dono', dropGift], ['Ricomincia', () => { startDrive(); DR.cut = 1; }]]);
const trisBtns = () => btns([...['Facile', 'Medio', 'Difficile'].map((t, i) => [t, () => { G3.mode = 'cpu'; G3.lv = i; G3.score = [0, 0, 0]; new3(); trisBtns(); }, G3.mode === 'cpu' && G3.lv === i]), ['In due', () => { G3.mode = 'two'; G3.score = [0, 0, 0]; new3(); trisBtns(); }, G3.mode === 'two'], ['Nuova partita', () => new3(3 - G3.first)]]);
const nextChapter = () => { skipChapter(F[TIME]); shotI = 0; shotT = 0; shotCut = true; chap = -1; };
const hit = () => { if (DR.done) finish('slitta'); if (!DR.done) { tell(['Bravissima!', 'Centro!', 'Dono consegnato!', 'Giù dal camino!'][DR.n % 4], 1.8); return; } const s = round(DR.clock), old = +store('vbSlitta' + (easy ? '2' : '')) || 0, rec = !old || s < old; if (rec) store('vbSlitta' + (easy ? '2' : ''), s); tell(`Tutti i doni consegnati in ${clockOf(s)}!${rec ? ' È il tuo record!' : ''}`, 9); chime([0, 4, 7, 12, 16, 19, 24], 0.13); };
const clockOf = (s) => `${floor(s / 60)}:${String(floor(s % 60)).padStart(2, '0')}`;
// flying or on foot
const toggleText = () => { $('xw').lastChild.textContent = home === WALK ? 'Vola' : 'Cammina'; };
function flyOrWalk() {
  if (home === WALK) { home = FREE; if (PM) leave(true); if (HERO.seen) { F[CX] = HERO.x; F[CY] = HERO.y + 2.2; F[CZ] = HERO.z; } else F[CY] += 1.5; F[PIT] = 0.05; F[VY] = 9; OW.want = 4.5; toggleText(); tell(mob ? 'In volo con Fiocca, la civetta bianca! Usa il comando rotondo' : 'In volo con Fiocca, la civetta bianca! Usa il comando rotondo o tieni premuto il mouse', 5); }
  else { if (PM) leave(true); const x = OW.on ? OW.x : F[CX] + 5 * sin(F[YAW]), z = OW.on ? OW.z : F[CZ] - 5 * cos(F[YAW]), p = landAt(x, z); placeHero(p[0], p[1], PI - F[YAW]); play(WALK); tell(mob ? 'Tocca dove vuoi andare' : 'Clicca dove vuoi andare', 3); }
}
// stop playing; `stay`: another game or the menu follows, so do not go back to walking
function leave(stay) {
  const m = PM; if (!m) return; PM = FREE; body.classList.remove('y', 'w'); JOY.on = false; ptr.clear(); release(); mdx = mdy = lkx = lky = l2x = l2y = 0; F[VX] = F[VY] = F[VZ] = 0; canvas.className = '';
  if (m === SLEIGH) stopDrive(); if (m === TRIS) { G3.mode = 'auto'; G3.over = 1; G3.wait = 2; } if (m === TOMB) { TB.on = false; TB.auto = 0; $('t').style.display = 'none'; $('t').textContent = ''; try { speechSynthesis.cancel(); } catch {} }
  if (m === BALLGAME) endMatch(); if (m === SLEIGH && F[CY] > 60) F[PIT] = -0.25;
  if (!stay && home === WALK) { if (m === KINGS_ && hypot(cLead[0], cLead[2]) < 440) placeHero(...landAt(cLead[0] + 3 * cLead[4] - 3 * cLead[3], cLead[2] - 3 * cLead[3] - 3 * cLead[4]), atan2(cLead[3], cLead[4])); if (m === BALLGAME) HERO.v = 0; play(WALK); }
}
// the camera glides to (x, y, z) looking at (tx, ty, tz)
const glide = (dt, ...T) => { const e = shotT === 0 ? 1 : 1 - exp(-dt * 2.5); shotT += dt; for (let i = 0; i < 6; i++) P6[i] += (T[i] - P6[i]) * e; if (e === 1) F[RESET] = 1; aim(); };
function playFrame(dt) {
  if (PM === WALK) { walkFrame(dt, F[TIME]); return; } if (PM === BALLGAME) { walkFrame(dt, F[TIME]); matchFrame(dt); return; } if (PM === TRAVEL) { travelFrame(dt); return; }
  if (PM === KINGS_) { followCaravan(dt); const c = chapterOf(); if (c !== chap) { chap = c; $('y1').textContent = CHAP[c]; speak(CHAP[c], 0.9, 1); } if (c === 3) finish('magi'); $('y2').textContent = ''; }
  else if (PM === SLEIGH) {
    const D = DR, dz = (v) => { const a = min(1, max(0, abs(v) - 0.14) / 0.6); return (0.45 * a + 0.55 * a * a) * Math.sign(v); }; let tx, ty;
    if (tN > 0) { const s = 4 / min(innerWidth, innerHeight); tx = clamp((tx_() - tx0) * s, -1, 1); ty = -clamp((ty_() - ty0) * s, -1, 1); } else if (mob) tx = ty = 0; else { tx = dz(mx / innerWidth * 2 - 1); ty = -dz(my / innerHeight * 2 - 1); }
    if (JOY.on) { tx = JOY.x; ty = -JOY.y; } else if (!mob && $('js').matches(':hover')) tx = ty = 0; if (kr || kl) tx = kr - kl; if (kf || kb || ku || kd) ty = clamp(kf + ku - kb - kd, -1, 1); D.tx = tx; D.ty = ty; D.boost = ks || mB & 1 || tN > 1 ? 1 : 0;
    $('y1').textContent = D.done ? `Tutti gli ${D.goals.length} doni consegnati in ${clockOf(D.clock)}` : `Doni consegnati ${D.n} di ${D.goals.length}`; const b = +store('vbSlitta' + (easy ? '2' : '')) || 0; $('y2').textContent = D.done ? 'Vola dove vuoi, o ricomincia' : `Tempo ${clockOf(D.clock)}${b ? ` · Record ${clockOf(b)}` : ''} · ${round(D.dist / 5) * 5 || 5} m${D.up > 12 ? ', più in alto' : D.up < -12 ? ', più in basso' : ''}`;
    $('ar').style.transform = `rotate(${-(D.dir || 0) / DEG}deg)`; $('ar').style.visibility = D.done ? 'hidden' : '';
  }
  else if (PM === TRIS) { const t = TABLES[0], [x, z] = local(t, 0.05 * sin(F[TIME] * 0.4), 1.5), [a, b] = local(t, 0, 0.1); glide(dt, x, LAND + 1.78, z, a, LAND + T_TOP - 0.06, b); canvas.className = mine3() && cellAt(mx, my) >= 0 && !G3.b[cellAt(mx, my)] ? 'c' : 'd'; }
  else { const t = TABLES[1], a = 0.25 * sin(F[TIME] * 0.12), [x, z] = local(t, 3.4 * sin(a), 3.4 * cos(a)); glide(dt, x, LAND + 2.5, z, t.x, LAND + 0.8, t.z); if (TB.on && TB.auto && (TB.wait -= dt) < 0) extract(); }
}
const tx_ = () => tx, ty_ = () => ty;
function playKey(e) { // true if the key was for the game
  const c = e.code; if (c === 'Escape') { if (PM === WALK) ui(true); else leave(); return true; }
  if (PM === WALK || PM === BALLGAME) {
    if (c === 'Space') { e.preventDefault(); hop = 1; return true; } if (c === 'KeyX') { hurl(); return true; }
    if (PM === BALLGAME) return !/^(Key[WASDGRTOMH]|Arrow\w+|Shift\w+)$/.test(c); if (/^Digit[1-9]$/.test(c)) { home = FREE; leave(true); toggleText(); } return c === 'KeyV' || c === 'KeyC';
  }
  if (PM === SLEIGH && c === 'Space') { e.preventDefault(); dropGift(); return true; }
  if (PM === TRIS && /^(Digit|Numpad)[1-9]$/.test(c)) { if (mine3()) put3(+c.slice(-1) - 1); return true; }
  return PM === TRIS || PM === TOMB ? !/^Key[RGTOBPM]$/.test(c) : /^Digit/.test(c);
}
