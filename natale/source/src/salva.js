// The saved game: where Virginia is (or the camera, in flight), whom she has met, how far the caravan is, the level of
// the noughts and crosses. Kept on this device in localStorage.vbNatalePartita every few seconds, on opening the menu and on leaving
// the page; the album, the stars and the records have keys of their own (album.js, giochi.js, cammina.js).
// salvaInizio() puts it back at the end of loading (main.js), before ponteFine(): who comes over the bridge starts there.
const SALVA_KEY = 'vbNatalePartita', SALVA_START = [1.4, 171, PI]; // by the hut
let salvaP = null, salvaOn = false, salvaKo = false;
const salvaNums = (a, n) => Array.isArray(a) && a.length === n && a.every((v) => Number.isFinite(v) && abs(v) <= 6000);
function salvaLeggi() {
  try { const p = JSON.parse(localStorage[SALVA_KEY]); if (p && p.v === 1 && (salvaNums(p.eroe, 3) || salvaNums(p.volo, 5))) return p; } catch {} return null;
}
function salva() {
  if (!salvaOn || poGo) return; const r = (v) => round(v * 100) / 100, p = { ...salvaP, v: 1 };
  if (HERO.seen && !HERO.air) { const w = HERO.swim || HERO.leap ? HERO.dry : null; if (w || !HERO.swim && !HERO.leap) p.eroe = [r(w ? w[0] : HERO.x), r(w ? w[1] : HERO.z), r(HERO.yaw)]; }
  if (PM !== TRAVEL) { if (home === WALK) delete p.volo; else if (!PM) p.volo = [...(OW.on ? [OW.x, OW.y, OW.z] : [F[CX], F[CY], F[CZ]]), F[YAW], F[PIT]].map(r); }
  if (!p.eroe && !p.volo) return; // only the menu so far
  p.amici = KD.flatMap((e, i) => (e.friend ? [i] : [])); p.magi = r(cS); p.tris = G3.lv;
  try { localStorage[SALVA_KEY] = JSON.stringify(p); salvaKo = false; } catch { salvaKo = true; }
  salvaP = p; partitaTieni(); salvaMenu();
}
function salvaMenu() {
  $('sn').style.display = salvaP ? '' : 'none'; const n = AL.stars.length, m = AL.done.length;
  $('sv').textContent = salvaKo ? 'Questo browser non permette di salvare la partita' : salvaP ? `${partitaNow()?.nome || 'Partita'} · ${n} ${n === 1 ? 'stella' : 'stelle'} su ${STARS.length} · ${m} ${m === 1 ? 'avventura' : 'avventure'} su ${MISSIONS.length}` : '';
}
function salvaMetti(p) {
  if (salvaNums(p.volo, 5)) { home = FREE; toggleText(); [F[CX], F[CY], F[CZ], F[YAW], F[PIT]] = p.volo; F[RESET] = 1; OW.on = false; OW.want = 6; }
  if (Array.isArray(p.amici)) for (const i of p.amici) if (KD[i]) KD[i].friend = 1;
  if (p.magi >= 0 && p.magi <= C_END) cS = p.magi; if ([0, 1, 2].includes(p.tris)) G3.lv = p.tris;
}
function salvaInizio() {
  if (AUTO) return; const p = salvaP = salvaLeggi(); partiteLeggi(); if (!partitaNow() && (p || AL.stars.length || AL.done.length)) partitaTieni();
  if (p) {
    if (salvaNums(p.eroe, 3)) placeHero(...p.eroe);
    salvaMetti(p);
    $('d').textContent = 'Continua';
  }
  // from the start again, on foot by the hut; album, stars and records stay
  $('sn').onclick = () => { home = WALK; toggleText(); placeHero(...SALVA_START); $('d').click(); };
  $('sl').onclick = () => openPartite(); salvaOn = true; salvaMenu(); setInterval(() => { if (!menu && !document.hidden) salva(); }, 3000);
  addEventListener('pagehide', salva); document.addEventListener('visibilitychange', () => { if (document.hidden) salva(); });
  // ask the browser not to clear it when space runs short (Firefox would show a question)
  $('d').addEventListener('click', () => { if (!/firefox/i.test(navigator.userAgent)) navigator.storage?.persist?.().catch(() => 0); }, { once: true });
}

// ---- games with a name. The one being played is written as it goes, above and in its own place here; the others stay as they
// were left. What was saved before there were names becomes "Partita 1". Records and settings belong to the device, not to a game.
const PARTITE_KEY = 'vbNatalePartite', PARTITE_MAX = 30; let PTT = { cur: '', L: [] };
const partitaNow = () => PTT.L.find((g) => g.id === PTT.cur), sameName = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();
const partitaId = () => Date.now().toString(36) + floor(Math.random() * 1e6).toString(36);
const partitaNome = () => { let i = 1; while (PTT.L.some((g) => sameName(g.nome, `Partita ${i}`))) i++; return `Partita ${i}`; };
const albumCopia = (a = {}) => ({ stars: Array.isArray(a.stars) ? a.stars.filter((i) => STARS[i]) : [], done: Array.isArray(a.done) ? a.done.filter((i) => MISSIONS.some((m) => m.id === i)) : [], friends: +a.friends || 0, end: !!a.end });
const posOk = (p) => p && p.v === 1 && (salvaNums(p.eroe, 3) || salvaNums(p.volo, 5)) ? p : null;
// the adventures under the sea (mare/, key vbMare) go with the game being played
const mareLeggi = () => { try { return localStorage.vbMare || ''; } catch { return ''; } }, mareMetti = (v) => { try { if (v) localStorage.vbMare = v; else localStorage.removeItem('vbMare'); } catch {} };
function partiteLeggi() {
  try { const s = JSON.parse(localStorage[PARTITE_KEY]); if (Array.isArray(s?.L)) PTT = { cur: '' + s.cur, L: s.L.filter((g) => g && typeof g.id === 'string' && typeof g.nome === 'string').map((g) => ({ id: g.id, nome: g.nome.slice(0, 24), at: +g.at || 0, p: posOk(g.p), album: albumCopia(g.album), mare: typeof g.mare === 'string' ? g.mare : '' })) }; } catch {}
}
function partiteScrivi() { try { localStorage[PARTITE_KEY] = JSON.stringify(PTT); return true; } catch { salvaKo = true; return false; } }
// the game being played, as it is now, into its place
function partitaTieni() {
  let g = partitaNow(); if (!g) { g = { id: partitaId(), nome: partitaNome() }; PTT.L.unshift(g); PTT.cur = g.id; }
  g.at = Date.now(); g.p = salvaP; g.album = albumCopia(AL); g.mare = mareLeggi(); return partiteScrivi();
}
function partitaNuovoNome(nome) { salva(); PTT.L.unshift({ id: PTT.cur = partitaId(), nome }); return partitaTieni(); }
// put a game back in the world: on foot or in flight, with its own stars, friends and adventures
function partitaMetti(g) {
  const p = g.p; PTT.cur = g.id; Object.assign(AL, albumCopia(g.album)); for (const s of STARS) s.y = 0; for (const e of KD) e.friend = 0; GU.kid = null; GU.T = null; GU.wait = 0; HERO.joy = 0;
  home = WALK; placeHero(...(p && salvaNums(p.eroe, 3) ? p.eroe : SALVA_START)); cS = 120; cSaid = ''; G3.lv = 1; for (const m of CARAVAN) m.yaw = null;
  if (p) salvaMetti(p); toggleText(); salvaP = p; keepAlbum(); mareMetti(g.mare); try { if (p) localStorage[SALVA_KEY] = JSON.stringify(p); } catch {}
}
function partitaVai(g, text) { salva(); if (!menu) ui(true); else shut(); partitaMetti(g); partiteScrivi(); $('d').click(); salva(); tell(text, 4); }
const partitaDice = (g) => { const n = g.album.stars.length, m = g.album.done.length, d = new Date(g.at); return `${n} ${n === 1 ? 'stella' : 'stelle'} · ${m} ${m === 1 ? 'avventura' : 'avventure'} · ${d.toLocaleDateString('it', { day: 'numeric', month: 'long' })}, ${d.toLocaleTimeString('it', { hour: '2-digit', minute: '2-digit' })}`; };
const sure = (b, text, f) => { b.onclick = () => { if (b.dataset.sure) return f(); b.dataset.sure = 1; b.textContent = text; }; };
function openPartite(said) {
  if (sheet === 's' && !said) return shut(); if (!salvaOn || body.classList.contains('fin') || poGo) return; if (PM && PM !== WALK) return tell('Prima esci dal gioco, poi salva', 3);
  salva(); const b = open_('s', 'Le mie partite', 'parts'), now = partitaNow();
  b.append(el('p', salvaKo ? 'ko' : 'ok', salvaKo ? 'Questo browser non permette di salvare. Chiedi a un grande.' : said || (now ? `✓ Salvata adesso: ${now.nome}` : 'Non c’è ancora nessuna partita.'))); if (salvaKo) return;
  const f = el('form', 'row'), i = el('input'), s = el('button', 'btn go', 'Salva con nome'), n = el('button', 'btn', 'Nuova partita'); i.maxLength = 24; i.placeholder = 'Scrivi un nome'; i.value = partitaNome(); i.setAttribute('aria-label', 'Nome della partita'); i.autocomplete = 'off'; n.type = 'button';
  const name = () => i.value.trim() || partitaNome(), free = () => { if (PTT.L.some((g) => sameName(g.nome, name()))) { openPartite(`C’è già una partita che si chiama ${name()}: scegli un altro nome`); return false; } if (PTT.L.length >= PARTITE_MAX) { openPartite(`Hai già ${PARTITE_MAX} partite: cancellane una`); return false; } return true; };
  f.onsubmit = (e) => { e.preventDefault(); if (now && sameName(now.nome, name())) return openPartite(); if (!now || !free()) return; const o = name(); partitaNuovoNome(o); openPartite(`✓ Salvata: ${o}. Ora giochi con questa.`); };
  n.onclick = () => { if (!free()) return; const g = { id: partitaId(), nome: name(), at: Date.now(), p: null, album: albumCopia() }; salva(); PTT.L.unshift(g); partitaVai(g, `Si comincia: ${g.nome}!`); };
  s.disabled = !now; f.append(i, s, n); b.append(f);
  const u = el('ul', 'album'); for (const g of [...PTT.L].sort((a, b) => b.at - a.at)) {
    const c = g === now, li = el('li', c ? 'on' : ''), r = el('div', 'row'); li.append(el('i', '', c ? '★' : '☆'), el('b', '', g.nome + (c ? ' (questa)' : '')), el('span', '', partitaDice(g)), r);
    if (!c || menu) { const o = el('button', 'on', 'Riprendi'); o.onclick = () => (c ? (shut(), $('d').click()) : partitaVai(g, `Eccoci di nuovo in ${g.nome}!`)); r.append(o); }
    if (!c) { const x = el('button', '', 'Cancella'); sure(x, 'Sicura? Premi ancora', () => { PTT.L = PTT.L.filter((o) => o !== g); partiteScrivi(); openPartite(`Cancellata: ${g.nome}`); }); r.append(x); } u.append(li);
  }
  b.append(u, el('p', 'hint', 'Il gioco salva da solo la partita che stai giocando. Le partite restano su questo dispositivo.'));
}
