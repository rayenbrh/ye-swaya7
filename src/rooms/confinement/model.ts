// Pure simulation model for « Contenir l'épidémie » (La Santé, 2041).
// No React, no DOM, no timer, no score.

export type DistrictId =
  | 'port'
  | 'epuration'
  | 'gare'
  | 'nord'
  | 'vieille'
  | 'canal'
  | 'fac'
  | 'est'
  | 'parc'
  | 'marche'
  | 'hopital'
  | 'sud'

export interface DistrictDef {
  id: DistrictId
  name: string
  x: number
  y: number
  neighbors: readonly DistrictId[]
}

/** 0 = calme, 1 = trace dans les eaux (signal), 2 = quartier touché, 3 = quartier protégé */
export type DistrictStage = 0 | 1 | 2 | 3

export type DistrictStatus = 'calme' | 'signal' | 'touche' | 'protege'

export type ActionKind = 'capteurs' | 'genome' | 'vaccin' | 'vacciner' | 'attendre'

export type EndingKind = 'contenue' | 'ralentie' | 'confinement'

export interface EndingSummary {
  kind: EndingKind
  title: string
  summary: string
  closeNote: string
  /** Short French sentence (<= 140 chars) passed to ctx.complete({ note }). */
  note: string
  untouchedCount: number
  protectedCount: number
  activeCount: number
  turnsUsed: number
}

export interface DistrictState {
  stage: DistrictStage
}

export interface GameState {
  turn: number
  turnsUsed: number
  sensorsActive: boolean
  genomeShared: boolean
  vaccineReady: boolean
  districts: Record<DistrictId, DistrictState>
  log: string[]
  ending: EndingSummary | null
}

export const MAX_TURNS = 8

export const DISTRICTS: readonly DistrictDef[] = [
  { id: 'port', name: 'Port-Neuf', x: 64, y: 68, neighbors: ['epuration', 'vieille'] },
  { id: 'epuration', name: 'Station des Eaux', x: 158, y: 54, neighbors: ['port', 'gare', 'canal'] },
  { id: 'gare', name: 'Quartier de la Gare', x: 256, y: 66, neighbors: ['epuration', 'nord', 'fac', 'canal'] },
  { id: 'nord', name: 'Hauts-du-Nord', x: 356, y: 58, neighbors: ['gare', 'est'] },
  { id: 'vieille', name: 'Vieille-Ville', x: 74, y: 152, neighbors: ['port', 'canal', 'parc'] },
  { id: 'canal', name: 'Rive du Canal', x: 168, y: 142, neighbors: ['epuration', 'gare', 'vieille', 'fac', 'marche'] },
  { id: 'fac', name: 'Campus des Sciences', x: 268, y: 144, neighbors: ['gare', 'canal', 'est', 'hopital'] },
  { id: 'est', name: 'Faubourg Est', x: 362, y: 150, neighbors: ['nord', 'fac', 'sud'] },
  { id: 'parc', name: 'Parc des Tilleuls', x: 70, y: 236, neighbors: ['vieille', 'marche'] },
  { id: 'marche', name: 'Grand Marché', x: 174, y: 230, neighbors: ['canal', 'parc', 'hopital'] },
  { id: 'hopital', name: 'Quartier de l’Hôpital', x: 274, y: 232, neighbors: ['fac', 'marche', 'sud'] },
  { id: 'sud', name: 'Jardins du Sud', x: 358, y: 236, neighbors: ['est', 'hopital'] },
] as const

export const DISTRICT_BY_ID: Record<DistrictId, DistrictDef> = Object.fromEntries(
  DISTRICTS.map((d) => [d.id, d]),
) as Record<DistrictId, DistrictDef>

export interface StreetEdge {
  from: DistrictId
  to: DistrictId
}

export const STREETS: readonly StreetEdge[] = (() => {
  const seen = new Set<string>()
  const edges: StreetEdge[] = []
  for (const d of DISTRICTS) {
    for (const n of d.neighbors) {
      const key = d.id < n ? `${d.id}--${n}` : `${n}--${d.id}`
      if (!seen.has(key)) {
        seen.add(key)
        edges.push({ from: d.id, to: n })
      }
    }
  }
  return edges
})()

const INITIAL_SIGNAL_DISTRICTS: readonly DistrictId[] = ['canal', 'marche']

/** Order in which active districts spread when sensors slow the outbreak. */
const SPREAD_PRIORITY: readonly DistrictId[] = [
  'canal',
  'fac',
  'gare',
  'epuration',
  'marche',
  'hopital',
  'vieille',
  'est',
  'port',
  'nord',
  'parc',
  'sud',
]

export function stageToStatus(stage: DistrictStage): DistrictStatus {
  switch (stage) {
    case 0:
      return 'calme'
    case 1:
      return 'signal'
    case 2:
      return 'touche'
    case 3:
      return 'protege'
  }
}

/** What the visitor sees on the paper map: silent traces stay invisible without wastewater sensors. */
export function visibleStatus(state: GameState, id: DistrictId): DistrictStatus {
  const st = state.districts[id].stage
  if (st === 1 && !state.sensorsActive) return 'calme'
  return stageToStatus(st)
}

export function statusLabel(status: DistrictStatus): string {
  switch (status) {
    case 'calme':
      return 'Calme'
    case 'signal':
      return 'Trace dans les eaux'
    case 'touche':
      return 'Quartier touché'
    case 'protege':
      return 'Protégé'
  }
}

export function countByStage(state: GameState): { calme: number; signal: number; touche: number; protege: number; active: number } {
  let calme = 0
  let signal = 0
  let touche = 0
  let protege = 0
  for (const d of DISTRICTS) {
    const st = state.districts[d.id].stage
    if (st === 0) calme++
    else if (st === 1) signal++
    else if (st === 2) touche++
    else protege++
  }
  return { calme, signal, touche, protege, active: signal + touche }
}

export function hasDetectedVirus(state: GameState): boolean {
  return DISTRICTS.some((d) => {
    const v = visibleStatus(state, d.id)
    return v === 'signal' || v === 'touche'
  })
}

export function createInitialState(): GameState {
  const districts = Object.fromEntries(
    DISTRICTS.map((d) => [d.id, { stage: INITIAL_SIGNAL_DISTRICTS.includes(d.id) ? 1 : 0 }]),
  ) as Record<DistrictId, DistrictState>

  return {
    turn: 1,
    turnsUsed: 0,
    sensorsActive: false,
    genomeShared: false,
    vaccineReady: false,
    districts,
    log: ['Début de la veille sanitaire. La ville semble calme, aucune alerte publique n’est encore émise.'],
    ending: null,
  }
}

export function canPerform(state: GameState, action: ActionKind, targetId?: DistrictId): { ok: boolean; reason?: string } {
  if (state.ending) return { ok: false, reason: 'La veille de huit tours est terminée.' }
  switch (action) {
    case 'capteurs':
      if (state.sensorsActive) return { ok: false, reason: 'Les capteurs dans les eaux usées sont déjà posés.' }
      return { ok: true }
    case 'genome':
      if (state.genomeShared) return { ok: false, reason: 'Le génome est déjà partagé avec les laboratoires.' }
      if (!hasDetectedVirus(state)) {
        return { ok: false, reason: 'Aucun prélèvement identifié pour séquencer le virus.' }
      }
      return { ok: true }
    case 'vaccin':
      if (state.vaccineReady) return { ok: false, reason: 'Le vaccin est déjà prêt.' }
      if (!state.genomeShared) return { ok: false, reason: 'Il faut d’abord partager le génome du virus.' }
      return { ok: true }
    case 'vacciner':
      if (!state.vaccineReady) return { ok: false, reason: 'Il faut d’abord concevoir le vaccin.' }
      if (!targetId) return { ok: false, reason: 'Choisissez un quartier sur la carte.' }
      if (state.districts[targetId].stage === 3) return { ok: false, reason: 'Ce quartier est déjà protégé.' }
      return { ok: true }
    case 'attendre':
      return { ok: true }
  }
}

function buildEnding(state: GameState, kind: EndingKind): EndingSummary {
  const counts = countByStage(state)
  const remainingTurns = MAX_TURNS - state.turnsUsed
  if (kind === 'contenue') {
    const marginText =
      remainingTurns > 0
        ? `Maîtrisée en ${state.turnsUsed} tours sur ${MAX_TURNS}, avec ${remainingTurns} ${remainingTurns > 1 ? 'tours d’avance' : 'tour d’avance'}.`
        : `Maîtrisée au huitième et dernier tour, juste avant le basculement.`
    const untouchedText = `${counts.calme} ${counts.calme > 1 ? 'quartiers n’ont' : 'quartier n’a'} jamais connu le virus et ${counts.protege} ${counts.protege > 1 ? 'sont protégés' : 'est protégé'}.`
    return {
      kind,
      title: 'Épidémie contenue sans confinement',
      summary: 'La chaîne de transmission est coupée. La une « LE MONDE CONFINÉ » reste dans le tiroir, et presque personne ne se souviendra de 2041.',
      closeNote: `${marginText} ${untouchedText}`,
      note: '2041 : les capteurs et le vaccin ont arrêté le virus à temps.',
      untouchedCount: counts.calme,
      protectedCount: counts.protege,
      activeCount: counts.active,
      turnsUsed: state.turnsUsed,
    }
  }
  if (kind === 'ralentie') {
    const plural = counts.active > 1
    return {
      kind,
      title: 'Épidémie ralentie',
      summary: `Le vaccin circule, mais le virus reste présent dans ${counts.active} ${plural ? 'quartiers' : 'quartier'} à l’issue du huitième tour. La ville garde ses écoles ouvertes avec des mesures ciblées le temps d’achever la campagne.`,
      closeNote: `${counts.protege} ${counts.protege > 1 ? 'quartiers sont protégés' : 'quartier est protégé'}, ${counts.calme} ${counts.calme > 1 ? 'sont restés calmes' : 'est resté calme'}.`,
      note: '2041 : le vaccin freine le virus dans les derniers quartiers.',
      untouchedCount: counts.calme,
      protectedCount: counts.protege,
      activeCount: counts.active,
      turnsUsed: state.turnsUsed,
    }
  }
  const noVaccine = !state.vaccineReady
  return {
    kind: 'confinement',
    title: 'Confinement temporaire de la ville',
    summary: noVaccine
      ? 'Huit tours se sont écoulés sans vaccin prêt. La ville suspend ses déplacements pour protéger ses habitants en attendant la réponse des laboratoires.'
      : `Huit tours se sont écoulés et ${counts.active} quartiers restent touchés en même temps. La ville ferme ses rues quelques semaines pour casser la propagation.`,
    closeNote: `Même tardive, la solidarité scientifique reste acquise pour la suite.`,
    note: '2041 : la ville confine quelques semaines pour protéger les siens.',
    untouchedCount: counts.calme,
    protectedCount: counts.protege,
    activeCount: counts.active,
    turnsUsed: state.turnsUsed,
  }
}

function advanceOutbreak(
  districts: Record<DistrictId, DistrictState>,
  sensorsActive: boolean,
  turnsUsed: number,
  justActivatedSensors: boolean,
): { districts: Record<DistrictId, DistrictState>; newlySymptomatic: DistrictId[]; newlySeeded: DistrictId[] } {
  const next: Record<DistrictId, DistrictState> = Object.fromEntries(
    DISTRICTS.map((d) => [d.id, { stage: districts[d.id].stage }]),
  ) as Record<DistrictId, DistrictState>

  // Sensors give a one-turn early-warning grace right when deployed.
  if (justActivatedSensors) {
    return { districts: next, newlySymptomatic: [], newlySeeded: [] }
  }

  const newlySeeded: DistrictId[] = []
  const newlySymptomatic: DistrictId[] = []

  // Step 1: existing `touche` districts seed clean (`stage === 0`) neighbors.
  const canSpreadThisTurn = !sensorsActive || turnsUsed % 2 === 1
  if (canSpreadThisTurn) {
    const spreaders = SPREAD_PRIORITY.filter((id) => districts[id].stage === 2)
    for (const src of spreaders) {
      const target = DISTRICT_BY_ID[src].neighbors.find((n) => next[n].stage === 0)
      if (target) {
        next[target].stage = 1
        newlySeeded.push(target)
        if (sensorsActive) break
      }
    }
  }

  // Step 2: pre-existing silent `signal` districts become `touche`.
  for (const d of DISTRICTS) {
    if (districts[d.id].stage === 1) {
      next[d.id].stage = 2
      newlySymptomatic.push(d.id)
    }
  }

  return { districts: next, newlySymptomatic, newlySeeded }
}

export function applyAction(state: GameState, action: ActionKind, targetId?: DistrictId): GameState {
  const check = canPerform(state, action, targetId)
  if (!check.ok) return state

  const nextDistricts: Record<DistrictId, DistrictState> = Object.fromEntries(
    DISTRICTS.map((d) => [d.id, { stage: state.districts[d.id].stage }]),
  ) as Record<DistrictId, DistrictState>

  let sensorsActive = state.sensorsActive
  let genomeShared = state.genomeShared
  let vaccineReady = state.vaccineReady
  let entryLog = ''
  let justActivatedSensors = false

  switch (action) {
    case 'capteurs':
      sensorsActive = true
      justActivatedSensors = true
      entryLog = `Tour ${state.turn} : les capteurs dans les eaux usées révèlent des traces silencieuses.`
      break
    case 'genome':
      genomeShared = true
      entryLog = `Tour ${state.turn} : les 29 903 lettres du génome sont partagées en accès libre.`
      break
    case 'vaccin':
      vaccineReady = true
      entryLog = `Tour ${state.turn} : un vaccin à ARN messager est prêt pour les quartiers.`
      break
    case 'vacciner':
      nextDistricts[targetId!].stage = 3
      entryLog = `Tour ${state.turn} : ${DISTRICT_BY_ID[targetId!].name} est vacciné et protégé.`
      break
    case 'attendre':
      entryLog = `Tour ${state.turn} : aucune mesure sanitaire déployée ce jour.`
      break
  }

  const turnsUsed = state.turnsUsed + 1
  const log = [...state.log, entryLog]

  const baseState: GameState = {
    turn: turnsUsed + 1,
    turnsUsed,
    sensorsActive,
    genomeShared,
    vaccineReady,
    districts: nextDistricts,
    log,
    ending: null,
  }

  const countsAfterAction = countByStage(baseState)

  // Early containment victory when the vaccine is ready and no active cases/signals remain.
  if (vaccineReady && countsAfterAction.active === 0) {
    return {
      ...baseState,
      turn: turnsUsed,
      ending: buildEnding(baseState, 'contenue'),
    }
  }

  // Final turn reached: resolve ending without further spread after the 8th decision.
  if (turnsUsed >= MAX_TURNS) {
    let kind: EndingKind = 'confinement'
    if (vaccineReady && countsAfterAction.active === 0) kind = 'contenue'
    else if (vaccineReady && countsAfterAction.active <= 4) kind = 'ralentie'
    return {
      ...baseState,
      turn: MAX_TURNS,
      ending: buildEnding(baseState, kind),
    }
  }

  // Advance outbreak for turns 1..7.
  const progressed = advanceOutbreak(nextDistricts, sensorsActive, turnsUsed, justActivatedSensors)
  const extraLogs: string[] = []
  if (progressed.newlySymptomatic.length > 0) {
    const names = progressed.newlySymptomatic.map((id) => DISTRICT_BY_ID[id].name).join(', ')
    extraLogs.push(`Des cas apparaissent : ${names}.`)
  }
  if (sensorsActive && progressed.newlySeeded.length > 0) {
    const names = progressed.newlySeeded.map((id) => DISTRICT_BY_ID[id].name).join(', ')
    extraLogs.push(`Les capteurs détectent une nouvelle trace : ${names}.`)
  }

  return {
    ...baseState,
    districts: progressed.districts,
    log: [...log, ...extraLogs],
  }
}
