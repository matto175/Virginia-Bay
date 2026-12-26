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
  if (HERO.seen && !HERO.air) p.eroe = [r(HERO.x), r(HERO.z), r(HERO.yaw)];
  if (PM !== TRAVEL) { if (home === WALK) delete p.volo; else if (!PM) p.volo = [F[CX], F[CY], F[CZ], F[YAW], F[PIT]].map(r); }
  if (!p.eroe && !p.volo) return; // only the menu so far
  p.amici = KD.flatMap((e, i) => (e.friend ? [i] : [])); p.magi = r(cS); p.tris = G3.lv;
  try { localStorage[SALVA_KEY] = JSON.stringify(p); salvaKo = false; } catch { salvaKo = true; }
  salvaP = p; salvaMenu();
}
function salvaMenu() {
  $('sn').style.display = salvaP ? '' : 'none'; const n = AL.stars.length, m = AL.done.length;
  $('sv').textContent = salvaKo ? 'Questo browser non permette di salvare la partita' : salvaP ? `Partita salvata · ${n} ${n === 1 ? 'stella' : 'stelle'} su ${STARS.length} · ${m} ${m === 1 ? 'avventura' : 'avventure'} su ${MISSIONS.length}` : '';
}
function salvaInizio() {
  if (AUTO) return; const p = salvaP = salvaLeggi();
  if (p) {
    if (salvaNums(p.eroe, 3)) placeHero(...p.eroe);
    if (salvaNums(p.volo, 5)) { home = FREE; toggleText(); [F[CX], F[CY], F[CZ], F[YAW], F[PIT]] = p.volo; F[RESET] = 1; }
    if (Array.isArray(p.amici)) for (const i of p.amici) if (KD[i]) KD[i].friend = 1;
    if (p.magi >= 0 && p.magi <= C_END) cS = p.magi; if ([0, 1, 2].includes(p.tris)) G3.lv = p.tris;
    $('d').textContent = 'Continua';
  }
  // from the start again, on foot by the hut; album, stars and records stay
  $('sn').onclick = () => { home = WALK; toggleText(); placeHero(...SALVA_START); $('d').click(); };
  salvaOn = true; salvaMenu(); setInterval(() => { if (!menu && !document.hidden) salva(); }, 3000);
  addEventListener('pagehide', salva); document.addEventListener('visibilitychange', () => { if (document.hidden) salva(); });
  // ask the browser not to clear it when space runs short (Firefox would show a question)
  $('d').addEventListener('click', () => { if (!/firefox/i.test(navigator.userAgent)) navigator.storage?.persist?.().catch(() => 0); }, { once: true });
}
