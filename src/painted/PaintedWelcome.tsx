// Hall welcome without the 3D camera: narrator then curator lines after the ticket.
import { useEffect } from 'react'
import { skipLine, speakAll } from '../core/speak'
import { useProgress } from '../core/store'
import { useUi } from '../core/ui'
import { painted } from './mode'

export function usePaintedWelcome(active: boolean) {
  const ticketed = useProgress((s) => s.p.ticketed)
  const done = useProgress((s) => s.p.heard.includes('welcome:done'))

  useEffect(() => {
    if (!painted() || !active || !ticketed || done) return
    let skipped = false
    useUi.getState().set({
      skip: () => {
        skipped = true
        skipLine()
      },
    })
    const run = async () => {
      await new Promise((r) => setTimeout(r, 600))
      if (!skipped) await speakAll(['nar-1', 'nar-2', 'nar-3', 'nar-4'])
      if (!skipped) {
        await new Promise((r) => setTimeout(r, 500))
        await speakAll(['cur-1', 'cur-2'])
      }
      useUi.getState().set({ skip: null, welcomed: true })
      useProgress.getState().hear('welcome:done')
    }
    void run()
    return () => {
      skipped = true
      useUi.getState().set({ skip: null })
    }
  }, [active, ticketed, done])
}
