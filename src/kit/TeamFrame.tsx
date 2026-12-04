// A team project in its own page (public/defis/…), shown full screen in the challenge slot.
// The page says { type: 'ready' }, gets the visitor's name and settings, and says { type: 'complete' } at the end.
import { useEffect, useRef, useState } from 'react'
import type { RoomContext } from '../core/roomContext'
import { ticketName } from '../core/progress'
import { useProgress, useSettings } from '../core/store'
import { skipLine } from '../core/speak'

const READY_LIMIT_MS = 15000

type Props = { ctx: RoomContext; src: string; title: string; note: string }

export function TeamFrame({ ctx, src, title, note }: Props) {
  const frame = useRef<HTMLIFrameElement>(null)
  const live = useRef(ctx)
  const [isReady, setIsReady] = useState(false)
  const [hasFailed, setHasFailed] = useState(false)
  useEffect(() => {
    live.current = ctx
  }, [ctx])

  useEffect(() => {
    const late = window.setTimeout(() => setHasFailed(true), READY_LIMIT_MS)
    const onMessage = (e: MessageEvent) => {
      const page = frame.current?.contentWindow
      if (!page || e.source !== page || e.origin !== location.origin) return
      const type = (e.data as { type?: unknown } | null)?.type
      if (type === 'ready') {
        clearTimeout(late)
        const s = useSettings.getState()
        const on = s.sound ? 1 : 0
        page.postMessage(
          {
            type: 'start',
            name: ticketName(useProgress.getState().p),
            calm: s.reducedMotion,
            volumes: { voix: s.volVoice * on, effets: s.volFx * on, ambiance: s.volAmbience * on },
          },
          location.origin,
        )
        setIsReady(true)
        frame.current?.focus()
      }
      if (type === 'complete') live.current.complete({ note })
    }
    addEventListener('message', onMessage)
    return () => {
      clearTimeout(late)
      removeEventListener('message', onMessage)
      skipLine()
    }
  }, [note])

  // the museum's boundary then offers « Restaurer le souvenir »
  if (hasFailed) throw new Error(`${title}: the page did not answer`)
  return <iframe ref={frame} className={`team-frame${isReady ? ' is-ready' : ''}`} src={src} title={title} allow="autoplay; fullscreen" />
}
