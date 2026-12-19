'use strict';
/* ==========================================================
   RYSE OF LEGENDS — musica di sottofondo generata dal browser
   Nessun file audio: due brani composti al volo con Web Audio.
   - foresta: arpa, archi morbidi e flauto in Re dorico, lento
   - battaglia: tamburi, basso incalzante, archi e ottoni in La minore
   La musica parte al primo clic (i browser non permettono l'avvio automatico)
   e si può spegnere; la scelta resta salvata.
   ========================================================== */
const Music = (() => {
  const KEY = 'ryse_of_legends_music';
  let ctx = null, master = null, bus = null, current = null, wanted = null, timer = null;
  let enabled = true, volume = 0.5;
  try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); if (s.enabled === false) enabled = false; if (typeof s.volume === 'number') volume = s.volume; } catch (e) { /* */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ enabled, volume })); } catch (e) { /* */ } };

  const midi = n => 440 * Math.pow(2, (n - 69) / 12);
  let seed = 1;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

  function init() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = enabled ? volume * 0.9 : 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18; comp.ratio.value = 3;
    master.connect(comp).connect(ctx.destination);
    // riverbero semplice: ritardi incrociati filtrati
    const wet = ctx.createGain(); wet.gain.value = 0.28;
    const d1 = ctx.createDelay(1), d2 = ctx.createDelay(1), fb = ctx.createGain(), lp = ctx.createBiquadFilter();
    d1.delayTime.value = 0.23; d2.delayTime.value = 0.37; fb.gain.value = 0.38; lp.type = 'lowpass'; lp.frequency.value = 2600;
    bus = ctx.createGain();
    bus.connect(master); bus.connect(d1); d1.connect(lp); lp.connect(d2); d2.connect(fb); fb.connect(d1); d2.connect(wet); wet.connect(master);
    return true;
  }

  /* ---------- strumenti ---------- */
  function env(g, t, a, peak, dur, rel) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.setValueAtTime(peak, t + Math.max(a, dur - rel));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }
  function tone(type, freq, t, dur, peak, opts) {
    opts = opts || {};
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (opts.detune) o.detune.value = opts.detune;
    if (opts.vibrato) {
      const l = ctx.createOscillator(), lg = ctx.createGain();
      l.frequency.value = 5.2; lg.gain.value = freq * 0.006;
      l.connect(lg).connect(o.frequency); l.start(t + 0.15); l.stop(t + dur + 0.05);
    }
    let out = g;
    if (opts.cutoff) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = opts.cutoff; f.Q.value = opts.q || 0.7; g.connect(f); out = f; }
    o.connect(g); out.connect(opts.dest || bus);
    env(g, t, opts.a || 0.01, peak, dur, opts.r || dur * 0.6);
    o.start(t); o.stop(t + dur + 0.05);
  }
  const harp = (n, t, v) => { tone('triangle', midi(n), t, 1.6, 0.16 * (v || 1), { a: 0.005, r: 1.5 }); tone('sine', midi(n + 12), t, 0.8, 0.04 * (v || 1), { a: 0.005, r: 0.7 }); };
  const pad = (notes, t, dur, v) => notes.forEach((n, i) => {
    tone('sawtooth', midi(n), t, dur, 0.022 * (v || 1), { a: dur * 0.35, r: dur * 0.45, cutoff: 900, detune: i % 2 ? 6 : -6 });
    tone('sine', midi(n), t, dur, 0.03 * (v || 1), { a: dur * 0.35, r: dur * 0.45 });
  });
  const flute = (n, t, dur) => { tone('sine', midi(n), t, dur, 0.085, { a: 0.08, r: dur * 0.5, vibrato: true }); tone('triangle', midi(n + 12), t, dur, 0.012, { a: 0.1, r: dur * 0.5 }); };
  function noise(t, dur, peak, freq, type) {
    const len = Math.ceil(ctx.sampleRate * dur), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = buf; f.type = type || 'bandpass'; f.frequency.value = freq; f.Q.value = 0.9;
    s.connect(f).connect(g).connect(bus);
    env(g, t, 0.002, peak, dur, dur * 0.9);
    s.start(t); s.stop(t + dur + 0.02);
  }
  function drum(t, freq, peak, dur) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(freq * 2.2, t); o.frequency.exponentialRampToValueAtTime(freq, t + 0.08);
    o.connect(g).connect(bus); env(g, t, 0.003, peak, dur, dur * 0.9); o.start(t); o.stop(t + dur + 0.05);
    noise(t, 0.05, peak * 0.25, freq * 6);
  }
  const brass = (n, t, dur, v) => { tone('sawtooth', midi(n), t, dur, 0.05 * (v || 1), { a: 0.04, r: dur * 0.4, cutoff: 1500, q: 2 }); tone('square', midi(n - 12), t, dur, 0.018 * (v || 1), { a: 0.04, r: dur * 0.4, cutoff: 900 }); };
  const bass = (n, t, dur) => tone('sawtooth', midi(n), t, dur, 0.09, { a: 0.005, r: dur * 0.5, cutoff: 420, q: 4 });
  const stab = (notes, t, dur) => notes.forEach(n => tone('sawtooth', midi(n), t, dur, 0.026, { a: 0.005, r: dur * 0.7, cutoff: 1800 }));

  /* ---------- brani ---------- */
  // ogni brano descrive una battuta: (indice battuta, istante di inizio, durata di un tempo)
  const TRACKS = {
    forest: {
      bpm: 70, beats: 4,
      chords: [[50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 60, 64], [45, 52, 57, 60]],   // Rem, Sib, Do, Lam
      scale: [62, 64, 65, 67, 69, 72, 74, 76, 77],
      bar(b, t, q) {
        const ch = this.chords[b % 4];
        pad(ch, t, q * 4.2, 1);
        const arp = [0, 1, 2, 3, 2, 1, 2, 3];
        arp.forEach((k, i) => harp(ch[k] + 12, t + i * q / 2, i % 4 === 0 ? 1 : 0.7));
        if (b % 8 >= 2) {   // il flauto entra dopo due battute, frasi semplici
          let pos = 0, idx = 2 + Math.floor(rnd() * 4);
          while (pos < 4) {
            const len = [1, 1, 2, 0.5][Math.floor(rnd() * 4)];
            if (rnd() > 0.25) flute(this.scale[idx], t + pos * q, len * q * 0.95);
            idx = Math.max(0, Math.min(this.scale.length - 1, idx + [-2, -1, 1, 2, 0][Math.floor(rnd() * 5)]));
            pos += len;
          }
        }
        if (rnd() > 0.6) noise(t + rnd() * q * 4, 1.8, 0.008, 700, 'lowpass');   // un soffio di vento
      },
    },
    battle: {
      bpm: 128, beats: 4,
      chords: [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 56, 59]],   // Lam, Fa, Sol, Mi
      motif: [[69, 1], [72, 0.5], [71, 0.5], [69, 1], [64, 1], [65, 1], [64, 0.5], [62, 0.5], [64, 2]],
      bar(b, t, q) {
        const ch = this.chords[b % 4];
        for (let i = 0; i < 8; i++) bass(ch[0] - 12 + (i % 4 === 3 ? 7 : 0), t + i * q / 2, q * 0.45);
        [0, 2].forEach(k => drum(t + k * q, 55, 0.5, 0.45));
        drum(t + 3.5 * q, 70, 0.3, 0.3);
        [1, 3].forEach(k => noise(t + k * q, 0.16, 0.12, 1800));
        for (let i = 0; i < 8; i++) noise(t + i * q / 2, 0.03, 0.025, 7000, 'highpass');
        [0.5, 1.5, 2.5, 3.5].forEach(k => stab(ch.map(n => n + 12), t + k * q, q * 0.3));
        if (b % 8 >= 4) {   // gli ottoni suonano il tema nella seconda metà del giro
          let pos = (b % 2) * 4, acc = 0;
          for (const [n, len] of this.motif) {
            if (acc >= pos && acc < pos + 4) brass(n, t + (acc - pos) * q, len * q * 0.92, 1);
            acc += len;
          }
        } else if (b % 4 === 3) pad(ch.map(n => n + 12), t, q * 4, 0.8);
      },
    },
  };

  /* ---------- sequencer con anticipo ---------- */
  let bar = 0, nextTime = 0, trackGain = null;
  function tick() {
    if (!current || !ctx) return;
    const tr = TRACKS[current], q = 60 / tr.bpm;
    while (nextTime < ctx.currentTime + 0.6) {
      const prev = bus; bus = trackGain;
      tr.bar(bar, nextTime, q);
      bus = prev;
      nextTime += q * tr.beats; bar++;
    }
  }
  function startTrack(name) {
    if (!ctx) return;
    const old = trackGain;
    if (old) { old.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.4); setTimeout(() => old.disconnect(), 2500); }
    current = name;
    if (!name) return;
    trackGain = ctx.createGain(); trackGain.gain.value = 0.0001; trackGain.connect(bus);
    trackGain.gain.setTargetAtTime(1, ctx.currentTime + 0.1, 0.6);
    seed = name === 'forest' ? 7 : 13; bar = 0; nextTime = ctx.currentTime + 0.15;
    if (!timer) timer = setInterval(tick, 120);
    tick();
  }

  /* scena attuale del gioco: 'forest', 'battle' oppure null */
  function scene(name) {
    wanted = name;
    if (!ctx || !enabled) return;
    if (ctx.state === 'suspended') ctx.resume();
    if (name !== current) startTrack(name);
  }
  function unlock() {
    if (!init()) return;
    if (ctx.state === 'suspended') ctx.resume();
    if (enabled && wanted !== current) startTrack(wanted);
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev => window.addEventListener(ev, unlock, { capture: true }));

  function setEnabled(on) {
    enabled = on; save();
    if (!init()) return;
    master.gain.setTargetAtTime(on ? volume * 0.9 : 0, ctx.currentTime, 0.15);
    if (on) { if (ctx.state === 'suspended') ctx.resume(); if (wanted !== current) startTrack(wanted); }
    else setTimeout(() => { if (!enabled) startTrack(null); }, 500);
    document.querySelectorAll('.music-btn').forEach(b => { b.textContent = on ? '🔊' : '🔇'; b.title = on ? 'Musica attiva: clicca per spegnerla' : 'Musica spenta: clicca per accenderla'; });
  }
  function button() { return `<button class="music-btn" title="${enabled ? 'Musica attiva: clicca per spegnerla' : 'Musica spenta: clicca per accenderla'}">${enabled ? '🔊' : '🔇'}</button>`; }
  document.addEventListener('click', e => { if (e.target.closest('.music-btn')) { e.stopPropagation(); setEnabled(!enabled); } });

  /* registra un brano senza suonarlo (per controlli): restituisce i campioni del canale sinistro */
  async function render(name, seconds) {
    const saved = { ctx, master, bus, trackGain, current, bar, nextTime, seed };
    const off = new OfflineAudioContext(2, Math.ceil(44100 * seconds), 44100);
    ctx = off;
    master = off.createGain(); master.gain.value = 0.5 * 0.9;
    const comp = off.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3;
    master.connect(comp).connect(off.destination);
    const wet = off.createGain(); wet.gain.value = 0.28;
    const d1 = off.createDelay(1), d2 = off.createDelay(1), fb = off.createGain(), lp = off.createBiquadFilter();
    d1.delayTime.value = 0.23; d2.delayTime.value = 0.37; fb.gain.value = 0.38; lp.type = 'lowpass'; lp.frequency.value = 2600;
    bus = off.createGain(); bus.connect(master); bus.connect(d1); d1.connect(lp); lp.connect(d2); d2.connect(fb); fb.connect(d1); d2.connect(wet); wet.connect(master);
    trackGain = bus;
    const tr = TRACKS[name], q = 60 / tr.bpm;
    seed = name === 'forest' ? 7 : 13;
    for (let b = 0, t = 0.05; t < seconds; b++, t += q * tr.beats) tr.bar(b, t, q);
    const buf = await off.startRendering();
    ({ ctx, master, bus, trackGain, current, bar, nextTime, seed } = saved);
    return Array.from(buf.getChannelData(0));
  }

  return { scene, setEnabled, button, isOn: () => enabled, render };
})();
