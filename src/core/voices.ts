import data from '../content/voices.json'
// every line the ElevenLabs batches record (VOIX.md, VOIX-EXTRA.md, object labels), written by scripts/eleven-batches.mjs
import subtitles from '../content/subtitles.json'
import recorded from '../content/voice-lines.json'

export interface VoiceLine {
  id: string
  voice: string
  trigger: string
  direction: string
  text: string
}

export const voiceNames: Record<string, string> = {
  ...Object.fromEntries(Object.entries(data.voices).map(([k, v]) => [k, v.name])),
  croupiere: 'La croupière',
}

// the recorded text wins over voices.json: the subtitle must be what the voice says
const base: Record<string, VoiceLine> = Object.fromEntries((data.lines as VoiceLine[]).map((l) => [l.id, l]))
export const lines: Record<string, VoiceLine> = { ...base }
for (const l of recorded as { id: string; voice: string; text: string }[]) {
  lines[l.id] = { trigger: base[l.id]?.trigger ?? '', direction: base[l.id]?.direction ?? '', id: l.id, voice: l.voice, text: l.text }
}

// say(text) finds the recording of a line by its text (spaces and apostrophes evened out)
const norm = (t: string) => t.replace(/[’']/g, '’').replace(/\s+/g, ' ').trim()
const byText = new Map(Object.values(lines).map((l) => [norm(l.text), l.id]))
export const lineIdOf = (text: string) => byText.get(norm(text)) ?? null

/** The subtitle of a line in the visitor's language: [English, Arabic]. The voice stays French. */
const translated = subtitles as unknown as Record<string, [en: string, ar: string]>
export const subtitleOf = (id: string, language: 'fr' | 'en' | 'ar') =>
  (language === 'fr' ? undefined : translated[id]?.[language === 'en' ? 0 : 1]) ?? lines[id].text

export const lineIds = Object.keys(lines)

export type VoiceEffect = 'selma' | 'inspecteur' | 'lost'
/** 'selma' is the warm treatment of the guide's voice (kept name) */

/** Live Web Audio treatment for a line. Recordings are clean; effects are added here. */
export function effectOf(id: string): VoiceEffect {
  const l = lines[id]
  if (!l) return 'selma'
  if (/-door$/.test(id)) return 'lost'
  return l.voice === 'inspecteur' ? 'inspecteur' : 'selma'
}

/** Comfortable reading time when there is no audio. */
export const readingMs = (text: string) => Math.max(2200, Math.min(9000, 900 + text.length * 55))
