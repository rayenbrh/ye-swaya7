// The paper kit: tickets, stamps, notices, subtitles, sheets held in the hands. CSS and SVG only; text stays real HTML.
import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import './paper.css'
import { sfx } from '../../core/audio'

/** A printed word on paper you can press. */
export function PaperButton({ className = '', ...p }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className={`p-btn paper ${className}`} {...p} />
}

/** Words that act, printed on the dark of the picture. */
export function InkLink({ className = '', ...p }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className={`p-link ${className}`} {...p} />
}

/** A museum ticket with a perforated stub. `torn`: the stub is gone, it lives in the corner of the screen. */
export function Ticket({ kicker, title, text, stub, torn, aside, className = '', ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { kicker?: string; title: ReactNode; text?: ReactNode; stub?: string; torn?: boolean; aside?: ReactNode }) {
  return (
    <button type="button" className={`p-ticket paper${torn ? ' p-ticket--torn' : ''} ${className}`} {...p}>
      <span className="p-ticket__body">
        {aside}
        <span>
          {kicker && <span className="p-ticket__kicker">{kicker}</span>}
          <span className="p-ticket__title ink">{title}</span>
          {text && <span className="p-ticket__text">{text}</span>}
        </span>
      </span>
      {!torn && <span className="p-ticket__stub" aria-hidden="true">{stub ?? 'N° 0801'}</span>}
    </button>
  )
}

/** An ink stamp: « Archives » in red, « Souvenir de 2046 » in blue. */
export function Stamp({ children, tone = 'red' }: { children: ReactNode; tone?: 'red' | 'blue' }) {
  return <span className={`p-stamp${tone === 'blue' ? ' p-stamp--blue' : ''}`}>{children}</span>
}

/** A small printed slip. `center` for the ones that stop the visit (404, no WebGL). */
export function Notice({ children, center, role = 'status' }: { children: ReactNode; center?: boolean; role?: 'status' | 'alert' }) {
  return (
    <div className={`p-notice paper${center ? ' p-notice--center' : ''}`} role={role}>
      {children}
    </div>
  )
}

/**
 * A sheet held in the hands (the plan, the notebook, the audio guide). It unfolds in three folds.
 * Esc closes it; focus goes in, and comes back to where it was.
 */
export function HeldSheet({ title, labelId, onClose, children, className = '' }: { title: ReactNode; labelId: string; onClose: () => void; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    sfx('fold')
    const before = document.activeElement as HTMLElement | null
    ref.current?.querySelector<HTMLElement>('button, [href], select, input')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
      }
    }
    addEventListener('keydown', onKey, true)
    return () => {
      removeEventListener('keydown', onKey, true)
      before?.focus?.()
    }
  }, [onClose])
  return (
    <div className="p-hands" role="dialog" aria-modal="true" aria-labelledby={labelId} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <section ref={ref} className={`p-sheet paper paper--fold-v paper--fold-h p-unfold ${className}`}>
        <header className="p-sheet__head">
          <h2 id={labelId}>{title}</h2>
          <InkLink onClick={onClose}>Replier</InkLink>
        </header>
        {children}
      </section>
    </div>
  )
}
