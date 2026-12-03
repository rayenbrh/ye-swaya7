// Subtitles: one line, no box, a soft dark halo. The speaker's name in small caps the first time only.
// The narrator's lines appear word by word, at reading speed; the guide's line appears whole. Esc skips.
import { useEffect, useState } from 'react'
import { skipLine } from '../core/speak'
import { readingMs } from '../core/voices'
import { useSettings } from '../core/store'
import { useUi } from '../core/ui'
import { forgetText } from './glitch'
import { InkLink } from './paper'
import { reaction } from '../museum/reactions'

const named = new Set<string>()

function skip() {
  skipLine()
  reaction('skip')
}

export function Dialogue() {
  const sub = useUi((s) => s.subtitle)
  const show = useSettings((s) => s.subtitles)
  const [words, setWords] = useState(0)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && useUi.getState().subtitle) skip()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])
  const narrator = sub?.speaker === 'Narrateur'
  useEffect(() => {
    if (!sub) return
    named.add(sub.speaker)
    if (!narrator) return
    // word by word, about 2.6 words a second (the voice file, when there is one, runs at the same pace)
    setWords(0)
    const all = sub.text.split(' ').length
    const id = setInterval(() => setWords((n) => (n >= all ? n : n + 1)), (readingMs(sub.text) * 0.8) / all)
    return () => clearInterval(id)
  }, [sub, narrator])
  if (!sub) return null
  const first = !named.has(sub.speaker) || words === 0
  const text = narrator ? sub.text.split(' ').slice(0, Math.max(1, words)).join(' ') : sub.text
  return (
    <div className={`p-subtitle${show ? '' : ' is-hidden'}`} role="status" aria-live="polite" key={sub.key}>
      <p className="p-subtitle__line" aria-label={`${sub.speaker} : ${sub.text}`}>
        {first && !narrator && <span className="p-subtitle__who" aria-hidden="true">{sub.speaker}</span>}
        {sub.broken ? (
          <span className="p-subtitle__text is-broken" aria-hidden="true">{forgetText(sub.text, 0.2, sub.text.length)}</span>
        ) : (
          <span className={`p-subtitle__text${narrator ? ' is-narrator' : ''}`} aria-hidden="true">{text}</span>
        )}
      </p>
      <InkLink className="p-subtitle__skip" onClick={skip}>
        Passer
      </InkLink>
    </div>
  )
}
