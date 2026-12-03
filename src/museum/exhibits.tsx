// Exhibits in 3D: things that fade when nobody looks at them and come back under the gaze (or the lamp: hold Space).
// One driver per space runs the pure engine of core/fading.ts. Also the hall's small failures of memory.
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { create } from 'zustand'
import { exhibit, inGaze, LOOK_CONNECT, step, type Exhibit } from '../core/fading'
import { sfx } from '../core/audio'
import { useProgress, useSettings } from '../core/store'
import { useUi } from '../core/ui'
import type { V3 } from '../kit/three/nerve'

interface ExhibitStore {
  items: Record<string, Exhibit & { pos: V3 }>
  /** /dev/oubli: forces every exhibit's memory */
  override: number | null
  lamp: boolean
  looking: string | null
  set(p: Partial<Pick<ExhibitStore, 'override' | 'lamp' | 'looking'>>): void
}

export const useExhibits = create<ExhibitStore>((set) => ({
  items: {},
  override: null,
  lamp: false,
  looking: null,
  set: (p) => set(p),
}))

const q = (m: number) => Math.round(m * 20) / 20

/** The memory of one exhibit, quantised to 5 % steps so materials are shared. */
export function useExhibitMemory(id: string) {
  return useExhibits((s) => (s.override ?? q(s.items[id]?.memory ?? 1)))
}

/** Hold Space (or press and hold on the picture) to hold up the lamp: what is in front comes back faster. */
function useLampKey() {
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (e.code !== 'Space' || (t && /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(t.tagName))) return
      e.preventDefault()
      useExhibits.getState().set({ lamp: true })
    }
    const up = (e: KeyboardEvent) => e.code === 'Space' && useExhibits.getState().set({ lamp: false })
    addEventListener('keydown', down)
    addEventListener('keyup', up)
    return () => {
      removeEventListener('keydown', down)
      removeEventListener('keyup', up)
    }
  }, [])
}

/** Runs the fading for the exhibits of `space`. Put one inside each space that has exhibits. */
export function FadingDriver({ space }: { space: string }) {
  const { camera } = useThree()
  const fwd = useRef(new THREE.Vector3())
  const low = useRef<Record<string, boolean>>({})
  useLampKey()
  useFrame((_, dt) => {
    const st = useExhibits.getState()
    const ids = Object.keys(st.items)
    if (!ids.length) return
    camera.getWorldDirection(fwd.current)
    const eye: V3 = [camera.position.x, camera.position.y, camera.position.z]
    const f: V3 = [fwd.current.x, fwd.current.y, fwd.current.z]
    // the nearest exhibit under the gaze; the lamp widens the cone
    let looking: string | null = null
    let best = Infinity
    for (const id of ids) {
      const it = st.items[id]
      if (it.space !== space) continue
      const d = Math.hypot(it.pos[0] - eye[0], it.pos[1] - eye[1], it.pos[2] - eye[2])
      if (d < 16 && d < best && inGaze(eye, f, it.pos, st.lamp ? 0.38 : 0.16)) {
        best = d
        looking = id
      }
    }
    const ui = useUi.getState()
    const p = useProgress.getState().p
    const ctx = {
      space,
      fading: p.fading,
      reducedMotion: useSettings.getState().reducedMotion,
      paused: !!ui.subtitle || !!ui.panel || document.hidden,
      looking,
    }
    const k = Math.min(dt, 0.1) * (st.lamp && looking ? 2 : 1)
    let changed = false
    const items = { ...st.items }
    for (const id of ids) {
      const next = step(items[id], ctx, k)
      if (next !== items[id]) {
        items[id] = { ...next, pos: items[id].pos }
        changed = true
        // a low note when something comes back
        if (next.memory < 0.6) low.current[id] = true
        if (low.current[id] && next.memory > 0.92) {
          low.current[id] = false
          sfx('chime')
        }
      }
    }
    if (changed || looking !== st.looking) useExhibits.setState({ items, looking })
  })
  useEffect(() => () => useExhibits.setState({ looking: null }), [])
  return null
}

/** Registers an exhibit at `position` and hands its memory to the children. A warm thread lights while it is looked at. */
export function ExhibitAt({ id, space, position, children }: { id: string; space: string; position: V3; children: (memory: number) => ReactNode }) {
  useEffect(() => {
    useExhibits.setState((s) => (s.items[id] ? s : { items: { ...s.items, [id]: { ...exhibit(id, space), pos: position } } }))
    // positions are fixed for an id
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, space])
  const memory = useExhibitMemory(id)
  const light = useRef<THREE.PointLight>(null)
  useFrame((_, dt) => {
    const s = useExhibits.getState()
    const on = s.looking === id && (s.items[id]?.looked ?? 0) > LOOK_CONNECT
    if (light.current) light.current.intensity += ((on ? 6 : 0) - light.current.intensity) * Math.min(1, dt * 4)
  })
  return (
    <group>
      {children(memory)}
      <pointLight ref={light} position={[position[0], position[1] + 0.6, position[2] + 0.4]} color="#ffb862" intensity={0} distance={3.5} decay={2} />
    </group>
  )
}

// ---------------------------------------------------------------- small failures of memory in the hall

export type Slip = 'visitor' | 'clock' | 'bench'
export const useSlips = create<{ slip: Slip | null; set(s: Slip | null): void }>((set) => ({ slip: null, set: (slip) => set({ slip }) }))

/** At most one every two minutes, never while reading, never with reduced motion. Each lasts 20 s. */
export function HallSlips() {
  const next = useRef(120 + Math.random() * 80)
  const until = useRef(0)
  const t = useRef(0)
  useFrame((_, dt) => {
    t.current += dt
    const ui = useUi.getState()
    if (useSlips.getState().slip && t.current > until.current) useSlips.getState().set(null)
    if (t.current < next.current) return
    if (useSettings.getState().reducedMotion || ui.subtitle || ui.panel || document.hidden) {
      next.current = t.current + 20
      return
    }
    const kinds: Slip[] = ['visitor', 'clock', 'bench']
    const k = kinds[Math.floor(Math.random() * kinds.length)]
    useSlips.getState().set(k)
    until.current = t.current + 20
    next.current = t.current + 120 + Math.random() * 90
  })
  return null
}
