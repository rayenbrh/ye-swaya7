// The one sound engine. Everything is synthesized with Web Audio: no files to license, nothing to load.
// A small mixer (voice, steps, objects, air, music) into a limiter; one generated reverb per space, crossfaded;
// an air bed per space in layers that can be taken away one by one (the Grand Oubli); a five-note theme.
// Voice files are played through here only (see speak.ts). It starts only after a gesture and pauses with the tab.
import { memory } from './progress'
import { useProgress, useSettings } from './store'
import type { VoiceEffect } from './voices'

let ctx: AudioContext | null = null
let master: GainNode | null = null
const bus: Record<'voice' | 'steps' | 'objects' | 'air' | 'music', GainNode | null> = { voice: null, steps: null, objects: null, air: null, music: null }
let send: GainNode | null = null
let heartTimer: number | null = null
/** 0..1 how alive the pulse is; 0 stops it */
let heartLevel = 1

/** a context can stay "running" with its clock frozen (output device changed, tab in the background):
 *  everything routed through it goes silent. When that happens, throw it away and build a new one. */
let lastTick: { wall: number; t: number } | null = null
let listening = false
function frozen(c: AudioContext) {
  if (c.state !== 'running' || document.hidden) {
    lastTick = null
    return false
  }
  const now = performance.now()
  const was = lastTick
  if (!was || c.currentTime !== was.t) {
    lastTick = { wall: now, t: c.currentTime }
    return false
  }
  return now - was.wall > 1200
}

function ensure(): AudioContext | null {
  if (!useSettings.getState().sound) return null
  if (ctx && frozen(ctx)) {
    try {
      void ctx.close()
    } catch {
      /* already closed */
    }
    ctx = null
    lastTick = null
    reverb = null
    airNodes = []
    currentSpace = ''
  }
  if (!ctx) {
    try {
      ctx = new AudioContext()
      // master limiter: nothing above about −1 dBTP
      const limiter = ctx.createDynamicsCompressor()
      limiter.threshold.value = -8
      limiter.knee.value = 0
      limiter.ratio.value = 20
      limiter.attack.value = 0.003
      limiter.release.value = 0.25
      master = ctx.createGain()
      master.gain.value = 0.7
      master.connect(limiter).connect(ctx.destination)
      for (const k of Object.keys(bus) as (keyof typeof bus)[]) {
        bus[k] = ctx.createGain()
        bus[k]!.connect(master)
      }
      applyVolumes()
      useSettings.subscribe(applyVolumes)
      send = ctx.createGain()
      send.gain.value = 1
      // what makes the space: steps, objects and the voice are sent to the room's reverb
      bus.steps!.connect(send)
      bus.objects!.connect(send)
      bus.voice!.connect(send)
      if (typeof document !== 'undefined' && !listening) {
        listening = true
        document.addEventListener('visibilitychange', () => {
          if (!ctx) return
          if (document.hidden) void ctx.suspend()
          else if (useSettings.getState().sound) void ctx.resume()
        })
      }
    } catch {
      return null
    }
  }
  if (ctx.state === 'suspended' && !document.hidden) void ctx.resume()
  return ctx
}

/** the three volumes of the audio guide: voix, effets, ambiance */
const vol = () => {
  const s = useSettings.getState()
  return { voice: s.volVoice ?? 1, fx: s.volFx ?? 0.8, amb: s.volAmbience ?? 0.7 }
}
let ducked = false
function applyVolumes() {
  if (!ctx) return
  const v = vol()
  const t = ctx.currentTime
  bus.voice?.gain.setTargetAtTime(v.voice, t, 0.05)
  bus.steps?.gain.setTargetAtTime(v.fx, t, 0.05)
  bus.objects?.gain.setTargetAtTime(v.fx, t, 0.05)
  bus.air?.gain.setTargetAtTime(v.amb * (ducked ? 0.5 : 1.2), t, 0.3)
  bus.music?.gain.setTargetAtTime(airLayers > 0 ? v.amb * (ducked ? 0.35 : 0.7) : 0.0001, t, 0.3)
}

export const audioContext = () => ensure()
export const masterOut = () => (ensure() ? bus.voice : null)

function env(g: GainNode, t: number, a: number, peak: number, d: number) {
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a)
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d)
}

function noiseBuffer(c: AudioContext, seconds: number, shape: (i: number, n: number) => number = () => 1) {
  const n = Math.ceil(c.sampleRate * seconds)
  const buf = c.createBuffer(1, n, c.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * shape(i, n)
  return buf
}

// ---------------------------------------------------------------- the voice of each space

interface SpaceSound {
  /** reverb tail, seconds */
  tail: number
  /** reverb level */
  wet: number
  /** tone of the tail */
  bright: number
  air: { freq: number; q: number; vol: number; lfo: number }[]
  /** a far bell now and then */
  bell?: boolean
}

const SPACES: Record<string, SpaceSound> = {
  exterior: { tail: 2.2, wet: 0.18, bright: 1800, air: [{ freq: 380, q: 0.6, vol: 0.05, lfo: 0.07 }, { freq: 1400, q: 0.8, vol: 0.012, lfo: 0.13 }], bell: true },
  hall: { tail: 6, wet: 0.42, bright: 2400, air: [{ freq: 140, q: 0.7, vol: 0.05, lfo: 0.03 }, { freq: 620, q: 1.2, vol: 0.012, lfo: 0.05 }, { freq: 2600, q: 2, vol: 0.004, lfo: 0.11 }], bell: true },
  axone: { tail: 1.2, wet: 0.22, bright: 1200, air: [{ freq: 70, q: 0.9, vol: 0.06, lfo: 0.4 }] },
  room: { tail: 0.7, wet: 0.16, bright: 3000, air: [{ freq: 200, q: 0.7, vol: 0.035, lfo: 0.04 }, { freq: 900, q: 1, vol: 0.008, lfo: 0.09 }] },
  // visit rooms (V3): city, heart→birds, server hum, waves, music box, office silence, gallery applause
  'futur-1': { tail: 1.4, wet: 0.2, bright: 3200, air: [{ freq: 480, q: 0.8, vol: 0.04, lfo: 0.11 }, { freq: 1800, q: 1.4, vol: 0.015, lfo: 0.22 }, { freq: 90, q: 0.6, vol: 0.03, lfo: 0.05 }] },
  'passe-2': { tail: 2.0, wet: 0.18, bright: 1600, air: [{ freq: 52, q: 1.4, vol: 0.045, lfo: 1.35 }, { freq: 2400, q: 0.7, vol: 0.01, lfo: 0.35 }], bell: true },
  'futur-2': { tail: 0.9, wet: 0.14, bright: 4000, air: [{ freq: 110, q: 2.2, vol: 0.05, lfo: 0.55 }, { freq: 880, q: 3, vol: 0.012, lfo: 0.9 }, { freq: 3400, q: 4, vol: 0.004, lfo: 1.6 }] },
  'passe-3': { tail: 3.5, wet: 0.28, bright: 900, air: [{ freq: 90, q: 0.5, vol: 0.055, lfo: 0.08 }, { freq: 220, q: 0.7, vol: 0.03, lfo: 0.12 }, { freq: 700, q: 0.9, vol: 0.01, lfo: 0.18 }] },
  'passe-1': { tail: 1.6, wet: 0.22, bright: 2200, air: [{ freq: 392, q: 6, vol: 0.02, lfo: 0.04 }, { freq: 588, q: 5, vol: 0.012, lfo: 0.06 }, { freq: 160, q: 0.8, vol: 0.025, lfo: 0.05 }] },
  'futur-3': { tail: 0.35, wet: 0.04, bright: 600, air: [] },
  galerie: { tail: 4.5, wet: 0.35, bright: 2800, air: [{ freq: 300, q: 0.6, vol: 0.03, lfo: 0.04 }, { freq: 1200, q: 1, vol: 0.01, lfo: 0.09 }], bell: true },
}

let reverb: { conv: ConvolverNode; gain: GainNode } | null = null
let airNodes: { src: AudioBufferSourceNode; gain: GainNode }[] = []
let airLayers = 3
let bellTimer: number | null = null
let currentSpace = ''

function impulse(c: AudioContext, tail: number, bright: number) {
  // exponential decay of filtered noise, slightly different per channel
  const n = Math.ceil(c.sampleRate * tail)
  const buf = c.createBuffer(2, n, c.sampleRate)
  const k = Math.exp(-1 / (c.sampleRate * (bright / 12000)))
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch)
    let lp = 0
    for (let i = 0; i < n; i++) {
      lp = lp * k + (Math.random() * 2 - 1) * (1 - k)
      d[i] = lp * Math.pow(1 - i / n, 2.2) * 4
    }
  }
  return buf
}

/** Moves the sound into a space: its reverb and its air, crossfaded over `seconds`. */
export function setSpaceSound(space: string, seconds = 2.5) {
  const c = ensure()
  const key = SPACES[space] ? space : space === '' ? '' : 'room'
  if (!c || key === currentSpace) return
  currentSpace = key
  const s = SPACES[key]
  const t = c.currentTime
  // old reverb and air out
  if (reverb) {
    const old = reverb
    old.gain.gain.setTargetAtTime(0.0001, t, seconds / 3)
    setTimeout(() => old.gain.disconnect(), seconds * 1000 + 600)
  }
  airNodes.forEach(({ src, gain }) => {
    gain.gain.setTargetAtTime(0.0001, t, seconds / 3)
    setTimeout(() => {
      try {
        src.stop()
      } catch {
        /* stopped */
      }
      gain.disconnect()
    }, seconds * 1000 + 600)
  })
  airNodes = []
  if (!s) return
  const conv = c.createConvolver()
  conv.buffer = impulse(c, s.tail, s.bright)
  const gain = c.createGain()
  gain.gain.value = 0.0001
  gain.gain.setTargetAtTime(s.wet, t, seconds / 3)
  send!.connect(conv)
  conv.connect(gain).connect(master!)
  reverb = { conv, gain }
  s.air.forEach((a, i) => {
    const src = c.createBufferSource()
    src.buffer = noiseBuffer(c, 4)
    src.loop = true
    const f = c.createBiquadFilter()
    f.type = 'bandpass'
    f.frequency.value = a.freq
    f.Q.value = a.q
    const g = c.createGain()
    g.gain.value = 0.0001
    const vol = i < airLayers ? a.vol : 0.0001
    g.gain.setTargetAtTime(vol, t, seconds / 3)
    // slow change: a breathing LFO on the filter
    const lfo = c.createOscillator()
    lfo.frequency.value = a.lfo
    const depth = c.createGain()
    depth.gain.value = a.freq * 0.25
    lfo.connect(depth).connect(f.frequency)
    lfo.start()
    src.connect(f).connect(g).connect(bus.air!)
    src.start()
    airNodes.push({ src, gain: g })
  })
  if (bellTimer !== null) clearTimeout(bellTimer)
  if (s.bell) {
    const ring = () => {
      if (currentSpace !== key) return
      if (airLayers > 0) bell(0.03)
      bellTimer = window.setTimeout(ring, 18000 + Math.random() * 22000)
    }
    bellTimer = window.setTimeout(ring, 6000)
  }
}

/** The Grand Oubli takes the air away layer by layer: 3 = all, 0 = only the lamp. */
export function setAirLayers(n: number) {
  airLayers = Math.max(0, Math.min(3, n))
  const c = ensure()
  if (!c) return
  const s = SPACES[currentSpace]
  airNodes.forEach(({ gain }, i) => gain.gain.setTargetAtTime(i < airLayers && s ? s.air[i].vol : 0.0001, c.currentTime, 0.8))
  applyVolumes()
}

/** Voice lowers the air and the music by 6 dB, with a soft attack. */
export function duck(on: boolean) {
  const c = ensure()
  if (!c) return
  ducked = on
  applyVolumes()
}

function bell(vol: number) {
  const c = ctx!
  const t = c.currentTime + 0.02
  ;[1, 2.76, 5.4].forEach((m, i) => {
    const o = c.createOscillator()
    const g = c.createGain()
    o.frequency.value = 392 * m
    env(g, t, 0.01, vol / (i + 1), 4 / (i + 1))
    o.connect(g).connect(bus.objects!)
    o.start(t)
    o.stop(t + 4.5)
  })
}

// ---------------------------------------------------------------- the pulse, felt more than heard

function thump(t: number, freq: number, vol: number) {
  const c = ctx!
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = 'sine'
  o.frequency.setValueAtTime(freq, t)
  o.frequency.exponentialRampToValueAtTime(freq * 0.55, t + 0.18)
  env(g, t, 0.02, vol, 0.3)
  o.connect(g).connect(bus.air!)
  o.start(t)
  o.stop(t + 0.4)
}

/** A very low slow pulse. Slightly too regular: it is the fan of a machine (a clue). */
export function startHeartbeat() {
  if (heartTimer !== null || !ensure()) return
  const beat = () => {
    if (!ctx || heartLevel <= 0) return
    const t = ctx.currentTime + 0.05
    thump(t, 48, 0.16 * heartLevel)
    thump(t + 0.3, 42, 0.1 * heartLevel)
  }
  beat()
  heartTimer = window.setInterval(beat, 1400)
}

export function setHeartLevel(v: number) {
  heartLevel = Math.max(0, Math.min(1, v))
}

export function stopAll() {
  if (heartTimer !== null) clearInterval(heartTimer)
  heartTimer = null
  setSpaceSound('', 0.3)
}

/** Kept for the rooms: a room tone is now the air of the space. */
export function roomTone(on: boolean) {
  if (!on) return
  setSpaceSound('room')
}

// ---------------------------------------------------------------- steps, by material, in time with the bob

export type Material = 'stone' | 'terrazzo' | 'carpet' | 'boards' | 'lino' | 'steel' | 'felt' | 'frost'
const MAT: Record<Material, { freq: number; q: number; dur: number; vol: number; click: number }> = {
  stone: { freq: 900, q: 1.2, dur: 0.07, vol: 0.16, click: 2400 },
  terrazzo: { freq: 1300, q: 1.6, dur: 0.06, vol: 0.15, click: 3200 },
  carpet: { freq: 380, q: 0.7, dur: 0.09, vol: 0.09, click: 0 },
  boards: { freq: 520, q: 1.4, dur: 0.1, vol: 0.15, click: 1400 },
  lino: { freq: 1100, q: 1, dur: 0.05, vol: 0.1, click: 4200 },
  steel: { freq: 1700, q: 6, dur: 0.18, vol: 0.12, click: 2800 },
  felt: { freq: 300, q: 0.6, dur: 0.08, vol: 0.06, click: 0 },
  frost: { freq: 2400, q: 0.8, dur: 0.12, vol: 0.08, click: 5000 },
}

/** One step. Five small variations each; quieter when slow. */
export function footstep(material: Material = 'terrazzo', speed = 1) {
  const c = ensure()
  if (!c) return
  const m = MAT[material]
  const v = Math.floor(Math.random() * 5)
  const t = c.currentTime + 0.005
  const s = c.createBufferSource()
  s.buffer = noiseBuffer(c, m.dur, (i, n) => Math.pow(1 - i / n, 3))
  const f = c.createBiquadFilter()
  f.type = 'bandpass'
  f.frequency.value = m.freq * (0.88 + v * 0.06)
  f.Q.value = m.q
  const g = c.createGain()
  g.gain.value = m.vol * Math.min(1, 0.35 + speed * 0.5) * (0.85 + v * 0.06)
  s.connect(f).connect(g).connect(bus.steps!)
  s.start(t)
  if (m.click) {
    const o = c.createOscillator()
    const og = c.createGain()
    o.frequency.value = m.click * (0.95 + v * 0.025)
    env(og, t, 0.002, m.vol * 0.08, 0.015)
    o.connect(og).connect(bus.steps!)
    o.start(t)
    o.stop(t + 0.04)
  }
}

// ---------------------------------------------------------------- the theme: five notes, felt piano

// E4 G4 D5 C5 B4: it never resolves until the office, where it lands on C major
const THEME = [329.63, 392, 587.33, 523.25, 493.88]

function feltNote(f: number, at: number, vol: number, out: AudioNode) {
  const c = ctx!
  const lp = c.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 1400
  const g = c.createGain()
  env(g, at, 0.012, vol, 2.4)
  ;[1, 2, 3].forEach((h, i) => {
    const o = c.createOscillator()
    o.frequency.value = f * h * (1 + i * 0.0008)
    const og = c.createGain()
    og.gain.value = 1 / (h * h)
    o.connect(og).connect(lp)
    o.start(at)
    o.stop(at + 2.6)
  })
  lp.connect(g).connect(out)
}

/** The theme. One more note per restored room (count); complete = the office, resolved on C major. */
export function theme(complete = false, count = 4) {
  const c = ensure()
  if (!c) return
  const t = c.currentTime + 0.1
  const notes = complete ? THEME : THEME.slice(0, Math.max(1, Math.min(5, count)))
  notes.forEach((f, i) => feltNote(f, t + i * 0.62, 0.09, bus.music!))
  if (complete) [130.81, 261.63, 329.63, 392].forEach((f, i) => feltNote(f, t + 0.62 * 5 + i * 0.03, i ? 0.05 : 0.06, bus.music!))
}

/** One quiet note of the theme (the hall doors lighting up one after the other). */
export function themeNote(i: number, vol = 0.05) {
  const c = ensure()
  if (!c) return
  feltNote(THEME[i % THEME.length], c.currentTime + 0.02, vol, bus.music!)
}

// ---------------------------------------------------------------- objects: soft, close, real. No beeps, no jingle.

export type Sfx = 'chime' | 'door' | 'step' | 'card' | 'chip' | 'fail' | 'click' | 'whoosh' | 'paper' | 'tear' | 'stamp' | 'fold' | 'filament' | 'pencil' | 'grains' | 'tick'

export function sfx(kind: Sfx) {
  const c = ensure()
  if (!c) return
  const t = c.currentTime + 0.01
  const out = bus.objects!
  const tone = (freq: number, at: number, dur: number, vol: number, type: OscillatorType = 'sine') => {
    const o = c.createOscillator()
    const g = c.createGain()
    o.type = type
    o.frequency.value = freq
    env(g, at, 0.01, vol, dur)
    o.connect(g).connect(out)
    o.start(at)
    o.stop(at + dur + 0.05)
  }
  const noise = (at: number, dur: number, vol: number, freq: number, q = 1, crackle = 0) => {
    const s = c.createBufferSource()
    s.buffer = noiseBuffer(c, dur, (i, n) => (1 - i / n) * (crackle && Math.random() < crackle ? 3 : 1))
    const f = c.createBiquadFilter()
    f.type = 'bandpass'
    f.frequency.value = freq
    f.Q.value = q
    const g = c.createGain()
    g.gain.value = vol
    s.connect(f).connect(g).connect(out)
    s.start(at)
  }
  switch (kind) {
    case 'chime': {
      // restore: a warm note that rises with each +20 % of memory
      const step = Math.max(0, Math.min(5, Math.round(memory(useProgress.getState().p) / 20)))
      feltNote(THEME[Math.min(THEME.length - 1, step)] / 2, t, 0.08, out)
      if (step > 0) feltNote(THEME[Math.min(THEME.length - 1, step)], t + 0.35, 0.05, out)
      break
    }
    case 'door':
      // weight: a low wooden knock and the air moving
      tone(58, t, 1.1, 0.12, 'triangle')
      noise(t, 0.5, 0.12, 240, 0.8)
      noise(t + 0.25, 1.2, 0.04, 140, 0.6)
      break
    case 'step':
      footstep('terrazzo', 0.8)
      break
    case 'card':
    case 'paper':
      noise(t, 0.12, 0.12, 3200, 0.7, 0.04)
      break
    case 'fold':
      noise(t, 0.09, 0.1, 2200, 0.9, 0.06)
      noise(t + 0.12, 0.08, 0.08, 2600, 0.9, 0.06)
      break
    case 'tear':
      noise(t, 0.38, 0.14, 2800, 0.5, 0.25)
      break
    case 'stamp':
      tone(90, t, 0.12, 0.14, 'triangle')
      noise(t, 0.06, 0.12, 1200, 0.7)
      break
    case 'chip':
      noise(t, 0.05, 0.14, 2600, 3)
      break
    case 'fail':
      // the impulse dies: a breath that stops short
      noise(t, 0.5, 0.06, 500, 0.7)
      break
    case 'click':
    case 'filament':
      noise(t, 0.02, 0.06, 4200, 2)
      tone(110, t, 0.5, 0.01)
      break
    case 'tick':
      noise(t, 0.012, 0.05, 3600, 4)
      break
    case 'grains':
      for (let i = 0; i < 14; i++) noise(t + i * 0.035 + Math.random() * 0.02, 0.015, 0.03, 5200 + Math.random() * 1500, 3)
      break
    case 'pencil':
      noise(t, 0.45, 0.025, 4200, 1.4, 0.3)
      break
    case 'whoosh':
      noise(t, 0.9, 0.05, 420, 0.6)
      break
  }
}

/** Builds the live effect chain for a voice line. Returns the input node. */
export function voiceChain(effect: VoiceEffect): AudioNode | null {
  const c = ensure()
  if (!c || !bus.voice) return null
  const input = c.createGain()
  const out = c.createGain()
  out.connect(bus.voice)
  if (effect === 'selma' || effect === 'lost') {
    const delay = c.createDelay(1)
    delay.delayTime.value = effect === 'lost' ? 0.31 : 0.19
    const fb = c.createGain()
    fb.gain.value = effect === 'lost' ? 0.42 : 0.12
    const wet = c.createGain()
    wet.gain.value = effect === 'lost' ? 0.25 : 0.1
    input.connect(out)
    input.connect(delay)
    delay.connect(fb).connect(delay)
    delay.connect(wet).connect(out)
    if (effect === 'lost') {
      // dropouts: the gain falls to zero at random moments
      const t0 = c.currentTime
      for (let i = 0; i < 12; i++) {
        const at = t0 + 0.4 + i * (0.35 + Math.random() * 0.4)
        out.gain.setValueAtTime(1, at)
        out.gain.setValueAtTime(0.05, at + 0.02)
        out.gain.setValueAtTime(1, at + 0.08 + Math.random() * 0.12)
      }
    }
  } else if (effect === 'inspecteur') {
    // heard through the glass of the booth
    const hp = c.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.value = 380
    const lp = c.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 3200
    const shaper = c.createWaveShaper()
    const curve = new Float32Array(256)
    for (let i = 0; i < 256; i++) {
      const x = i / 128 - 1
      curve[i] = Math.tanh(2.2 * x)
    }
    shaper.curve = curve
    input.connect(hp).connect(lp).connect(shaper).connect(out)
  } else {
    input.connect(out)
  }
  return input
}
