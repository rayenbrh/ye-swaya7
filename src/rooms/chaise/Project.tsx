import { useState } from 'react'
import { useProgress } from '../../core/store'
import type { ProjectProps } from '../../kit'
import { InkLink, PaperButton, Stamp } from '../../kit/paper'
import {
  MOTIONS,
  castVote,
  createInitialChairState,
  describeModel2100,
  formatVotesForOffice,
  formatVotesNote,
  nextMotion,
  sitDown,
  voteLabel,
  type ChairState,
  type Model2100,
  type VoteChoice,
} from './model'
import './chaise.css'

const HOUSE_WINDOWS: readonly { x: number; y: number }[] = [
  { x: 186, y: 112 },
  { x: 204, y: 112 },
  { x: 186, y: 128 },
  { x: 242, y: 102 },
  { x: 260, y: 102 },
  { x: 242, y: 118 },
  { x: 298, y: 116 },
  { x: 314, y: 116 },
]

const TREE_SLOTS: readonly { x: number; y: number; h: number }[] = [
  { x: 142, y: 130, h: 24 },
  { x: 162, y: 124, h: 28 },
  { x: 224, y: 128, h: 22 },
  { x: 282, y: 126, h: 26 },
  { x: 334, y: 122, h: 28 },
  { x: 354, y: 128, h: 22 },
]

function TableModel2100({ model }: { model: Model2100 }) {
  const desc = describeModel2100(model)
  // Water rises right as shore drops below 0, recedes left with marsh reeds when shore > 0
  const waterX = 112 - model.shore * 14
  const treeCount = Math.max(0, Math.min(TREE_SLOTS.length, model.trees + 2))

  return (
    <div className="chaise-model-wrap">
      <svg
        className="chaise-model"
        viewBox="0 0 380 180"
        role="img"
        aria-label={`Maquette de 2100 : ${desc.shoreText} ${desc.treesText} ${desc.windowsText}`}
      >
        {/* Night/dusk sky on the paper diorama */}
        <rect x="0" y="0" width="380" height="180" fill="#e7dcc4" />
        <rect x="0" y="0" width="380" height="110" fill="#d9cbb0" />

        {/* Rising ground towards the right */}
        <path
          d="M 88 152 Q 155 138 220 124 T 380 118 L 380 180 L 88 180 Z"
          fill="#cbb994"
          stroke="#6b5a44"
          strokeWidth="1.2"
        />

        {/* Marshland buffer when shore > 0 */}
        {model.shore > 0 && (
          <path
            d={`M ${waterX} 152 Q ${(waterX + 148) / 2} 142 152 146 L 152 162 L ${waterX} 162 Z`}
            fill="#8ea17b"
            opacity="0.7"
          />
        )}

        {/* Sea / tide level */}
        <path
          d={`M 0 144 Q ${waterX * 0.5} 138 ${waterX} 145 L ${waterX + 12} 180 L 0 180 Z`}
          fill="#4b6884"
          opacity="0.88"
        />
        <line
          x1="8"
          y1="154"
          x2={Math.max(24, waterX - 8)}
          y2="154"
          stroke="#ece2cc"
          strokeWidth="1.1"
          strokeDasharray="6 4"
        />

        {/* Seawall when shore < 0 */}
        {model.shore < 0 && (
          <rect x={waterX - 3} y="130" width="7" height="24" fill="#6b5a44" />
        )}

        {/* Trees */}
        {TREE_SLOTS.slice(0, treeCount).map((t, i) => (
          <g key={i}>
            <line x1={t.x} y1={t.y} x2={t.x} y2={t.y - t.h * 0.4} stroke="#4e3c28" strokeWidth="2" />
            <circle cx={t.x} cy={t.y - t.h * 0.62} r={t.h * 0.34} fill="#466844" stroke="#2d472c" strokeWidth="1" />
          </g>
        ))}

        {/* Town houses on the hill */}
        <rect x="180" y="104" width="36" height="36" fill="#e6d6b8" stroke="#5a4a38" strokeWidth="1.2" />
        <polygon points="177,104 198,90 219,104" fill="#9a6448" stroke="#5a4a38" strokeWidth="1" />

        <rect x="236" y="94" width="38" height="40" fill="#e6d6b8" stroke="#5a4a38" strokeWidth="1.2" />
        <polygon points="233,94 255,78 277,94" fill="#825642" stroke="#5a4a38" strokeWidth="1" />

        <rect x="292" y="108" width="34" height="30" fill="#e6d6b8" stroke="#5a4a38" strokeWidth="1.2" />
        <polygon points="289,108 309,95 329,108" fill="#9a6448" stroke="#5a4a38" strokeWidth="1" />

        {/* Lit vs dark windows */}
        {HOUSE_WINDOWS.map((w, idx) => {
          const lit = idx < model.litWindows
          return (
            <rect
              key={idx}
              x={w.x}
              y={w.y}
              width="8"
              height="10"
              fill={lit ? '#f2b84b' : '#4a3d31'}
              stroke="#2a1f14"
              strokeWidth="0.8"
            />
          )
        })}

        <text x="12" y="20" fontSize="10" fill="#5a4a38" fontFamily="var(--font-body)">
          MAQUETTE DE 2100
        </text>
      </svg>

      <ul className="chaise-model-desc" aria-live="polite">
        <li>
          <strong>Rivage :</strong> {desc.shoreText}
        </li>
        <li>
          <strong>Arbres :</strong> {desc.treesText}
        </li>
        <li>
          <strong>Fenêtres :</strong> {desc.windowsText}
        </li>
      </ul>
    </div>
  )
}

export default function Project({ ctx }: ProjectProps) {
  const [state, setState] = useState<ChairState>(() => createInitialChairState())
  const [completed, setCompleted] = useState(false)

  const currentMotion = MOTIONS[state.motionIndex]
  const lastRecord = state.records[state.records.length - 1]

  const handleSit = () => setState((prev) => sitDown(prev))

  const handleVote = (choice: VoteChoice) => {
    setState((prev) => {
      const next = castVote(prev, choice)
      if (next.votes.length === MOTIONS.length) {
        useProgress.getState().choose('votes', formatVotesForOffice(next.votes))
      }
      return next
    })
  }

  const handleNext = () => setState((prev) => nextMotion(prev))

  const handleComplete = () => {
    if (!state.finished || completed) return
    setCompleted(true)
    ctx.complete({ note: formatVotesNote(state.votes) })
  }

  const handleReset = () => {
    setState(createInitialChairState())
    setCompleted(false)
  }

  return (
    <section className="paper chaise-card" aria-labelledby="chaise-title">
      <header className="chaise-head">
        <div>
          <Stamp tone="blue">Souvenir de 2039</Stamp>
          <h2 id="chaise-title">La chaise vide</h2>
        </div>
        <span className="chaise-meta" aria-live="polite">
          {!state.seated
            ? 'Avant la séance'
            : state.finished
              ? 'Séance close'
              : `Motion ${currentMotion.number} sur ${MOTIONS.length}`}
        </span>
      </header>

      <p className="chaise-placard">Réservé aux habitants de 2100</p>

      <TableModel2100 model={state.model} />

      {!state.seated && (
        <div className="chaise-motion">
          <p>
            Une petite chaise attend au bout de la table de négociation. Trois textes vont être lus devant vous.
          </p>
          <div className="chaise-foot">
            <PaperButton onClick={handleSit}>S’asseoir à la table</PaperButton>
          </div>
        </div>
      )}

      {state.seated && !state.finished && currentMotion && (
        <div className="chaise-motion">
          <h3>{currentMotion.title}</h3>
          <p>{currentMotion.text}</p>

          {!state.awaitingNext ? (
            <div className="chaise-votes" role="group" aria-label={`Voter pour la motion ${currentMotion.number}`}>
              {(['pour', 'contre', 'pourquoi'] as const).map((choice) => (
                <PaperButton key={choice} onClick={() => handleVote(choice)}>
                  {voteLabel(choice)}
                </PaperButton>
              ))}
            </div>
          ) : (
            lastRecord && (
              <div className="chaise-effect" aria-live="polite">
                <p>
                  <strong>Votre vote : {voteLabel(lastRecord.choice)}.</strong> {lastRecord.costAndGain}
                </p>
                <PaperButton onClick={handleNext}>
                  {state.motionIndex + 1 < MOTIONS.length ? 'Motion suivante' : 'Lire le bilan de 2100'}
                </PaperButton>
              </div>
            )
          )}
        </div>
      )}

      {state.finished && (
        <div className="chaise-motion" aria-live="polite">
          <h3>Vos trois votes sont consignés</h3>
          <ol className="chaise-summary">
            {state.records.map((r) => (
              <li key={r.motionId}>
                <strong>{r.motionTitle}</strong> : {voteLabel(r.choice)}. {r.costAndGain}
              </li>
            ))}
          </ol>
          <div className="chaise-foot">
            <PaperButton onClick={handleComplete} disabled={completed}>
              {completed ? 'Souvenir restauré' : 'Restaurer le souvenir'}
            </PaperButton>
            <InkLink onClick={handleReset}>Revoir les motions</InkLink>
          </div>
        </div>
      )}

      <footer className="chaise-foot">
        <InkLink onClick={() => ctx.exit()}>Quitter l’épreuve</InkLink>
      </footer>
    </section>
  )
}
