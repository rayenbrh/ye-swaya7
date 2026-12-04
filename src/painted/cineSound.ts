// Film sound for the painted museum: plays /audio/<name>.mp3 when the file exists (see AUDIO.md),
// otherwise the sound made in code, or nothing. Volumes follow the audio guide settings.
import { sfx } from '../core/audio'
import { useSettings } from '../core/store'

type Bus = 'fx' | 'amb' | 'music'
const exists = new Map<string, Promise<boolean>>()
function has(name: string) {
  let p = exists.get(name)
  if (!p) {
    p = fetch(`/audio/${name}.mp3`, { method: 'HEAD' })
      .then((r) => r.ok && !(r.headers.get('content-type') ?? '').includes('text/html'))
      .catch(() => false)
    exists.set(name, p)
  }
  return p
}

function volume(bus: Bus) {
  const s = useSettings.getState()
  if (!s.sound) return 0
  return bus === 'amb' ? s.volAmbience * 0.5 : bus === 'music' ? s.volAmbience * 0.8 : s.volFx
}

/** fallback made in code when the file is missing */
const FALLBACK: Record<string, Parameters<typeof sfx>[0] | null> = {
  transition: 'whoosh',
  title: null,
  glitch: 'fail',
  restore: 'chime',
  'year-tick': 'tick',
  seal: 'stamp',
  drawer: 'paper',
  opening: 'whoosh',
  paper: 'paper',
  'door-hint': null,
}

/** one shot */
export function cue(name: string, gain = 1) {
  const v = volume('fx') * gain
  if (v <= 0) return
  void has(name).then((ok) => {
    if (ok) {
      const a = new Audio(`/audio/${name}.mp3`)
      a.volume = Math.min(1, v)
      void a.play().catch(() => {})
    } else {
      const f = FALLBACK[name]
      if (f) sfx(f)
    }
  })
}

// ---------- one looping bed at a time (ambience or music), crossfaded ----------
let current: { name: string; el: HTMLAudioElement } | null = null
function fadeTo(el: HTMLAudioElement, to: number, ms: number, done?: () => void) {
  const from = el.volume
  const t0 = performance.now()
  const step = () => {
    const k = Math.min(1, (performance.now() - t0) / ms)
    el.volume = Math.max(0, Math.min(1, from + (to - from) * k))
    if (k < 1) requestAnimationFrame(step)
    else done?.()
  }
  requestAnimationFrame(step)
}

/** loop `name` (null = silence), crossfading from the previous bed */
export function bed(name: string | null, bus: Exclude<Bus, 'fx'> = 'amb') {
  if (current?.name === name) return
  const old = current
  current = null
  if (old) fadeTo(old.el, 0, 1400, () => old.el.pause())
  if (!name) return
  const v = volume(bus)
  if (v <= 0) return
  void has(name).then((ok) => {
    if (!ok) return
    const el = new Audio(`/audio/${name}.mp3`)
    el.loop = true
    el.volume = 0
    current = { name, el }
    void el.play().then(() => fadeTo(el, Math.min(1, v), 1800)).catch(() => {})
  })
}
