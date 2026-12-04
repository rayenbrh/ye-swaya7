/* =====================================================================
 * LE MUSÉE MURÉ — défi « Casse-site » · Musée des Réussites de l'Humanité
 * Cette nuit, l'Oubli a muré les salles du musée. Brisez les murs, rendez la mémoire.
 *
 *  · la raquette = un cordon de velours tendu entre deux poteaux de laiton
 *  · la balle   = une lanterne : elle éclaire la salle en roulant
 *  · les murs   = des barrières de l'humanité (DISTANCE, MALADIE…), gravées dans la pierre
 *  · 5 salles = 5 époques, chacune avec UNE mécanique nouvelle ; salle 6 : le Cristal de l'Oubli (2046)
 *
 * Commandes : souris / doigt / ← → · clic ou Espace = lancer · P = pause · N = salle suivante (démo jury)
 * Sons : déposez vos fichiers dans jeu/sons/ (voir SOUNDS) — sinon des sons sont générés.
 * ===================================================================== */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { BALANCE, compactRoomMap, ROOMS, ITEMS, STORY, CARDS, LETTERS, line } from "./recit.js";
import { Voix, speak, stop as stopVoice, loadVoices } from "./voix.js";

const $ = s => document.querySelector(s);
$("#g-fade").style.transitionDuration = `${BALANCE.fadeDelayMs}ms`;
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const ease = k => 1 - Math.pow(1 - k, 3);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const MA = (f, ...a) => { const m = window.MuseeAudio; if (m && m[f]) try { m[f](...a); } catch (e) { /* musique facultative */ } };

/* Les salles, l'histoire, les quiz et les répliques sont dans recit.js */
const POWERS = [
  { id: "multi", name: "Trois lanternes", w: 3 },
  { id: "wide", name: "Cordon long", w: 2.2, dur: 10 },
  { id: "slow", name: "Temps suspendu", w: 1.8, dur: 6 },
  { id: "magnet", name: "Cordon aimanté", w: 1.5, dur: 10 },
  { id: "life", name: "Billet en plus", w: 1 },
  { id: "invert", name: "Amnésie", w: 1.2, dur: 5, bad: true }
];
const MISS_THRESHOLD = 5;
const ASSIST = { bonusRadius: 0.8, modelScale: 1.6, maxCharges: 1, spawnAttempts: 40 };
const ASSIST_ICONS = { phone: "📱", gpu: "🎮", chair: "🪑", vial: "💉", ai: "💡", crystal: "💎" };

/* =====================================================================
 * Sons : fichiers dans sons/ (ex. Mixkit), sinon sons générés
 * ===================================================================== */
const SOUNDS = ["brique", "pierre", "bois", "corde", "rebord", "bonus", "malus", "perdu", "laser", "cristal", "victoire", "porte", "decouverte", "robot", "voyage", "fragment", "verre", "coeur", "alerte", "ooh", "bravo", "trombone", "sifflet", "pouet", "flash", "ding", "buzz", "marteau"];
let ac = null; const buffers = {};
function audio() { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); loadSounds(); } if (ac.state === "suspended") ac.resume(); return ac; }
async function loadSounds() {
  // sons/sons.json : { "brique": "brique.mp3", ... } — seuls les sons listés sont chargés
  let list = {};
  try { const r = await fetch("sons/sons.json"); if (r.ok) list = await r.json(); } catch (e) { /* pas de liste : sons générés */ }
  await Promise.all(Object.entries(list).map(async ([n, file]) => {
    try { const r = await fetch("sons/" + file); if (r.ok) buffers[n] = await ac.decodeAudioData(await r.arrayBuffer()); } catch (e) { /* fichier absent : son généré */ }
  }));
}
function snd(name, vol = 1, rate = 1) {
  if (!ac || muted) return;
  const t = ac.currentTime;
  if (buffers[name]) {
    const s = ac.createBufferSource(), g = ac.createGain();
    s.buffer = buffers[name]; s.playbackRate.value = rate * rnd(0.94, 1.06); g.gain.value = vol;
    s.connect(g); g.connect(ac.destination); s.start(); return;
  }
  // repli : petits sons synthétisés, sobres
  const o = ac.createOscillator(), g = ac.createGain(); o.connect(g); g.connect(ac.destination);
  const env = (v, d) => { g.gain.setValueAtTime(v * vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d); o.start(t); o.stop(t + d + 0.03); };
  const nz = (v, d, f, type = "bandpass") => {
    const b = ac.createBuffer(1, Math.floor(ac.sampleRate * d), ac.sampleRate), x = b.getChannelData(0);
    for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / x.length, 2);
    const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), gg = ac.createGain(); fl.type = type; fl.frequency.value = f; gg.gain.value = v * vol;
    s.buffer = b; s.connect(fl); fl.connect(gg); gg.connect(ac.destination); s.start(t);
  };
  switch (name) {
    case "brique": o.type = "triangle"; o.frequency.setValueAtTime(180 * rate, t); o.frequency.exponentialRampToValueAtTime(60, t + 0.12); env(0.25, 0.14); nz(0.5, 0.25, 900); break;
    case "pierre": o.type = "sine"; o.frequency.setValueAtTime(140 * rate, t); env(0.3, 0.12); nz(0.35, 0.12, 2400, "highpass"); break;
    case "bois": o.type = "triangle"; o.frequency.setValueAtTime(260, t); o.frequency.exponentialRampToValueAtTime(90, t + 0.1); env(0.3, 0.12); nz(0.45, 0.3, 600); break;
    case "corde": { // « boing » de velours : un ressort qui vibre
      o.type = "sine"; o.frequency.setValueAtTime(95 * rate, t); o.frequency.exponentialRampToValueAtTime(240 * rate, t + 0.07); o.frequency.exponentialRampToValueAtTime(130 * rate, t + 0.3);
      const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 28; lg.gain.value = 22; lfo.connect(lg); lg.connect(o.frequency); lfo.start(t); lfo.stop(t + 0.35);
      env(0.35, 0.34); break; }
    case "rebord": o.type = "sine"; o.frequency.setValueAtTime(1400, t); env(0.06, 0.25); break;
    case "bonus": o.type = "sine"; [660, 880, 1320].forEach((f, i) => o.frequency.setValueAtTime(f, t + i * 0.07)); env(0.18, 0.45); break;
    case "decouverte": o.type = "sine"; [523, 659, 784, 1046].forEach((f, i) => o.frequency.setValueAtTime(f, t + i * 0.09)); env(0.2, 0.7); break;
    case "malus": o.type = "sawtooth"; o.frequency.setValueAtTime(220, t); o.frequency.linearRampToValueAtTime(110, t + 0.35); env(0.08, 0.4); break;
    case "perdu": o.type = "sine"; o.frequency.setValueAtTime(330, t); o.frequency.exponentialRampToValueAtTime(70, t + 0.9); env(0.25, 1); break;
    case "laser": o.type = "square"; o.frequency.setValueAtTime(1800, t); o.frequency.exponentialRampToValueAtTime(500, t + 0.1); env(0.05, 0.12); break;
    case "cristal": o.type = "sine"; o.frequency.setValueAtTime(1760 * rate, t); env(0.12, 0.8); nz(0.2, 0.4, 5000, "highpass"); break;
    case "victoire": o.type = "triangle"; [392, 523, 659, 784].forEach((f, i) => o.frequency.setValueAtTime(f, t + i * 0.12)); env(0.25, 1.1); break;
    case "porte": o.type = "sine"; o.frequency.setValueAtTime(55, t); env(0.4, 1.2); nz(0.3, 1, 300, "lowpass"); break;
    case "robot": o.type = "square"; o.frequency.setValueAtTime(420, t); o.frequency.setValueAtTime(300, t + 0.05); env(0.05, 0.12); break;
    case "voyage": o.type = "sawtooth"; o.frequency.setValueAtTime(60, t); o.frequency.exponentialRampToValueAtTime(900, t + 2.4); env(0.05, 2.6); nz(0.5, 2.8, 1200); break;
    case "fragment": o.type = "sine"; o.frequency.setValueAtTime(880 * rate, t); o.frequency.exponentialRampToValueAtTime(1760 * rate, t + 0.08); env(0.07, 0.35); break;
    case "verre": o.type = "sine"; o.frequency.setValueAtTime(2600 * rate, t); env(0.07, 0.5); nz(0.12, 0.08, 6000, "highpass"); break;
    case "coeur": o.type = "sine"; o.frequency.setValueAtTime(62, t); o.frequency.setValueAtTime(0.0001, t + 0.09); o.frequency.setValueAtTime(58, t + 0.2); env(0.6, 0.38); break;
    case "alerte": o.type = "triangle"; [880, 660, 880, 660].forEach((f, i) => o.frequency.setValueAtTime(f, t + i * 0.12)); env(0.12, 0.5); break;
    case "voix": o.type = "triangle"; o.frequency.setValueAtTime(300 * rate, t); env(0.03, 0.05); break;
    case "ooh": { // la foule fantôme fait « ooooh »
      o.type = "sawtooth"; o.frequency.setValueAtTime(150, t); o.frequency.linearRampToValueAtTime(210, t + 0.5); o.frequency.linearRampToValueAtTime(170, t + 1.1);
      const f1 = ac.createBiquadFilter(); f1.type = "bandpass"; f1.Q.value = 5; f1.frequency.setValueAtTime(420, t); f1.frequency.linearRampToValueAtTime(780, t + 0.6);
      o.disconnect(); o.connect(f1); f1.connect(g); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.22 * vol, t + 0.25); g.gain.linearRampToValueAtTime(0.0001, t + 1.2); o.start(t); o.stop(t + 1.25);
      for (let k = 0; k < 4; k++) { const o2 = ac.createOscillator(); o2.type = "sawtooth"; o2.frequency.value = 140 + k * 37; o2.connect(f1); o2.start(t); o2.stop(t + 1.2); }
      break; }
    case "bravo": for (let k = 0; k < 26; k++) { const tt = t + Math.random() * 1.6, b = ac.createBuffer(1, 2400, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * Math.exp(-i / 300); const sN = ac.createBufferSource(), fl = ac.createBiquadFilter(), gg = ac.createGain(); fl.type = "bandpass"; fl.frequency.value = rnd(900, 2400); gg.gain.value = 0.5 * vol; sN.buffer = b; sN.connect(fl); fl.connect(gg); gg.connect(ac.destination); sN.start(tt); } break;
    case "trombone": { // wah wah wah waaah
      o.type = "sawtooth"; const fl = ac.createBiquadFilter(); fl.type = "lowpass"; fl.frequency.value = 900; o.disconnect(); o.connect(fl); fl.connect(g);
      [233, 220, 208, 196].forEach((f, i) => { o.frequency.setValueAtTime(f, t + i * 0.32); });
      const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 6; lg.gain.value = 5; lfo.connect(lg); lg.connect(o.frequency); lfo.start(t + 0.96); lfo.stop(t + 1.9);
      g.gain.setValueAtTime(0.0001, t); [0, 0.32, 0.64, 0.96].forEach(d => { g.gain.linearRampToValueAtTime(0.16 * vol, t + d + 0.04); g.gain.linearRampToValueAtTime(0.05 * vol, t + d + 0.28); });
      g.gain.linearRampToValueAtTime(0.0001, t + 1.9); o.start(t); o.stop(t + 1.95); break; }
    case "sifflet": o.type = "sine"; o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(1900, t + 0.38); env(0.16, 0.42); break;
    case "pouet": o.type = "square"; { const fl = ac.createBiquadFilter(); fl.type = "lowpass"; fl.frequency.value = 700; o.disconnect(); o.connect(fl); fl.connect(g); } o.frequency.setValueAtTime(330, t); o.frequency.setValueAtTime(220, t + 0.14); env(0.25, 0.32); break;
    case "flash": nz(0.5, 0.05, 5000, "highpass"); o.type = "sine"; o.frequency.setValueAtTime(3800, t + 0.06); o.frequency.exponentialRampToValueAtTime(900, t + 0.5); env(0.025, 0.5); break;
    case "ding": o.type = "sine"; o.frequency.setValueAtTime(1318, t); env(0.25, 1.4); { const o2 = ac.createOscillator(), g2 = ac.createGain(); o2.frequency.value = 2637; g2.gain.setValueAtTime(0.08 * vol, t); g2.gain.exponentialRampToValueAtTime(0.0008, t + 0.9); o2.connect(g2); g2.connect(ac.destination); o2.start(t); o2.stop(t + 1); } break;
    case "buzz": o.type = "square"; o.frequency.setValueAtTime(110, t); env(0.12, 0.5); break;
    case "marteau": o.type = "triangle"; o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(70, t + 0.12); env(0.6, 0.18); nz(0.7, 0.12, 1500); break;
  }
}
let muted = false;

/* =====================================================================
 * Textures dessinées (pas d'images externes)
 * ===================================================================== */
const TEX = {};
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
function speckle(x, w, h, n, cols, a = 0.25) { for (let i = 0; i < n; i++) { x.fillStyle = cols[i % cols.length]; x.globalAlpha = Math.random() * a; x.fillRect(Math.random() * w, Math.random() * h, rnd(1, 3), rnd(1, 3)); } x.globalAlpha = 1; }
function marbleTex(base, vein) {
  return canvasTex(1024, 1024, (x, w, h) => {
    x.fillStyle = base; x.fillRect(0, 0, w, h);
    speckle(x, w, h, 6000, ["#ffffff", "#000000"], 0.06);
    x.strokeStyle = vein; x.lineCap = "round";
    for (let v = 0; v < 14; v++) {
      x.globalAlpha = rnd(0.08, 0.3); x.lineWidth = rnd(0.6, 2.4); x.beginPath();
      let px = rnd(0, w), py = rnd(0, h); x.moveTo(px, py);
      for (let k = 0; k < 30; k++) { px += rnd(-40, 40); py += rnd(-10, 40); x.lineTo(px, py); }
      x.stroke();
    }
    x.globalAlpha = 1; x.strokeStyle = "rgba(0,0,0,.35)"; x.lineWidth = 2;
    for (let i = 0; i <= 2; i++) { x.beginPath(); x.moveTo(i * w / 2, 0); x.lineTo(i * w / 2, h); x.stroke(); x.beginPath(); x.moveTo(0, i * h / 2); x.lineTo(w, i * h / 2); x.stroke(); }
  }, [6, 8]);
}
const BRICK_STYLE = {
  clay: { base: "#8a3d2c", alt: "#743222", mortar: "#c9bba0", rows: 3 },
  tile: { base: "#2f6b55", alt: "#3b7c63", mortar: "#e8e2d2", rows: 2, glaze: true },
  concrete: { base: "#8b8a84", alt: "#7d7c76", mortar: "#6d6c66", rows: 1 },
  ceramic: { base: "#ebe6dc", alt: "#dcd6ca", mortar: "#9aa6b2", rows: 3, glaze: true },
  basalt: { base: "#2b2832", alt: "#36313f", mortar: "#15131a", rows: 2 }
};
function brickTex(style) {
  if (TEX["b" + style]) return TEX["b" + style];
  const S = BRICK_STYLE[style];
  return (TEX["b" + style] = canvasTex(256, 128, (x, w, h) => {
    x.fillStyle = S.mortar; x.fillRect(0, 0, w, h);
    const rh = h / S.rows;
    for (let r = 0; r < S.rows; r++) {
      const n = style === "concrete" ? 1 : 2, bw = w / n, off = r % 2 ? bw / 2 : 0;
      for (let c = -1; c <= n; c++) {
        const bx = c * bw + off + 3, by = r * rh + 3;
        x.fillStyle = Math.random() < 0.5 ? S.base : S.alt; x.fillRect(bx, by, bw - 6, rh - 6);
        if (S.glaze) { x.fillStyle = "rgba(255,255,255,.18)"; x.fillRect(bx + 4, by + 3, bw - 14, 4); }
      }
    }
    speckle(x, w, h, 900, ["#000", "#fff"], style === "concrete" ? 0.3 : 0.15);
    if (style === "concrete") { x.fillStyle = "rgba(0,0,0,.35)"; for (let i = 0; i < 14; i++) { x.beginPath(); x.arc(rnd(0, w), rnd(0, h), rnd(1, 3), 0, 7); x.fill(); } }
  }));
}
function stoneTex(word, cracked) {
  const key = "s" + word + (cracked ? "x" : "");
  if (TEX[key]) return TEX[key];
  return (TEX[key] = canvasTex(512, 256, (x, w, h) => {
    x.fillStyle = "#b7ac95"; x.fillRect(0, 0, w, h);
    speckle(x, w, h, 5000, ["#5c5446", "#fff8e8"], 0.25);
    x.strokeStyle = "rgba(60,50,35,.5)"; x.lineWidth = 3; x.strokeRect(10, 10, w - 20, h - 20);
    let size = 64; x.font = `700 ${size}px "Cormorant Garamond", Georgia, serif`;
    while (x.measureText(word).width > w - 60 && size > 26) { size -= 4; x.font = `700 ${size}px "Cormorant Garamond", Georgia, serif`; }
    x.textAlign = "center"; x.textBaseline = "middle";
    x.fillStyle = "rgba(255,250,235,.55)"; x.fillText(word, w / 2 + 2, h / 2 + 3);   // lumière dans la gravure
    x.fillStyle = "rgba(48,38,24,.85)"; x.fillText(word, w / 2, h / 2);
    if (cracked) {
      x.strokeStyle = "rgba(30,24,16,.9)"; x.lineWidth = 3;
      for (let b = 0; b < 4; b++) { x.beginPath(); let px = w / 2 + rnd(-60, 60), py = h / 2 + rnd(-30, 30); x.moveTo(px, py); for (let k = 0; k < 9; k++) { px += rnd(-40, 40); py += rnd(-25, 25); x.lineTo(px, py); } x.stroke(); }
    }
  }));
}
function crateTex() {
  return TEX.crate || (TEX.crate = canvasTex(256, 256, (x, w, h) => {
    for (let i = 0; i < 4; i++) { x.fillStyle = ["#a27b4a", "#94703f", "#ab8452", "#8f6a3a"][i]; x.fillRect(0, i * h / 4, w, h / 4 - 3); }
    x.fillStyle = "#5a4226"; for (let i = 1; i < 4; i++) x.fillRect(0, i * h / 4 - 3, w, 3);
    speckle(x, w, h, 1500, ["#3d2b15", "#d8b88a"], 0.2);
    x.strokeStyle = "#6b4f2b"; x.lineWidth = 14; x.strokeRect(7, 7, w - 14, h - 14);
    x.save(); x.translate(w / 2, h / 2); x.rotate(-0.06);
    x.fillStyle = "rgba(142,27,34,.85)"; x.font = "700 40px Inter, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("FRAGILE", 0, -18);
    x.font = "600 22px Inter, sans-serif"; x.fillText("M.R.H. · RÉSERVE", 0, 24); x.restore();
  }));
}
function signTex(lines, bg, fg) {
  return canvasTex(512, 768, (x, w, h) => {
    x.fillStyle = bg; x.fillRect(0, 0, w, h);
    speckle(x, w, h, 3000, ["#000", "#fff"], 0.05);
    x.strokeStyle = fg; x.globalAlpha = 0.5; x.lineWidth = 2; x.strokeRect(24, 24, w - 48, h - 48); x.globalAlpha = 1;
    x.fillStyle = fg; x.textAlign = "left";
    x.font = "600 22px Inter, sans-serif"; x.fillText(lines[0].toUpperCase(), 52, 92);
    x.font = "700 150px 'Cormorant Garamond', Georgia, serif"; x.fillText(lines[1], 44, 300);
    x.font = "italic 500 50px 'Cormorant Garamond', Georgia, serif";
    const words = lines[2].split(" "); let line = "", y = 400;
    words.forEach(wd => { if (x.measureText(line + wd).width > w - 100) { x.fillText(line, 52, y); y += 58; line = ""; } line += wd + " "; }); x.fillText(line, 52, y);
    x.font = "500 20px Inter, sans-serif"; x.globalAlpha = 0.7; x.fillText("MUSÉE DES RÉUSSITES DE L'HUMANITÉ", 52, h - 60);
  });
}
function coinTex(id) {
  return TEX["c" + id] || (TEX["c" + id] = canvasTex(256, 256, (x, w, h) => {
    const bad = id === "invert";
    const g = x.createRadialGradient(w * 0.4, h * 0.35, 10, w / 2, h / 2, w / 2);
    g.addColorStop(0, bad ? "#e7a0a0" : "#f6dc95"); g.addColorStop(1, bad ? "#7d2026" : "#9a7428");
    x.fillStyle = g; x.beginPath(); x.arc(w / 2, h / 2, w / 2, 0, 7); x.fill();
    x.strokeStyle = "rgba(60,40,10,.6)"; x.lineWidth = 6; x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 18, 0, 7); x.stroke();
    x.strokeStyle = x.fillStyle = bad ? "#3d0b0e" : "#3b2a0b"; x.lineWidth = 12; x.lineCap = "round"; x.lineJoin = "round";
    const c = w / 2;
    if (id === "multi") [[-36, 18], [36, 18], [0, -34]].forEach(([dx, dy]) => { x.beginPath(); x.arc(c + dx, c + dy, 22, 0, 7); x.fill(); });
    if (id === "wide") { x.beginPath(); x.moveTo(c - 70, c); x.lineTo(c + 70, c); x.moveTo(c - 45, c - 25); x.lineTo(c - 70, c); x.lineTo(c - 45, c + 25); x.moveTo(c + 45, c - 25); x.lineTo(c + 70, c); x.lineTo(c + 45, c + 25); x.stroke(); }
    if (id === "slow") { x.beginPath(); x.moveTo(c - 40, c - 60); x.lineTo(c + 40, c - 60); x.lineTo(c - 40, c + 60); x.lineTo(c + 40, c + 60); x.closePath(); x.stroke(); }
    if (id === "magnet") { x.lineWidth = 22; x.beginPath(); x.arc(c, c - 6, 40, Math.PI, 0, true); x.moveTo(c - 40, c - 6); x.lineTo(c - 40, c - 50); x.moveTo(c + 40, c - 6); x.lineTo(c + 40, c - 50); x.stroke(); }
    if (id === "life") { x.fillRect(c - 62, c - 32, 124, 64); x.fillStyle = bad ? "#e7a0a0" : "#f2d68c"; x.beginPath(); x.arc(c - 62, c, 14, 0, 7); x.arc(c + 62, c, 14, 0, 7); x.fill(); }
    if (id === "invert") { x.beginPath(); for (let a = 0; a < 12; a += 0.2) { const r = 6 + a * 5; x.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r); } x.stroke(); }
  }));
}

// tableau d'époque accroché au mur : un motif propre à l'invention + un cartel (année, titre)
function picTex(year, caption, kind, accent, k) {
  return canvasTex(512, 680, (x, w, h) => {
    const ac = "#" + new THREE.Color(accent).getHexString();
    const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#151217"); g.addColorStop(1, "#0b0a0d"); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.save(); x.beginPath(); x.rect(30, 30, w - 60, 440); x.clip();
    x.fillStyle = ac; x.globalAlpha = 0.14; x.fillRect(30, 30, w - 60, 440); x.globalAlpha = 1;
    x.strokeStyle = ac; x.fillStyle = ac; x.lineWidth = 6; x.lineCap = "round";
    const cx = w / 2, cy = 250, R = (n, a) => Math.sin(k * 12.9 + n * 7.1) * a;
    if (kind === "phone") { for (let i = 0; i < 5; i++) { x.globalAlpha = 0.2 + i * 0.15; x.beginPath(); x.arc(cx + R(1, 40), cy + 120, 60 + i * 46, -2.4, -0.74); x.stroke(); } x.globalAlpha = 1; x.beginPath(); x.roundRect(cx - 50, cy - 100, 100, 190, 16); x.stroke(); for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) x.fillRect(cx - 34 + c * 26, cy - 80 + r * 30, 16, 16); }
    if (kind === "dna") { for (let s of [0, Math.PI]) { x.beginPath(); for (let y = 40; y < 470; y += 4) x.lineTo(cx + Math.sin(y / 38 + s + k) * 110, y); x.stroke(); } x.lineWidth = 3; for (let y = 50; y < 470; y += 22) { x.globalAlpha = 0.5; x.beginPath(); x.moveTo(cx + Math.sin(y / 38 + k) * 110, y); x.lineTo(cx + Math.sin(y / 38 + Math.PI + k) * 110, y); x.stroke(); } x.globalAlpha = 1; }
    if (kind === "rocket") { for (let i = 0; i < 60; i++) { x.globalAlpha = Math.random(); x.fillRect(Math.random() * w, Math.random() * 470, 2, 2); } x.globalAlpha = 1; x.setLineDash([10, 14]); x.beginPath(); x.moveTo(80, 440); x.quadraticCurveTo(cx + R(2, 60), 20, w - 90, 420); x.stroke(); x.setLineDash([]); x.fillRect(cx - 14, 300, 28, 130); x.beginPath(); x.moveTo(cx - 14, 300); x.lineTo(cx, 260); x.lineTo(cx + 14, 300); x.fill(); x.fillRect(cx - 70, 440, 140, 6); }
    if (kind === "vial") { for (let i = 0; i < 6; i++) { x.globalAlpha = 1 - i * 0.15; x.beginPath(); x.arc(cx, cy, 40 + i * 34, 0, 7); x.stroke(); } x.globalAlpha = 1; for (let a = 0; a < 6.28; a += 0.52) { x.beginPath(); x.arc(cx + Math.cos(a) * 30, cy + Math.sin(a) * 30, 8, 0, 7); x.fill(); } }
    if (kind === "ai") { const P = []; for (let i = 0; i < 16; i++) P.push([60 + ((i * 97 + k * 31) % 390), 60 + ((i * 61 + k * 53) % 390)]); x.lineWidth = 2; x.globalAlpha = 0.5; P.forEach((p, i) => P.slice(i + 1).forEach(q => { if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 150) { x.beginPath(); x.moveTo(...p); x.lineTo(...q); x.stroke(); } })); x.globalAlpha = 1; P.forEach(p => { x.beginPath(); x.arc(p[0], p[1], 7, 0, 7); x.fill(); }); }
    if (kind === "crystal") { x.globalAlpha = 0.6; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(cx + R(i, 160), 60 + i * 40); x.lineTo(cx + R(i + 3, 140), 120 + i * 36); x.lineTo(cx + R(i + 5, 150), 90 + i * 40); x.closePath(); x.stroke(); } x.globalAlpha = 1; }
    x.restore();
    x.strokeStyle = "#c9a457"; x.lineWidth = 3; x.strokeRect(30, 30, w - 60, 440);
    x.fillStyle = "#efe6d2"; x.fillRect(30, 500, w - 60, 150);
    x.fillStyle = "#8e1b22"; x.font = "700 64px 'Cormorant Garamond', Georgia, serif"; x.fillText(year, 52, 568);
    x.fillStyle = "#1d1812"; x.font = "italic 500 34px 'Cormorant Garamond', Georgia, serif";
    let line = "", y = 616; caption.split(" ").forEach(wd => { if (x.measureText(line + wd).width > w - 110) { x.fillText(line, 52, y); y += 34; line = ""; } line += wd + " "; }); x.fillText(line, 52, y);
  });
}
// un cadre du tunnel du temps : une année gravée sur papier ancien
function yearTex(y) {
  return TEX["y" + y] || (TEX["y" + y] = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = "#1a1612"; x.fillRect(0, 0, w, h); speckle(x, w, h, 800, ["#000", "#d9b76c"], 0.12);
    x.fillStyle = "#efe6d2"; x.textAlign = "center"; x.font = "700 86px 'Cormorant Garamond', Georgia, serif"; x.fillText(y, w / 2, h / 2 + 26);
    x.strokeStyle = "rgba(217,183,108,.6)"; x.lineWidth = 2; x.strokeRect(14, 14, w - 28, h - 28);
  }));
}
// bulle de dialogue (le téléphone reçoit des messages, l'IA répond…) : texture qu'on peut réécrire
function bubble(text, w = 512, h = 150) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const draw = s => {
    const x = c.getContext("2d"); x.clearRect(0, 0, w, h);
    x.fillStyle = "#efe6d2"; x.beginPath(); x.roundRect(6, 6, w - 12, h - 40, 26); x.fill();
    x.beginPath(); x.moveTo(60, h - 36); x.lineTo(50, h - 6); x.lineTo(100, h - 36); x.fill();
    x.fillStyle = "#1d1812"; x.font = "600 40px 'Cormorant Garamond', Georgia, serif"; x.textBaseline = "middle"; x.fillText(s, 30, (h - 34) / 2 + 4, w - 60);
    t.needsUpdate = true;
  };
  draw(text);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, opacity: 0 }));
  sp.scale.set(w / h * 0.22, 0.22, 1); sp.userData.noMem = true; sp.userData.draw = draw;
  return sp;
}

/* =====================================================================
 * Moteur 3D
 * ===================================================================== */
const host = $("#g-3d");
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
let quality = Math.min(devicePixelRatio, 1.25); renderer.setPixelRatio(quality);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.2;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
host.appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050506);
scene.fog = new THREE.Fog(0x050506, 32, 64);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.18;
const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 120);
const CAM = { play: { pos: new THREE.Vector3(0, 16.5, 12.6), look: new THREE.Vector3(0, 0, -0.6) } };
const camGoal = { pos: new THREE.Vector3(0, 9, 30), look: new THREE.Vector3(0, 1, -6) }, camLook = camGoal.look.clone();
camera.position.copy(camGoal.pos);
let shake = 0, fovKick = 0;

/* ---------- post-traitement : la mémoire a des couleurs, l'Oubli est gris ---------- */
const composer = new EffectComposer(renderer);
const renderPass = new RenderPass(scene, camera); composer.addPass(renderPass);
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.38, 0.5, 0.86); composer.addPass(bloom);
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, desat: { value: 0.3 }, danger: { value: 0 }, glitch: { value: 0 }, time: { value: 0 }, flash: { value: 0 } },
  vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: `uniform sampler2D tDiffuse; uniform float desat, danger, glitch, time, flash; varying vec2 vUv;
    float h(float n){ return fract(sin(n) * 43758.5453); }
    void main(){
      vec2 uv = vUv;
      float band = step(0.82, h(floor(uv.y * 38.0) + floor(time * 24.0)));
      float off = glitch * band * (h(floor(time * 24.0) + floor(uv.y * 38.0) * 3.1) - 0.5) * 0.08;
      vec4 c = texture2D(tDiffuse, uv + vec2(off, 0.0));
      if (glitch > 0.0) { c.r = texture2D(tDiffuse, uv + vec2(off + glitch * 0.007, 0.0)).r; c.b = texture2D(tDiffuse, uv + vec2(off - glitch * 0.007, 0.0)).b; }
      float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
      c.rgb = mix(c.rgb, vec3(l) * vec3(1.0, 0.97, 0.92), desat);
      vec2 d = uv - 0.5; float v = dot(d, d);
      c.rgb *= 1.0 - v * 0.5;
      float pulse = 0.55 + 0.45 * sin(time * 7.0);
      c.rgb = mix(c.rgb, vec3(0.55, 0.02, 0.04), 0.6 * danger * smoothstep(0.12, 0.34, v) * pulse);
      c.rgb += flash;
      gl_FragColor = c;
    }`
});
composer.addPass(grade); composer.addPass(new OutputPass());
const look = { desat: 0.3, danger: 0, glitch: 0, flash: 0 };   // valeurs visées, lissées à chaque image

const hemi = new THREE.HemisphereLight(0xfff0dc, 0x2a2622, 0.55); scene.add(hemi);
// lumière zénithale qui donne les ombres portées des murs
const top = new THREE.SpotLight(0xffe2b8, 55, 40, 0.62, 0.75, 1.3);
top.position.set(0, 18, 0); top.target.position.set(0, 0, -2); top.castShadow = true;
top.shadow.mapSize.set(1024, 1024); top.shadow.bias = -0.0004; top.shadow.radius = 4;
scene.add(top, top.target);

// le sol : marbre du musée
const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 60), new THREE.MeshStandardMaterial({ map: marbleTex("#8f887c", "#3d372f"), roughness: 0.2, metalness: 0.05 }));
floor.rotation.x = -Math.PI / 2; floor.position.z = -4; floor.receiveShadow = true; scene.add(floor);
// tapis rouge sous le cordon
const carpet = new THREE.Mesh(new THREE.PlaneGeometry(17, 5), new THREE.MeshStandardMaterial({ color: 0x5c1418, roughness: 0.95 }));
carpet.rotation.x = -Math.PI / 2; carpet.position.set(0, 0.01, 9.2); carpet.receiveShadow = true; scene.add(carpet);

/* ---------- l'aire de jeu ---------- */
const FX = 7.7, FAR = -10.6, ROPEZ = 7.4, BR = 0.3;   // limites du terrain
const brass = new THREE.MeshStandardMaterial({ color: 0xc9a457, metalness: 1, roughness: 0.28 });
// rampes de laiton qui bordent le terrain (la balle rebondit dessus)
function rail(x1, z1, x2, z2) {
  const len = Math.hypot(x2 - x1, z2 - z1), g = new THREE.Group();
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, len, 12), brass); bar.rotation.z = Math.PI / 2; bar.position.y = 0.55;
  g.add(bar);
  for (let k = 0; k <= Math.round(len / 2.2); k++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.55, 10), brass); p.position.set(-len / 2 + k * len / Math.round(len / 2.2), 0.27, 0); p.castShadow = true; g.add(p); }
  g.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2); g.rotation.y = -Math.atan2(z2 - z1, x2 - x1); bar.castShadow = true;
  scene.add(g); return g;
}
rail(-FX - 0.3, FAR - 0.3, FX + 0.3, FAR - 0.3); rail(-FX - 0.3, FAR - 0.3, -FX - 0.3, 8.4); rail(FX + 0.3, FAR - 0.3, FX + 0.3, 8.4);

/* ---------- le décor de la salle (change à chaque époque) ---------- */
let roomG = null;
const wallMat = new THREE.MeshStandardMaterial({ color: 0x1c2330, roughness: 0.9 });
const wainMat = new THREE.MeshStandardMaterial({ color: 0x14181f, roughness: 0.7 });
function buildDecor(R) {
  if (roomG) { scene.remove(roomG); roomG.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
  roomG = new THREE.Group(); scene.add(roomG);
  wallMat.color.set(R.wall); wainMat.color.set(new THREE.Color(R.wall).multiplyScalar(0.6));
  // murs latéraux + mur du fond
  [-12, 12].forEach(x => {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(40, 9), wallMat); w.position.set(x, 4.5, -4); w.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; w.receiveShadow = true; roomG.add(w);
    const wa = new THREE.Mesh(new THREE.BoxGeometry(40, 1.4, 0.1), wainMat); wa.position.set(x + (x < 0 ? 0.05 : -0.05), 0.7, -4); wa.rotation.y = Math.PI / 2; roomG.add(wa);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(40, 0.06, 0.16), brass); cap.position.set(x + (x < 0 ? 0.08 : -0.08), 1.42, -4); cap.rotation.y = Math.PI / 2; roomG.add(cap);
  });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(24, 9), wallMat); back.position.set(0, 4.5, -16); back.receiveShadow = true; roomG.add(back);
  // affiche de la salle (au fond, à gauche) et tableaux de l'époque le long des murs
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.6), new THREE.MeshStandardMaterial({ map: signTex([R.salle + " · " + R.span, String(R.year), R.name], "#" + new THREE.Color(R.wall).offsetHSL(0, 0, 0.08).getHexString(), "#efe6d2"), roughness: 0.8 }));
  sign.position.set(-11.9, 3.4, -12.5); sign.rotation.y = Math.PI / 2; roomG.add(sign);
  const frameM = new THREE.MeshStandardMaterial({ color: 0xb8913f, metalness: 0.9, roughness: 0.35 });
  R.pics.forEach(([y, cap], k) => {
    const side = k % 2 ? 1 : -1, z = k < 2 ? -6.5 : -0.5;
    const g = new THREE.Group();
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 3.05), new THREE.MeshStandardMaterial({ map: picTex(y, cap, R.obj, R.accent, k), roughness: 0.6, emissive: 0xffffff, emissiveIntensity: 0.06 }));
    pic.material.emissiveMap = pic.material.map; g.add(pic);
    [[0, 1.6, 2.6, 0.16], [0, -1.6, 2.6, 0.16], [-1.22, 0, 0.16, 3.36], [1.22, 0, 0.16, 3.36]].forEach(([fx, fy, fw, fh]) => { const f = new THREE.Mesh(new THREE.BoxGeometry(fw, fh, 0.1), frameM); f.position.set(fx, fy, 0.03); g.add(f); });
    const lamp = new THREE.SpotLight(R.light, 10, 6, 0.5, 0.6, 1.4); lamp.position.set(0, 2.6, 1.2); lamp.target = pic; g.add(lamp);
    g.position.set(side * 11.92, 3.2, z); g.rotation.y = -side * Math.PI / 2; roomG.add(g);
  });
  // bannières de l'époque, qui ondulent (au-dessus des murs latéraux)
  const banners = [];
  [-1, 1].forEach(side => {
    const geo = new THREE.PlaneGeometry(1.5, 5, 6, 18);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: R.accent, roughness: 0.9, side: THREE.DoubleSide }));
    m.position.set(side * 10.6, 5.6, -10); m.rotation.y = -side * Math.PI / 2 * 0.3; m.castShadow = true; roomG.add(m);
    banners.push({ m, base: geo.attributes.position.array.slice() });
  });
  // appliques murales
  [[-11.8, 2.5], [11.8, 2.5], [-11.8, -9.5], [11.8, -9.5]].forEach(([x, z]) => {
    const l = new THREE.PointLight(R.light, 6, 9, 1.6); l.position.set(x + (x < 0 ? 0.5 : -0.5), 3.2, z); roomG.add(l);
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 10), new THREE.MeshBasicMaterial({ color: R.light })); s.position.copy(l.position); roomG.add(s);
  });
  // particules d'ambiance : chaque époque a son « air »
  const N = 260, pos = new Float32Array(N * 3), P = [];
  for (let i = 0; i < N; i++) { const p = { x: rnd(-11, 11), y: rnd(0, 8), z: rnd(-15, 9), a: rnd(0, 7), s: rnd(0.4, 1.2) }; P.push(p); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(pg, new THREE.PointsMaterial({ map: dustTex, color: R.accent, size: R.amb === "pixels" || R.amb === "code" ? 0.16 : 0.12, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending }));
  roomG.add(pts);
  // les visiteurs fantômes de 2046 : ils flânent, regardent les tableaux, applaudissent vos exploits
  const ghostM = new THREE.MeshStandardMaterial({ color: 0xcfe8ff, emissive: 0x4a7fa6, emissiveIntensity: 0.55, transparent: true, opacity: 0.42, depthWrite: false, roughness: 0.5 });
  const visitors = [];
  for (let k = 0; k < 6; k++) {
    const side = k % 2 ? 1 : -1, kid = k === 4, sc = kid ? 0.62 : rnd(0.9, 1.08);
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.85, 6, 12), ghostM); body.position.y = 0.75; g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 12), ghostM); head.position.y = 1.5; g.add(head);
    if (k === 1 || k === 2) { const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.14, 16), ghostM); hat.position.y = 1.7; g.add(hat); }
    const arms = [-1, 1].map(s2 => { const a = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.45, 4, 8), ghostM); a.position.set(s2 * 0.32, 1.05, 0); g.add(a); return a; });
    g.scale.setScalar(sc); g.position.set(side * rnd(9.4, 10.8), 0, rnd(-13, 6)); roomG.add(g);
    visitors.push({ g, arms, head, side, dir: Math.random() < 0.5 ? 1 : -1, speed: rnd(0.45, 0.85) * (kid ? 1.4 : 1), wait: 0, vy: 0, y: 0, phase: rnd(0, 7) });
  }
  const flash = new THREE.PointLight(0xffffff, 0, 8, 1.5); roomG.add(flash);
  // caméras de surveillance qui suivent la lanterne
  const cams = [-1, 1].map(side => {
    const g = new THREE.Group(); g.position.set(side * 11.75, 4.6, 2.5); roomG.add(g);
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.5), wainMat); br.position.x = -side * 0.0; g.add(br);
    const head = new THREE.Group(); head.position.x = -side * 0.35; g.add(head);
    const bodyC = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 0.6), new THREE.MeshStandardMaterial({ color: 0xe6e3dc, roughness: 0.4 })); bodyC.position.z = 0.15; head.add(bodyC);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.08, 16), new THREE.MeshStandardMaterial({ color: 0x111, metalness: 0.6, roughness: 0.2 })); lens.rotation.x = Math.PI / 2; lens.position.z = 0.48; head.add(lens);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff2a2a })); led.position.set(0.09, 0.08, 0.46); head.add(led);
    return { head, led };
  });
  roomG.userData = { banners, amb: { pts, P, kind: R.amb }, visitors, flash, cams };
}
function cheer() { if (!roomG || !roomG.userData.visitors) return; roomG.userData.visitors.forEach((v, k) => { setTimeout(() => { if (v.y === 0) v.vy = rnd(3.2, 4.4); v.cheer = 1.6; }, k * 70); }); }
function cameraFlash() { if (!roomG || !roomG.userData.flash) return; const vs = roomG.userData.visitors, v = vs[Math.floor(Math.random() * vs.length)]; roomG.userData.flash.position.set(v.g.position.x, 1.6, v.g.position.z); roomG.userData.flash.intensity = 60; v.cheer = 0.6; }
function animateDecor(dt) {
  if (!roomG || !roomG.userData.amb) return;
  const { banners, amb } = roomG.userData, arr = amb.pts.geometry.attributes.position.array;
  amb.P.forEach((p, i) => {
    switch (amb.kind) {
      case "pixels": p.y += dt * 0.35 * p.s; break;
      case "helix": p.a += dt * 0.6 * p.s; p.y += dt * 0.25; p.x += Math.cos(p.a) * dt * 0.6; p.z += Math.sin(p.a) * dt * 0.6; break;
      case "stars": p.y -= dt * 0.5 * p.s; p.x += Math.sin(tAll + i) * dt * 0.1; break;
      case "pollen": p.a += dt; p.y += Math.sin(p.a) * dt * 0.3; p.x += Math.cos(p.a * 0.7) * dt * 0.25; break;
      case "code": p.y += dt * 1.6 * p.s; break;
      case "shards": p.a += dt * 0.3 * p.s; p.x = Math.cos(p.a + i) * (4 + (i % 9)); p.z = -6 + Math.sin(p.a + i) * (4 + (i % 9)); p.y += Math.sin(tAll + i) * dt * 0.2; break;
    }
    if (p.y > 8) p.y = 0; if (p.y < 0) p.y = 8;
    arr[i * 3] = p.x; arr[i * 3 + 1] = p.y; arr[i * 3 + 2] = p.z;
  });
  amb.pts.geometry.attributes.position.needsUpdate = true;
  const { visitors, flash, cams } = roomG.userData;
  if (flash) flash.intensity *= Math.pow(0.002, dt);
  if (visitors) visitors.forEach(v => {
    const pics = [-6.5, -0.5];
    if (v.wait > 0) { v.wait -= dt; v.g.rotation.y += ((v.side < 0 ? -Math.PI / 2 : Math.PI / 2) - v.g.rotation.y) * Math.min(1, dt * 3); }
    else {
      v.g.position.z += v.dir * v.speed * dt; v.g.rotation.y += ((v.dir > 0 ? 0 : Math.PI) - v.g.rotation.y) * Math.min(1, dt * 4);
      if (v.g.position.z > 7 || v.g.position.z < -14) v.dir *= -1;
      if (pics.some(z => Math.abs(v.g.position.z - z) < 0.05) && Math.random() < 0.5) v.wait = rnd(2, 5);
    }
    v.vy -= 14 * dt; v.y = Math.max(0, v.y + v.vy * dt); if (v.y === 0) v.vy = 0;
    const walk = v.wait > 0 ? 0 : Math.sin(tAll * 7 + v.phase);
    v.g.position.y = v.y + Math.abs(walk) * 0.05;
    v.cheer = Math.max(0, (v.cheer || 0) - dt);
    v.arms.forEach((a, i) => { a.rotation.x = v.cheer > 0 ? 0 : walk * 0.5 * (i ? 1 : -1); a.rotation.z = v.cheer > 0 ? (i ? -1 : 1) * (2.6 + Math.sin(tAll * 18) * 0.3) : 0; a.position.y = v.cheer > 0 ? 1.35 : 1.05; });
  });
  if (cams && G) {
    const b = G.balls && (G.balls.find(x => !x.stuck) || G.balls[0]), tp = b ? new THREE.Vector3(b.x, 0.3, b.z) : new THREE.Vector3(0, 0, 0);
    cams.forEach(c => { const wp = new THREE.Vector3(); c.head.getWorldPosition(wp); const yaw = Math.atan2(tp.x - wp.x, tp.z - wp.z), pitch = -Math.atan2(wp.y - tp.y, Math.hypot(tp.x - wp.x, tp.z - wp.z)); c.head.rotation.y += (yaw - c.head.rotation.y) * Math.min(1, dt * 3); c.head.rotation.x += (-pitch - c.head.rotation.x) * Math.min(1, dt * 3); c.led.visible = Math.sin(tAll * 4) > 0; });
  }
  banners.forEach((b, k) => {
    const pa = b.m.geometry.attributes.position, a = pa.array;
    for (let i = 0; i < pa.count; i++) { const y = b.base[i * 3 + 1]; a[i * 3 + 2] = Math.sin(tAll * 1.6 + y * 1.1 + k) * 0.12 * (2.5 - y) * 0.4; }
    pa.needsUpdate = true;
  });
}

/* =====================================================================
 * Les inventions murées. Chacune a :
 *  · un modèle détaillé (matériaux réels : verre, chrome, céramique…)
 *  · alive(t) : son « réveil » quand la salle est rouverte (le téléphone sonne, la fusée atterrit…)
 * ===================================================================== */
function buildObject(kind, R) {
  const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner);
  let update = null, alive = null;
  const M = o => new THREE.MeshStandardMaterial(o);
  const add = (geo, m, x = 0, y = 0, z = 0, p = inner) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.castShadow = true; p.add(me); return me; };
  const fx = (m) => { m.userData.noMem = true; return m; };   // effets (flammes, ondes) : pas concernés par l'effacement
  if (kind === "phone") {
    add(new RoundedBoxGeometry(0.37, 0.71, 0.034, 4, 0.05), M({ color: 0xaeb3bb, metalness: 1, roughness: 0.18 }), 0, 0, -0.008);
    add(new RoundedBoxGeometry(0.36, 0.7, 0.04, 4, 0.048), M({ color: 0x0c0d10, metalness: 0.4, roughness: 0.12 }));
    const scr = canvasTex(256, 384, (x, w, h) => {
      const gr = x.createLinearGradient(0, 0, w, h); gr.addColorStop(0, "#0d2c6b"); gr.addColorStop(0.55, "#145d7a"); gr.addColorStop(1, "#071a33"); x.fillStyle = gr; x.fillRect(0, 0, w, h);
      x.fillStyle = "rgba(255,255,255,.08)"; x.beginPath(); x.ellipse(w * 0.2, h * 0.9, w, h * 0.3, -0.5, 0, 7); x.fill();
      x.fillStyle = "#fff"; x.font = "600 14px Inter, sans-serif"; x.fillText("MRH", 12, 18); x.textAlign = "right"; x.fillText("12:07", w - 12, 18); x.textAlign = "left";
      const cols = ["#5ac85a", "#3e8ef7", "#f5a623", "#e5484d", "#9b6bff", "#20b8c8", "#f2f2f2", "#ffcc33", "#ff6f91", "#4cd964", "#8e8e93", "#ff9500", "#5856d6", "#34aadc", "#ff2d55", "#c7a26b"];
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const gx = 20 + c * 58, gy = 40 + r * 64, cl = cols[r * 4 + c]; const gg = x.createLinearGradient(0, gy, 0, gy + 40); gg.addColorStop(0, cl); gg.addColorStop(1, "rgba(0,0,0,.25)"); x.fillStyle = cl; x.beginPath(); x.roundRect(gx, gy, 40, 40, 10); x.fill(); x.fillStyle = gg; x.fill(); x.fillStyle = "rgba(255,255,255,.35)"; x.fillRect(gx + 6, gy + 5, 28, 3); }
      x.fillStyle = "rgba(255,255,255,.18)"; x.fillRect(0, h - 70, w, 70);
      for (let c = 0; c < 4; c++) { x.fillStyle = cols[c * 3]; x.beginPath(); x.roundRect(20 + c * 58, h - 56, 40, 40, 10); x.fill(); }
    });
    const screen = add(new THREE.PlaneGeometry(0.31, 0.5), M({ map: scr, emissive: 0xffffff, emissiveMap: scr, emissiveIntensity: 0.15, roughness: 0.08 }), 0, 0.01, 0.021);
    const home = add(new THREE.CylinderGeometry(0.03, 0.03, 0.006, 32), M({ color: 0x111215, roughness: 0.3 }), 0, -0.3, 0.021); home.rotation.x = Math.PI / 2;
    add(new THREE.TorusGeometry(0.03, 0.003, 8, 32), M({ color: 0x5b5f66, metalness: 1, roughness: 0.3 }), 0, -0.3, 0.023);
    add(new THREE.BoxGeometry(0.07, 0.008, 0.004), M({ color: 0x2a2c31 }), 0, 0.3, 0.021);
    const msgs = ((R && R.msgs) || ["Tu es où ?", "Je t'appelle !", "Photo reçue"]).map((t, i) => { const b = bubble(t); b.position.set(i % 2 ? -0.32 : 0.32, 0.1 + i * 0.14, 0.05); inner.add(b); return b; });
    alive = t => {
      screen.material.emissiveIntensity = Math.min(1.4, 0.15 + t * 1.2);
      inner.position.x = t > 0.6 && t < 2.2 ? Math.sin(t * 95) * 0.008 : 0;   // il vibre : quelqu'un appelle
      msgs.forEach((b, i) => { const k = clamp((t - 0.8 - i * 0.55) * 2.5, 0, 1); b.material.opacity = k; b.position.y = 0.1 + i * 0.14 + k * 0.08; });
    };
  } else if (kind === "dna") {
    const cols = [0xe8c547, 0x55d69a, 0x4aa3df, 0xe5677a];
    class H extends THREE.Curve { constructor(p) { super(); this.p = p; } getPoint(u, o = new THREE.Vector3()) { const a = u * Math.PI * 4 + this.p; return o.set(Math.cos(a) * 0.14, -0.34 + u * 0.68, Math.sin(a) * 0.14); } }
    const helix = new THREE.Group(); inner.add(helix);
    add(new THREE.TubeGeometry(new H(0), 160, 0.022, 10), M({ color: 0x9fe6c4, roughness: 0.25, metalness: 0.1 }), 0, 0, 0, helix);
    add(new THREE.TubeGeometry(new H(Math.PI), 160, 0.022, 10), M({ color: 0x5fb6a0, roughness: 0.25, metalness: 0.1 }), 0, 0, 0, helix);
    const rungs = [];
    for (let k = 0; k < 16; k++) {
      const u = (k + 0.5) / 16, a = u * Math.PI * 4;
      const rg = new THREE.Group(); rg.position.y = -0.34 + u * 0.68; rg.rotation.y = -a; helix.add(rg);
      const c1 = cols[k % 4], c2 = cols[(k + 2) % 4];
      const l = add(new THREE.CylinderGeometry(0.011, 0.011, 0.13, 8), M({ color: c1, roughness: 0.4 }), 0.065, 0, 0, rg); l.rotation.z = Math.PI / 2;
      const r = add(new THREE.CylinderGeometry(0.011, 0.011, 0.13, 8), M({ color: c2, roughness: 0.4 }), -0.065, 0, 0, rg); r.rotation.z = Math.PI / 2;
      add(new THREE.SphereGeometry(0.02, 12, 8), M({ color: 0xdff7ea }), 0.14, 0, 0, rg); add(new THREE.SphereGeometry(0.02, 12, 8), M({ color: 0xdff7ea }), -0.14, 0, 0, rg);
      rungs.push({ l, r });
    }
    // les ciseaux moléculaires
    const sc = new THREE.Group(); inner.add(sc); sc.position.set(0.45, 0.02, 0.1);
    const steel = M({ color: 0xd6dbe0, metalness: 1, roughness: 0.2 });
    const blades = [1, -1].map(s => { const b = new THREE.Group(); sc.add(b); const bl = add(new THREE.BoxGeometry(0.22, 0.022, 0.008), steel, -0.11, 0, 0, b); bl.scale.set(1, 1, 1); add(new THREE.TorusGeometry(0.035, 0.009, 8, 24), M({ color: 0x55d69a, roughness: 0.4 }), 0.06, s * 0.035, 0, b); b.rotation.z = s * 0.35; return { b, s }; });
    add(new THREE.CylinderGeometry(0.012, 0.012, 0.03, 12), steel, 0, 0, 0, sc).rotation.x = Math.PI / 2;
    update = t => { helix.rotation.y = t * 0.6; };
    alive = t => {
      helix.rotation.y = t * 0.6 + Math.min(t, 1.2) * 2;
      sc.position.x = 0.45 - clamp(t / 1.1, 0, 1) * 0.3;
      const snip = t > 1.1 && t < 1.5 ? Math.abs(Math.sin((t - 1.1) * Math.PI * 5)) : t >= 1.5 ? 0.1 : 1;
      blades.forEach(({ b, s }) => { b.rotation.z = s * 0.35 * snip; });
      if (t > 1.3) rungs.slice(6, 9).forEach(({ l, r }) => { l.material.color.set(0xffd76a); r.material.color.set(0xffd76a); l.material.emissive = r.material.emissive = new THREE.Color(0x6a4a00); });
    };
  } else if (kind === "gpu") {
    // carte graphique de jeu vidéo : circuit, carénage, deux ventilateurs, connecteur doré
    const shroud = M({ color: 0x1c1e24, metalness: 0.6, roughness: 0.35 });
    add(new THREE.BoxGeometry(0.72, 0.03, 0.3), M({ color: 0x0f3a24, roughness: 0.6 }), 0, -0.04, 0);
    add(new RoundedBoxGeometry(0.7, 0.07, 0.28, 3, 0.02), shroud, 0, 0.015, 0);
    add(new THREE.BoxGeometry(0.62, 0.012, 0.012), M({ color: 0x55d69a, emissive: 0x55d69a, emissiveIntensity: 0.3 }), 0, 0.052, 0.13);
    for (let k = 0; k < 14; k++) add(new THREE.BoxGeometry(0.018, 0.012, 0.03), M({ color: 0xc9a457, metalness: 1, roughness: 0.3 }), -0.2 + k * 0.022, -0.06, 0.155);
    add(new THREE.BoxGeometry(0.03, 0.12, 0.3), M({ color: 0xaeb3bb, metalness: 1, roughness: 0.25 }), -0.37, 0.0, 0);
    const fans = [-0.16, 0.16].map(x => {
      const f = new THREE.Group(); f.position.set(x, 0.056, 0); inner.add(f);
      add(new THREE.TorusGeometry(0.11, 0.01, 8, 40), shroud, 0, 0, 0, f).rotation.x = Math.PI / 2;
      add(new THREE.CylinderGeometry(0.035, 0.035, 0.012, 24), M({ color: 0x2b2e36, metalness: 0.5 }), 0, 0, 0, f);
      for (let b = 0; b < 7; b++) { const bl = add(new THREE.BoxGeometry(0.075, 0.004, 0.03), M({ color: 0x3a3d46, roughness: 0.5 }), 0, 0, 0, f); bl.position.set(Math.cos(b / 7 * Math.PI * 2) * 0.07, 0, Math.sin(b / 7 * Math.PI * 2) * 0.07); bl.rotation.y = -b / 7 * Math.PI * 2; bl.rotation.x = 0.4; }
      return f;
    });
    const rgb = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.006, 0.006), fx(new THREE.MeshBasicMaterial({ color: 0x55d69a, transparent: true, opacity: 0 }))); rgb.position.set(0, 0.05, -0.142); rgb.userData.noMem = true; inner.add(rgb);
    inner.rotation.x = 0.9; inner.position.y = -0.05;
    update = t => { fans.forEach(f => { f.rotation.y = t * 0.8; }); };
    alive = t => {
      fans.forEach(f => { f.rotation.y += Math.min(1, t / 1.2) * 0.9; });
      rgb.material.opacity = Math.min(1, t); rgb.material.color.setHSL((t * 0.25) % 1, 0.8, 0.6);
      inner.rotation.x = 0.9 - Math.min(1, t / 1.5) * 0.5;
    };
  } else if (kind === "chair") {
    // la chaise vide « Réservé : les gens de 2100 » et le petit marteau vert en forme de feuille
    const wood = M({ color: 0x6b4527, roughness: 0.55 });
    add(new THREE.BoxGeometry(0.62, 0.03, 0.3), M({ color: 0x2b211b, roughness: 0.4 }), 0, -0.22, 0.05);
    const ch = new THREE.Group(); ch.position.set(-0.13, -0.2, 0); inner.add(ch);
    add(new THREE.BoxGeometry(0.2, 0.025, 0.2), wood, 0, 0.12, 0, ch);
    [[-0.085, -0.085], [0.085, -0.085], [-0.085, 0.085], [0.085, 0.085]].forEach(([x, z]) => add(new THREE.BoxGeometry(0.02, 0.12, 0.02), wood, x, 0.06, z, ch));
    add(new THREE.BoxGeometry(0.2, 0.2, 0.02), wood, 0, 0.23, -0.09, ch);
    add(new THREE.BoxGeometry(0.17, 0.05, 0.004), M({ map: canvasTex(256, 80, (x, w, h) => { x.fillStyle = "#efe6d2"; x.fillRect(0, 0, w, h); x.fillStyle = "#8e1b22"; x.font = "700 22px Inter, sans-serif"; x.fillText("RÉSERVÉ", 12, 30); x.fillStyle = "#1d1812"; x.font = "italic 600 24px 'Cormorant Garamond', serif"; x.fillText("les gens de 2100", 12, 62); }), roughness: 0.7 }), 0, 0.25, -0.078, ch);
    const gv = new THREE.Group(); gv.position.set(0.17, -0.16, 0.08); inner.add(gv);
    const leaf = new THREE.Shape(); leaf.moveTo(0, -0.05); leaf.quadraticCurveTo(0.05, 0, 0, 0.06); leaf.quadraticCurveTo(-0.05, 0, 0, -0.05);
    const head = add(new THREE.ExtrudeGeometry(leaf, { depth: 0.03, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006 }), M({ color: 0x3f9b4f, roughness: 0.4 }), 0, 0.1, -0.015, gv);
    const handle = add(new THREE.CylinderGeometry(0.008, 0.01, 0.16, 12), wood, 0.06, 0.06, 0, gv); handle.rotation.z = 1.1;
    const block = add(new THREE.CylinderGeometry(0.04, 0.045, 0.02, 24), wood, 0, -0.0, 0, gv); void head; void block;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.006, 8, 48), fx(new THREE.MeshBasicMaterial({ color: 0x9fe6a8, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }))); ring.rotation.x = Math.PI / 2; ring.position.set(0.17, -0.19, 0.08); ring.userData.noMem = true; inner.add(ring);
    let knocked = 0;
    alive = t => {
      // le marteau se lève… et tombe trois fois : « Adopté ! »
      const k = t % 0.7, n = Math.floor(t / 0.7);
      gv.rotation.z = n < 3 ? (k < 0.45 ? Math.sin(k / 0.45 * Math.PI * 0.5) * 0.9 : 0.9 * (1 - (k - 0.45) / 0.25)) : 0;
      if (n < 3 && k > 0.66 && knocked <= n) { knocked = n + 1; snd("marteau", 0.8); ring.scale.setScalar(1); ring.material.opacity = 1; if (n === 2) snd("bravo", 0.8); }
      ring.scale.multiplyScalar(1.06); ring.material.opacity *= 0.92;
    };
  } else if (kind === "rocket") {
    const pad = add(new THREE.CylinderGeometry(0.34, 0.36, 0.02, 48), M({ map: canvasTex(256, 256, (x, w, h) => { x.fillStyle = "#2d2f33"; x.fillRect(0, 0, w, h); x.strokeStyle = "#e9e4d6"; x.lineWidth = 10; x.beginPath(); x.arc(w / 2, h / 2, 100, 0, 7); x.stroke(); x.lineWidth = 16; x.beginPath(); x.moveTo(80, 80); x.lineTo(176, 176); x.moveTo(176, 80); x.lineTo(80, 176); x.stroke(); }), roughness: 0.8 }), 0, -0.46, 0);
    pad.receiveShadow = true;
    const rk = new THREE.Group(); inner.add(rk);
    const white = M({ color: 0xf1f2f4, metalness: 0.2, roughness: 0.35 }), dark = M({ color: 0x1b1d22, metalness: 0.4, roughness: 0.5 });
    add(new THREE.CylinderGeometry(0.06, 0.06, 0.7, 32), white, 0, -0.02, 0, rk);
    add(new THREE.CylinderGeometry(0.061, 0.061, 0.08, 32), dark, 0, 0.36, 0, rk);
    add(new THREE.CylinderGeometry(0.061, 0.061, 0.03, 32), M({ color: 0x9aa1ab, metalness: 0.8, roughness: 0.3 }), 0, -0.36, 0, rk);
    const bell = add(new THREE.CylinderGeometry(0.03, 0.05, 0.05, 24, 1, true), M({ color: 0x3a3c42, metalness: 0.9, roughness: 0.35, side: THREE.DoubleSide }), 0, -0.4, 0, rk);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; const fin = add(new THREE.BoxGeometry(0.05, 0.005, 0.05), dark, Math.cos(a) * 0.085, 0.34, Math.sin(a) * 0.085, rk); fin.rotation.y = -a; }
    const legs = [];
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; const lg = new THREE.Group(); lg.position.set(Math.cos(a) * 0.06, -0.3, Math.sin(a) * 0.06); lg.rotation.y = -a; rk.add(lg); const leg = add(new THREE.BoxGeometry(0.012, 0.16, 0.014), dark, 0, -0.08, 0, lg); legs.push(lg); lg.rotation.z = -0.05; void leg; }
    const flameMat = fx(new THREE.MeshBasicMaterial({ color: 0xffb45c, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.3, 16, 1, true), flameMat); flame.rotation.x = Math.PI; flame.position.y = -0.58; flame.userData.noMem = true; rk.add(flame);
    const core = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.18, 12, 1, true), fx(new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }))); core.rotation.x = Math.PI; core.position.y = -0.5; core.userData.noMem = true; rk.add(core);
    let lastPuff = 0;
    alive = t => {
      // décollage, vol stationnaire, puis atterrissage en douceur sur la croix
      const up = t < 0.9 ? ease(t / 0.9) * 0.55 : t < 1.4 ? 0.55 : Math.max(0, 0.55 * (1 - ease((t - 1.4) / 1.5)));
      rk.position.y = up;
      const on = t < 2.9; const f = on ? 0.8 + Math.sin(t * 60) * 0.2 : 0;
      flameMat.opacity = on ? 0.85 : Math.max(0, flameMat.opacity - 0.05); core.material.opacity = flameMat.opacity;
      flame.scale.set(1, f * (t > 1.4 ? 0.7 : 1.2), 1);
      legs.forEach(l => { l.rotation.z = t > 1.6 ? -clamp((t - 1.6) * 1.5, 0, 0.55) : -0.05; });
      if (on && t - lastPuff > 0.12) { lastPuff = t; const wp = new THREE.Vector3(); flame.getWorldPosition(wp); puff(wp.x, wp.z, 0xd8d2c4, 2, Math.max(0.2, wp.y - 0.4)); }
    };
  } else if (kind === "vial") {
    const glassM = new THREE.MeshPhysicalMaterial({ color: 0xe8f4ff, transparent: true, opacity: 0.35, roughness: 0.03, transmission: 0.6, thickness: 0.05, clearcoat: 1 });
    add(new THREE.CylinderGeometry(0.11, 0.11, 0.42, 40), glassM);
    add(new THREE.CylinderGeometry(0.07, 0.11, 0.05, 40), glassM, 0, 0.235);
    add(new THREE.CylinderGeometry(0.075, 0.075, 0.07, 40), M({ color: 0xb8bcc4, metalness: 1, roughness: 0.25 }), 0, 0.28);
    add(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 40), M({ color: 0xc9343e, roughness: 0.5 }), 0, 0.325);
    const liquid = add(new THREE.CylinderGeometry(0.098, 0.098, 0.26, 40), M({ color: 0xf2a9c4, emissive: 0x7a1d42, emissiveIntensity: 0.35, roughness: 0.2 }), 0, -0.07);
    const label = canvasTex(512, 160, (x, w, h) => { x.fillStyle = "#f6f1e6"; x.fillRect(0, 0, w, h); x.fillStyle = "#8e1b22"; x.fillRect(0, 0, w, 26); x.fillStyle = "#1d1812"; x.font = "700 46px Inter, sans-serif"; x.fillText("ARNm", 24, 84); x.font = "500 22px Inter, sans-serif"; x.fillText("Vaccin · 0,3 mL · usage intramusculaire", 24, 122); x.fillText("MRH · Lot 2020-12", 24, 150); });
    add(new THREE.CylinderGeometry(0.112, 0.112, 0.13, 40, 1, true), M({ map: label, roughness: 0.8 }), 0, 0.02);
    // la seringue posée à côté
    const sy = new THREE.Group(); sy.position.set(0.24, -0.16, 0.05); sy.rotation.z = Math.PI / 2 - 0.25; inner.add(sy);
    add(new THREE.CylinderGeometry(0.025, 0.025, 0.3, 24), glassM, 0, 0, 0, sy);
    add(new THREE.CylinderGeometry(0.023, 0.023, 0.1, 24), M({ color: 0xf2a9c4 }), 0, -0.08, 0, sy);
    add(new THREE.CylinderGeometry(0.004, 0.004, 0.12, 8), M({ color: 0xd6dbe0, metalness: 1, roughness: 0.2 }), 0, -0.21, 0, sy);
    add(new THREE.CylinderGeometry(0.008, 0.008, 0.14, 8), M({ color: 0xffffff }), 0, 0.2, 0, sy);
    add(new THREE.CylinderGeometry(0.04, 0.04, 0.01, 24), M({ color: 0xffffff }), 0, 0.27, 0, sy);
    const waves = [0, 1, 2].map(() => { const w = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.012, 8, 64), fx(new THREE.MeshBasicMaterial({ color: 0xff9cc4, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }))); w.rotation.x = Math.PI / 2; w.userData.noMem = true; inner.add(w); return w; });
    alive = t => {
      liquid.material.emissiveIntensity = 0.35 + Math.min(1.5, t) + Math.sin(t * 6) * 0.2;
      waves.forEach((w, i) => { const k = ((t - i * 0.45) % 1.6) / 1.6; if (t < i * 0.45) return; w.scale.setScalar(1 + k * 7); w.material.opacity = (1 - k) * 0.8; });
    };
  } else if (kind === "ai") {
    const pcb = canvasTex(256, 256, (x, w, h) => { x.fillStyle = "#0f2a1f"; x.fillRect(0, 0, w, h); x.strokeStyle = "#c9a457"; x.lineWidth = 2; for (let i = 0; i < 40; i++) { x.globalAlpha = rnd(0.3, 0.8); x.beginPath(); let px = rnd(0, w), py = rnd(0, h); x.moveTo(px, py); for (let k = 0; k < 3; k++) { if (Math.random() < 0.5) px += rnd(-60, 60); else py += rnd(-60, 60); x.lineTo(px, py); } x.stroke(); x.beginPath(); x.arc(px, py, 3, 0, 7); x.fillStyle = "#c9a457"; x.fill(); } });
    add(new THREE.BoxGeometry(0.62, 0.62, 0.03), M({ map: pcb, roughness: 0.6 }));
    add(new THREE.BoxGeometry(0.3, 0.3, 0.05), M({ color: 0x15131c, metalness: 0.5, roughness: 0.3 }), 0, 0, 0.035);
    const die = add(new THREE.BoxGeometry(0.16, 0.16, 0.01), M({ color: 0xb9a6ff, emissive: 0x6a4fd8, emissiveIntensity: 0.4, metalness: 0.6, roughness: 0.2 }), 0, 0, 0.065);
    const gold = M({ color: 0xc9a457, metalness: 1, roughness: 0.3 });
    for (let k = 0; k < 8; k++) [-1, 1].forEach(s => { add(new THREE.BoxGeometry(0.018, 0.06, 0.012), gold, -0.12 + k * 0.034, s * 0.18, 0.025); add(new THREE.BoxGeometry(0.06, 0.018, 0.012), gold, s * 0.18, -0.12 + k * 0.034, 0.025); });
    const bars = []; for (let k = 0; k < 9; k++) { const b = add(new THREE.BoxGeometry(0.02, 0.1, 0.02), fx(new THREE.MeshBasicMaterial({ color: 0xcbbcff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })), -0.12 + k * 0.03, 0.0, 0.11); b.userData.noMem = true; bars.push(b); }
    const bulbG = new THREE.Group(); bulbG.position.set(0.48, -0.05, 0.1); inner.add(bulbG);
    const glassB = add(new THREE.SphereGeometry(0.11, 32, 20), new THREE.MeshPhysicalMaterial({ color: 0xfff6e0, transparent: true, opacity: 0.4, roughness: 0.05, clearcoat: 1, emissive: 0xffc46b, emissiveIntensity: 0 }), 0, 0.08, 0, bulbG);
    add(new THREE.CylinderGeometry(0.045, 0.05, 0.08, 20), M({ color: 0xb8bcc4, metalness: 1, roughness: 0.3 }), 0, -0.05, 0, bulbG);
    const fil = add(new THREE.TorusGeometry(0.025, 0.004, 6, 20), M({ color: 0xffd08a, emissive: 0xff9a3a, emissiveIntensity: 0.2 }), 0, 0.08, 0, bulbG);
    const tag = add(new THREE.PlaneGeometry(0.2, 0.07), M({ map: canvasTex(256, 90, (x, w, h) => { x.fillStyle = "#efe6d2"; x.fillRect(0, 0, w, h); x.fillStyle = "#1d1812"; x.font = "700 40px 'Cormorant Garamond', serif"; x.fillText("20 W", 14, 44); x.font = "500 17px Inter, sans-serif"; x.fillText("un génie humain", 14, 74); }) }), 0, -0.16, 0.02, bulbG); void tag;
    const msg = "Bonjour. Ce message est 100 % humain ?", bub = bubble("", 768, 150); bub.scale.set(768 / 150 * 0.2, 0.2, 1); bub.position.set(0, 0.42, 0.1); inner.add(bub);
    let shown = -1;
    alive = t => {
      die.material.emissiveIntensity = 0.4 + Math.min(2, t * 1.5) + Math.sin(t * 9) * 0.3;
      const on = clamp((t - 0.3) * 2, 0, 1); glassB.material.emissiveIntensity = on * 2.2; fil.material.emissiveIntensity = 0.2 + on * 4;
      bars.forEach((b, k) => { b.material.opacity = Math.min(0.9, t); b.scale.y = 0.3 + Math.abs(Math.sin(t * 8 + k * 0.9)) * 1.6; });
      bub.material.opacity = clamp((t - 0.6) * 3, 0, 1);
      const n = Math.floor(clamp((t - 0.8) * 22, 0, msg.length)); if (n !== shown) { shown = n; bub.userData.draw(msg.slice(0, n) + (n < msg.length ? "▍" : "")); }
    };
  } else if (kind === "crystal") {
    const c = add(new THREE.OctahedronGeometry(0.22, 0), new THREE.MeshPhysicalMaterial({ color: 0x9fe9ff, emissive: 0x135a70, emissiveIntensity: 0.8, iridescence: 1, metalness: 0.1, roughness: 0.06, transparent: true, opacity: 0.92, flatShading: true }));
    c.scale.set(1, 1.9, 1);
    const r1 = add(new THREE.TorusGeometry(0.34, 0.007, 8, 64), M({ color: 0x7ee0ff, emissive: 0x7ee0ff })); const r2 = add(new THREE.TorusGeometry(0.29, 0.007, 8, 64), M({ color: 0x7ee0ff, emissive: 0x7ee0ff }));
    update = t => { r1.rotation.x = t * 0.7; r1.rotation.y = t * 0.4; r2.rotation.x = -t * 0.5; r2.rotation.z = t * 0.6; };
  }
  // fantôme fil de fer : ce qui reste du souvenir quand il s'efface
  const ghostMat = new THREE.MeshBasicMaterial({ color: 0x9fd8ff, wireframe: true, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending });
  const solids = [];
  inner.traverse(o => { if (o.isMesh && !o.userData.noMem && !(o.material && o.material.userData && o.material.userData.noMem)) solids.push(o); });
  const ghost = new THREE.Group(); inner.add(ghost);
  solids.forEach(o => { const w = new THREE.Mesh(o.geometry, ghostMat); o.updateWorldMatrix(true, false); w.matrixAutoUpdate = false; w.userData.src = o; ghost.add(w); });
  const mats = [...new Set(solids.map(o => o.material))];
  mats.forEach(m => { m.userData.op = m.opacity; m.transparent = true; });
  // p = 0 : souvenir effacé (fantôme) · p = 1 : souvenir entier
  const setMemory = p => {
    mats.forEach(m => { m.opacity = m.userData.op * (0.06 + 0.94 * p); m.depthWrite = p > 0.9; });
    ghostMat.opacity = 0.25 + (1 - p) * 0.75;
    ghost.visible = p < 0.999;
    if (ghost.visible) { const inv = inner.matrixWorld.clone().invert(); ghost.children.forEach(w => { w.matrix.copy(w.userData.src.matrixWorld).premultiply(inv); }); }
  };
  return { group: g, inner, update, alive, setMemory, ghostMat };
}

/* =====================================================================
 * Le cordon de velours (la raquette)
 * ===================================================================== */
const velvet = new THREE.MeshStandardMaterial({ color: 0x8e1b22, roughness: 0.85 });
const rope = { x: 0, w: 3.2, base: 3.2, wob: 0, wobV: 0, hitX: 0, mesh: null, posts: [] };
for (let k = 0; k < 2; k++) {
  const p = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.08, 24), brass); base.position.y = 0.04;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.0, 16), brass); pole.position.y = 0.55;
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), brass); knob.position.y = 1.1;
  [base, pole, knob].forEach(m => { m.castShadow = true; p.add(m); });
  scene.add(p); rope.posts.push(p);
}
function updateRope(dt) {
  // ressort : le cordon se creuse quand la balle le frappe, puis oscille
  rope.wobV += (-rope.wob * 90 - rope.wobV * 9) * dt; rope.wob += rope.wobV * dt;
  const half = rope.w / 2, xa = rope.x - half, xb = rope.x + half;
  rope.posts[0].position.set(xa, 0, ROPEZ); rope.posts[1].position.set(xb, 0, ROPEZ);
  const hit = clamp((rope.hitX - rope.x) / half, -0.9, 0.9);
  const curve = new THREE.CubicBezierCurve3(
    new THREE.Vector3(xa, 0.98, ROPEZ), new THREE.Vector3(xa + half * (0.6 + hit * 0.4), 0.62, ROPEZ + rope.wob * 0.9),
    new THREE.Vector3(xb - half * (0.6 - hit * 0.4), 0.62, ROPEZ + rope.wob * 0.9), new THREE.Vector3(xb, 0.98, ROPEZ));
  const geo = new THREE.TubeGeometry(curve, 28, 0.065, 8);
  if (!rope.mesh) { rope.mesh = new THREE.Mesh(geo, velvet); rope.mesh.castShadow = true; scene.add(rope.mesh); }
  else { rope.mesh.geometry.dispose(); rope.mesh.geometry = geo; }
}

/* =====================================================================
 * La lanterne (la balle)
 * ===================================================================== */
const ballGeo = new THREE.SphereGeometry(BR, 24, 16);
const ballMat = new THREE.MeshStandardMaterial({ color: 0xfff1d6, emissive: 0xffc77a, emissiveIntensity: 2.2, roughness: 0.3 });
const haloTex = canvasTex(128, 128, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, "rgba(255,214,150,.9)"); g.addColorStop(0.3, "rgba(255,180,90,.25)"); g.addColorStop(1, "rgba(255,160,60,0)"); x.fillStyle = g; x.fillRect(0, 0, w, h); });
function makeBall() {
  const m = new THREE.Mesh(ballGeo, ballMat); m.castShadow = true; scene.add(m);
  const light = new THREE.PointLight(0xffc27a, 9, 11, 1.5); m.add(light);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); halo.scale.setScalar(2.2); m.add(halo);
  const ts = []; for (let k = 0; k < 9; k++) { const t = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); t.scale.setScalar(1.1 - k * 0.09); scene.add(t); ts.push(t); }
  return { m, light, ts, x: rope.x, z: ROPEZ - BR - 0.05, vx: 0, vz: 0, stuck: true, off: 0, trail: [] };
}
function removeBall(b) { scene.remove(b.m); b.light.dispose(); b.ts.forEach(t => { scene.remove(t); t.material.dispose(); }); }

/* =====================================================================
 * Débris physiques + poussière
 * ===================================================================== */
const chunkGeo = new THREE.BoxGeometry(1, 1, 1);
const chunks = [];
function shatter(x, z, mat, n = 9, h = 0.75, power = 1) {
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(chunkGeo, mat); const s = rnd(0.12, 0.32); m.scale.set(s * rnd(0.8, 1.6), s, s * rnd(0.8, 1.4));
    m.position.set(x + rnd(-0.6, 0.6), rnd(0.1, h), z + rnd(-0.3, 0.3)); scene.add(m);
    chunks.push({ m, vx: rnd(-3, 3) * power, vy: rnd(2, 6) * power, vz: rnd(-2.5, 3) * power, rx: rnd(-8, 8), rz: rnd(-8, 8), life: rnd(2.2, 3.4), s });
    if (chunks.length > 260) { const c = chunks.shift(); scene.remove(c.m); }
  }
  puff(x, z, 0xd9cdb5);
}
const dustTex = canvasTex(64, 64, (x, w, h) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,.8)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, w, h); });
const puffs = [];
function puff(x, z, col, n = 6, y = 0.5) {
  if (puffs.length > 70) n = Math.min(n, 1);
  if (puffs.length > 110) return;
  for (let i = 0; i < n; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dustTex, color: col, transparent: true, opacity: 0.5, depthWrite: false }));
    s.position.set(x + rnd(-0.5, 0.5), y + rnd(0, 0.4), z + rnd(-0.4, 0.4)); s.scale.setScalar(rnd(0.6, 1.1)); scene.add(s);
    puffs.push({ s, life: 1.2, vy: rnd(0.3, 0.9), grow: rnd(1.2, 2.2) });
  }
}
function updateDebris(dt) {
  for (let i = chunks.length - 1; i >= 0; i--) {
    const c = chunks[i]; c.life -= dt;
    c.vy -= 18 * dt; c.m.position.x += c.vx * dt; c.m.position.y += c.vy * dt; c.m.position.z += c.vz * dt;
    c.m.rotation.x += c.rx * dt; c.m.rotation.z += c.rz * dt;
    if (c.m.position.y < c.s / 2) { c.m.position.y = c.s / 2; c.vy *= -0.32; c.vx *= 0.7; c.vz *= 0.7; c.rx *= 0.6; c.rz *= 0.6; }
    if (c.life < 0.6) c.m.scale.multiplyScalar(0.92);
    if (c.life <= 0) { scene.remove(c.m); chunks.splice(i, 1); }
  }
  for (let i = puffs.length - 1; i >= 0; i--) {
    const p = puffs[i]; p.life -= dt; p.s.position.y += p.vy * dt; p.s.scale.multiplyScalar(1 + p.grow * dt * 0.6); p.s.material.opacity = Math.max(0, p.life / 1.2) * 0.45;
    if (p.life <= 0) { scene.remove(p.s); p.s.material.dispose(); puffs.splice(i, 1); }
  }
}

/* =====================================================================
 * État de la partie
 * ===================================================================== */
let G = null;
const input = { x: null, kdir: 0 };
function newGame(easy, fade) {
  return { room: 0, score: 0, lives: 3, combo: 0, easy, found: [], broken: 0, t0: performance.now(), state: "title",
    bricks: [], balls: [], coins: [], fx: {}, htime: 0, lasers: [], robot: null, boss: null, shots: [], frags: [], vit: null, oubli: 0, mem: 0, inv: [], charges: {}, assist: newAssist(), fade: "normal", flags: {}, best: +(localStorage.getItem("musee-mure-best") || 0) };
}

/* ---------- construction d'une salle ---------- */
const brickGeo = new THREE.BoxGeometry(1, 1, 1);
const MAT = {};
function mats(R) {
  return {
    brick: MAT["b" + R.brick] || (MAT["b" + R.brick] = new THREE.MeshStandardMaterial({ map: brickTex(R.brick), roughness: R.brick === "tile" || R.brick === "ceramic" ? 0.35 : 0.85 })),
    stoneSide: MAT.ss || (MAT.ss = new THREE.MeshStandardMaterial({ map: stoneTex(""), roughness: 0.8 })),
    crate: MAT.crate || (MAT.crate = new THREE.MeshStandardMaterial({ map: crateTex(), roughness: 0.8 })),
    marble: MAT.marble || (MAT.marble = new THREE.MeshStandardMaterial({ map: marbleTex("#efebe3", "#8d8578"), roughness: 0.25 })),
    bucket: MAT.bucket || (MAT.bucket = new THREE.MeshStandardMaterial({ color: 0x6f7378, metalness: 0.7, roughness: 0.45 }))
  };
}
function clearRoom() {
  clearAssist();
  G.bricks.forEach(b => b.mesh && scene.remove(b.mesh));
  G.balls.forEach(removeBall); G.coins.forEach(c => scene.remove(c.m)); G.shots.forEach(s => scene.remove(s.m));
  G.lasers.forEach(l => scene.remove(l.g)); if (G.robot) scene.remove(G.robot.g); if (G.boss) scene.remove(G.boss.g);
  G.frags.forEach(f => scene.remove(f.s));
  G.bricks = []; G.balls = []; G.coins = []; G.shots = []; G.lasers = []; G.robot = null; G.boss = null; G.frags = []; G.vit = null;
}

/* ---------- souvenir de secours et visée ---------- */
function newAssist() { return { bonus: null, charges: 0, consecutiveMisses: 0, target: null }; }
function isAssistBlock(b) { return b.alive && !b.unb && !b.src; }
const assistOutline = new THREE.Box3Helper(new THREE.Box3(), 0xffd77a);
assistOutline.material.depthTest = false; assistOutline.visible = false; scene.add(assistOutline);
const assistRay = new THREE.Raycaster(), assistPointer = new THREE.Vector2();
let assistPointerKnown = false;
function removeAssistBonus() {
  const bonus = G.assist.bonus;
  if (!bonus) return;
  scene.remove(bonus.group);
  const geometries = new Set(), materials = new Set(), textures = new Set();
  bonus.group.traverse(o => {
    if (o.isMesh && o.geometry) geometries.add(o.geometry);
    if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => materials.add(m));
  });
  materials.forEach(m => {
    Object.values(m).forEach(v => { if (v && v.isTexture && v !== haloTex) textures.add(v); });
    m.dispose();
  });
  textures.forEach(t => t.dispose());
  geometries.forEach(g => g.dispose());
  G.assist.bonus = null;
}
function showAssist() {
  const count = G.assist.charges, el = $("#g-assist");
  el.hidden = !count;
  el.textContent = count ? `${ASSIST_ICONS[G.R.obj] || "◆"} ${G.R.inv} · Brise-mur prêt ×${count} · cliquez sur un mur` : "";
  document.body.classList.toggle("assist-ready", count > 0);
}
function clearAssist() {
  if (!G) return;
  removeAssistBonus(); G.assist = newAssist();
  assistOutline.visible = false; showAssist();
}
function spawnAssistBonus() {
  const radius = ASSIST.bonusRadius;
  for (let i = 0; i < ASSIST.spawnAttempts; i++) {
    const x = rnd(-FX + radius, FX - radius), z = rnd(-1, ROPEZ - 2);
    if (G.bricks.some(b => b.alive && Math.abs(x - b.x) < b.w / 2 + radius && Math.abs(z - b.z) < b.d / 2 + radius)) continue;
    if (G.robot && Math.hypot(x - G.robot.x, z - G.robot.z) < radius + G.robot.r) continue;
    if (G.balls.some(b => Math.hypot(x - b.x, z - b.z) < radius + BR)) continue;
    const group = new THREE.Group();
    const object = buildObject(G.R.obj, G.R);
    object.setMemory(1);
    object.group.scale.setScalar(ASSIST.modelScale);
    group.add(object.group);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: 0xffd77a, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false }));
    halo.scale.setScalar(radius * 4); group.add(halo);
    group.add(new THREE.PointLight(0xffd77a, 3, 4));
    group.position.set(x, 0.9, z); scene.add(group);
    G.assist.bonus = { group, object, x, z };
    hint(`Bonus : ${G.R.inv} ! Touchez-le avec la lanterne.`, 4);
    return;
  }
}
function updateAssist() {
  const a = G.assist;
  if (G.boss || !G.bricks.some(isAssistBlock)) return;
  if (!a.bonus && !a.charges && a.consecutiveMisses >= MISS_THRESHOLD) spawnAssistBonus();
  if (a.bonus && !RM) {
    a.bonus.group.position.y = 0.9 + Math.sin(tAll * 2.5) * 0.1;
    a.bonus.group.scale.setScalar(1 + Math.sin(tAll * 3) * 0.08);
    a.bonus.object.group.rotation.y = Math.sin(tAll * 1.1) * 0.45;
  }
}
function collectAssistBonus(ball) {
  const bonus = G.assist.bonus;
  if (!bonus || Math.hypot(ball.x - bonus.x, ball.z - bonus.z) > ASSIST.bonusRadius + BR) return;
  puff(bonus.x, bonus.z, 0xffd77a, 12, 0.5); snd("bonus", 0.9);
  removeAssistBonus(); G.assist.consecutiveMisses = 0; G.assist.charges = Math.min(ASSIST.maxCharges, G.assist.charges + 1);
  showAssist(); hint("Brise-mur prêt : cliquez sur un bloc cassable.", 4);
}
function targetAssistBlock(clientX, clientY) {
  if (!G || G.state !== "play" || !G.assist.charges || document.elementFromPoint(clientX, clientY) !== renderer.domElement) return null;
  const rect = renderer.domElement.getBoundingClientRect();
  assistPointer.set((clientX - rect.left) / rect.width * 2 - 1, -(clientY - rect.top) / rect.height * 2 + 1);
  camera.updateMatrixWorld();
  assistRay.setFromCamera(assistPointer, camera);
  const blocks = G.bricks.filter(b => b.alive && b.grow >= 0.5);
  blocks.forEach(b => b.mesh.updateWorldMatrix(true, true));
  const hit = assistRay.intersectObjects(blocks.map(b => b.mesh), true)[0];
  if (!hit) return null;
  let root = hit.object;
  while (root.parent && root.parent !== scene) root = root.parent;
  const block = blocks.find(b => b.mesh === root);
  return block && isAssistBlock(block) ? block : null;
}
function updateAssistTarget() {
  const block = assistPointerKnown ? targetAssistBlock(input.clientX, input.clientY) : null;
  G.assist.target = block;
  assistOutline.visible = !!block;
  if (block) assistOutline.box.setFromObject(block.mesh);
}
function buildRoom(i) {
  const R = ROOMS[i]; G.room = i; G.R = R; clearRoom(); buildDecor(R);
  scene.background.set(new THREE.Color(R.wall).multiplyScalar(0.25)); scene.fog.color.copy(scene.background);
  const Mt = mats(R), cols = 8, cw = (FX * 2) / cols, depth = 0.86, z0 = -9.7;
  const vCells = [];
  compactRoomMap(R).forEach((row, r) => [...row].forEach((ch, c) => {
    if (ch === ".") return;
    if (ch === "V") { vCells.push([r, c]); return; }
    const x = -FX + cw * (c + 0.5), z = z0 + r * 1.05;
    const b = { x, z, bx: x, w: cw - 0.14, d: depth, h: 0.78, hp: 1, max: 1, kind: ch, row: r, alive: true, pts: 20, word: R.barriers[(r + c) % R.barriers.length] };
    let mesh;
    if (ch === "C") { // colonne de marbre
      mesh = new THREE.Group();
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.46, 2.4, 24), Mt.marble); shaft.position.y = 1.3;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.18, 1.1), Mt.marble); cap.position.y = 2.6;
      const bs = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.16, 1.1), Mt.marble); bs.position.y = 0.08;
      [shaft, cap, bs].forEach(m => { m.castShadow = m.receiveShadow = true; mesh.add(m); });
      b.unb = true; b.circle = 0.48;
    } else if (ch === "M") { // seau de mortier : la source qui reconstruit les murs
      mesh = new THREE.Group();
      const bk = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.34, 0.7, 20), Mt.bucket); bk.position.y = 0.35;
      const mo = new THREE.Mesh(new THREE.CircleGeometry(0.4, 20), new THREE.MeshStandardMaterial({ color: 0xbdb6a6, roughness: 1 })); mo.rotation.x = -Math.PI / 2; mo.position.y = 0.66;
      const hd = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.025, 6, 24, Math.PI), Mt.bucket); hd.position.y = 0.7;
      [bk, mo, hd].forEach(m => { m.castShadow = true; mesh.add(m); });
      b.src = true; b.circle = 0.45; b.pts = 120;
    } else {
      let m;
      if (ch === "S") { m = [Mt.stoneSide, Mt.stoneSide, new THREE.MeshStandardMaterial({ map: stoneTex(b.word), roughness: 0.8 }), Mt.stoneSide, Mt.stoneSide, Mt.stoneSide]; b.hp = b.max = BALANCE.stoneHits; b.pts = 50; }
      else if (ch === "K") { m = Mt.crate; b.crate = true; b.pts = 60; b.h = 0.9; b.w = depth + 0.1; }
      else m = Mt.brick;
      mesh = new THREE.Mesh(brickGeo, m); mesh.scale.set(b.w, b.h, b.d); mesh.position.y = b.h / 2; mesh.castShadow = mesh.receiveShadow = true;
      if (ch === "K") mesh.scale.set(b.d + 0.1, b.h, b.d);
    }
    mesh.position.x = x; mesh.position.z = z; b.mesh = mesh;
    b.grow = 0; b.delay = (r * cols + c) * 0.025; mesh.scale.y *= 0.001; b.sy = ch === "C" || ch === "M" ? 1 : b.h;
    scene.add(mesh); G.bricks.push(b);
  }));
  if (vCells.length) buildVitrine(R, vCells, cw, z0);
  if (R.moving) G.bricks.forEach(b => { if (R.moving.includes(b.row)) { b.moves = true; } });
  if (R.lasers) R.lasers.forEach(L => {
    const g = new THREE.Group();
    const beamMat = new THREE.MeshBasicMaterial({ color: 0xff2a2a, transparent: true, opacity: 0.9 });
    const beam = new THREE.Mesh(new THREE.BoxGeometry(FX * 2, 0.04, 0.04), beamMat); beam.position.y = 0.45; g.add(beam);
    const glow = new THREE.Mesh(new THREE.BoxGeometry(FX * 2, 0.22, 0.22), new THREE.MeshBasicMaterial({ color: 0xff2a2a, transparent: true, opacity: 0.15, blending: THREE.AdditiveBlending, depthWrite: false })); glow.position.y = 0.45; g.add(glow);
    [-1, 1].forEach(s => { const em = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.7, 0.3), new THREE.MeshStandardMaterial({ color: 0x222226, metalness: 0.6, roughness: 0.4 })); em.position.set(s * (FX + 0.3), 0.35, 0); em.castShadow = true; g.add(em); });
    g.position.z = L.z; scene.add(g);
    G.lasers.push({ ...L, g, beam, glow, on: true });
  });
  if (R.robot) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 0.7, 8, 16), new THREE.MeshStandardMaterial({ color: 0xd9d6ce, metalness: 0.3, roughness: 0.35 })); body.position.y = 0.95; body.castShadow = true; g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 20, 14), new THREE.MeshStandardMaterial({ color: 0x23202a, metalness: 0.5, roughness: 0.25 })); head.position.y = 1.85; head.castShadow = true; g.add(head);
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.07, 0.05), new THREE.MeshBasicMaterial({ color: 0xa58bff })); eye.position.set(0, 1.88, 0.3); g.add(eye);
    const scan = new THREE.SpotLight(0xa58bff, 18, 7, 0.35, 0.5, 1.2); scan.position.set(0, 1.9, 0.2); scan.target.position.set(0, 0, 4); g.add(scan, scan.target);
    g.position.set(0, 0, -2.6); scene.add(g);
    G.robot = { g, head, x: 0, z: -2.6, dir: 1, r: 0.62 };
  }
  if (R.boss) buildBoss();
  G.discLeft = R.disc.slice();
  G.total = G.bricks.filter(b => !b.unb && !b.src).length || 1;
  G.htime = 0; G.fx = {}; G.oubli = 0; G.mem = 0; G.memShown = 0; G.flags = { launched: G.flags && G.flags.launched }; G.lastBreak = 0; G.lostAt = -99;
  refillCharges();
  rope.base = 4.7 - Math.min(5, i) * 0.25 + (G.easy ? 0.9 : 0); rope.w = rope.base; rope.x = 0;
  serve();
  MA("setEra", i);
}
/* ---------- la vitrine murée : l'invention attend au cœur des murs ---------- */
function buildVitrine(R, cells, cw, z0) {
  const rs = cells.map(c => c[0]), cs = cells.map(c => c[1]);
  const r0 = Math.min(...rs), r1 = Math.max(...rs), c0 = Math.min(...cs), c1 = Math.max(...cs);
  const x = -FX + cw * ((c0 + c1) / 2 + 0.5), z = z0 + ((r0 + r1) / 2) * 1.05;
  const w = (c1 - c0 + 1) * cw - 0.3, d = (r1 - r0 + 1) * 1.05 - 0.25;
  const g = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({ color: 0x1d1a17, roughness: 0.45, metalness: 0.1 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(w * 0.86, 0.8, d * 0.86), stone); base.position.y = 0.4; base.castShadow = base.receiveShadow = true; g.add(base);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(w * 0.9, 0.06, d * 0.9), brass); plate.position.y = 0.83; g.add(plate);
  const gw = w * 0.82, gd = d * 0.82, gh = 2.5;
  const glass = new THREE.Group(); glass.position.y = 0.86; g.add(glass);
  const pane = new THREE.Mesh(new THREE.BoxGeometry(gw, gh, gd), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.1, roughness: 0.02, clearcoat: 1, depthWrite: false }));
  pane.position.y = gh / 2; glass.add(pane);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.06, gh, 0.06), brass); p.position.set(sx * gw / 2, gh / 2, sz * gd / 2); glass.add(p); });
  [[0, gh, 0]].forEach(([px, py, pz]) => { const t = new THREE.Mesh(new THREE.BoxGeometry(gw + 0.06, 0.06, gd + 0.06), brass); t.position.set(px, py, pz); glass.add(t); });
  const ex = buildObject(R.obj, R); ex.group.position.y = 2.15; ex.group.scale.setScalar(R.obj === "ai" ? 2.6 : 3.1); g.add(ex.group);
  const light = new THREE.PointLight(R.accent, 4, 6, 1.5); light.position.y = 2.2; g.add(light);
  // cartel au pied de la vitrine
  const cart = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.42), new THREE.MeshStandardMaterial({ map: canvasTex(512, 144, (c, W, H) => { c.fillStyle = "#efe6d2"; c.fillRect(0, 0, W, H); c.fillStyle = "#8e1b22"; c.font = "700 24px Inter, sans-serif"; c.fillText(R.salle.toUpperCase() + " · " + R.year, 22, 40); c.fillStyle = "#1d1812"; c.font = "600 44px 'Cormorant Garamond', Georgia, serif"; c.fillText(R.inv, 22, 104, W - 40); }), roughness: 0.7 }));
  cart.position.set(0, 0.45, d * 0.43 + 0.01); g.add(cart);
  g.position.set(x, 0, z); scene.add(g);
  const b = { x, z, bx: x, w, d, h: 3.4, hp: 1, max: 1, kind: "V", row: r0, alive: true, unb: true, vitrine: true, mesh: g, grow: 0, delay: 0.3, sy: 1, pts: 0 };
  g.scale.y = 0.001; G.bricks.push(b);
  G.vit = { g, ex, glass, light, x, z, pulse: 0, base: ex.group.scale.x, revealT: null };
  ex.setMemory(0);
}
function serve() { G.balls.forEach(removeBall); G.balls = [makeBall()]; G.combo = 0; }

/* ---------- le boss de 2046 ---------- */
function buildBoss() {
  const g = new THREE.Group();
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.9, 0), new THREE.MeshPhysicalMaterial({ color: 0x8fe6ff, emissive: 0x0f4a5c, emissiveIntensity: 1, iridescence: 1, roughness: 0.05, metalness: 0.1, flatShading: true }));
  core.scale.set(1, 1.7, 1); core.position.y = 1.8; core.castShadow = true; g.add(core);
  const light = new THREE.PointLight(0x7ee0ff, 14, 12, 1.4); light.position.y = 1.8; g.add(light);
  g.position.set(0, 0, -6.5); scene.add(g);
  G.boss = { g, core, light, x: 0, z: -6.5, hp: BALANCE.bossHits, max: BALANCE.bossHits, phase: 1, shards: [], shotT: 3, flash: 0, r: 1.0 };
  makeShards(BALANCE.bossShards, 2.4);
}
function makeShards(n, rad) {
  const B = G.boss;
  B.shards.forEach(s => s.alive && B.g.remove(s.m));
  B.shards = [];
  for (let k = 0; k < n; k++) {
    const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), new THREE.MeshStandardMaterial({ color: 0x7ee0ff, emissive: 0x1c6f86, emissiveIntensity: 0.9, flatShading: true, metalness: 0.2, roughness: 0.2 }));
    m.castShadow = true; B.g.add(m); B.shards.push({ m, a: k / n * Math.PI * 2, rad, alive: true });
  }
}

/* =====================================================================
 * Le tunnel du temps : entre deux salles, on traverse les cadres des années
 * ===================================================================== */
const warp = { on: false, scene: new THREE.Scene(), cam: new THREE.PerspectiveCamera(70, 1, 0.1, 420), frames: [], t: 0, dur: BALANCE.warpSeconds,
  mat: new THREE.MeshBasicMaterial({ color: 0xd9b76c }), c0: new THREE.Color(), c1: new THREE.Color(), from: 0, to: 0, name: "", cb: null };
(function buildWarp() {
  warp.scene.background = new THREE.Color(0x030304); warp.scene.fog = new THREE.Fog(0x030304, 40, 170);
  for (let k = 0; k < 64; k++) {
    const g = new THREE.Group(), w = rnd(2.2, 4), h = w * rnd(0.75, 1.3), t = 0.14;
    [[0, h / 2, w + t, t], [0, -h / 2, w + t, t], [-w / 2, 0, t, h], [w / 2, 0, t, h]].forEach(([x, y, ww, hh]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(ww, hh, 0.12), warp.mat); m.position.set(x, y, 0); g.add(m); });
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.1, h - 0.1), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    g.add(pic);
    const a = rnd(0, Math.PI * 2), r = rnd(3.2, 8.5);
    g.position.set(Math.cos(a) * r, Math.sin(a) * r, -8 - k * 5); g.rotation.z = rnd(-0.5, 0.5); g.rotation.y = -Math.cos(a) * 0.35; g.rotation.x = Math.sin(a) * 0.35;
    warp.scene.add(g); warp.frames.push({ g, pic, spin: rnd(-0.6, 0.6) });
  }
  const N = 1600, p = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const a = rnd(0, 7), r = rnd(1.5, 18); p[i * 3] = Math.cos(a) * r; p[i * 3 + 1] = Math.sin(a) * r; p[i * 3 + 2] = rnd(-340, 5); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.BufferAttribute(p, 3));
  warp.scene.add(new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xfff3d6, size: 0.14, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })));
})();
function timeTravel(from, to, col0, col1, name, cb) {
  Object.assign(warp, { on: true, t: 0, from, to, name, cb });
  warp.c0.set(col0); warp.c1.set(col1);
  warp.frames.forEach((f, k) => { const y = Math.round(from + (to - from) * (k / (warp.frames.length - 1))); f.pic.material.map = yearTex(y); f.pic.material.needsUpdate = true; });
  warp.cam.position.set(0, 0, 0); warp.cam.rotation.set(0, 0, 0);
  const box = $("#g-warp"); box.hidden = false; box.classList.remove("end");
  $("#g-warp-y").textContent = from; $("#g-warp-n").textContent = to < from ? "Retour dans la mémoire…" : "Voyage dans la mémoire…";
  snd("voyage", 0.8); MA("whoosh");
}
function stepWarp(dt) {
  warp.t += dt / warp.dur; const k = Math.min(1, warp.t);
  const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  warp.cam.position.z = -e * 318; warp.cam.rotation.z = e * 1.4 + Math.sin(tAll * 20) * 0.004 * Math.sin(Math.PI * k);
  warp.cam.fov = 66 + Math.sin(Math.PI * k) * 46; warp.cam.updateProjectionMatrix();
  warp.frames.forEach(f => { f.g.rotation.z += f.spin * dt; });
  warp.mat.color.copy(warp.c0).lerp(warp.c1, k);
  $("#g-warp-y").textContent = Math.round(warp.from + (warp.to - warp.from) * e);
  if (k > 0.62 && !$("#g-warp").classList.contains("end")) { $("#g-warp").classList.add("end"); $("#g-warp-n").textContent = warp.name; }
  look.flash = k > 0.84 ? (k - 0.84) / 0.16 * 1.4 : 0;
  if (warp.t >= 1) { warp.on = false; $("#g-warp").hidden = true; look.flash = 1.4; const cb = warp.cb; warp.cb = null; cb && cb(); }
}

/* =====================================================================
 * Fragments de mémoire (du mur brisé vers la vitrine) · chiffres flottants
 * ===================================================================== */
function spawnFrag(x, z, n = 1) {
  if (!G.vit) return;
  for (let k = 0; k < n; k++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dustTex, color: G.R.accent, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    s.scale.setScalar(0.9); s.position.set(x, 0.6, z); scene.add(s);
    G.frags.push({ s, x0: x + rnd(-0.3, 0.3), z0: z, t: -k * 0.1, dur: rnd(0.55, 0.8), arc: rnd(2, 3.4) });
  }
}
function updateFrags(dt) {
  if (!G) return;
  for (let i = G.frags.length - 1; i >= 0; i--) {
    const f = G.frags[i]; f.t += dt / f.dur; if (f.t < 0) continue;
    const k = Math.min(1, f.t), e = ease(k), V = G.vit;
    const tx = V ? V.x : 0, tz = V ? V.z : -7;
    f.s.position.set(f.x0 + (tx - f.x0) * e, 0.6 + Math.sin(k * Math.PI) * f.arc + k * 1.6, f.z0 + (tz - f.z0) * e);
    f.s.scale.setScalar(0.9 - k * 0.4);
    if (k >= 1) { scene.remove(f.s); f.s.material.dispose(); G.frags.splice(i, 1); if (V) V.pulse = 1; snd("fragment", 0.35, 1 + G.mem * 0.9); }
  }
}
const pops = [];
function pop(x, y, z, txt, cls = "") {
  const el = document.createElement("div"); el.className = "g-pop " + cls; el.textContent = txt; $("#g-pops").appendChild(el);
  pops.push({ el, p: new THREE.Vector3(x, y, z), life: 1 });
  if (pops.length > 24) pops.shift().el.remove();
}
function updatePops(dt) {
  for (let i = pops.length - 1; i >= 0; i--) {
    const o = pops[i]; o.life -= dt * 1.1; o.p.y += dt * 1.5;
    const v = o.p.clone().project(camera);
    o.el.style.transform = `translate(${(v.x * 0.5 + 0.5) * innerWidth}px, ${(-v.y * 0.5 + 0.5) * innerHeight}px) translate(-50%, -50%) scale(${0.85 + (1 - o.life) * 0.35})`;
    o.el.style.opacity = Math.min(1, o.life * 2.5);
    if (o.life <= 0) { o.el.remove(); pops.splice(i, 1); }
  }
}

/* =====================================================================
 * Odile, gardienne de nuit : elle commente la partie
 * ===================================================================== */
const guide = { q: [], busy: false, last: {}, hideT: 0, iv: 0 };
function say(txt, key, cd = 6) {
  if (!txt) return;
  const now = performance.now() / 1000;
  if (key) { if (guide.last[key] && now - guide.last[key] < cd) return; guide.last[key] = now; }
  guide.q.push(txt); if (guide.q.length > 2) guide.q.splice(0, guide.q.length - 2);
  if (!guide.busy) nextSay();
}
function nextSay() {
  const box = $("#g-guide"), t = guide.q.shift();
  clearInterval(guide.iv); clearTimeout(guide.hideT);
  if (!t) { guide.busy = false; guide.hideT = setTimeout(() => box.classList.add("off"), 900); return; }
  guide.busy = true; box.hidden = false; box.classList.remove("off");
  const voiced = speak(t);
  box.classList.remove("talk"); void box.offsetWidth; box.classList.add("talk");
  const p = $("#g-say"); let i = 0; p.textContent = "";
  guide.iv = setInterval(() => {
    i += 2; p.textContent = t.slice(0, i);
    if (!voiced && i % 6 === 0) snd("voix", 0.5, 1 + Math.random() * 0.4);
    if (i >= t.length) { clearInterval(guide.iv); guide.hideT = setTimeout(nextSay, Math.max(1900, t.length * (voiced ? 62 : 42))); }
  }, 26);
}
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

/* =====================================================================
 * La boucle de jeu
 * ===================================================================== */
const clock = new THREE.Clock();
let tAll = 0, tscale = 1, tsHold = 0, beatT = 0;
function slowmo(s, hold) { if (RM) return; tscale = s; tsHold = hold; }
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.033); tAll += dt;
  if (tsHold > 0) tsHold -= dt; else tscale += (1 - tscale) * Math.min(1, dt * 5);
  const gdt = dt * tscale;
  if (warp.on) stepWarp(dt);
  if (G && G.state === "play") step(gdt);
  if (G) animateRoom(gdt, dt);
  animateDecor(dt);
  updateRope(gdt); updateDebris(gdt); updateFrags(gdt); updatePops(dt); updateGavel(gdt);
  // caméra
  const goal = camGoal.pos.clone();
  if (G && (G.state === "play" || G.state === "serve")) goal.x += (rope.x * 0.18);
  if (G && G.state === "title") goal.set(Math.sin(tAll * 0.12) * 9, 7 + Math.sin(tAll * 0.2), 14 + Math.cos(tAll * 0.12) * 6);
  if (shake > 0 && !RM) { goal.x += rnd(-1, 1) * shake * 0.5; goal.y += rnd(-1, 1) * shake * 0.4; shake = Math.max(0, shake - dt * 2.2); }
  camera.position.lerp(goal, 1 - Math.pow(0.02, dt));
  camLook.lerp(camGoal.look, 1 - Math.pow(0.02, dt));
  camera.lookAt(camLook);
  fovKick = Math.max(0, fovKick - dt * 6); camera.fov = 53 - fovKick; camera.updateProjectionMatrix();
  if (G) updateAssistTarget();
  // l'image : couleurs de la mémoire, danger, glitch
  let desat = 0.25, danger = 0;
  if (G && G.state !== "title") {
    desat = G.state === "exhibit" || G.state === "clear" ? 0 : 0.5 * (1 - (G.memShown || 0));
    if (G.R && G.R.boss) desat *= 0.35;
    if (G.state === "play") danger = clamp((G.oubli - 0.6) / 0.4, 0, 1);
  }
  look.glitch = Math.max(0, look.glitch - dt * 1.6); look.flash = warp.on ? look.flash : Math.max(0, look.flash - dt * 2.2);
  const U = grade.uniforms;
  U.desat.value += (desat - U.desat.value) * Math.min(1, dt * 3);
  U.danger.value += (danger - U.danger.value) * Math.min(1, dt * 4);
  U.glitch.value = look.glitch + (G && G.boss && G.boss.phase === 2 && G.state === "play" ? 0.12 : 0);
  U.time.value = tAll; U.flash.value = look.flash;
  renderPass.scene = warp.on ? warp.scene : scene; renderPass.camera = warp.on ? warp.cam : camera;
  composer.render(dt);
  // qualité adaptative : si l'ordinateur peine, on baisse la résolution puis les ombres
  perf.t += dt; perf.n++;
  if (perf.t > 2) { const fps = perf.n / perf.t; perf.t = 0; perf.n = 0;
    if (fps < 45 && quality > 0.75) { quality = Math.max(0.75, quality - 0.25); renderer.setPixelRatio(quality); composer.setPixelRatio && composer.setPixelRatio(quality); resize(); }
    else if (fps < 40 && renderer.shadowMap.enabled) { renderer.shadowMap.enabled = false; scene.traverse(o => { if (o.material) [].concat(o.material).forEach(m => { m.needsUpdate = true; }); }); }
  }
});
const perf = { t: 0, n: 0 };

function animateRoom(dt) {
  // les murs sortent du sol à l'ouverture de la salle
  G.bricks.forEach(b => {
    if (!b.alive || b.grow >= 1) return;
    b.delay -= dt; if (b.delay > 0) return;
    b.grow = Math.min(1, b.grow + dt * 2.6);
    const k = ease(b.grow); b.mesh.scale.y = (b.unb || b.src ? 1 : b.h) * Math.max(0.001, k);
    if (!(b.unb || b.src)) b.mesh.position.y = b.h * k / 2;
  });
  G.memShown = (G.memShown || 0) + ((G.mem || 0) - (G.memShown || 0)) * Math.min(1, dt * 4);
  const V = G.vit;
  if (V) {
    const ex = V.ex;
    V.pulse = Math.max(0, V.pulse - dt * 2.5);
    if (V.revealT == null) ex.group.rotation.y += dt * 0.4;
    else { // pendant le réveil, l'invention se tourne vers nous
      const r = ex.group.rotation.y, goal = Math.round(r / (Math.PI * 2)) * Math.PI * 2 + Math.sin(tAll * 0.6) * 0.35;
      ex.group.rotation.y += (goal - r) * Math.min(1, dt * 2.5);
    }
    ex.group.position.y = 2.15 + Math.sin(tAll * 1.3) * 0.05;
    ex.update && ex.update(tAll);
    let m = G.memShown;
    // le souvenir clignote : il est en train de s'effacer
    if (G.state === "play" && m < 1 && Math.random() < (1 - m) * 0.05 + G.oubli * 0.08) m *= 0.25;
    ex.setMemory(V.revealT != null ? 1 : m);
    ex.ghostMat.color.set(G.oubli > 0.7 ? 0xff7a7a : 0x9fd8ff);
    ex.group.scale.setScalar(V.base * (1 + V.pulse * 0.07));
    V.light.intensity = 0.6 + G.memShown * 2.5 + V.pulse * 5;
    if (V.revealT != null) {
      V.revealT += dt;
      V.glass.position.y = 0.86 + ease(Math.min(1, V.revealT / 1.1)) * 3.4;
      ex.alive && ex.alive(V.revealT);
      V.light.intensity = 5 + Math.sin(tAll * 4) * 1.5;
    }
  }
  G.coins.forEach(c => { c.m.rotation.y += dt * 4; });
}

function step(dt) {
  const R = G.R, fx = G.fx;
  for (const k in fx) { fx[k] -= dt; if (fx[k] <= 0) delete fx[k]; }
  if (!fx.slow) G.htime += dt;
  const ht = G.htime;
  // cordon
  if (input.kdir) input.x = (input.x == null ? rope.x : input.x) + input.kdir * 16 * BALANCE.paddleSpeed * dt * (fx.invert ? -1 : 1);
  let tx = input.x == null ? rope.x : (fx.invert && !input.kdir ? -input.x : input.x);
  if (window.jeu.auto) { const lb = G.balls.filter(b => !b.stuck).sort((a, b) => b.z - a.z)[0]; if (lb) tx = lb.x + Math.sin(tAll * 2) * rope.w * 0.3; }
  rope.x += (tx - rope.x) * Math.min(1, dt * 18 * BALANCE.paddleSpeed);
  rope.w += ((rope.base * (fx.wide ? 1.6 : 1) * (fx.glitch ? 0.6 : 1)) - rope.w) * Math.min(1, dt * 6);
  rope.x = clamp(rope.x, -FX + rope.w / 2, FX - rope.w / 2);

  // mécaniques de la salle
  G.bricks.forEach(b => {
    if (b.moves && b.alive) { b.x = b.bx + Math.sin(ht * 0.9 + b.row * 1.7) * 2.2 * (b.row % 2 ? 1 : -1); b.mesh.position.x = b.x; }
  });
  if (R.regen) {
    const srcAlive = G.bricks.some(b => b.src && b.alive);
    G.bricks.forEach(b => {
      if (b.alive || !b.regenAt || !srcAlive || ht < b.regenAt) return;
      if (G.balls.some(bl => Math.abs(bl.x - b.x) < b.w / 2 + 0.6 && Math.abs(bl.z - b.z) < 1)) return; // pas sur la balle
      b.alive = true; b.hp = b.max; b.grow = 0; b.delay = 0; b.regenAt = 0; scene.add(b.mesh); puff(b.x, b.z, 0xbdb6a6, 5, 0.2); snd("pierre", 0.4, 0.7); say(line("regen"), "regen", 12);
    });
  }
  G.lasers.forEach(L => {
    const on = Math.sin(ht * Math.PI * 2 / L.period + L.off * Math.PI) > -0.15;
    if (on !== L.on) { L.on = on; if (on) snd("laser", 0.5); }
    L.beam.material.opacity = on ? 0.95 : 0.12; L.glow.material.opacity = on ? 0.16 + Math.sin(tAll * 30) * 0.04 : 0;
  });
  if (G.robot) {
    const r = G.robot; r.x += r.dir * 2.4 * dt * (fx.slow ? 0.2 : 1);
    if (Math.abs(r.x) > FX - 1.4) { r.dir *= -1; snd("robot", 0.5); }
    r.g.position.x = r.x; r.g.rotation.y = r.dir > 0 ? 0.35 : -0.35; r.head.rotation.y = Math.sin(tAll * 2) * 0.6;
  }
  if (G.boss) stepBoss(dt);

  // la mémoire revient · l'Oubli monte tant que la lanterne roule
  G.mem = G.boss ? 1 - G.boss.hp / G.boss.max : G.bricks.filter(b => !b.alive && !b.unb && !b.src).length / G.total;
  if (G.mem >= 0.5 && !G.flags.half && !G.boss) { G.flags.half = true; say(line("half")); }
  if (G.fade !== "off" && G.balls.some(b => !b.stuck)) G.oubli += dt / (R.oubliT * BALANCE.oubliDuration * (G.fade === "lente" ? 1.8 : 1));
  updateAssist();
  // le conservateur : vous rappelle vos objets, vous taquine si rien ne casse
  if (G.inv.some(id => G.charges[id]) && !G.flags.used && !G.flags.hinted && (G.oubli > 0.55 || G.htime - G.lostAt < 2 || (G.boss && G.htime > 6))) { G.flags.hinted = true; say(line("hintPower")); $("#g-inv").classList.add("blink"); setTimeout(() => $("#g-inv").classList.remove("blink"), 3000); }
  if (G.balls.some(b => !b.stuck) && G.htime - G.lastBreak > 15) { G.lastBreak = G.htime; say(line("idle"), "idle", 25); }
  updateRoute();
  shield.material.opacity = G.fx.immune ? 0.35 + Math.sin(tAll * 8) * 0.1 : 0;
  if (G.oubli > 0.7 && !G.flags.warn) { G.flags.warn = true; say(line("oubli")); snd("alerte", 0.5); }
  if (G.oubli < 0.5) G.flags.warn = false;
  if (G.oubli > 0.75) { beatT -= dt; if (beatT <= 0) { beatT = 1.25 - G.oubli * 0.6; snd("coeur", 0.9); } }
  if (G.oubli >= 1) return oubliHit();

  // lanternes
  for (const b of G.balls) {
    if (b.stuck) { b.x = rope.x + b.off; b.z = ROPEZ - BR - 0.12; }
    else {
      const sp = Math.hypot(b.vx, b.vz) * (fx.slow ? 0.6 : 1), n = Math.ceil(sp * dt / (BR * 0.7));
      for (let k = 0; k < n; k++) { moveBall(b, dt / n, fx.slow ? 0.6 : 1); if (b.dead) break; }
    }
    b.m.position.set(b.x, BR + 0.02, b.z);
    b.light.intensity = 8 + Math.sin(tAll * 9 + b.x) * 0.8;
    b.trail.unshift([b.x, b.z]); b.trail.length = Math.min(b.trail.length, b.ts.length);
    b.ts.forEach((t, k) => { const q = b.trail[k] || [b.x, b.z]; t.position.set(q[0], BR, q[1]); t.material.opacity = b.stuck ? 0 : (1 - k / b.ts.length) * 0.45; });
  }
  G.balls = G.balls.filter(b => { if (b.dead) removeBall(b); return !b.dead; });
  if (!G.balls.length) return loseLife();

  // médailles bonus qui roulent vers le cordon
  G.coins.forEach(c => {
    c.z += 4.2 * dt; c.m.position.set(c.x, 0, c.z);
    if (c.z > ROPEZ - 0.3 && c.z < ROPEZ + 0.5 && Math.abs(c.x - rope.x) < rope.w / 2 + 0.3) { c.dead = true; power(c.p); }
    if (c.z > 11) c.dead = true;
  });
  G.coins = G.coins.filter(c => { if (c.dead) scene.remove(c.m); return !c.dead; });

  if (!G.boss && !G.bricks.some(b => b.alive && !b.unb && !b.src)) roomCleared();
  hud();
}

function moveBall(b, dt, slow) {
  b.x += b.vx * dt * slow; b.z += b.vz * dt * slow;
  collectAssistBonus(b);
  if (b.x < -FX + BR) { b.x = -FX + BR; b.vx = Math.abs(b.vx); snd("rebord", 0.5); }
  if (b.x > FX - BR) { b.x = FX - BR; b.vx = -Math.abs(b.vx); snd("rebord", 0.5); }
  if (b.z < FAR + BR) { b.z = FAR + BR; b.vz = Math.abs(b.vz); snd("rebord", 0.5); }
  if (G.fx.immune && b.vz > 0 && b.z > ROPEZ + 0.55) { b.z = ROPEZ + 0.55; b.vz = -Math.abs(b.vz); snd("verre", 0.6); spark(b.x, b.z, 0xff9cc4); }
  if (b.z > 10) { b.dead = true; return; }
  // le cordon
  if (b.vz > 0 && b.z + BR >= ROPEZ && b.z + BR <= ROPEZ + 0.6 && Math.abs(b.x - rope.x) <= rope.w / 2 + BR) {
    const off = clamp((b.x - rope.x) / (rope.w / 2), -1, 1), a = off * 1.05, sp = Math.min(Math.hypot(b.vx, b.vz) * 1.02, speed() * 1.55);
    b.vx = Math.sin(a) * sp; b.vz = -Math.cos(a) * sp; b.z = ROPEZ - BR;
    rope.hitX = b.x; rope.wobV += 7; G.combo = 0; G.assist.consecutiveMisses++; updateAssist();
    if (Math.abs(off) > 0.82) { pop(b.x, 1, ROPEZ, "Sauvée !", "save"); say(line("near"), "near", 9); snd("ooh", 0.6); }
    snd("corde", 0.8, 0.9 + Math.random() * 0.2);
    if (G.fx.magnet) { b.stuck = true; b.off = b.x - rope.x; }
    return;
  }
  // lasers
  for (const L of G.lasers) if (L.on && Math.abs(b.z - L.z) < BR && ((b.vz < 0 && b.z > L.z - BR) || (b.vz > 0 && b.z < L.z + BR))) { b.vz = -b.vz; b.z = L.z + (b.vz > 0 ? BR : -BR); snd("laser", 0.4); spark(b.x, L.z, 0xff4040); say(line("laser"), "laser", 14); return; }
  // robot
  if (G.robot && circleBounce(b, G.robot.x, G.robot.z, G.robot.r)) { snd("robot", 0.7); spark(b.x, b.z, 0xa58bff); say(line("robot"), "robot", 14); return; }
  // boss
  if (G.boss && bossHit(b)) return;
  // murs
  for (const br of G.bricks) {
    if (!br.alive || br.grow < 0.5) continue;
    if (br.circle) { if (circleBounce(b, br.x, br.z, br.circle)) { if (br.src) damage(br); else { snd("pierre", 0.5, 1.4); spark(b.x, b.z, 0xffffff); } return; } continue; }
    const hw = br.w / 2, hd = br.d / 2;
    const cx = clamp(b.x, br.x - hw, br.x + hw), cz = clamp(b.z, br.z - hd, br.z + hd), dx = b.x - cx, dz = b.z - cz;
    if (dx * dx + dz * dz > BR * BR) continue;
    const ox = Math.min(b.x + BR - (br.x - hw), br.x + hw - (b.x - BR)), oz = Math.min(b.z + BR - (br.z - hd), br.z + hd - (b.z - BR));
    if (ox < oz) { b.vx = b.x < br.x ? -Math.abs(b.vx) : Math.abs(b.vx); b.x += b.vx > 0 ? ox : -ox; }
    else { b.vz = b.z < br.z ? -Math.abs(b.vz) : Math.abs(b.vz); b.z += b.vz > 0 ? oz : -oz; }
    if (Math.abs(b.vz) < Math.hypot(b.vx, b.vz) * 0.28) { const sp = Math.hypot(b.vx, b.vz); b.vz = Math.sign(b.vz || -1) * sp * 0.3; b.vx = Math.sign(b.vx) * Math.sqrt(sp * sp - b.vz * b.vz); }
    if (br.vitrine) { snd("verre", 0.7, rnd(0.9, 1.2)); spark(b.x, b.z, G.R.accent); G.vit.pulse = 0.7; say(line("vitrine"), "vit", 25); return; }
    damage(br); return;
  }
}
function circleBounce(b, cx, cz, r) {
  let nx = b.x - cx, nz = b.z - cz; const d = Math.hypot(nx, nz);
  if (d > r + BR || d === 0) return false;
  nx /= d; nz /= d; const dot = b.vx * nx + b.vz * nz;
  if (dot < 0) { b.vx -= 2 * dot * nx; b.vz -= 2 * dot * nz; }
  b.x = cx + nx * (r + BR + 0.01); b.z = cz + nz * (r + BR + 0.01);
  return true;
}
function speed() { return (7.6 + G.room * 0.95) * BALANCE.ballSpeed * (G.easy ? 0.78 : 1); }
function launch() {
  if (!G || G.state !== "play") return;
  if (!G.flags.launched && G.balls.some(b => b.stuck)) { G.flags.launched = true; say(line("launch")); }
  G.balls.forEach(b => { if (b.stuck) { b.stuck = false; const a = b.off ? clamp(b.off / (rope.w / 2), -1, 1) * 0.9 : rnd(-0.3, 0.3), sp = speed(); b.vx = Math.sin(a) * sp; b.vz = -Math.cos(a) * sp; b.off = 0; } });
}

function damage(br) {
  if (!br.unb) G.assist.consecutiveMisses = 0;
  G.combo++;
  br.hp--;
  if (br.hp > 0) {
    snd("pierre", 0.8, 1); shake = Math.max(shake, 0.12);
    if (br.kind === "S") br.mesh.material[2] = new THREE.MeshStandardMaterial({ map: stoneTex(br.word, true), roughness: 0.8 });
    spark(br.x, br.z, 0xfff2d0);
    return;
  }
  br.alive = false; scene.remove(br.mesh); G.broken++;
  const mult = Math.min(8, 1 + Math.floor(G.combo / 3));
  G.score += br.pts * mult;
  const mat = Array.isArray(br.mesh.material) ? br.mesh.material[0] : br.mesh.material || mats(G.R).bucket;
  shatter(br.x, br.z, mat, br.kind === "S" ? 12 : 9, br.h, br.kind === "K" ? 1.2 : 1);
  snd(br.kind === "K" ? "bois" : br.kind === "S" ? "pierre" : "brique", 0.9, 1 + Math.min(G.combo, 10) * 0.03);
  shake = Math.max(shake, br.kind === "S" ? 0.3 : 0.18);
  if (mult > 1) comboText(mult);
  if (mult > (G.lastMult || 1)) { fovKick = 2 + mult * 0.4; if (mult >= 3) { say(line(mult >= 6 ? "bigcombo" : "combo"), "combo", 7); snd("ooh", 0.7); cheer(); } }
  G.lastMult = mult; G.lastBreak = G.htime;
  pop(br.x, br.h + 0.4, br.z, "+" + br.pts * mult, mult > 2 ? "hot" : "");
  if (!br.src) { spawnFrag(br.x, br.z, br.kind === "S" ? 3 : 1); G.oubli = Math.max(0, G.oubli - (br.kind === "S" ? 0.09 : br.crate ? 0.07 : 0.035)); }
  if (br.kind === "S") { slowmo(0.3, 0.07); say(G.R.says[br.word], "stone", 3); snd("flash", 0.5); cameraFlash(); }
  const left = G.bricks.filter(b => b.alive && !b.unb && !b.src).length;
  if (left === 3) say(line("left3"), "left3", 60);
  if (left === 1) say(line("last"), "last", 60);
  if (left === 0) { slowmo(0.12, 0.55); look.flash = 0.6; shake = 0.8; }
  if (br.src) { // effet domino : un seau renversé entraîne les briques voisines
    hint("Effet domino ! Une décision en entraîne d'autres.", 2.2); snd("bois", 1, 0.7); snd("ooh", 0.6); cheer(); say(line("regen"), "regen", 10);
    G.bricks.filter(o => o.alive && !o.unb && !o.src && Math.hypot(o.x - br.x, o.z - br.z) < 1.9).forEach((o, k) => setTimeout(() => { if (o.alive && G.state === "play" && G.bricks.includes(o)) { o.hp = 1; damage(o); } }, 90 + k * 90));
  }
  if (br.crate && G.discLeft.length) discover(G.discLeft.shift());
  else if (Math.random() < (br.crate ? 1 : 0.14)) dropCoin(br.x, br.z);
}
function spark(x, z, col) { puff(x, z, col, 3, 0.4); }

function dropCoin(x, z) {
  const tot = POWERS.reduce((s, p) => s + p.w, 0); let r = Math.random() * tot, p = POWERS[0];
  for (const q of POWERS) { r -= q.w; if (r <= 0) { p = q; break; } }
  const side = new THREE.MeshStandardMaterial({ color: p.bad ? 0x7d2026 : 0xb8913f, metalness: 1, roughness: 0.3 });
  const face = new THREE.MeshStandardMaterial({ map: coinTex(p.id), metalness: 0.6, roughness: 0.35 });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 32), [side, face, face]);
  m.rotation.x = Math.PI / 2; m.position.set(0, 0.55, 0); m.castShadow = true;
  const holder = new THREE.Group(); holder.add(m); holder.position.set(x, 0, z); scene.add(holder);
  G.coins.push({ m: holder, x, z, p });
}
function power(p) {
  G.score += 100;
  snd(p.bad ? "malus" : "bonus", 0.9);
  hint(p.name + (p.bad ? " : les commandes sont inversées !" : ""), 2);
  snd(p.bad ? "pouet" : "sifflet", 0.6);
  if (p.id === "multi") {
    const src = G.balls.find(b => !b.stuck) || G.balls[0];
    [-0.45, 0.45].forEach(d => { const nb = makeBall(), sp = speed(), a = Math.atan2(src.vx || 0.01, -(src.vz || -1)) + d; nb.x = src.x; nb.z = src.z; nb.stuck = false; nb.vx = Math.sin(a) * sp; nb.vz = -Math.abs(Math.cos(a) * sp); G.balls.push(nb); });
  } else if (p.id === "life") G.lives = Math.min(5, G.lives + 1);
  else G.fx[p.id] = p.dur;
}

/* ---------- boss ---------- */
function stepBoss(dt) {
  const B = G.boss, fx = G.fx, ht = G.htime;
  B.x = Math.sin(ht * (B.phase === 2 ? 0.75 : 0.5)) * 4.2; B.g.position.x = B.x;
  B.core.rotation.y += dt * (B.phase === 2 ? 1.6 : 0.8);
  B.flash = Math.max(0, B.flash - dt * 3); B.core.material.emissiveIntensity = 1 + B.flash * 4;
  B.light.intensity = 14 + Math.sin(tAll * 3) * 4 + B.flash * 30;
  B.shards.forEach((s, k) => { if (!s.alive) return; s.a += dt * (B.phase === 2 ? -1.1 : 0.8) * (fx.slow ? 0.2 : 1); s.m.position.set(Math.cos(s.a) * s.rad, 1.2 + Math.sin(tAll * 2 + k) * 0.2, Math.sin(s.a) * s.rad); s.m.rotation.y += dt * 3; });
  if (!fx.slow) B.shotT -= dt;
  if (B.shotT <= 0) {
    B.shotT = B.phase === 2 ? 1.5 : 2.6;
    const n = B.phase === 2 ? 3 : 1;
    for (let k = 0; k < n; k++) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 0.35), new THREE.MeshBasicMaterial({ color: k % 2 ? 0xff5a6e : 0x9ff3ff }));
      m.position.set(B.x, 0.6, B.z + 1); scene.add(m);
      const tx = rope.x + (k - (n - 1) / 2) * 2.5, d = Math.hypot(tx - B.x, ROPEZ - B.z);
      G.shots.push({ m, x: B.x, z: B.z + 1, vx: (tx - B.x) / d * 6.5, vz: (ROPEZ - B.z) / d * 6.5 });
    }
    snd("cristal", 0.6, 0.6);
  }
  G.shots.forEach(s => {
    if (!fx.slow) { s.x += s.vx * dt; s.z += s.vz * dt; }
    s.m.position.set(s.x, 0.6 + Math.sin(tAll * 20) * 0.05, s.z); s.m.rotation.x += dt * 6; s.m.rotation.y += dt * 4;
    if (Math.random() < 0.15) s.m.material.color.set(Math.random() < 0.5 ? 0xff5a6e : 0x9ff3ff);
    if (s.z > ROPEZ - 0.3 && s.z < ROPEZ + 0.4 && Math.abs(s.x - rope.x) < rope.w / 2 && G.fx.immune) { s.dead = true; spark(s.x, s.z, 0xff9cc4); }
    else if (s.z > ROPEZ - 0.3 && s.z < ROPEZ + 0.4 && Math.abs(s.x - rope.x) < rope.w / 2) { s.dead = true; G.fx.glitch = 4; shake = 0.5; look.glitch = 0.9; snd("malus"); hint("Glitch ! Le cordon rétrécit.", 1.6); say(line("glitch"), "glitch", 12); }
    if (s.z > 11) s.dead = true;
  });
  G.shots = G.shots.filter(s => { if (s.dead) scene.remove(s.m); return !s.dead; });
}
function bossHit(b) {
  const B = G.boss;
  for (const s of B.shards) {
    if (!s.alive) continue;
    const sx = B.x + Math.cos(s.a) * s.rad, sz = B.z + Math.sin(s.a) * s.rad;
    if (circleBounce(b, sx, sz, 0.32)) { s.alive = false; B.g.remove(s.m); G.score += 40; G.combo++; snd("cristal", 0.7, 1.3); shatter(sx, sz, s.m.material, 6, 1.2, 0.8); return true; }
  }
  if (circleBounce(b, B.x, B.z, B.r)) {
    B.hp--; B.flash = 1; G.score += 80; shake = 0.35; slowmo(0.35, 0.05); pop(B.x, 3.4, B.z, "+80", "hot"); if (B.hp === 3) say(line("bossLow")); snd("cristal", 1, 0.8); shatter(B.x, B.z, B.core.material, 5, 2, 0.8);
    if (B.phase === 1 && B.hp <= B.max / 2) { B.phase = 2; makeShards(BALANCE.bossPhase2Shards, 2.9); hint("Le cristal se défend : deuxième phase !", 2.5); say(line("boss2")); look.glitch = 1.2; slowmo(0.3, 0.2); }
    if (B.hp <= 0) bossDown();
    return true;
  }
  return false;
}
function bossDown() {
  const B = G.boss; G.state = "exhibit";
  G.shots.forEach(s => scene.remove(s.m)); G.shots = [];
  for (let k = 0; k < 6; k++) setTimeout(() => { shatter(B.x + rnd(-1, 1), B.z + rnd(-1, 1), B.core.material, 14, 3, 1.6); snd("cristal", 1, rnd(0.6, 1.4)); shake = 0.6; }, k * BALANCE.bossDefeatMs / 6);
  setTimeout(() => { scene.remove(B.g); G.boss = null; roomCleared(true); }, BALANCE.bossDefeatMs);
}

/* ---------- vie, fin de salle ---------- */
function loseLife() {
  snd("perdu", 0.9); shake = 0.4;
  if (!G.easy) G.lives--;
  G.fx = {};
  if (G.lives > 0) { serve(); hint(G.easy ? "La lanterne revient." : `Plus que ${G.lives} billet${G.lives > 1 ? "s" : ""}.`, 2); say(line("lost"), "lost", 5); snd("trombone", 0.7); G.lostAt = G.htime; return; }
  gameOver();
}
function oubliHit() {
  snd("alerte", 0.9); look.glitch = 1.4; shake = 0.7; G.oubli = 0.4;
  if (!G.easy) G.lives--;
  say(line(G.easy ? "oubliFree" : "oubliHit"));
  if (G.lives <= 0) gameOver();
}
function gameOver() {
  clearAssist();
  G.state = "over"; document.body.classList.remove("is-playing");
  cartel("center", `<p class="k">Le musée ferme ses portes</p><h2>Le gardien vous <em>raccompagne</em>…</h2>
    <p>L'Oubli a gagné cette salle. Pas la nuit.</p><p class="small">${G.score} souvenirs sauvés.</p>
    <div class="row"><button class="g-btn" data-a="retry">Retenter la salle</button><button class="g-btn ghost" data-a="title">Écran titre</button></div>`);
}
function roomCleared(boss) {
  if (G.state === "clear") return;
  clearAssist();
  G.state = "exhibit"; document.body.classList.remove("is-playing"); renderInv(); G.fx = {}; cheer(); snd("bravo", 0.7);
  // il reste des découvertes ? elles sont dans l'objet exposé
  while (G.discLeft.length) discover(G.discLeft.shift(), true);
  G.balls.forEach(removeBall); G.balls = []; G.coins.forEach(c => scene.remove(c.m)); G.coins = [];
  G.score += 300; G.mem = 1; G.oubli = 0; hud(true); snd("victoire", 0.9); MA("chime");
  guide.q = []; say(G.R.win);
  if (G.vit) { const V = G.vit; V.revealT = 0; camGoal.pos.set(V.x + 1.2, 3.6, V.z + 7.4); camGoal.look.set(V.x + 1.0, 2.1, V.z); }
  else { camGoal.pos.set(0, 5, 3); camGoal.look.set(0, 1.6, -6.5); }
  const R = G.R, last = G.room === ROOMS.length - 1, room = G.room;
  setTimeout(() => {
    if (G.room !== room || G.state !== "exhibit") return;
    G.state = "clear"; $("#g-toasts").innerHTML = "";
    if (last) return storyScreen(STORY.length - 1, letterScreen);
    if (window.MUSEE_LIEN?.dedans) return cartel("right", `<p class="k">${R.span} · souvenir restauré</p><h2>${esc(R.inv)}</h2><p>${esc(R.fact)}</p>
      <div class="row"><button class="g-btn" data-a="musee-fin">Voir 2046</button></div>`);
    const got = G.found.filter(d => d.room === G.room);
    cartel("right", `<p class="k">${R.salle} · ${R.span} · souvenir restauré</p><h2>${esc(R.inv)}</h2><p>${esc(R.fact)}</p>
      <p class="g-people"><b>Les humains derrière</b>${esc(R.people)}</p>
      <div class="g-futur"><b>2026 → 2046 · ce que nous avons vu (fiction)</b>${esc(R.futur)}</div>
      <p class="k" style="margin-top:12px">Découvertes de la salle</p><ul class="g-disc">${got.map(d => `<li><b>${d.year}</b>${esc(d.title)}</li>`).join("")}</ul>
      <div class="row"><button class="g-btn" data-a="quick-next">Niveau suivant →</button><button class="g-btn ghost" data-a="door">Quiz et récit</button></div>
      <p class="small">Accès direct : objet récupéré, sans le bonus du quiz.</p>`);
  }, BALANCE.clearDelayMs);
}
/* =====================================================================
 * Le parcours entre les salles : la porte (quiz façon escape game) → l'objet → le chapitre → le voyage
 * ===================================================================== */
const ICON = {
  maps: '<svg viewBox="0 0 40 40"><path d="M20 4c-6 0-10 4.5-10 10 0 7.5 10 20 10 20s10-12.5 10-20c0-5.5-4-10-10-10z" fill="currentColor"/><circle cx="20" cy="14" r="4" fill="#15120f"/></svg>',
  gpu: '<svg viewBox="0 0 40 40"><rect x="3" y="12" width="34" height="16" rx="2" fill="currentColor"/><circle cx="13" cy="20" r="5" fill="#15120f"/><circle cx="27" cy="20" r="5" fill="#15120f"/><path d="M6 28v5M10 28v5M14 28v5M18 28v5" stroke="currentColor" stroke-width="2"/></svg>',
  gavel: '<svg viewBox="0 0 40 40"><path d="M24 6c6 2 9 7 7 12-5-1-9-5-7-12z" fill="currentColor"/><path d="M26 17L10 33" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><rect x="4" y="33" width="16" height="4" rx="1" fill="currentColor"/></svg>',
  arn: '<svg viewBox="0 0 40 40"><rect x="14" y="4" width="12" height="5" rx="1" fill="currentColor"/><path d="M13 10h14v22a4 4 0 0 1-4 4h-6a4 4 0 0 1-4-4z" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M15 21h10v11a2 2 0 0 1-2 2h-6a2 2 0 0 1-2-2z" fill="currentColor"/></svg>',
  cerveau: '<svg viewBox="0 0 40 40"><path d="M20 4a10 10 0 0 0-6 18c1.5 1.2 2 3 2 5h8c0-2 .5-3.8 2-5A10 10 0 0 0 20 4z" fill="currentColor"/><rect x="15" y="29" width="10" height="3" fill="currentColor"/><rect x="16" y="33" width="8" height="3" rx="1" fill="currentColor"/></svg>'
};
function renderInv() {
  const el = $("#g-inv"); if (!G || !G.inv.length) { el.hidden = true; return; }
  el.hidden = !(G.state === "play" || G.state === "intro" || G.state === "pause");
  el.innerHTML = G.inv.map((id, k) => { const it = ITEMS[id], n = G.charges[id] || 0;
    return `<button type="button" class="g-slot${n ? "" : " used"}" data-pow="${id}" title="${esc(it.power)} : ${esc(it.desc)}" ${n ? "" : "disabled"}><kbd>${k + 1}</kbd>${ICON[id]}<span>${esc(it.power)}</span><i>${n ? "×" + n : "utilisé"}</i></button>`; }).join("");
}
function refillCharges() { G.charges = {}; G.inv.forEach(id => { G.charges[id] = G.R && G.R.boss ? 2 : 1; }); renderInv(); }
function usePower(id) {
  if (!G || G.state !== "play" || !G.charges[id]) return;
  G.charges[id]--; G.flags.used = true; renderInv();
  snd("sifflet", 0.7); fovKick = 4; look.flash = 0.25;
  guide.q = []; say(line(id));
  pop(rope.x, 1.6, ROPEZ - 0.6, ITEMS[id].power + " !", "pow");
  if (id === "maps") G.fx.route = 10;
  if (id === "gpu") { launch(); multiBall(); }
  if (id === "gavel") gavelStrike();
  if (id === "arn") { G.fx.immune = 12; G.fx.glitch = 0; }
  if (id === "cerveau") { G.fx.slow = 8; G.fx.brain = 8; }
}
function multiBall() {
  const src = G.balls.find(b => !b.stuck) || G.balls[0]; if (!src) return;
  [-0.45, 0.45].forEach(d => { const nb = makeBall(), sp = speed(), a = Math.atan2(src.vx || 0.01, -(src.vz || -1)) + d; nb.x = src.x; nb.z = src.z; nb.stuck = false; nb.vx = Math.sin(a) * sp; nb.vz = -Math.abs(Math.cos(a) * sp); G.balls.push(nb); });
}
// le marteau de la COP21 tombe du plafond et adopte toute une rangée
const gavelFx = { g: null, t: -1, row: [] };
function gavelStrike() {
  const alive = G.bricks.filter(b => b.alive && !b.unb && !b.src);
  if (G.boss) { gavelFx.row = []; }
  else { if (!alive.length) return; const zMax = Math.max(...alive.map(b => b.z)); gavelFx.row = alive.filter(b => Math.abs(b.z - zMax) < 0.5); }
  if (!gavelFx.g) {
    const g = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ color: 0x6b4527, roughness: 0.5 });
    const leaf = new THREE.Shape(); leaf.moveTo(0, -1); leaf.quadraticCurveTo(1, 0, 0, 1.2); leaf.quadraticCurveTo(-1, 0, 0, -1);
    const head = new THREE.Mesh(new THREE.ExtrudeGeometry(leaf, { depth: 0.6, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.1 }), new THREE.MeshStandardMaterial({ color: 0x3f9b4f, roughness: 0.35, emissive: 0x0d3316 }));
    head.rotation.x = Math.PI / 2; head.position.set(0, 0, -0.3); head.castShadow = true; g.add(head);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 4, 14), wood); handle.rotation.z = Math.PI / 2; handle.position.x = 2.2; handle.castShadow = true; g.add(handle);
    scene.add(g); gavelFx.g = g;
  }
  const zr = gavelFx.row.length ? gavelFx.row[0].z : (G.boss ? G.boss.z : -6);
  gavelFx.z = zr; gavelFx.t = 0; gavelFx.g.visible = true; gavelFx.hit = false;
}
function updateGavel(dt) {
  if (gavelFx.t < 0 || !gavelFx.g) return;
  gavelFx.t += dt; const t = gavelFx.t, g = gavelFx.g;
  // levé (0 → 0.45 s), frappe (0.45 → 0.6 s), reste, puis remonte
  const ang = t < 0.45 ? -1.2 * ease(t / 0.45) : t < 0.6 ? -1.2 + 1.2 * ((t - 0.45) / 0.15) * 1.25 : 0;
  g.position.set(-1.5, t < 0.6 ? 3.2 : 3.2 + (t - 1.1) * 8 * (t > 1.1), gavelFx.z); g.rotation.set(0, 0, Math.max(-1.2, Math.min(0.25, ang)));
  if (!gavelFx.hit && t >= 0.6) {
    gavelFx.hit = true; snd("marteau", 1); snd("bravo", 0.5); shake = 1.1; look.flash = 0.5; slowmo(0.25, 0.25);
    pop(0, 2.5, gavelFx.z, "ADOPTÉ !", "pow");
    gavelFx.row.forEach((b, k) => setTimeout(() => { if (G.state === "play" && b.alive && G.bricks.includes(b)) { b.hp = 1; damage(b); } }, k * 40));
    if (G.boss) { const B = G.boss; B.shards.forEach(s => { if (s.alive) { s.alive = false; B.g.remove(s.m); } }); B.hp = Math.max(1, B.hp - 2); B.flash = 1; }
    for (let x = -FX + 1; x < FX; x += 1.6) puff(x, gavelFx.z + 0.6, 0x9fe6a8, 2, 0.3);
  }
  if (t > 1.6) { gavelFx.t = -1; g.visible = false; }
}
// l'itinéraire (la carte dans la poche) : on prédit le trajet de la lanterne
let routeLine = null;
function updateRoute() {
  if (!routeLine) {
    routeLine = new THREE.Group();
    routeLine.dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.95 }), 160);
    routeLine.ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.06, 8, 32), new THREE.MeshBasicMaterial({ color: 0x9fd8ff }));
    routeLine.ring.rotation.x = Math.PI / 2; routeLine.add(routeLine.dots, routeLine.ring); scene.add(routeLine);
  }
  if (!G.fx.route || G.state !== "play") { routeLine.visible = false; return; }
  const b = G.balls.find(x => !x.stuck); if (!b) { routeLine.visible = false; return; }
  let x = b.x, z = b.z, vx = b.vx, vz = b.vz; const sp = Math.hypot(vx, vz) || 1, ds = 0.12, pts = [new THREE.Vector3(x, 0.12, z)];
  let n = 0;
  for (let i = 0; i < 420 && n < 5; i++) {
    x += vx / sp * ds; z += vz / sp * ds;
    let hit = false;
    if (x < -FX + BR) { x = -FX + BR; vx = Math.abs(vx); hit = true; }
    if (x > FX - BR) { x = FX - BR; vx = -Math.abs(vx); hit = true; }
    if (z < FAR + BR) { z = FAR + BR; vz = Math.abs(vz); hit = true; }
    if (vz > 0 && z > ROPEZ - BR) { pts.push(new THREE.Vector3(x, 0.12, z)); break; }
    for (const br of G.bricks) {
      if (!br.alive || br.circle) continue;
      const hw = br.w / 2 + BR, hd = br.d / 2 + BR;
      if (Math.abs(x - br.x) < hw && Math.abs(z - br.z) < hd) { const ox = hw - Math.abs(x - br.x), oz = hd - Math.abs(z - br.z); if (ox < oz) vx = x < br.x ? -Math.abs(vx) : Math.abs(vx); else vz = z < br.z ? -Math.abs(vz) : Math.abs(vz); hit = true; break; }
    }
    if (hit) { n++; pts.push(new THREE.Vector3(x, 0.12, z)); }
  }
  pts.push(new THREE.Vector3(x, 0.12, z));
  // des points lumineux qui défilent le long du trajet prévu, et un anneau là où la lanterne arrivera
  const m4 = new THREE.Matrix4(), step = 0.38, off = (tAll * 1.6) % step; let k = 0, acc = -off;
  for (let i = 1; i < pts.length && k < 160; i++) {
    const a = pts[i - 1], c = pts[i], L = a.distanceTo(c);
    while (acc + step <= L && k < 160) { acc += step; const t = acc / L; m4.makeTranslation(a.x + (c.x - a.x) * t, 0.14, a.z + (c.z - a.z) * t); routeLine.dots.setMatrixAt(k++, m4); }
    acc -= L;
  }
  routeLine.dots.count = k; routeLine.dots.instanceMatrix.needsUpdate = true;
  routeLine.ring.position.set(x, 0.14, z); routeLine.ring.scale.setScalar(1 + Math.sin(tAll * 8) * 0.15);
  routeLine.visible = true;
}
// la barrière d'immunité (le flacon d'ARN messager)
const shield = new THREE.Mesh(new THREE.BoxGeometry(FX * 2, 0.9, 0.08), new THREE.MeshBasicMaterial({ color: 0xff9cc4, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
shield.position.set(0, 0.45, ROPEZ + 0.75); scene.add(shield);

/* ---------- la porte verrouillée : un quiz sur la salle qu'on vient de restaurer ---------- */
function doorScreen() {
  const R = G.R, Q = R.quiz; G.quizTries = 0; G.state = "door";
  const body = Q.type === "code"
    ? `<div class="g-lock" id="g-lock">${[0, 1, 2, 3].map(i => `<div class="g-wheel"><button type="button" data-a="up" data-i="${i}" aria-label="chiffre suivant">▲</button><b data-d="${i}">0</b><button type="button" data-a="down" data-i="${i}" aria-label="chiffre précédent">▼</button></div>`).join("")}</div>
       <div class="row"><button class="g-btn" data-a="code">Ouvrir le cadenas</button></div>`
    : `<div class="g-answers">${Q.a.map((a, i) => i).sort(() => Math.random() - 0.5).map((i, p) => `<button type="button" class="g-ans" data-a="ans" data-i="${i}"><b>${"ABCD"[p]}</b>${esc(Q.a[i])}</button>`).join("")}</div>`;
  cartel("center", `<p class="k">🔒 La porte de la salle suivante est verrouillée</p><h2>Question du <em>conservateur</em></h2>
    <p>${esc(Q.q)}</p>${body}<p class="small" id="g-qmsg">Bonne réponse : un billet en plus. Mauvaise réponse : pas grave, ici personne n'est laissé de côté.</p>`);
  snd("porte", 0.6);
}
function answer(ok) {
  const msg = $("#g-qmsg"), card = $(".g-cartel");
  if (ok) {
    snd("ding", 0.9); snd("bravo", 0.6); say(line("quizOk")); cheer();
    G.lives = Math.min(5, G.lives + 1); G.score += 500; hud(true);
    if (msg) msg.innerHTML = "<b>Bonne réponse !</b> +1 billet · +500 souvenirs. La porte s'ouvre…";
    setTimeout(itemScreen, BALANCE.quizDelayMs);
  } else {
    G.quizTries++; snd("buzz", 0.7); card && card.classList.remove("shake"); void (card && card.offsetWidth); card && card.classList.add("shake");
    if (G.quizTries >= 2) { say(line("quizGive")); if (msg) msg.innerHTML = "La porte s'ouvre quand même. Ici, personne n'est laissé de côté."; setTimeout(itemScreen, BALANCE.quizDelayMs); }
    else { say(line("quizKo")); if (msg) msg.innerHTML = "<b>Pas tout à fait.</b> Encore un essai. Indice : relisez les cartels de la salle."; }
  }
}
function itemScreen() {
  const id = G.R.item; if (!id) return storyScreen(G.room + 1, () => travel(G.room + 1));
  if (!G.inv.includes(id)) G.inv.push(id);
  const it = ITEMS[id], k = G.inv.indexOf(id) + 1;
  G.state = "item"; snd("decouverte", 0.9); say(line("item"));
  cartel("center", `<p class="k">Objet récupéré · ${esc(it.from)}</p>
    <div class="g-item"><div class="g-item-ico">${ICON[id]}</div><div><h2>${esc(it.name)}</h2>
    <div class="g-mech g-goalbox"><b>Pouvoir</b><span><b style="color:inherit;letter-spacing:0;text-transform:none;font:600 16px var(--serif)">${esc(it.power)}</b> : ${esc(it.desc)}</span></div>
    <p class="small">Dans la salle suivante : touche <kbd>${k}</kbd>, ou cliquez sur l'objet dans l'inventaire en bas de l'écran. Une utilisation par salle.</p></div></div>
    <div class="row"><button class="g-btn" data-a="story">Continuer la visite →</button></div>`);
}

/* ---------- les chapitres : le conservateur raconte, ligne après ligne ---------- */
let storyNext = null, storyT = 0;
function storyScreen(idx, next) {
  const c = STORY[idx]; if (!c) return next();
  clearCartel(); G && (G.state = "story"); storyNext = next;
  ["#g-hud", "#g-obj", "#g-inv"].forEach(s => { $(s).hidden = true; }); $("#g-guide").classList.add("off");
  const el = $("#g-story"); el.hidden = false;
  el.innerHTML = `<div class="g-story-in"><p class="k">${esc(c.k)}</p><div class="g-st"></div><div class="row"><button class="g-btn" data-a="story-go" hidden>Continuer →</button><button class="g-btn ghost" data-a="story-go">Passer</button></div></div>`;
  const box = el.querySelector(".g-st"); let i = 0;
  const nextLine = () => {
    if (el.hidden) return;
    if (i >= c.t.length) { const b = el.querySelector("[data-a=story-go][hidden]"); if (b) { b.hidden = false; b.nextElementSibling.hidden = true; b.focus(); } return; }
    const t = c.t[i++], p = document.createElement("p"); box.appendChild(p);
    const voiced = speak(t); let n = 0;
    const iv = setInterval(() => { n += 2; p.textContent = t.slice(0, n); if (n >= t.length) clearInterval(iv); }, 24);
    storyT = setTimeout(nextLine, Math.max(1800, t.length * (voiced ? 66 : 45)));
  };
  setTimeout(nextLine, 500);
}
function endStory() { clearTimeout(storyT); stopVoice(); $("#g-story").hidden = true; const n = storyNext; storyNext = null; n && n(); }

/* ---------- la sortie : une lettre à 2046 ---------- */
function letterScreen() {
  G.state = "letter"; clearCartel(); ["#g-hud", "#g-obj", "#g-inv"].forEach(s => { $(s).hidden = true; });
  const secs = Math.round((performance.now() - G.t0) / 1000), best = Math.max(G.best, G.score);
  localStorage.setItem("musee-mure-best", best);
  MA("reveal"); say(line("letter"));
  camGoal.pos.set(0, 6, 12); camGoal.look.set(0, 2, -6);
  const saved = JSON.parse(localStorage.getItem("musee-lettres") || "[]");
  const wall = [...saved.slice(-3).map(l => `${l.msg} — ${l.date}`), ...LETTERS].slice(0, 4);
  cartel("center", `<p class="k">Dernière salle · celle que personne n'a encore construite</p><h2>Une lettre à <em>2046</em></h2>
    <div class="g-stats"><div><b>${G.score}</b><span>souvenirs</span></div><div><b>${G.found.length}</b><span>découvertes</span></div><div><b>${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}</b><span>visite</span></div></div>
    <p class="k" style="margin-top:12px">1 · Choisissez votre carte d'action</p>
    <div class="g-cards">${CARDS.map((c, i) => `<label class="g-card"><input type="radio" name="g-card" value="${c.id}" ${i ? "" : "checked"}><span>${esc(c.t)}<small>${esc(c.room)}</small></span></label>`).join("")}</div>
    <p class="k">2 · Écrivez à 2046 — sans IA</p>
    <textarea id="g-msg" maxlength="240" rows="3" placeholder="Cher futur…"></textarea>
    <label class="g-check"><input type="checkbox" id="g-human"> <span>J'ai écrit ce message moi-même, sans IA. Il recevra le tampon <b>100 % humain</b> et ira au coffre-fort de la pensée humaine.</span></label>
    <div class="row"><button class="g-btn" data-a="seal">Sceller ma lettre</button><button class="g-btn ghost" data-a="title">Écran titre</button></div>
    <details class="g-wall"><summary>Le mur des lettres</summary><ul>${wall.map(w => `<li>${esc(w)}</li>`).join("")}</ul></details>`);
}
function sealLetter() {
  const msg = ($("#g-msg").value || "").trim(), human = $("#g-human").checked, card = CARDS.find(c => c.id === (document.querySelector("[name=g-card]:checked") || {}).value) || CARDS[0];
  if (!msg) { $("#g-msg").focus(); $("#g-msg").placeholder = "Écrivez au moins un mot à 2046…"; snd("buzz", 0.5); return; }
  const date = new Date().toLocaleDateString("fr-FR");
  const saved = JSON.parse(localStorage.getItem("musee-lettres") || "[]"); saved.push({ msg, card: card.id, date, human }); localStorage.setItem("musee-lettres", JSON.stringify(saved.slice(-30)));
  const c = document.createElement("canvas"); c.width = 1200; c.height = 560; const x = c.getContext("2d");
  x.fillStyle = "#efe6d2"; x.fillRect(0, 0, 1200, 560);
  x.fillStyle = "#8e1b22"; x.fillRect(0, 0, 1200, 70); x.fillRect(900, 70, 4, 490);
  x.fillStyle = "#efe6d2"; x.font = "600 26px Inter, sans-serif"; x.fillText("MUSÉE DES RÉUSSITES DE L'HUMANITÉ · BILLET D'ENTRÉE", 40, 46);
  x.fillStyle = "#1d1812"; x.font = "700 64px 'Cormorant Garamond', Georgia, serif"; x.fillText("2026 → 2046", 40, 150);
  x.font = "italic 500 30px 'Cormorant Garamond', Georgia, serif"; x.fillStyle = "#6d5a3a"; x.fillText("Ma carte d'action : " + card.t, 40, 200);
  x.fillStyle = "#1d1812"; x.font = "500 34px 'Cormorant Garamond', Georgia, serif";
  let line2 = "", y = 270; ("« " + msg + " »").split(" ").forEach(w => { if (x.measureText(line2 + w).width > 820) { x.fillText(line2, 40, y); y += 42; line2 = ""; } line2 += w + " "; }); x.fillText(line2, 40, y);
  x.font = "500 20px Inter, sans-serif"; x.fillStyle = "#6d604c"; x.fillText(`${date} · ${G.score} souvenirs sauvés · Le Musée muré`, 40, 520);
  x.save(); x.translate(1050, 300); x.rotate(-0.25); x.strokeStyle = human ? "#8e1b22" : "#9c927f"; x.fillStyle = x.strokeStyle; x.lineWidth = 6; x.beginPath(); x.arc(0, 0, 105, 0, 7); x.stroke(); x.lineWidth = 2; x.beginPath(); x.arc(0, 0, 90, 0, 7); x.stroke();
  x.textAlign = "center"; x.font = "800 40px Inter, sans-serif"; x.fillText(human ? "100 %" : "SCELLÉ", 0, -2); x.font = "700 22px Inter, sans-serif"; x.fillText(human ? "HUMAIN" : "2026", 0, 30); x.restore();
  const url = c.toDataURL("image/png");
  snd("marteau", 0.8); snd("bravo", 0.8); cheer(); say(line("bye"));
  cartel("center", `<p class="k">Lettre scellée${human ? " · tampon 100 % humain" : ""}</p><h2>Votre billet <em>2026 → 2046</em></h2>
    <img class="g-ticket" src="${url}" alt="Votre billet de musée : ${esc(msg)}">
    <p class="small">Votre lettre est rangée dans le coffre-fort de la pensée humaine de ce navigateur.</p>
    <div class="row"><a class="g-btn" href="${url}" download="billet-musee-2046.png">Télécharger mon billet</a><button class="g-btn ghost" data-a="title">Écran titre</button><button class="g-btn ghost" data-a="again">Revisiter</button></div>`);
}

function discover(d, quiet) {
  G.found.push({ ...d, room: G.room }); G.score += 150;
  if (!quiet) snd("decouverte", 0.9);
  const el = document.createElement("div"); el.className = "g-toast";
  el.innerHTML = `<p class="k"><span>Découverte</span><span>${d.year}</span></p><h3>${esc(d.title)}</h3><p>${esc(d.text)}</p>`;
  $("#g-toasts").appendChild(el); setTimeout(() => el.remove(), 4800);
}

/* =====================================================================
 * Écrans, HUD, commandes
 * ===================================================================== */
function cartel(pos, html) {
  $("#g-layer").innerHTML = `<div class="g-cartel g-pos-${pos}">${html}</div>`;
  const b = $("#g-layer .g-btn"); if (b) setTimeout(() => b.focus(), 60);
}
function clearCartel() { $("#g-layer").innerHTML = ""; }
let hintT = 0;
function hint(txt, sec = 2) { const h = $("#g-hint"); h.textContent = txt; h.hidden = false; h.style.animation = "none"; void h.offsetWidth; h.style.animation = ""; clearTimeout(hintT); hintT = setTimeout(() => { h.hidden = true; }, sec * 1000); }
let comboT = 0;
function comboText(m) { const c = $("#g-combo"); c.textContent = `combo ×${m}`; clearTimeout(comboT); comboT = setTimeout(() => { c.textContent = ""; }, 1200); }
let hudN = 0;
function hud(force) {
  if (!force && hudN++ % 5) return;
  $("#g-score").textContent = G.score.toLocaleString("fr-FR");
  $("#g-lives").innerHTML = G.easy ? `<span style="font:italic 15px var(--serif);color:var(--muted)">entrée libre</span>` : "<i></i>".repeat(Math.max(0, G.lives));
  const R = G.R, m = Math.round((G.mem || 0) * 100);
  $("#g-mem").style.width = m + "%"; $("#g-memp").textContent = m + " %";
  $("#g-oub").style.width = Math.round(clamp(G.oubli, 0, 1) * 100) + "%";
  $("#g-obj").classList.toggle("danger", G.oubli > 0.7);
  $("#g-memlabel").textContent = R && R.boss ? "Cristal brisé" : "Souvenir reconstitué";
  $("#g-fx").innerHTML = Object.keys(G.fx).map(k => { if (k === "slow" && G.fx.brain) return ""; const p = POWERS.find(x => x.id === k); const n = p ? p.name : ({ route: "Itinéraire", immune: "Immunité", brain: "Cerveau humain", glitch: "Glitch" })[k] || k; return `<span class="${(p && p.bad) || k === "glitch" ? "bad" : ""}">${n} ${Math.ceil(G.fx[k])}</span>`; }).join("");
}

// voyage vers une salle : le tunnel du temps, puis la salle
function travel(i) {
  const R = ROOMS[i], from = i === 0 ? 2026 : ROOMS[i - 1].year, col0 = i === 0 ? 0xd9b76c : ROOMS[i - 1].accent;
  clearAssist();
  clearCartel(); G.state = "warp"; document.body.classList.remove("is-playing");
  $("#g-hud").hidden = true; $("#g-obj").hidden = true; $("#g-inv").hidden = true; $("#g-guide").classList.add("off");
  timeTravel(from, R.year, col0, R.accent, `${R.salle} · ${R.name}`, () => enterRoom(i, true));
}
function quickNext() {
  if (G.room >= ROOMS.length - 1) return;
  if (G.R.item && !G.inv.includes(G.R.item)) G.inv.push(G.R.item);
  if (gavelFx.g) gavelFx.g.visible = false;
  gavelFx.t = -1; gavelFx.row = [];
  clearTimeout(guide.hideT); clearInterval(guide.iv); guide.q = []; guide.busy = false; stopVoice();
  clearTimeout(hintT); $("#g-hint").hidden = true;
  travel(G.room + 1);
}
function enterRoom(i, viaWarp) {
  clearCartel();
  const show = () => {
    buildRoom(i);
    const R = ROOMS[i];
    $("#g-hud").hidden = false; $("#g-obj").hidden = false;
    $("#g-salle").textContent = R.salle; $("#g-year").textContent = R.year; $("#g-era").textContent = R.name;
    $("#g-goal").textContent = R.goal; hudN = 0; hud();
    if (viaWarp) camera.position.set(0, 30, 34); else camera.position.set(0, 4, 26);
    camGoal.pos.copy(CAM.play.pos); camGoal.look.copy(CAM.play.look);
    $("#g-fade").classList.add("off"); snd("porte", 0.8); shake = 0.4;
    G.state = "intro"; renderInv();
    setTimeout(() => { if (G.room !== i || G.state !== "intro") return; cartel("room", `<p class="k">${R.salle} · ${R.span}</p><h2>${esc(R.name)}</h2>
      <div class="g-mech g-goalbox"><b>Objectif</b><span>${esc(R.goal)}</span></div>
      <p class="g-why">${esc(R.why)}</p>
      <div class="g-mech"><b>${i === 0 ? "Règle" : R.boss ? "Danger" : "Nouveau"}</b><span>${esc(R.mech)}</span></div>
      <p class="small">L'<b>Oubli</b> monte pendant que la lanterne roule : chaque mur brisé le repousse. S'il atteint le bout, vous perdez un billet.</p>
      <div class="row"><button class="g-btn" data-a="go">${R.boss ? "Affronter l'Oubli" : "Briser les murs"}</button></div>`); }, viaWarp ? BALANCE.introDelayMs : 0);
  };
  if (viaWarp) show();
  else { $("#g-fade").classList.remove("off"); setTimeout(show, BALANCE.fadeDelayMs); }
}

function startPlay() {
  clearCartel(); G.state = "play"; document.body.classList.add("is-playing"); hint("Clic ou Espace pour lancer la lanterne", 2.5);
  guide.q = []; if (G.room === 0) say(line("play")); G.R.guide.forEach(l => say(l));
  renderInv();
}

function resetGame(fade) { if (G) clearRoom(); G = newGame(fade === "off", fade); G.fade = fade || "normal"; }
function titleScreen() {
  document.body.classList.remove("is-playing");
  clearTimeout(guide.hideT); clearInterval(guide.iv); guide.q = []; guide.busy = false; stopVoice();
  clearTimeout(hintT); $("#g-hint").hidden = true; $("#g-guide").classList.add("off");
  $("#g-story").hidden = true; $("#g-inv").hidden = true; $("#g-toasts").innerHTML = "";
  resetGame(false); G.state = "title";
  buildRoom(0); G.state = "title";
  $("#g-hud").hidden = true; $("#g-obj").hidden = true;
  const fromSite = location.hash === "#depuis-le-site";
  cartel("title", `<p class="k">Musée des Réussites de l'Humanité · Nocturne</p>
    <h1>Le Musée <em>muré</em></h1>
    <p>${fromSite ? "Vous venez de casser un site… et vous êtes tombé de l'autre côté de l'écran. " : ""}Cette nuit, l'Oubli a muré les salles du musée, de 2006 jusqu'à 2046. Derrière chaque mur, une invention qui a changé nos vies.</p>
    <p><em>Brisez les murs. Rendez la mémoire.</em></p>
    <fieldset class="g-fade-set"><legend>Mémoire qui s'efface</legend>
      <label><input type="radio" name="g-fade" value="normal" ${RM ? "" : "checked"}> Normale</label>
      <label><input type="radio" name="g-fade" value="lente"> Lente</label>
      <label><input type="radio" name="g-fade" value="off" ${RM ? "checked" : ""}> Désactivée <small>(lanterne plus lente, aucun billet perdu)</small></label>
    </fieldset>
    <p class="small">Notre musée est pressé, mais personne n'est laissé de côté. <a href="studio.html" style="color:inherit">Studio : enregistrer la voix du conservateur</a></p>
    <div class="row"><button class="g-btn" data-a="start">Entrer avec le son</button><button class="g-btn ghost" data-a="start-mute">Sans le son</button></div>
    <p class="g-keys" style="margin-top:14px">Souris, doigt ou <kbd>←</kbd> <kbd>→</kbd> pour le cordon · <kbd>Espace</kbd> lancer · <kbd>P</kbd> pause · <kbd>N</kbd> niveau suivant</p>`);
  $("#g-fade").classList.add("off");
}

document.addEventListener("click", e => {
  const b = e.target.closest("[data-a]"); if (!b) return;
  const a = b.dataset.a;
  if (a === "start" || a === "start-mute") {
    const fade = (document.querySelector("[name=g-fade]:checked") || {}).value || "normal";
    audio(); muted = a === "start-mute"; Voix.muted = muted;
    MA("setEnabled", !muted);
    $("#g-snd").setAttribute("aria-pressed", String(!muted));
    resetGame(fade); storyScreen(0, () => travel(0));
  }
  else if (a === "go") startPlay();
  else if (a === "musee-fin") { b.disabled = true; $("#g-fade").classList.remove("off"); MA("setEnabled", false); setTimeout(() => MUSEE.fini({ casses: G.score }), 700); }
  else if (a === "next") travel(G.room + 1);
  else if (a === "quick-next" && G.state === "clear") quickNext();
  else if (a === "door") doorScreen();
  else if (a === "ans") { document.querySelectorAll(".g-ans").forEach(x => x.disabled = true); const ok = +b.dataset.i === G.R.quiz.ok; b.classList.add(ok ? "ok" : "ko"); answer(ok); if (!ok && G.quizTries < 2) setTimeout(() => document.querySelectorAll(".g-ans").forEach(x => { if (!x.classList.contains("ko")) x.disabled = false; }), 600); }
  else if (a === "up" || a === "down") { const d = document.querySelector(`[data-d="${b.dataset.i}"]`); d.textContent = (+d.textContent + (a === "up" ? 1 : 9)) % 10; snd("rebord", 0.4); }
  else if (a === "code") { const code = [...document.querySelectorAll("[data-d]")].map(d => d.textContent).join(""); answer(code === G.R.quiz.code); }
  else if (a === "story") storyScreen(G.room + 1, () => travel(G.room + 1));
  else if (a === "story-go") endStory();
  else if (a === "seal") sealLetter();
  else if (a === "retry") { G.lives = 3; G.state = "play"; enterRoom(G.room); }
  else if (a === "again") { resetGame(G.fade); travel(0); }
  else if (a === "title") titleScreen();
  else if (a === "resume") { clearCartel(); G.state = "play"; document.body.classList.add("is-playing"); }
});
$("#g-snd").addEventListener("click", () => { audio(); muted = !muted; Voix.muted = muted; if (muted) stopVoice(); MA("setEnabled", !muted); $("#g-snd").setAttribute("aria-pressed", String(!muted)); });
$("#g-voice").addEventListener("click", () => { Voix.on = !Voix.on; if (!Voix.on) stopVoice(); $("#g-voice").setAttribute("aria-pressed", String(Voix.on)); });
$("#g-inv").addEventListener("click", e => { const b = e.target.closest("[data-pow]"); if (b) usePower(b.dataset.pow); });
loadVoices();
$("#g-pause").addEventListener("click", pause);
function pause() {
  if (!G) return;
  if (G.state === "play") { G.state = "pause"; say(line("pause"), "pause", 30); document.body.classList.remove("is-playing"); cartel("center", `<p class="k">Pause</p><h2>Le temps est <em>suspendu</em></h2><div class="row"><button class="g-btn" data-a="resume">Reprendre</button><button class="g-btn ghost" data-a="title">Écran titre</button></div>`); }
  else if (G.state === "pause") { clearCartel(); G.state = "play"; document.body.classList.add("is-playing"); }
}

// la souris se projette sur le sol : le cordon suit exactement le pointeur
const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hitP = new THREE.Vector3(), ndc = new THREE.Vector2();
addEventListener("pointermove", e => {
  input.clientX = e.clientX; input.clientY = e.clientY; assistPointerKnown = true;
  ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  if (ray.ray.intersectPlane(plane, hitP)) input.x = hitP.x;
});
renderer.domElement.addEventListener("pointerleave", () => { assistPointerKnown = false; assistOutline.visible = false; if (G) G.assist.target = null; });
renderer.domElement.addEventListener("pointerdown", e => {
  const block = targetAssistBlock(e.clientX, e.clientY);
  if (block) {
    G.assist.charges--; G.assist.target = null; assistOutline.visible = false; showAssist();
    block.hp = 1; damage(block);
  } else launch();
});
addEventListener("keydown", e => {
  if (!G) return;
  if (e.key === "ArrowLeft") { input.kdir = -1; e.preventDefault(); }
  else if (e.key === "ArrowRight") { input.kdir = 1; e.preventDefault(); }
  else if (e.key === " ") { if (G.state === "play") { launch(); e.preventDefault(); } }
  else if (e.key === "p" || e.key === "P" || e.key === "Escape") pause();
  else if (/^[1-5]$/.test(e.key) && G.inv[+e.key - 1]) usePower(G.inv[+e.key - 1]);
  else if ((e.key === "n" || e.key === "N") && !e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey &&
      !MUSEE.dedans && ["intro", "play", "pause", "clear"].includes(G.state) && G.room < ROOMS.length - 1) {
    const target = e.target;
    if (target instanceof HTMLElement && (target.isContentEditable || target.matches("input, textarea, select"))) return;
    e.preventDefault(); quickNext();
  }
});
addEventListener("keyup", e => { if ((e.key === "ArrowLeft" && input.kdir < 0) || (e.key === "ArrowRight" && input.kdir > 0)) input.kdir = 0; });

function resize() { renderer.setSize(innerWidth, innerHeight); composer.setSize(innerWidth, innerHeight); camera.aspect = warp.cam.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); warp.cam.updateProjectionMatrix(); }
addEventListener("resize", resize); resize();
document.fonts.ready.then(() => { $("#g-loading").classList.add("off");
  if (!MUSEE.dedans) return titleScreen();
  // dans le musée : pas d'écran titre, on entre directement dans la salle « La vie connectée »
  document.body.classList.add("dans-musee"); Voix.synth = false;
  MUSEE.pret(d => {
    const v = d.volumes || {}; muted = v.effets === 0 && v.ambiance === 0; Voix.muted = muted || v.voix === 0;
    try { audio(); MA("setEnabled", !muted); } catch (e) { console.info("Son du défi indisponible :", e.message); }
    $("#g-snd").setAttribute("aria-pressed", String(!muted));
    resetGame("off"); enterRoom(0);
  });
});
const MUSEE = window.MUSEE_LIEN || { dedans: false };
window.jeu = { roomCleared, get G() { return G; }, enterRoom, travel, scene, renderer };
