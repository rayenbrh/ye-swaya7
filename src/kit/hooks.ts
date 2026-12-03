// Shared hooks for rooms and museum.
import { useEffect } from 'react'
import { isVisitRoom, type RoomId } from '../core/progress'
import { useProgress, useSettings } from '../core/store'
import { sfx, type Sfx } from '../core/audio'

/** 1 = alive. The past never fades (V3); a room's 2046 half is at 0.1 until it is restored. */
export function useMemoryLevel(id: RoomId): number {
  return useProgress((s) => (!isVisitRoom(id) || s.p.phases[id] === 'restored' ? 1 : 0.55))
}

/** The 2046 half of a room: unreadable (0.1) until restored. */
export function useFutureMemory(id: RoomId): number {
  return useProgress((s) => (!isVisitRoom(id) || s.p.phases[id] === 'restored' ? 1 : 0.1))
}

export function useSettingsValue<K extends keyof ReturnType<typeof useSettings.getState>>(key: K) {
  return useSettings((s) => s[key])
}

/** Play a synthesized sound effect (silent when sound is off). */
export const useSound = () => (kind: Sfx) => sfx(kind)

/** Runs `fn` every `ms` while mounted, cleaned up on leave. */
export function useInterval(fn: () => void, ms: number | null) {
  useEffect(() => {
    if (ms === null) return
    const id = setInterval(fn, ms)
    return () => clearInterval(id)
  }, [fn, ms])
}
