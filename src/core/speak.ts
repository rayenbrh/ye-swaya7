// The only code that plays a voice. speak(id) shows the subtitle, plays /voices/<id>.mp3 if it exists,
// with its live effect. A missing file is silent and causes no error.
import { duck, sfx } from './audio'
import { useProgress, useSettings } from './store'
import { useUi } from './ui'
import { effectOf, lineIdOf, lines, readingMs, subtitleOf, voiceNames } from './voices'

const exists = new Map<string, Promise<boolean>>()

function fileExists(id: string): Promise<boolean> {
  // lines that exist only in writing: no request for a recording
  if (lines[id]?.trigger === 'écrit') return Promise.resolve(false)
  let p = exists.get(id)
  if (!p) {
    p = fetch(`/voices/${id}.mp3`, { method: 'HEAD' })
      .then((r) => r.ok && (r.headers.get('content-type') ?? '').startsWith('audio'))
      .catch(() => false)
    exists.set(id, p)
  }
  return p
}

/** Load the voices of a room when the visitor approaches it. */
export function preloadVoices(ids: string[]) {
  ids.forEach((id) => void fileExists(id))
}

let current: { audio: HTMLAudioElement | null; timer: number | null; done: () => void } | null = null
let seq = 0

function stopCurrent() {
  if (!current) return
  const c = current
  current = null
  if (c.timer !== null) clearTimeout(c.timer)
  if (c.audio) {
    const a = c.audio
    // fade out the previous line instead of cutting it
    const fade = setInterval(() => {
      a.volume = Math.max(0, a.volume - 0.15)
      if (a.volume <= 0.01) {
        clearInterval(fade)
        a.pause()
      }
    }, 30)
  }
  c.done()
}

let lastLine: { id: string } | { text: string; speaker: string } | null = null

/** Says the last line again (« Redire », key R). */
export function replayLine() {
  if (!lastLine) return
  void ('id' in lastLine ? speak(lastLine.id) : say(lastLine.text, lastLine.speaker))
}

/** Skip the current line (subtitle "Passer" button and Escape). */
export function skipLine() {
  stopCurrent()
  useUi.getState().set({ subtitle: null })
}

export interface SpeakOptions {
  /** reserved: quieter delivery for background lines */
  quiet?: boolean
}

export function speak(id: string, _opts: SpeakOptions = {}): Promise<void> {
  const line = lines[id]
  if (!line) {
    console.warn(`[speak] unknown line id "${id}"`)
    return Promise.resolve()
  }
  stopCurrent()
  lastLine = { id }
  const my = ++seq
  const broken = effectOf(id) === 'lost'
  useProgress.getState().hear(id)
  useUi.getState().set({
    subtitle: { key: my, id, speaker: voiceNames[line.voice] ?? line.voice, text: subtitleOf(id, useProgress.getState().p.language), broken },
  })
  duck(true)
  return new Promise<void>((resolve) => {
    const finish = () => {
      if (seq === my) {
        useUi.getState().set({ subtitle: null })
        duck(false)
      }
      resolve()
    }
    current = { audio: null, timer: null, done: resolve }
    const fallback = () => {
      if (seq !== my || !current) return
      // no recording yet: the line is written, with the soft sound of a pencil (never a robot voice)
      sfx('pencil')
      current.timer = window.setTimeout(() => {
        if (seq === my) {
          current = null
          finish()
        }
      }, readingMs(line.text))
    }
    if (!useSettings.getState().sound) return fallback()
    void fileExists(id).then((ok) => {
      if (seq !== my || !current) return
      if (!ok) return fallback()
      const audio = new Audio(`/voices/${id}.mp3`)
      audio.crossOrigin = 'anonymous'
      const effect = effectOf(id)
      if (effect === 'lost') {
        audio.preservesPitch = false
        audio.playbackRate = 0.9
      }
      // played directly, never through the Web Audio graph: if that graph freezes, the voice still plays
      audio.volume = Math.max(0, Math.min(1, useSettings.getState().volVoice ?? 1))
      current.audio = audio
      audio.onended = () => {
        if (seq === my) {
          current = null
          setTimeout(finish, 350)
        }
      }
      audio.onerror = () => fallback()
      audio.play().catch(() => fallback())
      // watchdog: a voice that does not start in 2.5 s, or never ends, can never hold the story
      const started = window.setTimeout(() => {
        if (seq === my && current?.audio === audio && audio.currentTime === 0) {
          audio.pause()
          fallback()
        }
      }, 2500)
      audio.onplaying = () => clearTimeout(started)
      window.setTimeout(() => {
        if (seq === my && current?.audio === audio) {
          audio.pause()
          current = null
          finish()
        }
      }, readingMs(line.text) + 20000)
    })
  })
}

/** The audioguide: reads an object label with no subtitle (the card is on screen). Returns stop. */
export function audioguide(id: string): () => void {
  if (!useSettings.getState().sound || !lines[id]) return () => {}
  let audio: HTMLAudioElement | null = null
  let stopped = false
  void fileExists(id).then((ok) => {
    if (!ok || stopped) return
    audio = new Audio(`/voices/${id}.mp3`)
    audio.volume = Math.max(0, Math.min(1, useSettings.getState().volVoice ?? 1))
    audio.play().catch(() => {})
  })
  return () => {
    stopped = true
    const a = audio
    if (!a) return
    const fade = setInterval(() => {
      a.volume = Math.max(0, a.volume - 0.15)
      if (a.volume <= 0.01) {
        clearInterval(fade)
        a.pause()
      }
    }, 30)
  }
}

/** Plays several lines one after the other. Stops if another line interrupts. */
export async function speakAll(ids: string[]) {
  for (const id of ids) {
    const before = seq
    await speak(id)
    if (seq !== before + 1) return false
  }
  return true
}

/** An extra line by its text (teams, scripted replies). A line that has a recording plays it; a live AI reply is text only. */
export function say(text: string, speaker = 'Le guide'): Promise<void> {
  const id = lineIdOf(text)
  if (id) return speak(id)
  stopCurrent()
  lastLine = { text, speaker }
  const my = ++seq
  useUi.getState().set({ subtitle: { key: my, id: null, speaker, text: text.slice(0, 400), broken: false } })
  return new Promise((resolve) => {
    current = {
      audio: null,
      timer: window.setTimeout(() => {
        current = null
        if (seq === my) useUi.getState().set({ subtitle: null })
        resolve()
      }, readingMs(text)),
      done: resolve,
    }
  })
}
