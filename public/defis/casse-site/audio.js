/* =====================================================================
 * audio.js — la musique du musée, 100 % générée par le navigateur (Web Audio)
 *  · nappe mystérieuse + battement lent (76 BPM) + carillon
 *  · chaque époque change les accords, le timbre et la couleur du son
 *  · 2046 : son cristallin avec des "glitchs"
 *  · petits effets : passage d'époque, clic, fragment trouvé, court-circuit, révélation
 * Aucun fichier audio, aucun droit d'auteur.
 * ===================================================================== */
(function () {
  "use strict";
  const BPM = 76, BEAT = 60 / BPM;
  const N = n => 440 * Math.pow(2, (n - 69) / 12);       // note MIDI → Hz
  // accords (notes MIDI) et couleur sonore par époque ; -1 = vue d'ensemble
  const ERAS = {
    "-1": { chords: [[50, 57, 60, 65], [46, 53, 57, 62], [48, 55, 58, 63], [45, 52, 57, 60]], wave: "sawtooth", cut: 900,  bell: [74, 77, 81, 84], hat: 0.5 },
    0:    { chords: [[52, 59, 64, 67], [48, 55, 60, 64], [50, 57, 62, 66], [47, 54, 59, 62]], wave: "triangle", cut: 1400, bell: [76, 79, 83, 86], hat: 0.8 }, // 2007 tactile : clair, pop
    1:    { chords: [[45, 52, 57, 60], [43, 50, 55, 59], [41, 48, 53, 57], [43, 50, 55, 62]], wave: "sine",     cut: 1100, bell: [69, 72, 76, 79], hat: 0.4 }, // 2012 vivant : organique
    2:    { chords: [[43, 50, 55, 58], [46, 53, 58, 62], [41, 48, 53, 57], [43, 50, 55, 62]], wave: "sawtooth", cut: 1700, bell: [67, 70, 74, 79], hat: 1.0 }, // 2015 lanceurs : épique
    3:    { chords: [[48, 55, 60, 64], [45, 52, 57, 60], [41, 48, 53, 60], [43, 50, 55, 59]], wave: "triangle", cut: 1000, bell: [72, 76, 79, 84], hat: 0.5 }, // 2020 soin : doux, espoir
    4:    { chords: [[49, 56, 61, 64], [45, 52, 57, 61], [47, 54, 59, 63], [44, 51, 56, 59]], wave: "square",   cut: 1300, bell: [73, 76, 80, 85], hat: 1.0 }, // 2022 IA : numérique
    5:    { chords: [[42, 49, 54, 61], [45, 52, 57, 64], [40, 47, 54, 59], [44, 51, 56, 63]], wave: "sine",     cut: 2400, bell: [78, 85, 90, 97], hat: 0.3, glitch: true } // 2046
  };

  let ctx = null, master, music, sfx, rev, padBus, padFilter, lfo, on = false, era = ERAS["-1"], eraKey = -1, timer = null, nextT = 0, step = 0;

  function init() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.connect(master);
    music = ctx.createGain(); music.gain.value = 0.9; music.connect(comp);
    sfx = ctx.createGain(); sfx.gain.value = 0.8; sfx.connect(comp);
    // réverbération de grande salle (réponse impulsionnelle générée)
    rev = ctx.createConvolver(); const len = ctx.sampleRate * 4.5, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    rev.buffer = ir; const revGain = ctx.createGain(); revGain.gain.value = 0.55; rev.connect(revGain); revGain.connect(comp);
    // nappe : filtre passe-bas qui "respire"
    padFilter = ctx.createBiquadFilter(); padFilter.type = "lowpass"; padFilter.frequency.value = era.cut; padFilter.Q.value = 2;
    lfo = ctx.createOscillator(); lfo.frequency.value = 0.07; const lg = ctx.createGain(); lg.gain.value = 380; lfo.connect(lg); lg.connect(padFilter.frequency); lfo.start();
    padBus = ctx.createGain(); padBus.gain.value = 0.11; padFilter.connect(padBus); padBus.connect(music); padBus.connect(rev);
  }

  /* ---------------- instruments ---------------- */
  function pad(notes, t, dur) {
    notes.forEach((n, k) => [-7, 7].forEach(det => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = era.wave; o.frequency.value = N(n - (k === 0 ? 12 : 0)); o.detune.value = det + (Math.random() - 0.5) * 4;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(era.wave === "square" ? 0.07 : 0.14, t + 1.6);
      g.gain.setValueAtTime(era.wave === "square" ? 0.07 : 0.14, t + dur - 1.2); g.gain.linearRampToValueAtTime(0, t + dur + 0.6);
      o.connect(g); g.connect(padFilter); o.start(t); o.stop(t + dur + 0.7);
    }));
  }
  function kick(t, v = 1) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.18);
    g.gain.setValueAtTime(0.55 * v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
    o.connect(g); g.connect(music); o.start(t); o.stop(t + 0.5);
  }
  let noiseBuf = null;
  function noise(t, dur, freq, vol, type = "highpass", dest = music) {
    if (!noiseBuf) { noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; f.type = type; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest); s.start(t); s.stop(t + dur + 0.05);
    return { s, f, g };
  }
  function bell(n, t, vol = 0.06, dest = music) {
    [1, 2.76, 5.4].forEach((r, k) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.value = N(n) * r;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol / (k + 1), t + 0.01); g.gain.exponentialRampToValueAtTime(0.0008, t + 2.6 / (k + 1));
      o.connect(g); g.connect(dest); g.connect(rev); o.start(t); o.stop(t + 2.7);
    });
  }
  function glitch(t) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "square"; o.frequency.setValueAtTime(1800 + Math.random() * 2000, t); o.frequency.setValueAtTime(300 + Math.random() * 400, t + 0.03);
    g.gain.setValueAtTime(0.025, t); g.gain.setValueAtTime(0, t + 0.07);
    o.connect(g); g.connect(music); o.start(t); o.stop(t + 0.08);
  }

  /* ---------------- séquenceur (pas de double-croche) ---------------- */
  function schedule() {
    while (nextT < ctx.currentTime + 0.25) {
      const s = step % 64, t = nextT;                         // 64 pas = 4 mesures = 1 accord par mesure
      if (s % 16 === 0) pad(era.chords[(s / 16) | 0], t, BEAT * 4);
      if (s % 8 === 0) kick(t, s % 16 === 0 ? 1 : 0.6);
      if (s % 4 === 2) noise(t, 0.05, 7000, 0.05 * era.hat);
      if (s % 16 === 12) noise(t, 0.25, 1800, 0.06, "bandpass");   // "claquement" feutré
      if (s % 6 === 0 && Math.random() < 0.55) bell(era.bell[(step / 6 | 0) % era.bell.length] + (Math.random() < 0.2 ? 12 : 0), t);
      if (era.glitch && Math.random() < 0.06) glitch(t);
      nextT += BEAT / 4; step++;
    }
  }

  /* ---------------- commandes ---------------- */
  function setOn(v) {
    init(); on = v;
    if (on) {
      ctx.resume();
      if (!timer) { nextT = ctx.currentTime + 0.1; timer = setInterval(schedule, 60); }
      master.gain.cancelScheduledValues(ctx.currentTime); master.gain.linearRampToValueAtTime(0.8, ctx.currentTime + 2.5);
    } else if (ctx) {
      master.gain.cancelScheduledValues(ctx.currentTime); master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6);
      setTimeout(() => { if (!on && timer) { clearInterval(timer); timer = null; } }, 700);
    }
    try { localStorage.setItem("mrh-sound", on ? "1" : "0"); } catch (e) { /* stockage indisponible */ }
  }
  const ready = () => ctx && on;

  const api = {
    toggle() { setOn(!on); },
    setEnabled(enabled) { if (on !== enabled) setOn(enabled); },
    setEra(i) {
      const k = ERAS[i] ? i : -1; if (k === eraKey) return; eraKey = k; era = ERAS[k];
      if (!ready()) return;
      padFilter.frequency.setTargetAtTime(era.cut, ctx.currentTime, 0.6);
      step = Math.ceil(step / 16) * 16;                        // le nouvel accord tombe sur le prochain temps fort
      api.whoosh();
    },
    whoosh() {
      if (!ready()) return; const t = ctx.currentTime, n = noise(t, 1.2, 400, 0.12, "bandpass", sfx);
      n.f.frequency.setValueAtTime(300, t); n.f.frequency.exponentialRampToValueAtTime(3500, t + 0.6); n.f.frequency.exponentialRampToValueAtTime(500, t + 1.2); n.f.Q.value = 3;
    },
    blip() { if (ready()) bell(88, ctx.currentTime, 0.04, sfx); },
    click() { if (ready()) { bell(84, ctx.currentTime, 0.05, sfx); bell(91, ctx.currentTime + 0.08, 0.04, sfx); } },
    chime() { if (!ready()) return; const t = ctx.currentTime; [79, 83, 86, 91].forEach((n, k) => bell(n, t + k * 0.11, 0.07, sfx)); },
    buzz() {
      if (!ready()) return; const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sawtooth"; o.frequency.value = 70; g.gain.setValueAtTime(0.18, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
      o.connect(g); g.connect(sfx); o.start(t); o.stop(t + 0.55); noise(t, 0.3, 2500, 0.15, "highpass", sfx);
    },
    assemble() { if (!ready()) return; const t = ctx.currentTime; for (let k = 0; k < 8; k++) noise(t + k * 0.09, 0.06, 3000 + k * 500, 0.05, "bandpass", sfx); },
    rise() {
      if (!ready()) return; const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sawtooth"; o.frequency.setValueAtTime(60, t); o.frequency.exponentialRampToValueAtTime(900, t + 1.8);
      const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 1200;
      g.gain.setValueAtTime(0.001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 1.6); g.gain.exponentialRampToValueAtTime(0.001, t + 2.2);
      o.connect(f); f.connect(g); g.connect(sfx); g.connect(rev); o.start(t); o.stop(t + 2.3);
    },
    reveal() {
      if (!ready()) return; const t = ctx.currentTime;
      [[66, 73, 78, 85], [64, 71, 76, 83]].forEach((ch, k) => ch.forEach((n, j) => bell(n, t + k * 1.1 + j * 0.15, 0.08, sfx)));
      kick(t, 1.2);
    }
  };
  window.MuseeAudio = api;
})();
