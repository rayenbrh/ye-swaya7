// /dev/oubli: the hall with a slider that forces every exhibit's memory, and buttons for each small failure of memory.
import { useState } from 'react'
import Studio from './Studio'
import { useExhibits, useSlips, type Slip } from '../museum/exhibits'

export default function DevOubli() {
  const [v, setV] = useState(1)
  const override = useExhibits((s) => s.override)
  return (
    <>
      <Studio space="hall" tools />
      <div className="dev-toolbar" style={{ bottom: '4rem' }}>
        <label>
          Mémoire {override === null ? '(libre)' : v.toFixed(2)}{' '}
          <input type="range" min={0.15} max={1} step={0.05} value={v} onChange={(e) => { const n = Number(e.target.value); setV(n); useExhibits.getState().set({ override: n }) }} />
        </label>
        <button type="button" onClick={() => useExhibits.getState().set({ override: null })}>Libre</button>
        {(['visitor', 'clock', 'bench'] as Slip[]).map((k) => (
          <button key={k} type="button" onClick={() => useSlips.getState().set(k)}>{k}</button>
        ))}
        <button type="button" onClick={() => useSlips.getState().set(null)}>aucun</button>
      </div>
    </>
  )
}
