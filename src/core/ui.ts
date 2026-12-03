// Transient interface state (not saved).
import { create } from 'zustand'

export interface Subtitle {
  key: number
  id: string | null
  speaker: string
  text: string
  /** broken lines lose letters (visual only, screen readers get the real text) */
  broken: boolean
}

export type GlitchScene = 'trace' | 'refus' | 'alerte' | 'grand-oubli' | 'door'

interface UiStore {
  subtitle: Subtitle | null
  glitch: { scene: GlitchScene; intensity: number } | null
  panel: null | 'carnet' | 'settings' | 'plan' | 'jury' | 'transcript'
  announce: string
  toast: string | null
  /** offline AI label */
  offlineAI: boolean
  /** a sequence that can be skipped (prologue, curator, reveal) */
  skip: (() => void) | null
  lastActivity: number
  /** the visitor walked through the door of the museum (this visit); '/' then shows the hall */
  entered: boolean
  /** the prologue was played (narrator and the curator's arrival) */
  welcomed: boolean
  /** the ticket desk is showing */
  ticketDesk: boolean
  /** measured render quality for the 'auto' setting */
  autoQuality: 'low' | 'medium' | 'high'
  set(patch: Partial<Omit<UiStore, 'set'>>): void
}

export const useUi = create<UiStore>((set) => ({
  subtitle: null,
  glitch: null,
  panel: null,
  announce: '',
  toast: null,
  offlineAI: false,
  skip: null,
  lastActivity: Date.now(),
  autoQuality: 'medium',
  welcomed: false,
  ticketDesk: false,
  entered: typeof location !== 'undefined' && new URLSearchParams(location.search).get('entered') === '1',
  set: (patch) => set(patch),
}))

/** Screen-reader announcement through the single live region. */
export function announce(text: string) {
  useUi.getState().set({ announce: '' })
  setTimeout(() => useUi.getState().set({ announce: text }), 30)
}
