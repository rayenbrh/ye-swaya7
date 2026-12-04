/* =====================================================================
 * La voix du conservateur — « guide 100 % humain »
 * Ordre de priorité pour chaque réplique :
 *   1. un enregistrement fait dans studio.html (gardé dans ce navigateur, IndexedDB)
 *   2. un fichier listé dans voix/voix.json  ({ "lost_1": "lost_1.webm", ... }) — pour la version hébergée
 *   3. sinon, la synthèse vocale du navigateur (dépannage : elle sonne synthétique)
 * ===================================================================== */
import { TEXT2ID } from "./recit.js";

const urls = {};
let current = null, tts = null;
export const Voix = { on: true, muted: false, synth: true, count: 0 };

export const DB = {
  open() {
    return new Promise((res, rej) => {
      const r = indexedDB.open("musee-voix", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("lignes");
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
  },
  async all() {
    const db = await DB.open();
    return new Promise(res => {
      const out = {}, tx = db.transaction("lignes"), st = tx.objectStore("lignes");
      const c = st.openCursor();
      c.onsuccess = () => { const cur = c.result; if (cur) { out[cur.key] = cur.value; cur.continue(); } else res(out); };
      c.onerror = () => res(out);
    });
  },
  async put(id, blob) { const db = await DB.open(); return new Promise(res => { const tx = db.transaction("lignes", "readwrite"); tx.objectStore("lignes").put(blob, id); tx.oncomplete = res; }); },
  async del(id) { const db = await DB.open(); return new Promise(res => { const tx = db.transaction("lignes", "readwrite"); tx.objectStore("lignes").delete(id); tx.oncomplete = res; }); }
};

export async function loadVoices(base = "voix/") {
  try { const r = await fetch(base + "voix.json"); if (r.ok) { const j = await r.json(); for (const [id, f] of Object.entries(j)) urls[id] = base + f; } } catch (e) { /* pas de fichiers : rien */ }
  try { const all = await DB.all(); for (const [id, blob] of Object.entries(all)) urls[id] = URL.createObjectURL(blob); } catch (e) { /* IndexedDB indisponible */ }
  Voix.count = Object.keys(urls).length;
  return Voix.count;
}

function frenchVoice() {
  const vs = speechSynthesis.getVoices().filter(v => /^fr/i.test(v.lang));
  return vs.find(v => /Thomas|Daniel|Nicolas|Henri|Paul|Rémi|Remi/i.test(v.name)) || vs.find(v => /Google/i.test(v.name)) || vs[0] || null;
}

/* dit une réplique ; renvoie true si une voix est partie */
export function speak(text) {
  if (!Voix.on || Voix.muted || !text) return false;
  stop();
  const id = TEXT2ID[text];
  if (id && urls[id]) { current = new Audio(urls[id]); current.volume = 1; current.play().catch(() => {}); return true; }
  if (!Voix.synth || !("speechSynthesis" in window)) return false;
  tts = new SpeechSynthesisUtterance(text);
  const v = frenchVoice(); if (v) tts.voice = v;
  tts.lang = "fr-FR"; tts.rate = 1.03; tts.pitch = 0.8; tts.volume = 0.95;
  speechSynthesis.speak(tts);
  return true;
}
export function stop() {
  if (current) { current.pause(); current = null; }
  if ("speechSynthesis" in window) speechSynthesis.cancel();
}
if ("speechSynthesis" in window) speechSynthesis.getVoices();
