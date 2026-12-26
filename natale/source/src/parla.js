// Talking with the characters: near one of them a button appears ("Parla con Sofia", key E); a panel then shows what they
// say and up to four things to answer, with the keys 1-4, a click or a tap. The words are in dialoghi.js.
// The first part is the same in both worlds (twin: matto175/Tancredis-Castle, source/src/parla.js); the second, from PW on, is
// this world's: who can be talked to, and how they stand still and turn meanwhile.
const CHI = []; // characters that stand in one place, noted by city.js while it puts them there: { k, x, z, r }
const TK = { on: false, who: null, D: null, near: null, opts: [], used: new Map(), visti: new Set(), scan: 0, t: 0, act: 0, actT: 0, end: 0, view: 0, last: '', fai: null }; // view: 0-1, the camera looks lower, so that the panel does not cover them
const pEl = (tag, id, text) => { const e = document.createElement(tag); if (id) e.id = id; if (text !== undefined) e.textContent = text; return e; };
const pStyle = pEl('style'), pBtn = pEl('button', 'pb'), pBox = pEl('section', 'pa'), pName = pEl('h3'), pText = pEl('p'), pOpts = pEl('div', 'po2'), pClose = pEl('button', 'px', '✕'), pVoice = pEl('button', 'pv2', '🔊'), pForm = pEl('form', 'pf'), pIn = pEl('input'), pSend = pEl('button', '', 'Dillo');
pStyle.textContent = `
#pb { position: absolute; left: 50%; bottom: 4.6em; z-index: 2; display: none; transform: translateX(-50%); padding: .6em 1.1em; border-radius: 1.6em; background: var(--pk); color: var(--pt); font-size: 1.25em; white-space: nowrap; box-shadow: 0 0 0 3px #fff8e6, 0 .2em 1em #000a; }
#pb b { margin-left: .5em; padding: 0 .45em; border-radius: .2em; background: #fff0c4; color: #14171c; } @media (pointer: coarse) { #pb b, #po2 b { display: none; } }
.g #pb.on { display: block; } #pb:hover, #pa button:hover { filter: brightness(1.12); }
#pa { position: absolute; left: 50%; bottom: 1em; z-index: 3; display: none; box-sizing: border-box; width: min(44em, 94%); max-height: 62%; overflow: auto; transform: translateX(-50%); padding: .9em 1.2em 1em; border-radius: 1em; background: #fffaf0f5; color: #1c2440; box-shadow: 0 0 0 3px var(--pk), 0 .4em 1.6em #000a; }
.g #pa.on { display: block; } #pa h3 { margin: 0 5em .15em 0; font-size: 1.1em; color: var(--pk); } #pa p { min-height: 2.6em; margin: 0 0 .5em; font-size: 1.35em; line-height: 1.3; font-weight: 600; }
#po2 { display: grid; grid-template-columns: 1fr 1fr; gap: .5em; } #po2 button { padding: .6em .8em; border-radius: .7em; background: var(--pk); color: var(--pt); font-size: 1.08em; line-height: 1.2; text-align: left; } #po2 b { margin-right: .5em; opacity: .75; } #po2 .via { background: #e4dccb; color: #1c2440; }
#px, #pv2 { position: absolute; top: .5em; right: .6em; width: 2.1em; height: 2.1em; border-radius: 50%; background: #e4dccb; color: #1c2440; } #pv2 { right: 3.1em; } #pv2.off { opacity: .4; }
#pf { display: flex; gap: .5em; margin: .6em 0 0; } #pf input { flex: 1; min-width: 0; padding: .45em .7em; border: 2px solid var(--pk); border-radius: .7em; background: #fff; color: #1c2440; font: inherit; user-select: text; } #pf button { padding: .4em 1em; border-radius: .7em; background: var(--pk); color: var(--pt); }
@media (max-height: 520px) { #pa { padding: .6em .9em .7em; max-height: 74%; } #pa p { font-size: 1.15em; min-height: 0; } #po2 button { padding: .45em .7em; } #pb { bottom: 3.8em; } }`;
pBox.setAttribute('role', 'dialog'); pBox.setAttribute('aria-label', 'Chiacchierata'); pText.setAttribute('role', 'status'); pClose.setAttribute('aria-label', 'Saluta e chiudi'); pVoice.setAttribute('aria-label', 'Leggi ad alta voce'); pClose.type = pVoice.type = 'button';
pIn.maxLength = 60; pIn.placeholder = 'Oppure scrivi tu…'; pIn.setAttribute('aria-label', 'Scrivi che cosa vuoi dire'); pIn.autocomplete = 'off'; pForm.append(pIn, pSend);
pBox.append(pName, pText, pOpts, pForm, pVoice, pClose); document.head.append(pStyle); document.body.append(pBtn, pBox);
const pPick = (a) => (Array.isArray(a) ? a[(Math.random() * a.length) | 0] : typeof a === 'function' ? pPick(a()) : a);
const pNorm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' ');

function parlaDice(s) { pText.textContent = s; if (PW.voce()) PW.leggi(s); }
// the choices: what follows from the last answer, or three topics not touched yet; always a way to say goodbye
function parlaScelte(poi) {
  const D = TK.D; let L;
  if (poi) L = poi.map(([d, r, gesto]) => ({ d, r, gesto }));
  else { let U = TK.used.get(D.nome); if (!U) TK.used.set(D.nome, U = new Set()); L = D.temi.filter((t) => !U.has(t.id)); if (!L.length) { const last = TK.last; U.clear(); L = D.temi.filter((t) => t.id !== last); } L = L.slice(0, 3); }
  TK.opts = L; pOpts.textContent = ''; [...L, null].forEach((o, i) => { const b = pEl('button'); b.type = 'button'; b.append(pEl('b', '', i + 1), o ? o.d : 'Ciao, a presto!'); if (!o) b.className = 'via'; b.onclick = () => { b.blur(); parlaRisponde(i); }; pOpts.append(b); });
}
function parlaSu(o) { // she has said o: the answer
  if (o.id) { TK.used.get(TK.D.nome)?.add(o.id); TK.last = o.id; } parlaDice(pPick(o.r)); TK.act = o.gesto || 0; TK.actT = 2.6; if (o.gesto) PW.gesto?.(o.gesto);
  if (o.fai) { TK.fai = o.fai; TK.end = 2; pOpts.textContent = ''; TK.opts = []; return; } parlaScelte(o.poi);
}
function parlaRisponde(i) { if (!TK.on || TK.end > 0) return; if (i === TK.opts.length) { parlaDice(pPick(TK.D.addio)); PW.saluta?.(); TK.opts = []; pOpts.textContent = ''; TK.end = 1.8; } else if (TK.opts[i]) parlaSu(TK.opts[i]); }
// words typed by hand are only compared, here in the page, with the words the character knows
function parlaScritto(s) {
  s = pNorm(s).trim(); if (!s || !TK.on || TK.end > 0) return; const serio = PAROLE.slice(0, 3).find(([k]) => k.test(s)), o = !serio && TK.D.temi.find((t) => t.k && t.k.test(s)); if (o) { parlaSu(o); return; }
  const g = serio || PAROLE.find(([k]) => k.test(s)); parlaDice(pPick(g ? g[1] : NON_SO)); parlaScelte();
}
function parlaApri(c) {
  if (!c || TK.on) return; PW.fermo?.(); TK.on = true; TK.who = c; TK.t = 0; TK.act = 0; TK.end = 0; TK.fai = null; TK.D = PW.dialogo(c); PW.apre?.(c);
  pName.textContent = TK.D.nome; pForm.style.display = PW.scrive && !TK.D.bestie ? '' : 'none'; pVoice.style.display = PW.haVoce() ? '' : 'none'; pVoice.className = PW.voce() ? '' : 'off'; pBtn.className = ''; pBox.className = 'on'; document.documentElement.classList.add('parla'); parlaDice(pPick(TK.D.apre)); TK.visti.add(TK.D.nome); parlaScelte();
}
function parlaChiudi() { if (!TK.on) return; const f = TK.fai; TK.on = false; TK.who = null; TK.fai = null; TK.near = null; TK.scan = 0.6; pIn.value = ''; pIn.blur(); pBox.className = ''; document.documentElement.classList.remove('parla'); PW.zitto(); return f; }
// every frame
function parlaTick(dt) {
  TK.view += ((TK.on ? 1 : 0) - TK.view) * (1 - Math.exp(-dt * 4));
  if (!PW.libero()) { parlaChiudi(); if (TK.near) { TK.near = null; pBtn.className = ''; } return; }
  if (TK.on) {
    TK.t += dt; TK.actT -= dt; if (TK.end > 0 && (TK.end -= dt) <= 0) { const f = parlaChiudi(); if (f) f(); return; }
    if (PW.lontano(TK.who)) { parlaChiudi(); return; } PW.guarda(dt, TK.who); return;
  }
  if ((TK.scan -= dt) > 0) return; TK.scan = 0.15; const c = PW.vicino(), was = TK.near; TK.near = c;
  if ((c && c.id) !== (was && was.id)) { pBtn.className = c ? 'on' : ''; if (c) { pBtn.textContent = '💬 ' + c.invito; pBtn.append(pEl('b', '', 'E')); } }
}
pBtn.onclick = () => { pBtn.blur(); parlaApri(TK.near); }; pClose.onclick = () => { pClose.blur(); parlaChiudi(); };
pVoice.onclick = () => { pVoice.blur(); const v = !PW.voce(); PW.voce(v); pVoice.className = v ? '' : 'off'; if (v) PW.leggi(pText.textContent); else PW.zitto(); };
pForm.onsubmit = (e) => { e.preventDefault(); const s = pIn.value; pIn.value = ''; parlaScritto(s); };
// before the game's own keys: while they talk, 1-4 answer and Esc closes
addEventListener('keydown', (e) => {
  if (!document.body.classList.contains('g') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (!TK.on) { if (e.code === 'KeyE' && !e.repeat && TK.near && !/^(INPUT|SELECT)$/.test(e.target.tagName)) { e.preventDefault(); e.stopImmediatePropagation(); parlaApri(TK.near); } return; }
  if (e.target === pIn) { if (e.code === 'Escape') pIn.blur(); e.stopImmediatePropagation(); return; }
  const n = /^(?:Digit|Numpad)([1-4])$/.exec(e.code); if (n) { e.stopImmediatePropagation(); if (!e.repeat) parlaRisponde(n[1] - 1); } else if (e.code === 'Escape') { e.stopImmediatePropagation(); parlaChiudi(); } else if (/^(KeyE|Digit\d)$/.test(e.code)) e.stopImmediatePropagation();
}, true);

// ---- this world: Virginia Bay at Christmas
pStyle.textContent += ':root { --pk: #7a35ad; --pt: #fff; } .parla #xs, .parla #wk { display: none !important; }';
const GENTE = { star: 'Parla con la guida', drummer: 'Parla con il tamburino', torch: 'Parla con il portatore di luce', merchant: 'Parla con il mercante', shepherd: 'Parla con il pastore', woman: 'Parla con la signora', camel: 'Saluta il cammello', pack: 'Saluta il cammello', donkey: 'Saluta l’asinello', foal: 'Saluta l’asinello', sheep: 'Saluta la pecorella', sheepB: 'Saluta la pecorella', mary: 'Parla con Maria', joseph: 'Parla con Giuseppe', neve: 'Parla con il pupazzo di neve', cavalli: 'Saluta i cavalli', volpi: 'Saluta le volpi', capibara: 'Saluta i capibara', gioco0: 'Parla con i bambini del girotondo', gioco1: 'Parla con i bambini che corrono', gioco2: 'Parla con i bambini della palla', gioco3: 'Parla con i bambini della corda', tris: 'Parla con i bambini del tris', tombola: 'Parla con i bambini della tombola' };
const RE = ['Re Melchiorre', 'Re Gaspare', 'Re Baldassarre'], ALIAS = { pack: 'camel', foal: 'donkey', sheepB: 'sheep' };
// everyone who can be talked to: f(id, kind, x, z, radius, child, member of the caravan)
function parlaTutti(f) {
  for (const e of KD) f('b' + e.n, 'bimbo', e.x, e.z, 0, e);
  for (let i = 0; i < CHI.length; i++) { const c = CHI[i]; f('c' + i, c.k, c.x, c.z, c.r); }
  TABLES.forEach((t, i) => f('t' + i, i ? 'tombola' : 'tris', t.x, t.z, 1.3));
  if (cI) for (const m of CARAVAN) { const o = m.i * 12; if (cI[o + 1] < -100) continue; const k = m.k.replace(/\d$/, ''); f('m' + m.i, k === 'king' || k === 'rider' ? 're' + m.k.slice(-1) : k === 'kneel' ? 're0' : k, cI[o], cI[o + 2], m.kind === 2 ? 1 : 0, null, m); }
}
const parlaChi = (id, k, x, z, r, kid, m) => ({ id, k: ALIAS[k] || k, x, z, r, kid, m, invito: kid ? `Parla con ${kid.name}` : /^re\d/.test(k) ? `Parla con ${RE[k[2]]}` : GENTE[k] });
const parlaDove = (c) => (c.kid ? [c.kid.x, c.kid.z] : c.m ? [cI[c.m.i * 12], cI[c.m.i * 12 + 2]] : [c.x, c.z]);
const PW = {
  scrive: true,
  libero: () => PM === WALK && !menu && !sheet && HERO.seen && !poGo,
  vicino() {
    let best = null, b = 1e9; parlaTutti((id, k, x, z, r, kid, m) => { const d = max(0, near2(HERO, x, z) - r), reach = k === 'mary' || k === 'joseph' ? 5 : 2.8; if (d > reach) return; const s = d + 0.9 * abs(angd(atan2(x - HERO.x, z - HERO.z), HERO.yaw)) * (r > 3 ? 0.3 : 1) + (/^(mary|joseph|king|kneel|rider)/.test(k) || /^re/.test(k) ? -0.9 : 0) + (r > 1 ? 0.6 : 0) + (/^(sheep|sheepB|camel|pack|donkey|foal)$/.test(k) ? 0.8 : 0); if (s < b) { b = s; best = [id, k, x, z, r, kid, m]; } });
    if (best) return parlaChi(...best); if (sT >= 0 && sleighAt() === 0 && hypot(sky3[0] - HERO.x, sky3[1] - HERO.y, sky3[2] - HERO.z) < 110) return { id: 'babbo', k: 'babbo', invito: 'Saluta Babbo Natale' }; return null;
  },
  lontano(c) { if (c.k === 'babbo') return sT < 0; if (c.m && cI[c.m.i * 12 + 1] < -100) return true; const [x, z] = parlaDove(c); return near2(HERO, x, z) - c.r > 5.5; },
  dialogo: (c) => DIALOGHI[c.k](c),
  fermo() { release(); WAYP.P = null; },
  apre(c) { if (c.kid) { meet(c.kid); for (const q of BUB) if (q.e === c.kid) q.t = 0; } else HERO.hi = 1.6; TK.act = ACT.WAVE; TK.actT = 1.8; const [x, z] = c.k === 'babbo' ? [sky3[0], sky3[2]] : parlaDove(c), a = atan2(x - HERO.x, z - HERO.z); TK.cam = c.k === 'babbo' ? null : [a + 0.6, a - 0.6].sort((p, q) => roomAt(q, 0.2, 4.4) - roomAt(p, 0.2, 4.4) || abs(angd(p, WC.a)) - abs(angd(q, WC.a)))[0]; if (c.k === 'babbo') lookTo(...sky3, 6); },
  saluta() { HERO.hi = 1.5; TK.act = ACT.WAVE; TK.actT = 1.8; },
  // she turns to them; the camera comes round to show both, unless it is being turned by hand
  guarda(dt, c) {
    if (c.k === 'babbo') return; const [x, z] = parlaDove(c); if (HERO.v < 0.3) turnTo(HERO, x, z, dt); if (WC.free > 0) TK.cam = null; if (TK.cam !== null && TK.t < 2.5 && HERO.v < 0.3) { WC.to = null; WC.a += angd(TK.cam, WC.a) * (1 - exp(-dt * 3)); }
  },
  haVoce: () => !!voice(), voce(v) { if (v !== undefined) store('vbParla', v ? 1 : 0); return store('vbParla') === '1'; }, leggi: (s) => speak(s.replace(/[()]/g, ''), 0.92, 1.15), zitto() { try { speechSynthesis.cancel(); } catch {} },
};
// a tap on someone further off (cammina.js): walk there and talk. The herds and the tables keep their own meaning of a tap
function parlaTocco(d, o, g) {
  let best = null, b = 1e9; const far = g ? hypot(g[0] - o[0], g[1] - o[1], g[2] - o[2]) + 2.5 : 60;
  parlaTutti((id, k, x, z, r, kid, m) => { if (kid || /^(cavalli|volpi|capibara|tris|tombola)$/.test(k)) return; const v = [x - o[0], floorAt2(x, z, HERO.y + 6) + (/^re/.test(k) && m.kind === 2 ? 2 : 0.85) - o[1], z - o[2]], l = v[0] * d[0] + v[1] * d[1] + v[2] * d[2]; if (l < 1 || l > min(45, far)) return; const q = hypot(v[0] - d[0] * l, (v[1] - d[1] * l) * 0.6, v[2] - d[2] * l); if (q < 0.55 + r * 0.7 + l * 0.01 && l < b) { b = l; best = [id, k, x, z, r, kid, m]; } });
  return best && parlaChi(...best);
}
function parlaVai(c, again = 1) {
  const [x, z] = parlaDove(c), l = near2(HERO, x, z), near = () => { const [X, Z] = parlaDove(c); return near2(HERO, X, Z) - c.r < 4.2; }; if (l - c.r < 2.6) { parlaApri(c); return; }
  const k = (c.r + 0.6) / l; walkTo(x + (HERO.x - x) * k, z + (HERO.z - z) * k, () => { if (near()) parlaApri(c); else if (again) parlaVai(c, 0); });
}
