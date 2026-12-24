// Ambient music that follows the place, synthesised with the Web Audio API, no audio files; carols in the public domain.
// By the crib: "Astro del ciel" (F. X. Gruber, 1818) and "Adeste fideles" (J. F. Wade, 1751). Near Father Christmas, or
// with his reins in hand: "Jingle Bells" (J. Pierpont, 1857) with soft sleigh bells. Everywhere else a music box plays
// "O Tannenbaum", "Deck the Halls" and "We Wish You a Merry Christmas" (all traditional), one after another.
// Four voices: a soft bell or flute melody, a plucked arpeggio, a triangle bass and a faint noise shimmer, through a
// gentle low-pass and an echo. The graph is built once, on the first click, tap or key (browsers allow sound only after
// one), and each voice is one oscillator that plays for ever. A timer four times a second looks where the camera is and
// writes the next notes on the audio clock, 1.5 s ahead. When the place changes the tune fades out, the notes already
// written are cancelled and the next one fades in. M mutes (remembered); muted or
// with the tab hidden the audio clock is suspended and the timer stopped.
let toggleMusic = () => {}, crunch = () => {}, musicOff = () => true, chime = () => {}, boom = () => {}; // chime([semitones above C5...], seconds apart); boom(seconds from now, metres away): a rocket
{
  // key and loudness: the numbers to change
  const ROOT = 58;                       // the key's tonic as a MIDI note (58 = Bb3, 60 = C4)
  const SCALE = [0, 2, 4, 5, 7, 9, 11];  // major: the tunes are in scale steps, .5 = a semitone up
  const VOLUME = 0.4;                    // master gain, 0-1
  const CUTOFF = 2400;                   // the low-pass, Hz: lower is softer
  const ECHO = [0.5, 0.32, 0.3];         // echo: delay in seconds, feedback, level
  const LEVEL = [0.3, 0.1, 0.26, 0.035]; // melody, arpeggio, bass, shimmer
  const NEAR = [75, 95], SLEIGH_NEAR = [190, 260]; // metres: a place begins within the first, ends beyond the second
  const DWELL = 20;                      // seconds a tune lasts at least, except on reaching the crib

  // a tune: bpm, steps per quarter, quarters per bar, quarters per chord, pickup steps, chords (scale steps), notes
  // [scale step above ROOT + 12, length in steps, ...], bell (struck) or not (sung), shaken sleigh bells or a swell
  const JB = [2, 2, 2, 2, 2, 4, 2, 2, 2, 2, 2, 4, 2, 2, 4, 2, 0, 3, 1, 1, 2, 8, 3, 2, 3, 2, 3, 3, 3, 1, 3, 2, 2, 2, 2, 2, 2, 1, 2, 1];
  const TB = [-3, 4, 0, 3, 0, 1, 0, 4, 1, 4, 2, 3, 2, 1, 2, 6, 2, 2, 1, 2, 2, 2, 3, 4, -1, 4, 1, 4, 0, 4];
  const DH = [4, 3, 3, 1, 2, 2, 1, 2, 0, 2, 1, 2, 2, 2, 0, 2, 1, 1, 2, 1, 3, 1, 1, 1, 2, 3, 1, 1, 0, 2, -1, 2, 0, 4], DC = [0, 0, 0, 0, 4, 0, 4, 0];
  const TUNES = {
    astro: { bpm: 72, u: 2, q: 3, c: 3, pu: 0, C: [0, 0, 0, 0, 4, 4, 0, 0, 3, 3, 0, 0, 3, 3, 0, 0, 4, 4, 0, 0, 0, 4, 0, 0],
      T: [4, 3, 5, 1, 4, 2, 2, 6, 4, 3, 5, 1, 4, 2, 2, 6, 8, 4, 8, 2, 6, 6, 7, 4, 7, 2, 4, 6, 5, 4, 5, 2, 7, 3, 6, 1, 5, 2, 4, 3, 5, 1, 4, 2, 2, 6,
        5, 4, 5, 2, 7, 3, 6, 1, 5, 2, 4, 3, 5, 1, 4, 2, 2, 6, 8, 4, 8, 2, 10, 3, 8, 1, 6, 2, 7, 6, 9, 6, 7, 3, 4, 1, 2, 2, 4, 3, 3, 1, 1, 2, 0, 12] },
    adeste: { bpm: 84, u: 2, q: 4, c: 2, pu: 2, C: [0, 0, 4, 4, 0, 0, 0, 4, 0, 4, 4, 4, 4, 1, 4, 4, 0, 0, 4, 0, 4, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 4, 1, 0, 4, 3, 0, 4, 0, 0],
      T: [0, 2, 0, 4, -3, 2, 0, 2, 1, 4, -3, 4, 2, 2, 1, 2, 2, 2, 3, 2, 2, 4, 1, 2, 0, 2, 0, 4, -1, 2, -2, 2, -1, 2, 0, 2, 1, 2, 2, 2, -1, 4, -2, 3, -3, 1, -3, 8,
        4, 4, 3, 2, 2, 2, 3, 4, 2, 4, 1, 2, 2, 2, 0, 2, 1, 2, -1, 3, -2, 1, -3, 2, 0, 2, 0, 2, -1, 2, 0, 2, 1, 2, 0, 4, -3, 2, 2, 2, 2, 2, 1, 2, 2, 2, 3, 2, 2, 4, 1, 2, 2, 2, 3, 2, 2, 2, 1, 2, 0, 2, -1, 4, 0, 2, 3, 2, 2, 4, 1, 3, 0, 1, 0, 8] },
    tannenbaum: { bpm: 84, u: 4, q: 3, c: 3, pu: 4, bell: 1, C: [0, 0, 4, 0, 0, 0, 4, 0, 0, 1, 4, 0, 0, 0, 4, 0],
      T: [...TB, ...TB, 4, 4, 4, 2, 2, 2, 5, 6, 4, 2, 4, 2, 3, 2, 3, 6, 3, 2, 3, 2, 1, 2, 4, 6, 3, 2, 3, 2, 2, 2, 2, 4, ...TB] },
    halls: { bpm: 104, u: 2, q: 4, c: 2, pu: 0, bell: 1, C: [...DC, ...DC, 4, 4, 0, 4, 0, 3, 4, 4, 0, 0, 0, 0, 3, 0, 4, 0],
      T: [...DH, ...DH, 1, 3, 2, 1, 3, 2, 1, 2, 2, 3, 3, 1, 4, 2, 1, 2, 2, 1, 3.5, 1, 4, 2, 5, 1, 6, 1, 7, 2, 6, 2, 5, 2, 4, 4,
        4, 3, 3, 1, 2, 2, 1, 2, 0, 2, 1, 2, 2, 2, 0, 2, 5, 1, 5, 1, 5, 1, 5, 1, 4, 3, 3, 1, 2, 2, 1, 2, 0, 4] },
    wish: { bpm: 116, u: 2, q: 3, c: 3, pu: 2, bell: 1, C: [0, 3, 1, 4, 0, 5, 4, 0, 0, 4, 3, 4, 0, 0, 4, 0],
      T: [-3, 2, 0, 2, 0, 1, 1, 1, 0, 1, -1, 1, -2, 2, -2, 2, -2, 2, 1, 2, 1, 1, 2, 1, 1, 1, 0, 1, -1, 2, -3, 2, -3, 2, 2, 2, 2, 1, 3, 1, 2, 1, 1, 1, 0, 2, -2, 2, -3, 1, -3, 1, -2, 2, 1, 2, -1, 2, 0, 4,
        -3, 2, 0, 2, 0, 2, 0, 2, -1, 4, -1, 2, 0, 2, -1, 2, -2, 2, -3, 4, 1, 2, 2, 2, 1, 2, 0, 2, 4, 2, -3, 2, -3, 1, -3, 1, -2, 2, 1, 2, -1, 2, 0, 6] },
    jingle: { bpm: 112, u: 2, q: 4, c: 4, pu: 0, bell: 1, shake: 1, C: [0, 0, 0, 0, 3, 0, 1, 4, 0, 0, 0, 0, 3, 0, 4, 0],
      T: [...JB, 2, 2, 1, 2, 1, 2, 2, 2, 1, 4, 4, 4, ...JB, 4, 2, 4, 2, 3, 2, 1, 2, 0, 8] },
  };
  const LISTS = [['astro', 'adeste'], ['tannenbaum', 'halls', 'wish'], ['jingle']], AT_CRIB = 0, AWAY = 1, AT_SANTA = 2, AHEAD = 1.5;
  const ARPS = { 2: [0, 2, 4, 2], 3: [0, 2, 4, 7, 4, 2], 4: [0, 2, 4, 7, 9, 7, 4, 2] }; // eighths over a chord, in steps above it

  // the notes of a tune, sorted by time: [seconds, voice (0 melody, 1 arpeggio, 2 bass, 3 shimmer), Hz, seconds, level]
  const deg = (d) => { const w = Math.floor(d); return SCALE[((w % 7) + 7) % 7] + 12 * Math.floor(w / 7) + (d > w ? 1 : 0); };
  const hz = (m) => 440 * 2 ** ((m - 69) / 12);
  const score = (s) => {
    const Q = 60 / s.bpm, S = Q / s.u, t0 = s.pu * S, ev = [], cl = s.c * Q; let at = 0;
    for (let i = 0; i < s.T.length; i += 2) { ev.push([at * S, 0, hz(ROOT + 12 + deg(s.T[i])), s.T[i + 1] * S, LEVEL[0]]); at += s.T[i + 1]; }
    s.C.forEach((c, b) => {
      const lo = c >= 4 ? c - 7 : c, t = t0 + b * cl, A = ARPS[s.c], E = Q / 2; // high chords an octave down
      A.forEach((a, k) => ev.push([t + k * E, 1, hz(ROOT + deg(lo + a)), E, LEVEL[1] * (k ? 0.7 : 1)]));
      ev.push([t, 2, hz(ROOT - 12 + deg(lo)), cl, LEVEL[2]]);
      if (s.shake) for (let k = 0; k < A.length; k++) ev.push([t + k * E, 3, 0, E * 0.9, LEVEL[3] * (k % 2 ? 1.2 : 2.6)]);
      else if (b % 4 === 0) ev.push([t, 3, 0, Math.min(4, s.C.length - b) * cl, LEVEL[3]]);
    });
    ev.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    return { ev, end: t0 + s.C.length * cl + 2 * Q, bell: s.bell, steps: at, bars: s.C.length * s.c * s.u + s.pu }; // two beats of rest, then the next
  };

  const nth = [0, 0, 0]; // where each playlist has got to
  let ctx = null, bed, out, osc, amp, vib, bp, timer = 0, off = 0, t0 = 0, i = 0, now_ = null, place = -1, since = 0, swap = 0, muted = false;
  try { muted = localStorage.vbNataleMute === '1'; } catch {}

  // one note: pitch set while the voice is silent (every envelope ends at zero before the next note starts), then
  // straight-line envelopes inside the note's own span, so no two notes' automation interleave and nothing clicks
  const play = ([, v, f, d, a], t, bell) => {
    const g = amp[v].gain; if (v < 3) osc[v].frequency.setValueAtTime(f, t);
    g.setValueAtTime(0, t);
    if (v === 1 || (v === 0 && bell)) { // struck: a soft hammer, then it rings away
      g.linearRampToValueAtTime(a, t + 0.012); g.linearRampToValueAtTime(a * 0.45, t + Math.min(0.2, d * 0.45));
      g.linearRampToValueAtTime(a * 0.14, t + d * 0.8); g.linearRampToValueAtTime(0, t + d * 0.97);
    } else if (v === 3) { // shimmer: a slow swell, or a short shake
      g.linearRampToValueAtTime(a, t + (d < 1 ? 0.012 : d * 0.5)); g.linearRampToValueAtTime(0, t + d * 0.98);
    } else { // sung melody and bass: soft attack, decay, sustain, release
      const r = Math.min(0.4, d * 0.3);
      g.linearRampToValueAtTime(a, t + 0.06); g.linearRampToValueAtTime(a * 0.65, t + Math.min(0.45, d - r));
      g.setValueAtTime(a * 0.65, t + d - r); g.linearRampToValueAtTime(0, t + d * 0.99);
      if (v === 0) { vib.setValueAtTime(0, t); vib.linearRampToValueAtTime(0, t + d * 0.3); vib.linearRampToValueAtTime(Math.min(9, d * 4), t + d * 0.99); } // delayed vibrato, cents
    }
  };
  // which music belongs where the camera is; a place is left a little further out than it is entered
  const called = () => sT >= 0 && !sAuto && sT / S_KEY < sFlyby + 2;
  const where = () => {
    const far = (x, z, y = 0) => Math.hypot(F[CX] - x, F[CY] - y, F[CZ] - z);
    if (DR.on || called()) return AT_SANTA;
    if (far(0, CRIB.z) < NEAR[+(place === AT_CRIB)]) return AT_CRIB;
    const u = UB[V_MAIN];
    return sT >= 0 && far(u[O_SANTA], u[O_SANTA + 2], u[O_SANTA + 1]) < SLEIGH_NEAR[+(place === AT_SANTA)] ? AT_SANTA : AWAY;
  };
  const start = (t) => { const L = LISTS[place]; now_ = score(TUNES[L[nth[place]++ % L.length]]); t0 = t; i = 0; bp.frequency.setValueAtTime(place === AT_SANTA ? 6800 : 4000, ctx.currentTime); };
  // write every note that starts within AHEAD seconds; a note already due (the page stalled longer than that) is
  // skipped rather than played late, so a stall leaves a rest, never a click
  const tick = () => {
    const now = ctx.currentTime, w = where();
    if (swap) { // the old tune has faded: wipe what was written of it and bring in the next
      if (now < swap) return;
      swap = 0; for (const p of [...amp.map((g) => g.gain), vib]) { p.cancelScheduledValues(now); p.setValueAtTime(0, now); } for (const o of osc) o.frequency.cancelScheduledValues(now);
      place = w; since = now; if (w === AT_CRIB) nth[w] = 0; start(now + 0.7); bed.gain.cancelScheduledValues(now); bed.gain.setValueAtTime(0, now + 0.6); bed.gain.linearRampToValueAtTime(1, now + 2.6);
    } else if (place < 0) { place = w; since = now; start(now + 0.2); }
    else if (w !== place && (w === AT_CRIB || DR.on || called() || now - since > DWELL)) { swap = now + 1.8; bed.gain.cancelScheduledValues(now); bed.gain.setValueAtTime(bed.gain.value, now); bed.gain.linearRampToValueAtTime(0, now + 1.7); return; }
    for (;;) {
      if (i === now_.ev.length) { const e = t0 + now_.end; if (e >= now + AHEAD) break; start(Math.max(e, now + 0.1)); }
      const t = t0 + now_.ev[i][0]; if (t >= now + AHEAD) break;
      if (t > now + 0.01) play(now_.ev[i], t, now_.bell);
      i++;
    }
  };

  const build = () => {
    ctx = new AudioContext({ latencyHint: 'playback' });
    out = new GainNode(ctx, { gain: 0 }); out.connect(ctx.destination);
    bed = new GainNode(ctx, { gain: 1 }); bed.connect(out); // the tune, faded when the place changes
    const lp = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: CUTOFF, Q: -3 }); lp.connect(bed); // Q in dB: no resonance
    const dl = new DelayNode(ctx, { delayTime: ECHO[0], maxDelayTime: 1 }), damp = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 1800, Q: -3 });
    const fb = new GainNode(ctx, { gain: ECHO[1] }), wet = new GainNode(ctx, { gain: ECHO[2] });
    lp.connect(dl); dl.connect(damp); damp.connect(fb); fb.connect(dl); damp.connect(wet); wet.connect(bed);
    // the melody: a round tone with a few quiet overtones, between a flute and a celesta
    const re = new Float32Array(6), im = Float32Array.of(0, 1, 0.16, 0.1, 0.05, 0.02);
    osc = [new OscillatorNode(ctx, { periodicWave: new PeriodicWave(ctx, { real: re, imag: im }) }), new OscillatorNode(ctx, { type: 'triangle' }), new OscillatorNode(ctx, { type: 'triangle' })];
    // shimmer: two seconds of looped white noise, band-passed around 4 kHz
    const nb = new AudioBuffer({ length: 2 * ctx.sampleRate, sampleRate: ctx.sampleRate }), nd = nb.getChannelData(0);
    for (let k = 0, s = 1; k < nd.length; k++) { s = (Math.imul(s, 1664525) + 1013904223) | 0; nd[k] = s / 2147483648; }
    const noise = new AudioBufferSourceNode(ctx, { buffer: nb, loop: true }); bp = new BiquadFilterNode(ctx, { type: 'bandpass', frequency: 4000, Q: 0.8 });
    noise.connect(bp);
    amp = [0.2, -0.25, 0, 0].map((p, v) => { const g = new GainNode(ctx, { gain: 0 }), s = new StereoPannerNode(ctx, { pan: p }); (v < 3 ? osc[v] : bp).connect(g); g.connect(s); s.connect(lp); return g; });
    const lfo = new OscillatorNode(ctx, { frequency: 5.5 }), depth = new GainNode(ctx, { gain: 0 }); lfo.connect(depth); depth.connect(osc[0].detune); vib = depth.gain;
    for (const o of [...osc, noise, lfo]) o.start();
  };

  // play while not muted and the tab is visible; otherwise fade out, then suspend the audio clock (where the music
  // waits) and stop the timer
  const apply = () => {
    clearTimeout(off);
    const now = ctx.currentTime;
    if (!muted && !document.hidden) {
      if (ctx.state !== 'running') ctx.resume().catch(() => 0);
      out.gain.setTargetAtTime(VOLUME, now, 0.1);
      if (!timer) { tick(); timer = setInterval(tick, 250); }
    } else {
      out.gain.setTargetAtTime(0, now, 0.03);
      off = setTimeout(() => { if (muted || document.hidden) { ctx.suspend(); clearInterval(timer); timer = 0; } }, 300);
    }
  };
  musicOff = () => muted || !ctx;
  chime = (N, gap = 0.09, lv = 0.13) => {
    if (!ctx || muted) return;
    N.forEach((n, i) => { const t = ctx.currentTime + 0.02 + i * gap, f = 523.25 * 2 ** (n / 12), g = new GainNode(ctx, { gain: 0 }); g.connect(out); for (const [k, a] of [[1, 1], [2.76, 0.25]]) { const o = new OscillatorNode(ctx, { type: 'sine', frequency: f * k }), h = new GainNode(ctx, { gain: a }); o.connect(h); h.connect(g); o.start(t); o.stop(t + 0.9); } g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(lv, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.8); });
  };
  const mark = () => { const b = $('au'); b.classList.toggle('off', muted); b.setAttribute('aria-label', muted ? 'Accendi la musica' : 'Spegni la musica'); };
  let crack = null, soft = null;
  // a step in the snow
  crunch = (lv) => {
    if (!ctx || muted || ctx.state !== 'running') return; if (!soft) { soft = new AudioBuffer({ length: 5000, sampleRate: 44100 }); const d = soft.getChannelData(0); for (let k = 0; k < 5000; k++) d[k] = (Math.random() * 2 - 1) * (Math.random() < 0.3 ? 1 : 0.35) * (1 - k / 5000) ** 1.6 * min(1, k / 300); }
    const s = new AudioBufferSourceNode(ctx, { buffer: soft, playbackRate: 0.8 + 0.35 * Math.random() }), q = new BiquadFilterNode(ctx, { type: 'bandpass', frequency: 1700, Q: 0.6 }), g = new GainNode(ctx, { gain: lv }); s.connect(q); q.connect(g); g.connect(out); s.start();
  };
  boom = (wait, far) => {
    if (!ctx || muted || ctx.state !== 'running') return; if (!crack) { crack = new AudioBuffer({ length: ctx.sampleRate, sampleRate: ctx.sampleRate }); const d = crack.getChannelData(0); for (let k = 0; k < d.length; k++) d[k] = Math.random() * 2 - 1; }
    const lv = 0.5 / (1 + far / 90), t = ctx.currentTime + wait, up = new OscillatorNode(ctx, { type: 'sine', frequency: 500 }), ug = new GainNode(ctx, { gain: 0 }); up.connect(ug); ug.connect(out); up.frequency.setValueAtTime(500, t); up.frequency.exponentialRampToValueAtTime(1300, t + 1); ug.gain.setValueAtTime(0, t); ug.gain.linearRampToValueAtTime(lv * 0.07, t + 0.2); ug.gain.linearRampToValueAtTime(0, t + 1.05); up.start(t); up.stop(t + 1.1);
    const b = t + 1.1 + far / 340; for (const [f, dur, a, at] of [[170, 0.9, 1.5, 0], [2600, 0.7, 0.16, 0.25]]) { const s = new AudioBufferSourceNode(ctx, { buffer: crack }), q = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: f }), g = new GainNode(ctx, { gain: 0 }); s.connect(q); q.connect(g); g.connect(out); g.gain.setValueAtTime(0, b + at); g.gain.linearRampToValueAtTime(lv * a, b + at + 0.015); g.gain.exponentialRampToValueAtTime(0.0004, b + at + dur); s.start(b + at); s.stop(b + at + dur); }
  };
  const GESTURES = ['pointerdown', 'pointerup', 'touchend', 'keydown'];
  const gesture = () => {
    if (!ctx) { try { build(); } catch (e) { console.warn('music: ' + e.message); ctx = null; GESTURES.forEach((g) => removeEventListener(g, gesture, true)); return; } }
    apply();
    if (ctx.state === 'running' || muted) GESTURES.forEach((g) => removeEventListener(g, gesture, true));
  };
  if (!AUTO) {
    GESTURES.forEach((g) => addEventListener(g, gesture, true));
    addEventListener('keydown', (e) => {
      if (e.code !== 'KeyM' || e.target.tagName === 'INPUT' || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      toggleMusic();
    }, true);
    toggleMusic = () => { muted = !muted; try { localStorage.vbNataleMute = muted ? '1' : ''; } catch {} if (ctx) apply(); mark(); }; mark();
    document.addEventListener('visibilitychange', () => { if (ctx) apply(); });
  }
}
