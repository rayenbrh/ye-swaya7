import { useState, type KeyboardEvent } from 'react'
import type { ProjectProps } from '../../kit'
import { InkLink, PaperButton, Stamp } from '../../kit/paper'
import {
  DISTRICT_BY_ID,
  DISTRICTS,
  MAX_TURNS,
  STREETS,
  applyAction,
  canPerform,
  countByStage,
  createInitialState,
  statusLabel,
  visibleStatus,
  type DistrictId,
  type DistrictStatus,
  type GameState,
} from './model'
import './confinement.css'

const SHORT_NAMES: Record<DistrictId, string> = {
  port: 'Port-Neuf',
  epuration: 'Eaux usées',
  gare: 'La Gare',
  nord: 'Hauts-du-Nord',
  vieille: 'Vieille-Ville',
  canal: 'Le Canal',
  fac: 'Sciences',
  est: 'Faubourg Est',
  parc: 'Les Tilleuls',
  marche: 'Grand Marché',
  hopital: 'Hôpital',
  sud: 'Jardins Sud',
}

function nodeColors(status: DistrictStatus): { fill: string; stroke: string } {
  switch (status) {
    case 'calme':
      return { fill: '#f4ecda', stroke: '#6b5a44' }
    case 'signal':
      return { fill: '#d7e1ee', stroke: '#233a5c' }
    case 'touche':
      return { fill: '#9a3a24', stroke: '#5c1f12' }
    case 'protege':
      return { fill: '#2d5a3b', stroke: '#1e3e28' }
  }
}

export default function Project({ ctx }: ProjectProps) {
  const [state, setState] = useState<GameState>(() => createInitialState())
  const [selected, setSelected] = useState<DistrictId>('canal')
  const [completed, setCompleted] = useState(false)

  const counts = countByStage(state)
  const canSensors = canPerform(state, 'capteurs')
  const canGenome = canPerform(state, 'genome')
  const canVaccin = canPerform(state, 'vaccin')
  const selectedDef = DISTRICT_BY_ID[selected]
  const selectedStatus = visibleStatus(state, selected)

  const runAction = (action: 'capteurs' | 'genome' | 'vaccin' | 'attendre') => {
    setState((prev) => applyAction(prev, action))
  }

  const handleDistrictActivate = (id: DistrictId) => {
    setSelected(id)
    if (!state.ending && canPerform(state, 'vacciner', id).ok) {
      setState((prev) => applyAction(prev, 'vacciner', id))
    }
  }

  const handleNodeKeyDown = (e: KeyboardEvent<SVGGElement>, id: DistrictId) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      handleDistrictActivate(id)
    }
  }

  const finishRoom = () => {
    if (!state.ending || completed) return
    setCompleted(true)
    ctx.complete({ note: state.ending.note })
  }

  const resetTrial = () => {
    setState(createInitialState())
    setSelected('canal')
    setCompleted(false)
  }

  const neighborsText = selectedDef.neighbors.map((n) => DISTRICT_BY_ID[n].name).join(', ')
  const showVaccineTargetList = !state.ending && state.vaccineReady

  return (
    <section className="paper conf-card" aria-labelledby="conf-title">
      <header className="conf-head">
        <div>
          <Stamp tone="blue">Souvenir de 2041</Stamp>
          <h2 id="conf-title">Contenir l’épidémie</h2>
        </div>
        <span className="conf-turn" aria-live="polite">
          {state.ending
            ? `Bilan au tour ${state.ending.turnsUsed} sur ${MAX_TURNS}`
            : `Tour ${state.turn} sur ${MAX_TURNS}`}
        </span>
      </header>

      <div className="conf-pills" aria-label="État des outils sanitaires">
        <span className={`conf-pill${state.sensorsActive ? ' is-done' : ''}`}>
          Capteurs : {state.sensorsActive ? 'actifs' : 'inactifs'}
        </span>
        <span className={`conf-pill${state.genomeShared ? ' is-done' : ''}`}>
          Génome : {state.genomeShared ? 'partagé' : 'non séquencé'}
        </span>
        <span className={`conf-pill${state.vaccineReady ? ' is-done' : ''}`}>
          Vaccin : {state.vaccineReady ? 'prêt' : 'en attente'}
        </span>
      </div>

      <div className="conf-map-wrap">
        <svg
          className="conf-map"
          viewBox="0 0 426 276"
          role="img"
          aria-label="Carte des douze quartiers de la ville reliés par leurs rues"
        >
          <path className="conf-canal" d="M 18 118 Q 140 132 230 105 T 412 126" />
          {STREETS.map((edge) => {
            const a = DISTRICT_BY_ID[edge.from]
            const b = DISTRICT_BY_ID[edge.to]
            return (
              <line
                key={`${edge.from}-${edge.to}`}
                className="conf-street"
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
              />
            )
          })}
          {DISTRICTS.map((d) => {
            const st = visibleStatus(state, d.id)
            const palette = nodeColors(st)
            const isSel = selected === d.id
            const canVax = !state.ending && canPerform(state, 'vacciner', d.id).ok
            const label = `${d.name}, ${statusLabel(st)}${canVax ? ', activer pour vacciner' : ''}`
            return (
              <g
                key={d.id}
                className="conf-node"
                role="button"
                tabIndex={0}
                aria-label={label}
                aria-pressed={isSel}
                onClick={() => handleDistrictActivate(d.id)}
                onKeyDown={(e) => handleNodeKeyDown(e, d.id)}
              >
                {isSel && (
                  <circle
                    className="conf-node__ring"
                    cx={d.x}
                    cy={d.y}
                    r={18}
                    fill="none"
                    stroke="#2a1f14"
                    strokeWidth={1.5}
                    strokeDasharray="3 2"
                  />
                )}
                <circle
                  cx={d.x}
                  cy={d.y}
                  r={12}
                  fill={palette.fill}
                  stroke={palette.stroke}
                  strokeWidth={st === 'signal' ? 2 : 1.8}
                  strokeDasharray={st === 'signal' ? '4 2' : undefined}
                />
                {st === 'touche' && (
                  <path
                    d={`M ${d.x - 4} ${d.y - 4} L ${d.x + 4} ${d.y + 4} M ${d.x + 4} ${d.y - 4} L ${d.x - 4} ${d.y + 4}`}
                    stroke="#f4ecda"
                    strokeWidth={1.6}
                    strokeLinecap="round"
                  />
                )}
                {st === 'protege' && (
                  <path
                    d={`M ${d.x - 5} ${d.y} L ${d.x - 1} ${d.y + 4} L ${d.x + 5} ${d.y - 4}`}
                    fill="none"
                    stroke="#f4ecda"
                    strokeWidth={1.8}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
                {st === 'signal' && (
                  <circle cx={d.x} cy={d.y} r={3.5} fill="#233a5c" />
                )}
                <text className="conf-node__label" x={d.x} y={d.y + 24}>
                  {SHORT_NAMES[d.id]}
                </text>
              </g>
            )
          })}
        </svg>

        <ul className="conf-legend" aria-label="Légende de la carte">
          <li>
            <span className="conf-swatch conf-swatch--calme" aria-hidden="true" />
            <span>Calme</span>
          </li>
          <li>
            <span className="conf-swatch conf-swatch--signal" aria-hidden="true" />
            <span>Trace dans les eaux</span>
          </li>
          <li>
            <span className="conf-swatch conf-swatch--touche" aria-hidden="true" />
            <span>Quartier touché</span>
          </li>
          <li>
            <span className="conf-swatch conf-swatch--protege" aria-hidden="true" />
            <span>Protégé ({counts.protege} sur 12)</span>
          </li>
        </ul>
      </div>

      <p className="conf-inspect" aria-live="polite">
        <strong>{selectedDef.name}</strong> : {statusLabel(selectedStatus)}. Rues vers {neighborsText}.
      </p>

      {!state.ending ? (
        <>
          <div className="conf-actions" role="group" aria-label="Actions du tour">
            <PaperButton disabled={!canSensors.ok} onClick={() => runAction('capteurs')}>
              <span>Capteurs dans les eaux usées</span>
              <small>{state.sensorsActive ? 'Posés' : 'Révèle les traces'}</small>
            </PaperButton>
            <PaperButton disabled={!canGenome.ok} onClick={() => runAction('genome')}>
              <span>Partager le génome</span>
              <small>
                {state.genomeShared
                  ? 'Partagé'
                  : canGenome.ok
                    ? 'Accès libre mondial'
                    : 'Demande une trace'}
              </small>
            </PaperButton>
            <PaperButton disabled={!canVaccin.ok} onClick={() => runAction('vaccin')}>
              <span>Concevoir le vaccin</span>
              <small>
                {state.vaccineReady
                  ? 'Prêt'
                  : state.genomeShared
                    ? 'ARN messager'
                    : 'Nécessite le génome'}
              </small>
            </PaperButton>
            {!state.vaccineReady && (
              <PaperButton onClick={() => runAction('attendre')}>
                <span>Attendre sans agir</span>
                <small>Passe un tour</small>
              </PaperButton>
            )}
          </div>

          {showVaccineTargetList && (
            <div>
              <p className="conf-inspect">
                Vacciner un quartier (choisir sur la carte ou ci-dessous) :
              </p>
              <div className="conf-districts">
                {DISTRICTS.filter((d) => state.districts[d.id].stage !== 3).map((d) => {
                  const st = visibleStatus(state, d.id)
                  return (
                    <PaperButton
                      key={d.id}
                      onClick={() => handleDistrictActivate(d.id)}
                      aria-label={`Vacciner ${d.name}, actuellement ${statusLabel(st)}`}
                    >
                      {SHORT_NAMES[d.id]} · {statusLabel(st)}
                    </PaperButton>
                  )
                })}
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="conf-ending" aria-live="polite">
          <h3>{state.ending.title}</h3>
          <p>{state.ending.summary}</p>
          <p>{state.ending.closeNote}</p>
          <div className="conf-foot">
            <PaperButton onClick={finishRoom} disabled={completed}>
              {completed ? 'Souvenir restauré' : 'Restaurer le souvenir'}
            </PaperButton>
            <InkLink onClick={resetTrial}>Rejouer la veille</InkLink>
          </div>
        </div>
      )}

      <div className="conf-log" aria-live="polite" aria-label="Journal sanitaire">
        {state.log.slice(-4).map((line, i) => (
          <p key={`${i}-${line}`}>{line}</p>
        ))}
      </div>

      <footer className="conf-foot">
        <InkLink onClick={() => ctx.exit()}>Quitter l’épreuve</InkLink>
      </footer>
    </section>
  )
}
