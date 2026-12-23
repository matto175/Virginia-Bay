// Ambient music: "Astro del ciel" (Silent Night, F. X. Gruber 1818, public domain) as a calm chiptune loop synthesised with the Web Audio API, no audio files. Four voices as on an old
// sound chip: a pulse-wave melody, a square-wave arpeggio, a triangle bass and a faint noise shimmer, through a gentle
// low-pass and an echo. The 24-bar pattern is fixed; it gives way to
// "Jingle Bells" (J. Pierpont 1857, public domain) and sleigh bells while Father Christmas flies by.
// Nothing runs per frame. The audio graph is built once, on the first click, tap or key (browsers allow sound only
// after one), and each voice is one oscillator that plays for ever. A timer four times a second writes the next notes
// as gain and pitch automation on the audio clock, 1.5 s ahead, at times computed from the loop count, so no node is
// created after the start, the loop point is just the next note and nothing drifts. M mutes (remembered); muted or
// with the tab hidden the audio clock is suspended and the timer stopped.
let sleighSong = () => {}, musicOff = () => true, chime = () => {}; // chime([semitones above C5...], seconds apart)
{
  // tempo, key and loudness: the numbers to change
  const BPM = 80;                        // beats a minute; the notes and the echo follow
  const ROOT = 58;                       // the key's tonic as a MIDI note (58 = Bb3, 60 = C4)
  const SCALE = [0, 2, 4, 5, 7, 9, 11];  // major: the pattern is in scale steps
  const VOLUME = 0.3;                    // master gain, 0-1
  const CUTOFF = 2600;                   // the low-pass, Hz: lower is softer
  const ECHO = [0.75, 0.35, 0.3];        // echo: delay in beats (a dotted eighth), feedback, level
  const LEVEL = [0.11, 0.09, 0.3, 0.05]; // melody, arpeggio, bass, shimmer

  // the pattern, on a grid of eighth notes (3/4: 6 a bar). Chords are scale steps, one a bar
  const BAR = 6, CHORDS = [0, 0, 0, 0, 4, 4, 0, 0, 3, 3, 0, 0, 3, 3, 0, 0, 4, 4, 0, 0, 0, 4, 0, 0];
  const ARP = [0, 2, 4, 7, 4, 2]; // steps above the chord
  // melody: scale step above ROOT + 12, length (eighths), one after another
  const TUNE = [4, 3, 5, 1, 4, 2, 2, 6, 4, 3, 5, 1, 4, 2, 2, 6, 8, 4, 8, 2, 6, 6, 7, 4, 7, 2, 4, 6, 5, 4, 5, 2, 7, 3, 6, 1, 5, 2, 4, 3, 5, 1, 4, 2, 2, 6,
    5, 4, 5, 2, 7, 3, 6, 1, 5, 2, 4, 3, 5, 1, 4, 2, 2, 6, 8, 4, 8, 2, 10, 3, 8, 1, 6, 2, 7, 6, 9, 6, 7, 3, 4, 1, 2, 2, 4, 3, 3, 1, 1, 2, 0, 12];
  const MELODY = []; for (let i = 0, at = 0; i < TUNE.length; i += 2) { MELODY.push(at, TUNE[i], TUNE[i + 1]); at += TUNE[i + 1]; }
  const BARS = 24, LOOP = BARS * BAR, STEP = 30 / BPM, AHEAD = 1.5;

  // every note of the loop, sorted by time: [eighth, voice (0 melody, 1 arpeggio, 2 bass, 3 shimmer), MIDI note, eighths, level]
  const deg = (d) => SCALE[d % SCALE.length] + 12 * Math.floor(d / SCALE.length);
  const ev = [];
  for (let i = 0; i < MELODY.length; i += 3) ev.push([MELODY[i], 0, ROOT + 12 + deg(MELODY[i + 1]), MELODY[i + 2], LEVEL[0]]);
  for (let b = 0; b < BARS; b++) {
    const c = CHORDS[b], lo = c >= 4 ? c - SCALE.length : c, s = b * BAR; // high chords' arpeggios an octave down
    for (let k = 0; k < BAR; k++) ev.push([s + k, 1, ROOT + deg(lo + SCALE.length + ARP[k]) - 12, 1, LEVEL[1] * (k ? k < 4 ? 0.8 : 0.65 : 1)]);
    // bass: the root for a bar, then root and fifth in the chord's second bar
    if (b % 2 === 0) ev.push([s, 2, ROOT - 12 + deg(lo + 7) - 12, BAR, LEVEL[2]]);
    else ev.push([s, 2, ROOT - 12 + deg(lo + 7) - 12, 4, LEVEL[2] * 0.85], [s + 4, 2, ROOT - 12 + deg(lo + 11) - 12, 2, LEVEL[2] * 0.7]);
    if (b % 2 === 0) ev.push([s, 3, 0, BAR * 2, LEVEL[3] * (b % 4 ? 0.6 : 1)]); // shimmer: a swell every two bars
  }
  ev.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  const NE = ev.length, ES = new Int16Array(NE), EV = new Uint8Array(NE), EL = new Uint8Array(NE), EF = new Float32Array(NE), EA = new Float32Array(NE);
  ev.forEach((e, i) => { ES[i] = e[0]; EV[i] = e[1]; EF[i] = 440 * 2 ** ((e[2] - 69) / 12); EL[i] = e[3]; EA[i] = e[4]; });

  let ctx = null, bed, out, osc, amp, vib, timer = 0, off = 0, t0 = 0, n = 0, i = 0, muted = false;
  try { muted = localStorage.atlantisMute === '1'; } catch {}

  // one note: pitch set while the voice is silent (every envelope ends at zero before the next note starts), then
  // straight-line envelopes inside the note's own span, so no two notes' automation interleave and nothing clicks
  const play = (k, t) => {
    const v = EV[k], d = EL[k] * STEP, a = EA[k], g = amp[v].gain;
    if (v < 3) osc[v].frequency.setValueAtTime(EF[k], t);
    g.setValueAtTime(0, t);
    if (v === 1) { // arpeggio: a pluck
      g.linearRampToValueAtTime(a, t + 0.005); g.linearRampToValueAtTime(a * 0.4, t + 0.08);
      g.linearRampToValueAtTime(a * 0.12, t + d * 0.6); g.linearRampToValueAtTime(0, t + d * 0.95);
    } else if (v === 3) { // shimmer: a slow swell
      g.linearRampToValueAtTime(a, t + d * 0.5); g.linearRampToValueAtTime(0, t + d * 0.98);
    } else { // melody and bass: soft attack, decay, sustain, release
      const r = Math.min(0.4, d * 0.3);
      g.linearRampToValueAtTime(a, t + 0.04); g.linearRampToValueAtTime(a * 0.65, t + Math.min(0.45, d - r));
      g.setValueAtTime(a * 0.65, t + d - r); g.linearRampToValueAtTime(0, t + d * 0.99);
      if (v === 0) { vib.setValueAtTime(0, t); vib.linearRampToValueAtTime(0, t + d * 0.3); vib.linearRampToValueAtTime(Math.min(12, d * 5), t + d * 0.99); } // delayed vibrato, cents
    }
  };
  // write every note that starts within AHEAD seconds; a note already due (the page stalled longer than that) is
  // skipped rather than played late, so a stall leaves a rest, never a click
  const tick = () => {
    const now = ctx.currentTime, until = now + AHEAD;
    for (;;) {
      const t = t0 + (n * LOOP + ES[i]) * STEP;
      if (t >= until) break;
      if (t > now + 0.01) play(i, t);
      if (++i === NE) { i = 0; n++; }
    }
  };

  const build = () => {
    ctx = new AudioContext({ latencyHint: 'playback' });
    out = new GainNode(ctx, { gain: 0 }); out.connect(ctx.destination);
    bed = new GainNode(ctx, { gain: 1 }); bed.connect(out); // the carol, turned down while the sleigh passes
    const lp = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: CUTOFF, Q: -3 }); lp.connect(bed); // Q in dB: no resonance
    const dl = new DelayNode(ctx, { delayTime: ECHO[0] * 60 / BPM, maxDelayTime: 5 }), damp = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 1800, Q: -3 });
    const fb = new GainNode(ctx, { gain: ECHO[1] }), wet = new GainNode(ctx, { gain: ECHO[2] });
    lp.connect(dl); dl.connect(damp); damp.connect(fb); fb.connect(dl); damp.connect(wet); wet.connect(bed);
    // a 25% pulse for the melody (brighter than the square), as a Fourier series
    const re = new Float32Array(64), im = new Float32Array(64);
    for (let h = 1; h < 64; h++) re[h] = Math.sin(Math.PI * h * 0.25) * 2 / (Math.PI * h);
    osc = [new OscillatorNode(ctx, { periodicWave: new PeriodicWave(ctx, { real: re, imag: im }) }), new OscillatorNode(ctx, { type: 'square' }), new OscillatorNode(ctx, { type: 'triangle' })];
    // shimmer: two seconds of looped white noise, band-passed around 4 kHz
    const nb = new AudioBuffer({ length: 2 * ctx.sampleRate, sampleRate: ctx.sampleRate }), nd = nb.getChannelData(0);
    for (let k = 0, s = 1; k < nd.length; k++) { s = (Math.imul(s, 1664525) + 1013904223) | 0; nd[k] = s / 2147483648; }
    const noise = new AudioBufferSourceNode(ctx, { buffer: nb, loop: true }), bp = new BiquadFilterNode(ctx, { type: 'bandpass', frequency: 4000, Q: 0.8 });
    noise.connect(bp);
    amp = [0.2, -0.25, 0, 0].map((p, v) => { const g = new GainNode(ctx, { gain: 0 }), s = new StereoPannerNode(ctx, { pan: p }); (v < 3 ? osc[v] : bp).connect(g); g.connect(s); s.connect(lp); return g; });
    const lfo = new OscillatorNode(ctx, { frequency: 5.5 }), depth = new GainNode(ctx, { gain: 0 }); lfo.connect(depth); depth.connect(osc[0].detune); vib = depth.gain;
    for (const o of [...osc, noise, lfo]) o.start();
    t0 = ctx.currentTime + 0.2;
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
  // the sleigh: "Jingle Bells" (chorus twice) on a bright bell voice over shaken sleigh bells, about 30 s, swelling in and
  // fading out. The nodes are made once per call and stop by themselves.
  let songTo = 0;
  chime = (N, gap = 0.09, lv = 0.2) => {
    if (!ctx || muted) return;
    N.forEach((n, i) => { const t = ctx.currentTime + 0.02 + i * gap, f = 523.25 * 2 ** (n / 12), g = new GainNode(ctx, { gain: 0 }); g.connect(out); for (const [k, a] of [[1, 1], [2.76, 0.25]]) { const o = new OscillatorNode(ctx, { type: 'sine', frequency: f * k }), h = new GainNode(ctx, { gain: a }); o.connect(h); h.connect(g); o.start(t); o.stop(t + 0.9); } g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(lv, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.8); });
  };
  sleighSong = () => {
    if (!ctx || muted || ctx.currentTime < songTo) return;
    const J = [2, 2, 2, 2, 2, 4, 2, 2, 2, 2, 2, 4, 2, 2, 4, 2, 0, 3, 1, 1, 2, 8, 3, 2, 3, 2, 3, 3, 3, 1, 3, 2, 2, 2, 2, 2, 2, 1, 2, 1], END1 = [2, 2, 1, 2, 1, 2, 2, 2, 1, 4, 4, 4], END2 = [4, 2, 4, 2, 3, 2, 1, 2, 0, 8];
    const S = 0.24, t1 = ctx.currentTime + 0.1, sum = new GainNode(ctx, { gain: 0 }); sum.connect(out);
    const n1 = [...J, ...END1, ...J, ...END2], total = 128 * S; songTo = t1 + total + 1.5;
    sum.gain.setValueAtTime(0, t1); sum.gain.linearRampToValueAtTime(1, t1 + 5); sum.gain.setValueAtTime(1, t1 + total * 0.7); sum.gain.linearRampToValueAtTime(0, t1 + total + 1);
    bed.gain.setTargetAtTime(0.0001, t1, 0.6); bed.gain.setTargetAtTime(1, t1 + total, 1.5);
    const tone = (f, type, lv) => { const o = new OscillatorNode(ctx, { type, frequency: f }), g = new GainNode(ctx, { gain: 0 }); o.connect(g); g.connect(sum); o.start(t1); o.stop(t1 + total + 1.5); return [o, g.gain, lv]; };
    const V = [tone(440, 'triangle', 0.26), tone(440, 'sine', 0.1), tone(110, 'triangle', 0.24)]; let e = 0;
    for (let k = 0; k < n1.length; k += 2) {
      const t = t1 + e * S, d = n1[k + 1] * S, f = 440 * 2 ** ((ROOT + 12 + deg(n1[k]) - 69) / 12);
      V.slice(0, 2).forEach(([o, g, a], v) => { o.frequency.setValueAtTime(f * (v ? 3 : 1), t); g.setValueAtTime(0, t); g.linearRampToValueAtTime(a, t + 0.008); g.exponentialRampToValueAtTime(a * 0.12, t + d * 0.92); g.linearRampToValueAtTime(0, t + d * 0.99); }); e += n1[k + 1];
    }
    // bass: one chord a bar (I I I I IV I II V, then ... V I)
    const B = [0, 0, 0, 0, 3, 0, 1, 4, 0, 0, 0, 0, 3, 0, 4, 0];
    for (let b = 0; b < 16; b++) for (let k = 0; k < 2; k++) { const t = t1 + (b * 8 + k * 4) * S, [o, g, a] = V[2]; o.frequency.setValueAtTime(440 * 2 ** ((ROOT - 12 + deg(B[b]) - (k ? 5 : 0) - 69) / 12), t); g.setValueAtTime(0, t); g.linearRampToValueAtTime(a, t + 0.01); g.linearRampToValueAtTime(0, t + 3.2 * S); }
    // sleigh bells: noise through three high resonances, shaken on every eighth note
    const nb = new AudioBuffer({ length: ctx.sampleRate, sampleRate: ctx.sampleRate }), nd = nb.getChannelData(0); for (let k = 0; k < nd.length; k++) nd[k] = Math.random() * 2 - 1;
    const ns = new AudioBufferSourceNode(ctx, { buffer: nb, loop: true }), sh = new GainNode(ctx, { gain: 0 }); for (const f of [5200, 7100, 9300]) { const bp = new BiquadFilterNode(ctx, { type: 'bandpass', frequency: f, Q: 14 }); ns.connect(bp); bp.connect(sh); } sh.connect(sum);
    for (let k = 0; k < 128; k++) { const t = t1 + k * S, a = k % 2 ? 0.35 : 0.75; sh.gain.setValueAtTime(0, t); sh.gain.linearRampToValueAtTime(a, t + 0.006); sh.gain.linearRampToValueAtTime(0, t + S * 0.85); }
    ns.start(t1); ns.stop(t1 + total + 1);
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
      muted = !muted; try { localStorage.atlantisMute = muted ? '1' : ''; } catch {}
      if (ctx) apply();
    }, true);
    document.addEventListener('visibilitychange', () => { if (ctx) apply(); });
  }
}
